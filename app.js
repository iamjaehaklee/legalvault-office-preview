const FEEDBACK_API_URL =
  "https://nczbouaiqvsezztqhxpk.supabase.co/functions/v1/preview-feedback";
const DEADLINE_ISO = "2026-12-11T18:00:00+09:00";
const DEADLINE_MS = Date.parse(DEADLINE_ISO);
const REMEMBER_STORAGE_KEY = "lv_preview_remember";

const {
  extractChosung,
  isImeComposing: isImeComposingEvent,
  matchKoreanQuery,
  matchesAnyField,
  highlightMatchHtml: sharedHighlightMatchHtml,
} = window.KoreanSearch;

const COURT_ALIASES = [
  { code: "210", name: "서울중앙지방법원", keys: ["서울중앙지방법원", "서울중앙지법", "서울중앙"] },
  { code: "214", name: "서울동부지방법원", keys: ["서울동부지방법원", "서울동부지법", "서울동부"] },
  { code: "250", name: "수원지방법원", keys: ["수원지방법원", "수원지법", "수원"] },
  { code: "260", name: "인천지방법원", keys: ["인천지방법원", "인천지법", "인천"] },
  { code: "510", name: "부산지방법원", keys: ["부산지방법원", "부산지법", "부산"] },
  { code: "230", name: "서울행정법원", keys: ["서울행정법원", "서울행정"] },
  { code: "220", name: "서울가정법원", keys: ["서울가정법원", "서울가정"] },
];

function parseCaseNumber(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return null;
  let courtName = null;
  let rem = trimmed;
  for (const c of COURT_ALIASES) {
    for (const kw of c.keys) {
      if (rem.includes(kw)) {
        courtName = c.name;
        rem = rem.replace(kw, " ").trim();
        break;
      }
    }
    if (courtName) break;
  }
  const compact = rem.replace(/[\s-]+/g, "");
  const m = compact.match(/^(\d{2,4})([가-힣]{1,4})(\d{1,7})$/);
  if (!m) return null;
  const year = m[1].length === 2 ? `20${m[1]}` : m[1];
  return {
    courtName,
    caseNoNormalized: `${year}${m[2]}${m[3]}`,
  };
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function highlightMatchHtml(rawText, rawQuery) {
  return sharedHighlightMatchHtml(rawText, rawQuery, escapeHtml);
}

const EMPTY_SORT_TOKENS = new Set(["", "-", "(없음)", "(기일 없음)", "(미지정)", "(배정 없음)"]);

function compareSortValues(va, vb, dir) {
  const sa = String(va ?? "").trim();
  const sb = String(vb ?? "").trim();
  const ea = EMPTY_SORT_TOKENS.has(sa);
  const eb = EMPTY_SORT_TOKENS.has(sb);
  if (ea && eb) return 0;
  if (ea) return 1;
  if (eb) return -1;
  const cmp = sa.localeCompare(sb, "ko", { numeric: true });
  return dir === "asc" ? cmp : -cmp;
}

function formatKst(iso) {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function formatRelTimePreview(iso) {
  if (!iso) return "미동기화";
  const diffMs = Date.now() - Date.parse(iso);
  if (!Number.isFinite(diffMs) || diffMs < 0) return "방금 전";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "방금 전";
  if (mins < 60) return `${mins}분 전`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}시간 전`;
  return `${Math.floor(hrs / 24)}일 전`;
}

function formatSyncKstPreview(iso) {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function formatKrwPreview(n) {
  if (!n) return "-";
  return `${Number(n).toLocaleString("ko-KR")}원`;
}

function formatDeemedCountdownPreview(deemedIso) {
  if (!deemedIso) return { label: "송달간주 추적중", cls: "border-amber-500/40 bg-amber-500/15 text-amber-200" };
  const diffDays = Math.ceil((Date.parse(deemedIso) - Date.now()) / (24 * 60 * 60 * 1000));
  if (diffDays <= 0) return { label: "간주 도래", cls: "border-rose-500/50 bg-rose-500/20 text-rose-200" };
  if (diffDays <= 2) return { label: `간주 D-${diffDays}`, cls: "border-rose-500/50 bg-rose-500/20 text-rose-200" };
  return { label: `간주 D-${diffDays}`, cls: "border-amber-500/40 bg-amber-500/15 text-amber-200" };
}

function getAllUnreadDeliveries() {
  const list = [];
  for (const m of getVisibleMatters()) {
    for (const d of m.deliveries || []) {
      if (d.isUnread) {
        list.push({ matterId: m.id, caseNo: m.caseNo, matterTitle: m.title, ...d });
      }
    }
  }
  return list.sort((a, b) => Date.parse(a.deemedAt || a.sentAt) - Date.parse(b.deemedAt || b.sentAt));
}

function getRecentCourtActivity() {
  const list = [];
  for (const m of getVisibleMatters()) {
    for (const h of m.hearings || []) {
      if (h.changeState !== "confirmed") {
        list.push({
          id: `h-${h.id}`,
          matterId: m.id,
          caseNo: m.caseNo,
          matterTitle: m.title,
          kind: "hearing",
          badge: h.changeState === "updated" ? "기일 변경" : "신규 기일",
          title: `${h.hearingType}${h.courtroom ? ` · ${h.courtroom}` : ""}`,
          detail: m.courtName || "",
          dateStr: h.scheduledAt,
        });
      }
    }
    for (const p of m.progressEvents || []) {
      list.push({
        id: `p-${m.id}-${p.id}`,
        matterId: m.id,
        caseNo: m.caseNo,
        matterTitle: m.title,
        kind: p.cat === "brief" ? "brief" : p.cat === "service" ? "service" : "order",
        badge: p.cat === "brief" ? "서면제출" : p.cat === "order" ? "명령·보정" : p.cat === "service" ? "송달" : "진행",
        title: p.content,
        detail: [p.actor, p.result].filter(Boolean).join(" · "),
        dateStr: `${p.date}T09:00:00+09:00`,
      });
    }
    for (const d of m.deliveries || []) {
      list.push({
        id: `d-${m.id}-${d.id}`,
        matterId: m.id,
        caseNo: m.caseNo,
        matterTitle: m.title,
        kind: "service",
        badge: d.isUnread ? "미열람 송달" : "송달내역",
        title: d.docName,
        detail: `${d.status} · ${d.recipient || ""}`,
        dateStr: d.sentAt,
      });
    }
  }
  return list.sort((a, b) => Date.parse(b.dateStr) - Date.parse(a.dateStr));
}

function renderCourtSyncControlWidgetHtml(compact = false) {
  const cs = state.courtSync;
  const visible = getVisibleMatters();
  const syncedCount = visible.filter((m) => Boolean(m.lastCourtSyncedAt)).length;
  const unreadCount = getAllUnreadDeliveries().length;
  const selCount = Object.values(cs.selectedMatterIds || {}).filter(Boolean).length;
  const providerMetaMap = {
    mock: { label: "Mock 시뮬레이터 (7대 영역)", cls: "border-sky-500/40 bg-sky-500/15 text-sky-200" },
    codef: { label: "CODEF 실연동 규격", cls: "border-emerald-500/40 bg-emerald-500/15 text-emerald-200" },
    hyphen: { label: "하이픈(Hyphen) 규격", cls: "border-emerald-500/40 bg-emerald-500/15 text-emerald-200" },
  };
  const pMeta = providerMetaMap[cs.provider] || providerMetaMap.mock;

  return `
    <section id="court-sync-control-widget" class="rounded-2xl border border-slate-800 bg-slate-900/75 ${compact ? "p-3.5" : "p-4"}">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-3">
          <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-sm text-emerald-300">
            ⚖
          </div>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-xs sm:text-sm font-semibold text-white">법원 API 동기화 제어</h2>
              <span class="rounded border px-2 py-0.5 text-[10px] font-semibold ${pMeta.cls}">${escapeHtml(pMeta.label)}</span>
              ${
                unreadCount > 0
                  ? `<span class="rounded border border-rose-500/40 bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-rose-200">미열람 송달 ${unreadCount}건</span>`
                  : ""
              }
            </div>
            <div class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
              <span class="tabular-nums">
                🕒 최근 동기화: <strong id="court-last-sync-rel" class="text-emerald-300">${escapeHtml(formatRelTimePreview(cs.lastSyncAt))}</strong>
                <span class="text-slate-500">(${escapeHtml(formatSyncKstPreview(cs.lastSyncAt))})</span>
              </span>
              <span class="tabular-nums">연동 사건 ${syncedCount}/${visible.length}건</span>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <div class="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-[10px]">
            ${[
              { k: "mock", l: "Mock" },
              { k: "codef", l: "CODEF" },
              { k: "hyphen", l: "Hyphen" },
            ]
              .map(
                (opt) => `<button type="button" onclick="setCourtProviderMode('${opt.k}')" class="rounded px-2 py-1 font-medium transition ${
                  cs.provider === opt.k ? "bg-slate-800 text-emerald-300" : "text-slate-400 hover:text-white"
                }">${opt.l}</button>`
              )
              .join("")}
          </div>
          <button type="button" onclick="toggleCourtSyncHistory()" class="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:text-white">
            이력 (${cs.history.length})
          </button>
          <button type="button" id="btn-court-sync-all" onclick="runCourtSyncAll()" ${cs.isSyncing ? "disabled" : ""} class="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60">
            <span class="${cs.isSyncing ? "animate-spin inline-block" : ""}">↻</span>
            <span>${cs.isSyncing ? "동기화 중..." : selCount > 0 ? `선택 ${selCount}건 동기화` : "지금 전체 동기화"}</span>
            <kbd class="lv-kbd border-emerald-400/50 bg-emerald-700/80 text-white">S</kbd>
          </button>
        </div>
      </div>

      ${
        cs.isSyncing
          ? `<div class="mt-3 space-y-1">
              <div class="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div class="h-full rounded-full bg-emerald-400 transition-all duration-200" style="width:${cs.syncProgress}%"></div>
              </div>
              <p class="text-[11px] text-emerald-300">접근 권한(RLS) 범위 사건의 7대 법원 영역(기일·진행·송달·소가·대리인·심급·관련사건)을 동기화 중... (${cs.syncProgress}%)</p>
            </div>`
          : ""
      }

      ${
        cs.showHistory
          ? `<div class="mt-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div class="mb-2 flex items-center justify-between">
                <span class="text-[11px] font-semibold text-slate-200">최근 법원 API 동기화 이력</span>
                <span class="text-[10px] text-slate-500">자동 + 수동 실행 로그</span>
              </div>
              <div class="custom-scroll max-h-36 space-y-1.5 overflow-y-auto">
                ${cs.history
                  .map(
                    (h) => `
                  <div class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-900/70 px-2.5 py-1.5 text-[11px]">
                    <div class="flex items-center gap-2">
                      <span class="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">${escapeHtml(h.status)}</span>
                      <span class="font-medium text-slate-200">${escapeHtml(h.provider)}</span>
                      <span class="text-slate-400">${escapeHtml(h.summary)}</span>
                    </div>
                    <span class="tabular-nums text-[10px] text-slate-500">${escapeHtml(h.time)}</span>
                  </div>
                `
                  )
                  .join("")}
              </div>
            </div>`
          : ""
      }
    </section>
  `;
}

function renderUnreadDeliveriesWidgetHtml(query = "") {
  const deliveries = getAllUnreadDeliveries().filter((d) =>
    matchesAnyField([d.caseNo, d.matterTitle, d.docName, d.recipient], query)
  );
  if (deliveries.length === 0) return "";
  return `
    <section class="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5">
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-sm font-semibold text-rose-200">
          ✉ 미열람 전자송달 · 송달간주(7일) 카운트다운 (${deliveries.length}건)
        </h2>
        <span class="text-[11px] text-rose-200/75">등재 후 7일 경과 시 자동 송달간주(상소·보정 불변기간 기산)</span>
      </div>
      <div class="space-y-2">
        ${deliveries
          .map((d) => {
            const cd = formatDeemedCountdownPreview(d.deemedAt);
            return `
              <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-slate-950/80 px-4 py-3">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    ${d.isPeremptory ? '<span class="rounded border border-rose-500/40 bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200">불변기간 주의</span>' : ""}
                    <span class="rounded border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${cd.cls}">${cd.label}</span>
                    <button type="button" onclick="openDetailModal('matter', '${d.matterId}')" class="text-left text-sm font-semibold text-white hover:underline">
                      ${highlightMatchHtml(d.docName, query)}
                    </button>
                  </div>
                  <p class="mt-0.5 text-xs tabular-nums text-slate-400">
                    ${highlightMatchHtml(d.caseNo, query)} · ${highlightMatchHtml(d.matterTitle, query)} · 등재 ${formatKst(d.sentAt)}
                  </p>
                </div>
                <button type="button" onclick="ackDemoDelivery('${d.matterId}', '${d.id}')" class="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500">
                  ✓ 열람 확인(Ack)
                </button>
              </div>
            `;
          })
          .join("")}
      </div>
    </section>
  `;
}

function renderCourtActivityFeedWidgetHtml(query = "") {
  const filter = state.courtSync.activityFilter || "all";
  const all = getRecentCourtActivity().filter((a) => {
    if (filter !== "all" && a.kind !== filter) return false;
    return matchesAnyField([a.caseNo, a.matterTitle, a.title, a.detail, a.badge], query);
  });
  const chips = [
    { k: "all", l: "전체" },
    { k: "hearing", l: "기일변동" },
    { k: "brief", l: "서면제출" },
    { k: "order", l: "명령·보정" },
    { k: "service", l: "송달내역" },
  ];
  return `
    <section class="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-sm font-semibold text-white">최근 법원 변동 피드 (7대 API 영역)</h2>
        <div class="flex flex-wrap gap-1">
          ${chips
            .map(
              (c) => `<button type="button" onclick="setCourtActivityFilter('${c.k}')" class="rounded-lg border px-2 py-0.5 text-[11px] font-medium transition ${
                filter === c.k
                  ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-300"
                  : "border-slate-700 bg-slate-950 text-slate-400 hover:text-white"
              }">${c.l}</button>`
            )
            .join("")}
        </div>
      </div>
      <div class="custom-scroll max-h-60 space-y-2 overflow-y-auto">
        ${
          all.length === 0
            ? '<p class="py-6 text-center text-xs text-slate-500">조건에 맞는 법원 변동 내역이 없습니다.</p>'
            : all
                .slice(0, 12)
                .map(
                  (item) => `
              <button type="button" onclick="openDetailModal('matter', '${item.matterId}')" class="flex w-full items-start justify-between gap-3 rounded-xl border border-slate-800/90 bg-slate-950/75 px-3.5 py-2.5 text-left hover:border-slate-600">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                      item.kind === "service"
                        ? "border-rose-500/40 bg-rose-500/15 text-rose-200"
                        : item.kind === "order"
                        ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                        : "border-sky-500/40 bg-sky-500/15 text-sky-200"
                    }">${escapeHtml(item.badge)}</span>
                    <span class="font-mono text-xs font-semibold text-emerald-300">${highlightMatchHtml(item.caseNo, query)}</span>
                    <span class="truncate text-xs text-white">${highlightMatchHtml(item.title, query)}</span>
                  </div>
                  ${
                    item.detail
                      ? `<p class="mt-0.5 truncate text-[11px] text-slate-400">${highlightMatchHtml(item.detail, query)}</p>`
                      : ""
                  }
                </div>
                <span class="shrink-0 tabular-nums text-[10px] text-slate-500">${escapeHtml(String(item.dateStr).slice(0, 10))}</span>
              </button>
            `
                )
                .join("")
        }
      </div>
    </section>
  `;
}

function renderMatterCourtWidgetsHtml(m) {
  const b = m.courtBasic || {};
  const reps = b.representatives || [];
  const progress = m.progressEvents || [];
  const deliveries = m.deliveries || [];
  const related = m.relatedCases || [];
  const tab = state.courtSync.modalCourtTab || "snapshot";

  return `
    <div class="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div class="flex flex-wrap items-center gap-1.5">
          ${[
            { k: "snapshot", l: "법원 기본·소가·대리인" },
            { k: "timeline", l: `진행·제출서류·송달 (${progress.length + deliveries.length})` },
            { k: "related", l: `심급·관련사건 (${related.length})` },
          ]
            .map(
              (t) => `<button type="button" onclick="setModalCourtTab('${t.k}')" class="rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                tab === t.k
                  ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-300"
                  : "border-slate-700 bg-slate-900 text-slate-400 hover:text-white"
              }">${t.l}</button>`
            )
            .join("")}
        </div>
        <div class="flex items-center gap-2">
          <span class="text-[11px] text-slate-400 tabular-nums">
            최근 동기화: <strong class="text-emerald-300">${escapeHtml(formatRelTimePreview(m.lastCourtSyncedAt))}</strong>
          </span>
          <button type="button" onclick="simulateCourtSync('${m.id}')" class="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25">
            ↻ 이 사건 동기화
          </button>
        </div>
      </div>

      ${
        tab === "snapshot"
          ? `<div class="grid gap-2.5 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div class="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                <p class="text-[10px] text-slate-500">재판부 · 담당계</p>
                <p class="mt-0.5 font-medium text-white">${escapeHtml(m.courtDepartment || "-")} ${b.chargeDivision ? `· ${escapeHtml(b.chargeDivision)}` : ""}</p>
              </div>
              <div class="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                <p class="text-[10px] text-slate-500">접수일 · 종국결과</p>
                <p class="mt-0.5 font-medium text-white">${escapeHtml(b.receiptDate || "-")} · ${escapeHtml(b.finalResult || "진행중")}</p>
              </div>
              <div class="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                <p class="text-[10px] text-slate-500">청구금액(소가) · 인지액</p>
                <p class="mt-0.5 font-medium tabular-nums text-emerald-300">${formatKrwPreview(b.claimAmount)} · 인지 ${formatKrwPreview(b.stampFee)}</p>
              </div>
              <div class="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                <p class="text-[10px] text-slate-500">선임 소송대리인</p>
                <p class="mt-0.5 font-medium text-slate-200">${reps.length ? reps.map((r) => `${escapeHtml(r.side)}: ${escapeHtml(r.name)}`).join(" / ") : "-"}</p>
              </div>
            </div>`
          : tab === "timeline"
          ? `<div class="custom-scroll max-h-52 space-y-2 overflow-y-auto text-xs">
              ${deliveries
                .map(
                  (d) => `
                <div class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                      d.isUnread ? "border-rose-500/40 bg-rose-500/20 text-rose-200" : "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                    }">${escapeHtml(d.status)}</span>
                    ${d.isPeremptory ? '<span class="rounded bg-rose-500/25 px-1 py-0.5 text-[10px] text-rose-200">불변기간</span>' : ""}
                    <span class="font-medium text-white">${escapeHtml(d.docName)}</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="tabular-nums text-[11px] text-slate-400">${formatKst(d.sentAt)}</span>
                    ${
                      d.isUnread
                        ? `<button type="button" onclick="ackDemoDelivery('${m.id}', '${d.id}')" class="rounded bg-rose-600 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-rose-500">열람 확인</button>`
                        : ""
                    }
                  </div>
                </div>
              `
                )
                .join("")}
              ${progress
                .map(
                  (p) => `
                <div class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">${escapeHtml(p.cat)}</span>
                    <span class="text-slate-100">${escapeHtml(p.content)}</span>
                    ${p.actor ? `<span class="text-[11px] text-slate-400">· ${escapeHtml(p.actor)}</span>` : ""}
                  </div>
                  <span class="tabular-nums text-[11px] text-slate-400">${escapeHtml(p.result || "")} · ${escapeHtml(p.date)}</span>
                </div>
              `
                )
                .join("")}
              ${progress.length === 0 && deliveries.length === 0 ? '<p class="py-3 text-center text-slate-500">동기화된 진행·송달 내역이 없습니다.</p>' : ""}
            </div>`
          : `<div class="flex flex-wrap gap-2 text-xs">
              ${
                related.length === 0
                  ? '<p class="text-slate-500">동기화된 심급·관련사건이 없습니다.</p>'
                  : related
                      .map(
                        (rc) => `
                    <div class="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/75 px-3 py-2">
                      <span class="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">${escapeHtml(rc.type)}</span>
                      ${
                        rc.linkedId
                          ? `<button type="button" onclick="openDetailModal('matter', '${rc.linkedId}')" class="font-mono font-semibold text-emerald-300 hover:underline">${escapeHtml(rc.caseNo)}</button>`
                          : `<span class="font-mono text-white">${escapeHtml(rc.caseNo)}</span>`
                      }
                      <span class="text-[11px] text-slate-400">${escapeHtml(rc.court)} · ${escapeHtml(rc.result)}</span>
                    </div>
                  `
                      )
                      .join("")
              }
            </div>`
      }
    </div>
  `;
}

function formatHearingBadge(iso) {
  if (!iso) return null;
  const target = new Date(iso);
  const kstDate = target.toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  const weekday = target.toLocaleDateString("ko-KR", {
    timeZone: "Asia/Seoul",
    weekday: "short",
  });
  const kstTime = target.toLocaleTimeString("ko-KR", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const todayKst = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  const diffDays = Math.round(
    (new Date(`${kstDate}T00:00:00Z`).getTime() -
      new Date(`${todayKst}T00:00:00Z`).getTime()) /
      86400000
  );
  const dLabel =
    diffDays === 0 ? "D-Day" : diffDays > 0 ? `D-${diffDays}` : `D+${Math.abs(diffDays)}`;
  return { text: `${kstDate} (${weekday}) ${kstTime}`, dLabel, urgent: diffDays >= 0 && diffDays <= 1, kstDate };
}

const PREVIEW_COL_PRESETS_KEY = "lv_preview_col_presets_v1";
const DELIMITED_REGEX = /[,;/|，；／]/;

function hasMultiDelimiter(raw) {
  return DELIMITED_REGEX.test(String(raw || ""));
}

function splitDelimitedInput(raw, expectedCount) {
  const count = Math.max(1, expectedCount);
  const parts = String(raw ?? "")
    .split(DELIMITED_REGEX)
    .map((p) => p.trim())
    .filter((p, idx, arr) => p.length > 0 || idx < arr.length - 1);
  if (parts.length === 0) return Array.from({ length: count }, () => "");
  const out = [];
  for (let i = 0; i < count; i++) {
    if (i < count - 1) out.push(parts[i] ?? "");
    else out.push(parts.slice(i).filter(Boolean).join(" "));
  }
  return out;
}

function formatDelimitedPair(a, b, sep = " / ") {
  const ca = String(a ?? "").trim();
  const cb = String(b ?? "").trim();
  if (ca && cb) return `${ca}${sep}${cb}`;
  return ca || cb;
}

function maskPhone(raw) {
  const d = String(raw || "").replace(/\D/g, "");
  if (d.length < 4) return raw ? "***-****" : "-";
  return `***-****-${d.slice(-4)}`;
}

function maskIdNumber(raw) {
  const s = String(raw || "").trim();
  if (!s) return "-";
  if (s.includes("-")) {
    const [head, tail] = s.split("-");
    return `${head}-${tail ? tail[0] + "*".repeat(Math.max(1, tail.length - 1)) : "******"}`;
  }
  return s.slice(0, 6) + "******";
}

const MATTER_COLUMNS = [
  { key: "caseNo", label: "사건번호 · 사건명 (G/H)" },
  { key: "client", label: "의뢰인 · 지위 (B/C)" },
  { key: "opponent", label: "상대방 (D)" },
  { key: "court", label: "계속기관 · 부서 (E/F)" },
  { key: "hearing", label: "기일 · 잔여일 (I/J/K)" },
  { key: "courtSync", label: "최근 동기화" },
  { key: "category", label: "소분류 · 전자 (N/O)" },
  { key: "lawyers", label: "수임 / 수행 (P/Q)" },
  { key: "managementNo", label: "관리번호 (W)" },
  { key: "retainedOn", label: "수임일 (V)" },
  { key: "assistantStaff", label: "보조 (R)" },
  { key: "assignedDepartment", label: "담당부서 (S)" },
  { key: "externalKey", label: "키값 (A)" },
  { key: "relatedCaseNo", label: "관련사건 (M)" },
  { key: "resultNote", label: "특이[결과] (L)" },
  { key: "registeredAt", label: "등록일/인 (T/U)" },
  { key: "spare1", label: "Spare1/2 (X/Y)" },
];

const CORE_COL_PRESET = {
  caseNo: true,
  client: true,
  opponent: true,
  court: true,
  hearing: true,
  courtSync: true,
  category: true,
  lawyers: true,
  managementNo: true,
  retainedOn: true,
  assistantStaff: false,
  assignedDepartment: false,
  externalKey: false,
  relatedCaseNo: false,
  resultNote: false,
  registeredAt: false,
  spare1: false,
};

const ALL_25_COL_PRESET = {
  caseNo: true,
  client: true,
  opponent: true,
  court: true,
  hearing: true,
  courtSync: true,
  category: true,
  lawyers: true,
  managementNo: true,
  retainedOn: true,
  assistantStaff: true,
  assignedDepartment: true,
  externalKey: true,
  relatedCaseNo: true,
  resultNote: true,
  registeredAt: true,
  spare1: true,
};

const CLIENT_COLUMNS = [
  { key: "type", label: "유형" },
  { key: "name", label: "성명 / 법인명" },
  { key: "assignedLawyer", label: "담당 변호사" },
  { key: "linkedMatters", label: "담당 사건" },
  { key: "phone", label: "연락처" },
  { key: "email", label: "이메일" },
  { key: "address", label: "주소" },
  { key: "idNumber", label: "주민/사업자번호" },
  { key: "companyOrTitle", label: "소속 · 직책" },
  { key: "memo", label: "메모" },
];

const AUDIT_COLUMNS = [
  { key: "action", label: "활동 내역" },
  { key: "target", label: "대상" },
  { key: "actor", label: "수행자" },
  { key: "time", label: "시각" },
];

const COL_ORDER_STORAGE_KEYS = {
  matters: "lv_preview_col_order_matters_v1",
  clients: "lv_preview_col_order_clients_v1",
  audit: "lv_preview_col_order_audit_v1",
};

function getDefaultColsForTable(tableKind) {
  if (tableKind === "matters") return MATTER_COLUMNS;
  if (tableKind === "clients") return CLIENT_COLUMNS;
  return AUDIT_COLUMNS;
}

function loadColOrder(tableKind) {
  const baseCols = getDefaultColsForTable(tableKind);
  const defaultKeys = baseCols.map((c) => c.key);
  try {
    const raw = localStorage.getItem(COL_ORDER_STORAGE_KEYS[tableKind]);
    if (!raw) return defaultKeys;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaultKeys;
    const valid = parsed.filter((k) => defaultKeys.includes(k));
    const missing = defaultKeys.filter((k) => !valid.includes(k));
    return [...valid, ...missing];
  } catch {
    return defaultKeys;
  }
}

function saveColOrder(tableKind, orderKeys) {
  try {
    localStorage.setItem(COL_ORDER_STORAGE_KEYS[tableKind], JSON.stringify(orderKeys));
  } catch {
    // Ignore storage errors
  }
}

function getOrderedColumns(tableKind) {
  const baseCols = getDefaultColsForTable(tableKind);
  const order = state.colOrders?.[tableKind] || baseCols.map((c) => c.key);
  const map = new Map(baseCols.map((c) => [c.key, c]));
  return order.map((k) => map.get(k)).filter(Boolean);
}

function isCustomColOrder(tableKind) {
  const base = getDefaultColsForTable(tableKind).map((c) => c.key);
  const cur = state.colOrders?.[tableKind] || base;
  return base.some((k, i) => cur[i] !== k);
}

const SHORTCUTS_BY_TAB = {
  global: [
    { keys: ["⌘K"], desc: "통합 검색 팔레트 열기 (어디서나)" },
    { keys: ["/"], desc: "현재 화면 검색창 포커스" },
    { keys: ["1", "2", "3", "4"], desc: "대시보드 · 사건 · 고객 · 보안 이동" },
    { keys: ["?"], desc: "키보드 단축키 전체 안내 열기/닫기" },
    { keys: ["Esc"], desc: "모달 · 팝오버 닫기 / 검색 포커스 해제" },
  ],
  dashboard: [
    { keys: ["S"], desc: "법원 API 전체 동기화 즉시 실행" },
    { keys: ["N"], desc: "빠른 사건 등록 모달 열기" },
    { keys: ["A"], desc: "가장 위 미확인 기일 확인(Ack)" },
    { keys: ["I"], desc: "Local-First E2EE 보안 비교 모달 열기" },
  ],
  matters: [
    { keys: ["S"], desc: "접근 가능(또는 선택) 사건 법원 동기화" },
    { keys: ["N"], desc: "빠른 사건 등록 (편집모드면 새 행 추가)" },
    { keys: ["E"], desc: "보기 모드 ↔ 편집 모드(엑셀) 전환" },
    { keys: ["V"], desc: "핵심 열 보기 ↔ 전체 열 보기 전환" },
    { keys: ["R"], desc: "활성 필터 · 정렬 초기화" },
    { keys: ["↑", "↓", "Enter"], desc: "행 선택 이동 및 상세 모달 열기" },
  ],
  clients: [
    { keys: ["N"], desc: "새 고객 등록 (편집모드면 새 행 추가)" },
    { keys: ["E"], desc: "보기 모드 ↔ 편집 모드(엑셀) 전환" },
    { keys: ["P"], desc: "목록 전체 PII 복호화 ↔ 가리기 토글" },
    { keys: ["R"], desc: "활성 필터 · 정렬 초기화" },
    { keys: ["↑", "↓", "Enter"], desc: "행 선택 이동 및 상세 모달 열기" },
  ],
  security: [
    { keys: ["S"], desc: "송무직원 ↔ 대표변호사 시점 전환" },
    { keys: ["R"], desc: "감사 기록 필터 · 정렬 초기화" },
  ],
};

function loadSavedColPresets() {
  try {
    const raw = localStorage.getItem(PREVIEW_COL_PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistSavedColPresets(presets) {
  try {
    localStorage.setItem(PREVIEW_COL_PRESETS_KEY, JSON.stringify(presets));
  } catch {
    // Ignore storage errors
  }
}

// ==========================================
// Rich 100% Fake Sample Data (Lawtop 25-col + Staff/Lawyer RLS)
// ==========================================
const state = {
  activeTab: "matters", // Start directly or keep dashboard? Keep dashboard default for first impression
  activePersonaId: "u3", // Default staff perspective (u3: staff, u2: lawyer, u1: owner)
  selectedMatterId: "m1",
  matterQuery: "",
  matterFilter: "all",
  matterSubCat: "all",
  matterLawyer: "all",
  matterSort: "hearing",
  colPresetId: "core", // core | all | custom | saved id
  savedColPresets: loadSavedColPresets(),
  colPickerOpen: false,
  visibleCols: { ...CORE_COL_PRESET },
  matterEditMode: false,
  matterInputMode: "split", // split | delimited
  showNewMatterRow: false,
  matterColFilters: {},
  matterColSort: null,
  matterConfirmDeleteId: null,
  clientQuery: "",
  clientEditMode: false,
  clientInputMode: "split",
  showNewClientRow: false,
  clientColFilters: {},
  clientColSort: null,
  clientConfirmDeleteId: null,
  revealedClients: {},
  detailModal: null, // { kind: "matter" | "client", id, editing, confirmDelete, showAddHearing }
  openColFilter: null,
  feedbackOpen: false,
  feedbackOpenFlag: Date.now() < DEADLINE_MS,
  feedbackItems: [],
  captureMode: false,
  captureDraft: null,
  showPins: true,
  feedbackFilter: "all", // current | all
  openReplyThreadId: null,
  lightboxThreadId: null,
  securityAuditFilter: "all",
  securityAuditQuery: "",
  auditColFilters: {},
  auditColSort: null,
  dashboardQuery: "",
  focusedMatterRowIdx: -1,
  focusedClientRowIdx: -1,
  courtSync: {
    provider: "mock", // mock | codef | hyphen
    lastSyncAt: "2026-12-11T08:30:00+09:00",
    isSyncing: false,
    syncProgress: 0,
    showHistory: false,
    activityFilter: "all", // all | hearing | brief | order | service
    modalCourtTab: "snapshot", // snapshot | timeline | related
    selectedMatterIds: {},
    history: [
      {
        id: "cs1",
        time: "오늘 08:30:12",
        provider: "Mock 시뮬레이터",
        summary: "전체 6건 중 접근 가능 사건 동기화 완료 (기일변경 1, 미열람 송달 2)",
        status: "성공",
      },
    ],
  },
  dragColState: null,
  colOrders: {
    matters: loadColOrder("matters"),
    clients: loadColOrder("clients"),
    audit: loadColOrder("audit"),
  },
  killSwitchConfirmId: null,
  staffLawyerMap: {
    u3: ["u2"], // 박송무 과장 -> 이소속 변호사 담당 사건 접근 허용
  },
  clients: [
    {
      id: "c1",
      type: "person",
      name: "홍길동",
      assignedLawyer: "이소속 변호사",
      companyOrTitle: "개인 임대인 · 지인 소개",
      phone: "010-4821-5678",
      phoneMasked: "***-****-5678",
      email: "hong.gd@hanmail-sample.kr",
      address: "서울특별시 서초구 서초대로 248, 1204호",
      idNumber: "890315-1429102",
      idMasked: "890315-1******",
      memo: "부동산 인도 및 손해배상 청구 원고",
    },
    {
      id: "c2",
      type: "corp",
      name: "(주)한빛테크놀로지",
      assignedLawyer: "이소속 변호사",
      companyOrTitle: "법무팀 박팀장 · 고문사",
      phone: "02-555-4321",
      phoneMasked: "***-***-4321",
      email: "legal@hanbittech-sample.kr",
      address: "경기도 성남시 분당구 판교역로 166, A동 7층",
      idNumber: "214-88-90312",
      idMasked: "214-88-*****",
      memo: "SW 개발 용역대금 미지급 사건",
    },
    {
      id: "c3",
      type: "person",
      name: "김민수",
      assignedLawyer: "최형사 변호사",
      companyOrTitle: "전 재무이사 · 형사 방어",
      phone: "010-7710-9012",
      phoneMasked: "***-****-9012",
      email: "ms.kim@naver-sample.kr",
      address: "서울특별시 송파구 올림픽로 300, 2102호",
      idNumber: "921102-1823411",
      idMasked: "921102-1******",
      memo: "형사 사기 피의사건 변호인 선임",
    },
    {
      id: "c4",
      type: "person",
      name: "이수진",
      assignedLawyer: "최형사 변호사",
      companyOrTitle: "프리랜서 디자이너 · 홈페이지 상담",
      phone: "010-3329-7788",
      phoneMasked: "***-****-7788",
      email: "sujin.lee@gmail-sample.kr",
      address: "서울특별시 강남구 테헤란로 412, 905호",
      idNumber: "850724-2104912",
      idMasked: "850724-2******",
      memo: "가사 재산분할 및 양육비 심판",
    },
    {
      id: "c5",
      type: "corp",
      name: "(주)청명로지스",
      assignedLawyer: "이소속 변호사",
      companyOrTitle: "준법지원실 · 대표 추천",
      phone: "031-442-1190",
      phoneMasked: "***-***-1190",
      email: "compliance@cm-logis-sample.kr",
      address: "인천광역시 연수구 송도과학로 32, M동 11층",
      idNumber: "134-81-55210",
      idMasked: "134-81-*****",
      memo: "행정 과징금 취소소송 원고",
    },
  ],
  matters: [
    {
      id: "m1",
      externalKey: "M-2026-0001",
      caseNo: "2026가합12345",
      courtName: "서울중앙지방법원",
      courtDepartment: "민사합의 제15부",
      title: "홍길동 손해배상(기) 청구",
      subCategory: "민사",
      isElectronic: true,
      status: "active",
      leadLawyerId: "u2",
      clientPosition: "원고",
      retainingLawyer: "김정의",
      handlingLawyer: "이소속",
      assistantStaff: "박송무",
      assignedDepartment: "송무1팀",
      registeredAt: "2026-11-28",
      registeredByName: "박송무 과장",
      retainedOn: "2026-11-27",
      managementNo: "LV-2026-001",
      relatedCaseNo: "2026카합201",
      resultNote: "준비서면 2차 제출 예정",
      spare1: "부동산가압류 연동",
      spare2: "",
      parties: [
        { name: "홍길동", role: "의뢰인", position: "원고" },
        { name: "주식회사 알파상사", role: "상대방", position: "피고" },
      ],
      hearings: [
        {
          id: "h1",
          hearingType: "제1회 변론기일",
          scheduledAt: "2026-12-12T10:30:00+09:00",
          courtroom: "서관 405호 법정",
          source: "법원 API",
          changeState: "updated",
          note: "재판부 사정으로 12/11 -> 12/12 변경 감지",
        },
        {
          id: "h2",
          hearingType: "조정기일",
          scheduledAt: "2027-01-08T14:00:00+09:00",
          courtroom: "별관 203호 조정실",
          source: "법원 API",
          changeState: "confirmed",
          note: "담당자 확인 완료",
        },
      ],
      syncLogs: [
        { status: "성공", detail: "기일 변경 1건 감지 (제1회 변론기일)", time: "오늘 08:30" },
      ],
      lastCourtSyncedAt: "2026-12-11T08:30:00+09:00",
      courtSyncStatus: "success",
      courtBasic: {
        chargeDivision: "민사제15계",
        receiptDate: "2026-11-28",
        finalResult: "진행중",
        confirmedDate: "",
        claimAmount: 185000000,
        plaintiffClaimAmount: 185000000,
        defendantClaimAmount: 0,
        stampFee: 832500,
        representatives: [
          { side: "원고", name: "이소속 변호사", firm: "법률사무소 정의" },
          { side: "피고", name: "박상대 변호사", firm: "법무법인 한길" },
        ],
      },
      progressEvents: [
        { id: "p1", date: "2026-12-09", cat: "order", content: "재판부 석명준비명령 (손해액 산정근거 보완)", actor: "민사합의 제15부", result: "기한 12/23" },
        { id: "p2", date: "2026-12-04", cat: "brief", content: "피고 준비서면(1차) 및 서증 을제1~3호증 제출", actor: "피고 소송대리인", result: "접수" },
        { id: "p3", date: "2026-11-28", cat: "filing", content: "소장 접수 및 인지·송달료 납부 완료", actor: "원고 대리인", result: "수리" },
      ],
      deliveries: [
        { id: "d1", docName: "석명준비명령 등본", sentAt: "2026-12-09T14:20:00+09:00", deemedAt: "2026-12-14T23:59:59+09:00", recipient: "원고 대리인", status: "미열람", isUnread: true, isPeremptory: true },
        { id: "d2", docName: "변론기일변경통지서", sentAt: "2026-12-08T09:10:00+09:00", recipient: "원고·피고 대리인", status: "도달", isUnread: false, isPeremptory: false },
      ],
      relatedCases: [
        { type: "보전처분", court: "서울중앙지방법원", caseNo: "2026카합201", result: "인용 (부동산가압류)", linkedId: "" },
        { type: "관련 형사", court: "서울동부지방법원", caseNo: "2026고단8821", result: "공판 진행중", linkedId: "m3" },
      ],
    },
    {
      id: "m2",
      externalKey: "M-2026-0002",
      caseNo: "2026가단50912",
      courtName: "수원지방법원",
      courtDepartment: "민사3단독",
      title: "(주)한빛테크놀로지 용역대금 청구",
      subCategory: "상사",
      isElectronic: true,
      status: "active",
      leadLawyerId: "u2",
      clientPosition: "원고",
      retainingLawyer: "김정의",
      handlingLawyer: "이소속",
      assistantStaff: "박송무",
      assignedDepartment: "기업송무팀",
      registeredAt: "2026-12-01",
      registeredByName: "이소속 변호사",
      retainedOn: "2026-11-30",
      managementNo: "LV-2026-002",
      relatedCaseNo: "",
      resultNote: "청구취지 확장 검토",
      spare1: "기성고 감정 신청",
      spare2: "",
      parties: [
        { name: "(주)한빛테크놀로지", role: "의뢰인", position: "원고" },
        { name: "(주)넥스트솔루션", role: "상대방", position: "피고" },
      ],
      hearings: [
        {
          id: "h3",
          hearingType: "변론준비기일",
          scheduledAt: "2026-12-15T11:00:00+09:00",
          courtroom: "본관 302호 법정",
          source: "법원 API",
          changeState: "new",
          note: "금일 법원 동기화로 신규 지정 감지",
        },
      ],
      syncLogs: [
        { status: "성공", detail: "신규 기일 1건 등록", time: "오늘 08:31" },
      ],
      lastCourtSyncedAt: "2026-12-11T08:31:00+09:00",
      courtSyncStatus: "success",
      courtBasic: {
        chargeDivision: "민사제3계",
        receiptDate: "2026-12-01",
        finalResult: "진행중",
        claimAmount: 92000000,
        plaintiffClaimAmount: 92000000,
        defendantClaimAmount: 0,
        stampFee: 418000,
        representatives: [
          { side: "원고", name: "이소속 변호사", firm: "법률사무소 정의" },
          { side: "피고", name: "미선임 (본인소송)", firm: "" },
        ],
      },
      progressEvents: [
        { id: "p21", date: "2026-12-10", cat: "service", content: "소장부본 송달 (피고 본점 폐문부재 → 재송달)", actor: "법원사무관", result: "재송달 진행" },
        { id: "p22", date: "2026-12-01", cat: "filing", content: "물품·용역대금 소장 접수", actor: "원고 대리인", result: "접수완료" },
      ],
      deliveries: [
        { id: "d21", docName: "주소보정명령 등본", sentAt: "2026-12-10T10:15:00+09:00", deemedAt: "2026-12-16T23:59:59+09:00", recipient: "원고 대리인", status: "미열람", isUnread: true, isPeremptory: true },
        { id: "d22", docName: "소장부본 송달통지", sentAt: "2026-12-06T16:00:00+09:00", recipient: "(주)넥스트솔루션", status: "폐문부재", isUnread: false, isPeremptory: false },
      ],
      relatedCases: [
        { type: "기성고 감정", court: "수원지방법원", caseNo: "(감정신청 예정)", result: "감정인 지정 대기", linkedId: "" },
      ],
    },
    {
      id: "m3",
      externalKey: "M-2026-0003",
      caseNo: "2026고단8821",
      courtName: "서울동부지방법원",
      courtDepartment: "형사6단독",
      title: "김민수 특정경제범죄(사기) 공판",
      subCategory: "형사",
      isElectronic: false,
      status: "active",
      leadLawyerId: "u1",
      clientPosition: "피고인",
      retainingLawyer: "김정의",
      handlingLawyer: "김정의",
      assistantStaff: "한전담",
      assignedDepartment: "형사팀",
      registeredAt: "2026-11-15",
      registeredByName: "김정의 대표",
      retainedOn: "2026-11-14",
      managementNo: "LV-2026-003",
      relatedCaseNo: "2026초기411",
      resultNote: "증인 2명 신문 예정",
      spare1: "불구속 공판",
      spare2: "",
      parties: [
        { name: "김민수", role: "의뢰인", position: "피고인" },
        { name: "서울동부지방검찰청", role: "상대방", position: "검사" },
      ],
      hearings: [
        {
          id: "h4",
          hearingType: "제2회 공판기일",
          scheduledAt: "2026-12-18T15:00:00+09:00",
          courtroom: "제1형사법정 201호",
          source: "전자소송 임포트",
          changeState: "confirmed",
          note: "증인신문 예정",
        },
      ],
      syncLogs: [
        { status: "성공", detail: "변경 사항 없음", time: "어제 14:00" },
      ],
      lastCourtSyncedAt: "2026-12-10T14:00:00+09:00",
      courtSyncStatus: "success",
      courtBasic: {
        chargeDivision: "형사제6계",
        receiptDate: "2026-11-15",
        finalResult: "공판 진행중",
        representatives: [{ side: "피고인", name: "김정의 변호사", firm: "법률사무소 정의" }],
      },
      progressEvents: [
        { id: "p31", date: "2026-12-05", cat: "brief", content: "증거목록 의견서 및 증인신청서 제출", actor: "변호인", result: "채택" },
      ],
      deliveries: [
        { id: "d31", docName: "제2회 공판기일 소환장", sentAt: "2026-12-03T11:20:00+09:00", recipient: "변호인", status: "도달", isUnread: false, isPeremptory: false },
      ],
      relatedCases: [
        { type: "구속영장/보석", court: "서울동부지방법원", caseNo: "2026초기411", result: "기각(불구속)", linkedId: "" },
      ],
    },
    {
      id: "m4",
      externalKey: "M-2026-0004",
      caseNo: "2026느단3410",
      courtName: "서울가정법원",
      courtDepartment: "가사2단독",
      title: "이수진 재산분할 심판청구",
      subCategory: "가사",
      isElectronic: true,
      status: "active",
      leadLawyerId: "u4",
      clientPosition: "신청인",
      retainingLawyer: "김정의",
      handlingLawyer: "최형사",
      assistantStaff: "정실무",
      assignedDepartment: "가사전담",
      registeredAt: "2026-11-20",
      registeredByName: "최형사 변호사",
      retainedOn: "2026-11-19",
      managementNo: "LV-2026-004",
      relatedCaseNo: "",
      resultNote: "금융거래정보 제출명령 회신 대기",
      spare1: "",
      spare2: "",
      parties: [
        { name: "이수진", role: "의뢰인", position: "신청인" },
        { name: "최현우", role: "상대방", position: "피신청인" },
      ],
      hearings: [
        {
          id: "h5",
          hearingType: "심문기일",
          scheduledAt: "2026-12-23T10:00:00+09:00",
          courtroom: "가사조정실 104호",
          source: "법원 API",
          changeState: "new",
          note: "신규 지정",
        },
      ],
      syncLogs: [],
      lastCourtSyncedAt: "2026-12-10T14:00:00+09:00",
      courtSyncStatus: "success",
      courtBasic: {
        chargeDivision: "가사제2계",
        receiptDate: "2026-11-20",
        finalResult: "조정 회부",
        claimAmount: 420000000,
        stampFee: 945000,
        representatives: [{ side: "신청인", name: "최형사 변호사", firm: "법률사무소 정의" }],
      },
      progressEvents: [
        { id: "p41", date: "2026-12-07", cat: "order", content: "금융거래정보 제출명령 회신 도착", actor: "시중은행 4곳", result: "열람가능" },
      ],
      deliveries: [],
      relatedCases: [],
    },
    {
      id: "m5",
      externalKey: "M-2026-0005",
      caseNo: "2026구합6120",
      courtName: "서울행정법원",
      courtDepartment: "행정부 제4부",
      title: "(주)청명로지스 과징금 부과처분 취소",
      subCategory: "행정",
      isElectronic: true,
      status: "active",
      leadLawyerId: "u2",
      clientPosition: "원고",
      retainingLawyer: "김정의",
      handlingLawyer: "이소속",
      assistantStaff: "박송무",
      assignedDepartment: "행정·공법팀",
      registeredAt: "2026-12-04",
      registeredByName: "박송무 과장",
      retainedOn: "2026-12-03",
      managementNo: "LV-2026-005",
      relatedCaseNo: "2026아1088",
      resultNote: "집행정지 인용 결정",
      spare1: "처분서 송달일 기준 제소기간 준수",
      spare2: "",
      parties: [
        { name: "(주)청명로지스", role: "의뢰인", position: "원고" },
        { name: "공정거래위원회", role: "상대방", position: "피고" },
      ],
      hearings: [
        {
          id: "h6",
          hearingType: "변론기일",
          scheduledAt: "2026-12-29T14:30:00+09:00",
          courtroom: "B201호 대법정",
          source: "법원 API",
          changeState: "confirmed",
          note: "답변서 수령 완료",
        },
      ],
      syncLogs: [],
      lastCourtSyncedAt: "2026-12-11T08:32:00+09:00",
      courtSyncStatus: "success",
      courtBasic: {
        chargeDivision: "행정제4계",
        receiptDate: "2026-12-04",
        finalResult: "집행정지 인용 · 본안 진행중",
        claimAmount: 310000000,
        stampFee: 1395000,
        representatives: [
          { side: "원고", name: "이소속 변호사", firm: "법률사무소 정의" },
          { side: "피고", name: "정부법무공단", firm: "공정거래위원회 대리" },
        ],
      },
      progressEvents: [
        { id: "p51", date: "2026-12-09", cat: "brief", content: "피고 답변서 및 처분경위서 접수", actor: "정부법무공단", result: "접수" },
      ],
      deliveries: [
        { id: "d51", docName: "답변서 부본 (공정위)", sentAt: "2026-12-09T17:10:00+09:00", recipient: "원고 대리인", status: "열람완료", isUnread: false, isPeremptory: false },
      ],
      relatedCases: [
        { type: "신청사건", court: "서울행정법원", caseNo: "2026아1088", result: "집행정지 인용", linkedId: "" },
      ],
    },
    {
      id: "m6",
      externalKey: "M-2026-0006",
      caseNo: "2026형제19204",
      courtName: "서울중앙지방검찰청",
      courtDepartment: "형사3부",
      title: "김민수 업무상배임 불송치 이의신청",
      subCategory: "형사",
      isElectronic: false,
      status: "active",
      leadLawyerId: "u4",
      clientPosition: "고소인",
      retainingLawyer: "최형사",
      handlingLawyer: "최형사",
      assistantStaff: "한전담",
      assignedDepartment: "형사팀",
      registeredAt: "2026-10-10",
      registeredByName: "최형사 변호사",
      retainedOn: "2026-10-08",
      managementNo: "LV-2026-006",
      relatedCaseNo: "2026고단8821",
      resultNote: "보완수사 요구 결정",
      spare1: "",
      spare2: "",
      parties: [
        { name: "김민수", role: "의뢰인", position: "고소인" },
        { name: "박대리", role: "상대방", position: "피의자" },
      ],
      hearings: [],
      syncLogs: [],
      lastCourtSyncedAt: "2026-12-09T18:00:00+09:00",
      courtSyncStatus: "success",
      courtBasic: {
        chargeDivision: "형사3부",
        receiptDate: "2026-10-10",
        finalResult: "보완수사 진행중",
        representatives: [{ side: "고소인", name: "최형사 변호사", firm: "법률사무소 정의" }],
      },
      progressEvents: [
        { id: "p61", date: "2026-11-30", cat: "order", content: "보완수사 요구서 송부 (서울송파경찰서)", actor: "형사3부 검사", result: "수사 진행" },
      ],
      deliveries: [],
      relatedCases: [
        { type: "관련 형사", court: "서울동부지방법원", caseNo: "2026고단8821", result: "병합 검토", linkedId: "m3" },
      ],
    },
  ],
  teamUsers: [
    {
      id: "u1",
      name: "김정의 대표변호사",
      email: "owner@def-law.kr",
      role: "owner",
      mfa: "TOTP (aal2)",
      status: "active",
    },
    {
      id: "u2",
      name: "이소속 변호사",
      email: "lawyer.lee@def-law.kr",
      role: "lawyer",
      mfa: "TOTP (aal2)",
      status: "active",
    },
    {
      id: "u4",
      name: "최형사 변호사",
      email: "lawyer.choi@def-law.kr",
      role: "lawyer",
      mfa: "TOTP (aal2)",
      status: "active",
    },
    {
      id: "u3",
      name: "박송무 과장",
      email: "staff.park@def-law.kr",
      role: "staff",
      mfa: "Passkey (aal2)",
      status: "active",
    },
  ],
  auditLogs: [
    { action: "COURT_HEARING_SYNC", target: "2026가합12345", actor: "시스템 워커", time: "오늘 08:30" },
    { action: "STAFF_LAWYER_ASSIGN", target: "박송무 -> 이소속", actor: "김정의", time: "오늘 09:05" },
    { action: "CLIENT_PII_REVEAL", target: "김민수 (연락처)", actor: "김정의", time: "오늘 09:12" },
    { action: "CONFLICT_CHECK_PASS", target: "2026가단50912", actor: "이소속", time: "어제 17:45" },
  ],
};

// Initialize activeTab cleanly to dashboard
state.activeTab = "dashboard";

function getActivePersona() {
  return state.teamUsers.find((u) => u.id === state.activePersonaId) || state.teamUsers[0];
}

function getVisibleMatters() {
  const persona = getActivePersona();
  if (!persona) return state.matters;
  if (persona.status !== "active") return [];
  if (persona.role === "owner") return state.matters;
  if (persona.role === "lawyer") {
    return state.matters.filter((m) => m.leadLawyerId === persona.id);
  }
  if (persona.role === "staff") {
    const allowedLawyers = state.staffLawyerMap[persona.id] || [];
    return state.matters.filter(
      (m) => m.leadLawyerId === persona.id || allowedLawyers.includes(m.leadLawyerId)
    );
  }
  return [];
}

function buildSearchFields(m) {
  const partyText = m.parties.map((p) => `${p.name} ${p.position || ""}`).join(" ");
  return [
    m.caseNo,
    m.title,
    m.courtName,
    m.courtDepartment,
    m.clientPosition,
    m.subCategory,
    m.retainingLawyer,
    m.handlingLawyer,
    m.assistantStaff,
    m.assignedDepartment,
    m.managementNo,
    m.externalKey,
    m.relatedCaseNo,
    m.resultNote,
    m.spare1,
    m.spare2,
    m.memo,
    partyText,
  ].filter(Boolean);
}

function buildSearchIndex(m) {
  const full = buildSearchFields(m).join(" ").toLowerCase();
  const partyText = m.parties.map((p) => `${p.name} ${p.position || ""}`).join(" ");
  return {
    full,
    compact: full.replace(/[\s-]+/g, ""),
    chosung: extractChosung(`${m.title} ${partyText} ${m.courtName || ""} ${m.handlingLawyer || ""}`),
  };
}

function getMatterColFilterValue(m, colKey) {
  const mainClient = m.parties.find((p) => p.role === "의뢰인");
  const opp = m.parties.filter((p) => p.role === "상대방").map((p) => p.name).join(", ");
  const nextH = m.hearings[0];
  switch (colKey) {
    case "caseNo":
      return [m.caseNo, m.title].filter(Boolean).join(" · ") || "(미지정)";
    case "client":
      return mainClient
        ? `${mainClient.name}${mainClient.position || m.clientPosition ? ` (${mainClient.position || m.clientPosition})` : ""}`
        : "(없음)";
    case "opponent":
      return opp || "(없음)";
    case "court":
      return [m.courtName, m.courtDepartment].filter(Boolean).join(" · ") || "(미지정)";
    case "hearing":
      return nextH
        ? `${nextH.hearingType} (${String(nextH.scheduledAt).slice(0, 10)})`
        : "(기일 없음)";
    case "courtSync":
      return m.lastCourtSyncedAt ? formatRelTimePreview(m.lastCourtSyncedAt) : "(미동기화)";
    case "category":
      return `${m.isElectronic ? "ELEC " : ""}${m.subCategory}`;
    case "lawyers":
      return `${m.retainingLawyer || "-"} / ${m.handlingLawyer || "-"}`;
    case "managementNo":
      return m.managementNo || "(없음)";
    case "retainedOn":
      return m.retainedOn || "(없음)";
    case "assistantStaff":
      return m.assistantStaff || "(없음)";
    case "assignedDepartment":
      return m.assignedDepartment || "(없음)";
    case "externalKey":
      return m.externalKey || "(없음)";
    case "relatedCaseNo":
      return m.relatedCaseNo || "(없음)";
    case "resultNote":
      return m.resultNote || "(없음)";
    case "registeredAt":
      return `${m.registeredAt || "-"} / ${m.registeredByName || "-"}`;
    case "spare1":
      return [m.spare1, m.spare2].filter(Boolean).join(" / ") || "(없음)";
    default:
      return "-";
  }
}

function getClientLinkedMatters(c) {
  return state.matters.filter((m) =>
    m.parties.some((p) => p.role === "의뢰인" && p.name === c.name)
  );
}

function getClientAssignedLawyerLabel(c) {
  if (c.assignedLawyer && c.assignedLawyer.trim()) return c.assignedLawyer.trim();
  const linked = getClientLinkedMatters(c);
  const lawyers = [...new Set(linked.map((m) => m.handlingLawyer || m.retainingLawyer).filter(Boolean))];
  return lawyers.join(", ") || "(미지정)";
}

function getClientColFilterValue(c, colKey) {
  switch (colKey) {
    case "type":
      return c.type === "corp" ? "법인" : "개인";
    case "name":
      return c.name || "(없음)";
    case "assignedLawyer":
      return getClientAssignedLawyerLabel(c);
    case "linkedMatters": {
      const linked = getClientLinkedMatters(c);
      if (linked.length === 0) return "(없음)";
      return linked.map((m) => `${m.caseNo} ${m.title}`).join(", ");
    }
    case "phone":
      return c.phoneMasked || "(없음)";
    case "email":
      return c.email || "(없음)";
    case "address":
      return c.address || "(없음)";
    case "idNumber":
      return c.idMasked || "(없음)";
    case "companyOrTitle":
      return c.companyOrTitle || "(없음)";
    case "memo":
      return c.memo || "(없음)";
    default:
      return "-";
  }
}

function getAuditColValue(log, colKey) {
  const meta = getAuditActionMeta(log.action);
  switch (colKey) {
    case "action":
      return meta.label || log.action || "(없음)";
    case "target":
      return log.target || "(없음)";
    case "actor":
      return log.actor || "(없음)";
    case "time":
      return log.time || "(없음)";
    default:
      return "-";
  }
}

function getFilteredAuditLogs() {
  const q = state.securityAuditQuery.trim();
  const activeColFilterKeys = Object.entries(state.auditColFilters)
    .filter(([, vals]) => Array.isArray(vals))
    .map(([k]) => k);

  const list = state.auditLogs.filter((log) => {
    const meta = getAuditActionMeta(log.action);
    if (state.securityAuditFilter !== "all" && meta.category !== state.securityAuditFilter) {
      return false;
    }
    for (const colKey of activeColFilterKeys) {
      const allowed = state.auditColFilters[colKey];
      if (allowed && !allowed.includes(getAuditColValue(log, colKey))) {
        return false;
      }
    }
    if (q && !matchesAnyField([meta.label, log.action, log.target, log.actor, log.time], q)) {
      return false;
    }
    return true;
  });

  if (state.auditColSort) {
    list.sort((a, b) =>
      compareSortValues(
        getAuditColValue(a, state.auditColSort.key),
        getAuditColValue(b, state.auditColSort.key),
        state.auditColSort.dir
      )
    );
  }
  return list;
}

function getFilteredMatters() {
  const visible = getVisibleMatters();
  const q = state.matterQuery.trim();
  const now = Date.now();
  const weekLimit = now + 7 * 24 * 60 * 60 * 1000;
  const activeColFilterKeys = Object.entries(state.matterColFilters)
    .filter(([, vals]) => Array.isArray(vals))
    .map(([k]) => k);

  const list = visible.filter((m) => {
    if (state.matterFilter === "active" && m.status !== "active") return false;
    if (state.matterFilter === "elec" && !m.isElectronic) return false;
    if (state.matterFilter === "unacked" && !m.hearings.some((h) => h.changeState !== "confirmed")) return false;
    if (state.matterFilter === "this_week") {
      if (!m.hearings.some((h) => Date.parse(h.scheduledAt) >= now && Date.parse(h.scheduledAt) <= weekLimit)) {
        return false;
      }
    }
    if (state.matterSubCat !== "all" && m.subCategory !== state.matterSubCat) return false;
    if (state.matterLawyer !== "all" && m.handlingLawyer !== state.matterLawyer) return false;

    for (const colKey of activeColFilterKeys) {
      const allowed = state.matterColFilters[colKey];
      if (allowed && !allowed.includes(getMatterColFilterValue(m, colKey))) {
        return false;
      }
    }

    if (q && !matchesAnyField(buildSearchFields(m), q)) {
      return false;
    }
    return true;
  });

  list.sort((a, b) => {
    if (state.matterColSort) {
      const va = getMatterColFilterValue(a, state.matterColSort.key);
      const vb = getMatterColFilterValue(b, state.matterColSort.key);
      return compareSortValues(va, vb, state.matterColSort.dir);
    }
    if (state.matterSort === "retained") {
      return (b.retainedOn || "").localeCompare(a.retainedOn || "");
    }
    if (state.matterSort === "caseNo") {
      return (a.caseNo || "").localeCompare(b.caseNo || "");
    }
    const ha = a.hearings[0]?.scheduledAt ? Date.parse(a.hearings[0].scheduledAt) : Number.MAX_SAFE_INTEGER;
    const hb = b.hearings[0]?.scheduledAt ? Date.parse(b.hearings[0].scheduledAt) : Number.MAX_SAFE_INTEGER;
    return ha - hb;
  });

  return list;
}

function getFilteredClients() {
  const q = state.clientQuery.trim();
  const activeColFilterKeys = Object.entries(state.clientColFilters)
    .filter(([, vals]) => Array.isArray(vals))
    .map(([k]) => k);

  const list = state.clients.filter((c) => {
    for (const colKey of activeColFilterKeys) {
      const allowed = state.clientColFilters[colKey];
      if (allowed && !allowed.includes(getClientColFilterValue(c, colKey))) {
        return false;
      }
    }
    if (!q) return true;
    if (/^\d{4}$/.test(q)) {
      return String(c.phone || "").replace(/\D/g, "").endsWith(q);
    }
    const linked = getClientLinkedMatters(c);
    const assignedLawyer = getClientAssignedLawyerLabel(c);
    const isRevealed = Boolean(state.revealedClients[c.id]);
    return matchesAnyField(
      [
        c.name,
        assignedLawyer,
        c.email,
        c.address,
        c.companyOrTitle,
        c.memo,
        c.phoneMasked,
        isRevealed ? c.phone : "",
        ...linked.flatMap((m) => [m.caseNo, m.title]),
      ],
      q
    );
  });

  if (state.clientColSort) {
    list.sort((a, b) =>
      compareSortValues(
        getClientColFilterValue(a, state.clientColSort.key),
        getClientColFilterValue(b, state.clientColSort.key),
        state.clientColSort.dir
      )
    );
  }
  return list;
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add("hidden"), 3200);
}

function appendAudit(action, target, actor = null) {
  const persona = getActivePersona();
  state.auditLogs.unshift({
    action,
    target,
    actor: actor || `${persona.name.split(" ")[0]} (미리보기)`,
    time: "방금 전",
  });
}

function getAllHearings() {
  const list = [];
  for (const m of getVisibleMatters()) {
    for (const h of m.hearings) {
      list.push({ ...h, matterId: m.id, caseNo: m.caseNo, matterTitle: m.title, courtName: m.courtName });
    }
  }
  return list.sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt));
}

// ==========================================
// Rendering Tabs
// ==========================================
function renderNav() {
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    const tab = btn.getAttribute("data-tab");
    const active =
      tab === state.activeTab ||
      (tab === "matters" && state.activeTab === "matterDetail");
    if (active) {
      btn.classList.add("bg-slate-800", "text-white");
      btn.classList.remove("text-slate-400");
    } else {
      btn.classList.remove("bg-slate-800", "text-white");
      btn.classList.add("text-slate-400");
    }
  });
  const roleSel = document.getElementById("role-switcher");
  if (roleSel) roleSel.value = state.activePersonaId;
}

function renderDashboardBodyHtml() {
  const visibleMatters = getVisibleMatters();
  const dq = state.dashboardQuery.trim();
  const allHearings = getAllHearings().filter((h) =>
    matchesAnyField([h.caseNo, h.hearingType, h.courtName, h.courtroom, h.matterTitle], dq)
  );
  const recentAuditItems = state.auditLogs
    .filter((log) => {
      const meta = getAuditActionMeta(log.action);
      return matchesAnyField([meta.label, log.action, log.target, log.actor, log.time], dq);
    })
    .slice(0, 6);
  const unacked = getAllHearings().filter((h) => h.changeState !== "confirmed");
  const activeCount = visibleMatters.filter((m) => m.status === "active").length;
  const persona = getActivePersona();

  return `
      ${renderCourtSyncControlWidgetHtml(false)}

      ${renderUnreadDeliveriesWidgetHtml(state.dashboardQuery)}

      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <p class="text-xs text-slate-400">${persona.role === "staff" ? "담당 배정 진행 사건" : "접근 가능 진행 사건"}</p>
          <p class="mt-1 text-2xl font-bold tabular-nums text-white">${activeCount}건</p>
          <p class="mt-1 text-[11px] text-emerald-400">${persona.role === "staff" ? "배정 변호사 사건만 자동 필터링" : "사건 단위 RLS 자동 필터링"}</p>
        </div>
        <div class="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
          <p class="text-xs text-amber-300">미확인(Ack 필요) 기일</p>
          <p class="mt-1 text-2xl font-bold tabular-nums text-amber-300">${unacked.length}건</p>
          <p class="mt-1 text-[11px] text-amber-200/70">D-3 미확인 시 파트너 에스컬레이션</p>
        </div>
        <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <p class="text-xs text-slate-400">암호화 보호 고객</p>
          <p class="mt-1 text-2xl font-bold tabular-nums text-white">${state.clients.length}명</p>
          <p class="mt-1 text-[11px] text-sky-400">AES-256-GCM + Blind Index</p>
        </div>
        <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <p class="text-xs text-slate-400">법원 동기화 상태</p>
          <p class="mt-1 text-2xl font-bold text-emerald-400">${state.courtSync.isSyncing ? "진행중" : "정상"}</p>
          <p class="mt-1 text-[11px] text-slate-400">최근: ${escapeHtml(formatRelTimePreview(state.courtSync.lastSyncAt))} (단축키 S)</p>
        </div>
      </div>

      ${
        unacked.length > 0
          ? `
        <section class="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5">
          <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-sm font-semibold text-amber-200">
              ⚠ 법원 동기화 신규 · 변경 기일 (${unacked.length}건 확인 필요)
            </h2>
            <span class="text-[11px] text-amber-300/80">클릭 시 확인(Ack) 및 감사로그 기록을 체험할 수 있습니다</span>
          </div>
          <div class="space-y-2.5">
            ${unacked
              .map(
                (h) => `
              <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/25 bg-slate-950/80 px-4 py-3">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                      ${h.changeState === "updated" ? "기일 변경" : "신규 지정"}
                    </span>
                    <button type="button" onclick="openMatter('${h.matterId}')" class="text-left text-sm font-semibold text-white hover:underline">
                      ${escapeHtml(h.caseNo)} · ${escapeHtml(h.hearingType)}
                    </button>
                  </div>
                  <p class="mt-0.5 text-xs tabular-nums text-slate-400">
                    ${formatKst(h.scheduledAt)} · ${escapeHtml(h.courtName)} ${escapeHtml(h.courtroom)} · ${escapeHtml(h.note || "")}
                  </p>
                </div>
                <button type="button" onclick="ackDemoHearing('${h.matterId}', '${h.id}')" class="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500">
                  ✓ 확인(Ack)
                </button>
              </div>
            `
              )
              .join("")}
          </div>
        </section>`
          : `
        <div class="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          ✓ 모든 신규·변경 기일이 확인(Ack)되었습니다.
        </div>`
      }

      <div class="grid gap-6 lg:grid-cols-2">
        <section class="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div class="mb-4 flex items-center justify-between">
            <h2 class="text-sm font-semibold text-white">다가오는 기일 타임라인</h2>
            <button type="button" onclick="switchTab('matters')" class="text-xs text-emerald-400 hover:underline">사건 관리 →</button>
          </div>
          <div class="space-y-2.5">
            ${
              allHearings.length === 0
                ? `<p class="rounded-xl bg-slate-950/60 px-3 py-6 text-center text-xs text-slate-500">검색 조건에 맞는 다가오는 기일이 없습니다.</p>`
                : allHearings
                    .map(
                      (h) => `
              <button type="button" onclick="openMatter('${h.matterId}')" class="block w-full rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-left hover:border-slate-600">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-sm font-medium text-white">${highlightMatchHtml(h.caseNo, state.dashboardQuery)} · ${highlightMatchHtml(h.hearingType, state.dashboardQuery)}</span>
                  <span class="text-xs font-medium tabular-nums text-sky-300">${formatKst(h.scheduledAt)}</span>
                </div>
                <p class="mt-1 text-xs text-slate-400">${highlightMatchHtml(h.courtName, state.dashboardQuery)} ${highlightMatchHtml(h.courtroom, state.dashboardQuery)} · ${highlightMatchHtml(h.matterTitle, state.dashboardQuery)}</p>
              </button>
            `
                    )
                    .join("")
            }
          </div>
        </section>

        <section class="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div class="mb-4 flex items-center justify-between">
            <h2 class="text-sm font-semibold text-white">${persona.role === "staff" ? "최근 보안 · 활동 기록" : "최근 감사로그 (실시간 체험)"}</h2>
            <button type="button" onclick="switchTab('security')" class="text-xs text-emerald-400 hover:underline">${persona.role === "staff" ? "내 권한 · 보안 현황 →" : "권한 매핑 · 보안 로그 →"}</button>
          </div>
          <div class="space-y-2">
            ${
              recentAuditItems.length === 0
                ? `<p class="rounded-xl bg-slate-950/60 px-3 py-6 text-center text-xs text-slate-500">검색 조건에 맞는 활동 기록이 없습니다.</p>`
                : recentAuditItems
                    .map((log) => {
                      const meta = getAuditActionMeta(log.action);
                      return `
              <div class="flex items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-950/70 px-3 py-2 text-xs">
                <div class="flex min-w-0 items-center gap-2">
                  <span class="shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-semibold ${meta.badgeClass}">${highlightMatchHtml(meta.label, state.dashboardQuery)}</span>
                  <span class="truncate text-slate-300">${highlightMatchHtml(log.target, state.dashboardQuery)}</span>
                </div>
                <span class="shrink-0 text-[11px] text-slate-500">${highlightMatchHtml(log.actor, state.dashboardQuery)} · ${escapeHtml(log.time)}</span>
              </div>
            `;
                    })
                    .join("")
            }
          </div>
        </section>
      </div>

      ${renderCourtActivityFeedWidgetHtml(state.dashboardQuery)}`;
}

function patchDashboardResults() {
  const wrap = document.getElementById("dashboard-results-container");
  if (wrap) wrap.innerHTML = renderDashboardBodyHtml();
  const clearBtn = document.getElementById("dashboard-search-clear");
  const kbd = document.getElementById("dashboard-search-kbd");
  const hasQ = Boolean(state.dashboardQuery);
  if (clearBtn) clearBtn.classList.toggle("hidden", !hasQ);
  if (kbd) kbd.classList.toggle("hidden", hasQ);
}

function renderDashboard() {
  const visibleMatters = getVisibleMatters();
  const persona = getActivePersona();
  const roleMeta = SECURITY_ROLE_META[persona.role] || SECURITY_ROLE_META.staff;
  const assignedNames =
    persona.role === "staff" ? getAssignedLawyerNames(persona.id) : [];
  const staffSubtitle =
    persona.role === "staff"
      ? `현재 접속: <strong class="text-emerald-300">${escapeHtml(persona.name)}</strong> (${escapeHtml(roleMeta.label)}) · 배정 담당변호사: <strong class="text-slate-200">${escapeHtml(assignedNames.length ? assignedNames.join(", ") : "없음")}</strong> · 열람 가능 사건 ${visibleMatters.length}/${state.matters.length}건`
      : `현재 접속: <strong class="text-emerald-300">${escapeHtml(persona.name)}</strong> (${escapeHtml(roleMeta.label)}) · 열람 가능 사건 ${visibleMatters.length}/${state.matters.length}건`;

  return `
    <div class="space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl font-bold text-white">오늘의 기일 &amp; 사건 현황</h1>
          <p class="text-xs text-slate-400">
            ${staffSubtitle}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" onclick="openSearchModal()" class="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500">
            <span>통합검색</span>
            <kbd class="lv-kbd">⌘K</kbd>
          </button>
          <button type="button" onclick="openIntakeModal()" class="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500">
            <span>+ 빠른 사건 등록</span>
            <kbd class="lv-kbd border-emerald-400/50 bg-emerald-700/80 text-white">N</kbd>
          </button>
        </div>
      </div>

      <div class="flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 focus-within:border-emerald-500">
        <span class="text-xs text-emerald-400">🔍</span>
        <input
          id="dashboard-quick-search"
          type="text"
          value="${escapeHtml(state.dashboardQuery)}"
          oninput="setDashboardQuery(this.value)"
          placeholder="대시보드 내 검색 (단축키 /): 사건번호, 기일명, 법원, 당사자 초성(ㅎㄱㄷ) 입력 시 매칭 하이라이트..."
          class="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
        />
        <button type="button" id="dashboard-search-clear" onclick="setDashboardQuery('', true)" class="${state.dashboardQuery ? "" : "hidden "}rounded px-2 py-0.5 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-white">지우기</button>
        <kbd id="dashboard-search-kbd" class="lv-kbd ${state.dashboardQuery ? "hidden" : ""}">/</kbd>
      </div>

      <div id="dashboard-results-container" class="space-y-6">
        ${renderDashboardBodyHtml()}
      </div>
    </div>
  `;
}

// ==========================================
// Zero-Latency Lawtop 25-Col Matters Workspace (Excel Mode + Column Filters + Modal)
// ==========================================
function renderFilterThHtml(tableKind, colKey, label, filtersMap, sortState) {
  const isFiltered = Array.isArray(filtersMap[colKey]);
  const isSorted = sortState && sortState.key === colKey;
  const sortIcon = isSorted ? (sortState.dir === "asc" ? " ▲" : " ▼") : "";
  return `
    <th
      draggable="true"
      data-col-th="${tableKind}:${colKey}"
      ondragstart="handleColDragStart(event, '${tableKind}', '${colKey}')"
      ondragover="handleColDragOver(event, '${tableKind}', '${colKey}')"
      ondragleave="handleColDragLeave(event)"
      ondrop="handleColDrop(event, '${tableKind}', '${colKey}')"
      ondragend="handleColDragEnd(event)"
      class="group select-none px-2 py-2.5 text-left transition-colors"
    >
      <div class="inline-flex items-center gap-0.5">
        <span class="cursor-grab text-[11px] text-slate-600 group-hover:text-slate-400 active:cursor-grabbing" title="드래그하여 열 순서 변경 (자동 저장)">⋮⋮</span>
        <button
          type="button"
          data-col-filter-btn="${tableKind}:${colKey}"
          onclick="openColFilterPopover(event, '${tableKind}', '${colKey}')"
          class="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium transition ${
            isFiltered || isSorted
              ? "bg-emerald-500/20 text-emerald-300"
              : "text-slate-300 hover:bg-slate-800 hover:text-white"
          }"
          title="${escapeHtml(label)} 열 필터 / 정렬 (드래그 시 순서 변경)"
        >
          <span>${escapeHtml(label)}${sortIcon}</span>
          <span class="${isFiltered ? "text-emerald-300" : "opacity-45"} text-[10px]">▼</span>
        </button>
      </div>
    </th>
  `;
}

function renderExcelPairHtml(matterId, fieldGroup, valA, valB, phA, phB, delimPh, monoA = false) {
  if (state.matterInputMode === "delimited") {
    const combined = formatDelimitedPair(valA, valB, " / ");
    return `
      <input
        type="text"
        value="${escapeHtml(combined)}"
        placeholder="${escapeHtml(delimPh || `${phA} / ${phB}`)}"
        onchange="commitMatterDelimitedCell(this, '${matterId}', '${fieldGroup}')"
        onkeydown="handleExcelCellKey(event)"
        title="콤마(,), 세미콜론(;), 슬래시(/), 파이프(|)로 구분 입력 가능"
        class="w-full min-w-[170px] rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs ${monoA ? "font-mono tabular-nums" : ""} text-white outline-none focus:border-emerald-500"
      />
    `;
  }
  return `
    <div data-excel-pair="${matterId}:${fieldGroup}" class="flex min-w-[180px] gap-1">
      <input
        type="text"
        data-slot="a"
        value="${escapeHtml(valA)}"
        placeholder="${escapeHtml(phA)}"
        onchange="commitMatterSplitPair(this, '${matterId}', '${fieldGroup}')"
        onkeydown="handleExcelCellKey(event)"
        title="콤마(,)·슬래시(/) 구분 입력도 자동 인식됩니다"
        class="w-1/2 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs ${monoA ? "font-mono tabular-nums" : ""} text-white outline-none focus:border-emerald-500"
      />
      <input
        type="text"
        data-slot="b"
        value="${escapeHtml(valB)}"
        placeholder="${escapeHtml(phB)}"
        onchange="commitMatterSplitPair(this, '${matterId}', '${fieldGroup}')"
        onkeydown="handleExcelCellKey(event)"
        class="w-1/2 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white outline-none focus:border-emerald-500"
      />
    </div>
  `;
}

function renderExcelSingleHtml(matterId, field, val, ph, type = "text", mono = false) {
  return `
    <input
      type="${type}"
      value="${escapeHtml(val)}"
      placeholder="${escapeHtml(ph)}"
      onchange="commitMatterSingleCell(this, '${matterId}', '${field}')"
      onkeydown="handleExcelCellKey(event)"
      class="w-full min-w-[85px] rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs ${mono ? "font-mono tabular-nums" : ""} text-white outline-none focus:border-emerald-500"
    />
  `;
}

function renderInlineNewMatterCellHtml(colKey) {
  switch (colKey) {
    case "caseNo":
      return `<td class="px-2.5 py-2">
        <div class="flex min-w-[180px] gap-1">
          <input id="nm-case" type="text" placeholder="사건번호 (또는 번호/사건명)" class="w-1/2 rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 font-mono text-xs text-white outline-none" />
          <input id="nm-title" type="text" placeholder="사건명" class="w-1/2 rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 text-xs text-white outline-none" />
        </div>
      </td>`;
    case "client":
      return `<td class="px-2.5 py-2"><input id="nm-client" type="text" placeholder="의뢰인 / 지위" class="w-full min-w-[130px] rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 text-xs text-white outline-none" /></td>`;
    case "opponent":
      return `<td class="px-2.5 py-2"><input id="nm-opp" type="text" placeholder="상대방" class="w-full min-w-[100px] rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 text-xs text-white outline-none" /></td>`;
    case "court":
      return `<td class="px-2.5 py-2"><input id="nm-court" type="text" placeholder="기관 / 부서" class="w-full min-w-[130px] rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 text-xs text-white outline-none" /></td>`;
    case "hearing":
      return `<td class="px-2.5 py-2 text-[11px] text-slate-400">추가 후 입력</td>`;
    case "courtSync":
      return `<td class="px-2.5 py-2 text-[11px] text-slate-500">등록 후 동기화</td>`;
    case "category":
      return `<td class="px-2.5 py-2">
        <div class="flex items-center gap-1">
          <select id="nm-subcat" class="rounded border border-emerald-600/60 bg-slate-950 px-1.5 py-1 text-xs text-white">
            ${["민사", "상사", "형사", "가사", "행정", "기타"].map((sc) => `<option value="${sc}">${sc}</option>`).join("")}
          </select>
          <label class="flex items-center gap-1 text-[11px] text-slate-200">
            <input id="nm-elec" type="checkbox" checked /> ELEC
          </label>
        </div>
      </td>`;
    case "lawyers":
      return `<td class="px-2.5 py-2"><input id="nm-lawyers" type="text" placeholder="수임 / 수행" class="w-full min-w-[110px] rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 text-xs text-white outline-none" /></td>`;
    case "managementNo":
      return `<td class="px-2.5 py-2"><input id="nm-mgmt" type="text" placeholder="LV-2026-..." class="w-28 rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 font-mono text-xs text-white outline-none" /></td>`;
    case "retainedOn":
      return `<td class="px-2.5 py-2"><input id="nm-retained" type="date" class="rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 text-xs text-white outline-none" /></td>`;
    default:
      return `<td class="px-2.5 py-2">-</td>`;
  }
}

function renderMatterCellHtml(m, colKey, edit) {
  const q = state.matterQuery;
  const clientP = m.parties.find((p) => p.role === "의뢰인");
  const oppP = m.parties.filter((p) => p.role === "상대방");
  const oppText = oppP.map((p) => p.name).join(", ");
  const nextH = m.hearings[0];
  const hBadge = nextH ? formatHearingBadge(nextH.scheduledAt) : null;
  const unacked = m.hearings.filter((h) => h.changeState !== "confirmed").length;

  switch (colKey) {
    case "caseNo":
      return `<td class="px-3 py-2">${
        edit
          ? renderExcelPairHtml(m.id, "caseNo", m.caseNo, m.title, "사건번호", "사건명", "사건번호 / 사건명", true)
          : `<div class="max-w-[230px] truncate">
              <span class="font-mono font-semibold tabular-nums text-emerald-300">${highlightMatchHtml(m.caseNo, q)}</span>
              ${unacked > 0 ? `<span class="ml-1 rounded bg-amber-500/20 px-1 py-0.2 text-[10px] font-semibold text-amber-300">Ack ${unacked}</span>` : ""}
              <p class="truncate text-slate-200">${highlightMatchHtml(m.title, q)}</p>
            </div>`
      }</td>`;
    case "client":
      return `<td class="px-3 py-2">${
        edit
          ? renderExcelPairHtml(
              m.id,
              "client",
              clientP?.name || "",
              clientP?.position || m.clientPosition || "",
              "의뢰인",
              "지위",
              "의뢰인 / 지위"
            )
          : clientP
          ? `<span class="font-medium text-white">${highlightMatchHtml(clientP.name, q)}</span> <span class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-sky-300">${highlightMatchHtml(clientP.position || m.clientPosition || "", q)}</span>`
          : '<span class="text-slate-500">-</span>'
      }</td>`;
    case "opponent":
      return `<td class="px-3 py-2 text-slate-300">${
        edit
          ? renderExcelSingleHtml(m.id, "opponent", oppText, "상대방")
          : highlightMatchHtml(oppText || "-", q)
      }</td>`;
    case "court":
      return `<td class="px-3 py-2 text-slate-300">${
        edit
          ? renderExcelPairHtml(m.id, "court", m.courtName || "", m.courtDepartment || "", "계속기관", "계속부서", "기관 / 부서")
          : highlightMatchHtml([m.courtName, m.courtDepartment].filter(Boolean).join(" · ") || "-", q)
      }</td>`;
    case "hearing":
      return `<td class="px-3 py-2 tabular-nums">${
        edit
          ? renderExcelPairHtml(
              m.id,
              "hearing",
              nextH?.hearingType || "",
              hBadge ? hBadge.kstDate : "",
              "기일명",
              "YYYY-MM-DD",
              "기일명 / YYYY-MM-DD"
            )
          : hBadge
          ? `<span class="mr-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
              hBadge.urgent ? "bg-rose-500/20 text-rose-300" : "bg-amber-500/20 text-amber-300"
            }">${hBadge.dLabel}</span><span class="text-slate-200">${highlightMatchHtml(nextH.hearingType, q)} · ${hBadge.text}</span>`
          : '<span class="text-slate-500">-</span>'
      }</td>`;
    case "courtSync": {
      const rel = formatRelTimePreview(m.lastCourtSyncedAt);
      const unreadCnt = (m.deliveries || []).filter((d) => d.isUnread).length;
      return `<td class="px-3 py-2" onclick="event.stopPropagation()">
        <div class="flex items-center gap-1.5">
          <span class="rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
            m.lastCourtSyncedAt
              ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
              : "border-slate-700 bg-slate-800 text-slate-400"
          }">${escapeHtml(rel)}</span>
          ${unreadCnt > 0 ? `<span class="rounded bg-rose-500/20 px-1 py-0.5 text-[10px] font-semibold text-rose-200">미열람 ${unreadCnt}</span>` : ""}
          <button type="button" onclick="simulateCourtSync('${m.id}')" title="이 사건 지금 법원 동기화" class="rounded border border-slate-700 px-1.5 py-0.5 text-[11px] text-slate-300 hover:border-emerald-500 hover:text-emerald-300">↻</button>
        </div>
      </td>`;
    }
    case "category":
      return `<td class="px-3 py-2">${
        edit
          ? `<div class="flex items-center gap-1.5">
              <select onchange="commitMatterSingleCell(this, '${m.id}', 'subCategory')" class="rounded border border-slate-700 bg-slate-950 px-1.5 py-1 text-xs text-white">
                ${["민사", "상사", "형사", "가사", "행정", "기타"]
                  .map((sc) => `<option value="${sc}" ${m.subCategory === sc ? "selected" : ""}>${sc}</option>`)
                  .join("")}
              </select>
              <label class="flex cursor-pointer items-center gap-1 text-[11px] text-slate-300">
                <input type="checkbox" ${m.isElectronic ? "checked" : ""} onchange="commitMatterElec('${m.id}', this.checked)" class="accent-emerald-500" />
                ELEC
              </label>
            </div>`
          : `${m.isElectronic ? '<span class="mr-1 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">ELEC</span>' : ""}<span class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">${highlightMatchHtml(m.subCategory, q)}</span>`
      }</td>`;
    case "lawyers":
      return `<td class="px-3 py-2 text-slate-300">${
        edit
          ? renderExcelPairHtml(m.id, "lawyers", m.retainingLawyer || "", m.handlingLawyer || "", "수임", "수행", "수임 / 수행")
          : `${highlightMatchHtml(m.retainingLawyer || "-", q)} / ${highlightMatchHtml(m.handlingLawyer || "-", q)}`
      }</td>`;
    case "managementNo":
      return `<td class="px-3 py-2 font-mono tabular-nums text-slate-400">${
        edit
          ? renderExcelSingleHtml(m.id, "managementNo", m.managementNo || "", "관리번호", "text", true)
          : highlightMatchHtml(m.managementNo || "-", q)
      }</td>`;
    case "retainedOn":
      return `<td class="px-3 py-2 tabular-nums text-slate-400">${
        edit
          ? renderExcelSingleHtml(m.id, "retainedOn", m.retainedOn || "", "", "date")
          : highlightMatchHtml(m.retainedOn || "-", q)
      }</td>`;
    case "assistantStaff":
      return `<td class="px-3 py-2 text-slate-400">${
        edit
          ? renderExcelSingleHtml(m.id, "assistantStaff", m.assistantStaff || "", "보조")
          : highlightMatchHtml(m.assistantStaff || "-", q)
      }</td>`;
    case "assignedDepartment":
      return `<td class="px-3 py-2 text-slate-400">${
        edit
          ? renderExcelSingleHtml(m.id, "assignedDepartment", m.assignedDepartment || "", "담당부서")
          : highlightMatchHtml(m.assignedDepartment || "-", q)
      }</td>`;
    case "externalKey":
      return `<td class="px-3 py-2 font-mono tabular-nums text-slate-400">${
        edit
          ? renderExcelSingleHtml(m.id, "externalKey", m.externalKey || "", "키값", "text", true)
          : highlightMatchHtml(m.externalKey || "-", q)
      }</td>`;
    case "relatedCaseNo":
      return `<td class="px-3 py-2 font-mono text-slate-400">${
        edit
          ? renderExcelSingleHtml(m.id, "relatedCaseNo", m.relatedCaseNo || "", "관련사건", "text", true)
          : highlightMatchHtml(m.relatedCaseNo || "-", q)
      }</td>`;
    case "resultNote":
      return `<td class="px-3 py-2 text-slate-400">${
        edit
          ? renderExcelSingleHtml(m.id, "resultNote", m.resultNote || "", "특이[결과]")
          : highlightMatchHtml(m.resultNote || "-", q)
      }</td>`;
    case "registeredAt":
      return `<td class="px-3 py-2 tabular-nums text-slate-400">${
        edit
          ? renderExcelSingleHtml(m.id, "registeredByName", m.registeredByName || "", "등록인")
          : `${escapeHtml(m.registeredAt || "-")} / ${highlightMatchHtml(m.registeredByName || "-", q)}`
      }</td>`;
    case "spare1":
      return `<td class="px-3 py-2 text-slate-400">${
        edit
          ? renderExcelPairHtml(m.id, "spare", m.spare1 || "", m.spare2 || "", "Spare1", "Spare2", "Spare1 / Spare2")
          : highlightMatchHtml([m.spare1, m.spare2].filter(Boolean).join(" / ") || "-", q)
      }</td>`;
    default:
      return `<td class="px-3 py-2">-</td>`;
  }
}

function renderMattersTableHtml(filtered) {
  const c = state.visibleCols;
  const visCols = getOrderedColumns("matters").filter((col) => c[col.key]);

  if (filtered.length === 0 && !(state.matterEditMode && state.showNewMatterRow)) {
    return `
      <div class="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-12 text-center">
        <p class="text-sm font-medium text-slate-300">조건에 맞는 사건이 없습니다.</p>
        <p class="mt-1 text-xs text-slate-500">검색어, 열 필터, 또는 역할 권한(보안 탭)을 확인해 주세요.</p>
      </div>
    `;
  }

  return `
    <div class="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
      <div class="custom-scroll max-h-[70vh] overflow-auto">
        <table class="w-full whitespace-nowrap text-left text-xs">
          <thead class="sticky top-0 z-10 border-b border-slate-800 bg-slate-900 text-slate-400">
            <tr>
              <th class="w-8 px-2.5 py-2.5 text-center">
                <input
                  type="checkbox"
                  aria-label="전체 사건 선택"
                  ${filtered.length > 0 && filtered.every((m) => state.courtSync.selectedMatterIds[m.id]) ? "checked" : ""}
                  onchange="toggleAllMatterBatchSelect(this.checked)"
                  class="h-3.5 w-3.5 accent-emerald-500"
                />
              </th>
              ${visCols
                .map((col) =>
                  renderFilterThHtml(
                    "matters",
                    col.key,
                    col.label,
                    state.matterColFilters,
                    state.matterColSort
                  )
                )
                .join("")}
              ${state.matterEditMode ? '<th class="px-3 py-2.5 text-right">작업</th>' : ""}
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/80">
            ${
              state.matterEditMode && state.showNewMatterRow
                ? `
              <tr class="bg-emerald-950/35">
                <td class="px-2.5 py-2 text-center text-[10px] text-slate-500">+</td>
                ${visCols.map((col) => renderInlineNewMatterCellHtml(col.key)).join("")}
                <td class="px-2.5 py-2 text-right">
                  <button type="button" onclick="addInlineMatterRow()" class="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500">
                    ✓ 추가
                  </button>
                </td>
              </tr>`
                : ""
            }
            ${filtered
              .map((m, idx) => {
                const isSelected = state.detailModal?.kind === "matter" && state.detailModal.id === m.id;
                const isKbFocused = !state.matterEditMode && state.focusedMatterRowIdx === idx;
                const edit = state.matterEditMode;
                const confirmingDel = state.matterConfirmDeleteId === m.id;

                return `
                  <tr
                    ${edit ? "" : `data-matter-row="${m.id}"`}
                    class="${
                      edit
                        ? "hover:bg-slate-800/35"
                        : `cursor-pointer ${
                            isKbFocused
                              ? "bg-emerald-950/50 ring-1 ring-inset ring-emerald-500/60"
                              : isSelected
                              ? "bg-emerald-950/40"
                              : "hover:bg-slate-800/50"
                          }`
                    }"
                  >
                    <td class="w-8 px-2.5 py-2 text-center" onclick="event.stopPropagation()">
                      <input
                        type="checkbox"
                        aria-label="${escapeHtml(m.title)} 선택"
                        ${state.courtSync.selectedMatterIds[m.id] ? "checked" : ""}
                        onchange="toggleMatterBatchSelect('${m.id}', this.checked)"
                        class="h-3.5 w-3.5 accent-emerald-500"
                      />
                    </td>
                    ${visCols.map((col) => renderMatterCellHtml(m, col.key, edit)).join("")}
                    ${
                      edit
                        ? `<td class="px-3 py-2 text-right">
                            <div class="inline-flex items-center gap-1">
                              <button type="button" onclick="openDetailModal('matter', '${m.id}')" class="rounded border border-slate-700 px-2 py-0.5 text-[11px] text-slate-200 hover:bg-slate-800">상세</button>
                              ${
                                confirmingDel
                                  ? `<button type="button" onclick="confirmDeleteMatter('${m.id}')" class="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-rose-500">확인</button>
                                     <button type="button" onclick="cancelDeleteMatter()" class="rounded border border-slate-700 px-1.5 py-0.5 text-[11px] text-slate-300">취소</button>`
                                  : `<button type="button" onclick="askDeleteMatter('${m.id}')" class="rounded border border-rose-500/40 px-2 py-0.5 text-[11px] text-rose-300 hover:bg-rose-500/15">삭제</button>`
                              }
                            </div>
                          </td>`
                        : ""
                    }
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function patchMattersSyncWidget() {
  const slot = document.getElementById("matters-sync-widget-slot");
  if (slot) slot.innerHTML = renderCourtSyncControlWidgetHtml(true);
}

function patchMattersWorkspace() {
  const filtered = getFilteredMatters();
  const visibleCount = getVisibleMatters().length;
  const countBadge = document.getElementById("matters-count-badge");
  if (countBadge) countBadge.textContent = `${filtered.length} / ${visibleCount}건`;

  const tableWrap = document.getElementById("matters-table-container");
  if (!tableWrap) return;
  tableWrap.innerHTML = renderMattersTableHtml(filtered);
}

function renderMatters() {
  const persona = getActivePersona();
  const roleMeta = SECURITY_ROLE_META[persona.role] || SECURITY_ROLE_META.staff;
  const assignedNames =
    persona.role === "staff" ? getAssignedLawyerNames(persona.id) : [];
  const visible = getVisibleMatters();
  const lawyers = [...new Set(visible.map((m) => m.handlingLawyer).filter(Boolean))].sort();
  const filters = [
    { key: "all", label: "전체" },
    { key: "active", label: "진행중" },
    { key: "this_week", label: "이번주 기일" },
    { key: "unacked", label: "미확인 기일" },
    { key: "elec", label: "ELEC 전자" },
  ];
  const activeColFilterCount = Object.values(state.matterColFilters).filter(Array.isArray).length;

  return `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-xl font-bold text-white">사건 관리</h1>
            <span id="matters-count-badge" class="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-emerald-300"></span>
          </div>
          <p class="mt-0.5 text-xs text-slate-400">
            ${
              persona.role === "staff"
                ? `<strong class="text-emerald-300">${escapeHtml(persona.name)}</strong> (${escapeHtml(roleMeta.label)} · 배정: ${escapeHtml(assignedNames.length ? assignedNames.join(", ") : "없음")}) · 미배정 사건 자동 숨김`
                : `<strong class="text-slate-200">${escapeHtml(persona.name)}</strong> (${escapeHtml(roleMeta.label)}) 권한`
            } · 열 제목 클릭 필터 · 보기/편집 · 행 클릭 시 상세 모달
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <div class="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-0.5">
            <button type="button" onclick="setMatterEditMode(false)" class="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium ${!state.matterEditMode ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"}">
              <span>👁 보기 모드</span>
            </button>
            <button type="button" onclick="setMatterEditMode(true)" class="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium ${state.matterEditMode ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"}">
              <span>✎ 편집 모드</span>
              <kbd class="lv-kbd opacity-75">E</kbd>
            </button>
          </div>
          <button type="button" onclick="openIntakeModal()" class="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500">
            <span>+ 빠른 사건 등록</span>
            <kbd class="lv-kbd border-emerald-400/50 bg-emerald-700/80 text-white">N</kbd>
          </button>
        </div>
      </div>

      <div id="matters-sync-widget-slot">
        ${renderCourtSyncControlWidgetHtml(true)}
      </div>

      <!-- Fixed Search & Filter Toolbar -->
      <div class="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
        <div class="flex flex-wrap items-center gap-2">
          <div class="flex min-w-[260px] flex-1 items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 focus-within:border-emerald-500">
            <span class="text-emerald-400 text-xs">🔍</span>
            <input
              id="matters-quick-search"
              type="text"
              value="${escapeHtml(state.matterQuery)}"
              placeholder="0ms 즉시 검색: 사건번호, 의뢰인·상대방, 초성(ㅎㄱㄷ), 법원/부서, 수임·수행·보조, 관리번호(LV-2026)"
              class="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <select id="matters-subcat-select" class="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-200 outline-none">
            <option value="all">소분류 전체</option>
            ${["민사", "상사", "형사", "가사", "행정", "기타"]
              .map((sc) => `<option value="${sc}" ${state.matterSubCat === sc ? "selected" : ""}>${sc}</option>`)
              .join("")}
          </select>

          <select id="matters-lawyer-select" class="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-200 outline-none">
            <option value="all">수행변호사 전체</option>
            ${lawyers
              .map((l) => `<option value="${escapeHtml(l)}" ${state.matterLawyer === l ? "selected" : ""}>${escapeHtml(l)}</option>`)
              .join("")}
          </select>

          <select id="matters-sort-select" class="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-200 outline-none">
            <option value="hearing" ${state.matterSort === "hearing" ? "selected" : ""}>기일 임박순</option>
            <option value="retained" ${state.matterSort === "retained" ? "selected" : ""}>수임일 최신순</option>
            <option value="caseNo" ${state.matterSort === "caseNo" ? "selected" : ""}>사건번호순</option>
          </select>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-1.5">
            ${filters
              .map(
                (f) => `
              <button type="button" onclick="setMatterFilter('${f.key}')" class="rounded-lg px-2.5 py-1 text-xs font-medium ${
                state.matterFilter === f.key
                  ? "bg-emerald-600 text-white"
                  : "border border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
              }">${f.label}</button>
            `
              )
              .join("")}
            ${
              activeColFilterCount > 0
                ? `<button type="button" onclick="clearAllMatterColFilters()" class="rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/25">✕ 열 필터 ${activeColFilterCount}개 초기화</button>`
                : ""
            }
          </div>

          <div class="relative flex flex-wrap items-center gap-2">
            <div class="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-0.5">
              <button type="button" onclick="applyColPreset('core')" class="rounded-md px-2.5 py-1 text-[11px] font-medium ${
                state.colPresetId === "core" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
              }">핵심 열 보기</button>
              <button type="button" onclick="applyColPreset('all')" class="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium ${
                state.colPresetId === "all" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
              }"><span>전체 열 보기</span><kbd class="lv-kbd opacity-70">V</kbd></button>
              ${state.savedColPresets
                .map(
                  (preset) => `
                <div class="inline-flex items-center rounded-md text-[11px] font-medium ${
                  state.colPresetId === preset.id
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-800/80 text-slate-300 hover:bg-slate-800"
                }">
                  <button type="button" onclick="applyColPreset('${escapeHtml(preset.id)}')" class="px-2 py-1">${escapeHtml(preset.name)}</button>
                  <button type="button" onclick="deleteSavedColPreset('${escapeHtml(preset.id)}')" title="저장된 열 조합 삭제" class="pr-1.5 opacity-75 hover:opacity-100">×</button>
                </div>
              `
                )
                .join("")}
            </div>
            <button type="button" id="btn-toggle-col-picker" onclick="toggleColPicker()" class="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-300 hover:text-white">
              열 선택
            </button>
            ${
              isCustomColOrder("matters")
                ? `<button type="button" onclick="resetColOrder('matters')" class="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-300 hover:text-white" title="드래그로 바꾼 열 순서를 기본값으로 복원">↺ 열 순서 초기화</button>`
                : ""
            }
            ${
              state.colPickerOpen
                ? `<div class="absolute top-9 right-0 z-30 w-72 rounded-xl border border-slate-700 bg-slate-900 p-3.5 shadow-2xl">
                    <div class="mb-2 flex items-center justify-between">
                      <p class="text-xs font-semibold text-slate-200">표시 열 선택 &amp; 조합 저장</p>
                      <button type="button" onclick="toggleColPicker()" class="text-slate-400 hover:text-white">✕</button>
                    </div>
                    <div class="custom-scroll max-h-56 space-y-1.5 overflow-y-auto pr-1">
                      ${MATTER_COLUMNS.map(
                        (col) => `
                        <label class="flex cursor-pointer items-center gap-2 rounded px-1 py-0.5 text-xs text-slate-200 hover:bg-slate-800">
                          <input type="checkbox" ${state.visibleCols[col.key] ? "checked" : ""} onchange="toggleMatterCol('${col.key}')" class="h-3.5 w-3.5 accent-emerald-500" />
                          ${escapeHtml(col.label)}
                        </label>
                      `
                      ).join("")}
                    </div>
                    <div class="mt-3 border-t border-slate-800 pt-2.5">
                      <p class="mb-1.5 text-[11px] text-slate-400">선택 결과를 버튼으로 저장</p>
                      <div class="flex gap-1.5">
                        <input id="col-preset-name-input" type="text" placeholder="예: 기일·담당자 중심" onkeydown="if(!window.KoreanSearch.isImeComposing(event)&&event.key==='Enter'){event.preventDefault();saveCurrentColPreset();}" class="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white outline-none focus:border-emerald-500" />
                        <button type="button" onclick="saveCurrentColPreset()" class="shrink-0 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500">저장</button>
                      </div>
                    </div>
                  </div>`
                : ""
            }
          </div>
        </div>

        ${
          state.matterEditMode
            ? `
          <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs">
            <span class="text-slate-200">
              <strong class="text-emerald-300">엑셀 직접 편집 활성화</strong> · 셀 수정 후 Enter 또는 Tab 이동 시 즉시 반영됩니다.
            </span>
            <div class="flex flex-wrap items-center gap-2">
              <div class="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5">
                <button type="button" onclick="setMatterInputMode('split')" class="rounded-md px-2 py-0.5 text-[11px] font-medium ${state.matterInputMode === "split" ? "bg-emerald-600 text-white" : "text-slate-400"}">입력 방식: 칸칸이</button>
                <button type="button" onclick="setMatterInputMode('delimited')" class="rounded-md px-2 py-0.5 text-[11px] font-medium ${state.matterInputMode === "delimited" ? "bg-emerald-600 text-white" : "text-slate-400"}">구분자(,;/ )</button>
              </div>
              <button type="button" onclick="toggleNewMatterRow()" class="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500">
                ${state.showNewMatterRow ? "새 행 닫기" : "+ 새 행 추가 (Excel)"}
              </button>
            </div>
          </div>`
            : ""
        }
      </div>

      <!-- Full-width Table Container (Row click opens Detail Modal) -->
      <div id="matters-table-container"></div>
    </div>
  `;
}

function bindMattersEvents() {
  const input = document.getElementById("matters-quick-search");
  if (input) {
    input.addEventListener("input", (e) => {
      state.matterQuery = e.target.value;
      patchMattersWorkspace();
    });
  }
  const subSel = document.getElementById("matters-subcat-select");
  if (subSel) {
    subSel.addEventListener("change", (e) => {
      state.matterSubCat = e.target.value;
      patchMattersWorkspace();
    });
  }
  const lawSel = document.getElementById("matters-lawyer-select");
  if (lawSel) {
    lawSel.addEventListener("change", (e) => {
      state.matterLawyer = e.target.value;
      patchMattersWorkspace();
    });
  }
  const sortSel = document.getElementById("matters-sort-select");
  if (sortSel) {
    sortSel.addEventListener("change", (e) => {
      state.matterColSort = null;
      state.matterSort = e.target.value;
      patchMattersWorkspace();
    });
  }
  const tableContainer = document.getElementById("matters-table-container");
  if (tableContainer) {
    tableContainer.addEventListener("click", (e) => {
      if (state.matterEditMode) return;
      if (e.target.closest("th")) return;
      const row = e.target.closest("[data-matter-row]");
      if (!row) return;
      window.openDetailModal("matter", row.getAttribute("data-matter-row"));
    });
  }
  patchMattersWorkspace();
}

function renderMatterDetail() {
  const m = getVisibleMatters().find((x) => x.id === state.selectedMatterId) || getVisibleMatters()[0];
  if (!m) {
    return `
      <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center">
        <p class="text-sm text-rose-300">현재 역할 권한으로는 해당 사건에 접근할 수 없습니다 (RLS 차단).</p>
        <button type="button" onclick="switchTab('matters')" class="mt-4 rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-white">사건 목록으로</button>
      </div>
    `;
  }
  return `
    <div class="space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button type="button" onclick="switchTab('matters')" class="mb-1 text-xs text-slate-400 hover:text-white">
            ← 사건 목록으로
          </button>
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="text-xl font-bold text-white">${escapeHtml(m.caseNo)} · ${escapeHtml(m.title)}</h1>
            ${m.isElectronic ? '<span class="rounded bg-sky-500/20 px-2 py-0.5 text-xs text-sky-300">ELEC</span>' : ""}
            <span class="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">${escapeHtml(m.subCategory)}</span>
          </div>
          <p class="text-xs text-slate-400">${escapeHtml([m.courtName, m.courtDepartment].filter(Boolean).join(" · "))} · 수행: ${escapeHtml(m.handlingLawyer || "-")}</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="simulateCourtSync('${m.id}')" class="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500">
            ↻ 지금 법원 동기화 (시뮬레이션)
          </button>
        </div>
      </div>

      <div class="flex flex-wrap gap-2">
        ${m.parties
          .map(
            (p) => `
          <div class="rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2 text-xs">
            <span class="text-slate-400">${escapeHtml(p.position || p.role)}: </span>
            <span class="font-medium text-white">${escapeHtml(p.name)}</span>
          </div>
        `
          )
          .join("")}
      </div>

      <dl class="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-5 text-xs sm:grid-cols-2 lg:grid-cols-4">
        <div><dt class="text-slate-500">키값 / 관리번호</dt><dd class="mt-0.5 font-mono text-slate-200">${escapeHtml(m.externalKey || "-")} / ${escapeHtml(m.managementNo || "-")}</dd></div>
        <div><dt class="text-slate-500">수임 / 수행 / 보조</dt><dd class="mt-0.5 text-slate-200">${escapeHtml(m.retainingLawyer || "-")} / ${escapeHtml(m.handlingLawyer || "-")} / ${escapeHtml(m.assistantStaff || "-")}</dd></div>
        <div><dt class="text-slate-500">담당부서 / 수임일</dt><dd class="mt-0.5 tabular-nums text-slate-200">${escapeHtml(m.assignedDepartment || "-")} / ${escapeHtml(m.retainedOn || "-")}</dd></div>
        <div><dt class="text-slate-500">등록일 / 등록인</dt><dd class="mt-0.5 tabular-nums text-slate-200">${escapeHtml(m.registeredAt || "-")} / ${escapeHtml(m.registeredByName || "-")}</dd></div>
        <div><dt class="text-slate-500">관련사건</dt><dd class="mt-0.5 font-mono text-slate-200">${escapeHtml(m.relatedCaseNo || "-")}</dd></div>
        <div><dt class="text-slate-500">특이[결과]</dt><dd class="mt-0.5 text-slate-200">${escapeHtml(m.resultNote || "-")}</dd></div>
        <div class="sm:col-span-2"><dt class="text-slate-500">Spare1 / Spare2</dt><dd class="mt-0.5 text-slate-200">${escapeHtml(m.spare1 || "-")} / ${escapeHtml(m.spare2 || "-")}</dd></div>
      </dl>

      <section class="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 class="mb-4 text-sm font-semibold text-white">기일 히스토리 &amp; 확인(Ack)</h2>
        <div class="space-y-2.5">
          ${
            m.hearings.length === 0
              ? '<p class="text-xs text-slate-500">등록된 기일이 없습니다.</p>'
              : m.hearings
                  .map(
                    (h) => `
                <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-3">
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-semibold text-white">${escapeHtml(h.hearingType)}</span>
                      <span class="rounded px-1.5 py-0.5 text-[10px] font-medium ${
                        h.changeState === "confirmed"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-amber-500/20 text-amber-300"
                      }">${h.changeState === "confirmed" ? "확인완료" : h.changeState === "updated" ? "변경됨" : "신규"}</span>
                    </div>
                    <p class="mt-0.5 text-xs tabular-nums text-slate-400">
                      ${formatKst(h.scheduledAt)} · ${escapeHtml(h.courtroom)} · 출처: ${escapeHtml(h.source)}
                    </p>
                  </div>
                  ${
                    h.changeState !== "confirmed"
                      ? `<button type="button" onclick="ackDemoHearing('${m.id}', '${h.id}')" class="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500">확인(Ack)</button>`
                      : `<span class="text-xs text-emerald-400">✓ 담당자 확인됨</span>`
                  }
                </div>
              `
                  )
                  .join("")
          }
        </div>
      </section>

      ${renderMatterCourtWidgetsHtml(m)}
    </div>
  `;
}

function renderInlineNewClientCellHtml(colKey) {
  switch (colKey) {
    case "type":
      return `<td class="px-3 py-2">${
        state.clientInputMode === "delimited"
          ? '<span class="text-[11px] text-slate-400">다음 칸 구분입력</span>'
          : `<select id="nc-type" class="rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 text-xs text-white"><option value="person">개인</option><option value="corp">법인</option></select>`
      }</td>`;
    case "name":
      return `<td class="px-3 py-2"><input id="nc-name" type="text" placeholder="${state.clientInputMode === "delimited" ? "법인 / (주)새롬" : "성명 / 법인명 *"}" class="w-full min-w-[130px] rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 text-xs text-white outline-none" /></td>`;
    case "assignedLawyer":
      return `<td class="px-3 py-2"><input id="nc-lawyer" type="text" placeholder="담당 변호사" class="w-full min-w-[110px] rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 text-xs text-white outline-none" /></td>`;
    case "linkedMatters":
      return `<td class="px-3 py-2 text-[11px] text-slate-500">자동 연결</td>`;
    case "phone":
      return `<td class="px-3 py-2"><input id="nc-phone" type="text" placeholder="${state.clientInputMode === "delimited" ? "연락처 / 주민·사업자번호" : "010-0000-0000"}" class="w-full min-w-[125px] rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 font-mono text-xs text-white outline-none" /></td>`;
    case "email":
      return `<td class="px-3 py-2"><input id="nc-email" type="email" placeholder="이메일" class="w-full min-w-[140px] rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 text-xs text-white outline-none" /></td>`;
    case "address":
      return `<td class="px-3 py-2"><input id="nc-address" type="text" placeholder="주소" class="w-full min-w-[160px] rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 text-xs text-white outline-none" /></td>`;
    case "idNumber":
      return `<td class="px-3 py-2"><input id="nc-id" type="text" placeholder="주민/사업자번호" class="w-full min-w-[125px] rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 font-mono text-xs text-white outline-none" /></td>`;
    case "companyOrTitle":
      return `<td class="px-3 py-2"><input id="nc-company" type="text" placeholder="소속 · 직책" class="w-full min-w-[120px] rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 text-xs text-white outline-none" /></td>`;
    case "memo":
      return `<td class="px-3 py-2"><input id="nc-memo" type="text" placeholder="메모" class="w-full min-w-[110px] rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 text-xs text-white outline-none" /></td>`;
    default:
      return `<td class="px-3 py-2">-</td>`;
  }
}

function renderClientCellHtml(c, colKey, edit, isRevealed) {
  const q = state.clientQuery;
  const linked = getClientLinkedMatters(c);
  const assignedLawyer = getClientAssignedLawyerLabel(c);

  switch (colKey) {
    case "type":
      return `<td class="px-3.5 py-2.5 text-slate-300">${
        edit
          ? `<select onchange="commitClientField('${c.id}', 'type', this.value)" class="rounded border border-slate-700 bg-slate-950 px-1.5 py-1 text-xs text-white">
              <option value="person" ${c.type === "person" ? "selected" : ""}>개인</option>
              <option value="corp" ${c.type === "corp" ? "selected" : ""}>법인</option>
            </select>`
          : `<span class="rounded bg-slate-800 px-2 py-0.5 text-[11px] ${c.type === "corp" ? "text-emerald-300" : "text-slate-300"}">${c.type === "corp" ? "법인" : "개인"}</span>`
      }</td>`;
    case "name":
      return `<td class="px-3.5 py-2.5 font-medium text-white">${
        edit
          ? state.clientInputMode === "delimited"
            ? `<input type="text" value="${escapeHtml(`${c.type === "corp" ? "법인" : "개인"} / ${c.name}`)}" onchange="commitClientDelimitedName(this, '${c.id}')" onkeydown="handleExcelCellKey(event)" title="개인 또는 법인 / 성명" class="w-full min-w-[160px] rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white outline-none focus:border-emerald-500" />`
            : `<input type="text" value="${escapeHtml(c.name)}" onchange="commitClientField('${c.id}', 'name', this.value)" onkeydown="handleExcelCellKey(event)" class="w-full min-w-[120px] rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white outline-none focus:border-emerald-500" />`
          : highlightMatchHtml(c.name, q)
      }</td>`;
    case "assignedLawyer":
      return `<td class="px-3.5 py-2.5 text-slate-200">${
        edit
          ? `<input type="text" value="${escapeHtml(c.assignedLawyer || "")}" placeholder="${escapeHtml(assignedLawyer)}" onchange="commitClientField('${c.id}', 'assignedLawyer', this.value)" onkeydown="handleExcelCellKey(event)" class="w-full min-w-[110px] rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white outline-none focus:border-emerald-500" />`
          : `<span class="inline-flex items-center rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] text-sky-300">${highlightMatchHtml(assignedLawyer, q)}</span>`
      }</td>`;
    case "linkedMatters":
      return `<td class="px-3.5 py-2.5" onclick="event.stopPropagation()">${
        linked.length === 0
          ? '<span class="text-slate-500">-</span>'
          : `<div class="flex flex-wrap gap-1">${linked
              .map(
                (lm) => `
              <button
                type="button"
                onclick="openDetailModal('matter', '${lm.id}')"
                title="${escapeHtml(lm.title)}"
                class="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-[11px] text-slate-200 hover:border-emerald-500/60"
              >
                <span class="font-mono text-emerald-300">${highlightMatchHtml(lm.caseNo, q)}</span>
                <span class="max-w-[110px] truncate text-slate-400">${highlightMatchHtml(lm.title, q)}</span>
              </button>`
              )
              .join("")}</div>`
      }</td>`;
    case "phone":
      return `<td class="px-3.5 py-2.5 font-mono tabular-nums ${isRevealed ? "text-emerald-300" : "text-slate-300"}">${
        edit
          ? state.clientInputMode === "delimited"
            ? `<input type="text" value="${isRevealed ? escapeHtml(`${c.phone} / ${c.idNumber}`) : ""}" placeholder="${escapeHtml(`${c.phoneMasked} / ${c.idMasked}`)}" onchange="commitClientDelimitedPii(this, '${c.id}')" onkeydown="handleExcelCellKey(event)" class="w-full min-w-[180px] rounded border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-xs text-white outline-none focus:border-emerald-500" />`
            : `<input type="text" value="${isRevealed ? escapeHtml(c.phone) : ""}" placeholder="${escapeHtml(c.phoneMasked || "새 연락처")}" onchange="commitClientField('${c.id}', 'phone', this.value)" onkeydown="handleExcelCellKey(event)" class="w-full min-w-[120px] rounded border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-xs text-white outline-none focus:border-emerald-500" />`
          : isRevealed
          ? highlightMatchHtml(c.phone, q)
          : highlightMatchHtml(c.phoneMasked, q)
      }</td>`;
    case "email":
      return `<td class="px-3.5 py-2.5 text-slate-300">${
        edit
          ? `<input type="email" value="${escapeHtml(c.email || "")}" placeholder="이메일" onchange="commitClientField('${c.id}', 'email', this.value)" onkeydown="handleExcelCellKey(event)" class="w-full min-w-[150px] rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white outline-none focus:border-emerald-500" />`
          : highlightMatchHtml(c.email || "-", q)
      }</td>`;
    case "address":
      return `<td class="max-w-[240px] truncate px-3.5 py-2.5 text-slate-300" title="${escapeHtml(c.address || "")}">${
        edit
          ? `<input type="text" value="${escapeHtml(c.address || "")}" placeholder="주소" onchange="commitClientField('${c.id}', 'address', this.value)" onkeydown="handleExcelCellKey(event)" class="w-full min-w-[170px] rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white outline-none focus:border-emerald-500" />`
          : highlightMatchHtml(c.address || "-", q)
      }</td>`;
    case "idNumber":
      return `<td class="px-3.5 py-2.5 font-mono tabular-nums ${isRevealed ? "text-emerald-300" : "text-slate-300"}">${
        edit
          ? `<input type="text" value="${isRevealed ? escapeHtml(c.idNumber) : ""}" placeholder="${escapeHtml(c.idMasked || "식별번호")}" onchange="commitClientField('${c.id}', 'idNumber', this.value)" onkeydown="handleExcelCellKey(event)" class="w-full min-w-[130px] rounded border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-xs text-white outline-none focus:border-emerald-500" />`
          : isRevealed
          ? highlightMatchHtml(c.idNumber, q)
          : highlightMatchHtml(c.idMasked, q)
      }</td>`;
    case "companyOrTitle":
      return `<td class="max-w-[180px] truncate px-3.5 py-2.5 text-slate-300">${
        edit
          ? `<input type="text" value="${escapeHtml(c.companyOrTitle || "")}" placeholder="소속 · 직책" onchange="commitClientField('${c.id}', 'companyOrTitle', this.value)" onkeydown="handleExcelCellKey(event)" class="w-full min-w-[130px] rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white outline-none focus:border-emerald-500" />`
          : highlightMatchHtml(c.companyOrTitle || "-", q)
      }</td>`;
    case "memo":
      return `<td class="max-w-[200px] truncate px-3.5 py-2.5 text-slate-400" title="${escapeHtml(c.memo || "")}">${
        edit
          ? `<input type="text" value="${escapeHtml(c.memo || "")}" placeholder="메모" onchange="commitClientField('${c.id}', 'memo', this.value)" onkeydown="handleExcelCellKey(event)" class="w-full min-w-[120px] rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white outline-none focus:border-emerald-500" />`
          : highlightMatchHtml(c.memo || "-", q)
      }</td>`;
    default:
      return `<td class="px-3.5 py-2.5">-</td>`;
  }
}

function renderClientsTableHtml() {
  const rows = getFilteredClients();
  const edit = state.clientEditMode;
  const orderedCols = getOrderedColumns("clients");

  return `
      <div class="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50">
        <div class="custom-scroll max-h-[68vh] overflow-auto">
          <table class="w-full whitespace-nowrap text-left text-xs">
            <thead class="sticky top-0 z-10 border-b border-slate-800 bg-slate-900 text-slate-400">
              <tr>
                ${orderedCols
                  .map((col) =>
                    renderFilterThHtml(
                      "clients",
                      col.key,
                      col.label,
                      state.clientColFilters,
                      state.clientColSort
                    )
                  )
                  .join("")}
                <th class="px-3.5 py-2.5 text-right">${edit ? "PII · 작업" : "PII 복호화"}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/80">
              ${
                edit && state.showNewClientRow
                  ? `
                <tr class="bg-emerald-950/35">
                  ${orderedCols.map((col) => renderInlineNewClientCellHtml(col.key)).join("")}
                  <td class="px-3 py-2 text-right">
                    <button type="button" onclick="addInlineClientRow()" class="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500">✓ 추가</button>
                  </td>
                </tr>`
                  : ""
              }
              ${
                rows.length === 0
                  ? `<tr><td colspan="${orderedCols.length + 1}" class="px-6 py-12 text-center text-xs text-slate-500">검색 조건 또는 열 필터에 일치하는 고객이 없습니다.</td></tr>`
                  : rows
                      .map((c, idx) => {
                        const isRevealed = Boolean(state.revealedClients[c.id]);
                        const confirmingDel = state.clientConfirmDeleteId === c.id;
                        const isKbFocused = !edit && state.focusedClientRowIdx === idx;
                        return `
                  <tr
                    ${edit ? "" : `data-client-row="${c.id}" onclick="openDetailModal('client', '${c.id}')"`}
                    class="${
                      edit
                        ? "hover:bg-slate-900/70"
                        : `cursor-pointer ${
                            isKbFocused
                              ? "bg-emerald-950/50 ring-1 ring-inset ring-emerald-500/60"
                              : "hover:bg-slate-800/50"
                          }`
                    }"
                  >
                    ${orderedCols
                      .map((col) => renderClientCellHtml(c, col.key, edit, isRevealed))
                      .join("")}
                    <td class="px-3.5 py-2.5 text-right" onclick="event.stopPropagation()">
                      <div class="inline-flex items-center gap-1.5">
                        <button type="button" onclick="toggleRevealPii('${c.id}')" class="rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:border-emerald-500 hover:text-emerald-300">
                          ${isRevealed ? "다시 가리기" : "👁 원문 보기"}
                        </button>
                        ${
                          edit
                            ? `<button type="button" onclick="openDetailModal('client', '${c.id}')" class="rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-800">상세</button>
                               ${
                                 confirmingDel
                                   ? `<button type="button" onclick="confirmDeleteClient('${c.id}')" class="rounded bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white">확인</button>
                                      <button type="button" onclick="cancelDeleteClient()" class="rounded border border-slate-700 px-1.5 py-1 text-[11px] text-slate-300">취소</button>`
                                   : `<button type="button" onclick="askDeleteClient('${c.id}')" class="rounded border border-rose-500/40 px-2 py-1 text-[11px] text-rose-300 hover:bg-rose-500/15">삭제</button>`
                               }`
                            : ""
                        }
                      </div>
                    </td>
                  </tr>
                `;
                      })
                      .join("")
              }
            </tbody>
          </table>
        </div>
      </div>`;
}

function patchClientsWorkspace() {
  const rows = getFilteredClients();
  const badge = document.getElementById("clients-count-badge");
  if (badge) badge.textContent = `${rows.length} / ${state.clients.length}명`;
  const wrap = document.getElementById("clients-table-container");
  if (wrap) wrap.innerHTML = renderClientsTableHtml();
}

function renderClients() {
  const persona = getActivePersona();
  const roleMeta = SECURITY_ROLE_META[persona.role] || SECURITY_ROLE_META.staff;
  const rows = getFilteredClients();
  const edit = state.clientEditMode;
  const activeColFilterCount = Object.values(state.clientColFilters).filter(Array.isArray).length;
  const allVisibleRevealed =
    rows.length > 0 && rows.every((c) => Boolean(state.revealedClients[c.id]));

  return `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-xl font-bold text-white">고객(의뢰인) · PII 암호화 관리</h1>
            <span id="clients-count-badge" class="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-emerald-300">${rows.length} / ${state.clients.length}명</span>
          </div>
          <p class="mt-0.5 text-xs text-slate-400">
            <strong class="text-slate-200">${escapeHtml(persona.name)}</strong> (${escapeHtml(roleMeta.label)}) · 담당 변호사 · 연결 사건 · 주소/이메일 포함 · 열 드래그 순서 변경 자동 저장
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="btn-toggle-all-pii"
            onclick="toggleRevealAllPii()"
            ${rows.length === 0 ? "disabled" : ""}
            class="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition disabled:opacity-40 ${
              allVisibleRevealed
                ? "border-rose-500/50 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
            }"
          >
            <span>${allVisibleRevealed ? "🙈 전체 PII 가리기" : `👁 전체 PII 복호화 (${rows.length}명)`}</span>
            <kbd class="lv-kbd opacity-75">P</kbd>
          </button>
          <div class="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-0.5">
            <button type="button" onclick="setClientEditMode(false)" class="rounded-lg px-3 py-1.5 text-xs font-medium ${!edit ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"}">
              👁 보기 모드
            </button>
            <button type="button" onclick="setClientEditMode(true)" class="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium ${edit ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"}">
              <span>✎ 편집 모드</span>
              <kbd class="lv-kbd opacity-75">E</kbd>
            </button>
          </div>
          <button type="button" onclick="openClientIntakeModal()" class="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500">
            <span>+ 새 고객 등록</span>
            <kbd class="lv-kbd border-emerald-400/50 bg-emerald-700/80 text-white">N</kbd>
          </button>
        </div>
      </div>

      <div class="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
        <div class="flex flex-wrap items-center gap-2">
          <div class="flex min-w-[240px] flex-1 items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 focus-within:border-emerald-500">
            <span class="text-emerald-400 text-xs">🔍</span>
            <input
              id="clients-quick-search"
              type="text"
              value="${escapeHtml(state.clientQuery)}"
              oninput="setClientQuery(this.value)"
              placeholder="성명, 초성(ㅎㄱㄷ), 담당변호사, 연결사건, 주소/이메일, 전화 뒷4자리(5678) 검색..."
              class="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
            />
            <kbd class="lv-kbd">/</kbd>
          </div>
          ${
            activeColFilterCount > 0 || state.clientColSort
              ? `<button type="button" onclick="clearAllClientColFilters()" class="rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-medium text-amber-200 hover:bg-amber-500/25">✕ 필터·정렬 초기화</button>`
              : ""
          }
          ${
            isCustomColOrder("clients")
              ? `<button type="button" onclick="resetColOrder('clients')" class="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] text-slate-300 hover:text-white">↺ 열 순서 초기화</button>`
              : ""
          }
        </div>

        ${
          edit
            ? `
          <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs">
            <span class="text-slate-200">
              <strong class="text-emerald-300">엑셀 직접 편집</strong> · 연락처/식별번호는 새 값 입력 시에만 갱신되며 * 마스킹 값은 덮어쓰지 않습니다.
            </span>
            <div class="flex flex-wrap items-center gap-2">
              <div class="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5">
                <button type="button" onclick="setClientInputMode('split')" class="rounded-md px-2 py-0.5 text-[11px] font-medium ${state.clientInputMode === "split" ? "bg-emerald-600 text-white" : "text-slate-400"}">입력 방식: 칸칸이</button>
                <button type="button" onclick="setClientInputMode('delimited')" class="rounded-md px-2 py-0.5 text-[11px] font-medium ${state.clientInputMode === "delimited" ? "bg-emerald-600 text-white" : "text-slate-400"}">구분자(,;/ )</button>
              </div>
              <button type="button" onclick="toggleNewClientRow()" class="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500">
                ${state.showNewClientRow ? "새 행 닫기" : "+ 새 행 추가 (Excel)"}
              </button>
            </div>
          </div>`
            : ""
        }
      </div>

      <div id="clients-table-container">
        ${renderClientsTableHtml()}
      </div>
    </div>
  `;
}

const SECURITY_ROLE_META = {
  owner: {
    label: "대표변호사",
    scope: "사무소 전체 사건 · 고객 · 보안 설정",
    badgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  lawyer: {
    label: "소속변호사",
    scope: "본인 담당 사건만 열람 · 관리",
    badgeClass: "border-sky-500/40 bg-sky-500/15 text-sky-300",
  },
  staff: {
    label: "송무직원",
    scope: "배정된 담당 변호사의 사건만 열람",
    badgeClass: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  },
};

const AUDIT_ACTION_META = {
  STAFF_LAWYER_ASSIGN: {
    label: "권한 허용",
    category: "permission",
    badgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  STAFF_LAWYER_REVOKE: {
    label: "권한 해제",
    category: "permission",
    badgeClass: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  },
  USER_KILL_SWITCH_SUSPEND: {
    label: "계정 즉시 차단",
    category: "account",
    badgeClass: "border-rose-500/40 bg-rose-500/15 text-rose-300",
  },
  USER_REACTIVATE: {
    label: "계정 접속 복구",
    category: "account",
    badgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  CLIENT_PII_REVEAL: {
    label: "개인정보 열람",
    category: "pii",
    badgeClass: "border-sky-500/40 bg-sky-500/15 text-sky-300",
  },
  CLIENT_PII_REVEAL_BULK: {
    label: "개인정보 일괄 열람",
    category: "pii",
    badgeClass: "border-sky-500/40 bg-sky-500/15 text-sky-300",
  },
  CLIENT_CREATE: {
    label: "고객 등록",
    category: "pii",
    badgeClass: "border-sky-500/40 bg-sky-500/15 text-sky-300",
  },
  CLIENT_UPDATE: {
    label: "고객 정보 수정",
    category: "pii",
    badgeClass: "border-sky-500/40 bg-sky-500/15 text-sky-300",
  },
  CLIENT_DELETE: {
    label: "고객 삭제",
    category: "pii",
    badgeClass: "border-rose-500/40 bg-rose-500/15 text-rose-300",
  },
  COURT_HEARING_SYNC: {
    label: "법원 기일 동기화",
    category: "matter",
    badgeClass: "border-slate-700 bg-slate-800/90 text-slate-300",
  },
  COURT_SYNC_ALL: {
    label: "법원 일괄 동기화",
    category: "matter",
    badgeClass: "border-sky-500/40 bg-sky-500/15 text-sky-300",
  },
  COURT_HEARING_ACK: {
    label: "기일 확인 완료",
    category: "matter",
    badgeClass: "border-slate-700 bg-slate-800/90 text-slate-300",
  },
  COURT_DELIVERY_ACK: {
    label: "전자송달 열람 확인",
    category: "matter",
    badgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  CONFLICT_CHECK_PASS: {
    label: "이해충돌 점검 통과",
    category: "matter",
    badgeClass: "border-slate-700 bg-slate-800/90 text-slate-300",
  },
  MATTER_CREATE: {
    label: "사건 등록",
    category: "matter",
    badgeClass: "border-slate-700 bg-slate-800/90 text-slate-300",
  },
  MATTER_UPDATE: {
    label: "사건 수정",
    category: "matter",
    badgeClass: "border-slate-700 bg-slate-800/90 text-slate-300",
  },
  MATTER_DELETE: {
    label: "사건 삭제",
    category: "matter",
    badgeClass: "border-rose-500/40 bg-rose-500/15 text-rose-300",
  },
  HEARING_CREATE: {
    label: "기일 추가",
    category: "matter",
    badgeClass: "border-slate-700 bg-slate-800/90 text-slate-300",
  },
  HEARING_DELETE: {
    label: "기일 삭제",
    category: "matter",
    badgeClass: "border-rose-500/40 bg-rose-500/15 text-rose-300",
  },
};

function getAuditActionMeta(action) {
  return (
    AUDIT_ACTION_META[action] || {
      label: action,
      category: "matter",
      badgeClass: "border-slate-700 bg-slate-800 text-slate-300",
    }
  );
}

function getAssignedLawyerNames(staffId) {
  const mapped = state.staffLawyerMap[staffId] || [];
  return mapped
    .map((id) => state.teamUsers.find((u) => u.id === id)?.name)
    .filter(Boolean);
}

function getUserAccessibleMatters(user) {
  if (!user || user.status !== "active") return [];
  if (user.role === "owner") return state.matters;
  if (user.role === "lawyer") {
    return state.matters.filter((m) => m.leadLawyerId === user.id);
  }
  if (user.role === "staff") {
    const allowed = state.staffLawyerMap[user.id] || [];
    return state.matters.filter(
      (m) => m.leadLawyerId === user.id || allowed.includes(m.leadLawyerId)
    );
  }
  return [];
}

function renderSecurityAuditTableHtml() {
  const filteredAuditLogs = getFilteredAuditLogs();
  const orderedAuditCols = getOrderedColumns("audit");

  return `
        <div class="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/60">
          <div class="custom-scroll max-h-80 overflow-auto">
            <table class="w-full whitespace-nowrap text-left text-xs">
              <thead class="sticky top-0 z-10 border-b border-slate-800 bg-slate-900 text-slate-400">
                <tr>
                  ${orderedAuditCols
                    .map((col) =>
                      renderFilterThHtml(
                        "audit",
                        col.key,
                        col.label,
                        state.auditColFilters,
                        state.auditColSort
                      )
                    )
                    .join("")}
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/75 tabular-nums">
                ${
                  filteredAuditLogs.length > 0
                    ? filteredAuditLogs
                        .map((l) => {
                          const meta = getAuditActionMeta(l.action);
                          const aq = state.securityAuditQuery;
                          return `
                            <tr class="hover:bg-slate-900/60">
                              ${orderedAuditCols
                                .map((col) => {
                                  switch (col.key) {
                                    case "action":
                                      return `<td class="px-3 py-2">
                                        <div class="flex items-center gap-2">
                                          <span title="${escapeHtml(l.action)}" class="rounded border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}">
                                            ${highlightMatchHtml(meta.label, aq)}
                                          </span>
                                          <span class="hidden font-mono text-[10px] text-slate-500 sm:inline">${highlightMatchHtml(l.action, aq)}</span>
                                        </div>
                                      </td>`;
                                    case "target":
                                      return `<td class="px-3 py-2 text-slate-200">${highlightMatchHtml(l.target, aq)}</td>`;
                                    case "actor":
                                      return `<td class="px-3 py-2 text-slate-300">${highlightMatchHtml(l.actor, aq)}</td>`;
                                    case "time":
                                      return `<td class="px-3 py-2 text-slate-400">${highlightMatchHtml(l.time, aq)}</td>`;
                                    default:
                                      return `<td class="px-3 py-2">-</td>`;
                                  }
                                })
                                .join("")}
                            </tr>
                          `;
                        })
                        .join("")
                    : `<tr><td colspan="${orderedAuditCols.length}" class="px-4 py-8 text-center text-xs text-slate-500">선택한 조건에 일치하는 보안 감사 기록이 없습니다.</td></tr>`
                }
              </tbody>
            </table>
          </div>
        </div>`;
}

function patchSecurityAuditWorkspace() {
  const wrap = document.getElementById("security-audit-table-container");
  if (wrap) wrap.innerHTML = renderSecurityAuditTableHtml();
  const activeAuditColFilterCount = Object.values(state.auditColFilters).filter(Array.isArray).length;
  const hasReset =
    activeAuditColFilterCount > 0 ||
    Boolean(state.auditColSort) ||
    state.securityAuditFilter !== "all" ||
    Boolean(state.securityAuditQuery);
  const resetBtn = document.getElementById("security-audit-reset-btn");
  if (resetBtn) resetBtn.classList.toggle("hidden", !hasReset);
}

function renderSecurity() {
  const persona = getActivePersona();
  const isOwner = persona.role === "owner";
  const isStaff = persona.role === "staff";
  const isReadOnly = !isOwner;
  const personaMeta = SECURITY_ROLE_META[persona.role] || SECURITY_ROLE_META.staff;
  const staffList = state.teamUsers.filter((u) => u.role === "staff");
  const lawyerList = state.teamUsers.filter((u) => u.role === "owner" || u.role === "lawyer");
  const totalUsers = state.teamUsers.length;
  const activeUsersCount = state.teamUsers.filter((u) => u.status === "active").length;
  const suspendedUsersCount = totalUsers - activeUsersCount;
  const mfaEnabledCount = state.teamUsers.filter((u) => Boolean(u.mfa)).length;
  const totalMattersCount = state.matters.length;
  const primaryStaff = isStaff
    ? persona
    : staffList[0] || null;
  const primaryStaffMappedCount = primaryStaff
    ? (state.staffLawyerMap[primaryStaff.id] || []).length
    : 0;
  const primaryStaffMattersCount = primaryStaff
    ? getUserAccessibleMatters(primaryStaff).length
    : 0;
  const myAccessibleCount = getUserAccessibleMatters(persona).length;
  const myAssignedLawyerNames = isStaff ? getAssignedLawyerNames(persona.id) : [];

  const auditFilterTabs = [
    { key: "all", label: "전체" },
    { key: "permission", label: "권한 변경" },
    { key: "pii", label: "개인정보 열람" },
    { key: "account", label: "계정 차단" },
    { key: "matter", label: "사건·기일" },
  ];

  const activeAuditColFilterCount = Object.values(state.auditColFilters).filter(Array.isArray).length;
  const hasAuditReset =
    activeAuditColFilterCount > 0 ||
    Boolean(state.auditColSort) ||
    state.securityAuditFilter !== "all" ||
    Boolean(state.securityAuditQuery);

  const staffVisibleList = isStaff ? [persona] : staffList;

  return `
    <div class="space-y-6">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 class="text-xl font-bold text-white">
            ${isStaff ? "내 권한 · 보안 현황" : "보안 · 권한 관리"}
          </h1>
          <p class="mt-1 text-xs text-slate-400">
            ${
              isStaff
                ? `${escapeHtml(persona.name)}(송무직원)에게 부여된 사건 열람 범위와 계정 보안·열람 기록을 확인합니다.`
                : "누가 어떤 사건을 볼 수 있는지 설정하고, 퇴사 시 즉시 접속을 차단하며 모든 열람 이력을 보관합니다."
            }
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          ${
            isOwner
              ? `<button type="button" onclick="switchPersona('u3')" class="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/20">
                  ↩ 송무직원(박송무 과장) 시점으로 돌아가기
                </button>`
              : ""
          }
          <span class="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
            DB 행 단위 접근 통제(RLS) 적용 중
          </span>
        </div>
      </div>

      ${
        isReadOnly
          ? `<div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3">
              <div class="space-y-0.5">
                <p class="text-xs font-semibold text-amber-200">
                  ${
                    isStaff
                      ? `현재 송무직원(${escapeHtml(persona.name)}) 시점으로 보고 있습니다.`
                      : `현재 ${escapeHtml(personaMeta.label)}(${escapeHtml(persona.name)}) 시점으로 보고 있습니다.`
                  }
                </p>
                <p class="text-[11px] text-amber-100/80">
                  본인의 열람 허용 범위와 보안 상태를 확인할 수 있으며, 권한 변경·퇴사자 차단은 대표변호사(관리자)만 실행할 수 있습니다.
                </p>
              </div>
              <button
                type="button"
                onclick="switchPersona('u1')"
                class="shrink-0 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30"
              >
                대표변호사(관리자) 시점으로 전환해 변경 체험 →
              </button>
            </div>`
          : ""
      }

      <!-- 1. Security Summary KPI Cards -->
      ${
        isStaff
          ? `<section class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div class="rounded-2xl border ${
                persona.status === "active"
                  ? "border-slate-800 bg-slate-900/70"
                  : "border-rose-500/40 bg-rose-950/20"
              } p-4">
                <p class="text-[11px] font-medium text-slate-400">내 계정 상태</p>
                <p class="mt-1.5 text-lg font-bold ${
                  persona.status === "active" ? "text-emerald-300" : "text-rose-300"
                } tabular-nums">
                  ${persona.status === "active" ? "정상 활성" : "접속 차단됨"}
                </p>
                <p class="mt-1 text-[11px] text-slate-300 tabular-nums">
                  송무직원 · 사건 ${myAccessibleCount}/${totalMattersCount}건 열람
                </p>
              </div>

              <div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <p class="text-[11px] font-medium text-slate-400">내 배정 담당변호사</p>
                <p class="mt-1.5 text-lg font-bold text-white tabular-nums">
                  ${primaryStaffMappedCount} / ${lawyerList.length}명
                </p>
                <p class="mt-1 text-[11px] text-amber-300">
                  ${myAssignedLawyerNames.length ? escapeHtml(myAssignedLawyerNames.join(", ")) : "배정된 변호사 없음"}
                </p>
              </div>

              <div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <p class="text-[11px] font-medium text-slate-400">내 2차 인증 보호</p>
                <p class="mt-1.5 text-lg font-bold text-white">
                  ${escapeHtml(persona.mfa)}
                </p>
                <p class="mt-1 text-[11px] text-emerald-400">
                  로그인 2차 인증 활성 중
                </p>
              </div>

              <div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <p class="text-[11px] font-medium text-slate-400">개인정보 암호화 &amp; 감사 기록</p>
                <p class="mt-1.5 text-lg font-bold text-white tabular-nums">
                  AES-256 보호
                </p>
                <p class="mt-1 text-[11px] text-sky-300 tabular-nums">
                  위변조 방지 기록 ${state.auditLogs.length}건 보관 중
                </p>
              </div>
            </section>`
          : `<section class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div class="rounded-2xl border ${
                suspendedUsersCount > 0
                  ? "border-rose-500/40 bg-rose-950/20"
                  : "border-slate-800 bg-slate-900/70"
              } p-4">
                <p class="text-[11px] font-medium text-slate-400">활성 구성원</p>
                <p class="mt-1.5 text-lg font-bold ${
                  suspendedUsersCount > 0 ? "text-rose-300" : "text-white"
                } tabular-nums">
                  활성 ${activeUsersCount} / 전체 ${totalUsers}명
                </p>
                <p class="mt-1 text-[11px] ${
                  suspendedUsersCount > 0 ? "text-rose-300" : "text-emerald-400"
                }">
                  ${suspendedUsersCount > 0 ? `차단된 계정 ${suspendedUsersCount}명 있음` : "모든 구성원 정상 접속 가능"}
                </p>
              </div>

              <div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <p class="text-[11px] font-medium text-slate-400">직원 권한 배정</p>
                <p class="mt-1.5 text-lg font-bold text-white tabular-nums">
                  변호사 ${primaryStaffMappedCount}/${lawyerList.length}명
                </p>
                <p class="mt-1 text-[11px] text-amber-300 tabular-nums">
                  ${primaryStaff ? `${escapeHtml(primaryStaff.name)} · 사건 ${primaryStaffMattersCount}/${totalMattersCount}건 열람` : "배정 대기"}
                </p>
              </div>

              <div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <p class="text-[11px] font-medium text-slate-400">2차 인증 보호</p>
                <p class="mt-1.5 text-lg font-bold text-white tabular-nums">
                  ${mfaEnabledCount === totalUsers ? "전원 보호 중" : `${mfaEnabledCount}/${totalUsers}명`}
                </p>
                <p class="mt-1 text-[11px] text-emerald-400">
                  TOTP · Passkey 인증 (${mfaEnabledCount}/${totalUsers}명)
                </p>
              </div>

              <div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <p class="text-[11px] font-medium text-slate-400">개인정보 암호화 &amp; 감사 기록</p>
                <p class="mt-1.5 text-lg font-bold text-white tabular-nums">
                  AES-256 보호
                </p>
                <p class="mt-1 text-[11px] text-sky-300 tabular-nums">
                  위변조 방지 기록 ${state.auditLogs.length}건 보관 중
                </p>
              </div>
            </section>`
      }

      <!-- 2. Role Default Access Guide -->
      <section class="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-xs font-semibold uppercase tracking-wider text-slate-300">
            역할별 기본 접근 원칙
          </h2>
          <span class="text-[11px] text-slate-400">
            권한이 없는 사건은 목록과 검색 결과에서 처음부터 보이지 않습니다.
          </span>
        </div>
        <div class="grid gap-3 md:grid-cols-3">
          <div class="rounded-xl border ${
            persona.role === "owner"
              ? "border-emerald-400/70 bg-emerald-500/10"
              : "border-emerald-500/25 bg-slate-950/75"
          } p-3.5">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <span class="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                  대표변호사
                </span>
                ${
                  persona.role === "owner"
                    ? `<span class="rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">현재 내 역할</span>`
                    : ""
                }
              </div>
              <span class="text-[11px] text-emerald-400">전체 사건 열람</span>
            </div>
            <p class="mt-2 text-xs leading-relaxed text-slate-300">
              사무소의 모든 사건·기일·고객 정보와 직원 권한 매핑, 퇴사자 즉시 차단을 관리합니다.
            </p>
          </div>

          <div class="rounded-xl border ${
            persona.role === "lawyer"
              ? "border-sky-400/70 bg-sky-500/10"
              : "border-sky-500/25 bg-slate-950/75"
          } p-3.5">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <span class="rounded-md border border-sky-500/40 bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-300">
                  소속변호사
                </span>
                ${
                  persona.role === "lawyer"
                    ? `<span class="rounded bg-sky-400 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">현재 내 역할</span>`
                    : ""
                }
              </div>
              <span class="text-[11px] text-sky-300">본인 사건만</span>
            </div>
            <p class="mt-2 text-xs leading-relaxed text-slate-300">
              본인이 담당 변호사로 배정된 사건만 조회하며, 다른 변호사의 사건은 자동으로 숨겨집니다.
            </p>
          </div>

          <div class="rounded-xl border ${
            isStaff
              ? "border-amber-400/70 bg-amber-500/10"
              : "border-amber-500/25 bg-slate-950/75"
          } p-3.5">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <span class="rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                  송무 · 행정 직원
                </span>
                ${
                  isStaff
                    ? `<span class="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">현재 내 역할</span>`
                    : ""
                }
              </div>
              <span class="text-[11px] text-amber-300">허용 변호사 사건만</span>
            </div>
            <p class="mt-2 text-xs leading-relaxed text-slate-300">
              아래에서 열람을 허용한 담당 변호사의 사건과 기일만 볼 수 있고, 미배정 사건은 차단됩니다.
            </p>
          </div>
        </div>
      </section>

      <!-- 3. Staff <-> Lawyer Mapping with Switch Cards & Live Preview -->
      <section class="rounded-2xl border border-emerald-500/30 bg-slate-900/70 p-5">
        <div class="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 class="text-sm font-semibold text-white">
              ${isStaff ? "내 담당 변호사 및 열람 가능 사건 (조회 전용)" : "직원 ↔ 담당 변호사 권한 매핑 (누구의 사건을 볼 수 있나요?)"}
            </h2>
            <p class="mt-0.5 text-xs text-slate-400">
              ${
                isStaff
                  ? "대표변호사가 배정한 담당 변호사의 사건·기일만 열람 가능하며, 미배정 변호사의 사건은 자동으로 차단됩니다."
                  : "변호사 스위치를 켜거나 끄면 해당 직원이 열람 가능한 사건 목록이 즉시 바뀝니다."
              }
            </p>
          </div>
          <div class="flex items-center gap-2">
            ${
              isReadOnly
                ? `<span class="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] text-slate-300">조회 전용 · 대표변호사만 변경 가능</span>`
                : ""
            }
          </div>
        </div>

        <div class="space-y-4">
          ${staffVisibleList
            .map((staff) => {
              const mapped = state.staffLawyerMap[staff.id] || [];
              const accessibleMatters = getUserAccessibleMatters(staff);
              const blockedMattersCount = Math.max(0, totalMattersCount - accessibleMatters.length);
              const isViewingAsStaff = state.activePersonaId === staff.id;
              const isSuspended = staff.status !== "active";

              return `
                <div class="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                  <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-sm font-semibold text-white">${escapeHtml(staff.name)}</span>
                      <span class="text-xs text-slate-400">(${escapeHtml(staff.email)})</span>
                      <span class="rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300 tabular-nums">
                        변호사 ${mapped.length}/${lawyerList.length}명 배정 · 사건 ${accessibleMatters.length}/${totalMattersCount}건 열람 가능
                      </span>
                      ${
                        isSuspended
                          ? `<span class="rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">현재 계정 차단됨</span>`
                          : ""
                      }
                    </div>

                    ${
                      isStaff
                        ? `<button type="button" onclick="switchTab('matters')" class="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25">
                            사건 목록 바로가기 →
                          </button>`
                        : isViewingAsStaff
                        ? `<button type="button" onclick="previewPersonaMatters('u1')" class="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700">
                            ↩ 대표변호사 시점으로 돌아가기
                          </button>`
                        : `<button type="button" onclick="previewPersonaMatters('${staff.id}')" class="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25">
                            👁 ${escapeHtml(staff.name)} 시점으로 사건 보기 →
                          </button>`
                    }
                  </div>

                  <!-- Lawyer Switch Grid -->
                  <div class="mt-3 grid gap-2.5 sm:grid-cols-3">
                    ${lawyerList
                      .map((lawyer) => {
                        const active = mapped.includes(lawyer.id);
                        const lawyerMeta = SECURITY_ROLE_META[lawyer.role] || SECURITY_ROLE_META.lawyer;
                        const lawyerMattersCount = state.matters.filter(
                          (m) => m.leadLawyerId === lawyer.id
                        ).length;
                        return `
                          <button
                            type="button"
                            ${isReadOnly ? "disabled" : ""}
                            onclick="toggleStaffLawyerMap('${staff.id}', '${lawyer.id}')"
                            aria-pressed="${active ? "true" : "false"}"
                            class="flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition disabled:cursor-default ${
                              active
                                ? "border-emerald-500/50 bg-emerald-500/10"
                                : "border-slate-800 bg-slate-900/70 opacity-85"
                            } ${isOwner ? (active ? "hover:bg-emerald-500/15" : "hover:border-slate-700") : ""}"
                          >
                            <div class="min-w-0">
                              <div class="flex items-center gap-1.5">
                                <span class="truncate text-xs font-semibold ${
                                  active ? "text-white" : "text-slate-300"
                                }">${escapeHtml(lawyer.name)}</span>
                              </div>
                              <div class="mt-1 flex items-center gap-1.5 text-[11px]">
                                <span class="rounded border px-1.5 py-0.5 text-[10px] ${lawyerMeta.badgeClass}">${lawyerMeta.label}</span>
                                <span class="text-slate-400 tabular-nums">담당 ${lawyerMattersCount}건</span>
                              </div>
                            </div>

                            <div class="flex shrink-0 flex-col items-end gap-1">
                              <span class="relative inline-flex h-5 w-9 items-center rounded-full transition ${
                                active ? "bg-emerald-500" : "bg-slate-700"
                              }">
                                <span class="inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                                  active ? "translate-x-4" : "translate-x-1"
                                }"></span>
                              </span>
                              <span class="text-[10px] font-semibold ${
                                active ? "text-emerald-300" : "text-slate-400"
                              }">${active ? "열람 허용" : "접근 차단"}</span>
                            </div>
                          </button>
                        `;
                      })
                      .join("")}
                  </div>

                  <!-- Live Preview of Accessible Matters -->
                  <div class="mt-3 rounded-xl border border-slate-800/80 bg-slate-900/55 p-3">
                    <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span class="font-semibold text-slate-300">
                        ${
                          isStaff
                            ? `현재 내가 열람 가능한 사건 (${accessibleMatters.length}건)`
                            : `현재 설정으로 ${escapeHtml(staff.name)}에게 보이는 사건 (${accessibleMatters.length}건)`
                        }
                      </span>
                      <span class="text-slate-400 tabular-nums">
                        ${
                          isSuspended
                            ? "계정 정지 상태여서 모든 사건 열람이 차단되어 있습니다."
                            : `미배정 변호사의 사건 ${blockedMattersCount}건은 목록·검색에서 자동으로 숨겨집니다.`
                        }
                      </span>
                    </div>
                    ${
                      accessibleMatters.length > 0
                        ? `<div class="mt-2 flex flex-wrap gap-1.5">
                            ${accessibleMatters
                              .map(
                                (m) => `
                              <span class="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-950/90 px-2.5 py-1 text-[11px] text-slate-200">
                                <span class="font-mono text-emerald-300">${escapeHtml(m.caseNo)}</span>
                                <span class="text-slate-400">·</span>
                                <span class="max-w-[160px] truncate">${escapeHtml(m.title)}</span>
                                <span class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">${escapeHtml(m.handlingLawyer)}</span>
                              </span>
                            `
                              )
                              .join("")}
                          </div>`
                        : `<p class="mt-2 text-[11px] text-rose-300">
                            ${
                              isSuspended
                                ? "계정이 즉시 차단되어 열람 가능한 사건이 없습니다."
                                : "허용된 담당 변호사가 없어 열람 가능한 사건이 없습니다."
                            }
                          </p>`
                    }
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      </section>

      <!-- 4. Team Access Control & 2-step Kill Switch -->
      <section class="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-sm font-semibold text-white">
              ${isReadOnly ? "사무소 구성원 보안 현황 (조회 전용)" : "구성원 계정 보안 & 퇴사자 즉시 차단"}
            </h2>
            <p class="mt-0.5 text-xs text-slate-400">
              ${
                isReadOnly
                  ? "본인 계정의 보안 상태와 구성원별 접근 범위를 확인할 수 있습니다. 계정 정지/복구는 대표변호사 전용입니다."
                  : "퇴사·분실·보안 사고 시 ‘즉시 접속 차단’을 누르면 모든 기기 로그인이 즉시 끊기고 사건·고객 열람이 막힙니다."
              }
            </p>
          </div>
        </div>

        <div class="space-y-2.5">
          ${state.teamUsers
            .map((u) => {
              const roleMeta = SECURITY_ROLE_META[u.role] || SECURITY_ROLE_META.staff;
              const accessibleCount = getUserAccessibleMatters(u).length;
              const scopeLabel =
                u.status !== "active"
                  ? "모든 접근 차단됨"
                  : u.role === "owner"
                  ? `전체 ${totalMattersCount}건`
                  : u.role === "lawyer"
                  ? `본인 담당 ${accessibleCount}건`
                  : `배정 사건 ${accessibleCount}건`;
              const isConfirming =
                isOwner && state.killSwitchConfirmId === u.id && u.status === "active";
              const isSelf = u.id === persona.id;

              return `
                <div class="rounded-xl border ${
                  u.status === "active"
                    ? isSelf
                      ? "border-emerald-500/40 bg-emerald-950/15"
                      : "border-slate-800 bg-slate-950/75"
                    : "border-rose-500/40 bg-rose-950/20"
                } px-4 py-3">
                  <div class="flex flex-wrap items-center justify-between gap-3">
                    <div class="space-y-1">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="text-sm font-semibold text-white">${escapeHtml(u.name)}</span>
                        <span class="text-xs text-slate-400">(${escapeHtml(u.email)})</span>
                        <span class="rounded-md border px-2 py-0.5 text-[10px] font-semibold ${roleMeta.badgeClass}">
                          ${roleMeta.label}
                        </span>
                        <span class="rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                          u.status === "active"
                            ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                            : "border-rose-500/40 bg-rose-500/15 text-rose-300"
                        }">
                          ${u.status === "active" ? "정상 활성" : "즉시 차단됨 (모든 세션 종료)"}
                        </span>
                      </div>
                      <p class="text-xs text-slate-400">
                        열람 범위: <span class="font-medium text-slate-200">${scopeLabel}</span>
                        <span class="mx-1.5 text-slate-600">·</span>
                        2차 인증: <span class="text-emerald-300">${escapeHtml(u.mfa)}</span>
                      </p>
                    </div>

                    ${
                      isSelf
                        ? `<span class="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">현재 로그인 계정 (본인)</span>`
                        : isOwner
                        ? u.status === "active"
                          ? `<button type="button" onclick="requestUserKillSwitch('${u.id}')" class="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20">⚡ 즉시 접속 차단</button>`
                          : `<button type="button" onclick="confirmUserKillSwitch('${u.id}')" class="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20">접속 복구</button>`
                        : `<span class="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] text-slate-400">대표변호사 전용</span>`
                    }
                  </div>

                  ${
                    isConfirming
                      ? `<div class="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5">
                          <p class="text-xs text-rose-200">
                            <strong>${escapeHtml(u.name)}</strong> 계정을 즉시 차단할까요? 모든 기기 로그인이 즉시 끊기고 사건·고객 조회가 차단됩니다.
                          </p>
                          <div class="flex items-center gap-2">
                            <button type="button" onclick="cancelUserKillSwitch()" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300 hover:text-white">취소</button>
                            <button type="button" onclick="confirmUserKillSwitch('${u.id}')" class="rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-500">차단 실행</button>
                          </div>
                        </div>`
                      : ""
                  }
                </div>
              `;
            })
            .join("")}
        </div>
      </section>

      <!-- 5. Categorized Append-Only Audit Log Table (Search + Column Filter/Sort + DnD Order) -->
      <section class="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-sm font-semibold text-white">보안 감사 기록 (수정·삭제 불가 · 열 필터/정렬/순서이동)</h2>
            <p class="mt-0.5 text-xs text-slate-400">
              권한 변경, 개인정보 원문 열람, 계정 차단이 시간순으로 자동 기록됩니다.
            </p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${auditFilterTabs
              .map(
                (t) => `
              <button
                type="button"
                onclick="setSecurityAuditFilter('${t.key}')"
                class="rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                  state.securityAuditFilter === t.key
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                    : "border-slate-700 bg-slate-900 text-slate-400 hover:text-white"
                }"
              >
                ${t.label}
              </button>
            `
              )
              .join("")}
          </div>
        </div>

        <div class="mb-3 flex flex-wrap items-center gap-2">
          <div class="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 focus-within:border-emerald-500">
            <span class="text-xs text-emerald-400">🔍</span>
            <input
              id="security-audit-search"
              type="text"
              value="${escapeHtml(state.securityAuditQuery)}"
              oninput="setSecurityAuditQuery(this.value)"
              placeholder="감사 기록 검색 (단축키 /): 활동 내역, 대상, 수행자(초성 가능) 입력 시 하이라이트..."
              class="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
            />
            <kbd class="lv-kbd">/</kbd>
          </div>
          <button type="button" id="security-audit-reset-btn" onclick="clearAllAuditColFilters()" class="${hasAuditReset ? "" : "hidden "}rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-medium text-amber-200 hover:bg-amber-500/25">✕ 필터·정렬 초기화</button>
          ${
            isCustomColOrder("audit")
              ? `<button type="button" onclick="resetColOrder('audit')" class="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] text-slate-300 hover:text-white">↺ 열 순서 초기화</button>`
              : ""
          }
        </div>

        <div id="security-audit-table-container">
          ${renderSecurityAuditTableHtml()}
        </div>
      </section>
    </div>
  `;
}

function renderVaultConcept() {
  const watermarks = Array.from({ length: 9 })
    .map(
      () => `
    <div class="text-center text-[11px] font-semibold tracking-wider text-emerald-400">
      김정의(L001) · 203.0.113.10<br/>2026-12-11 · 2026가합12345
    </div>
  `
    )
    .join("");

  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-xl font-bold text-white">보안 문서고 &amp; 중·대형 로펌 확장 컨셉</h1>
        <p class="text-xs text-slate-400">
          Phase 2~3 확장 예정인 Zero-Download 보안 뷰어(동적 포렌식 워터마크)와 Ethical Wall(존재 은닉) 컨셉 목업입니다.
        </p>
      </div>

      <div class="grid gap-6 lg:grid-cols-3">
        <div class="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div class="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <span class="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">Zero-Download 보안 뷰어</span>
              <h2 class="mt-1 text-sm font-semibold text-white">준비서면_최종_v3.hwpx (서버 타일 스트리밍)</h2>
            </div>
            <div class="flex gap-2 text-[11px]">
              <span class="rounded border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-rose-300">다운로드 차단</span>
              <span class="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-amber-300">PII 자동 마스킹</span>
            </div>
          </div>

          <div class="relative overflow-hidden rounded-xl border border-slate-700 bg-white p-8 text-slate-800 shadow-inner">
            <div class="watermark-layer absolute inset-0 flex items-center justify-center overflow-hidden">
              <div class="watermark-grid w-full">${watermarks}</div>
            </div>
            <div class="relative z-10 space-y-4 text-xs leading-relaxed">
              <p class="text-center text-base font-bold text-slate-900">준 비 서 면</p>
              <p><strong>사 건</strong> 2026가합12345 손해배상(기)</p>
              <p><strong>원 고</strong> 홍길동 (주민번호: <span class="bg-slate-900 px-1 text-slate-900 rounded">890315-*******</span> 자동 마스킹)</p>
              <p><strong>피 고</strong> 주식회사 알파상사</p>
              <hr class="border-slate-300" />
              <p>1. 원고의 계약 이행 및 피고의 채무불이행 경위에 관하여, 갑 제1호증(해시 검증 완료) 및 제3호증에 의하면 피고는 2026. 8. 15.자 약정 기한까지...</p>
              <p class="text-slate-500">* 본 문서는 브라우저 내 이미지 타일 방식으로만 렌더링되며, PC 임시폴더에 원본 파일이 저장되지 않습니다.</p>
            </div>
          </div>
        </div>

        <div class="space-y-4">
          <div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <span class="rounded bg-purple-500/15 px-2 py-0.5 text-[10px] font-semibold text-purple-300">대형 로펌 확장</span>
            <h3 class="mt-2 text-sm font-semibold text-white">Ethical Wall (존재 은닉)</h3>
            <p class="mt-1.5 text-xs leading-relaxed text-slate-400">
              이해충돌 차단 대상자로 지정된 구성원은 검색 결과, 사건 목록, 통계 건수에서도 해당 사건의 존재 자체를 볼 수 없으며, URL 직접 접근 시 404 반환 및 보안 관리자 경보가 발생합니다.
            </p>
          </div>
          <div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <span class="rounded bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-300">의뢰인 포털</span>
            <h3 class="mt-2 text-sm font-semibold text-white">Zero-Trust 보안 드롭존</h3>
            <p class="mt-1.5 text-xs leading-relaxed text-slate-400">
              카카오톡·개인 이메일 대신 휴대폰 OTP 본인인증 + 만료시간 제한 링크로 신분증·증거자료를 수령하고 즉시 암호화 저장합니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderShortcutHintBar() {
  const bar = document.getElementById("shortcut-hint-bar");
  if (!bar) return;
  const tabKey =
    state.activeTab === "matterDetail"
      ? "matters"
      : SHORTCUTS_BY_TAB[state.activeTab]
      ? state.activeTab
      : "dashboard";
  const tabHints = SHORTCUTS_BY_TAB[tabKey] || [];
  const compactHints = [
    ...tabHints.slice(0, 3),
    { keys: ["/"], desc: "검색" },
    { keys: ["⌘K"], desc: "통합검색" },
  ];
  bar.innerHTML = `
    <span class="font-semibold text-emerald-400">단축키</span>
    ${compactHints
      .map(
        (h) => `
      <span class="inline-flex items-center gap-1 text-slate-300">
        ${h.keys.map((k) => `<kbd class="lv-kbd">${escapeHtml(k)}</kbd>`).join("")}
        <span class="text-slate-400">${escapeHtml(h.desc)}</span>
      </span>
    `
      )
      .join('<span class="text-slate-700">·</span>')}
    <button type="button" onclick="openShortcutsModal()" class="ml-1 inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-[10px] text-emerald-300 hover:border-emerald-500/60">
      <kbd class="lv-kbd">?</kbd> 전체 보기
    </button>
  `;
}

function renderShortcutsModal() {
  const body = document.getElementById("shortcuts-modal-body");
  if (!body) return;
  const curKey =
    state.activeTab === "matterDetail"
      ? "matters"
      : SHORTCUTS_BY_TAB[state.activeTab]
      ? state.activeTab
      : "dashboard";
  const tabNames = {
    dashboard: "대시보드",
    matters: "사건 관리",
    clients: "고객 · PII",
    security: "보안 · 권한매핑",
  };
  const orderedSections = [
    { key: curKey, title: `현재 화면 (${tabNames[curKey] || curKey})`, highlight: true },
    { key: "global", title: "공통 전역 단축키", highlight: false },
    ...Object.keys(tabNames)
      .filter((k) => k !== curKey)
      .map((k) => ({ key: k, title: tabNames[k], highlight: false })),
  ];

  body.innerHTML = orderedSections
    .map(
      (sec) => `
    <div class="rounded-xl border ${
      sec.highlight
        ? "border-emerald-500/40 bg-emerald-500/10"
        : "border-slate-800 bg-slate-950/60"
    } p-3.5">
      <div class="mb-2 flex items-center justify-between">
        <h3 class="text-xs font-semibold ${sec.highlight ? "text-emerald-300" : "text-slate-200"}">${escapeHtml(sec.title)}</h3>
        ${sec.highlight ? '<span class="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">현재 적용 중</span>' : ""}
      </div>
      <div class="grid gap-1.5 sm:grid-cols-2">
        ${(SHORTCUTS_BY_TAB[sec.key] || [])
          .map(
            (item) => `
          <div class="flex items-center justify-between gap-2 rounded-lg bg-slate-900/70 px-2.5 py-1.5">
            <span class="text-[11px] text-slate-300">${escapeHtml(item.desc)}</span>
            <span class="inline-flex shrink-0 items-center gap-1">
              ${item.keys.map((k) => `<kbd class="lv-kbd">${escapeHtml(k)}</kbd>`).join("")}
            </span>
          </div>
        `
          )
          .join("")}
      </div>
    </div>
  `
    )
    .join("");
}

window.openShortcutsModal = function () {
  renderShortcutsModal();
  const modal = document.getElementById("shortcuts-modal");
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.classList.add("flex");
};

window.closeShortcutsModal = function () {
  const modal = document.getElementById("shortcuts-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
};

function renderApp() {
  renderNav();
  const root = document.getElementById("app-content");
  if (state.activeTab === "dashboard") root.innerHTML = renderDashboard();
  else if (state.activeTab === "matters") {
    root.innerHTML = renderMatters();
    bindMattersEvents();
  } else if (state.activeTab === "matterDetail") root.innerHTML = renderMatterDetail();
  else if (state.activeTab === "clients") root.innerHTML = renderClients();
  else if (state.activeTab === "security") root.innerHTML = renderSecurity();
  else if (state.activeTab === "vault") root.innerHTML = renderVaultConcept();
  renderShortcutHintBar();
  if (typeof renderScreenPins === "function") renderScreenPins();
}

// ==========================================
// Interactive Demo Actions
// ==========================================
window.switchTab = function (tab) {
  closeColFilterPopover();
  state.activeTab = tab === "vault" ? "dashboard" : tab;
  renderApp();
};

window.openMatter = function (matterId) {
  closeColFilterPopover();
  closeDetailModal();
  state.selectedMatterId = matterId;
  state.activeTab = "matterDetail";
  renderApp();
};

window.setMatterFilter = function (key) {
  state.matterFilter = key;
  renderApp();
};

window.setMatterEditMode = function (on) {
  closeColFilterPopover();
  state.matterEditMode = on;
  if (!on) state.showNewMatterRow = false;
  state.matterConfirmDeleteId = null;
  renderApp();
};

window.setMatterInputMode = function (mode) {
  state.matterInputMode = mode;
  renderApp();
};

window.toggleNewMatterRow = function () {
  state.showNewMatterRow = !state.showNewMatterRow;
  patchMattersWorkspace();
};

window.clearAllMatterColFilters = function () {
  state.matterColFilters = {};
  state.matterColSort = null;
  renderApp();
};

window.clearAllAuditColFilters = function () {
  state.auditColFilters = {};
  state.auditColSort = null;
  state.securityAuditFilter = "all";
  state.securityAuditQuery = "";
  renderApp();
};

window.handleColDragStart = function (e, tableKind, colKey) {
  state.dragColState = { tableKind, colKey };
  e.dataTransfer.effectAllowed = "move";
  try {
    e.dataTransfer.setData("text/plain", `${tableKind}:${colKey}`);
  } catch {
    // Ignore
  }
  e.currentTarget?.classList.add("col-th-dragging");
};

window.handleColDragOver = function (e, tableKind, colKey) {
  if (!state.dragColState || state.dragColState.tableKind !== tableKind || state.dragColState.colKey === colKey) {
    return;
  }
  e.preventDefault();
  e.dataTransfer.dropEffect = "move";
  e.currentTarget?.classList.add("col-th-drop-target");
};

window.handleColDragLeave = function (e) {
  e.currentTarget?.classList.remove("col-th-drop-target");
};

window.handleColDrop = function (e, tableKind, targetColKey) {
  e.preventDefault();
  e.currentTarget?.classList.remove("col-th-drop-target");
  const drag = state.dragColState;
  state.dragColState = null;
  if (!drag || drag.tableKind !== tableKind || drag.colKey === targetColKey) return;

  const order = [...(state.colOrders[tableKind] || getDefaultColsForTable(tableKind).map((c) => c.key))];
  const fromIdx = order.indexOf(drag.colKey);
  const toIdx = order.indexOf(targetColKey);
  if (fromIdx < 0 || toIdx < 0) return;
  const [moved] = order.splice(fromIdx, 1);
  order.splice(toIdx, 0, moved);
  state.colOrders[tableKind] = order;
  saveColOrder(tableKind, order);
  showToast("✓ 열 순서가 변경되어 자동 저장되었습니다.");
  if (tableKind === "matters") patchMattersWorkspace();
  else renderApp();
};

window.handleColDragEnd = function () {
  state.dragColState = null;
  document.querySelectorAll(".col-th-dragging, .col-th-drop-target").forEach((el) => {
    el.classList.remove("col-th-dragging", "col-th-drop-target");
  });
};

window.resetColOrder = function (tableKind) {
  const defaultKeys = getDefaultColsForTable(tableKind).map((c) => c.key);
  state.colOrders[tableKind] = defaultKeys;
  saveColOrder(tableKind, defaultKeys);
  showToast("열 순서가 기본값으로 초기화되었습니다.");
  renderApp();
};

window.applyColPreset = function (presetId) {
  state.colPresetId = presetId;
  if (presetId === "core") {
    state.visibleCols = { ...CORE_COL_PRESET };
  } else if (presetId === "all") {
    state.visibleCols = { ...ALL_25_COL_PRESET };
  } else {
    const found = state.savedColPresets.find((p) => p.id === presetId);
    if (found) state.visibleCols = { ...CORE_COL_PRESET, ...found.cols };
  }
  state.colPickerOpen = false;
  renderApp();
};

window.toggleColPicker = function () {
  state.colPickerOpen = !state.colPickerOpen;
  renderApp();
};

window.toggleMatterCol = function (key) {
  state.colPresetId = "custom";
  state.visibleCols[key] = !state.visibleCols[key];
  patchMattersWorkspace();
};

window.saveCurrentColPreset = function () {
  const input = document.getElementById("col-preset-name-input");
  const name = input?.value.trim().slice(0, 20) || "";
  if (!name) {
    showToast("저장할 열 조합 이름을 입력해 주세요.");
    return;
  }
  const preset = {
    id: `preset_${Date.now()}`,
    name,
    cols: { ...state.visibleCols },
  };
  state.savedColPresets.push(preset);
  persistSavedColPresets(state.savedColPresets);
  state.colPresetId = preset.id;
  state.colPickerOpen = false;
  showToast(`✓ "${name}" 열 조합이 버튼으로 저장되었습니다.`);
  renderApp();
};

window.deleteSavedColPreset = function (id) {
  state.savedColPresets = state.savedColPresets.filter((p) => p.id !== id);
  persistSavedColPresets(state.savedColPresets);
  if (state.colPresetId === id) {
    window.applyColPreset("core");
    return;
  }
  renderApp();
};

window.handleExcelCellKey = function (e) {
  if (isImeComposingEvent(e)) return;
  if (e.key === "Enter") {
    e.preventDefault();
    e.target.blur();
  } else if (e.key === "Escape") {
    e.target.blur();
  }
};

function updateMatterFields(matterId, updates) {
  const m = state.matters.find((x) => x.id === matterId);
  if (!m) return;
  Object.assign(m, updates);
  appendAudit("MATTER_UPDATE", `${m.caseNo || m.title}`);
  showToast(`✓ ${m.caseNo || m.title} 변경 사항 저장됨`);
}

function upsertMatterParty(m, role, name, position) {
  const cleanName = String(name || "").trim();
  const cleanPos = String(position || "").trim();
  const idx = m.parties.findIndex((p) => p.role === role);
  if (cleanName) {
    if (idx >= 0) {
      m.parties[idx].name = cleanName;
      if (role === "의뢰인" && cleanPos) m.parties[idx].position = cleanPos;
    } else {
      m.parties.push({ name: cleanName, role, position: cleanPos || (role === "상대방" ? "피고" : "원고") });
    }
  } else if (idx >= 0 && role === "상대방") {
    m.parties.splice(idx, 1);
  }
}

function applyMatterPairChange(m, group, partA, partB) {
  if (group === "caseNo") {
    if (partA) {
      const parsed = parseCaseNumber(partA);
      m.caseNo = parsed?.caseNoNormalized || partA;
      if (parsed?.courtName) m.courtName = parsed.courtName;
    }
    if (partB) m.title = partB;
  } else if (group === "client") {
    upsertMatterParty(m, "의뢰인", partA, partB);
    m.clientPosition = partB;
  } else if (group === "court") {
    m.courtName = partA;
    m.courtDepartment = partB;
  } else if (group === "hearing") {
    if (!m.hearings[0] && (partA || partB)) {
      m.hearings.push({
        id: `h_${Date.now()}`,
        hearingType: partA || "기일",
        scheduledAt: `${partB || "2026-12-20"}T10:00:00+09:00`,
        courtroom: "법정 미정",
        source: "직접 입력",
        changeState: "confirmed",
      });
    } else if (m.hearings[0]) {
      if (partA) m.hearings[0].hearingType = partA;
      if (/^\d{4}-\d{2}-\d{2}$/.test(partB)) {
        m.hearings[0].scheduledAt = `${partB}T10:00:00+09:00`;
      }
    }
  } else if (group === "lawyers") {
    m.retainingLawyer = partA;
    m.handlingLawyer = partB;
  } else if (group === "spare") {
    m.spare1 = partA;
    m.spare2 = partB;
  }
  appendAudit("MATTER_UPDATE", `${m.caseNo} (${group})`);
  showToast(`✓ ${m.caseNo} 수정 반영됨`);
}

window.commitMatterSplitPair = function (inputEl, matterId, group) {
  const m = state.matters.find((x) => x.id === matterId);
  const wrap = inputEl.closest("[data-excel-pair]");
  if (!m || !wrap) return;
  const aEl = wrap.querySelector('[data-slot="a"]');
  const bEl = wrap.querySelector('[data-slot="b"]');
  let valA = aEl?.value.trim() || "";
  let valB = bEl?.value.trim() || "";
  if (inputEl.getAttribute("data-slot") === "a" && hasMultiDelimiter(valA)) {
    const [p1, p2] = splitDelimitedInput(valA, 2);
    valA = p1;
    valB = p2 || valB;
    if (aEl) aEl.value = valA;
    if (bEl && p2) bEl.value = valB;
  }
  applyMatterPairChange(m, group, valA, valB);
};

window.commitMatterDelimitedCell = function (inputEl, matterId, group) {
  const m = state.matters.find((x) => x.id === matterId);
  if (!m) return;
  const [p1, p2] = splitDelimitedInput(inputEl.value, 2);
  applyMatterPairChange(m, group, p1, p2);
};

window.commitMatterSingleCell = function (inputEl, matterId, field) {
  const m = state.matters.find((x) => x.id === matterId);
  if (!m) return;
  const val = inputEl.value.trim();
  if (field === "opponent") {
    upsertMatterParty(m, "상대방", val, "피고");
    appendAudit("MATTER_UPDATE", `${m.caseNo} (상대방)`);
    showToast(`✓ ${m.caseNo} 상대방 수정 반영됨`);
    return;
  }
  updateMatterFields(matterId, { [field]: val });
};

window.commitMatterElec = function (matterId, checked) {
  updateMatterFields(matterId, { isElectronic: Boolean(checked) });
};

window.addInlineMatterRow = function () {
  let rawCase = document.getElementById("nm-case")?.value.trim() || "";
  let titleVal = document.getElementById("nm-title")?.value.trim() || "";
  if (hasMultiDelimiter(rawCase) && !titleVal) {
    const [p1, p2] = splitDelimitedInput(rawCase, 2);
    rawCase = p1;
    titleVal = p2;
  }
  const [cName, cPos] = splitDelimitedInput(document.getElementById("nm-client")?.value || "", 2);
  if (!cName && !rawCase && !titleVal) {
    showToast("사건번호·사건명 또는 의뢰인을 입력해 주세요.");
    return;
  }
  const parsed = parseCaseNumber(rawCase);
  const [cCourt, cDept] = splitDelimitedInput(document.getElementById("nm-court")?.value || "", 2);
  const [retL, handL] = splitDelimitedInput(document.getElementById("nm-lawyers")?.value || "", 2);
  const oppVal = document.getElementById("nm-opp")?.value.trim() || "";
  const subCat = document.getElementById("nm-subcat")?.value || "민사";
  const isElec = document.getElementById("nm-elec")?.checked ?? true;
  const mgmtNo = document.getElementById("nm-mgmt")?.value.trim() || "";
  const retainedOn = document.getElementById("nm-retained")?.value || new Date().toISOString().slice(0, 10);

  const newId = `m_${Date.now()}`;
  const caseNo = parsed?.caseNoNormalized || rawCase || `2026가단${Math.floor(10000 + Math.random() * 89999)}`;
  state.matters.unshift({
    id: newId,
    externalKey: `M-2026-${String(Date.now()).slice(-4)}`,
    caseNo,
    courtName: cCourt || parsed?.courtName || "서울중앙지방법원",
    courtDepartment: cDept,
    title: titleVal || `${cName || "의뢰인"} · ${caseNo}`,
    subCategory: subCat,
    isElectronic: isElec,
    status: "active",
    leadLawyerId: state.activePersonaId === "u1" ? "u2" : state.activePersonaId,
    clientPosition: cPos || "원고",
    retainingLawyer: retL || "김정의",
    handlingLawyer: handL || "이소속",
    assistantStaff: "박송무",
    assignedDepartment: "송무팀",
    registeredAt: new Date().toISOString().slice(0, 10),
    registeredByName: getActivePersona().name,
    retainedOn,
    managementNo: mgmtNo,
    relatedCaseNo: "",
    resultNote: "",
    spare1: "",
    spare2: "",
    parties: [
      ...(cName ? [{ name: cName, role: "의뢰인", position: cPos || "원고" }] : []),
      ...(oppVal ? [{ name: oppVal, role: "상대방", position: "피고" }] : []),
    ],
    hearings: [],
    syncLogs: [],
  });
  state.showNewMatterRow = false;
  appendAudit("MATTER_CREATE", `${caseNo} (엑셀 행 추가)`);
  showToast(`✓ ${caseNo} 사건이 행 추가되었습니다.`);
  renderApp();
};

window.askDeleteMatter = function (id) {
  state.matterConfirmDeleteId = id;
  patchMattersWorkspace();
};

window.cancelDeleteMatter = function () {
  state.matterConfirmDeleteId = null;
  patchMattersWorkspace();
};

window.confirmDeleteMatter = function (id) {
  const idx = state.matters.findIndex((m) => m.id === id);
  if (idx < 0) return;
  const [removed] = state.matters.splice(idx, 1);
  state.matterConfirmDeleteId = null;
  if (state.detailModal?.kind === "matter" && state.detailModal.id === id) {
    closeDetailModal();
  }
  appendAudit("MATTER_DELETE", `${removed.caseNo || removed.title}`);
  showToast(`✓ ${removed.caseNo || removed.title} 사건이 삭제되었습니다.`);
  renderApp();
};

window.setDashboardQuery = function (val, clearInput = false) {
  state.dashboardQuery = val;
  if (clearInput) {
    const inp = document.getElementById("dashboard-quick-search");
    if (inp) {
      inp.value = "";
      inp.focus();
    }
  }
  patchDashboardResults();
};

window.setClientQuery = function (val, clearInput = false) {
  state.clientQuery = val;
  state.focusedClientRowIdx = -1;
  if (clearInput) {
    const inp = document.getElementById("clients-quick-search");
    if (inp) {
      inp.value = "";
      inp.focus();
    }
  }
  patchClientsWorkspace();
};

window.setSecurityAuditQuery = function (val) {
  state.securityAuditQuery = val;
  patchSecurityAuditWorkspace();
};

window.setClientEditMode = function (on) {
  closeColFilterPopover();
  state.clientEditMode = on;
  if (!on) state.showNewClientRow = false;
  state.clientConfirmDeleteId = null;
  renderApp();
};

window.setClientInputMode = function (mode) {
  state.clientInputMode = mode;
  renderApp();
};

window.toggleNewClientRow = function () {
  state.showNewClientRow = !state.showNewClientRow;
  renderApp();
};

window.clearAllClientColFilters = function () {
  state.clientColFilters = {};
  state.clientColSort = null;
  renderApp();
};

window.commitClientField = function (clientId, field, rawVal) {
  const c = state.clients.find((x) => x.id === clientId);
  if (!c) return;
  const val = String(rawVal || "").trim();
  if ((field === "phone" || field === "idNumber") && val.includes("*")) return;
  if (field === "name" && !val) return;
  if (field === "phone") {
    if (!val) return;
    c.phone = val;
    c.phoneMasked = maskPhone(val);
  } else if (field === "idNumber") {
    if (!val) return;
    c.idNumber = val;
    c.idMasked = maskIdNumber(val);
  } else {
    c[field] = val;
  }
  appendAudit("CLIENT_UPDATE", `${c.name} (${field})`);
  showToast(`✓ ${c.name} 고객 정보 수정됨`);
};

window.commitClientDelimitedName = function (inputEl, clientId) {
  const c = state.clients.find((x) => x.id === clientId);
  if (!c) return;
  const [p1, p2] = splitDelimitedInput(inputEl.value, 2);
  if (p1 === "법인" || p1 === "corp") {
    c.type = "corp";
    if (p2) c.name = p2;
  } else if (p1 === "개인" || p1 === "person") {
    c.type = "person";
    if (p2) c.name = p2;
  } else if (p1) {
    c.name = p1;
  }
  appendAudit("CLIENT_UPDATE", `${c.name}`);
  showToast(`✓ ${c.name} 유형/성명 수정됨`);
};

window.commitClientDelimitedPii = function (inputEl, clientId) {
  const c = state.clients.find((x) => x.id === clientId);
  if (!c) return;
  const [ph, idn] = splitDelimitedInput(inputEl.value, 2);
  if (ph && !ph.includes("*")) {
    c.phone = ph;
    c.phoneMasked = maskPhone(ph);
  }
  if (idn && !idn.includes("*")) {
    c.idNumber = idn;
    c.idMasked = maskIdNumber(idn);
  }
  appendAudit("CLIENT_UPDATE", `${c.name} (PII 갱신)`);
  showToast(`✓ ${c.name} 연락처/식별번호 암호화 갱신됨`);
};

window.addInlineClientRow = function () {
  const rawName = document.getElementById("nc-name")?.value.trim() || "";
  let cType = document.getElementById("nc-type")?.value || "person";
  let cName = rawName;
  if (state.clientInputMode === "delimited" || hasMultiDelimiter(rawName)) {
    const [p1, p2] = splitDelimitedInput(rawName, 2);
    if (p1 === "법인" || p1 === "corp") {
      cType = "corp";
      cName = p2 || rawName;
    } else if (p1 === "개인" || p1 === "person") {
      cType = "person";
      cName = p2 || rawName;
    } else {
      cName = p1;
    }
  }
  if (!cName) {
    showToast("성명 또는 법인명을 입력해 주세요.");
    return;
  }
  let phone = document.getElementById("nc-phone")?.value.trim() || "";
  let idNumber = document.getElementById("nc-id")?.value.trim() || "";
  if (hasMultiDelimiter(phone) && !idNumber) {
    const [ph, idn] = splitDelimitedInput(phone, 2);
    phone = ph;
    idNumber = idn;
  }
  const memo = document.getElementById("nc-memo")?.value.trim() || "";
  const assignedLawyer = document.getElementById("nc-lawyer")?.value.trim() || "이소속 변호사";
  const email = document.getElementById("nc-email")?.value.trim() || "";
  const address = document.getElementById("nc-address")?.value.trim() || "";
  const companyOrTitle = document.getElementById("nc-company")?.value.trim() || "";
  state.clients.unshift({
    id: `c_${Date.now()}`,
    type: cType,
    name: cName,
    assignedLawyer,
    companyOrTitle,
    phone: phone || "010-0000-0000",
    phoneMasked: maskPhone(phone || "010-0000-0000"),
    email,
    address,
    idNumber: idNumber || "900101-1000000",
    idMasked: maskIdNumber(idNumber || "900101-1000000"),
    memo,
  });
  state.showNewClientRow = false;
  appendAudit("CLIENT_CREATE", `${cName}`);
  showToast(`✓ ${cName} 고객이 추가되었습니다.`);
  renderApp();
};

window.askDeleteClient = function (id) {
  state.clientConfirmDeleteId = id;
  renderApp();
};

window.cancelDeleteClient = function () {
  state.clientConfirmDeleteId = null;
  renderApp();
};

window.confirmDeleteClient = function (id) {
  const idx = state.clients.findIndex((c) => c.id === id);
  if (idx < 0) return;
  const [removed] = state.clients.splice(idx, 1);
  state.clientConfirmDeleteId = null;
  if (state.detailModal?.kind === "client" && state.detailModal.id === id) {
    closeDetailModal();
  }
  appendAudit("CLIENT_DELETE", `${removed.name}`);
  showToast(`✓ ${removed.name} 고객 정보가 삭제되었습니다.`);
  renderApp();
};

window.openClientIntakeModal = function () {
  const modal = document.getElementById("client-intake-modal");
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  setTimeout(() => document.getElementById("ci-name")?.focus(), 20);
};

function closeClientIntakeModal() {
  const modal = document.getElementById("client-intake-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

// ==========================================
// Column Header Click Filter Popover (Excel Style)
// ==========================================
function closeColFilterPopover() {
  state.openColFilter = null;
  const pop = document.getElementById("col-filter-popover");
  if (pop) pop.classList.add("hidden");
}

function getColOptionsAndMeta(tableKind, colKey) {
  let items;
  let getter;
  let colDef;
  let filtersMap;
  let sortState;

  if (tableKind === "matters") {
    items = getVisibleMatters();
    getter = getMatterColFilterValue;
    colDef = MATTER_COLUMNS.find((c) => c.key === colKey);
    filtersMap = state.matterColFilters;
    sortState = state.matterColSort;
  } else if (tableKind === "clients") {
    items = state.clients;
    getter = getClientColFilterValue;
    colDef = CLIENT_COLUMNS.find((c) => c.key === colKey);
    filtersMap = state.clientColFilters;
    sortState = state.clientColSort;
  } else {
    items = state.auditLogs;
    getter = getAuditColValue;
    colDef = AUDIT_COLUMNS.find((c) => c.key === colKey);
    filtersMap = state.auditColFilters;
    sortState = state.auditColSort;
  }

  const counts = new Map();
  for (const item of items) {
    const val = getter(item, colKey);
    counts.set(val, (counts.get(val) ?? 0) + 1);
  }
  const options = [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => compareSortValues(a.value, b.value, "asc"));
  return { options, label: colDef?.label || colKey, filtersMap, sortState };
}

function renderColFilterOptionsHtml() {
  if (!state.openColFilter) return "";
  const { tableKind, colKey, search, draftSet } = state.openColFilter;
  const { options } = getColOptionsAndMeta(tableKind, colKey);
  const q = String(search || "").trim();
  const visibleOpts = q
    ? options.filter((o) => matchKoreanQuery(o.value, q))
    : options;

  return visibleOpts.length === 0
    ? '<p class="py-3 text-center text-[11px] text-slate-500">항목 없음</p>'
    : visibleOpts
        .map(
          (opt) => `
              <label class="flex cursor-pointer items-center justify-between gap-2 rounded px-1.5 py-1 hover:bg-slate-800">
                <span class="flex min-w-0 items-center gap-1.5">
                  <input type="checkbox" ${draftSet.has(opt.value) ? "checked" : ""} onchange="toggleColFilterOpt(this.getAttribute('data-val'), this.checked)" data-val="${escapeHtml(opt.value)}" class="h-3.5 w-3.5 accent-emerald-500" />
                  <span class="truncate text-[11px] text-slate-200">${highlightMatchHtml(opt.value, search)}</span>
                </span>
                <span class="shrink-0 tabular-nums text-[10px] text-slate-500">${opt.count}</span>
              </label>
            `
        )
        .join("");
}

function renderColFilterPopover() {
  const pop = document.getElementById("col-filter-popover");
  if (!pop || !state.openColFilter) return;
  const { tableKind, colKey, search } = state.openColFilter;
  const { label, sortState } = getColOptionsAndMeta(tableKind, colKey);

  pop.innerHTML = `
    <div class="mb-2 flex items-center justify-between">
      <span class="font-semibold text-white">${escapeHtml(label)} 필터</span>
      <button type="button" onclick="closeColFilterPopover()" class="text-slate-400 hover:text-white">✕</button>
    </div>
    <div class="mb-2.5 grid grid-cols-2 gap-1.5">
      <button type="button" onclick="applyColSort('${tableKind}', '${colKey}', 'asc')" class="rounded-lg border px-2 py-1 text-[11px] ${
        sortState?.key === colKey && sortState.dir === "asc"
          ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
          : "border-slate-700 text-slate-300 hover:bg-slate-800"
      }">▲ 오름차순</button>
      <button type="button" onclick="applyColSort('${tableKind}', '${colKey}', 'desc')" class="rounded-lg border px-2 py-1 text-[11px] ${
        sortState?.key === colKey && sortState.dir === "desc"
          ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
          : "border-slate-700 text-slate-300 hover:bg-slate-800"
      }">▼ 내림차순</button>
    </div>
    <input
      type="text"
      id="col-filter-search-input"
      value="${escapeHtml(search || "")}"
      oninput="updateColFilterSearch(this.value)"
      placeholder="항목 검색 (초성 지원)..."
      class="mb-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] text-white outline-none focus:border-emerald-500"
    />
    <div class="mb-1.5 flex items-center justify-between text-[11px]">
      <button type="button" onclick="selectAllColFilterOpts(true)" class="text-emerald-400 hover:underline">전체 선택</button>
      <button type="button" onclick="selectAllColFilterOpts(false)" class="text-slate-400 hover:underline">전체 해제</button>
    </div>
    <div id="col-filter-options-list" class="custom-scroll max-h-40 space-y-1 overflow-y-auto rounded-lg border border-slate-800 p-1.5">
      ${renderColFilterOptionsHtml()}
    </div>
    <div class="mt-2.5 flex items-center justify-between">
      <button type="button" onclick="resetSingleColFilter('${tableKind}', '${colKey}')" class="rounded-lg px-2 py-1 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-white">초기화</button>
      <button type="button" onclick="applyColFilterDraft('${tableKind}', '${colKey}')" class="rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500">✓ 적용</button>
    </div>
  `;
}

window.openColFilterPopover = function (event, tableKind, colKey) {
  event.stopPropagation();
  const btn = event.currentTarget;
  const { options, filtersMap } = getColOptionsAndMeta(tableKind, colKey);
  const existing = filtersMap[colKey];
  state.openColFilter = {
    tableKind,
    colKey,
    search: "",
    draftSet: new Set(Array.isArray(existing) ? existing : options.map((o) => o.value)),
  };
  const pop = document.getElementById("col-filter-popover");
  if (!pop) return;
  const rect = btn.getBoundingClientRect();
  const popW = 256;
  const left = Math.max(12, Math.min(window.innerWidth - popW - 12, rect.left));
  const top = Math.min(window.innerHeight - 330, rect.bottom + 4);
  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(top)}px`;
  pop.classList.remove("hidden");
  renderColFilterPopover();
};

window.closeColFilterPopover = closeColFilterPopover;

window.updateColFilterSearch = function (val) {
  if (!state.openColFilter) return;
  state.openColFilter.search = val;
  const listEl = document.getElementById("col-filter-options-list");
  if (listEl) listEl.innerHTML = renderColFilterOptionsHtml();
};

window.selectAllColFilterOpts = function (all) {
  if (!state.openColFilter) return;
  const { options } = getColOptionsAndMeta(
    state.openColFilter.tableKind,
    state.openColFilter.colKey
  );
  state.openColFilter.draftSet = all
    ? new Set(options.map((o) => o.value))
    : new Set();
  renderColFilterPopover();
};

window.toggleColFilterOpt = function (val, checked) {
  if (!state.openColFilter) return;
  if (checked) state.openColFilter.draftSet.add(val);
  else state.openColFilter.draftSet.delete(val);
};

window.applyColSort = function (tableKind, colKey, dir) {
  if (tableKind === "matters") {
    state.matterColSort = { key: colKey, dir };
    closeColFilterPopover();
    patchMattersWorkspace();
  } else if (tableKind === "clients") {
    state.clientColSort = { key: colKey, dir };
    closeColFilterPopover();
    renderApp();
  } else {
    state.auditColSort = { key: colKey, dir };
    closeColFilterPopover();
    renderApp();
  }
};

window.applyColFilterDraft = function (tableKind, colKey) {
  if (!state.openColFilter) return;
  const { options } = getColOptionsAndMeta(tableKind, colKey);
  const selected = [...state.openColFilter.draftSet];
  const val = selected.length === options.length ? undefined : selected;
  if (tableKind === "matters") {
    state.matterColFilters[colKey] = val;
    closeColFilterPopover();
    renderApp();
  } else if (tableKind === "clients") {
    state.clientColFilters[colKey] = val;
    closeColFilterPopover();
    renderApp();
  } else {
    state.auditColFilters[colKey] = val;
    closeColFilterPopover();
    renderApp();
  }
};

window.resetSingleColFilter = function (tableKind, colKey) {
  if (tableKind === "matters") {
    delete state.matterColFilters[colKey];
    if (state.matterColSort?.key === colKey) state.matterColSort = null;
  } else if (tableKind === "clients") {
    delete state.clientColFilters[colKey];
    if (state.clientColSort?.key === colKey) state.clientColSort = null;
  } else {
    delete state.auditColFilters[colKey];
    if (state.auditColSort?.key === colKey) state.auditColSort = null;
  }
  closeColFilterPopover();
  renderApp();
};

// ==========================================
// Centered Detail Modal (Matters & Clients)
// ==========================================
window.openDetailModal = function (kind, id) {
  closeColFilterPopover();
  state.detailModal = {
    kind,
    id,
    editing: false,
    confirmDelete: false,
    showAddHearing: false,
  };
  if (kind === "matter") state.selectedMatterId = id;
  renderDetailModal();
  const modal = document.getElementById("detail-modal");
  if (modal) {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }
};

function closeDetailModal() {
  state.detailModal = null;
  const modal = document.getElementById("detail-modal");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }
}

window.closeDetailModal = closeDetailModal;

function renderDetailModal() {
  const card = document.getElementById("detail-modal-card");
  if (!card || !state.detailModal) return;

  if (state.detailModal.kind === "matter") {
    const filtered = getFilteredMatters();
    const idx = filtered.findIndex((x) => x.id === state.detailModal.id);
    const m = state.matters.find((x) => x.id === state.detailModal.id);
    if (!m) {
      closeDetailModal();
      return;
    }
    const clientP = m.parties.find((p) => p.role === "의뢰인");
    const oppP = m.parties.filter((p) => p.role === "상대방");
    const hasPrev = idx > 0;
    const hasNext = idx >= 0 && idx < filtered.length - 1;

    card.innerHTML = `
      <div class="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-4">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-mono text-xs font-bold text-emerald-400">${escapeHtml(m.caseNo)}</span>
            ${m.isElectronic ? '<span class="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">ELEC</span>' : ""}
            <span class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">${escapeHtml(m.subCategory)}</span>
          </div>
          <h2 class="mt-1 truncate text-base font-semibold text-white">${escapeHtml(m.title)}</h2>
          <p class="text-xs text-slate-400">${escapeHtml([m.courtName, m.courtDepartment].filter(Boolean).join(" · ") || "계속기관 미지정")}</p>
        </div>
        <div class="flex shrink-0 items-center gap-1.5">
          <button type="button" ${!hasPrev ? "disabled" : ""} onclick="navigateMatterModal(-1)" title="이전 행 (↑)" class="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-35">↑</button>
          <button type="button" ${!hasNext ? "disabled" : ""} onclick="navigateMatterModal(1)" title="다음 행 (↓)" class="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-35">↓</button>
          <button type="button" onclick="closeDetailModal()" title="닫기 (ESC)" class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">✕</button>
        </div>
      </div>

      <div class="custom-scroll flex-1 space-y-5 overflow-y-auto p-6">
        ${
          state.detailModal.editing
            ? `
          <form id="modal-edit-matter-form" onsubmit="saveMatterModalEdit(event, '${m.id}')" class="space-y-4">
            <div class="grid gap-3 sm:grid-cols-3 text-xs">
              <div><label class="mb-1 block text-slate-400">사건번호</label><input id="mm-caseno" value="${escapeHtml(m.caseNo)}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-white" /></div>
              <div><label class="mb-1 block text-slate-400">사건명 *</label><input id="mm-title" required value="${escapeHtml(m.title)}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">소분류 / 전자</label><div class="flex gap-2"><select id="mm-subcat" class="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-white">${["민사","상사","형사","가사","행정","기타"].map((s)=>`<option value="${s}" ${m.subCategory===s?"selected":""}>${s}</option>`).join("")}</select><label class="flex items-center gap-1 text-slate-200"><input id="mm-elec" type="checkbox" ${m.isElectronic?"checked":""} /> ELEC</label></div></div>
              <div><label class="mb-1 block text-slate-400">의뢰인</label><input id="mm-client" value="${escapeHtml(clientP?.name || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">의)지위</label><input id="mm-cpos" value="${escapeHtml(clientP?.position || m.clientPosition || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">상대방</label><input id="mm-opp" value="${escapeHtml(oppP.map((p)=>p.name).join(", "))}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">계속기관</label><input id="mm-court" value="${escapeHtml(m.courtName || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">계속부서</label><input id="mm-dept" value="${escapeHtml(m.courtDepartment || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">관리번호</label><input id="mm-mgmt" value="${escapeHtml(m.managementNo || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-white" /></div>
              <div><label class="mb-1 block text-slate-400">수임</label><input id="mm-ret" value="${escapeHtml(m.retainingLawyer || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">수행</label><input id="mm-hand" value="${escapeHtml(m.handlingLawyer || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">보조</label><input id="mm-asst" value="${escapeHtml(m.assistantStaff || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">담당부서</label><input id="mm-adep" value="${escapeHtml(m.assignedDepartment || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">수임일</label><input id="mm-ro" type="date" value="${escapeHtml(m.retainedOn || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">관련사건</label><input id="mm-rel" value="${escapeHtml(m.relatedCaseNo || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-white" /></div>
              <div><label class="mb-1 block text-slate-400">특이[결과]</label><input id="mm-res" value="${escapeHtml(m.resultNote || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">Spare1</label><input id="mm-s1" value="${escapeHtml(m.spare1 || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">Spare2</label><input id="mm-s2" value="${escapeHtml(m.spare2 || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
            </div>
          </form>`
            : `
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap gap-1.5">
              ${m.parties.map((p) => `<span class="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-200">${escapeHtml(p.position || p.role)}: <strong>${escapeHtml(p.name)}</strong></span>`).join("")}
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" onclick="toggleModalAddHearing()" class="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 hover:border-slate-500">+ 기일 직접 추가</button>
              <button type="button" onclick="simulateCourtSync('${m.id}')" class="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500">↻ 지금 법원 동기화</button>
              <button type="button" onclick="openMatter('${m.id}')" class="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 hover:border-slate-500">전체 페이지 →</button>
            </div>
          </div>

          ${
            state.detailModal.showAddHearing
              ? `<form onsubmit="addModalHearing(event, '${m.id}')" class="grid gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3 sm:grid-cols-5">
                  <input id="mh-type" required placeholder="기일명" class="rounded border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-white" />
                  <input id="mh-date" required type="date" class="rounded border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-white" />
                  <input id="mh-time" type="time" value="10:00" class="rounded border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-white" />
                  <input id="mh-room" placeholder="법정/장소" class="rounded border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-white" />
                  <button type="submit" class="rounded bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500">추가</button>
                </form>`
              : ""
          }

          <div class="space-y-2">
            <h3 class="text-xs font-semibold text-slate-300">기일 히스토리 (${m.hearings.length})</h3>
            ${
              m.hearings.length === 0
                ? '<p class="rounded-xl bg-slate-950/60 px-3 py-3 text-xs text-slate-500">등록된 기일이 없습니다.</p>'
                : m.hearings
                    .map(
                      (h) => `
                  <div class="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2.5 text-xs ${h.changeState !== "confirmed" ? "border-l-4 border-l-amber-500" : ""}">
                    <div>
                      <div class="flex items-center gap-1.5">
                        <span class="font-semibold text-white">${escapeHtml(h.hearingType)}</span>
                        <span class="rounded px-1.5 py-0.5 text-[10px] ${h.changeState === "confirmed" ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/20 text-amber-300"}">${h.changeState === "confirmed" ? "확인완료" : h.changeState === "updated" ? "변경됨" : "신규"}</span>
                      </div>
                      <p class="mt-0.5 tabular-nums text-slate-400">${formatKst(h.scheduledAt)} · ${escapeHtml(h.courtroom || "장소 미정")}</p>
                    </div>
                    <div class="flex items-center gap-1.5">
                      ${h.changeState !== "confirmed" ? `<button type="button" onclick="ackDemoHearing('${m.id}', '${h.id}')" class="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-500">Ack</button>` : ""}
                      <button type="button" onclick="deleteModalHearing('${m.id}', '${h.id}')" class="rounded border border-rose-500/30 px-2 py-1 text-[11px] text-rose-300 hover:bg-rose-500/15">삭제</button>
                    </div>
                  </div>`
                    )
                    .join("")
            }
          </div>

          <dl class="grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4 text-xs sm:grid-cols-3">
            <div><dt class="text-[11px] text-slate-500">수임 / 수행 / 보조</dt><dd class="text-slate-200">${escapeHtml(m.retainingLawyer || "-")} / ${escapeHtml(m.handlingLawyer || "-")} / ${escapeHtml(m.assistantStaff || "-")}</dd></div>
            <div><dt class="text-[11px] text-slate-500">담당부서 / 수임일</dt><dd class="tabular-nums text-slate-200">${escapeHtml(m.assignedDepartment || "-")} / ${escapeHtml(m.retainedOn || "-")}</dd></div>
            <div><dt class="text-[11px] text-slate-500">키값 / 관리번호</dt><dd class="font-mono tabular-nums text-slate-200">${escapeHtml(m.externalKey || "-")} / ${escapeHtml(m.managementNo || "-")}</dd></div>
            <div><dt class="text-[11px] text-slate-500">등록일 / 등록인</dt><dd class="tabular-nums text-slate-200">${escapeHtml(m.registeredAt || "-")} / ${escapeHtml(m.registeredByName || "-")}</dd></div>
            <div><dt class="text-[11px] text-slate-500">관련사건</dt><dd class="font-mono text-slate-200">${escapeHtml(m.relatedCaseNo || "-")}</dd></div>
            <div><dt class="text-[11px] text-slate-500">특이[결과]</dt><dd class="text-slate-200">${escapeHtml(m.resultNote || "-")}</dd></div>
            <div class="col-span-2 sm:col-span-3"><dt class="text-[11px] text-slate-500">Spare1 / Spare2</dt><dd class="text-slate-300">${escapeHtml(m.spare1 || "-")} / ${escapeHtml(m.spare2 || "-")}</dd></div>
          </dl>

          ${renderMatterCourtWidgetsHtml(m)}`
        }
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/70 px-6 py-3.5">
        <div>
          ${
            state.detailModal.confirmDelete
              ? `<div class="flex items-center gap-2"><span class="text-xs text-rose-300">정말 삭제할까요?</span><button type="button" onclick="confirmDeleteMatter('${m.id}')" class="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white">확인 삭제</button><button type="button" onclick="setDetailConfirmDelete(false)" class="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300">취소</button></div>`
              : `<button type="button" onclick="setDetailConfirmDelete(true)" class="rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/15">사건 삭제</button>`
          }
        </div>
        <div class="flex gap-2">
          ${
            state.detailModal.editing
              ? `<button type="button" onclick="setDetailEditing(false)" class="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300">취소</button>
                 <button type="submit" form="modal-edit-matter-form" class="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500">변경 저장</button>`
              : `<button type="button" onclick="setDetailEditing(true)" class="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500">✎ 사건 수정</button>`
          }
        </div>
      </div>
    `;
    return;
  }

  // Client Detail Modal
  const c = state.clients.find((x) => x.id === state.detailModal.id);
  if (!c) {
    closeDetailModal();
    return;
  }
  const isRevealed = Boolean(state.revealedClients[c.id]);
  const linked = getClientLinkedMatters(c);
  const assignedLawyer = getClientAssignedLawyerLabel(c);

  card.innerHTML = `
    <div class="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-4">
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded bg-slate-800 px-2 py-0.5 text-[11px] ${c.type === "corp" ? "text-emerald-300" : "text-slate-300"}">${c.type === "corp" ? "법인" : "개인"}</span>
          <h2 class="text-base font-semibold text-white">${escapeHtml(c.name)}</h2>
          <span class="rounded border border-sky-500/35 bg-sky-500/10 px-2 py-0.5 text-[11px] text-sky-300">담당: ${escapeHtml(assignedLawyer)}</span>
        </div>
        <p class="mt-0.5 text-xs text-slate-400">원문 열람·수정 시 감사로그가 즉시 기록됩니다.</p>
      </div>
      <button type="button" onclick="closeDetailModal()" class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">✕</button>
    </div>

    <div class="custom-scroll flex-1 space-y-5 overflow-y-auto p-6">
      ${
        state.detailModal.editing
          ? `
        <form id="modal-edit-client-form" onsubmit="saveClientModalEdit(event, '${c.id}')" class="space-y-3 text-xs">
          <div class="grid grid-cols-2 gap-2">
            <div><label class="mb-1 block text-slate-400">구분</label><select id="mc-type" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"><option value="person" ${c.type==="person"?"selected":""}>개인</option><option value="corp" ${c.type==="corp"?"selected":""}>법인</option></select></div>
            <div><label class="mb-1 block text-slate-400">성명/법인명 *</label><input id="mc-name" required value="${escapeHtml(c.name)}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div><label class="mb-1 block text-slate-400">담당 변호사</label><input id="mc-lawyer" value="${escapeHtml(c.assignedLawyer || "")}" placeholder="예: 이소속 변호사" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
            <div><label class="mb-1 block text-slate-400">소속 · 직책</label><input id="mc-company" value="${escapeHtml(c.companyOrTitle || "")}" placeholder="소속·직책/유입경로" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div><label class="mb-1 block text-slate-400">연락처 (변경 시 입력)</label><input id="mc-phone" placeholder="${escapeHtml(c.phoneMasked)}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-white" /></div>
            <div><label class="mb-1 block text-slate-400">식별번호 (변경 시 입력)</label><input id="mc-id" placeholder="${escapeHtml(c.idMasked)}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-white" /></div>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div><label class="mb-1 block text-slate-400">이메일</label><input id="mc-email" type="email" value="${escapeHtml(c.email || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
            <div><label class="mb-1 block text-slate-400">주소</label><input id="mc-address" value="${escapeHtml(c.address || "")}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
          </div>
          <div><label class="mb-1 block text-slate-400">메모</label><textarea id="mc-memo" rows="3" class="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white">${escapeHtml(c.memo || "")}</textarea></div>
        </form>`
          : `
        <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs">
          <div class="space-y-1">
            <p class="text-slate-400">연락처: <strong class="font-mono ${isRevealed ? "text-emerald-300" : "text-white"}">${isRevealed ? escapeHtml(c.phone) : escapeHtml(c.phoneMasked)}</strong></p>
            <p class="text-slate-400">주민/사업자번호: <strong class="font-mono ${isRevealed ? "text-emerald-300" : "text-white"}">${isRevealed ? escapeHtml(c.idNumber) : escapeHtml(c.idMasked)}</strong></p>
          </div>
          <button type="button" onclick="toggleRevealPii('${c.id}')" class="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-emerald-500 hover:text-emerald-300">
            ${isRevealed ? "다시 가리기" : "👁 원문 보기 (로그기록)"}
          </button>
        </div>
        <dl class="grid gap-3 rounded-xl border border-slate-800 bg-slate-950/40 p-4 text-xs sm:grid-cols-2">
          <div><dt class="text-[11px] text-slate-500">담당 변호사</dt><dd class="mt-0.5 font-medium text-sky-300">${escapeHtml(assignedLawyer)}</dd></div>
          <div><dt class="text-[11px] text-slate-500">소속 · 직책</dt><dd class="mt-0.5 text-slate-200">${escapeHtml(c.companyOrTitle || "-")}</dd></div>
          <div><dt class="text-[11px] text-slate-500">이메일</dt><dd class="mt-0.5 text-slate-200">${escapeHtml(c.email || "-")}</dd></div>
          <div><dt class="text-[11px] text-slate-500">주소</dt><dd class="mt-0.5 text-slate-200">${escapeHtml(c.address || "-")}</dd></div>
        </dl>
        <div>
          <p class="mb-1 text-xs font-semibold text-slate-300">메모</p>
          <p class="rounded-xl border border-slate-800 bg-slate-950/40 p-3 text-xs text-slate-300">${escapeHtml(c.memo || "등록된 메모가 없습니다.")}</p>
        </div>
        <div>
          <p class="mb-2 text-xs font-semibold text-slate-300">담당 · 연결된 사건 (${linked.length}건)</p>
          <div class="space-y-1.5">
            ${
              linked.length === 0
                ? '<p class="text-xs text-slate-500">연결된 사건이 없습니다.</p>'
                : linked
                    .map(
                      (lm) => `
                  <button type="button" onclick="openDetailModal('matter', '${lm.id}')" class="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-left text-xs hover:border-emerald-500/50">
                    <span><strong class="font-mono text-emerald-300">${escapeHtml(lm.caseNo)}</strong> · ${escapeHtml(lm.title)} <span class="text-slate-500">(${escapeHtml(lm.handlingLawyer || "-")})</span></span>
                    <span class="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">${escapeHtml(lm.clientPosition || "의뢰인")}</span>
                  </button>`
                    )
                    .join("")
            }
          </div>
        </div>`
      }
    </div>

    <div class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/70 px-6 py-3.5">
      <div>
        ${
          state.detailModal.confirmDelete
            ? `<div class="flex items-center gap-2"><span class="text-xs text-rose-300">정말 삭제할까요?</span><button type="button" onclick="confirmDeleteClient('${c.id}')" class="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white">확인 삭제</button><button type="button" onclick="setDetailConfirmDelete(false)" class="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300">취소</button></div>`
            : `<button type="button" onclick="setDetailConfirmDelete(true)" class="rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/15">고객 삭제</button>`
        }
      </div>
      <div class="flex gap-2">
        ${
          state.detailModal.editing
            ? `<button type="button" onclick="setDetailEditing(false)" class="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300">취소</button>
               <button type="submit" form="modal-edit-client-form" class="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500">암호화 저장</button>`
            : `<button type="button" onclick="setDetailEditing(true)" class="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500">✎ 정보 수정</button>`
        }
      </div>
    </div>
  `;
}

window.navigateMatterModal = function (delta) {
  const filtered = getFilteredMatters();
  const idx = filtered.findIndex((m) => m.id === state.detailModal?.id);
  const next = filtered[idx + delta];
  if (next) {
    state.detailModal.id = next.id;
    state.detailModal.editing = false;
    state.detailModal.confirmDelete = false;
    state.selectedMatterId = next.id;
    renderDetailModal();
  }
};

window.setDetailEditing = function (on) {
  if (!state.detailModal) return;
  state.detailModal.editing = on;
  renderDetailModal();
};

window.setDetailConfirmDelete = function (on) {
  if (!state.detailModal) return;
  state.detailModal.confirmDelete = on;
  renderDetailModal();
};

window.toggleModalAddHearing = function () {
  if (!state.detailModal) return;
  state.detailModal.showAddHearing = !state.detailModal.showAddHearing;
  renderDetailModal();
};

window.addModalHearing = function (e, matterId) {
  e.preventDefault();
  const m = state.matters.find((x) => x.id === matterId);
  if (!m) return;
  const hType = document.getElementById("mh-type")?.value.trim();
  const hDate = document.getElementById("mh-date")?.value;
  const hTime = document.getElementById("mh-time")?.value || "10:00";
  const hRoom = document.getElementById("mh-room")?.value.trim() || "법정 미정";
  if (!hType || !hDate) return;
  m.hearings.push({
    id: `h_man_${Date.now()}`,
    hearingType: hType,
    scheduledAt: `${hDate}T${hTime}:00+09:00`,
    courtroom: hRoom,
    source: "직접 입력",
    changeState: "confirmed",
  });
  state.detailModal.showAddHearing = false;
  appendAudit("HEARING_CREATE", `${m.caseNo} ${hType}`);
  showToast("✓ 기일이 추가되었습니다.");
  renderDetailModal();
  if (state.activeTab === "matters") patchMattersWorkspace();
};

window.deleteModalHearing = function (matterId, hearingId) {
  const m = state.matters.find((x) => x.id === matterId);
  if (!m) return;
  m.hearings = m.hearings.filter((h) => h.id !== hearingId);
  appendAudit("HEARING_DELETE", `${m.caseNo}`);
  showToast("✓ 기일이 삭제되었습니다.");
  renderDetailModal();
  if (state.activeTab === "matters") patchMattersWorkspace();
};

window.saveMatterModalEdit = function (e, matterId) {
  e.preventDefault();
  const m = state.matters.find((x) => x.id === matterId);
  if (!m) return;
  const rawCase = document.getElementById("mm-caseno")?.value.trim();
  if (rawCase) {
    const parsed = parseCaseNumber(rawCase);
    m.caseNo = parsed?.caseNoNormalized || rawCase;
  }
  m.title = document.getElementById("mm-title")?.value.trim() || m.title;
  m.subCategory = document.getElementById("mm-subcat")?.value || m.subCategory;
  m.isElectronic = Boolean(document.getElementById("mm-elec")?.checked);
  const cName = document.getElementById("mm-client")?.value.trim() || "";
  const cPos = document.getElementById("mm-cpos")?.value.trim() || "";
  upsertMatterParty(m, "의뢰인", cName, cPos);
  m.clientPosition = cPos;
  upsertMatterParty(m, "상대방", document.getElementById("mm-opp")?.value.trim() || "", "피고");
  m.courtName = document.getElementById("mm-court")?.value.trim() || "";
  m.courtDepartment = document.getElementById("mm-dept")?.value.trim() || "";
  m.managementNo = document.getElementById("mm-mgmt")?.value.trim() || "";
  m.retainingLawyer = document.getElementById("mm-ret")?.value.trim() || "";
  m.handlingLawyer = document.getElementById("mm-hand")?.value.trim() || "";
  m.assistantStaff = document.getElementById("mm-asst")?.value.trim() || "";
  m.assignedDepartment = document.getElementById("mm-adep")?.value.trim() || "";
  m.retainedOn = document.getElementById("mm-ro")?.value || "";
  m.relatedCaseNo = document.getElementById("mm-rel")?.value.trim() || "";
  m.resultNote = document.getElementById("mm-res")?.value.trim() || "";
  m.spare1 = document.getElementById("mm-s1")?.value.trim() || "";
  m.spare2 = document.getElementById("mm-s2")?.value.trim() || "";

  state.detailModal.editing = false;
  appendAudit("MATTER_UPDATE", `${m.caseNo}`);
  showToast(`✓ ${m.caseNo} 사건 정보가 수정되었습니다.`);
  renderDetailModal();
  if (state.activeTab === "matters") patchMattersWorkspace();
};

window.saveClientModalEdit = function (e, clientId) {
  e.preventDefault();
  const c = state.clients.find((x) => x.id === clientId);
  if (!c) return;
  c.type = document.getElementById("mc-type")?.value || c.type;
  c.name = document.getElementById("mc-name")?.value.trim() || c.name;
  c.assignedLawyer = document.getElementById("mc-lawyer")?.value.trim() || "";
  c.companyOrTitle = document.getElementById("mc-company")?.value.trim() || "";
  c.email = document.getElementById("mc-email")?.value.trim() || "";
  c.address = document.getElementById("mc-address")?.value.trim() || "";
  const newPhone = document.getElementById("mc-phone")?.value.trim();
  const newId = document.getElementById("mc-id")?.value.trim();
  if (newPhone && !newPhone.includes("*")) {
    c.phone = newPhone;
    c.phoneMasked = maskPhone(newPhone);
  }
  if (newId && !newId.includes("*")) {
    c.idNumber = newId;
    c.idMasked = maskIdNumber(newId);
  }
  c.memo = document.getElementById("mc-memo")?.value.trim() || "";
  state.detailModal.editing = false;
  appendAudit("CLIENT_UPDATE", `${c.name}`);
  showToast(`✓ ${c.name} 고객 정보가 수정되었습니다.`);
  renderDetailModal();
  if (state.activeTab === "clients") renderApp();
};

window.ackDemoHearing = function (matterId, hearingId) {
  const m = state.matters.find((x) => x.id === matterId);
  const h = m?.hearings.find((x) => x.id === hearingId);
  if (!h) return;
  h.changeState = "confirmed";
  appendAudit("COURT_HEARING_ACK", `${m.caseNo} ${h.hearingType}`);
  showToast(`✓ ${m.caseNo} ${h.hearingType} 확인(Ack) 완료 (감사로그 기록)`);
  if (state.detailModal?.kind === "matter" && state.detailModal.id === matterId) {
    renderDetailModal();
  }
  if (state.activeTab === "matters") {
    patchMattersWorkspace();
  } else {
    renderApp();
  }
};

window.simulateCourtSync = function (matterId) {
  const m = state.matters.find((x) => x.id === matterId);
  if (!m) return;
  const nowIso = new Date().toISOString();
  m.lastCourtSyncedAt = nowIso;
  m.courtSyncStatus = "success";
  state.courtSync.lastSyncAt = nowIso;

  m.hearings.push({
    id: `h_sync_${Date.now()}`,
    hearingType: "선고기일 (신규 동기화)",
    scheduledAt: "2027-01-22T10:00:00+09:00",
    courtroom: "서관 405호 법정",
    source: "법원 API",
    changeState: "new",
    note: "방금 동기화로 신규 지정 감지",
  });
  m.progressEvents = m.progressEvents || [];
  m.progressEvents.unshift({
    id: `ps_${Date.now()}`,
    date: "2026-12-11",
    cat: "brief",
    content: "법원 API 실시간 조회 — 최신 진행내역·기일 반영 완료",
    actor: "대법원 나의사건검색",
    result: "동기화 완료",
  });
  m.syncLogs.unshift({
    status: "성공",
    detail: "신규 기일 1건 및 진행내역 반영",
    time: "방금 전",
  });
  appendAudit("COURT_HEARING_SYNC", `${m.caseNo} 신규 기일·진행내역 동기화`);
  showToast(`✓ ${m.caseNo} 법원 동기화 완료 (신규 선고기일 1건 반영)`);
  if (state.detailModal?.kind === "matter" && state.detailModal.id === matterId) {
    renderDetailModal();
  }
  if (state.activeTab === "matters") {
    patchMattersSyncWidget();
    patchMattersWorkspace();
  } else if (state.activeTab === "dashboard") {
    patchDashboardResults();
  } else {
    renderApp();
  }
};

window.runCourtSyncAll = function (explicitIds) {
  if (state.courtSync.isSyncing) return;
  const visible = getVisibleMatters();
  const selKeys = Object.keys(state.courtSync.selectedMatterIds || {}).filter(
    (k) => state.courtSync.selectedMatterIds[k]
  );
  const targetIds = Array.isArray(explicitIds) && explicitIds.length > 0 ? explicitIds : selKeys;
  const targets =
    targetIds.length > 0 ? visible.filter((m) => targetIds.includes(m.id)) : visible;

  if (targets.length === 0) {
    showToast("동기화할 접근 가능 사건이 없습니다.");
    return;
  }

  state.courtSync.isSyncing = true;
  state.courtSync.syncProgress = 35;
  if (state.activeTab === "matters") patchMattersSyncWidget();
  else if (state.activeTab === "dashboard") patchDashboardResults();

  setTimeout(() => {
    state.courtSync.syncProgress = 80;
    if (state.activeTab === "matters") patchMattersSyncWidget();
    else if (state.activeTab === "dashboard") patchDashboardResults();
  }, 150);

  setTimeout(() => {
    const now = new Date();
    const nowIso = now.toISOString();
    const kstClock = now.toLocaleTimeString("ko-KR", {
      timeZone: "Asia/Seoul",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    targets.forEach((m, idx) => {
      m.lastCourtSyncedAt = nowIso;
      m.courtSyncStatus = "success";
      if (idx === 0) {
        m.progressEvents = m.progressEvents || [];
        m.progressEvents.unshift({
          id: `sync_ev_${Date.now()}`,
          date: "2026-12-11",
          cat: "brief",
          content: "상대방 추가 증거자료 제출 (실시간 동기화 감지)",
          actor: "피고 소송대리인",
          result: "신규 감지",
        });
      }
    });

    const providerLabels = {
      mock: "Mock 시뮬레이터",
      codef: "CODEF 규격",
      hyphen: "하이픈 규격",
    };
    state.courtSync.isSyncing = false;
    state.courtSync.syncProgress = 100;
    state.courtSync.lastSyncAt = nowIso;
    state.courtSync.selectedMatterIds = {};
    state.courtSync.history.unshift({
      id: `cs_${Date.now()}`,
      time: `오늘 ${kstClock}`,
      provider: providerLabels[state.courtSync.provider] || "Mock 시뮬레이터",
      summary: `${targets.length}건 동기화 완료 (7대 법원 영역 최신화 · 신규 진행 1건)`,
      status: "성공",
    });

    appendAudit("COURT_SYNC_ALL", `접근 사건 ${targets.length}건 일괄 동기화`);
    showToast(`✓ 법원 API ${targets.length}건 동기화 완료 (최근 시각: 방금 전)`);

    if (state.activeTab === "matters") {
      patchMattersSyncWidget();
      patchMattersWorkspace();
    } else if (state.activeTab === "dashboard") {
      patchDashboardResults();
    } else {
      renderApp();
    }
  }, 340);
};

window.ackDemoDelivery = function (matterId, deliveryId) {
  const m = state.matters.find((x) => x.id === matterId);
  if (!m) return;
  const d = (m.deliveries || []).find((x) => x.id === deliveryId);
  if (!d) return;
  d.isUnread = false;
  d.status = "열람완료";
  appendAudit("COURT_DELIVERY_ACK", `${m.caseNo} · ${d.docName}`);
  showToast(`✓ "${d.docName}" 전자송달 열람 확인(Ack) 완료`);
  if (state.detailModal?.kind === "matter" && state.detailModal.id === matterId) {
    renderDetailModal();
  }
  if (state.activeTab === "dashboard") {
    patchDashboardResults();
  } else if (state.activeTab === "matters") {
    patchMattersSyncWidget();
    patchMattersWorkspace();
  } else {
    renderApp();
  }
};

window.setCourtProviderMode = function (mode) {
  state.courtSync.provider = mode;
  const label = mode === "codef" ? "CODEF 실연동 규격" : mode === "hyphen" ? "하이픈(Hyphen) 규격" : "Mock 시뮬레이터";
  showToast(`법원 API 어댑터 전환: ${label}`);
  if (state.activeTab === "matters") patchMattersSyncWidget();
  else if (state.activeTab === "dashboard") patchDashboardResults();
};

window.toggleCourtSyncHistory = function () {
  state.courtSync.showHistory = !state.courtSync.showHistory;
  if (state.activeTab === "matters") patchMattersSyncWidget();
  else if (state.activeTab === "dashboard") patchDashboardResults();
};

window.setCourtActivityFilter = function (kind) {
  state.courtSync.activityFilter = kind || "all";
  if (state.activeTab === "dashboard") patchDashboardResults();
};

window.setModalCourtTab = function (tab) {
  state.courtSync.modalCourtTab = tab || "snapshot";
  if (state.detailModal?.kind === "matter") renderDetailModal();
  else if (state.activeTab === "matterDetail") renderApp();
};

window.toggleMatterBatchSelect = function (matterId, checked) {
  if (checked) state.courtSync.selectedMatterIds[matterId] = true;
  else delete state.courtSync.selectedMatterIds[matterId];
  patchMattersSyncWidget();
};

window.toggleAllMatterBatchSelect = function (checked) {
  const rows = getFilteredMatters();
  if (checked) {
    rows.forEach((m) => {
      state.courtSync.selectedMatterIds[m.id] = true;
    });
  } else {
    state.courtSync.selectedMatterIds = {};
  }
  patchMattersSyncWidget();
  patchMattersWorkspace();
};

window.toggleRevealPii = function (clientId) {
  if (state.revealedClients[clientId]) {
    delete state.revealedClients[clientId];
  } else {
    const c = state.clients.find((x) => x.id === clientId);
    state.revealedClients[clientId] = true;
    appendAudit("CLIENT_PII_REVEAL", `${c?.name || clientId} 원문 열람`);
    showToast(`${c?.name || "고객"} 개인정보 열람 — 감사로그에 기록되었습니다.`);
  }
  if (state.detailModal?.kind === "client" && state.detailModal.id === clientId) {
    renderDetailModal();
  }
  renderApp();
};

window.toggleRevealAllPii = function () {
  const rows = getFilteredClients();
  if (rows.length === 0) return;
  const allRevealed = rows.every((c) => Boolean(state.revealedClients[c.id]));
  if (allRevealed) {
    for (const c of rows) {
      delete state.revealedClients[c.id];
    }
    showToast("목록 전체 PII를 다시 마스킹했습니다.");
  } else {
    for (const c of rows) {
      state.revealedClients[c.id] = true;
    }
    appendAudit("CLIENT_PII_REVEAL_BULK", `목록 전체 ${rows.length}명 원문 열람`);
    showToast(`목록 전체 ${rows.length}명 PII 복호화됨 — 감사로그 기록`);
  }
  if (state.detailModal?.kind === "client") {
    renderDetailModal();
  }
  renderApp();
};

window.switchPersona = function (userId) {
  const persona = state.teamUsers.find((u) => u.id === userId);
  if (!persona) return;
  state.activePersonaId = userId;
  state.killSwitchConfirmId = null;
  const roleMeta = SECURITY_ROLE_META[persona.role] || SECURITY_ROLE_META.staff;
  showToast(`${persona.name} (${roleMeta.label}) 시점으로 전환했습니다.`);
  renderApp();
};

window.toggleStaffLawyerMap = function (staffId, lawyerId) {
  if (getActivePersona().role !== "owner") {
    showToast("권한 변경은 대표변호사(관리자)만 실행할 수 있습니다.");
    return;
  }
  const current = state.staffLawyerMap[staffId] || [];
  const exists = current.includes(lawyerId);
  state.staffLawyerMap[staffId] = exists
    ? current.filter((id) => id !== lawyerId)
    : [...current, lawyerId];
  const staff = state.teamUsers.find((u) => u.id === staffId);
  const lawyer = state.teamUsers.find((u) => u.id === lawyerId);
  appendAudit(
    exists ? "STAFF_LAWYER_REVOKE" : "STAFF_LAWYER_ASSIGN",
    `${staff?.name || staffId} -> ${lawyer?.name || lawyerId}`
  );
  showToast(
    exists
      ? `${staff?.name} → ${lawyer?.name} 사건 접근 해제됨`
      : `${staff?.name} → ${lawyer?.name} 사건 접근 허용됨`
  );
  renderApp();
};

window.openSecurityIntroModal = function () {
  const modal = document.getElementById("security-intro-modal");
  if (!modal) return;
  modal.classList.remove("hidden");
};

window.closeSecurityIntroModal = function () {
  const modal = document.getElementById("security-intro-modal");
  if (!modal) return;
  modal.classList.add("hidden");
};

window.toggleUserKillSwitch = function (userId) {
  if (getActivePersona().role !== "owner") {
    showToast("계정 차단 및 복구는 대표변호사(관리자)만 실행할 수 있습니다.");
    return;
  }
  const u = state.teamUsers.find((x) => x.id === userId);
  if (!u) return;
  u.status = u.status === "active" ? "suspended" : "active";
  state.killSwitchConfirmId = null;
  appendAudit(
    u.status === "suspended" ? "USER_KILL_SWITCH_SUSPEND" : "USER_REACTIVATE",
    u.email
  );
  showToast(
    u.status === "suspended"
      ? `⚡ ${u.name} 계정이 즉시 차단되었습니다.`
      : `${u.name} 계정의 접속이 복구되었습니다.`
  );
  renderApp();
};

window.requestUserKillSwitch = function (userId) {
  if (getActivePersona().role !== "owner") {
    showToast("계정 차단 및 복구는 대표변호사(관리자)만 실행할 수 있습니다.");
    return;
  }
  state.killSwitchConfirmId = userId;
  renderApp();
};

window.cancelUserKillSwitch = function () {
  state.killSwitchConfirmId = null;
  renderApp();
};

window.confirmUserKillSwitch = function (userId) {
  window.toggleUserKillSwitch(userId);
};

window.setSecurityAuditFilter = function (category) {
  state.securityAuditFilter = category || "all";
  renderApp();
};

window.previewPersonaMatters = function (userId) {
  const persona = state.teamUsers.find((u) => u.id === userId);
  if (!persona) return;
  state.activePersonaId = userId;
  state.activeTab = "matters";
  showToast(`${persona.name} 시점으로 사건 관리 화면을 표시합니다.`);
  renderApp();
};

// ==========================================
// Search Modal (Cmd+K)
// ==========================================
function runDemoSearch(raw) {
  const q = String(raw || "").trim();
  const container = document.getElementById("search-modal-results");
  if (!q) {
    container.innerHTML = `<p class="px-3 py-6 text-center text-xs text-slate-500">사건번호, 당사자명, 한글 초성(ㅎㄱㄷ), 전화번호 뒷4자리, 관리번호를 입력해 보세요.</p>`;
    return;
  }

  const compact = q.replace(/[\s-]+/g, "").toLowerCase();
  const hits = [];

  for (const m of getVisibleMatters()) {
    const fields = buildSearchFields(m);
    if (matchesAnyField(fields, q)) {
      hits.push({
        type: "matter",
        id: m.id,
        title: `${m.caseNo} · ${m.title}`,
        sub: `${m.courtName} ${m.courtDepartment || ""} · ${m.parties.map((p) => p.name).join(" vs ")}`,
        badge: m.caseNo.toLowerCase().includes(compact) ? "사건번호" : "초성/항목",
      });
    }
  }

  for (const c of state.clients) {
    const isPhone = /^\d{4}$/.test(q) && c.phone.replace(/\D/g, "").endsWith(q);
    const assignedLawyer = getClientAssignedLawyerLabel(c);
    const linked = getClientLinkedMatters(c);
    const isText = matchesAnyField(
      [
        c.name,
        assignedLawyer,
        c.email,
        c.address,
        c.companyOrTitle,
        c.memo,
        ...linked.flatMap((m) => [m.caseNo, m.title]),
      ],
      q
    );
    if (isPhone || isText) {
      hits.push({
        type: "client",
        id: c.id,
        title: `${c.name} · 담당: ${assignedLawyer}`,
        sub: isPhone
          ? `전화번호 끝자리 ${q} (Blind Index 매칭)`
          : [c.address, c.email, c.memo].filter(Boolean).join(" · "),
        badge: isPhone ? "뒷4자리" : "고객",
      });
    }
  }

  if (hits.length === 0) {
    container.innerHTML = `<p class="px-3 py-6 text-center text-xs text-slate-500">일치하는 접근 가능 데이터가 없습니다.</p>`;
    return;
  }

  container.innerHTML = hits
    .map(
      (h) => `
    <button type="button" class="search-hit-btn flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-slate-800" data-type="${h.type}" data-id="${h.id}">
      <div class="min-w-0">
        <p class="truncate text-sm font-medium text-white">${highlightMatchHtml(h.title, q)}</p>
        <p class="truncate text-xs text-slate-400">${highlightMatchHtml(h.sub, q)}</p>
      </div>
      <span class="shrink-0 rounded bg-slate-800 px-2 py-0.5 text-[11px] text-emerald-300">${escapeHtml(h.badge)}</span>
    </button>
  `
    )
    .join("");

  container.querySelectorAll(".search-hit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = btn.getAttribute("data-type");
      const id = btn.getAttribute("data-id");
      closeSearchModal();
      if (t === "matter") {
        window.openMatter(id);
      } else {
        state.clientQuery = "";
        window.switchTab("clients");
      }
    });
  });
}

window.openSearchModal = function () {
  const modal = document.getElementById("search-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  const input = document.getElementById("search-modal-input");
  input.value = "";
  runDemoSearch("");
  setTimeout(() => input.focus(), 20);
};

function closeSearchModal() {
  const modal = document.getElementById("search-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

// ==========================================
// Fast Intake Modal
// ==========================================
window.openIntakeModal = function () {
  const modal = document.getElementById("intake-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  document.getElementById("intake-conflict-box").classList.add("hidden");
};

function closeIntakeModal() {
  const modal = document.getElementById("intake-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function updateConflictPreview() {
  const opp = document.getElementById("intake-opponent-name").value.trim().toLowerCase();
  const box = document.getElementById("intake-conflict-box");
  if (opp.length < 2) {
    box.classList.add("hidden");
    return;
  }
  const matches = [];
  for (const m of state.matters) {
    for (const p of m.parties) {
      if (p.name.toLowerCase().includes(opp)) {
        matches.push(`${m.caseNo} (${p.name} · ${p.role})`);
      }
    }
  }
  if (matches.length === 0) {
    box.classList.add("hidden");
    return;
  }
  box.innerHTML = `<strong>⚠ 이해충돌 주의 감지:</strong> 기존 수임 사건 당사자와 유사합니다 → ${escapeHtml(matches.join(", "))}`;
  box.classList.remove("hidden");
}

// ==========================================
// Feedback Drawer, Region Capture & Threaded Replies
// ==========================================
const SCREEN_LABELS = {
  general: "전체 컨셉",
  dashboard: "대시보드/기일",
  matters: "사건관리/로탑25열",
  search: "통합검색",
  clients: "고객/PII",
  security: "보안/권한매핑",
  vault: "문서고/확장",
};

function getCurrentScreenKey() {
  if (state.activeTab === "matterDetail") return "matters";
  return state.activeTab || "general";
}

function getContextLabel() {
  const base = SCREEN_LABELS[getCurrentScreenKey()] || getCurrentScreenKey();
  if (
    (state.activeTab === "matterDetail" ||
      state.detailModal?.kind === "matter") &&
    state.selectedMatterId
  ) {
    const m = state.matters.find((x) => x.id === state.selectedMatterId);
    if (m?.caseNo) return `${base} · ${m.caseNo}`;
  }
  return base;
}

function isFeedbackOpenNow() {
  return DEADLINE_MS - Date.now() > 0 && state.feedbackOpenFlag;
}

function updateCountdown() {
  const el = document.getElementById("deadline-countdown");
  const diff = DEADLINE_MS - Date.now();
  const open = diff > 0 && state.feedbackOpenFlag;

  if (diff <= 0) {
    el.textContent = "의견 입력 마감됨 (오늘 18:00 종료)";
    el.className = "font-medium text-rose-300";
  } else {
    const hrs = Math.floor(diff / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    el.textContent = `의견 입력 마감: 오늘 18:00 (남은 시간 ${hrs}시간 ${mins}분)`;
    el.className = "font-medium text-emerald-300";
  }

  const closedBanner = document.getElementById("feedback-closed-banner");
  const generalDetails = document.getElementById("fb-general-details");
  const drawerCaptureBtn = document.getElementById("btn-start-capture-drawer");
  if (!open) {
    closedBanner.classList.remove("hidden");
    if (generalDetails) generalDetails.classList.add("hidden");
    if (drawerCaptureBtn) drawerCaptureBtn.classList.add("hidden");
  } else {
    closedBanner.classList.add("hidden");
    if (generalDetails) generalDetails.classList.remove("hidden");
    if (drawerCaptureBtn) drawerCaptureBtn.classList.remove("hidden");
  }
}

function getRememberedCredentials() {
  try {
    const raw = localStorage.getItem(REMEMBER_STORAGE_KEY);
    if (!raw) return { nickname: "", password: "", remember: true };
    const saved = JSON.parse(raw);
    return {
      nickname: saved.nickname || "",
      password: saved.password || "",
      remember: true,
    };
  } catch {
    return { nickname: "", password: "", remember: true };
  }
}

function loadRememberedCredentials() {
  const saved = getRememberedCredentials();
  const pairs = [
    ["fb-nickname", "fb-password", "fb-remember"],
    ["cc-nickname", "cc-password", "cc-remember"],
    ["lb-nickname", "lb-password", "lb-remember"],
  ];
  for (const [nId, pId, rId] of pairs) {
    const nEl = document.getElementById(nId);
    const pEl = document.getElementById(pId);
    const rEl = document.getElementById(rId);
    if (nEl && saved.nickname) nEl.value = saved.nickname;
    if (pEl && saved.password) pEl.value = saved.password;
    if (rEl) rEl.checked = saved.remember;
  }
}

function syncRememberedCredentials(nickname, password, remember) {
  try {
    if (remember) {
      localStorage.setItem(
        REMEMBER_STORAGE_KEY,
        JSON.stringify({ nickname, password })
      );
    } else {
      localStorage.removeItem(REMEMBER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  loadRememberedCredentials();
}

function getFeedbackThreads() {
  const items = Array.isArray(state.feedbackItems) ? state.feedbackItems : [];
  const roots = [];
  const repliesByParent = new Map();

  for (const item of items) {
    if (item.parent_id) {
      const list = repliesByParent.get(item.parent_id) || [];
      list.push(item);
      repliesByParent.set(item.parent_id, list);
    } else {
      roots.push(item);
    }
  }

  roots.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  return roots.map((root) => ({
    ...root,
    replies: (repliesByParent.get(root.id) || []).sort(
      (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at)
    ),
  }));
}

function formatRegionLabel(meta) {
  if (!meta || typeof meta !== "object") return "";
  const w = Math.round(Number(meta.width) || 0);
  const h = Math.round(Number(meta.height) || 0);
  const ctx = meta.contextLabel ? `${meta.contextLabel}` : "";
  if (w > 0 && h > 0) {
    return ctx ? `${ctx} · ${w}×${h}px` : `${w}×${h}px`;
  }
  return ctx;
}

function renderScreenPins() {
  const layer = document.getElementById("screen-pin-layer");
  const toggleBtn = document.getElementById("btn-toggle-pins");
  if (!layer) return;

  if (toggleBtn) {
    if (state.showPins) {
      toggleBtn.classList.add("border-emerald-500/40", "text-emerald-300");
      toggleBtn.classList.remove("border-slate-700", "text-slate-400");
    } else {
      toggleBtn.classList.remove("border-emerald-500/40", "text-emerald-300");
      toggleBtn.classList.add("border-slate-700", "text-slate-400");
    }
  }

  if (!state.showPins || state.captureMode) {
    layer.innerHTML = "";
    return;
  }

  const currentScreen = getCurrentScreenKey();
  const pinnedThreads = getFeedbackThreads().filter(
    (t) =>
      t.screen_key === currentScreen &&
      t.region_meta &&
      typeof t.region_meta.x === "number" &&
      typeof t.region_meta.y === "number"
  );

  if (pinnedThreads.length === 0) {
    layer.innerHTML = "";
    return;
  }

  const sx = window.scrollX;
  const sy = window.scrollY;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  layer.innerHTML = pinnedThreads
    .map((thread, idx) => {
      const rm = thread.region_meta;
      const boxLeft = rm.x - sx;
      const boxTop = rm.y - sy;
      const boxW = Math.max(24, Number(rm.width) || 120);
      const boxH = Math.max(24, Number(rm.height) || 60);
      const pinLeft = Math.min(vw - 36, Math.max(8, boxLeft + boxW - 14));
      const pinTop = Math.min(vh - 36, Math.max(8, boxTop - 10));

      if (boxTop + boxH < -60 || boxTop > vh + 60) {
        return "";
      }

      const replyCount = thread.replies.length;
      const numLabel = pinnedThreads.length - idx;
      const previewText = escapeHtml(
        `${thread.nickname}: ${String(thread.content || "").slice(0, 60)}`
      );

      return `
        <div class="group pointer-events-none fixed inset-0">
          <div
            class="pointer-events-none fixed rounded-lg border border-dashed border-emerald-400/0 transition-all duration-150 group-hover:border-emerald-400/80 group-hover:bg-emerald-500/10"
            style="left:${Math.round(boxLeft)}px;top:${Math.round(boxTop)}px;width:${Math.round(boxW)}px;height:${Math.round(boxH)}px;"
          ></div>
          <button
            type="button"
            onclick="openCaptureLightbox(${Number(thread.id)})"
            title="${previewText}"
            class="screen-pin-badge pointer-events-auto fixed flex items-center gap-1 rounded-full border border-emerald-300/70 bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white"
            style="left:${Math.round(pinLeft)}px;top:${Math.round(pinTop)}px;"
          >
            <span>#${numLabel}</span>
            ${replyCount > 0 ? `<span class="rounded-full bg-slate-950/60 px-1 text-[10px]">+${replyCount}</span>` : ""}
          </button>
        </div>
      `;
    })
    .join("");
}

function updateFilterButtons() {
  const curBtn = document.getElementById("fb-filter-current");
  const allBtn = document.getElementById("fb-filter-all");
  if (!curBtn || !allBtn) return;
  if (state.feedbackFilter === "current") {
    curBtn.className = "rounded-md bg-slate-800 px-2 py-0.5 font-medium text-white";
    allBtn.className = "rounded-md px-2 py-0.5 text-slate-400 hover:text-white";
  } else {
    curBtn.className = "rounded-md px-2 py-0.5 text-slate-400 hover:text-white";
    allBtn.className = "rounded-md bg-slate-800 px-2 py-0.5 font-medium text-white";
  }
}

function renderFeedbackList() {
  const allThreads = getFeedbackThreads();
  const totalItems = state.feedbackItems.length;
  document.getElementById("feedback-count-badge").textContent = String(totalItems);
  document.getElementById("feedback-count-float").textContent = String(totalItems);

  updateFilterButtons();

  const currentScreen = getCurrentScreenKey();
  const visibleThreads =
    state.feedbackFilter === "current"
      ? allThreads.filter((t) => t.screen_key === currentScreen)
      : allThreads;

  document.getElementById("fb-list-count").textContent = String(visibleThreads.length);

  const listEl = document.getElementById("fb-list");
  if (visibleThreads.length === 0) {
    listEl.innerHTML = `<p class="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center text-xs text-slate-500">${
      state.feedbackFilter === "current"
        ? "현재 화면에 등록된 의견이 아직 없습니다. 상단의 [영역 드래그하여 의견 쓰기]로 첫 의견을 남겨 보세요."
        : "아직 등록된 의견이 없습니다. 화면 영역을 드래그해 첫 번째 의견을 남겨 주세요."
    }</p>`;
    renderScreenPins();
    return;
  }

  const saved = getRememberedCredentials();
  const canReply = isFeedbackOpenNow();

  listEl.innerHTML = visibleThreads
    .map((thread) => {
      const regionInfo = formatRegionLabel(thread.region_meta);
      const replyOpen = state.openReplyThreadId === thread.id;
      return `
    <div class="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
      <div class="mb-2 flex items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-xs font-semibold text-white">${escapeHtml(thread.nickname)}</span>
          <span class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-emerald-300">${escapeHtml(SCREEN_LABELS[thread.screen_key] || thread.screen_key)}</span>
          ${regionInfo ? `<span class="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-400">${escapeHtml(regionInfo)}</span>` : ""}
        </div>
        <span class="shrink-0 text-[10px] text-slate-500">${formatKst(thread.created_at)}</span>
      </div>

      ${
        thread.capture_url
          ? `
        <button
          type="button"
          onclick="openCaptureLightbox(${Number(thread.id)})"
          class="group relative mb-2.5 block w-full overflow-hidden rounded-lg border border-slate-800 bg-slate-900 text-left"
        >
          <img
            src="${escapeHtml(thread.capture_url)}"
            alt="의견 지정 영역 캡처"
            loading="lazy"
            class="capture-thumb max-h-40 w-full object-contain bg-slate-950"
          />
          <span class="absolute bottom-1.5 right-1.5 rounded bg-slate-950/85 px-1.5 py-0.5 text-[10px] text-slate-300 group-hover:text-emerald-300">
            🔍 크게 보기 / 댓글
          </span>
        </button>`
          : ""
      }

      <p class="whitespace-pre-wrap text-xs leading-relaxed text-slate-200">${escapeHtml(thread.content)}</p>

      ${
        thread.replies.length > 0
          ? `
        <div class="mt-3 space-y-2 border-l-2 border-emerald-500/30 pl-3">
          ${thread.replies
            .map(
              (rep) => `
            <div class="rounded-lg bg-slate-900/80 px-2.5 py-2">
              <div class="mb-0.5 flex items-center justify-between gap-2">
                <span class="text-[11px] font-semibold text-emerald-300">${escapeHtml(rep.nickname)}</span>
                <span class="text-[10px] text-slate-500">${formatKst(rep.created_at)}</span>
              </div>
              <p class="whitespace-pre-wrap text-[11px] leading-relaxed text-slate-300">${escapeHtml(rep.content)}</p>
            </div>
          `
            )
            .join("")}
        </div>`
          : ""
      }

      <div class="mt-2.5 flex items-center justify-between">
        <button
          type="button"
          onclick="toggleInlineReply(${Number(thread.id)})"
          class="text-[11px] font-medium text-emerald-400 hover:underline"
        >
          💬 댓글 달기 (${thread.replies.length})
        </button>
        ${
          thread.capture_url
            ? `<button type="button" onclick="openCaptureLightbox(${Number(thread.id)})" class="text-[11px] text-slate-400 hover:text-slate-200">스레드 열기 →</button>`
            : ""
        }
      </div>

      ${
        replyOpen && canReply
          ? `
        <form onsubmit="submitInlineReply(event, ${Number(thread.id)})" class="mt-2.5 space-y-2 rounded-lg border border-slate-800 bg-slate-900/90 p-2.5">
          <div class="grid gap-1.5 sm:grid-cols-2">
            <input
              id="reply-nick-${Number(thread.id)}"
              type="text"
              maxlength="30"
              required
              value="${escapeHtml(saved.nickname)}"
              placeholder="닉네임 *"
              class="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-white outline-none focus:border-emerald-500"
            />
            <input
              id="reply-pw-${Number(thread.id)}"
              type="password"
              required
              value="${escapeHtml(saved.password)}"
              placeholder="비밀번호 *"
              class="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div class="flex gap-1.5">
            <input
              id="reply-body-${Number(thread.id)}"
              type="text"
              maxlength="1500"
              required
              placeholder="이 의견에 댓글 달기..."
              class="flex-1 rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              class="shrink-0 rounded bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
            >
              등록
            </button>
          </div>
          <p id="reply-err-${Number(thread.id)}" class="hidden text-[11px] text-rose-300"></p>
        </form>`
          : ""
      }
    </div>
  `;
    })
    .join("");

  renderScreenPins();
}

async function fetchFeedbackList() {
  try {
    const res = await fetch(FEEDBACK_API_URL);
    if (!res.ok) return;
    const data = await res.json();
    state.feedbackOpenFlag = Boolean(data.isOpen);
    state.feedbackItems = Array.isArray(data.items) ? data.items : [];
    renderFeedbackList();
    updateCountdown();
    if (state.lightboxThreadId) {
      refreshLightboxThread();
    }
  } catch {
    // Keep existing UI state silently if offline
  }
}

async function postFeedbackPayload(payload) {
  const res = await fetch(FEEDBACK_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    if (res.status === 403) {
      state.feedbackOpenFlag = false;
      updateCountdown();
    }
    throw new Error(data.error || "의견 등록에 실패했습니다.");
  }
  return data;
}

window.toggleInlineReply = function (threadId) {
  if (!isFeedbackOpenNow()) {
    showToast("의견 입력 기간이 종료되어 댓글을 달 수 없습니다.");
    return;
  }
  state.openReplyThreadId =
    state.openReplyThreadId === threadId ? null : threadId;
  renderFeedbackList();
  if (state.openReplyThreadId) {
    setTimeout(() => {
      document.getElementById(`reply-body-${threadId}`)?.focus();
    }, 20);
  }
};

window.submitInlineReply = async function (event, threadId) {
  event.preventDefault();
  const nickEl = document.getElementById(`reply-nick-${threadId}`);
  const pwEl = document.getElementById(`reply-pw-${threadId}`);
  const bodyEl = document.getElementById(`reply-body-${threadId}`);
  const errEl = document.getElementById(`reply-err-${threadId}`);
  if (!nickEl || !pwEl || !bodyEl || !errEl) return;

  errEl.classList.add("hidden");
  const nickname = nickEl.value.trim();
  const password = pwEl.value;
  const content = bodyEl.value.trim();

  try {
    const data = await postFeedbackPayload({
      parentId: threadId,
      nickname,
      password,
      content,
    });
    syncRememberedCredentials(nickname, password, true);
    state.openReplyThreadId = null;
    if (data.item) {
      state.feedbackItems.unshift(data.item);
      renderFeedbackList();
    } else {
      await fetchFeedbackList();
    }
    showToast("✓ 댓글이 등록되었습니다.");
  } catch (err) {
    errEl.textContent = err.message || "댓글 등록 실패";
    errEl.classList.remove("hidden");
  }
};

function openFeedbackDrawer() {
  const sel = document.getElementById("fb-screen");
  if (sel) sel.value = getCurrentScreenKey();
  const drawer = document.getElementById("feedback-drawer");
  drawer.classList.remove("hidden");
  drawer.classList.add("flex");
  loadRememberedCredentials();
  fetchFeedbackList();
}

function closeFeedbackDrawer() {
  const drawer = document.getElementById("feedback-drawer");
  drawer.classList.add("hidden");
  drawer.classList.remove("flex");
}

// ==========================================
// Click-and-Drag Rectangular Capture Engine
// ==========================================
let dragOrigin = null;
let dragRect = null;

function setHighlightRing(rect) {
  const ring = document.getElementById("capture-highlight-ring");
  if (!ring) return;
  if (!rect) {
    ring.classList.add("hidden");
    return;
  }
  ring.style.left = `${Math.round(rect.left)}px`;
  ring.style.top = `${Math.round(rect.top)}px`;
  ring.style.width = `${Math.round(rect.width)}px`;
  ring.style.height = `${Math.round(rect.height)}px`;
  ring.classList.remove("hidden");
}

function closeCaptureComposer() {
  const composer = document.getElementById("capture-composer");
  if (composer) composer.classList.add("hidden");
  setHighlightRing(null);
  state.captureDraft = null;
}

function cancelCaptureMode() {
  state.captureMode = false;
  dragOrigin = null;
  dragRect = null;
  const overlay = document.getElementById("capture-overlay");
  const sel = document.getElementById("capture-selection");
  const sizeLabel = document.getElementById("capture-size-label");
  if (overlay) {
    overlay.classList.add("hidden");
    overlay.classList.remove("is-dragging");
  }
  if (sel) sel.classList.add("hidden");
  if (sizeLabel) sizeLabel.textContent = "대기 중";
  renderScreenPins();
}

function startCaptureMode() {
  if (!isFeedbackOpenNow()) {
    showToast("의견 입력 마감 시간 이후에는 기존 의견 열람만 가능합니다.");
    openFeedbackDrawer();
    return;
  }
  closeSearchModal();
  closeIntakeModal();
  closeClientIntakeModal();
  closeColFilterPopover();
  closeDetailModal();
  closeFeedbackDrawer();
  closeCaptureLightbox();
  closeCaptureComposer();

  state.captureMode = true;
  dragOrigin = null;
  dragRect = null;

  const overlay = document.getElementById("capture-overlay");
  const sel = document.getElementById("capture-selection");
  const sizeLabel = document.getElementById("capture-size-label");
  if (sel) sel.classList.add("hidden");
  if (sizeLabel) sizeLabel.textContent = "드래그 시작 대기";
  if (overlay) {
    overlay.classList.remove("hidden", "is-dragging");
  }
  renderScreenPins();
}

function updateSelectionBox(rect) {
  const sel = document.getElementById("capture-selection");
  const dimTag = document.getElementById("capture-dim-tag");
  const sizeLabel = document.getElementById("capture-size-label");
  if (!sel) return;
  sel.style.left = `${Math.round(rect.left)}px`;
  sel.style.top = `${Math.round(rect.top)}px`;
  sel.style.width = `${Math.round(rect.width)}px`;
  sel.style.height = `${Math.round(rect.height)}px`;
  sel.classList.remove("hidden");
  const text = `${Math.round(rect.width)} × ${Math.round(rect.height)} px`;
  if (dimTag) dimTag.textContent = text;
  if (sizeLabel) sizeLabel.textContent = text;
}

function encodeCanvasForUpload(sourceCanvas) {
  const maxDim = Math.max(sourceCanvas.width, sourceCanvas.height);
  let targetCanvas = sourceCanvas;
  if (maxDim > 960) {
    const ratio = 960 / maxDim;
    const offscreen = document.createElement("canvas");
    offscreen.width = Math.max(1, Math.round(sourceCanvas.width * ratio));
    offscreen.height = Math.max(1, Math.round(sourceCanvas.height * ratio));
    const ctx = offscreen.getContext("2d");
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(sourceCanvas, 0, 0, offscreen.width, offscreen.height);
      targetCanvas = offscreen;
    }
  }

  let dataUrl = targetCanvas.toDataURL("image/webp", 0.82);
  if (!dataUrl.startsWith("data:image/webp") || dataUrl.length > 820000) {
    dataUrl = targetCanvas.toDataURL("image/jpeg", 0.82);
  }
  if (dataUrl.length > 820000) {
    dataUrl = targetCanvas.toDataURL("image/jpeg", 0.68);
  }
  return dataUrl;
}

async function captureViewportRegion(vx, vy, vw, vh) {
  const overlay = document.getElementById("capture-overlay");
  if (overlay) overlay.classList.add("hidden");
  setHighlightRing(null);

  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))
  );

  if (typeof window.html2canvas !== "function") {
    throw new Error("화면 캡처 라이브러리가 아직 로드되지 않았습니다. 잠시 후 다시 시도해 주세요.");
  }

  const docX = Math.round(vx + window.scrollX);
  const docY = Math.round(vy + window.scrollY);
  const w = Math.max(16, Math.round(vw));
  const h = Math.max(16, Math.round(vh));

  const renderedCanvas = await window.html2canvas(document.body, {
    x: docX,
    y: docY,
    width: w,
    height: h,
    backgroundColor: "#020617",
    scale: Math.min(window.devicePixelRatio || 1, 1.5),
    useCORS: true,
    logging: false,
    ignoreElements: (el) => el.hasAttribute("data-capture-ignore"),
  });

  const dataUrl = encodeCanvasForUpload(renderedCanvas);
  const winW = Math.max(1, window.innerWidth);
  const winH = Math.max(1, window.innerHeight);

  const regionMeta = {
    x: docX,
    y: docY,
    width: w,
    height: h,
    viewportW: winW,
    viewportH: winH,
    scrollX: Math.round(window.scrollX),
    scrollY: Math.round(window.scrollY),
    xPct: Math.round((vx / winW) * 1000) / 10,
    yPct: Math.round((vy / winH) * 1000) / 10,
    wPct: Math.round((w / winW) * 1000) / 10,
    hPct: Math.round((h / winH) * 1000) / 10,
    activeTab: state.activeTab,
    activePersona: getActivePersona().name,
    contextLabel: getContextLabel(),
  };

  return {
    dataUrl,
    regionMeta,
    viewportRect: { left: vx, top: vy, width: w, height: h },
  };
}

function positionCaptureComposer(rect) {
  const composer = document.getElementById("capture-composer");
  if (!composer) return;

  composer.classList.remove("hidden");
  const cW = Math.min(380, window.innerWidth - 24);
  const cH = composer.offsetHeight || 440;
  const margin = 14;

  let left;
  let top;

  if (rect.left + rect.width + margin + cW <= window.innerWidth - 12) {
    left = rect.left + rect.width + margin;
    top = rect.top;
  } else if (rect.left - margin - cW >= 12) {
    left = rect.left - margin - cW;
    top = rect.top;
  } else if (rect.top + rect.height + margin + cH <= window.innerHeight - 12) {
    left = rect.left;
    top = rect.top + rect.height + margin;
  } else {
    left = rect.left;
    top = rect.top - margin - cH;
  }

  left = Math.max(12, Math.min(window.innerWidth - cW - 12, left));
  top = Math.max(12, Math.min(window.innerHeight - cH - 12, top));

  composer.style.left = `${Math.round(left)}px`;
  composer.style.top = `${Math.round(top)}px`;
}

function openCaptureComposer(draft) {
  state.captureDraft = draft;
  document.getElementById("cc-preview-img").src = draft.dataUrl;
  document.getElementById("cc-meta-badge").textContent =
    formatRegionLabel(draft.regionMeta);
  document.getElementById("cc-screen").value = getCurrentScreenKey();
  document.getElementById("cc-error").classList.add("hidden");
  loadRememberedCredentials();
  setHighlightRing(draft.viewportRect);
  positionCaptureComposer(draft.viewportRect);
  setTimeout(() => {
    document.getElementById("cc-content")?.focus();
  }, 20);
}

// ==========================================
// Capture Lightbox & Thread View
// ==========================================
function renderLightboxFromThread(thread) {
  document.getElementById("lb-img").src = thread.capture_url || "";
  document.getElementById("lb-screen-badge").textContent =
    SCREEN_LABELS[thread.screen_key] || thread.screen_key;
  document.getElementById("lb-meta").textContent = formatRegionLabel(
    thread.region_meta
  );
  document.getElementById("lb-author").textContent = thread.nickname;
  document.getElementById("lb-time").textContent = formatKst(thread.created_at);
  document.getElementById("lb-content").textContent = thread.content;
  document.getElementById("lb-comment-box").classList.remove("hidden");
  document.getElementById("lb-thread-section").classList.remove("hidden");
  document.getElementById("lb-error").classList.add("hidden");

  const repliesEl = document.getElementById("lb-replies");
  if (!thread.replies || thread.replies.length === 0) {
    repliesEl.innerHTML = `<p class="rounded-lg border border-slate-800/80 bg-slate-950/50 px-3 py-2.5 text-center text-[11px] text-slate-500">아직 이어진 댓글이 없습니다. 첫 댓글을 남겨 보세요.</p>`;
  } else {
    repliesEl.innerHTML = thread.replies
      .map(
        (rep) => `
      <div class="rounded-lg border border-slate-800 bg-slate-950/75 px-3 py-2">
        <div class="mb-0.5 flex items-center justify-between">
          <span class="text-xs font-semibold text-emerald-300">${escapeHtml(rep.nickname)}</span>
          <span class="text-[10px] text-slate-500">${formatKst(rep.created_at)}</span>
        </div>
        <p class="whitespace-pre-wrap text-xs text-slate-200">${escapeHtml(rep.content)}</p>
      </div>
    `
      )
      .join("");
  }

  const replyForm = document.getElementById("lb-reply-form");
  if (replyForm) {
    if (isFeedbackOpenNow()) replyForm.classList.remove("hidden");
    else replyForm.classList.add("hidden");
  }
}

function refreshLightboxThread() {
  if (!state.lightboxThreadId) return;
  const thread = getFeedbackThreads().find(
    (t) => t.id === state.lightboxThreadId
  );
  if (thread) renderLightboxFromThread(thread);
}

window.openCaptureLightbox = function (threadId) {
  const thread = getFeedbackThreads().find((t) => t.id === threadId);
  if (!thread) return;
  state.lightboxThreadId = threadId;
  loadRememberedCredentials();
  renderLightboxFromThread(thread);

  const modal = document.getElementById("capture-lightbox");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
};

function openDraftLightbox() {
  if (!state.captureDraft) return;
  state.lightboxThreadId = null;
  document.getElementById("lb-img").src = state.captureDraft.dataUrl;
  document.getElementById("lb-screen-badge").textContent = "작성 중인 캡처";
  document.getElementById("lb-meta").textContent = formatRegionLabel(
    state.captureDraft.regionMeta
  );
  document.getElementById("lb-author").textContent = "미리보기";
  document.getElementById("lb-time").textContent = "등록 전";
  document.getElementById("lb-comment-box").classList.add("hidden");
  document.getElementById("lb-thread-section").classList.add("hidden");

  const modal = document.getElementById("capture-lightbox");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeCaptureLightbox() {
  state.lightboxThreadId = null;
  const modal = document.getElementById("capture-lightbox");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }
}

window.startCaptureMode = startCaptureMode;

// ==========================================
// Bootstrap Event Listeners
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  renderApp();
  loadRememberedCredentials();
  updateCountdown();
  fetchFeedbackList();
  setInterval(updateCountdown, 30000);

  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.switchTab(btn.getAttribute("data-tab"));
    });
  });

  const roleSel = document.getElementById("role-switcher");
  if (roleSel) {
    roleSel.addEventListener("change", (e) => {
      state.activePersonaId = e.target.value;
      closeDetailModal();
      closeColFilterPopover();
      const persona = getActivePersona();
      showToast(`접속 역할 전환: ${persona.name} (접근 가능 사건 ${getVisibleMatters().length}건)`);
      renderApp();
    });
  }

  document.getElementById("btn-open-search").addEventListener("click", window.openSearchModal);
  document.getElementById("btn-close-search").addEventListener("click", closeSearchModal);
  document.getElementById("search-modal").addEventListener("click", (e) => {
    if (e.target.id === "search-modal") closeSearchModal();
  });
  document.getElementById("search-modal-input").addEventListener("input", (e) => {
    runDemoSearch(e.target.value);
  });
  document.querySelectorAll(".quick-search-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const q = chip.getAttribute("data-q") || "";
      const input = document.getElementById("search-modal-input");
      input.value = q;
      runDemoSearch(q);
      input.focus();
    });
  });

  window.addEventListener("keydown", (e) => {
    if (isImeComposingEvent(e)) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      window.openSearchModal();
      return;
    }

    if (e.key === "Escape") {
      const activeTag = document.activeElement?.tagName;
      const shortcutsEl = document.getElementById("shortcuts-modal");
      if (shortcutsEl && !shortcutsEl.classList.contains("hidden")) {
        window.closeShortcutsModal();
        return;
      }
      const securityIntroEl = document.getElementById("security-intro-modal");
      if (securityIntroEl && !securityIntroEl.classList.contains("hidden")) {
        window.closeSecurityIntroModal();
        return;
      }
      const lightboxOpen = !document
        .getElementById("capture-lightbox")
        ?.classList.contains("hidden");
      const composerOpen = !document
        .getElementById("capture-composer")
        ?.classList.contains("hidden");

      if (lightboxOpen) {
        closeCaptureLightbox();
        return;
      }
      if (state.captureMode) {
        cancelCaptureMode();
        return;
      }
      if (composerOpen) {
        closeCaptureComposer();
        return;
      }
      if (state.openColFilter) {
        closeColFilterPopover();
        return;
      }
      if (state.detailModal) {
        closeDetailModal();
        return;
      }
      closeSearchModal();
      closeIntakeModal();
      closeClientIntakeModal();
      closeFeedbackDrawer();
      if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") {
        document.activeElement.blur();
      }
      return;
    }

    if (
      state.detailModal?.kind === "matter" &&
      !state.detailModal.editing &&
      (e.key === "ArrowDown" || e.key === "ArrowUp")
    ) {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault();
      window.navigateMatterModal(e.key === "ArrowDown" ? 1 : -1);
      return;
    }

    // Ignore single-key shortcuts while typing inside form controls or when a modal/drawer is open
    const el = document.activeElement;
    const tag = el?.tagName;
    if (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      el?.isContentEditable ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey
    ) {
      return;
    }

    const anyModalOpen =
      state.detailModal ||
      state.captureMode ||
      !document.getElementById("security-intro-modal")?.classList.contains("hidden") ||
      !document.getElementById("search-modal")?.classList.contains("hidden") ||
      !document.getElementById("intake-modal")?.classList.contains("hidden") ||
      !document.getElementById("client-intake-modal")?.classList.contains("hidden") ||
      !document.getElementById("capture-lightbox")?.classList.contains("hidden") ||
      !document.getElementById("capture-composer")?.classList.contains("hidden");

    if (e.key === "?" || (e.shiftKey && e.key === "/")) {
      e.preventDefault();
      const sm = document.getElementById("shortcuts-modal");
      if (sm && !sm.classList.contains("hidden")) window.closeShortcutsModal();
      else window.openShortcutsModal();
      return;
    }

    if (anyModalOpen) return;

    const k = e.key.toLowerCase();

    // Common tab navigation (1..4) and in-page search (/)
    if (k === "1") {
      e.preventDefault();
      window.switchTab("dashboard");
      return;
    }
    if (k === "2") {
      e.preventDefault();
      window.switchTab("matters");
      return;
    }
    if (k === "3") {
      e.preventDefault();
      window.switchTab("clients");
      return;
    }
    if (k === "4") {
      e.preventDefault();
      window.switchTab("security");
      return;
    }
    if (e.key === "/") {
      e.preventDefault();
      const targetSearchId =
        state.activeTab === "matters"
          ? "matters-quick-search"
          : state.activeTab === "clients"
          ? "clients-quick-search"
          : state.activeTab === "security"
          ? "security-audit-search"
          : "dashboard-quick-search";
      const searchEl = document.getElementById(targetSearchId);
      if (searchEl) searchEl.focus();
      else window.openSearchModal();
      return;
    }

    // Screen-specific shortcuts
    if (state.activeTab === "dashboard") {
      if (k === "s") {
        e.preventDefault();
        window.runCourtSyncAll();
      } else if (k === "n") {
        e.preventDefault();
        window.openIntakeModal();
      } else if (k === "i") {
        e.preventDefault();
        window.openSecurityIntroModal();
      } else if (k === "a") {
        const firstUnacked = getAllHearings().find((h) => h.changeState !== "confirmed");
        if (firstUnacked) {
          e.preventDefault();
          window.ackDemoHearing(firstUnacked.matterId, firstUnacked.id);
        }
      }
      return;
    }

    if (state.activeTab === "matters") {
      const rows = getFilteredMatters();
      if (k === "s") {
        e.preventDefault();
        window.runCourtSyncAll();
      } else if (k === "n") {
        e.preventDefault();
        if (state.matterEditMode) window.toggleNewMatterRow();
        else window.openIntakeModal();
      } else if (k === "e") {
        e.preventDefault();
        window.setMatterEditMode(!state.matterEditMode);
      } else if (k === "v") {
        e.preventDefault();
        window.applyColPreset(state.colPresetId === "all" ? "core" : "all");
      } else if (k === "r") {
        e.preventDefault();
        state.matterQuery = "";
        state.matterFilter = "all";
        state.matterSubCat = "all";
        state.matterLawyer = "all";
        state.matterColFilters = {};
        state.matterColSort = null;
        showToast("사건 필터·정렬을 초기화했습니다.");
        renderApp();
      } else if (e.key === "ArrowDown" && !state.matterEditMode && rows.length > 0) {
        e.preventDefault();
        state.focusedMatterRowIdx = Math.min(rows.length - 1, state.focusedMatterRowIdx + 1);
        patchMattersWorkspace();
      } else if (e.key === "ArrowUp" && !state.matterEditMode && rows.length > 0) {
        e.preventDefault();
        state.focusedMatterRowIdx = Math.max(0, state.focusedMatterRowIdx - 1);
        patchMattersWorkspace();
      } else if (
        e.key === "Enter" &&
        !state.matterEditMode &&
        state.focusedMatterRowIdx >= 0 &&
        rows[state.focusedMatterRowIdx]
      ) {
        e.preventDefault();
        window.openDetailModal("matter", rows[state.focusedMatterRowIdx].id);
      }
      return;
    }

    if (state.activeTab === "clients") {
      const rows = getFilteredClients();
      if (k === "n") {
        e.preventDefault();
        if (state.clientEditMode) window.toggleNewClientRow();
        else window.openClientIntakeModal();
      } else if (k === "e") {
        e.preventDefault();
        window.setClientEditMode(!state.clientEditMode);
      } else if (k === "p") {
        e.preventDefault();
        window.toggleRevealAllPii();
      } else if (k === "r") {
        e.preventDefault();
        state.clientQuery = "";
        state.clientColFilters = {};
        state.clientColSort = null;
        showToast("고객 필터·정렬을 초기화했습니다.");
        renderApp();
      } else if (e.key === "ArrowDown" && !state.clientEditMode && rows.length > 0) {
        e.preventDefault();
        state.focusedClientRowIdx = Math.min(rows.length - 1, state.focusedClientRowIdx + 1);
        renderApp();
      } else if (e.key === "ArrowUp" && !state.clientEditMode && rows.length > 0) {
        e.preventDefault();
        state.focusedClientRowIdx = Math.max(0, state.focusedClientRowIdx - 1);
        renderApp();
      } else if (
        e.key === "Enter" &&
        !state.clientEditMode &&
        state.focusedClientRowIdx >= 0 &&
        rows[state.focusedClientRowIdx]
      ) {
        e.preventDefault();
        window.openDetailModal("client", rows[state.focusedClientRowIdx].id);
      }
      return;
    }

    if (state.activeTab === "security") {
      if (k === "s") {
        e.preventDefault();
        window.switchPersona(getActivePersona().role === "owner" ? "u3" : "u1");
      } else if (k === "r") {
        e.preventDefault();
        window.clearAllAuditColFilters();
        showToast("감사 기록 필터·정렬을 초기화했습니다.");
      }
    }
  });

  document.getElementById("btn-close-intake").addEventListener("click", closeIntakeModal);

  document
    .getElementById("btn-open-security-intro")
    ?.addEventListener("click", () => window.openSecurityIntroModal());
  document
    .getElementById("btn-close-security-intro")
    ?.addEventListener("click", () => window.closeSecurityIntroModal());
  document
    .getElementById("btn-start-security-intro")
    ?.addEventListener("click", () => window.closeSecurityIntroModal());
  document.getElementById("security-intro-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "security-intro-modal") window.closeSecurityIntroModal();
  });
  document
    .getElementById("btn-open-shortcuts")
    ?.addEventListener("click", () => window.openShortcutsModal());
  document
    .getElementById("btn-close-shortcuts")
    ?.addEventListener("click", () => window.closeShortcutsModal());
  document.getElementById("shortcuts-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "shortcuts-modal") window.closeShortcutsModal();
  });
  document.getElementById("intake-case-no").addEventListener("input", (e) => {
    const parsed = parseCaseNumber(e.target.value);
    const el = document.getElementById("intake-parsed-preview");
    el.textContent = parsed
      ? `인식됨: ${parsed.courtName || "법원 미지정"} · ${parsed.caseNoNormalized}`
      : "";
  });
  document.getElementById("intake-opponent-name").addEventListener("input", updateConflictPreview);
  document.getElementById("intake-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const rawCase = document.getElementById("intake-case-no").value;
    const parsed = parseCaseNumber(rawCase);
    const clientName = document.getElementById("intake-client-name").value.trim();
    const clientPos = document.getElementById("intake-client-pos").value.trim() || "원고";
    const clientPhone = document.getElementById("intake-client-phone").value.trim() || "010-0000-0000";
    const oppName = document.getElementById("intake-opponent-name").value.trim();
    const customTitle = document.getElementById("intake-title").value.trim();
    const courtDept = document.getElementById("intake-court-dept").value.trim();
    const subCat = document.getElementById("intake-sub-cat").value;
    const isElec = document.getElementById("intake-elec").checked;
    const mgmtNo = document.getElementById("intake-mgmt-no").value.trim();
    const retaining = document.getElementById("intake-retaining").value.trim() || "김정의";
    const handling = document.getElementById("intake-handling").value.trim() || "이소속";
    const assistant = document.getElementById("intake-assistant").value.trim() || "박송무";

    const newClientId = `c_${Date.now()}`;
    const last4 = clientPhone.replace(/\D/g, "").slice(-4) || "0000";
    state.clients.unshift({
      id: newClientId,
      type: "person",
      name: clientName,
      phone: clientPhone,
      phoneMasked: `***-****-${last4}`,
      idNumber: "910101-1000000",
      idMasked: "910101-1******",
      memo: "빠른 사건 등록으로 추가된 의뢰인",
    });

    const newMatterId = `m_${Date.now()}`;
    const caseNo = parsed?.caseNoNormalized || rawCase.trim();
    state.matters.unshift({
      id: newMatterId,
      externalKey: `M-2026-${String(Date.now()).slice(-4)}`,
      caseNo,
      courtName: parsed?.courtName || "서울중앙지방법원",
      courtDepartment: courtDept,
      title: customTitle || `${clientName} · ${caseNo}`,
      subCategory: subCat,
      isElectronic: isElec,
      status: "active",
      leadLawyerId: state.activePersonaId === "u1" ? "u2" : state.activePersonaId,
      clientPosition: clientPos,
      retainingLawyer: retaining,
      handlingLawyer: handling,
      assistantStaff: assistant,
      assignedDepartment: "송무팀",
      registeredAt: new Date().toISOString().slice(0, 10),
      registeredByName: getActivePersona().name,
      retainedOn: new Date().toISOString().slice(0, 10),
      managementNo: mgmtNo,
      relatedCaseNo: "",
      resultNote: "",
      spare1: "",
      spare2: "",
      parties: [
        { name: clientName, role: "의뢰인", position: clientPos },
        ...(oppName ? [{ name: oppName, role: "상대방", position: "피고" }] : []),
      ],
      hearings: [],
      syncLogs: [],
    });

    appendAudit("MATTER_CREATE", `${caseNo} (${clientName})`);
    closeIntakeModal();
    document.getElementById("intake-form").reset();
    document.getElementById("intake-parsed-preview").textContent = "";
    showToast(`✓ ${caseNo} 사건이 데모 목록에 등록되었습니다.`);
    state.selectedMatterId = newMatterId;
    state.activeTab = "matters";
    renderApp();
    window.openDetailModal("matter", newMatterId);
  });

  // Detail modal, client intake modal, and column filter outside click
  document.getElementById("detail-modal").addEventListener("click", (e) => {
    if (e.target.id === "detail-modal") closeDetailModal();
  });
  document.getElementById("btn-close-client-intake").addEventListener("click", closeClientIntakeModal);
  document.getElementById("client-intake-modal").addEventListener("click", (e) => {
    if (e.target.id === "client-intake-modal") closeClientIntakeModal();
  });
  document.getElementById("client-intake-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const cType = document.getElementById("ci-type").value;
    const cName = document.getElementById("ci-name").value.trim();
    const cLawyer = document.getElementById("ci-lawyer")?.value.trim() || "이소속 변호사";
    const cCompany = document.getElementById("ci-company")?.value.trim() || "";
    const cPhone = document.getElementById("ci-phone").value.trim() || "010-0000-0000";
    const cEmail = document.getElementById("ci-email")?.value.trim() || "";
    const cAddress = document.getElementById("ci-address")?.value.trim() || "";
    const cId = document.getElementById("ci-id-number").value.trim() || "900101-1000000";
    const cMemo = document.getElementById("ci-memo").value.trim();
    if (!cName) return;
    state.clients.unshift({
      id: `c_${Date.now()}`,
      type: cType,
      name: cName,
      assignedLawyer: cLawyer,
      companyOrTitle: cCompany,
      phone: cPhone,
      phoneMasked: maskPhone(cPhone),
      email: cEmail,
      address: cAddress,
      idNumber: cId,
      idMasked: maskIdNumber(cId),
      memo: cMemo,
    });
    appendAudit("CLIENT_CREATE", `${cName}`);
    closeClientIntakeModal();
    document.getElementById("client-intake-form").reset();
    showToast(`✓ ${cName} 고객이 등록되었습니다.`);
    state.activeTab = "clients";
    renderApp();
  });
  document.getElementById("col-filter-popover").addEventListener("click", (e) => {
    e.stopPropagation();
  });
  document.addEventListener("click", (e) => {
    if (!state.openColFilter) return;
    const pop = document.getElementById("col-filter-popover");
    if (pop && !pop.contains(e.target) && !e.target.closest("[data-col-filter-btn]")) {
      closeColFilterPopover();
    }
  });

  // Feedback drawer, pins, & drag-capture events
  document.getElementById("btn-open-feedback-banner").addEventListener("click", startCaptureMode);
  document.getElementById("btn-open-feedback-header").addEventListener("click", openFeedbackDrawer);
  document.getElementById("btn-open-feedback-float").addEventListener("click", openFeedbackDrawer);
  document.getElementById("btn-start-capture-float").addEventListener("click", startCaptureMode);
  document.getElementById("btn-start-capture-drawer").addEventListener("click", startCaptureMode);
  document.getElementById("btn-toggle-pins").addEventListener("click", () => {
    state.showPins = !state.showPins;
    renderScreenPins();
    showToast(
      state.showPins
        ? "화면에 영역 의견 핀을 표시합니다."
        : "화면의 영역 의견 핀을 숨겼습니다."
    );
  });
  document.getElementById("btn-close-feedback").addEventListener("click", closeFeedbackDrawer);
  document.getElementById("btn-refresh-feedback").addEventListener("click", fetchFeedbackList);
  document.getElementById("feedback-drawer").addEventListener("click", (e) => {
    if (e.target.id === "feedback-drawer") closeFeedbackDrawer();
  });

  document.getElementById("fb-filter-current").addEventListener("click", () => {
    state.feedbackFilter = "current";
    renderFeedbackList();
  });
  document.getElementById("fb-filter-all").addEventListener("click", () => {
    state.feedbackFilter = "all";
    renderFeedbackList();
  });

  // Capture overlay pointer events
  const captureOverlay = document.getElementById("capture-overlay");
  document.getElementById("btn-capture-cancel").addEventListener("click", (e) => {
    e.stopPropagation();
    cancelCaptureMode();
  });
  document.getElementById("btn-capture-open-drawer").addEventListener("click", (e) => {
    e.stopPropagation();
    cancelCaptureMode();
    openFeedbackDrawer();
  });

  captureOverlay.addEventListener("pointerdown", (e) => {
    if (!state.captureMode) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (e.target.closest("#capture-hud")) return;
    e.preventDefault();
    try {
      captureOverlay.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture unavailable
    }
    captureOverlay.classList.add("is-dragging");
    dragOrigin = { x: e.clientX, y: e.clientY };
    dragRect = { left: e.clientX, top: e.clientY, width: 0, height: 0 };
    updateSelectionBox(dragRect);
  });

  captureOverlay.addEventListener("pointermove", (e) => {
    if (!state.captureMode || !dragOrigin) return;
    const x1 = Math.max(0, Math.min(window.innerWidth, dragOrigin.x));
    const y1 = Math.max(0, Math.min(window.innerHeight, dragOrigin.y));
    const x2 = Math.max(0, Math.min(window.innerWidth, e.clientX));
    const y2 = Math.max(0, Math.min(window.innerHeight, e.clientY));
    dragRect = {
      left: Math.min(x1, x2),
      top: Math.min(y1, y2),
      width: Math.abs(x2 - x1),
      height: Math.abs(y2 - y1),
    };
    updateSelectionBox(dragRect);
  });

  async function finalizePointerDrag(e) {
    if (!state.captureMode || !dragOrigin) return;
    const finalRect = dragRect;
    dragOrigin = null;
    dragRect = null;
    captureOverlay.classList.remove("is-dragging");
    try {
      captureOverlay.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }

    if (!finalRect || finalRect.width < 16 || finalRect.height < 16) {
      document.getElementById("capture-selection").classList.add("hidden");
      document.getElementById("capture-size-label").textContent = "영역이 너무 작음";
      showToast("드래그해서 조금 더 넓은 영역을 지정해 주세요.");
      return;
    }

    state.captureMode = false;
    document.getElementById("capture-selection").classList.add("hidden");
    try {
      const draft = await captureViewportRegion(
        finalRect.left,
        finalRect.top,
        finalRect.width,
        finalRect.height
      );
      openCaptureComposer(draft);
    } catch (err) {
      cancelCaptureMode();
      showToast(err.message || "영역 캡처 중 오류가 발생했습니다.");
    }
  }

  captureOverlay.addEventListener("pointerup", finalizePointerDrag);
  captureOverlay.addEventListener("pointercancel", () => {
    dragOrigin = null;
    dragRect = null;
    captureOverlay.classList.remove("is-dragging");
    document.getElementById("capture-selection").classList.add("hidden");
  });

  // Capture composer events
  document.getElementById("btn-cc-close").addEventListener("click", closeCaptureComposer);
  document.getElementById("btn-cc-recapture").addEventListener("click", startCaptureMode);
  document.getElementById("btn-cc-zoom").addEventListener("click", openDraftLightbox);
  document.getElementById("cc-content").addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      document.getElementById("capture-comment-form").requestSubmit();
    }
  });
  document.getElementById("cc-remember").addEventListener("change", (e) => {
    if (!e.target.checked) syncRememberedCredentials("", "", false);
  });

  document.getElementById("capture-comment-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!state.captureDraft) return;
    const errEl = document.getElementById("cc-error");
    const submitBtn = document.getElementById("cc-submit-btn");
    errEl.classList.add("hidden");

    const screenKey = document.getElementById("cc-screen").value;
    const nickname = document.getElementById("cc-nickname").value.trim();
    const password = document.getElementById("cc-password").value;
    const remember = document.getElementById("cc-remember").checked;
    const content = document.getElementById("cc-content").value.trim();

    submitBtn.disabled = true;
    submitBtn.textContent = "캡처 업로드 및 등록 중...";

    try {
      const data = await postFeedbackPayload({
        screenKey,
        nickname,
        password,
        content,
        captureDataUrl: state.captureDraft.dataUrl,
        regionMeta: state.captureDraft.regionMeta,
      });
      syncRememberedCredentials(nickname, password, remember);
      if (!remember) {
        document.getElementById("cc-password").value = "";
      }
      document.getElementById("cc-content").value = "";
      closeCaptureComposer();
      if (data.item) {
        state.feedbackItems.unshift(data.item);
        renderFeedbackList();
      } else {
        await fetchFeedbackList();
      }
      showToast("✓ 선택한 영역 캡처와 의견이 등록되었습니다.");
    } catch (err) {
      errEl.textContent = err.message || "의견 등록에 실패했습니다.";
      errEl.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "이 영역에 의견 등록";
    }
  });

  // Capture lightbox events
  document.getElementById("btn-close-lightbox").addEventListener("click", closeCaptureLightbox);
  document.getElementById("capture-lightbox").addEventListener("click", (e) => {
    if (e.target.id === "capture-lightbox") closeCaptureLightbox();
  });
  document.getElementById("lb-remember").addEventListener("change", (e) => {
    if (!e.target.checked) syncRememberedCredentials("", "", false);
  });
  document.getElementById("lb-reply-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!state.lightboxThreadId) return;
    const errEl = document.getElementById("lb-error");
    const submitBtn = document.getElementById("lb-submit-btn");
    errEl.classList.add("hidden");

    const nickname = document.getElementById("lb-nickname").value.trim();
    const password = document.getElementById("lb-password").value;
    const remember = document.getElementById("lb-remember").checked;
    const content = document.getElementById("lb-reply-content").value.trim();

    submitBtn.disabled = true;
    submitBtn.textContent = "등록 중...";
    try {
      const data = await postFeedbackPayload({
        parentId: state.lightboxThreadId,
        nickname,
        password,
        content,
      });
      syncRememberedCredentials(nickname, password, remember);
      document.getElementById("lb-reply-content").value = "";
      if (data.item) {
        state.feedbackItems.unshift(data.item);
        renderFeedbackList();
        refreshLightboxThread();
      } else {
        await fetchFeedbackList();
      }
      showToast("✓ 캡처 영역에 댓글이 등록되었습니다.");
    } catch (err) {
      errEl.textContent = err.message || "댓글 등록에 실패했습니다.";
      errEl.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "댓글 등록";
    }
  });

  // Sync pin overlay positions on scroll/resize
  window.addEventListener("scroll", renderScreenPins, { passive: true });
  window.addEventListener("resize", renderScreenPins);

  document.getElementById("fb-remember").addEventListener("change", (e) => {
    if (!e.target.checked) {
      syncRememberedCredentials("", "", false);
    }
  });

  document.getElementById("feedback-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("fb-error");
    const submitBtn = document.getElementById("fb-submit-btn");
    errEl.classList.add("hidden");

    const screenKey = document.getElementById("fb-screen").value;
    const nickname = document.getElementById("fb-nickname").value.trim();
    const password = document.getElementById("fb-password").value;
    const remember = document.getElementById("fb-remember").checked;
    const content = document.getElementById("fb-content").value.trim();

    submitBtn.disabled = true;
    submitBtn.textContent = "등록 중...";

    try {
      const data = await postFeedbackPayload({
        screenKey,
        nickname,
        password,
        content,
      });
      syncRememberedCredentials(nickname, password, remember);
      if (!remember) {
        document.getElementById("fb-password").value = "";
      }
      document.getElementById("fb-content").value = "";
      if (data.item) {
        state.feedbackItems.unshift(data.item);
        renderFeedbackList();
      } else {
        await fetchFeedbackList();
      }
      showToast("✓ 의견이 성공적으로 등록되었습니다.");
    } catch (err) {
      errEl.textContent = err.message || "네트워크 오류로 의견을 등록하지 못했습니다.";
      errEl.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "의견 등록하기";
    }
  });
});

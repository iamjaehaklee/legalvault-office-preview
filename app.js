const FEEDBACK_API_URL =
  "https://nczbouaiqvsezztqhxpk.supabase.co/functions/v1/preview-feedback";
const DEADLINE_ISO = "2026-12-11T18:00:00+09:00";
const DEADLINE_MS = Date.parse(DEADLINE_ISO);
const REMEMBER_STORAGE_KEY = "lv_preview_remember";
const DEFAULT_FEEDBACK_NICKNAME = "윤진주_부장님";

const LV_ICONS = {
  scale: `<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>`,
  mailOpen: `<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z"/><path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10"/></svg>`,
  search: `<svg class="h-3.5 w-3.5 shrink-0 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  eye: `<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>`,
  alertTriangle: `<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
  messageSquare: `<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  zap: `<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  bellRing: `<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="M4 2C2.8 3.7 2 5.7 2 8"/><path d="M22 8c0-2.3-.8-4.3-2-6"/></svg>`,
  check: `<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
  externalLink: `<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
  copy: `<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
  fileSpreadsheet: `<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 13h2"/><path d="M14 13h2"/><path d="M8 17h2"/><path d="M14 17h2"/></svg>`,
  puzzle: `<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z"/></svg>`,
  chevronTiny: `<svg class="h-3 w-3 shrink-0 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
};

function parseCaseNoParts(rawCaseNo) {
  const compact = String(rawCaseNo || "").trim().replace(/\s+/g, "");
  const m = compact.match(/(\d{2,4})([가-힣]{1,4})(\d{1,7})$/);
  if (!m) return { caseNo: compact, caseYear: "", caseCode: "", caseSerial: "" };
  const year = m[1].length === 2 ? `20${m[1]}` : m[1];
  return {
    caseNo: `${year}${m[2]}${m[3]}`,
    caseYear: year,
    caseCode: m[2],
    caseSerial: m[3],
  };
}

function extractPrimaryCourtName(rawCourt) {
  const first = String(rawCourt || "")
    .split(/[,;/\n]+/)
    .map((s) => s.trim())
    .filter(Boolean)[0];
  return first || "";
}

function isCourtHelperInstalled() {
  return Boolean(document.documentElement?.dataset?.lvCourtHelperVersion);
}

function renderCaseNoTriggerHtml(matterId, rawCaseNo, displayHtml, extraClass = "text-xs") {
  const safeId = escapeHtml(String(matterId || ""));
  const safeNo = escapeHtml(String(rawCaseNo || ""));
  return `<span role="button" tabindex="0" onclick="openCaseNoContextMenu(event, '${safeId}', '${safeNo}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openCaseNoContextMenu(event,'${safeId}','${safeNo}');}" title="클릭하여 전자소송·대법원 나의사건검색 메뉴 열기" class="lv-caseno-trigger ${extraClass}"><span>${displayHtml}</span>${LV_ICONS.chevronTiny}</span>`;
}

function renderAckNewButtonHtml(kind, matterId, itemId, opts = {}) {
  const key = `${kind}:${itemId}`;
  const phase = (typeof state !== "undefined" && state.ackAnimating && state.ackAnimating[key]) || "new";
  const checkedCls = phase === "checked" || phase === "exiting" ? " is-checked" : "";
  const exitingCls = phase === "exiting" ? " is-exiting" : "";
  const aria = kind === "delivery" ? "전자송달 확인" : "기일 확인";
  const tip = kind === "delivery" ? "클릭하여 전자송달 확인" : "클릭하여 기일 확인";
  const content =
    phase === "new"
      ? `${LV_ICONS.bellRing}<span>New</span>${opts.showShortcutA ? '<kbd class="lv-kbd">A</kbd>' : ""}`
      : `${LV_ICONS.check}<span>Checked</span>`;
  return `<button type="button" data-ack-btn="${escapeHtml(key)}"${opts.showShortcutA ? ' data-ack-shortcut-a="1"' : ""}${phase !== "new" ? " disabled" : ""} onclick="triggerAckNewButton(event, '${escapeHtml(kind)}', '${escapeHtml(matterId)}', '${escapeHtml(itemId)}')" aria-label="${aria}" title="${tip}" class="lv-ack-btn${checkedCls}${exitingCls}">${content}</button>`;
}

let _preserveScrollDepth = 0;
function preserveScrollPositions(fn) {
  if (typeof fn !== "function") return;
  if (_preserveScrollDepth > 0) {
    return fn();
  }
  const winScroll = { scrollX: window.scrollX || 0, scrollY: window.scrollY || 0 };
  const keyedScrolls = new Map();
  document.querySelectorAll("[data-scroll-key]").forEach((el) => {
    const k = el.getAttribute("data-scroll-key");
    if (k) {
      keyedScrolls.set(k, { scrollTop: el.scrollTop, scrollLeft: el.scrollLeft });
    }
  });
  const stackScrolls = new Map();
  document.querySelectorAll("[data-stack-id]").forEach((layer) => {
    const sid = layer.getAttribute("data-stack-id");
    if (!sid) return;
    layer.querySelectorAll(".custom-scroll").forEach((el, idx) => {
      stackScrolls.set(`${sid}:${idx}`, { scrollTop: el.scrollTop, scrollLeft: el.scrollLeft });
    });
  });

  const restore = () => {
    try {
      if (window.scrollX !== winScroll.scrollX || window.scrollY !== winScroll.scrollY) {
        window.scrollTo(winScroll.scrollX, winScroll.scrollY);
      }
    } catch {
      // Ignore scroll restoration error
    }
    keyedScrolls.forEach((pos, k) => {
      const el = document.querySelector(`[data-scroll-key="${CSS.escape ? CSS.escape(k) : k}"]`);
      if (el) {
        el.scrollTop = pos.scrollTop;
        el.scrollLeft = pos.scrollLeft;
      }
    });
    document.querySelectorAll("[data-stack-id]").forEach((layer) => {
      const sid = layer.getAttribute("data-stack-id");
      if (!sid) return;
      layer.querySelectorAll(".custom-scroll").forEach((el, idx) => {
        const pos = stackScrolls.get(`${sid}:${idx}`);
        if (pos) {
          el.scrollTop = pos.scrollTop;
          el.scrollLeft = pos.scrollLeft;
        }
      });
    });
  };

  _preserveScrollDepth += 1;
  let result;
  try {
    result = fn();
  } finally {
    _preserveScrollDepth -= 1;
  }
  restore();
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => restore());
  }
  return result;
}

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

function encArg(str) {
  return encodeURIComponent(String(str ?? "")).replace(/'/g, "%27");
}

function highlightMatchHtml(rawText, rawQuery) {
  return sharedHighlightMatchHtml(rawText, rawQuery, escapeHtml);
}

function renderClickableAuditTargetHtml(rawTarget, rawQuery) {
  const txt = String(rawTarget ?? "");
  if (!txt) return "-";
  const visible = getVisibleMatters();
  const matchedMatter = visible.find((m) => m.caseNo && txt.includes(m.caseNo));
  if (matchedMatter) {
    return `<button type="button" onclick="event.stopPropagation(); openDetailModal('matter', '${matchedMatter.id}')" class="text-left text-emerald-300 hover:underline">${highlightMatchHtml(txt, rawQuery)}</button>`;
  }
  const matchedClient = state.clients.find((c) => c.name && txt.includes(c.name));
  if (matchedClient) {
    return `<button type="button" onclick="event.stopPropagation(); openDetailModal('client', '${matchedClient.id}')" class="text-left text-sky-300 hover:underline">${highlightMatchHtml(txt, rawQuery)}</button>`;
  }
  return highlightMatchHtml(txt, rawQuery);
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

function formatSyncChipTime(iso) {
  if (!iso) return "미동기화";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "미동기화";
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const get = (t) => parts.find((p) => p.type === t)?.value || "00";
  return `${get("month")}.${get("day")} ${get("hour")}:${get("minute")}`;
}

function renderCourtSyncItemChipHtml(matterId, syncedAtIso, itemLabel = "") {
  const labelStr = itemLabel || "항목";
  const timeLabel = formatSyncChipTime(syncedAtIso);
  return `<button type="button" onclick="event.stopPropagation(); simulateCourtSync('${matterId}', decodeURIComponent('${encArg(itemLabel || "")}'))" title="${escapeHtml(labelStr)} · 클릭 시 이 항목과 해당 사건의 전자소송 정보를 동기화합니다" class="lv-sync-chip inline-flex shrink-0 items-center gap-1 rounded-md border border-indigo-500/40 bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-indigo-200 transition hover:bg-indigo-500/25"><span aria-hidden="true">↻</span><span>${escapeHtml(timeLabel)}</span></button>`;
}

function parseMultiTags(str) {
  const parts = String(str ?? "")
    .split(/[,;/，；／]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const seen = new Set();
  const out = [];
  for (const p of parts) {
    if (!seen.has(p)) {
      seen.add(p);
      out.push(p);
    }
  }
  return out;
}

function formatMultiTags(str) {
  return parseMultiTags(str).join(", ");
}

function renderMultiTagChipsReadonlyHtml(str, query = "", badgeTone = "slate") {
  const tags = parseMultiTags(str);
  if (tags.length === 0) return '<span class="text-slate-500">-</span>';
  const cls =
    badgeTone === "emerald"
      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
      : badgeTone === "sky"
      ? "border-sky-500/35 bg-sky-500/10 text-sky-200"
      : "border-slate-700 bg-slate-800/80 text-slate-200";
  return tags
    .map(
      (tag) =>
        `<span class="inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] ${cls}">${
          query ? highlightMatchHtml(tag, query) : escapeHtml(tag)
        }</span>`
    )
    .join(" ");
}

function renderMultiTagChipsInnerHtml(tags) {
  return tags
    .map(
      (tag) =>
        `<span data-multi-tag-chip="${escapeHtml(tag)}" class="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/15 px-1.5 py-0.5 text-[11px] text-emerald-200"><span>${escapeHtml(tag)}</span><button type="button" onclick="removeMultiTagChip(this)" aria-label="${escapeHtml(tag)} 삭제" class="text-emerald-300/80 hover:text-white">×</button></span>`
    )
    .join("");
}

function renderMultiTagInputHtml(field, valuesStr, placeholder = "Enter 또는 쉼표(,)로 여러 개 추가", sid = "") {
  const tags = parseMultiTags(valuesStr);
  return `
    <div data-multi-tag-wrap="${escapeHtml(field)}" data-stack-ref="${escapeHtml(sid)}" class="rounded-lg border border-slate-700 bg-slate-950 p-1.5 focus-within:border-emerald-500">
      <input type="hidden" data-field="${escapeHtml(field)}" value="${escapeHtml(tags.join(", "))}" />
      <div data-multi-tag-list class="flex flex-wrap gap-1 ${tags.length > 0 ? "mb-1.5" : ""}">
        ${renderMultiTagChipsInnerHtml(tags)}
      </div>
      <div class="flex items-center gap-1">
        <input
          type="text"
          data-multi-tag-entry="1"
          placeholder="${escapeHtml(placeholder)}"
          onkeydown="handleMultiTagKeydown(event, this)"
          class="h-7 min-w-0 flex-1 bg-transparent px-1.5 text-xs text-white outline-none placeholder:text-slate-500"
        />
        <button type="button" onclick="addMultiTagFromBtn(this)" class="h-7 shrink-0 rounded-md border border-slate-700 bg-slate-900 px-2 text-[11px] font-medium text-emerald-300 hover:border-emerald-500/50 hover:text-white">+ 추가</button>
      </div>
    </div>
  `;
}

function commitMultiTagEntry(wrapEl) {
  if (!wrapEl) return;
  const hiddenEl = wrapEl.querySelector("input[type='hidden'][data-field]");
  const entryEl = wrapEl.querySelector("[data-multi-tag-entry]");
  const listEl = wrapEl.querySelector("[data-multi-tag-list]");
  if (!hiddenEl || !listEl) return;
  const current = parseMultiTags(hiddenEl.value);
  const incoming = entryEl ? parseMultiTags(entryEl.value) : [];
  const merged = parseMultiTags([...current, ...incoming].join(", "));
  hiddenEl.value = merged.join(", ");
  if (entryEl) entryEl.value = "";
  listEl.innerHTML = renderMultiTagChipsInnerHtml(merged);
  listEl.classList.toggle("mb-1.5", merged.length > 0);
}

window.handleMultiTagKeydown = function (e, entryEl) {
  if (isImeComposingEvent(e)) return;
  if (e.key === "Enter" || e.key === ",") {
    e.preventDefault();
    commitMultiTagEntry(entryEl.closest("[data-multi-tag-wrap]"));
  }
};

window.addMultiTagFromBtn = function (btnEl) {
  const wrapEl = btnEl.closest("[data-multi-tag-wrap]");
  commitMultiTagEntry(wrapEl);
  wrapEl?.querySelector("[data-multi-tag-entry]")?.focus();
};

window.removeMultiTagChip = function (btnEl) {
  const wrapEl = btnEl.closest("[data-multi-tag-wrap]");
  const chipEl = btnEl.closest("[data-multi-tag-chip]");
  if (!wrapEl || !chipEl) return;
  const target = chipEl.getAttribute("data-multi-tag-chip");
  const hiddenEl = wrapEl.querySelector("input[type='hidden'][data-field]");
  const listEl = wrapEl.querySelector("[data-multi-tag-list]");
  if (!hiddenEl || !listEl) return;
  const next = parseMultiTags(hiddenEl.value).filter((t) => t !== target);
  hiddenEl.value = next.join(", ");
  listEl.innerHTML = renderMultiTagChipsInnerHtml(next);
  listEl.classList.toggle("mb-1.5", next.length > 0);
};

function flushMultiTagInputs(container) {
  if (!container) return;
  container.querySelectorAll("[data-multi-tag-wrap]").forEach((wrapEl) => {
    commitMultiTagEntry(wrapEl);
  });
}

function getAllUnreadDeliveries() {
  const list = [];
  for (const m of getVisibleMatters()) {
    for (const d of m.deliveries || []) {
      if (d.isUnread) {
        list.push({
          matterId: m.id,
          caseNo: m.caseNo,
          matterTitle: m.title,
          matterLastSyncedAt: m.lastCourtSyncedAt,
          ...d,
        });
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
          lastSyncedAt: h.lastSyncedAt || m.lastCourtSyncedAt,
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
        lastSyncedAt: p.lastSyncedAt || m.lastCourtSyncedAt,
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
        lastSyncedAt: d.lastSyncedAt || m.lastCourtSyncedAt,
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

  return `
    <section id="court-sync-control-widget" class="rounded-xl border border-slate-800 bg-slate-900/75 ${compact ? "px-3 py-2" : "p-3"}">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <span class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/15 text-emerald-300">${LV_ICONS.scale}</span>
          <span class="font-semibold text-white">법원 사건 동기화</span>
          <span class="rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200">대법원 전자소송 연동</span>
          ${
            unreadCount > 0
              ? `<span class="rounded border border-rose-500/40 bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-rose-200">미열람 송달 ${unreadCount}건</span>`
              : ""
          }
          <span class="text-[11px] text-slate-400 tabular-nums">
            최근: <strong id="court-last-sync-rel" class="text-emerald-300">${escapeHtml(formatRelTimePreview(cs.lastSyncAt))}</strong>
            <span class="hidden sm:inline text-slate-500">(${escapeHtml(formatSyncChipTime(cs.lastSyncAt))})</span>
            · 연동 ${syncedCount}/${visible.length}건
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <button type="button" onclick="toggleCourtSyncHistory()" class="h-8 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-[11px] font-medium text-slate-300 hover:text-white">
            이력 (${cs.history.length})
          </button>
          <button type="button" id="btn-court-sync-all" onclick="runCourtSyncAll()" ${cs.isSyncing ? "disabled" : ""} class="inline-flex h-8 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60">
            <span class="${cs.isSyncing ? "animate-spin inline-block" : ""}">↻</span>
            <span>${cs.isSyncing ? "전자소송 동기화 중..." : selCount > 0 ? `선택 ${selCount}건 전자소송 동기화` : "전자소송 동기화"}</span>
            <kbd class="lv-kbd border-indigo-300/60 bg-indigo-800/80 text-white">S</kbd>
          </button>
        </div>
      </div>

      ${
        cs.isSyncing
          ? `<div class="mt-2 space-y-1">
              <div class="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div class="h-full rounded-full bg-indigo-400 transition-all duration-200" style="width:${cs.syncProgress}%"></div>
              </div>
              <p class="text-[11px] text-indigo-300">담당 변호사 사건의 법원 기일·진행·송달 정보를 동기화 중... (${cs.syncProgress}%)</p>
            </div>`
          : ""
      }

      ${
        cs.showHistory
          ? `<div class="mt-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
              <div class="mb-1.5 flex items-center justify-between">
                <span class="text-[11px] font-semibold text-slate-200">최근 법원 API 동기화 이력</span>
                <span class="text-[10px] text-slate-500">자동 + 수동 실행 로그</span>
              </div>
              <div data-scroll-key="court-sync-history" class="custom-scroll max-h-32 space-y-1.5 overflow-y-auto">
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
    <section class="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5">
      <div class="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <h2 class="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-200">
          ${LV_ICONS.mailOpen}
          <span>미열람 전자송달 · 송달간주(7일) 카운트다운 (${deliveries.length}건)</span>
        </h2>
        <span class="text-[11px] text-rose-200/75">등재 후 7일 경과 시 자동 송달간주</span>
      </div>
      <div class="space-y-2">
        ${deliveries
          .map((d) => {
            const cd = formatDeemedCountdownPreview(d.deemedAt);
            return `
              <div class="lv-interactive-item flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/25 bg-slate-950/80 px-3 py-2">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-1.5">
                    ${d.isPeremptory ? '<span class="rounded border border-rose-500/40 bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200">불변기간 주의</span>' : ""}
                    <span class="rounded border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${cd.cls}">${cd.label}</span>
                    <button type="button" onclick="openDetailModal('matter', '${d.matterId}')" class="text-left text-xs font-semibold text-white hover:underline">
                      ${highlightMatchHtml(d.docName, query)}
                    </button>
                    ${renderCourtSyncItemChipHtml(d.matterId, d.lastSyncedAt || d.matterLastSyncedAt || d.sentAt, `송달 ${d.docName}`)}
                  </div>
                  <p class="mt-0.5 text-[11px] tabular-nums text-slate-400">
                    ${highlightMatchHtml(d.caseNo, query)} · ${highlightMatchHtml(d.matterTitle, query)} · 등재 ${formatKst(d.sentAt)}
                  </p>
                </div>
                ${renderAckNewButtonHtml("delivery", d.matterId, d.id)}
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
    <section class="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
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
      <div data-scroll-key="court-activity-feed" class="custom-scroll max-h-60 space-y-2 overflow-y-auto">
        ${
          all.length === 0
            ? '<p class="py-6 text-center text-xs text-slate-500">조건에 맞는 법원 변동 내역이 없습니다.</p>'
            : all
                .slice(0, 12)
                .map(
                  (item) => `
              <div onclick="openDetailModal('matter', '${item.matterId}')" role="button" tabindex="0" class="lv-interactive-item flex w-full cursor-pointer items-start justify-between gap-3 rounded-lg border border-slate-800/90 bg-slate-950/75 px-3 py-2 text-left">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                      item.kind === "service"
                        ? "border-rose-500/40 bg-rose-500/15 text-rose-200"
                        : item.kind === "order"
                        ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                        : "border-sky-500/40 bg-sky-500/15 text-sky-200"
                    }">${escapeHtml(item.badge)}</span>
                    ${renderCaseNoTriggerHtml(item.matterId, item.caseNo, highlightMatchHtml(item.caseNo, query), "text-xs")}
                    <span class="truncate text-xs text-white">${highlightMatchHtml(item.title, query)}</span>
                    ${renderCourtSyncItemChipHtml(item.matterId, item.lastSyncedAt, item.title)}
                  </div>
                  ${
                    item.detail
                      ? `<p class="mt-0.5 truncate text-[11px] text-slate-400">${highlightMatchHtml(item.detail, query)}</p>`
                      : ""
                  }
                </div>
                <span class="shrink-0 tabular-nums text-[10px] text-slate-500">${escapeHtml(String(item.dateStr).slice(0, 10))}</span>
              </div>
            `
                )
                .join("")
        }
      </div>
    </section>
  `;
}

function renderMatterCourtWidgetsHtml(m, courtTabOverride = null) {
  const b = m.courtBasic || {};
  const reps = b.representatives || [];
  const progress = m.progressEvents || [];
  const deliveries = m.deliveries || [];
  const related = m.relatedCases || [];
  const tab = courtTabOverride || state.courtSync.modalCourtTab || "snapshot";

  return `
    <div class="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div class="flex flex-wrap items-center gap-1.5">
          ${[
            { k: "snapshot", l: "법원 기본·소가·대리인" },
            { k: "timeline", l: `진행·제출서류·송달 (${progress.length + deliveries.length})` },
            { k: "related", l: `심급·관련사건 (${related.length})` },
          ]
            .map(
              (t) => `<button type="button" onclick="setModalCourtTab('${t.k}', this)" class="h-8 rounded-lg border px-2.5 text-[11px] font-medium transition ${
                tab === t.k
                  ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-300"
                  : "border-slate-700 bg-slate-900 text-slate-400 hover:text-white"
              }">${t.l}</button>`
            )
            .join("")}
        </div>
        <div class="flex items-center gap-2">
          <span class="text-[11px] text-slate-400 tabular-nums">기본정보:</span>
          ${renderCourtSyncItemChipHtml(m.id, b.lastSyncedAt || m.lastCourtSyncedAt, "법원 기본정보")}
          <button type="button" onclick="simulateCourtSync('${m.id}')" class="h-8 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/25">
            ↻ 전자소송 동기화
          </button>
        </div>
      </div>

      ${
        tab === "snapshot"
          ? `<div class="grid gap-2.5 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div class="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                <p class="text-[10px] text-slate-500">법원·공소청·경찰 등 기관 / 담당부·담당자</p>
                <div class="mt-1 flex flex-wrap gap-1">
                  ${renderMultiTagChipsReadonlyHtml(m.courtName || "", "", "emerald")}
                  ${renderMultiTagChipsReadonlyHtml(m.courtDepartment || "", "", "slate")}
                  ${b.chargeDivision ? `<span class="inline-flex items-center rounded-md border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">${escapeHtml(b.chargeDivision)}</span>` : ""}
                </div>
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
          ? `<div data-scroll-key="matter-court-timeline-${m.id}" class="custom-scroll max-h-52 space-y-2 overflow-y-auto text-xs">
              ${deliveries
                .map(
                  (d) => `
                <div class="lv-interactive-item flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                      d.isUnread ? "border-rose-500/40 bg-rose-500/20 text-rose-200" : "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                    }">${escapeHtml(d.status)}</span>
                    ${d.isPeremptory ? '<span class="rounded bg-rose-500/25 px-1 py-0.5 text-[10px] text-rose-200">불변기간</span>' : ""}
                    <span class="font-medium text-white">${escapeHtml(d.docName)}</span>
                    ${renderCourtSyncItemChipHtml(m.id, d.lastSyncedAt || m.lastCourtSyncedAt, `송달 ${d.docName}`)}
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="tabular-nums text-[11px] text-slate-400">${formatKst(d.sentAt)}</span>
                    ${
                      d.isUnread
                        ? renderAckNewButtonHtml("delivery", m.id, d.id)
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
                <div class="lv-interactive-item flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">${escapeHtml(p.cat)}</span>
                    <span class="text-slate-100">${escapeHtml(p.content)}</span>
                    ${p.actor ? `<span class="text-[11px] text-slate-400">· ${escapeHtml(p.actor)}</span>` : ""}
                    ${renderCourtSyncItemChipHtml(m.id, p.lastSyncedAt || m.lastCourtSyncedAt, p.content)}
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
                    <div class="lv-interactive-item flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/75 px-3 py-2">
                      <span class="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">${escapeHtml(rc.type)}</span>
                      ${
                        rc.linkedId
                          ? `<button type="button" onclick="openDetailModal('matter', '${rc.linkedId}')" class="font-mono font-semibold text-emerald-300 hover:underline">${escapeHtml(rc.caseNo)}</button>`
                          : `<button type="button" onclick="openMatterByRef(decodeURIComponent('${encArg(rc.caseNo)}'), decodeURIComponent('${encArg(rc.court)}'), decodeURIComponent('${encArg(rc.type)}'))" class="font-mono font-semibold text-sky-300 hover:underline">${escapeHtml(rc.caseNo)}</button>`
                      }
                      <span class="text-[11px] text-slate-400">${escapeHtml(rc.court)} · ${escapeHtml(rc.result)}</span>
                      ${renderCourtSyncItemChipHtml(m.id, rc.lastSyncedAt || m.lastCourtSyncedAt, `관련사건 ${rc.caseNo}`)}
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

function formatHearingTitleDate(iso) {
  if (!iso) return "";
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "";
  const d = new Date(ms);
  const kstDate = d.toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  const nowYear = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }).slice(0, 4);
  const [yr, mo, dy] = kstDate.split("-");
  const weekday = d
    .toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", weekday: "short" })
    .replace(/[()]/g, "")
    .trim();
  const kstTime = d.toLocaleTimeString("ko-KR", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const datePart = yr === nowYear ? `${mo}.${dy}` : `${yr.slice(2)}.${mo}.${dy}`;
  return `${datePart}(${weekday}) ${kstTime}`;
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
  { key: "court", label: "기관 · 담당부/담당자 (E/F)", title: "법원·공소청·경찰 등 기관 / 담당부·재판장·주심판사·주임검사·담당수사관 등" },
  { key: "hearing", label: "기일 · 잔여일 (I/J/K)" },
  { key: "courtSync", label: "최근 동기화" },
  { key: "category", label: "소분류 · 전자 (N/O)" },
  { key: "lawyers", label: "수임 / 수행 (P/Q)" },
  { key: "managementNo", label: "관리번호 (자동)" },
  { key: "retainedOn", label: "수임일 (V)" },
  { key: "assistantStaff", label: "보조 (R)" },
  { key: "assignedDepartment", label: "담당부서 (S)" },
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

const COL_WIDTH_STORAGE_KEYS = {
  matters: "lv_preview_col_widths_matters_v1",
  clients: "lv_preview_col_widths_clients_v1",
};

const DASH_SPLIT_STORAGE_KEY = "lv_preview_dash_split_v1";

function clampDashSplitPct(pct) {
  const n = Number(pct);
  if (!Number.isFinite(n)) return 50;
  return Math.max(28, Math.min(72, Math.round(n * 10) / 10));
}

function loadDashSplitPct() {
  try {
    const raw = localStorage.getItem(DASH_SPLIT_STORAGE_KEY);
    if (!raw) return 50;
    return clampDashSplitPct(parseFloat(raw));
  } catch {
    return 50;
  }
}

function saveDashSplitPct(pct) {
  try {
    localStorage.setItem(DASH_SPLIT_STORAGE_KEY, String(clampDashSplitPct(pct)));
  } catch {
    // Ignore storage errors
  }
}

window.startDashSplitResize = function (e) {
  if (e.button !== 0) return;
  e.preventDefault();
  e.stopPropagation();

  const splitter = e.currentTarget;
  const container = document.getElementById("dash-split-container");
  if (!splitter || !container) return;

  const rect = container.getBoundingClientRect();
  if (!rect.width) return;

  let latestPct = clampDashSplitPct(state.dashboardSplitPct ?? 50);
  splitter.classList.add("is-dragging");
  document.body.classList.add("lv-col-resizing");

  const onMove = (ev) => {
    const pct = clampDashSplitPct(((ev.clientX - rect.left) / rect.width) * 100);
    latestPct = pct;
    container.style.setProperty("--dash-left-pct", `${pct}%`);
  };

  const onUp = () => {
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup", onUp);
    splitter.classList.remove("is-dragging");
    document.body.classList.remove("lv-col-resizing");
    state.dashboardSplitPct = latestPct;
    saveDashSplitPct(latestPct);
  };

  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
};

window.resetDashSplitWidth = function (e) {
  e.preventDefault();
  e.stopPropagation();
  state.dashboardSplitPct = 50;
  saveDashSplitPct(50);
  const container = document.getElementById("dash-split-container");
  if (container) {
    container.style.setProperty("--dash-left-pct", "50%");
  }
  showToast("✓ 최근 화면 좌우 너비를 50:50으로 복원했습니다.");
};

const DEFAULT_COL_WIDTHS = {
  matters: {
    caseNo: 240,
    client: 155,
    opponent: 150,
    court: 360, // 기관·담당부/담당자 기본 폭 20% 확장
    hearing: 237,
    courtSync: 149,
    category: 145,
    lawyers: 140,
    managementNo: 125,
    retainedOn: 110,
    assistantStaff: 110,
    assignedDepartment: 115,
    relatedCaseNo: 140,
    resultNote: 180,
    registeredAt: 150,
    spare1: 150,
  },
  clients: {
    type: 88,
    name: 165,
    assignedLawyer: 135,
    linkedMatters: 220,
    phone: 140,
    email: 185,
    address: 230,
    idNumber: 150,
    companyOrTitle: 155,
    memo: 200,
  },
};

const COL_WIDTH_MIN = 72;
const COL_WIDTH_MAX = 720;
let activeColResize = null;

function clampColWidth(w) {
  const n = Math.round(Number(w) || 140);
  return Math.max(COL_WIDTH_MIN, Math.min(COL_WIDTH_MAX, n));
}

function loadColWidths(tableKind) {
  const key = COL_WIDTH_STORAGE_KEYS[tableKind];
  if (!key) return {};
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const defaults = DEFAULT_COL_WIDTHS[tableKind] || {};
    const clean = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (k in defaults && typeof v === "number" && Number.isFinite(v)) {
        clean[k] = clampColWidth(v);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function saveColWidths(tableKind, widthMap) {
  const key = COL_WIDTH_STORAGE_KEYS[tableKind];
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify(widthMap));
  } catch {
    // Ignore storage errors
  }
}

function getColWidth(tableKind, colKey) {
  const custom = state.colWidths?.[tableKind]?.[colKey];
  if (typeof custom === "number" && Number.isFinite(custom)) {
    return clampColWidth(custom);
  }
  return DEFAULT_COL_WIDTHS[tableKind]?.[colKey] || 140;
}

function isCustomColWidths(tableKind) {
  const custom = state.colWidths?.[tableKind];
  if (!custom) return false;
  return Object.keys(custom).length > 0;
}

window.resetColWidths = function (tableKind) {
  if (!state.colWidths[tableKind]) return;
  state.colWidths[tableKind] = {};
  saveColWidths(tableKind, {});
  showToast("✓ 열 폭을 기본값으로 초기화했습니다.");
  renderApp();
};

window.resetSingleColWidth = function (e, tableKind, colKey) {
  e.preventDefault();
  e.stopPropagation();
  if (state.colWidths[tableKind] && colKey in state.colWidths[tableKind]) {
    delete state.colWidths[tableKind][colKey];
    saveColWidths(tableKind, state.colWidths[tableKind]);
  }
  showToast("✓ 해당 열 폭을 기본값으로 복원했습니다.");
  if (tableKind === "matters") patchMattersWorkspace();
  else if (tableKind === "clients") patchClientsWorkspace();
  else renderApp();
};

window.startColResize = function (e, tableKind, colKey) {
  if (e.button !== 0) return;
  e.preventDefault();
  e.stopPropagation();

  const handle = e.currentTarget;
  const th = handle.closest("th");
  const table = th?.closest("table");
  const colEl = table?.querySelector(`colgroup col[data-col-key="${colKey}"]`);
  if (!th || !table || !colEl) return;

  const startX = e.clientX;
  const startWidth = Math.round(th.getBoundingClientRect().width) || getColWidth(tableKind, colKey);
  const startTableWidth = Math.round(table.getBoundingClientRect().width);
  let lastWidth = startWidth;

  th.setAttribute("draggable", "false");
  handle.classList.add("is-resizing");
  document.body.classList.add("lv-col-resizing");

  const onMove = (ev) => {
    const dx = ev.clientX - startX;
    const nextW = clampColWidth(startWidth + dx);
    lastWidth = nextW;
    colEl.style.width = `${nextW}px`;
    table.style.width = `${Math.max(startTableWidth + (nextW - startWidth), 0)}px`;
  };

  const onUp = () => {
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup", onUp);
    document.body.classList.remove("lv-col-resizing");
    handle.classList.remove("is-resizing");
    th.setAttribute("draggable", "true");
    activeColResize = null;

    if (!state.colWidths[tableKind]) state.colWidths[tableKind] = {};
    state.colWidths[tableKind][colKey] = lastWidth;
    saveColWidths(tableKind, state.colWidths[tableKind]);

    const resetBtnId = tableKind === "matters" ? "btn-reset-matter-col-widths" : "btn-reset-client-col-widths";
    const resetBtn = document.getElementById(resetBtnId);
    if (resetBtn) resetBtn.classList.remove("hidden");
  };

  activeColResize = { tableKind, colKey };
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
};

function renderEditModeSwitchHtml(isOn, onclickExpr, ariaLabel) {
  return `
    <button
      type="button"
      role="switch"
      aria-checked="${isOn ? "true" : "false"}"
      aria-label="${escapeHtml(ariaLabel)}"
      onclick="${onclickExpr}"
      title="편집모드 On/Off 전환 (단축키 E)"
      class="lv-edit-switch inline-flex h-8 items-center gap-2 rounded-lg border px-2.5 text-xs font-semibold transition ${
        isOn
          ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-200"
          : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500 hover:text-white"
      }"
    >
      <span>편집모드</span>
      <span class="relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${isOn ? "bg-emerald-600" : "bg-slate-600"}">
        <span class="inline-block h-3 w-3 rounded-full bg-white shadow-sm transition-transform ${isOn ? "translate-x-3.5" : "translate-x-0.5"}"></span>
      </span>
      <kbd class="lv-kbd opacity-85">E</kbd>
    </button>
  `;
}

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
    { keys: ["K"], desc: "통합 검색 팔레트 열기 (⌘K · Ctrl+K 지원)" },
    { keys: ["/"], desc: "현재 화면 검색창 포커스" },
    { keys: ["1", "2", "3"], desc: "사건 · 고객 · 최근 이동" },
    { keys: ["?"], desc: "키보드 단축키 전체 안내 열기/닫기" },
    { keys: ["Esc"], desc: "모달 · 팝오버 닫기 / 검색 포커스 해제" },
  ],
  dashboard: [
    { keys: ["S"], desc: "법원 API 전체 동기화 즉시 실행" },
    { keys: ["N"], desc: "빠른 사건 등록 모달 열기" },
    { keys: ["A"], desc: "가장 위 확인 필요한 기일 확인" },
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
const LIST_PAGE_SIZE = 100;

const state = {
  activeTab: "matters", // Start directly or keep dashboard? Keep dashboard default for first impression
  activePersonaId: "u3", // Default staff perspective (u3: staff, u2: lawyer, u1: owner)
  selectedMatterId: "m1",
  matterQuery: "",
  matterFilter: "all",
  matterSubCat: "all",
  matterLawyer: "all",
  matterSort: "hearing",
  matterPage: 1,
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
  clientPage: 1,
  clientEditMode: false,
  clientInputMode: "split",
  showNewClientRow: false,
  clientColFilters: {},
  clientColSort: null,
  clientConfirmDeleteId: null,
  auditPage: 1,
  revealedClients: {},
  detailModalStack: [], // Array of { stackId, kind, id, extra, confirmDelete, showAddHearing, courtTab, draft, rect, zIndex, hidden }
  activeWindowId: null,
  partyProfiles: {},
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
  dashboardLeftFilter: "all", // all | unread | brief | order | service
  dashboardHearingFilter: "all", // all | unacked
  dashboardHearingView: "list", // list | calendar
  dashboardCalendarWide: true,
  dashboardCalendarYear: 2026,
  dashboardCalendarMonth: 11, // 0-indexed (11 = Dec 2026)
  dashboardCalendarSelectedDate: "2026-12-12",
  dashboardSplitPct: loadDashSplitPct(),
  focusedMatterRowIdx: -1,
  focusedClientRowIdx: -1,
  searchHits: [],
  searchActiveIdx: -1,
  ackAnimating: {},
  excelExport: {
    open: false,
    kind: "matters", // matters | clients
    selectedLawyers: [],
    lawyerMode: "all", // all | handling | retaining
    selectedCols: [],
    colValueFilters: {},
    colTextFilters: {},
    activeFilterCol: "category",
    includeDecryptedPii: false,
  },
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
        provider: "대법원 전자소송 연동",
        summary: "담당 변호사 4인(김정의 · 이소속 · 박민준 · 정수빈) 사건 동기화 완료",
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
  colWidths: {
    matters: loadColWidths("matters"),
    clients: loadColWidths("clients"),
  },
  killSwitchConfirmId: null,
  staffLawyerMap: {
    u3: ["u1", "u2", "u5", "u6"], // 윤진주 부장 -> 4인 변호사(김정의·이소속·박민준·정수빈) 사건 관리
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
      assignedLawyer: "박민준 변호사",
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
      assignedLawyer: "정수빈 변호사",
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
      assignedLawyer: "정수빈 변호사",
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
      externalKey: "LV-2026-0001",
      caseNo: "2026가합12345",
      courtName: "서울중앙지방법원",
      courtDepartment: "민사합의 제15부, 재판장 이판사, 주심판사 최판사",
      title: "홍길동 손해배상(기) 청구",
      subCategory: "민사",
      isElectronic: true,
      status: "active",
      leadLawyerId: "u2",
      clientPosition: "원고",
      retainingLawyer: "김정의",
      handlingLawyer: "이소속",
      assistantStaff: "윤진주",
      assignedDepartment: "송무1팀",
      registeredAt: "2026-11-28",
      registeredByName: "윤진주 부장",
      retainedOn: "2026-11-27",
      managementNo: "LV-2026-0001",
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
      stageHistories: [
        {
          id: "sh-m1-1",
          transitionType: "이송 · 재배당",
          transitionDate: "2026-11-30",
          prevCaseNo: "2026가단90112",
          prevCourtName: "서울중앙지방법원",
          prevCourtDepartment: "민사9단독",
          prevResultNote: "소송가액 확장(1.85억)으로 합의부 이송 결정",
          nextCaseNo: "2026가합12345",
          nextCourtName: "서울중앙지방법원",
          nextCourtDepartment: "민사합의 제15부, 재판장 이판사, 주심판사 최판사",
          memo: "청구취지 확장으로 단독사건에서 합의부로 재배당",
          changedByName: "이소속",
          createdAt: "2026-11-30T11:20:00+09:00",
        },
      ],
    },
    {
      id: "m2",
      externalKey: "LV-2026-0002",
      caseNo: "2026가단50912",
      courtName: "수원지방법원",
      courtDepartment: "민사3단독",
      title: "(주)한빛테크놀로지 용역대금 청구",
      subCategory: "상사",
      isElectronic: true,
      status: "active",
      leadLawyerId: "u5",
      clientPosition: "원고",
      retainingLawyer: "김정의",
      handlingLawyer: "박민준",
      assistantStaff: "윤진주",
      assignedDepartment: "기업송무팀",
      registeredAt: "2026-12-01",
      registeredByName: "박민준 변호사",
      retainedOn: "2026-11-30",
      managementNo: "LV-2026-0002",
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
      externalKey: "LV-2026-0003",
      caseNo: "2026고단8821",
      courtName: "서울동부지방법원, 서울동부지방검찰청",
      courtDepartment: "형사6단독, 주임검사 한검사",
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
      managementNo: "LV-2026-0003",
      relatedCaseNo: "2026초기411",
      resultNote: "증인 2명 신문 예정",
      spare1: "불구속 공판",
      spare2: "",
      parties: [
        { name: "김민수", role: "의뢰인", position: "피고인" },
        { name: "서울동부지방검찰청", role: "상대방", position: "검사" },
      ],
      stageHistories: [
        {
          id: "sh-m3-2",
          transitionType: "기소 (공소청→법원)",
          transitionDate: "2026-11-15",
          prevCaseNo: "2026형제41022",
          prevCourtName: "서울동부지방검찰청(공소청)",
          prevCourtDepartment: "형사2부, 주임검사 한검사",
          prevResultNote: "특경법(사기) 불구속 구공판",
          nextCaseNo: "2026고단8821",
          nextCourtName: "서울동부지방법원, 서울동부지방검찰청",
          nextCourtDepartment: "형사6단독, 주임검사 한검사",
          memo: "공소제기 후 법원 정식 공판단계 진입",
          changedByName: "김정의",
          createdAt: "2026-11-15T15:00:00+09:00",
        },
        {
          id: "sh-m3-1",
          transitionType: "송치 (경찰→공소청)",
          transitionDate: "2026-10-08",
          prevCaseNo: "2026-수사-04189",
          prevCourtName: "서울송파경찰서",
          prevCourtDepartment: "경제범죄수사팀, 김수사관",
          prevResultNote: "기소의견 송치 완료",
          nextCaseNo: "2026형제41022",
          nextCourtName: "서울동부지방검찰청(공소청)",
          nextCourtDepartment: "형사2부, 주임검사 한검사",
          memo: "경찰 수사 종결 후 검찰 송치",
          changedByName: "김정의",
          createdAt: "2026-10-08T10:15:00+09:00",
        },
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
      externalKey: "LV-2026-0004",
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
      managementNo: "LV-2026-0004",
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
      externalKey: "LV-2026-0005",
      caseNo: "2026구합6120",
      courtName: "서울행정법원",
      courtDepartment: "행정부 제4부",
      title: "(주)청명로지스 과징금 부과처분 취소",
      subCategory: "행정",
      isElectronic: true,
      status: "active",
      leadLawyerId: "u6",
      clientPosition: "원고",
      retainingLawyer: "김정의",
      handlingLawyer: "정수빈",
      assistantStaff: "윤진주",
      assignedDepartment: "행정·공법팀",
      registeredAt: "2026-12-04",
      registeredByName: "윤진주 부장",
      retainedOn: "2026-12-03",
      managementNo: "LV-2026-0005",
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
      externalKey: "LV-2026-0006",
      caseNo: "2026형제19204",
      courtName: "서울중앙지방검찰청, 서울송파경찰서",
      courtDepartment: "형사3부, 주임검사 김검사, 담당수사관 박경위",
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
      managementNo: "LV-2026-0006",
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
      id: "u5",
      name: "박민준 변호사",
      email: "lawyer.park@def-law.kr",
      role: "lawyer",
      mfa: "TOTP (aal2)",
      status: "active",
    },
    {
      id: "u6",
      name: "정수빈 변호사",
      email: "lawyer.jung@def-law.kr",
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
      name: "윤진주 부장",
      email: "staff.yoon@def-law.kr",
      role: "staff",
      mfa: "Passkey (aal2)",
      status: "active",
    },
  ],
  auditLogs: [
    { action: "COURT_HEARING_SYNC", target: "2026가합12345", actor: "시스템 워커", time: "오늘 08:30" },
    { action: "STAFF_LAWYER_ASSIGN", target: "윤진주 부장 -> 4인 변호사", actor: "김정의", time: "오늘 09:05" },
    { action: "CLIENT_PII_REVEAL", target: "김민수 (연락처)", actor: "김정의", time: "오늘 09:12" },
    { action: "CONFLICT_CHECK_PASS", target: "2026가단50912", actor: "박민준", time: "어제 17:45" },
  ],
};

// Expand sample matters to 30 realistic Korean cases across Lawtop 25 columns & 7 Court API domains
function buildExpandedSampleMatters() {
  const templates = [
    { caseNo: "2026가단60411", court: "서울중앙지방법원", dept: "민사52단독", div: "민사제52계", title: "한빛엔지니어링 공사대금 청구", sub: "민사", elec: true, status: "active", lead: "u2", pos: "원고", ret: "김정의", han: "이소속", stf: "윤진주", team: "송무1팀", client: "한빛엔지니어링", opp: "주식회사 태성건설", hearingType: "제2회 변론기일", hOffsetDays: 4, hour: "10:00", room: "동관 306호 법정", claim: 92000000, rel: "2026카단1045", note: "기성고 감정 신청서 제출 완료", regDate: "2026-11-24" },
    { caseNo: "2026가합20891", court: "서울동부지방법원", dept: "민사합의 제11부", div: "민사제11계", title: "박지연 임대차보증금 반환 청구", sub: "민사", elec: true, status: "active", lead: "u6", pos: "원고", ret: "김정의", han: "정수빈", stf: "윤진주", team: "송무1팀", client: "박지연", opp: "최임대인", hearingType: "제1회 변론기일", hOffsetDays: 5, hour: "11:00", room: "302호 법정", claim: 340000000, rel: "2026타채4120", note: "내용증명 및 임대차계약서 원본 대조", regDate: "2026-11-22" },
    { caseNo: "2026가합31204", court: "수원지방법원", dept: "민사합의 제14부", div: "민사제14계", title: "넥스트리테일 물품대금 정산 청구", sub: "상사", elec: true, status: "active", lead: "u5", pos: "원고", ret: "박민준", han: "박민준", stf: "윤진주", team: "기업송무팀", client: "주식회사 넥스트리테일", opp: "주식회사 블루유통", hearingType: "변론준비기일", hOffsetDays: 6, hour: "14:00", room: "본관 411호", claim: 215000000, rel: "", note: "거래명세표·세금계산서 을호증 반박", regDate: "2026-11-20" },
    { caseNo: "2026드단40118", court: "서울가정법원", dept: "가사3단독", div: "가사제3계", title: "윤서연 이혼 및 재산분할 청구", sub: "가사", elec: true, status: "active", lead: "u1", pos: "원고", ret: "김정의", han: "김정의", stf: "윤진주", team: "가사팀", client: "윤서연", opp: "강민호", hearingType: "가사조정기일", hOffsetDays: 7, hour: "15:30", room: "조정실 204호", claim: 180000000, rel: "2026즈단1190", note: "금융거래정보 제출명령 회신 도착", regDate: "2026-11-19" },
    { caseNo: "2026구합71102", court: "서울행정법원", dept: "행정5부", div: "행정제5계", title: "디지털헬스케어 과징금 부과처분 취소", sub: "행정", elec: true, status: "active", lead: "u2", pos: "원고", ret: "김정의", han: "이소속", stf: "윤진주", team: "행정·조세팀", client: "주식회사 디지털헬스케어", opp: "공정거래위원회", hearingType: "제2회 변론기일", hOffsetDays: 9, hour: "10:30", room: "대법정 B202호", claim: 450000000, rel: "2026아1182", note: "집행정지 인용 결정 확정", regDate: "2026-11-17" },
    { caseNo: "2026카합30881", court: "인천지방법원", dept: "민사21부", div: "신청제21계", title: "알파상사 전속거래금지 가처분 신청", sub: "상사", elec: true, status: "active", lead: "u6", pos: "신청인", ret: "김정의", han: "정수빈", stf: "윤진주", team: "기업송무팀", client: "주식회사 알파상사", opp: "베타물류 주식회사", hearingType: "심문기일", hOffsetDays: 2, hour: "16:00", room: "신관 308호", claim: 120000000, rel: "2026가합31920", note: "소명자료 추가 제출 준비", regDate: "2026-11-16" },
    { caseNo: "2026가단55091", court: "서울서부지방법원", dept: "민사4단독", div: "민사제4계", title: "정우성 부당이득금 반환 청구", sub: "민사", elec: true, status: "active", lead: "u5", pos: "피고", ret: "이소속", han: "박민준", stf: "윤진주", team: "송무1팀", client: "정우성", opp: "오상준", hearingType: "제3회 변론기일", hOffsetDays: 10, hour: "11:30", room: "305호 법정", claim: 68000000, rel: "", note: "소멸시효 완성 항변서 제출", regDate: "2026-11-15" },
    { caseNo: "2026나2048102", court: "서울고등법원", dept: "민사12부", div: "민사제12계", title: "그린에너지 주주대표소송 항소심", sub: "상사", elec: true, status: "active", lead: "u1", pos: "항소인", ret: "김정의", han: "김정의", stf: "윤진주", team: "기업송무팀", client: "그린에너지 소수주주단", opp: "김전대표 외 2인", hearingType: "항소심 제1회 변론", hOffsetDays: 12, hour: "14:30", room: "서초별관 501호", claim: 890000000, rel: "2025가합58120", note: "항소이유서 보충 서면 작성 중", regDate: "2026-11-14" },
    { caseNo: "2026가소309124", court: "서울남부지방법원", dept: "민사소액2단독", div: "소액제2계", title: "이수진 용역대금 미지급 청구", sub: "민사", elec: true, status: "active", lead: "u2", pos: "원고", ret: "이소속", han: "이소속", stf: "윤진주", team: "송무1팀", client: "이수진", opp: "주식회사 엠케이", hearingType: "이행권고결정 이의", hOffsetDays: 13, hour: "10:15", room: "202호 법정", claim: 24000000, rel: "", note: "이메일 발주 내역 증빙 정리", regDate: "2026-11-12" },
    { caseNo: "2026타경80214", court: "서울북부지방법원", dept: "경매7계", div: "집행제7계", title: "성북구 상가근저당권 실행 경매", sub: "기타", elec: false, status: "active", lead: "u6", pos: "채권자", ret: "김정의", han: "정수빈", stf: "윤진주", team: "송무1팀", client: "우리신협", opp: "주식회사 성북개발", hearingType: "배당기일", hOffsetDays: 15, hour: "14:00", room: "경매법정 101호", claim: 620000000, rel: "", note: "채권계산서 제출 기한 확인", regDate: "2026-11-10" },
    { caseNo: "2026가합41820", court: "부산지방법원", dept: "민사합의 제8부", div: "민사제8계", title: "해운대마린 하자보수 손해배상", sub: "민사", elec: true, status: "active", lead: "u5", pos: "피고", ret: "박민준", han: "박민준", stf: "윤진주", team: "송무1팀", client: "해운대마린건설", opp: "오션뷰 입주자대표회의", hearingType: "현장검증기일", hOffsetDays: 17, hour: "13:30", room: "현장 · 부산 해운대", claim: 540000000, rel: "", note: "감정인 의견서 반박 준비", regDate: "2026-11-08" },
    { caseNo: "2026구단21904", court: "대전지방법원", dept: "행정2단독", div: "행정제2계", title: "강태공 산재요양 불승인 처분 취소", sub: "행정", elec: true, status: "active", lead: "u6", pos: "원고", ret: "정수빈", han: "정수빈", stf: "윤진주", team: "행정·조세팀", client: "강태공", opp: "근로복지공단", hearingType: "제1회 변론기일", hOffsetDays: 19, hour: "11:00", room: "별관 207호", claim: 75000000, rel: "", note: "진료기록감정 촉탁 신청", regDate: "2026-11-06" },
    { caseNo: "2026드합50219", court: "수원가정법원", dept: "가사합의 제1부", div: "가사제1계", title: "송지훈 유류분반환 청구", sub: "가사", elec: true, status: "pending", lead: "u2", pos: "원고", ret: "김정의", han: "이소속", stf: "윤진주", team: "가사팀", client: "송지훈", opp: "송지석 외 1인", hearingType: "", hOffsetDays: 0, hour: "", room: "", claim: 410000000, rel: "2026카단908", note: "과세정보 제출명령 대기 중", regDate: "2026-11-05" },
    { caseNo: "2026가단70331", court: "대구지방법원", dept: "민사9단독", div: "민사제9계", title: "신세계섬유 매매대금 반환 청구", sub: "상사", elec: true, status: "active", lead: "u1", pos: "피고", ret: "김정의", han: "김정의", stf: "윤진주", team: "기업송무팀", client: "신세계섬유 주식회사", opp: "영남원단", hearingType: "제2회 변론기일", hOffsetDays: 21, hour: "15:00", room: "신관 403호", claim: 88000000, rel: "", note: "납품 불량률 검수표 제출 예정", regDate: "2026-11-03" },
    { caseNo: "2026차전41092", court: "서울중앙지방법원", dept: "독촉2과", div: "독촉제2계", title: "클라우드테크 SaaS 이용료 지급명령", sub: "상사", elec: true, status: "active", lead: "u5", pos: "채권자", ret: "박민준", han: "박민준", stf: "윤진주", team: "기업송무팀", client: "주식회사 클라우드테크", opp: "스타트업코", hearingType: "", hOffsetDays: 0, hour: "", room: "", claim: 19500000, rel: "", note: "정본 송달 완료 (이의기간 진행)", regDate: "2026-11-02" },
    { caseNo: "2026비합1044", court: "서울중앙지방법원", dept: "민사50부", div: "신청제50계", title: "바이오젠 임시주총 소집허가", sub: "상사", elec: true, status: "active", lead: "u6", pos: "신청인", ret: "김정의", han: "정수빈", stf: "윤진주", team: "기업송무팀", client: "바이오젠 투자조합", opp: "바이오젠 주식회사", hearingType: "심문기일", hOffsetDays: 3, hour: "14:20", room: "동관 558호", claim: 300000000, rel: "", note: "주주명부 열람가처분 병행", regDate: "2026-11-01" },
    { caseNo: "2026가합18744", court: "서울중앙지방법원", dept: "민사합의 제25부", div: "민사제25계", title: "홍길동 영업비밀 침해금지 반소", sub: "상사", elec: true, status: "active", lead: "u2", pos: "반소원고", ret: "김정의", han: "이소속", stf: "윤진주", team: "기업송무팀", client: "홍길동", opp: "주식회사 알파상사", hearingType: "제1회 변론기일", hOffsetDays: 23, hour: "10:00", room: "서관 560호", claim: 250000000, rel: "2026가합12345", note: "본소와 병합 심리 요청", regDate: "2026-10-30" },
    { caseNo: "2026머20319", court: "서울중앙지방법원", dept: "조정센터 4부", div: "조정제4계", title: "조현아 프랜차이즈 가맹계약 해지 조정", sub: "민사", elec: true, status: "pending", lead: "u5", pos: "신청인", ret: "박민준", han: "박민준", stf: "윤진주", team: "송무1팀", client: "조현아", opp: "주식회사 더카페본사", hearingType: "조정기일", hOffsetDays: 25, hour: "16:30", room: "조정센터 3실", claim: 52000000, rel: "", note: "조정안 초안 의뢰인 검토 중", regDate: "2026-10-28" },
    { caseNo: "2026가단48109", court: "인천지방법원", dept: "민사7단독", div: "민사제7계", title: "서해물류 운송계약 손해배상", sub: "상사", elec: true, status: "active", lead: "u2", pos: "피고", ret: "김정의", han: "이소속", stf: "윤진주", team: "기업송무팀", client: "서해물류 주식회사", opp: "동방무역", hearingType: "증인신문기일", hOffsetDays: 27, hour: "15:00", room: "312호 법정", claim: 112000000, rel: "", note: "운송주선인 증인신문사항 제출", regDate: "2026-10-25" },
    { caseNo: "2026구합62118", court: "서울행정법원", dept: "행정11부", div: "행정제11계", title: "세무법인 청송 법인세 부과 취소", sub: "행정", elec: true, status: "active", lead: "u1", pos: "원고", ret: "김정의", han: "김정의", stf: "윤진주", team: "행정·조세팀", client: "청송산업 주식회사", opp: "강남세무서장", hearingType: "제3회 변론기일", hOffsetDays: 29, hour: "10:40", room: "B204호", claim: 740000000, rel: "", note: "조세심판원 결정례 추가 제출", regDate: "2026-10-22" },
    { caseNo: "2026회합1005", court: "서울회생법원", dept: "회생제12부", div: "회생제12계", title: "세진정밀 간이회생 절차 개시 신청", sub: "기타", elec: true, status: "active", lead: "u2", pos: "채무자", ret: "김정의", han: "이소속", stf: "윤진주", team: "기업송무팀", client: "세진정밀 주식회사", opp: "채권자협의회", hearingType: "대표자 심문", hOffsetDays: 8, hour: "14:00", room: "회생법정 1호", claim: 1200000000, rel: "", note: "회생계획안 초안 작성", regDate: "2026-10-18" },
    { caseNo: "2026가합11092", court: "서울중앙지방법원", dept: "민사합의 제18부", div: "민사제18계", title: "김하늘 저작권 침해 손해배상 (종결)", sub: "민사", elec: true, status: "closed", lead: "u5", pos: "원고", ret: "박민준", han: "박민준", stf: "윤진주", team: "송무1팀", client: "김하늘", opp: "메타디자인 스튜디오", hearingType: "선고기일", hOffsetDays: -5, hour: "10:00", room: "서관 358호", claim: 60000000, rel: "", note: "원고 일부 승소 판결 확정", regDate: "2026-09-14" },
    { caseNo: "2026고단9401", court: "서울중앙지방법원", dept: "형사18단독", div: "형사제18계", title: "박철수 전자금융거래법 위반", sub: "형사", elec: false, status: "active", lead: "u4", pos: "피고인", ret: "최형사", han: "최형사", stf: "한전담", team: "형사팀", client: "박철수", opp: "대한민국(검찰)", hearingType: "제2회 공판기일", hOffsetDays: 11, hour: "14:00", room: "형사법정 524호", claim: 0, rel: "", note: "합의서 및 탄원서 양형자료 제출", regDate: "2026-10-12" },
    { caseNo: "2026가합50990", court: "서울중앙지방법원", dept: "민사합의 제30부", div: "민사제30계", title: "미래자산운용 M&A 계약 해제금 청구", sub: "상사", elec: true, status: "active", lead: "u1", pos: "원고", ret: "김정의", han: "김정의", stf: "윤진주", team: "기업자문팀", client: "미래자산운용", opp: "코리아인베스트먼트", hearingType: "제1회 변론기일", hOffsetDays: 14, hour: "11:00", room: "동관 466호", claim: 2400000000, rel: "2026카합910", note: "대표변호사 직할 M&A 분쟁", regDate: "2026-10-05" },
  ];

  const baseSyncTimes = [
    "2026-12-11T08:30:00+09:00",
    "2026-12-11T08:25:00+09:00",
    "2026-12-11T08:20:00+09:00",
    "2026-12-10T18:45:00+09:00",
    "2026-12-10T17:30:00+09:00",
  ];

  return templates.map((t, idx) => {
    const num = idx + 7; // m7..m30
    const pad4 = String(num).padStart(4, "0");
    const scheduledIso = t.hearingType
      ? new Date(Date.parse("2026-12-11T00:00:00+09:00") + t.hOffsetDays * 86400000)
          .toISOString()
          .slice(0, 10) + `T${t.hour}:00+09:00`
      : null;

    return {
      id: `m${num}`,
      externalKey: `LV-2026-${pad4}`,
      caseNo: t.caseNo,
      courtName: t.court,
      courtDepartment: t.dept,
      title: t.title,
      subCategory: t.sub,
      isElectronic: t.elec,
      status: t.status,
      leadLawyerId: t.lead,
      clientPosition: t.pos,
      retainingLawyer: t.ret,
      handlingLawyer: t.han,
      assistantStaff: t.stf,
      assignedDepartment: t.team,
      registeredAt: t.regDate,
      registeredByName: `${t.stf} · 법률사무소 정의`,
      retainedOn: t.regDate,
      managementNo: `LV-2026-${pad4}`,
      relatedCaseNo: t.rel,
      resultNote: t.note,
      spare1: t.status === "closed" ? "종결 기록 보관" : "",
      spare2: "",
      parties: [
        { name: t.client, role: "의뢰인", position: t.pos },
        { name: t.opp, role: "상대방", position: t.pos === "원고" ? "피고" : "상대" },
      ],
      hearings: scheduledIso
        ? [
            {
              id: `h${num}_1`,
              hearingType: t.hearingType,
              scheduledAt: scheduledIso,
              courtroom: t.room,
              source: "법원 API",
              changeState: idx % 5 === 0 ? "new" : "confirmed",
              note: t.note,
            },
          ]
        : [],
      syncLogs: [
        {
          status: "성공",
          detail: t.hearingType ? `${t.hearingType} 정보 동기화` : "사건 진행 내역 확인",
          time: "오늘 08:30",
        },
      ],
      lastCourtSyncedAt: baseSyncTimes[idx % baseSyncTimes.length],
      courtSyncStatus: "success",
      courtBasic: {
        chargeDivision: t.div,
        receiptDate: t.regDate,
        finalResult: t.status === "closed" ? "판결확정" : "진행중",
        confirmedDate: t.status === "closed" ? "2026-12-06" : "",
        claimAmount: t.claim,
        plaintiffClaimAmount: t.claim,
        defendantClaimAmount: 0,
        stampFee: t.claim > 0 ? Math.round(t.claim * 0.0045) : 0,
        representatives: [
          { side: t.pos, name: `${t.han} 변호사`, firm: "법률사무소 정의" },
        ],
      },
      progressEvents: [
        {
          id: `p${num}_1`,
          date: "2026-12-08",
          cat: idx % 2 === 0 ? "brief" : "order",
          content: t.note || "소송 서면 및 증거자료 제출",
          actor: `${t.han} 변호사`,
          result: "접수",
        },
      ],
      deliveries: t.elec
        ? [
            {
              id: `d${num}_1`,
              docName: idx % 2 === 0 ? "변론기일통지서" : "준비서면 부본",
              sentAt: "2026-12-07T11:15:00+09:00",
              recipient: `${t.pos} 대리인`,
              status: "열람완료",
              isUnread: false,
              isPeremptory: false,
            },
          ]
        : [],
      relatedCases: t.rel
        ? [{ type: "관련사건", court: t.court, caseNo: t.rel, result: "진행중", linkedId: "" }]
        : [],
    };
  });
}

state.matters.push(...buildExpandedSampleMatters());

// Initialize activeTab cleanly to matters (first tab)
state.activeTab = "matters";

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
  const hearingFields = (m.hearings || []).flatMap((h) => [
    h.hearingType,
    h.courtroom,
    h.scheduledAt ? String(h.scheduledAt).slice(0, 10) : "",
  ]);
  const stageFields = (m.stageHistories || []).flatMap((sh) => [
    sh.prevCaseNo,
    sh.prevCourtName,
    sh.prevCourtDepartment,
    sh.transitionType,
    sh.memo,
  ]);
  return [
    m.caseNo,
    m.title,
    m.courtName,
    m.courtDepartment,
    m.clientPosition,
    m.subCategory,
    m.isElectronic ? "전자소송" : "종이소송",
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
    ...hearingFields,
    ...stageFields,
  ].filter(Boolean);
}

function findHiddenMatterMatchHint(m, rawQuery) {
  const q = String(rawQuery || "").trim();
  if (!q) return null;
  const vis = state.visibleCols || CORE_COL_PRESET;

  const clientP = m.parties.find((p) => p.role === "의뢰인");
  const oppText = m.parties.filter((p) => p.role === "상대방").map((p) => p.name).join(" ");
  const nextH = m.hearings[0];
  const visibleMap = {
    caseNo: [m.caseNo, m.title],
    client: [clientP?.name, clientP?.position || m.clientPosition],
    opponent: [oppText],
    court: [m.courtName, m.courtDepartment],
    hearing: nextH ? [nextH.hearingType, String(nextH.scheduledAt || "").slice(0, 10)] : [],
    category: [m.subCategory, m.isElectronic ? "전자소송" : "종이소송"],
    lawyers: [m.retainingLawyer, m.handlingLawyer],
    managementNo: [m.managementNo],
    retainedOn: [m.retainedOn],
    assistantStaff: [m.assistantStaff],
    assignedDepartment: [m.assignedDepartment],
    relatedCaseNo: [m.relatedCaseNo],
    resultNote: [m.resultNote],
    registeredAt: [m.registeredAt, m.registeredByName],
    spare1: [m.spare1, m.spare2],
  };

  for (const [colKey, vals] of Object.entries(visibleMap)) {
    if (vis[colKey] && matchesAnyField(vals, q)) {
      return null;
    }
  }

  const hiddenCandidates = [
    { col: "resultNote", label: "특이[결과]", text: m.resultNote },
    { col: "relatedCaseNo", label: "관련사건", text: m.relatedCaseNo },
    { col: "memo", label: "메모", text: m.memo },
    { col: "spare1", label: "예비1/2", text: [m.spare1, m.spare2].filter(Boolean).join(" / ") },
    { col: "assistantStaff", label: "보조", text: m.assistantStaff },
    { col: "assignedDepartment", label: "담당부서", text: m.assignedDepartment },
    { col: "managementNo", label: "관리번호", text: m.managementNo },
  ];
  for (const item of hiddenCandidates) {
    if (item.col !== "memo" && vis[item.col]) continue;
    if (item.text && matchKoreanQuery(item.text, q)) {
      return { label: item.label, text: item.text };
    }
  }
  const pastStage = (m.stageHistories || []).find((sh) =>
    matchesAnyField([sh.prevCaseNo, sh.prevCourtName, sh.prevCourtDepartment, sh.transitionType, sh.memo], q)
  );
  if (pastStage) {
    const txt = [pastStage.prevCaseNo, pastStage.prevCourtName, pastStage.memo].filter(Boolean).join(" · ");
    return { label: "이전 이력", text: txt };
  }
  const extraH = (m.hearings || []).slice(1).find((h) =>
    matchesAnyField([h.hearingType, h.courtroom, String(h.scheduledAt || "").slice(0, 10)], q)
  );
  if (extraH) {
    return { label: "예정 기일", text: `${extraH.hearingType} (${String(extraH.scheduledAt || "").slice(0, 10)})` };
  }
  return null;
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
      return `${m.isElectronic ? "전자소송" : "종이소송"} ${m.subCategory}`;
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
  const kstOffsetMs = 9 * 60 * 60 * 1000;
  const kstDay = Math.floor((Date.now() + kstOffsetMs) / 86400000) * 86400000 - kstOffsetMs;
  const weekLimit = kstDay + 7 * 24 * 60 * 60 * 1000;
  const activeColFilterKeys = Object.entries(state.matterColFilters)
    .filter(([, vals]) => Array.isArray(vals))
    .map(([k]) => k);

  const list = visible.filter((m) => {
    if (state.matterFilter === "active" && m.status !== "active") return false;
    if (state.matterFilter === "elec" && !m.isElectronic) return false;
    if (state.matterFilter === "paper" && m.isElectronic) return false;
    if (state.matterFilter === "unacked" && !m.hearings.some((h) => h.changeState !== "confirmed")) return false;
    if (state.matterFilter === "this_week") {
      if (!m.hearings.some((h) => {
        const t = Date.parse(h.scheduledAt);
        return Number.isFinite(t) && t >= kstDay && t <= weekLimit;
      })) {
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
      if (state.matterColSort.key === "hearing") {
        const ta = a.hearings[0]?.scheduledAt ? Date.parse(a.hearings[0].scheduledAt) : NaN;
        const tb = b.hearings[0]?.scheduledAt ? Date.parse(b.hearings[0].scheduledAt) : NaN;
        const ea = !Number.isFinite(ta);
        const eb = !Number.isFinite(tb);
        if (ea && eb) return 0;
        if (ea) return 1;
        if (eb) return -1;
        return state.matterColSort.dir === "asc" ? ta - tb : tb - ta;
      }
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
      list.push({
        ...h,
        matterId: m.id,
        caseNo: m.caseNo,
        matterTitle: m.title,
        courtName: m.courtName,
        matterLastSyncedAt: m.lastCourtSyncedAt,
      });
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
      btn.classList.add("bg-slate-800", "text-white", "nav-tab-active");
      btn.classList.remove("text-slate-400");
    } else {
      btn.classList.remove("bg-slate-800", "text-white", "nav-tab-active");
      btn.classList.add("text-slate-400");
    }
  });
  const roleSel = document.getElementById("role-switcher");
  if (roleSel) {
    roleSel.value = state.activePersonaId;
    if (typeof syncCustomDropdownLabel === "function") {
      syncCustomDropdownLabel(roleSel);
    }
  }
}

function getDashboardProgressEvents(query = "") {
  const events = [];
  for (const m of getVisibleMatters()) {
    for (const p of m.progressEvents || []) {
      events.push({
        id: p.id,
        matterId: m.id,
        caseNo: m.caseNo,
        matterTitle: m.title,
        courtName: m.courtName,
        date: p.date || "",
        cat: p.cat || "order",
        content: p.content || "",
        actor: p.actor || "",
        result: p.result || "",
        lastSyncedAt: p.lastSyncedAt || m.lastCourtSyncedAt,
      });
    }
  }
  return events
    .filter((ev) => matchesAnyField([ev.caseNo, ev.matterTitle, ev.content, ev.actor, ev.result], query))
    .sort((a, b) => Date.parse(`${b.date}T00:00:00+09:00`) - Date.parse(`${a.date}T00:00:00+09:00`));
}

window.setDashboardLeftFilter = function (filter) {
  state.dashboardLeftFilter = filter;
  patchDashboardResults();
};

window.setDashboardHearingFilter = function (filter) {
  state.dashboardHearingFilter = filter;
  patchDashboardResults();
};

window.setDashboardHearingView = function (view) {
  state.dashboardHearingView = view === "calendar" ? "calendar" : "list";
  patchDashboardResults();
};

window.setDashboardCalendarWide = function (wide) {
  state.dashboardCalendarWide = Boolean(wide);
  patchDashboardResults();
};

window.shiftDashboardCalendarMonth = function (delta) {
  const d = new Date(Date.UTC(state.dashboardCalendarYear, state.dashboardCalendarMonth + delta, 1));
  state.dashboardCalendarYear = d.getUTCFullYear();
  state.dashboardCalendarMonth = d.getUTCMonth();
  patchDashboardResults();
};

window.jumpDashboardCalendarToday = function () {
  const todayStr = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  const parts = todayStr.split("-").map(Number);
  state.dashboardCalendarYear = parts[0] || 2026;
  state.dashboardCalendarMonth = (parts[1] ? parts[1] - 1 : 11);
  state.dashboardCalendarSelectedDate = todayStr;
  patchDashboardResults();
};

window.selectDashboardCalendarDate = function (dateKey) {
  state.dashboardCalendarSelectedDate = dateKey;
  patchDashboardResults();
};

function renderMonthlyHearingCalendarHtml(hearings, dq, compact = false) {
  const year = state.dashboardCalendarYear || 2026;
  const month0 = typeof state.dashboardCalendarMonth === "number" ? state.dashboardCalendarMonth : 11;
  const todayKey = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  const selectedKey = state.dashboardCalendarSelectedDate || "2026-12-12";

  const firstDow = new Date(Date.UTC(year, month0, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate();
  const totalCells = firstDow + daysInMonth > 35 ? 42 : 35;

  const grouped = {};
  hearings.forEach((h) => {
    const ms = Date.parse(h.scheduledAt);
    if (!Number.isFinite(ms)) return;
    const key = new Date(ms).toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(h);
  });
  Object.keys(grouped).forEach((k) => {
    grouped[k].sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt));
  });

  const prefix = `${year}-${String(month0 + 1).padStart(2, "0")}`;
  const inMonth = hearings.filter((h) => {
    const ms = Date.parse(h.scheduledAt);
    if (!Number.isFinite(ms)) return false;
    return new Date(ms).toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }).startsWith(prefix);
  });
  const monthUnacked = inMonth.filter((h) => h.changeState !== "confirmed").length;

  const cells = [];
  for (let i = 0; i < totalCells; i++) {
    const d = new Date(Date.UTC(year, month0, i - firstDow + 1));
    const dateKey = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
    cells.push({
      dateKey,
      dayNumber: d.getUTCDate(),
      inMonth: d.getUTCMonth() === month0 && d.getUTCFullYear() === year,
      isToday: dateKey === todayKey,
      dow: d.getUTCDay(),
    });
  }

  const selectedItems = grouped[selectedKey] || [];
  const selectedDt = new Date(`${selectedKey}T12:00:00+09:00`);
  const selWd = Number.isFinite(selectedDt.getTime())
    ? selectedDt.toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", weekday: "short" })
    : "";
  const selParts = selectedKey.split("-");
  const selLabel =
    selParts.length === 3
      ? `${Number(selParts[1])}월 ${Number(selParts[2])}일${selWd ? ` (${selWd})` : ""}`
      : selectedKey;

  const maxPerCell = compact ? 2 : 3;

  return `
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2">
        <div class="flex flex-wrap items-center gap-2">
          <div class="inline-flex items-center rounded-lg border border-slate-700 bg-slate-900">
            <button type="button" onclick="shiftDashboardCalendarMonth(-1)" aria-label="이전 달" class="rounded-l-lg px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 hover:text-white">◀</button>
            <span class="min-w-[100px] px-2 text-center text-xs font-bold tabular-nums text-white">${year}년 ${month0 + 1}월</span>
            <button type="button" onclick="shiftDashboardCalendarMonth(1)" aria-label="다음 달" class="rounded-r-lg px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 hover:text-white">▶</button>
          </div>
          <button type="button" onclick="jumpDashboardCalendarToday()" class="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800">오늘</button>
          <span class="text-xs tabular-nums text-slate-400">
            이번 달 기일 <strong class="text-white">${inMonth.length}건</strong>
            ${monthUnacked > 0 ? `<span class="ml-1 font-semibold text-amber-300">(확인 필요 ${monthUnacked}건)</span>` : ""}
          </span>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-400">
          <span class="inline-flex items-center gap-1"><span class="h-2.5 w-2.5 rounded-xs bg-amber-500"></span>신규·변경</span>
          <span class="inline-flex items-center gap-1"><span class="h-2.5 w-2.5 rounded-xs bg-rose-500"></span>D-Day/D-1</span>
          <span class="inline-flex items-center gap-1"><span class="h-2.5 w-2.5 rounded-xs bg-emerald-500"></span>확인완료</span>
        </div>
      </div>

      <div class="lv-cal-grid overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
        <div class="grid grid-cols-7 border-b border-slate-800 bg-slate-900/90 text-center text-[11px] font-semibold">
          ${["일", "월", "화", "수", "목", "금", "토"]
            .map(
              (lbl, idx) =>
                `<div class="py-1.5 ${
                  idx === 0 ? "text-rose-400" : idx === 6 ? "text-sky-400" : "text-slate-300"
                }">${lbl}</div>`
            )
            .join("")}
        </div>
        <div class="grid grid-cols-7">
          ${cells
            .map((cell) => {
              const list = grouped[cell.dateKey] || [];
              const shown = list.slice(0, maxPerCell);
              const extra = list.length - shown.length;
              const isSelected = cell.dateKey === selectedKey;
              return `
                <div
                  role="button"
                  tabindex="0"
                  onclick="selectDashboardCalendarDate('${cell.dateKey}')"
                  class="lv-cal-cell ${!cell.inMonth ? "is-outside" : ""} ${isSelected ? "is-selected ring-2 ring-inset ring-emerald-500" : ""} min-h-[84px] cursor-pointer border-b border-r border-slate-800/90 p-1.5 text-left transition hover:bg-slate-900/70"
                >
                  <div class="mb-1 flex items-center justify-between gap-1">
                    <span class="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[11px] font-semibold tabular-nums ${
                      cell.isToday
                        ? "bg-rose-600 text-white"
                        : cell.inMonth
                        ? cell.dow === 0
                          ? "text-rose-400"
                          : cell.dow === 6
                          ? "text-sky-400"
                          : "text-slate-200"
                        : "text-slate-600"
                    }">${cell.dayNumber}</span>
                    ${list.length > 0 ? `<span class="text-[10px] tabular-nums text-slate-400">${list.length}건</span>` : ""}
                  </div>
                  <div class="space-y-1">
                    ${shown
                      .map((h) => {
                        const hhmm = new Date(h.scheduledAt).toLocaleTimeString("ko-KR", {
                          timeZone: "Asia/Seoul",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false,
                        });
                        const isUnacked = h.changeState !== "confirmed";
                        const hb = formatHearingBadge(h.scheduledAt);
                        const pillCls = isUnacked
                          ? "border-amber-500/60 bg-amber-500/20 text-amber-200 hover:bg-amber-500/35"
                          : hb?.urgent
                          ? "border-rose-500/60 bg-rose-500/20 text-rose-200 hover:bg-rose-500/35"
                          : "border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/30";
                        return `
                          <button
                            type="button"
                            onclick="event.stopPropagation(); selectDashboardCalendarDate('${cell.dateKey}'); openDetailModal('matter', '${h.matterId}')"
                            title="${escapeHtml(`${hhmm} ${h.caseNo} ${h.hearingType}`)}"
                            class="flex w-full items-center gap-1 truncate rounded border px-1.5 py-0.5 text-left text-[10px] font-medium leading-tight transition ${pillCls}"
                          >
                            <span class="shrink-0 font-mono font-bold tabular-nums">${hhmm}</span>
                            <span class="truncate">${highlightMatchHtml(h.caseNo, dq)} ${escapeHtml(h.hearingType)}</span>
                          </button>
                        `;
                      })
                      .join("")}
                    ${extra > 0 ? `<div class="px-1 text-[10px] font-semibold text-emerald-400">+${extra}건 더보기</div>` : ""}
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>

      <div class="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
        <div class="mb-2 flex items-center justify-between gap-2">
          <h3 class="text-xs font-bold text-white">${escapeHtml(selLabel)} 일정 (${selectedItems.length}건)</h3>
          ${selectedItems.some((h) => h.changeState !== "confirmed") ? `<span class="rounded border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200">미확인 기일 포함</span>` : ""}
        </div>
        ${
          selectedItems.length === 0
            ? `<p class="rounded-lg border border-dashed border-slate-800 py-4 text-center text-xs text-slate-500">선택한 날짜(${escapeHtml(selectedKey)})에 등록된 기일이 없습니다.</p>`
            : `<div class="space-y-1.5">
                ${selectedItems
                  .map((h) => {
                    const hhmm = new Date(h.scheduledAt).toLocaleTimeString("ko-KR", {
                      timeZone: "Asia/Seoul",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    });
                    const isUnacked = h.changeState !== "confirmed";
                    return `
                      <div onclick="openDetailModal('matter', '${h.matterId}')" role="button" tabindex="0" class="lv-interactive-item flex cursor-pointer flex-wrap items-center justify-between gap-2 rounded-lg border p-2.5 text-left ${
                        isUnacked ? "border-amber-500/45 border-l-4 border-l-amber-500 bg-amber-500/10" : "border-slate-800 bg-slate-900/70"
                      }">
                        <div class="min-w-0 flex-1">
                          <div class="flex flex-wrap items-center gap-1.5">
                            <span class="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-white">${hhmm}</span>
                            ${isUnacked ? `<span class="rounded border border-amber-500/40 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">${h.changeState === "updated" ? "기일 변경" : "신규 지정"}</span>` : ""}
                            ${renderCaseNoTriggerHtml(h.matterId, h.caseNo, highlightMatchHtml(h.caseNo, dq), "text-xs")}
                            <span class="text-xs font-semibold text-white">${highlightMatchHtml(h.hearingType, dq)}</span>
                            <span class="truncate text-xs text-slate-400">· ${highlightMatchHtml(h.matterTitle, dq)}</span>
                          </div>
                          <p class="mt-0.5 text-[11px] text-slate-400">${highlightMatchHtml(h.courtName, dq)} ${highlightMatchHtml(h.courtroom, dq)}</p>
                        </div>
                        <div class="flex shrink-0 items-center gap-1.5">
                          ${renderCourtSyncItemChipHtml(h.matterId, h.lastSyncedAt || h.matterLastSyncedAt, h.hearingType)}
                          ${isUnacked ? renderAckNewButtonHtml("hearing", h.matterId, h.id) : ""}
                        </div>
                      </div>
                    `;
                  })
                  .join("")}
              </div>`
        }
      </div>
    </div>
  `;
}

function renderDashboardBodyHtml() {
  const dq = state.dashboardQuery.trim();
  const cs = state.courtSync;
  const lf = state.dashboardLeftFilter || "all";
  const hf = state.dashboardHearingFilter || "all";

  const unreadDeliveries = getAllUnreadDeliveries().filter((d) =>
    matchesAnyField([d.caseNo, d.matterTitle, d.docName, d.recipient], dq)
  );
  const allHearings = getAllHearings().filter((h) =>
    matchesAnyField([h.caseNo, h.hearingType, h.courtName, h.courtroom, h.matterTitle], dq)
  );
  const unackedHearings = allHearings.filter((h) => h.changeState !== "confirmed");
  const confirmedHearings = allHearings.filter((h) => h.changeState === "confirmed");
  const rightHearings =
    hf === "unacked" ? unackedHearings : [...unackedHearings, ...confirmedHearings];

  const allProgressEvents = getDashboardProgressEvents(dq);
  const visibleProgress =
    lf === "unread"
      ? []
      : lf === "all"
      ? allProgressEvents
      : allProgressEvents.filter((ev) => ev.cat === lf);
  const showDeliveries = lf === "all" || lf === "unread" || lf === "service";

  const leftTabs = [
    { key: "all", label: "전체" },
    { key: "unread", label: `미열람 송달${unreadDeliveries.length > 0 ? ` ${unreadDeliveries.length}` : ""}` },
    { key: "brief", label: "서면" },
    { key: "order", label: "명령·보정" },
    { key: "service", label: "송달" },
  ];

  const hearingTabs = [
    { key: "all", label: `전체 ${allHearings.length}` },
    { key: "unacked", label: `확인 필요 ${unackedHearings.length}` },
  ];

  const hearingView = state.dashboardHearingView || "list";
  const calWide = state.dashboardCalendarWide !== false;

  if (hearingView === "calendar" && calWide) {
    return `
      <section class="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-xs sm:text-sm font-semibold text-white">월간 기일 달력 (1개월 보기)</h2>
            <div class="flex items-center gap-1">
              ${hearingTabs
                .map(
                  (t) => `<button type="button" data-dash-hearing-tab="${t.key}" onclick="setDashboardHearingFilter('${t.key}')" class="rounded-lg px-2 py-0.5 text-[11px] font-medium tabular-nums transition ${
                    hf === t.key
                      ? t.key === "unacked"
                        ? "bg-amber-600 text-white"
                        : "bg-emerald-600 text-white"
                      : "border border-slate-700/80 bg-slate-950 text-slate-300 hover:bg-slate-800 hover:text-white"
                  }">${escapeHtml(t.label)}</button>`
                )
                .join("")}
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" onclick="setDashboardCalendarWide(false)" class="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800">좌우 분할 보기</button>
            <div class="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
              <button type="button" onclick="setDashboardHearingView('list')" class="rounded-md px-2 py-0.5 font-medium text-slate-400 hover:text-white">목록</button>
              <button type="button" onclick="setDashboardHearingView('calendar')" class="rounded-md bg-emerald-600 px-2 py-0.5 font-semibold text-white">월간 달력</button>
            </div>
          </div>
        </div>
        ${renderMonthlyHearingCalendarHtml(rightHearings, dq, false)}
      </section>
    `;
  }

  return `
      ${
        cs.isSyncing
          ? `<div class="rounded-lg border border-indigo-500/35 bg-indigo-500/10 px-3 py-1.5">
              <div class="flex items-center justify-between text-[11px] text-indigo-200">
                <span>담당 변호사 사건의 전자소송 기일·진행·송달 정보를 동기화 중...</span>
                <span class="font-semibold tabular-nums">${cs.syncProgress}%</span>
              </div>
              <div class="mt-1 h-1 w-full overflow-hidden rounded-full bg-slate-800">
                <div class="h-full rounded-full bg-indigo-400 transition-all duration-200" style="width:${cs.syncProgress}%"></div>
              </div>
            </div>`
          : ""
      }

      <div id="dash-split-container" class="lv-dash-split h-[calc(100vh-195px)] min-h-[420px]" style="--dash-left-pct: ${clampDashSplitPct(state.dashboardSplitPct)}%;">
        <!-- Left resizable pane: Electronic Deliveries & Latest Court Progress (NO hearings — zero duplication) -->
        <section data-dash-panel="left" class="lv-dash-split-left flex h-full min-h-0 min-w-0 flex-col rounded-xl border border-slate-800 bg-slate-900/60">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-3.5 py-2.5">
            <div class="flex items-center gap-2">
              <h2 class="text-xs sm:text-sm font-semibold text-white">전자송달 · 최신 진행내역</h2>
              ${
                unreadDeliveries.length > 0
                  ? `<span class="rounded-full border border-rose-500/40 bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold tabular-nums text-rose-200">미열람 송달 ${unreadDeliveries.length}건</span>`
                  : `<span class="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">송달 확인 완료</span>`
              }
            </div>
            <div class="flex flex-wrap items-center gap-1">
              ${leftTabs
                .map(
                  (t) => `<button type="button" data-dash-left-tab="${t.key}" onclick="setDashboardLeftFilter('${t.key}')" class="rounded-lg px-2 py-0.5 text-[11px] font-medium transition ${
                    lf === t.key
                      ? "bg-emerald-600 text-white"
                      : "border border-slate-700/80 bg-slate-950 text-slate-300 hover:bg-slate-800 hover:text-white"
                  }">${escapeHtml(t.label)}</button>`
                )
                .join("")}
            </div>
          </div>

          <div data-scroll-key="dash-updates" class="custom-scroll flex-1 min-h-0 space-y-2 overflow-y-auto p-3">
            ${
              showDeliveries && unreadDeliveries.length > 0
                ? `<div class="space-y-1.5">
                    <div class="flex items-center justify-between px-1">
                      <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-300">${LV_ICONS.mailOpen}<span>미열람 전자송달 · 송달간주 카운트다운 (${unreadDeliveries.length}건)</span></span>
                      <span class="text-[10px] text-rose-200/75">7일 경과 시 송달간주</span>
                    </div>
                    ${unreadDeliveries
                      .map((d) => {
                        const cd = formatDeemedCountdownPreview(d.deemedAt);
                        return `
                          <div onclick="openDetailModal('matter', '${d.matterId}')" role="button" tabindex="0" class="lv-interactive-item flex cursor-pointer flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2">
                            <div class="min-w-0 flex-1">
                              <div class="flex flex-wrap items-center gap-1.5">
                                <span class="rounded border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${cd.cls}">${cd.label}</span>
                                ${d.isPeremptory ? '<span class="rounded border border-rose-500/40 bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200">불변기간</span>' : ""}
                                ${renderCaseNoTriggerHtml(d.matterId, d.caseNo, highlightMatchHtml(d.caseNo, dq), "text-xs")}
                                <span class="truncate text-xs font-semibold text-white">${highlightMatchHtml(d.docName, dq)}</span>
                                ${renderCourtSyncItemChipHtml(d.matterId, d.lastSyncedAt || d.matterLastSyncedAt || d.sentAt, `송달 ${d.docName}`)}
                              </div>
                              <p class="mt-0.5 truncate text-[11px] tabular-nums text-slate-400">
                                ${highlightMatchHtml(d.matterTitle, dq)} · 등재 ${formatKst(d.sentAt)}
                              </p>
                            </div>
                            ${renderAckNewButtonHtml("delivery", d.matterId, d.id)}
                          </div>
                        `;
                      })
                      .join("")}
                  </div>`
                : ""
            }

            ${
              lf === "unread"
                ? unreadDeliveries.length === 0
                  ? `<p class="rounded-lg border border-dashed border-slate-800 py-8 text-center text-xs text-slate-500">미열람 전자송달이 없습니다.</p>`
                  : ""
                : `<div class="space-y-1.5 ${showDeliveries && unreadDeliveries.length > 0 ? "pt-1" : ""}">
                    <div class="flex items-center justify-between px-1">
                      <span class="text-[11px] font-semibold text-slate-300">최신 법원 진행내역 (${visibleProgress.length}건)</span>
                      <span class="text-[10px] text-slate-500">최신일자순</span>
                    </div>
                    ${
                      visibleProgress.length === 0
                        ? `<p class="rounded-lg border border-dashed border-slate-800 py-6 text-center text-xs text-slate-500">조건에 맞는 최신 진행내역이 없습니다.</p>`
                        : visibleProgress
                            .map((ev) => {
                              const badgeCls =
                                ev.cat === "order"
                                  ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                                  : ev.cat === "service"
                                  ? "border-rose-500/40 bg-rose-500/15 text-rose-200"
                                  : "border-sky-500/40 bg-sky-500/15 text-sky-200";
                              const catLabel =
                                ev.cat === "brief"
                                  ? "서면제출"
                                  : ev.cat === "order"
                                  ? "명령·보정"
                                  : ev.cat === "service"
                                  ? "송달"
                                  : "진행";
                              return `
                                <div onclick="openDetailModal('matter', '${ev.matterId}')" role="button" tabindex="0" class="lv-interactive-item flex cursor-pointer items-start justify-between gap-2.5 rounded-lg border border-slate-800/90 bg-slate-950/75 px-3 py-2 text-left">
                                  <div class="min-w-0 flex-1">
                                    <div class="flex flex-wrap items-center gap-1.5">
                                      <span class="rounded border px-1.5 py-0.5 text-[10px] font-semibold ${badgeCls}">${catLabel}</span>
                                      ${renderCaseNoTriggerHtml(ev.matterId, ev.caseNo, highlightMatchHtml(ev.caseNo, dq), "text-xs")}
                                      <span class="truncate text-xs font-medium text-white">${highlightMatchHtml(ev.content, dq)}</span>
                                      ${renderCourtSyncItemChipHtml(ev.matterId, ev.lastSyncedAt, ev.content)}
                                    </div>
                                    <p class="mt-0.5 truncate text-[11px] text-slate-400">
                                      ${highlightMatchHtml(ev.matterTitle, dq)}${ev.actor ? ` · ${highlightMatchHtml(ev.actor, dq)}` : ""}${ev.result ? ` · ${highlightMatchHtml(ev.result, dq)}` : ""}
                                    </p>
                                  </div>
                                  <span class="shrink-0 tabular-nums text-[10px] text-slate-500">${escapeHtml(ev.date)}</span>
                                </div>
                              `;
                            })
                            .join("")
                    }
                  </div>`
            }
          </div>
        </section>

        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="대시보드 좌우 영역 너비 조정"
          data-dash-splitter="1"
          title="드래그하여 좌우 영역 너비 조정 · 더블클릭 시 50:50 복원"
          onmousedown="startDashSplitResize(event)"
          ondblclick="resetDashSplitWidth(event)"
          class="lv-dash-splitter"
        >
          <span class="lv-dash-splitter-bar"></span>
        </div>

        <!-- Right resizable pane: Single Unified Hearing Schedule (Unacked Pinned First + All Upcoming) -->
        <section data-dash-panel="right" class="lv-dash-split-right flex h-full min-h-0 min-w-0 flex-col rounded-xl border border-slate-800 bg-slate-900/60">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-3.5 py-2.5">
            <div class="flex items-center gap-2">
              <h2 class="text-xs sm:text-sm font-semibold text-white">다가오는 기일</h2>
              <div class="flex items-center gap-1">
                ${hearingTabs
                  .map(
                    (t) => `<button type="button" data-dash-hearing-tab="${t.key}" onclick="setDashboardHearingFilter('${t.key}')" class="rounded-lg px-2 py-0.5 text-[11px] font-medium tabular-nums transition ${
                      hf === t.key
                        ? t.key === "unacked"
                          ? "bg-amber-600 text-white"
                          : "bg-emerald-600 text-white"
                        : "border border-slate-700/80 bg-slate-950 text-slate-300 hover:bg-slate-800 hover:text-white"
                    }">${escapeHtml(t.label)}</button>`
                  )
                  .join("")}
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              ${
                hearingView === "calendar"
                  ? `<button type="button" onclick="setDashboardCalendarWide(true)" class="rounded-lg border border-slate-700 bg-slate-950 px-2 py-0.5 text-[11px] font-medium text-slate-200 hover:bg-slate-800">전체 폭</button>`
                  : ""
              }
              <div class="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
                <button type="button" onclick="setDashboardHearingView('list')" class="rounded-md px-2 py-0.5 font-medium ${hearingView === "list" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"}">목록</button>
                <button type="button" onclick="setDashboardHearingView('calendar')" class="rounded-md px-2 py-0.5 font-medium ${hearingView === "calendar" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"}">월간 달력</button>
              </div>
              <button type="button" onclick="switchTab('matters')" class="text-xs font-medium text-emerald-400 hover:underline">사건 관리 →</button>
            </div>
          </div>

          <div data-scroll-key="dash-hearings" class="custom-scroll flex-1 min-h-0 space-y-2 overflow-y-auto p-3">
            ${
              hearingView === "calendar"
                ? renderMonthlyHearingCalendarHtml(rightHearings, dq, true)
                : rightHearings.length === 0
                ? `<p class="rounded-lg border border-dashed border-slate-800 py-8 text-center text-xs text-slate-500">${hf === "unacked" ? "확인이 필요한 신규·변경 기일이 없습니다." : "검색 조건에 맞는 다가오는 기일이 없습니다."}</p>`
                : rightHearings
                    .map((h) => {
                      const hb = formatHearingBadge(h.scheduledAt);
                      const isUnacked = h.changeState !== "confirmed";
                      const isFirstUnacked =
                        isUnacked && unackedHearings[0] && unackedHearings[0].id === h.id;
                      return `
                        <div onclick="openDetailModal('matter', '${h.matterId}')" role="button" tabindex="0" class="lv-interactive-item flex cursor-pointer flex-col gap-1.5 rounded-lg border p-2.5 text-left ${
                          isUnacked
                            ? "border-amber-500/45 border-l-4 border-l-amber-500 bg-amber-500/10"
                            : "border-slate-800 bg-slate-950/75"
                        }">
                          <div class="flex flex-wrap items-center justify-between gap-1.5">
                            <div class="flex min-w-0 flex-wrap items-center gap-1.5">
                              ${
                                isUnacked
                                  ? `<span class="rounded border border-amber-500/40 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">${h.changeState === "updated" ? "기일 변경" : "신규 지정"}</span>`
                                  : ""
                              }
                              ${
                                hb
                                  ? `<span class="rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                                      hb.urgent ? "bg-rose-500/20 text-rose-300" : "bg-amber-500/20 text-amber-300"
                                    }">${hb.dLabel}</span>`
                                  : ""
                              }
                              <span class="text-xs font-semibold tabular-nums text-white">${escapeHtml(formatHearingTitleDate(h.scheduledAt))}</span>
                              <span class="text-xs font-semibold text-slate-400">·</span>
                              ${renderCaseNoTriggerHtml(h.matterId, h.caseNo, highlightMatchHtml(h.caseNo, dq), "text-xs")}
                              <span class="truncate text-xs font-semibold text-white">${highlightMatchHtml(h.hearingType, dq)}</span>
                            </div>
                            <div class="flex items-center gap-1.5">
                              ${renderCourtSyncItemChipHtml(h.matterId, h.lastSyncedAt || h.matterLastSyncedAt, h.hearingType)}
                            </div>
                          </div>
                          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                            <span class="truncate">${highlightMatchHtml(h.courtName, dq)} ${highlightMatchHtml(h.courtroom, dq)} · ${highlightMatchHtml(h.matterTitle, dq)}${h.note ? ` · ${escapeHtml(h.note)}` : ""}</span>
                            ${
                              isUnacked
                                ? renderAckNewButtonHtml("hearing", h.matterId, h.id, { showShortcutA: isFirstUnacked })
                                : ""
                            }
                          </div>
                        </div>
                      `;
                    })
                    .join("")
            }
          </div>
        </section>
      </div>`;
}

function patchDashboardResults() {
  preserveScrollPositions(() => {
    const wrap = document.getElementById("dashboard-results-container");
    if (wrap) wrap.innerHTML = renderDashboardBodyHtml();

    const visibleMatters = getVisibleMatters();
    const activeCount = visibleMatters.filter((m) => m.status === "active").length;
    const unackedCount = getAllHearings().filter((h) => h.changeState !== "confirmed").length;
    const unreadCount = getAllUnreadDeliveries().length;

    const pActive = document.getElementById("dash-pill-active");
    if (pActive) pActive.textContent = `진행 사건 ${activeCount}건`;
    const pUnacked = document.getElementById("dash-pill-unacked");
    if (pUnacked) pUnacked.textContent = `확인 필요 ${unackedCount}건`;
    const pUnread = document.getElementById("dash-pill-unread");
    if (pUnread) pUnread.textContent = `미열람 송달 ${unreadCount}건`;
    const pSync = document.getElementById("dash-pill-sync");
    if (pSync) pSync.textContent = `최근 동기화 ${formatSyncChipTime(state.courtSync.lastSyncAt)}`;

    document.querySelectorAll("[data-dash-provider]").forEach((btn) => {
      const active = btn.getAttribute("data-dash-provider") === state.courtSync.provider;
      btn.className = `h-7 rounded-md px-2 text-[11px] font-medium transition ${
        active ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
      }`;
    });

    const syncBtn = document.getElementById("btn-court-sync-all");
    if (syncBtn) {
      syncBtn.disabled = Boolean(state.courtSync.isSyncing);
      const labelSpan = syncBtn.querySelector("[data-sync-label]");
      const iconSpan = syncBtn.querySelector("[data-sync-icon]");
      if (labelSpan) labelSpan.textContent = state.courtSync.isSyncing ? "동기화 중..." : "전자소송 동기화";
      if (iconSpan) iconSpan.className = state.courtSync.isSyncing ? "animate-spin inline-block" : "";
    }

    const clearBtn = document.getElementById("dashboard-search-clear");
    const kbd = document.getElementById("dashboard-search-kbd");
    const hasQ = Boolean(state.dashboardQuery);
    if (clearBtn) clearBtn.classList.toggle("hidden", !hasQ);
    if (kbd) kbd.classList.toggle("hidden", hasQ);
  });
}

function renderDashboard() {
  const visibleMatters = getVisibleMatters();
  const activeCount = visibleMatters.filter((m) => m.status === "active").length;
  const unackedCount = getAllHearings().filter((h) => h.changeState !== "confirmed").length;
  const unreadCount = getAllUnreadDeliveries().length;
  const cs = state.courtSync;
  const providers = [
    { id: "mock", label: "Mock" },
    { id: "codef", label: "CODEF" },
    { id: "hyphen", label: "Hyphen" },
  ];

  return `
    <div class="space-y-2.5">
      <!-- Compact 1-row Top Bar -->
      <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/75 px-3 py-2">
        <div class="flex flex-wrap items-center gap-2">
          <h1 class="text-sm sm:text-base font-bold text-white">오늘의 최신 법원 변동 &amp; 기일</h1>
          <div class="flex flex-wrap items-center gap-1 text-[11px] tabular-nums">
            <span id="dash-pill-active" class="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 font-medium text-slate-200">진행 사건 ${activeCount}건</span>
            <span id="dash-pill-unacked" class="rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-300">확인 필요 ${unackedCount}건</span>
            <span id="dash-pill-unread" class="rounded-md border border-rose-500/40 bg-rose-500/15 px-2 py-0.5 font-semibold text-rose-200">미열람 송달 ${unreadCount}건</span>
            <span id="dash-pill-sync" class="rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-300">최근 동기화 ${escapeHtml(formatSyncChipTime(cs.lastSyncAt))}</span>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <div class="flex h-8 w-52 sm:w-64 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 focus-within:border-emerald-500">
            ${LV_ICONS.search}
            <input
              id="dashboard-quick-search"
              type="text"
              value="${escapeHtml(state.dashboardQuery)}"
              oninput="setDashboardQuery(this.value)"
              placeholder="사건번호·기일·초성 검색..."
              class="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
            />
            <button type="button" id="dashboard-search-clear" onclick="setDashboardQuery('', true)" class="${state.dashboardQuery ? "" : "hidden "}rounded px-1 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-white">✕</button>
            <kbd id="dashboard-search-kbd" class="lv-kbd ${state.dashboardQuery ? "hidden" : ""}">/</kbd>
          </div>

          <div class="inline-flex h-8 items-center rounded-lg border border-slate-700 bg-slate-950 p-0.5">
            ${providers
              .map(
                (p) => `<button type="button" data-dash-provider="${p.id}" onclick="setCourtProviderMode('${p.id}')" class="h-7 rounded-md px-2 text-[11px] font-medium transition ${
                  cs.provider === p.id ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
                }">${p.label}</button>`
              )
              .join("")}
          </div>

          <button type="button" id="btn-court-sync-all" onclick="runCourtSyncAll()" ${cs.isSyncing ? "disabled" : ""} class="inline-flex h-8 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60">
            <span data-sync-icon class="${cs.isSyncing ? "animate-spin inline-block" : ""}">↻</span>
            <span data-sync-label>${cs.isSyncing ? "동기화 중..." : "전자소송 동기화"}</span>
          </button>

          <button type="button" onclick="openIntakeModal()" class="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 text-xs font-semibold text-white hover:bg-emerald-500">
            <span>+ 사건등록</span>
            <kbd class="lv-kbd border-emerald-400/50 bg-emerald-700/80 text-white">N</kbd>
          </button>
        </div>
      </div>

      <div id="dashboard-results-container" class="space-y-2.5">
        ${renderDashboardBodyHtml()}
      </div>
    </div>
  `;
}

// ==========================================
// Zero-Latency Lawtop 25-Col Matters Workspace (Excel Mode + Column Filters + Modal)
// ==========================================
function renderFilterThHtml(tableKind, colKey, label, filtersMap, sortState, customTitle = "") {
  const isFiltered = Array.isArray(filtersMap[colKey]);
  const isSorted = sortState && sortState.key === colKey;
  const sortIcon = isSorted ? (sortState.dir === "asc" ? " ▲" : " ▼") : "";
  const isResizable = tableKind === "matters" || tableKind === "clients";
  const tooltip = customTitle
    ? `${customTitle} 열 필터 / 정렬 (드래그 시 순서 변경)`
    : `${label} 열 필터 / 정렬 (드래그 시 순서 변경)`;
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
      <div class="flex min-w-0 items-center gap-0.5 pr-1.5">
        <span class="shrink-0 cursor-grab text-[11px] text-slate-400 group-hover:text-slate-200 active:cursor-grabbing" title="드래그하여 열 순서 변경 (자동 저장)">⋮⋮</span>
        <button
          type="button"
          data-col-filter-btn="${tableKind}:${colKey}"
          onclick="openColFilterPopover(event, '${tableKind}', '${colKey}')"
          class="inline-flex min-w-0 items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium transition ${
            isFiltered || isSorted
              ? "bg-emerald-500/20 text-emerald-300"
              : "text-slate-300 hover:bg-slate-800 hover:text-white"
          }"
          title="${escapeHtml(tooltip)}"
        >
          <span class="truncate">${escapeHtml(label)}${sortIcon}</span>
          <span class="${isFiltered ? "text-emerald-300" : "opacity-45"} shrink-0 text-[10px]">▼</span>
        </button>
      </div>
      ${
        isResizable
          ? `<span
              class="lv-col-resizer"
              data-resize-col="${tableKind}:${colKey}"
              title="드래그하여 열 폭 조정 · 더블클릭 시 기본 폭 복원"
              onmousedown="startColResize(event, '${tableKind}', '${colKey}')"
              ondblclick="resetSingleColWidth(event, '${tableKind}', '${colKey}')"
              onclick="event.stopPropagation()"
            ></span>`
          : ""
      }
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
      return `<td class="px-2.5 py-2"><input id="nm-court" type="text" placeholder="법원·공소청 등 / 담당부·담당자" class="w-full min-w-[150px] rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 text-xs text-white outline-none" /></td>`;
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
          <select id="nm-elec" class="rounded border border-emerald-600/60 bg-slate-950 px-1.5 py-1 text-xs text-white">
            <option value="elec" selected>전자소송</option>
            <option value="paper">종이소송</option>
          </select>
        </div>
      </td>`;
    case "lawyers":
      return `<td class="px-2.5 py-2"><input id="nm-lawyers" type="text" placeholder="수임 / 수행" class="w-full min-w-[110px] rounded border border-emerald-600/60 bg-slate-950 px-2 py-1 text-xs text-white outline-none" /></td>`;
    case "managementNo":
      return `<td class="px-2.5 py-2"><span class="inline-block rounded border border-slate-700/70 bg-slate-800/80 px-2 py-1 font-mono text-[11px] text-slate-400" title="등록 시 시스템이 자동 부여합니다">자동 부여</span></td>`;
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
    case "caseNo": {
      const bellSvg = `<svg class="h-2.5 w-2.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`;
      const hiddenHint = !edit ? findHiddenMatterMatchHint(m, q) : null;
      return `<td class="px-3 py-2">${
        edit
          ? renderExcelPairHtml(m.id, "caseNo", m.caseNo, m.title, "사건번호", "사건명", "사건번호 / 사건명", true)
          : `<div class="w-full min-w-0 truncate">
              ${renderCaseNoTriggerHtml(m.id, m.caseNo, highlightMatchHtml(m.caseNo, q), "text-xs")}
              ${unacked > 0 ? `<span class="lv-attn-badge ml-1 inline-flex items-center gap-0.5 rounded-full px-1 text-[9px] font-bold leading-none tabular-nums align-middle" title="확인 필요한 신규·변경 기일 ${unacked}건">${bellSvg}${unacked}</span>` : ""}
              <p class="truncate text-slate-200">${highlightMatchHtml(m.title, q)}</p>
              ${hiddenHint ? `<p class="mt-0.5 truncate text-[10px] text-slate-400">${escapeHtml(hiddenHint.label)}: ${highlightMatchHtml(hiddenHint.text, q)}</p>` : ""}
            </div>`
      }</td>`;
    }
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
          ? `<button type="button" onclick="event.stopPropagation(); openPartyModal(decodeURIComponent('${encArg(clientP.name)}'), decodeURIComponent('${encArg(clientP.position || m.clientPosition || "")}'), '의뢰인', '${m.id}')" class="inline-flex items-center gap-1 text-left hover:underline"><span class="font-medium text-white hover:text-emerald-300">${highlightMatchHtml(clientP.name, q)}</span><span class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-sky-300">${highlightMatchHtml(clientP.position || m.clientPosition || "", q)}</span></button>`
          : '<span class="text-slate-500">-</span>'
      }</td>`;
    case "opponent":
      return `<td class="px-3 py-2 text-slate-300">${
        edit
          ? renderExcelSingleHtml(m.id, "opponent", oppText, "상대방")
          : oppP.length > 0
          ? oppP
              .map(
                (op) => `<button type="button" onclick="event.stopPropagation(); openPartyModal(decodeURIComponent('${encArg(op.name)}'), decodeURIComponent('${encArg(op.position || "상대방")}'), '상대방', '${m.id}')" class="mr-1.5 inline-block text-left hover:text-emerald-300 hover:underline">${highlightMatchHtml(op.name, q)}</button>`
              )
              .join("")
          : '<span class="text-slate-500">-</span>'
      }</td>`;
    case "court": {
      const instTags = parseMultiTags(m.courtName);
      const deptTags = parseMultiTags(m.courtDepartment);
      return `<td class="px-3 py-2 text-slate-300">${
        edit
          ? renderExcelPairHtml(
              m.id,
              "court",
              m.courtName || "",
              m.courtDepartment || "",
              "법원·공소청·경찰 등 (쉼표 복수)",
              "담당부·재판장·주임검사·수사관 등",
              "기관1, 기관2 / 담당부, 주심판사"
            )
          : instTags.length === 0 && deptTags.length === 0
          ? '<span class="text-slate-500">-</span>'
          : `<div class="flex flex-wrap items-center gap-1 whitespace-normal">
              ${instTags
                .map(
                  (t) =>
                    `<span class="rounded border border-emerald-500/35 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-200">${highlightMatchHtml(t, q)}</span>`
                )
                .join("")}
              ${deptTags
                .map(
                  (t) =>
                    `<span class="rounded border border-slate-700 bg-slate-800/80 px-1.5 py-0.5 text-[10px] text-slate-300">${highlightMatchHtml(t, q)}</span>`
                )
                .join("")}
            </div>`
      }</td>`;
    }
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
      const unreadCnt = (m.deliveries || []).filter((d) => d.isUnread).length;
      return `<td class="px-3 py-2" onclick="event.stopPropagation()">
        <div class="flex items-center gap-1.5">
          ${renderCourtSyncItemChipHtml(m.id, m.lastCourtSyncedAt, `${m.caseNo} 전자소송`)}
          ${unreadCnt > 0 ? `<span class="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200">미열람 ${unreadCnt}</span>` : ""}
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
              <select onchange="commitMatterElec('${m.id}', this.value === 'elec')" class="rounded border border-slate-700 bg-slate-950 px-1.5 py-1 text-xs text-white">
                <option value="elec" ${m.isElectronic ? "selected" : ""}>전자소송</option>
                <option value="paper" ${!m.isElectronic ? "selected" : ""}>종이소송</option>
              </select>
            </div>`
          : `${
              m.isElectronic
                ? `<span class="mr-1 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">${highlightMatchHtml("전자소송", q)}</span>`
                : `<span class="mr-1 rounded border border-slate-700/70 bg-slate-800/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">${highlightMatchHtml("종이소송", q)}</span>`
            }<span class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">${highlightMatchHtml(m.subCategory, q)}</span>`
      }</td>`;
    case "lawyers":
      return `<td class="px-3 py-2 text-slate-300">${
        edit
          ? renderExcelPairHtml(m.id, "lawyers", m.retainingLawyer || "", m.handlingLawyer || "", "수임", "수행", "수임 / 수행")
          : `${highlightMatchHtml(m.retainingLawyer || "-", q)} / ${highlightMatchHtml(m.handlingLawyer || "-", q)}`
      }</td>`;
    case "managementNo":
      return `<td class="px-3 py-2 font-mono tabular-nums text-slate-400"><span title="시스템 자동 부여 (수정 불가)">${highlightMatchHtml(m.managementNo || "-", q)}</span></td>`;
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
    case "relatedCaseNo":
      return `<td class="px-3 py-2 font-mono text-slate-400">${
        edit
          ? renderExcelSingleHtml(m.id, "relatedCaseNo", m.relatedCaseNo || "", "관련사건", "text", true)
          : m.relatedCaseNo
          ? `<button type="button" onclick="event.stopPropagation(); openMatterByRef(decodeURIComponent('${encArg(m.relatedCaseNo)}'))" class="font-mono text-emerald-300 hover:underline">${highlightMatchHtml(m.relatedCaseNo, q)}</button>`
          : "-"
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

function paginateList(items, requestedPage, pageSize = LIST_PAGE_SIZE) {
  const safeSize = Math.max(1, Math.floor(pageSize));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const page = Math.min(totalPages, Math.max(1, Math.floor(Number(requestedPage) || 1)));
  if (totalItems === 0) {
    return { items: [], page: 1, pageSize: safeSize, totalItems: 0, totalPages: 1, startRow: 0, endRow: 0 };
  }
  const startIdx = (page - 1) * safeSize;
  const sliced = items.slice(startIdx, startIdx + safeSize);
  return {
    items: sliced,
    page,
    pageSize: safeSize,
    totalItems,
    totalPages,
    startRow: startIdx + 1,
    endRow: startIdx + sliced.length,
  };
}

function buildPreviewPageWindow(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const set = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  const sorted = [...set].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < sorted.length; i += 1) {
    const p = sorted[i];
    if (i > 0 && p - sorted[i - 1] > 1) out.push("ellipsis");
    out.push(p);
  }
  return out;
}

function renderPaginationBarHtml(kind, meta) {
  const win = buildPreviewPageWindow(meta.page, meta.totalPages);
  const btnCls =
    "inline-flex h-7 min-w-[28px] items-center justify-center rounded-lg border border-slate-700 bg-slate-900 px-2 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40";
  return `
    <div data-pagination-bar="${kind}" class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/75 px-3.5 py-2 text-xs text-slate-300">
      <div class="tabular-nums">
        ${
          meta.totalItems === 0
            ? `<span>총 0건 · 페이지당 ${meta.pageSize}건</span>`
            : `<span>총 <strong class="font-semibold text-white">${meta.totalItems}</strong>건 중 <strong class="font-semibold text-white">${meta.startRow}–${meta.endRow}</strong> 표시 · 페이지당 ${meta.pageSize}건</span>`
        }
      </div>
      <div class="flex flex-wrap items-center gap-1">
        <button type="button" onclick="setListPage('${kind}', 1)" ${meta.page <= 1 ? "disabled" : ""} aria-label="첫 페이지" class="${btnCls}">«</button>
        <button type="button" onclick="setListPage('${kind}', ${Math.max(1, meta.page - 1)})" ${meta.page <= 1 ? "disabled" : ""} aria-label="이전 페이지" class="${btnCls}">‹</button>
        ${win
          .map((p) =>
            p === "ellipsis"
              ? `<span class="px-1 text-[11px] text-slate-500">…</span>`
              : `<button type="button" onclick="setListPage('${kind}', ${p})" class="inline-flex h-7 min-w-[28px] items-center justify-center rounded-lg border px-2 text-xs font-semibold tabular-nums ${
                  p === meta.page
                    ? "border-emerald-500 bg-emerald-600 text-white"
                    : "border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
                }">${p}</button>`
          )
          .join("")}
        <button type="button" onclick="setListPage('${kind}', ${Math.min(meta.totalPages, meta.page + 1)})" ${meta.page >= meta.totalPages ? "disabled" : ""} aria-label="다음 페이지" class="${btnCls}">›</button>
        <button type="button" onclick="setListPage('${kind}', ${meta.totalPages})" ${meta.page >= meta.totalPages ? "disabled" : ""} aria-label="마지막 페이지" class="${btnCls}">»</button>
        <span class="ml-1.5 text-[11px] tabular-nums text-slate-400">${meta.page} / ${meta.totalPages} 페이지</span>
      </div>
    </div>
  `;
}

window.setListPage = function (kind, nextPage) {
  const safePage = Math.max(1, Math.floor(Number(nextPage) || 1));
  if (kind === "matters") {
    state.matterPage = safePage;
    state.focusedMatterRowIdx = -1;
    patchMattersWorkspace();
    const sc = document.querySelector('[data-scroll-key="matters-table"]');
    if (sc) sc.scrollTop = 0;
  } else if (kind === "clients") {
    state.clientPage = safePage;
    state.focusedClientRowIdx = -1;
    patchClientsWorkspace();
    const sc = document.querySelector('[data-scroll-key="clients-table"]');
    if (sc) sc.scrollTop = 0;
  } else if (kind === "audit") {
    state.auditPage = safePage;
    patchSecurityAuditWorkspace();
    const sc = document.querySelector('[data-scroll-key="security-audit-table"]');
    if (sc) sc.scrollTop = 0;
  }
};

function renderMattersTableHtml(filtered) {
  const c = state.visibleCols;
  const visCols = getOrderedColumns("matters").filter((col) => c[col.key]);
  const pageMeta = paginateList(filtered, state.matterPage, LIST_PAGE_SIZE);
  state.matterPage = pageMeta.page;
  const pageItems = pageMeta.items;

  if (filtered.length === 0 && !(state.matterEditMode && state.showNewMatterRow)) {
    return `
      <div class="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-12 text-center">
        <p class="text-sm font-medium text-slate-300">조건에 맞는 사건이 없습니다.</p>
        <p class="mt-1 text-xs text-slate-500">검색어, 열 필터, 또는 역할 권한(보안 탭)을 확인해 주세요.</p>
      </div>
    `;
  }

  const totalWidth =
    36 +
    visCols.reduce((sum, col) => sum + getColWidth("matters", col.key), 0) +
    (state.matterEditMode ? 128 : 0);

  return `
    <div class="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60">
      <div data-scroll-key="matters-table" class="custom-scroll h-[calc(100vh-290px)] min-h-[360px] overflow-auto">
        <table class="lv-resizable-table whitespace-nowrap text-left text-xs" style="width: ${totalWidth}px; min-width: 100%;">
          <colgroup>
            <col style="width: 36px" />
            ${visCols
              .map(
                (col) =>
                  `<col data-col-key="${col.key}" style="width: ${getColWidth("matters", col.key)}px" />`
              )
              .join("")}
            ${state.matterEditMode ? '<col style="width: 128px" />' : ""}
          </colgroup>
          <thead class="sticky top-0 z-10 border-b border-slate-800 bg-slate-900 text-slate-400">
            <tr>
              <th class="w-8 px-2.5 py-2.5 text-center">
                <input
                  type="checkbox"
                  aria-label="현재 페이지 사건 전체 선택"
                  ${pageItems.length > 0 && pageItems.every((m) => state.courtSync.selectedMatterIds[m.id]) ? "checked" : ""}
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
                    state.matterColSort,
                    col.title || ""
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
            ${pageItems
              .map((m, idx) => {
                const isSelected = state.detailModalStack.some((x) => x.kind === "matter" && x.id === m.id);
                const isKbFocused = !state.matterEditMode && state.focusedMatterRowIdx === idx;
                const edit = state.matterEditMode;
                const confirmingDel = state.matterConfirmDeleteId === m.id;

                return `
                  <tr
                    ${edit ? "" : `data-matter-row="${m.id}"`}
                    ${isKbFocused ? 'data-kb-focused="true"' : ""}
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
                                  ? `<button type="button" onclick="confirmDeleteMatter('${m.id}')" class="rounded-lg bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-rose-500">삭제합니다</button>
                                     <button type="button" onclick="cancelDeleteMatter()" class="rounded-lg border border-slate-700 px-1.5 py-0.5 text-[11px] text-slate-300">취소</button>`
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
      ${renderPaginationBarHtml("matters", pageMeta)}
    </div>
  `;
}

function patchMattersSyncWidget() {
  preserveScrollPositions(() => {
    const slot = document.getElementById("matters-sync-widget-slot");
    if (slot) slot.innerHTML = renderCourtSyncControlWidgetHtml(true);
  });
}

function patchMattersWorkspace() {
  preserveScrollPositions(() => {
    const filtered = getFilteredMatters();
    const visibleCount = getVisibleMatters().length;
    const countBadge = document.getElementById("matters-count-badge");
    if (countBadge) countBadge.textContent = `${filtered.length} / ${visibleCount}건`;

    const tableWrap = document.getElementById("matters-table-container");
    if (!tableWrap) return;
    tableWrap.innerHTML = renderMattersTableHtml(filtered);
    if (typeof enhanceCustomDropdowns === "function") enhanceCustomDropdowns(tableWrap);
  });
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
    { key: "elec", label: "전자소송" },
    { key: "paper", label: "종이소송" },
  ];
  const activeColFilterCount = Object.values(state.matterColFilters).filter(Array.isArray).length;

  return `
    <div class="space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <h1 class="text-base sm:text-lg font-bold text-white">사건 관리</h1>
          <span id="matters-count-badge" class="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-emerald-300"></span>
          <span class="hidden text-xs text-slate-400 sm:inline">
            ${
              persona.role === "staff"
                ? `<strong class="text-emerald-300">${escapeHtml(persona.name)}</strong> · 담당: ${escapeHtml(assignedNames.length ? assignedNames.join(" · ") : "없음")}`
                : persona.role === "owner"
                  ? `<strong class="text-slate-200">${escapeHtml(persona.name)}</strong> · 전체 사건`
                  : `<strong class="text-slate-200">${escapeHtml(persona.name)}</strong> · 본인 사건`
            }
          </span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          ${renderEditModeSwitchHtml(
            state.matterEditMode,
            "setMatterEditMode(!state.matterEditMode)",
            "사건 관리 편집모드 전환"
          )}
          <button type="button" onclick="openIntakeModal()" class="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-500">
            <span>+ 빠른 사건 등록</span>
            <kbd class="lv-kbd border-emerald-400/50 bg-emerald-700/80 text-white">N</kbd>
          </button>
        </div>
      </div>

      <div id="matters-sync-widget-slot">
        ${renderCourtSyncControlWidgetHtml(true)}
      </div>

      <!-- Fixed Search & Filter Toolbar -->
      <div class="space-y-2 rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
        <div class="flex flex-wrap items-center gap-1.5">
          <div class="flex h-8 min-w-[240px] flex-1 items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-2.5 focus-within:border-emerald-500">
            ${LV_ICONS.search}
            <input
              id="matters-quick-search"
              type="text"
              value="${escapeHtml(state.matterQuery)}"
              placeholder="0ms 즉시 검색: 사건번호, 의뢰인·상대방, 초성(ㅎㄱㄷ), 기관/담당부, 수임·수행·보조, 관리번호"
              class="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <select id="matters-subcat-select" class="h-8 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-xs text-slate-200 outline-none">
            <option value="all">소분류 전체</option>
            ${["민사", "상사", "형사", "가사", "행정", "기타"]
              .map((sc) => `<option value="${sc}" ${state.matterSubCat === sc ? "selected" : ""}>${sc}</option>`)
              .join("")}
          </select>

          <select id="matters-lawyer-select" class="h-8 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-xs text-slate-200 outline-none">
            <option value="all">수행변호사 전체</option>
            ${lawyers
              .map((l) => `<option value="${escapeHtml(l)}" ${state.matterLawyer === l ? "selected" : ""}>${escapeHtml(l)}</option>`)
              .join("")}
          </select>

          <select id="matters-sort-select" class="h-8 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-xs text-slate-200 outline-none">
            <option value="hearing" ${state.matterSort === "hearing" ? "selected" : ""}>기일 임박순</option>
            <option value="retained" ${state.matterSort === "retained" ? "selected" : ""}>수임일 최신순</option>
            <option value="caseNo" ${state.matterSort === "caseNo" ? "selected" : ""}>사건번호순</option>
          </select>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-1">
            ${filters
              .map(
                (f) => `
              <button type="button" onclick="setMatterFilter('${f.key}')" class="h-8 rounded-lg px-2.5 text-xs font-medium ${
                state.matterFilter === f.key
                  ? "bg-emerald-600 text-white"
                  : "border border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
              }">${f.label}</button>
            `
              )
              .join("")}
            ${
              activeColFilterCount > 0
                ? `<button type="button" onclick="clearAllMatterColFilters()" class="h-8 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 text-[11px] font-medium text-amber-200 hover:bg-amber-500/25">✕ 열 필터 ${activeColFilterCount}개 초기화</button>`
                : ""
            }
          </div>

          <div class="relative flex flex-wrap items-center gap-1.5">
            <div class="inline-flex h-8 flex-wrap items-center gap-0.5 rounded-lg border border-slate-800 bg-slate-950 p-0.5">
              <button type="button" onclick="applyColPreset('core')" class="h-7 rounded-md px-2 text-[11px] font-medium ${
                state.colPresetId === "core" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
              }">핵심 열 보기</button>
              <button type="button" onclick="applyColPreset('all')" class="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium ${
                state.colPresetId === "all" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
              }"><span>전체 열 보기</span><kbd class="lv-kbd opacity-70">V</kbd></button>
              ${state.savedColPresets
                .map(
                  (preset) => `
                <div class="inline-flex h-7 items-center rounded-md text-[11px] font-medium ${
                  state.colPresetId === preset.id
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-800/80 text-slate-300 hover:bg-slate-800"
                }">
                  <button type="button" onclick="applyColPreset('${escapeHtml(preset.id)}')" class="px-2">${escapeHtml(preset.name)}</button>
                  <button type="button" onclick="deleteSavedColPreset('${escapeHtml(preset.id)}')" title="저장된 열 조합 삭제" class="pr-1.5 opacity-75 hover:opacity-100">×</button>
                </div>
              `
                )
                .join("")}
            </div>
            <button type="button" id="btn-toggle-col-picker" onclick="toggleColPicker()" class="h-8 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-xs text-slate-300 hover:text-white">
              열 선택
            </button>
            ${
              isCustomColOrder("matters")
                ? `<button type="button" onclick="resetColOrder('matters')" class="h-8 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-[11px] text-slate-300 hover:text-white" title="드래그로 바꾼 열 순서를 기본값으로 복원">↺ 열 순서 초기화</button>`
                : ""
            }
            <button
              type="button"
              id="btn-reset-matter-col-widths"
              onclick="resetColWidths('matters')"
              title="드래그로 조정한 열 폭을 기본값으로 복원"
              class="${isCustomColWidths("matters") ? "" : "hidden "}h-8 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-[11px] text-slate-300 hover:text-white"
            >
              ↔ 열 폭 초기화
            </button>
            <button
              type="button"
              id="btn-export-matters-xlsx"
              onclick="openExcelExportModal('matters')"
              title="변호사·열 선택·열별 필터 조건으로 엑셀(.xlsx) 내보내기"
              class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-600/15 px-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-600/30"
            >
              ${LV_ICONS.fileSpreadsheet}
              <span>엑셀 추출</span>
            </button>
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
      state.matterPage = 1;
      state.focusedMatterRowIdx = -1;
      patchMattersWorkspace();
    });
  }
  const subSel = document.getElementById("matters-subcat-select");
  if (subSel) {
    subSel.addEventListener("change", (e) => {
      state.matterSubCat = e.target.value;
      state.matterPage = 1;
      state.focusedMatterRowIdx = -1;
      patchMattersWorkspace();
    });
  }
  const lawSel = document.getElementById("matters-lawyer-select");
  if (lawSel) {
    lawSel.addEventListener("change", (e) => {
      state.matterLawyer = e.target.value;
      state.matterPage = 1;
      state.focusedMatterRowIdx = -1;
      patchMattersWorkspace();
    });
  }
  const sortSel = document.getElementById("matters-sort-select");
  if (sortSel) {
    sortSel.addEventListener("change", (e) => {
      state.matterColSort = null;
      state.matterSort = e.target.value;
      state.matterPage = 1;
      state.focusedMatterRowIdx = -1;
      patchMattersWorkspace();
    });
  }
  const tableContainer = document.getElementById("matters-table-container");
  if (tableContainer) {
    tableContainer.addEventListener("click", (e) => {
      if (state.matterEditMode) return;
      if (e.target.closest("th")) return;
      if (e.target.closest("button, a, input, select, label")) return;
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
            ${m.isElectronic ? '<span class="rounded bg-sky-500/20 px-2 py-0.5 text-xs font-medium text-sky-300">전자소송</span>' : '<span class="rounded border border-slate-700/70 bg-slate-800/80 px-2 py-0.5 text-xs text-slate-300">종이소송</span>'}
            <span class="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">${escapeHtml(m.subCategory)}</span>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
            ${renderMultiTagChipsReadonlyHtml(m.courtName || "", "", "emerald")}
            ${renderMultiTagChipsReadonlyHtml(m.courtDepartment || "", "", "slate")}
            <span>· 수행: ${escapeHtml(m.handlingLawyer || "-")}</span>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="simulateCourtSync('${m.id}')" class="h-8 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700">
            ↻ 전자소송 동기화
          </button>
        </div>
      </div>

      <div class="flex flex-wrap gap-2">
        ${m.parties
          .map(
            (p) => `
          <button type="button" onclick="openPartyModal(decodeURIComponent('${encArg(p.name)}'), decodeURIComponent('${encArg(p.position || "")}'), decodeURIComponent('${encArg(p.role || "")}'), '${m.id}')" class="lv-interactive-item rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs transition hover:border-emerald-500/60 hover:bg-slate-800/80">
            <span class="text-slate-400">${escapeHtml(p.position || p.role)}: </span>
            <span class="font-medium text-white">${escapeHtml(p.name)}</span>
          </button>
        `
          )
          .join("")}
      </div>

      <dl class="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-5 text-xs sm:grid-cols-2 lg:grid-cols-4">
        <div><dt class="text-slate-500">관리번호 (자동 부여)</dt><dd class="mt-0.5 font-mono text-slate-200">${escapeHtml(m.managementNo || "-")}</dd></div>
        <div><dt class="text-slate-500">법원·공소청·경찰 등 기관</dt><dd class="mt-1 flex flex-wrap gap-1">${renderMultiTagChipsReadonlyHtml(m.courtName || "", "", "emerald")}</dd></div>
        <div><dt class="text-slate-500">담당부·재판장·주심판사·주임검사·담당수사관 등</dt><dd class="mt-1 flex flex-wrap gap-1">${renderMultiTagChipsReadonlyHtml(m.courtDepartment || "", "", "slate")}</dd></div>
        <div><dt class="text-slate-500">수임 / 수행 / 보조</dt><dd class="mt-0.5 text-slate-200">${escapeHtml(m.retainingLawyer || "-")} / ${escapeHtml(m.handlingLawyer || "-")} / ${escapeHtml(m.assistantStaff || "-")}</dd></div>
        <div><dt class="text-slate-500">담당부서 / 수임일</dt><dd class="mt-0.5 tabular-nums text-slate-200">${escapeHtml(m.assignedDepartment || "-")} / ${escapeHtml(m.retainedOn || "-")}</dd></div>
        <div><dt class="text-slate-500">등록일 / 등록인</dt><dd class="mt-0.5 tabular-nums text-slate-200">${escapeHtml(m.registeredAt || "-")} / ${escapeHtml(m.registeredByName || "-")}</dd></div>
        <div><dt class="text-slate-500">관련사건</dt><dd class="mt-0.5 font-mono text-slate-200">${escapeHtml(m.relatedCaseNo || "-")}</dd></div>
        <div><dt class="text-slate-500">특이[결과]</dt><dd class="mt-0.5 text-slate-200">${escapeHtml(m.resultNote || "-")}</dd></div>
        <div class="sm:col-span-2 lg:col-span-4"><dt class="text-slate-500">Spare1 / Spare2</dt><dd class="mt-0.5 text-slate-200">${escapeHtml(m.spare1 || "-")} / ${escapeHtml(m.spare2 || "-")}</dd></div>
      </dl>

      <section class="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 class="mb-4 text-sm font-semibold text-white">기일 히스토리 &amp; 확인</h2>
        <div class="space-y-2.5">
          ${
            m.hearings.length === 0
              ? '<p class="text-xs text-slate-500">등록된 기일이 없습니다.</p>'
              : m.hearings
                  .map(
                    (h) => `
                <div class="lv-interactive-item flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-3">
                  <div>
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-sm font-semibold text-white">${escapeHtml(h.hearingType)}</span>
                      <span class="rounded px-1.5 py-0.5 text-[10px] font-medium ${
                        h.changeState === "confirmed"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-amber-500/20 text-amber-300"
                      }">${h.changeState === "confirmed" ? "확인완료" : h.changeState === "updated" ? "변경됨" : "신규"}</span>
                      ${renderCourtSyncItemChipHtml(m.id, h.lastSyncedAt || m.lastCourtSyncedAt, h.hearingType)}
                    </div>
                    <p class="mt-0.5 text-xs tabular-nums text-slate-400">
                      ${formatKst(h.scheduledAt)} · ${escapeHtml(h.courtroom)} · 출처: ${escapeHtml(h.source)}
                    </p>
                  </div>
                  ${
                    h.changeState !== "confirmed"
                      ? renderAckNewButtonHtml("hearing", m.id, h.id)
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

      ${renderMatterStageHistoryHtml(m)}
    </div>
  `;
}

function renderMatterStageHistoryHtml(m) {
  const list = Array.isArray(m.stageHistories) ? m.stageHistories : [];
  return `
    <section class="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-xs">
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="rounded bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300">사건 변천</span>
          <h3 class="text-xs font-semibold text-white">사건 변경 이력 (송치 · 심급 · 관할 변천 ${list.length}건)</h3>
        </div>
        <span class="text-[11px] text-slate-400">‘사건 단계·관할 변경’으로 수정한 이전 사건번호·관할이 누적 보존됩니다.</span>
      </div>
      ${
        list.length === 0
          ? `<p class="rounded-xl border border-dashed border-slate-800 px-3 py-4 text-center text-slate-500">아직 기록된 단계·관할 변경 이력이 없습니다. 수정 시 ‘사건 단계·관할 변경 (이력 보존)’을 선택하세요.</p>`
          : `<div class="space-y-2">
              ${list
                .map(
                  (h) => `
                <div class="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="rounded border border-indigo-500/40 bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-200">${escapeHtml(h.transitionType || "단계 변경")}</span>
                      <span class="tabular-nums text-[11px] text-slate-400">${escapeHtml(h.transitionDate || String(h.createdAt || "").slice(0, 10))}</span>
                      ${h.changedByName ? `<span class="text-[11px] text-slate-500">· 변경: ${escapeHtml(h.changedByName)}</span>` : ""}
                    </div>
                  </div>
                  <div class="mt-2 grid gap-2 sm:grid-cols-2">
                    <div class="rounded-lg border border-slate-800/90 bg-slate-900/60 px-2.5 py-2">
                      <p class="text-[10px] font-semibold text-slate-400">변경 전 (이전 단계)</p>
                      <p class="mt-0.5 font-mono font-semibold text-slate-200">
                        ${h.prevCaseNo ? renderCaseNoTriggerHtml(m.id, h.prevCaseNo, escapeHtml(h.prevCaseNo), "text-xs") : "사건번호 미지정"}
                      </p>
                      <p class="mt-0.5 text-[11px] text-slate-400">${escapeHtml([h.prevCourtName, h.prevCourtDepartment].filter(Boolean).join(" · ") || "-")}</p>
                      ${h.prevResultNote ? `<p class="mt-0.5 text-[11px] text-amber-300/90">결과: ${escapeHtml(h.prevResultNote)}</p>` : ""}
                    </div>
                    <div class="rounded-lg border border-emerald-500/30 bg-emerald-950/20 px-2.5 py-2">
                      <p class="text-[10px] font-semibold text-emerald-300">변경 후 (새 단계)</p>
                      <p class="mt-0.5 font-mono font-semibold text-emerald-200">
                        ${h.nextCaseNo ? renderCaseNoTriggerHtml(m.id, h.nextCaseNo, escapeHtml(h.nextCaseNo), "text-xs") : "사건번호 미지정"}
                      </p>
                      <p class="mt-0.5 text-[11px] text-slate-300">${escapeHtml([h.nextCourtName, h.nextCourtDepartment].filter(Boolean).join(" · ") || "-")}</p>
                      ${h.memo ? `<p class="mt-0.5 text-[11px] text-slate-400">메모: ${escapeHtml(h.memo)}</p>` : ""}
                    </div>
                  </div>
                </div>
              `
                )
                .join("")}
            </div>`
      }
    </section>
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
                ${renderCaseNoTriggerHtml(lm.id, lm.caseNo, highlightMatchHtml(lm.caseNo, q), "text-[11px]")}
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
      return `<td class="truncate px-3.5 py-2.5 text-slate-300" title="${escapeHtml(c.address || "")}">${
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
      return `<td class="truncate px-3.5 py-2.5 text-slate-300">${
        edit
          ? `<input type="text" value="${escapeHtml(c.companyOrTitle || "")}" placeholder="소속 · 직책" onchange="commitClientField('${c.id}', 'companyOrTitle', this.value)" onkeydown="handleExcelCellKey(event)" class="w-full min-w-[130px] rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white outline-none focus:border-emerald-500" />`
          : highlightMatchHtml(c.companyOrTitle || "-", q)
      }</td>`;
    case "memo":
      return `<td class="truncate px-3.5 py-2.5 text-slate-400" title="${escapeHtml(c.memo || "")}">${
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
  const pageMeta = paginateList(rows, state.clientPage, LIST_PAGE_SIZE);
  state.clientPage = pageMeta.page;
  const pageItems = pageMeta.items;
  const edit = state.clientEditMode;
  const orderedCols = getOrderedColumns("clients");
  const totalWidth =
    orderedCols.reduce((sum, col) => sum + getColWidth("clients", col.key), 0) +
    (edit ? 205 : 118);

  return `
      <div class="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/50">
        <div data-scroll-key="clients-table" class="custom-scroll h-[calc(100vh-290px)] min-h-[360px] overflow-auto">
          <table class="lv-resizable-table whitespace-nowrap text-left text-xs" style="width: ${totalWidth}px; min-width: 100%;">
            <colgroup>
              ${orderedCols
                .map(
                  (col) =>
                    `<col data-col-key="${col.key}" style="width: ${getColWidth("clients", col.key)}px" />`
                )
                .join("")}
              <col style="width: ${edit ? 205 : 118}px" />
            </colgroup>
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
                  : pageItems
                      .map((c, idx) => {
                        const isRevealed = Boolean(state.revealedClients[c.id]);
                        const confirmingDel = state.clientConfirmDeleteId === c.id;
                        const isKbFocused = !edit && state.focusedClientRowIdx === idx;
                        return `
                  <tr
                    ${edit ? "" : `data-client-row="${c.id}" onclick="openDetailModal('client', '${c.id}')"`}
                    ${isKbFocused ? 'data-kb-focused="true"' : ""}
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
                        <button type="button" onclick="toggleRevealPii('${c.id}')" class="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:border-emerald-500 hover:text-emerald-300">
                          ${isRevealed ? "다시 가리기" : `${LV_ICONS.eye}<span>원문 보기</span>`}
                        </button>
                        ${
                          edit
                            ? `<button type="button" onclick="openDetailModal('client', '${c.id}')" class="rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-800">상세</button>
                               ${
                                 confirmingDel
                                   ? `<button type="button" onclick="confirmDeleteClient('${c.id}')" class="rounded-lg bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white">삭제합니다</button>
                                      <button type="button" onclick="cancelDeleteClient()" class="rounded-lg border border-slate-700 px-1.5 py-1 text-[11px] text-slate-300">취소</button>`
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
        ${renderPaginationBarHtml("clients", pageMeta)}
      </div>`;
}

function patchClientsWorkspace() {
  preserveScrollPositions(() => {
    const rows = getFilteredClients();
    const badge = document.getElementById("clients-count-badge");
    if (badge) badge.textContent = `${rows.length} / ${state.clients.length}명`;
    const wrap = document.getElementById("clients-table-container");
    if (wrap) {
      wrap.innerHTML = renderClientsTableHtml();
      if (typeof enhanceCustomDropdowns === "function") enhanceCustomDropdowns(wrap);
    }
  });
}
const patchClientsTable = patchClientsWorkspace;

function renderClients() {
  const persona = getActivePersona();
  const roleMeta = SECURITY_ROLE_META[persona.role] || SECURITY_ROLE_META.staff;
  const rows = getFilteredClients();
  const edit = state.clientEditMode;
  const activeColFilterCount = Object.values(state.clientColFilters).filter(Array.isArray).length;
  const allVisibleRevealed =
    rows.length > 0 && rows.every((c) => Boolean(state.revealedClients[c.id]));

  return `
    <div class="space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <h1 class="text-base sm:text-lg font-bold text-white">고객(의뢰인) · PII 암호화 관리</h1>
          <span id="clients-count-badge" class="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-emerald-300">${rows.length} / ${state.clients.length}명</span>
          <span class="hidden text-xs text-slate-400 sm:inline">
            <strong class="text-slate-200">${escapeHtml(persona.name)}</strong> (${escapeHtml(roleMeta.label)}) · 열 드래그 순서 자동 저장
          </span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            id="btn-toggle-all-pii"
            onclick="toggleRevealAllPii()"
            ${rows.length === 0 ? "disabled" : ""}
            class="inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition disabled:opacity-40 ${
              allVisibleRevealed
                ? "border-rose-500/50 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
            }"
          >
            <span class="inline-flex items-center gap-1.5">${allVisibleRevealed ? `${LV_ICONS.eyeOff}<span>전체 PII 가리기</span>` : `${LV_ICONS.eye}<span>전체 PII 복호화 (${rows.length}명)</span>`}</span>
            <kbd class="lv-kbd opacity-75">P</kbd>
          </button>
          ${renderEditModeSwitchHtml(
            edit,
            "setClientEditMode(!state.clientEditMode)",
            "고객 관리 편집모드 전환"
          )}
          <button type="button" onclick="openClientIntakeModal()" class="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-500">
            <span>+ 새 고객 등록</span>
            <kbd class="lv-kbd border-emerald-400/50 bg-emerald-700/80 text-white">N</kbd>
          </button>
        </div>
      </div>

      <div class="space-y-2 rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
        <div class="flex flex-wrap items-center gap-1.5">
          <div class="flex h-8 min-w-[240px] flex-1 items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-2.5 focus-within:border-emerald-500">
            ${LV_ICONS.search}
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
              ? `<button type="button" onclick="clearAllClientColFilters()" class="h-8 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 text-[11px] font-medium text-amber-200 hover:bg-amber-500/25">✕ 필터·정렬 초기화</button>`
              : ""
          }
          ${
            isCustomColOrder("clients")
              ? `<button type="button" onclick="resetColOrder('clients')" class="h-8 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-[11px] text-slate-300 hover:text-white">↺ 열 순서 초기화</button>`
              : ""
          }
          <button
            type="button"
            id="btn-reset-client-col-widths"
            onclick="resetColWidths('clients')"
            title="드래그로 조정한 열 폭을 기본값으로 복원"
            class="${isCustomColWidths("clients") ? "" : "hidden "}h-8 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-[11px] text-slate-300 hover:text-white"
          >
            ↔ 열 폭 초기화
          </button>
          <button
            type="button"
            id="btn-export-clients-xlsx"
            onclick="openExcelExportModal('clients')"
            title="변호사·열 선택·열별 필터 조건으로 고객 목록 엑셀(.xlsx) 내보내기"
            class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-600/15 px-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-600/30"
          >
            ${LV_ICONS.fileSpreadsheet}
            <span>엑셀 추출</span>
          </button>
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
  const pageMeta = paginateList(filteredAuditLogs, state.auditPage, LIST_PAGE_SIZE);
  state.auditPage = pageMeta.page;
  const pageItems = pageMeta.items;
  const orderedAuditCols = getOrderedColumns("audit");

  return `
        <div class="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/60">
          <div data-scroll-key="security-audit-table" class="custom-scroll max-h-80 overflow-auto">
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
                  pageItems.length > 0
                    ? pageItems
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
                                      return `<td class="px-3 py-2 text-slate-200">${renderClickableAuditTargetHtml(l.target, aq)}</td>`;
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
          ${renderPaginationBarHtml("audit", pageMeta)}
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
                ? `${escapeHtml(persona.name)}(송무직원)에게 부여된 사건 열람 범위와 계정 보안 상태를 확인합니다.`
                : "누가 어떤 사건을 볼 수 있는지 설정하고, 퇴사 시 즉시 접속을 차단합니다."
            }
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          ${
            isOwner
              ? `<button type="button" onclick="switchPersona('u3')" class="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/20">
                  ↩ 송무직원(윤진주 부장) 시점으로 돌아가기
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
                <p class="text-[11px] font-medium text-slate-400">개인정보 암호화 보호</p>
                <p class="mt-1.5 text-lg font-bold text-white tabular-nums">
                  AES-256 보호
                </p>
                <p class="mt-1 text-[11px] text-sky-300 tabular-nums">
                  연락처·식별번호 암호화 보관 중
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
                <p class="text-[11px] font-medium text-slate-400">개인정보 암호화 보호</p>
                <p class="mt-1.5 text-lg font-bold text-white tabular-nums">
                  AES-256 보호
                </p>
                <p class="mt-1 text-[11px] text-sky-300 tabular-nums">
                  연락처·식별번호 암호화 보관 중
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
                            ${LV_ICONS.eye}<span>${escapeHtml(staff.name)} 시점으로 사건 보기 →</span>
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
                        <span class="mx-1.5 text-slate-400">·</span>
                        2차 인증: <span class="text-emerald-300">${escapeHtml(u.mfa)}</span>
                      </p>
                    </div>

                    ${
                      isSelf
                        ? `<span class="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">현재 로그인 계정 (본인)</span>`
                        : isOwner
                        ? u.status === "active"
                          ? `<button type="button" onclick="requestUserKillSwitch('${u.id}')" class="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 text-xs font-medium text-rose-300 hover:bg-rose-500/20">${LV_ICONS.zap}<span>즉시 접속 차단</span></button>`
                          : `<button type="button" onclick="confirmUserKillSwitch('${u.id}')" class="h-8 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20">접속을 복구합니다</button>`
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
                            <button type="button" onclick="cancelUserKillSwitch()" class="h-8 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs text-slate-300 hover:text-white">취소</button>
                            <button type="button" onclick="confirmUserKillSwitch('${u.id}')" class="h-8 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-500">접속을 차단합니다</button>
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
    { keys: ["K"], desc: "통합검색" },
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
    matters: "사건 관리",
    clients: "고객 · PII",
    dashboard: "최근",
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
  preserveScrollPositions(() => {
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
    if (typeof enhanceCustomDropdowns === "function") enhanceCustomDropdowns(root);
    renderShortcutHintBar();
    if (typeof renderScreenPins === "function") renderScreenPins();
  });
}

// ==========================================
// Interactive Demo Actions
// ==========================================
window.switchTab = function (tab) {
  closeColFilterPopover();
  state.activeTab = tab === "vault" || tab === "security" ? "matters" : tab;
  renderApp();
};

window.openMatter = function (matterId) {
  closeColFilterPopover();
  if (typeof hideAllDetailWindows === "function") hideAllDetailWindows();
  state.selectedMatterId = matterId;
  state.activeTab = "matterDetail";
  renderApp();
};

window.setMatterFilter = function (key) {
  state.matterFilter = key;
  state.matterPage = 1;
  state.focusedMatterRowIdx = -1;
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
  if (activeColResize || e.target?.closest?.(".lv-col-resizer")) {
    e.preventDefault();
    return;
  }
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
    m.courtName = formatMultiTags(partA);
    m.courtDepartment = formatMultiTags(partB);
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
  if (group === "court") {
    valA = formatMultiTags(valA);
    valB = formatMultiTags(valB);
    if (aEl) aEl.value = valA;
    if (bEl) bEl.value = valB;
  } else if (inputEl.getAttribute("data-slot") === "a" && hasMultiDelimiter(valA)) {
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
  if (group === "court") {
    const parts = String(inputEl.value ?? "").split(/[\/|／]+/);
    const p1 = formatMultiTags(parts[0] || "");
    const p2 = formatMultiTags(parts.slice(1).join(", "));
    applyMatterPairChange(m, group, p1, p2);
    return;
  }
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

function generateNextManagementNo() {
  const year = new Date().getFullYear();
  const prefix = `LV-${year}-`;
  const rx = new RegExp(`^LV-${year}-(\\d+)$`);
  let maxSeq = 0;
  for (const m of state.matters) {
    const val = String(m.managementNo || m.externalKey || "");
    const match = rx.exec(val);
    if (match) {
      const seq = Number(match[1]);
      if (Number.isFinite(seq) && seq > maxSeq) maxSeq = seq;
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(4, "0")}`;
}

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
  const courtRaw = document.getElementById("nm-court")?.value || "";
  const courtSlash = String(courtRaw).split(/[\/|／]+/);
  const cCourt = formatMultiTags(courtSlash[0] || "");
  const cDept = formatMultiTags(courtSlash.slice(1).join(", "));
  const [retL, handL] = splitDelimitedInput(document.getElementById("nm-lawyers")?.value || "", 2);
  const oppVal = document.getElementById("nm-opp")?.value.trim() || "";
  const subCat = document.getElementById("nm-subcat")?.value || "민사";
  const isElec = (document.getElementById("nm-elec")?.value ?? "elec") === "elec";
  const retainedOn = document.getElementById("nm-retained")?.value || new Date().toISOString().slice(0, 10);

  const newId = `m_${Date.now()}`;
  const caseNo = parsed?.caseNoNormalized || rawCase || `2026가단${Math.floor(10000 + Math.random() * 89999)}`;
  const autoMgmtNo = generateNextManagementNo();
  state.matters.unshift({
    id: newId,
    externalKey: autoMgmtNo,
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
    assistantStaff: "윤진주",
    assignedDepartment: "송무팀",
    registeredAt: new Date().toISOString().slice(0, 10),
    registeredByName: getActivePersona().name,
    retainedOn,
    managementNo: autoMgmtNo,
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
  state.detailModalStack
    .filter((entry) => entry.kind === "matter" && entry.id === id)
    .map((entry) => entry.stackId)
    .forEach((sid) => closeDetailModal(sid));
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
  state.clientPage = 1;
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
  state.auditPage = 1;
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
  state.detailModalStack
    .filter((entry) => entry.kind === "client" && entry.id === id)
    .map((entry) => entry.stackId)
    .forEach((sid) => closeDetailModal(sid));
  appendAudit("CLIENT_DELETE", `${removed.name}`);
  showToast(`✓ ${removed.name} 고객 정보가 삭제되었습니다.`);
  renderApp();
};

window.openClientIntakeModal = function () {
  const modal = document.getElementById("client-intake-modal");
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  if (typeof enhanceCustomDropdowns === "function") enhanceCustomDropdowns(modal);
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
      onkeydown="if(!isImeComposingEvent(event)&&event.key==='Enter'){event.preventDefault();applyColFilterDraft('${tableKind}','${colKey}');}"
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
  const { tableKind, colKey, search } = state.openColFilter;
  const { options } = getColOptionsAndMeta(tableKind, colKey);
  const q = String(search || "").trim();
  const visibleOpts = q ? options.filter((o) => matchKoreanQuery(o.value, q)) : options;

  if (q) {
    if (all) {
      state.openColFilter.draftSet = new Set(visibleOpts.map((o) => o.value));
    } else {
      visibleOpts.forEach((o) => state.openColFilter.draftSet.delete(o.value));
    }
  } else {
    state.openColFilter.draftSet = all
      ? new Set(options.map((o) => o.value))
      : new Set();
  }
  const listEl = document.getElementById("col-filter-options-list");
  if (listEl) listEl.innerHTML = renderColFilterOptionsHtml();
  else renderColFilterPopover();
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
  const q = String(state.openColFilter.search || "").trim();
  let selected = [...state.openColFilter.draftSet];
  if (q) {
    const visibleSet = new Set(
      options.filter((o) => matchKoreanQuery(o.value, q)).map((o) => o.value)
    );
    selected = selected.filter((v) => visibleSet.has(v));
  }
  const val = !q && selected.length === options.length ? undefined : selected;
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
// Floating Entity Windows & Bottom Window Dock (Matters, Clients & Parties)
// ==========================================
let detailModalSeq = 0;
let windowZCounter = 62;
const WINDOW_MIN_WIDTH = 380;
const WINDOW_MIN_HEIGHT = 280;
const WINDOW_VISIBLE_RATIO = 0.1;
let windowGlobalListenersBound = false;

function clampWindowPosition(rect, vw = window.innerWidth || 1280, vh = window.innerHeight || 800) {
  const w = Math.max(WINDOW_MIN_WIDTH, Math.round(Number(rect.w) || WINDOW_MIN_WIDTH));
  const h = Math.max(WINDOW_MIN_HEIGHT, Math.round(Number(rect.h) || WINDOW_MIN_HEIGHT));
  const minX = Math.round(-(1 - WINDOW_VISIBLE_RATIO) * w);
  const maxX = Math.round(vw - WINDOW_VISIBLE_RATIO * w);
  const minY = Math.round(-(1 - WINDOW_VISIBLE_RATIO) * h);
  const maxY = Math.round(vh - WINDOW_VISIBLE_RATIO * h);
  return {
    x: Math.min(Math.max(Math.round(rect.x), minX), maxX),
    y: Math.min(Math.max(Math.round(rect.y), minY), maxY),
    w,
    h,
  };
}

function resizePreviewWindowRect(startRect, dir, dx, dy, vw, vh) {
  let { x, y, w, h } = startRect;
  const maxRight = startRect.x + startRect.w;
  const maxBottom = startRect.y + startRect.h;

  if (dir.includes("e")) {
    w = Math.max(WINDOW_MIN_WIDTH, startRect.w + dx);
  }
  if (dir.includes("w")) {
    const newX = Math.min(maxRight - WINDOW_MIN_WIDTH, startRect.x + dx);
    x = newX;
    w = maxRight - newX;
  }
  if (dir.includes("s")) {
    h = Math.max(WINDOW_MIN_HEIGHT, startRect.h + dy);
  }
  if (dir.includes("n")) {
    const newY = Math.min(maxBottom - WINDOW_MIN_HEIGHT, startRect.y + dy);
    y = newY;
    h = maxBottom - newY;
  }
  return clampWindowPosition({ x, y, w, h }, vw, vh);
}

function getInitialPreviewWindowRect(kind, index, vw = window.innerWidth || 1280, vh = window.innerHeight || 800) {
  const prefW = kind === "matter" ? 840 : kind === "client" ? 720 : kind === "party" ? 680 : 640;
  const w = Math.max(WINDOW_MIN_WIDTH, Math.min(prefW, vw - 48));
  const h = Math.max(WINDOW_MIN_HEIGHT, Math.min(Math.round(vh * 0.78), 720, vh - 80));
  const step = index % 6;
  const baseX = Math.round((vw - w) / 2) - 40 + step * 28;
  const baseY = Math.max(36, Math.round((vh - h) / 2) - 36 + step * 26);
  return clampWindowPosition({ x: baseX, y: baseY, w, h }, vw, vh);
}

function hasVisibleDetailWindows() {
  return state.detailModalStack.some((w) => !w.hidden);
}

function getTopDetailModal() {
  const visible = state.detailModalStack.filter((e) => !e.hidden);
  if (visible.length === 0) return null;
  if (state.activeWindowId) {
    const active = visible.find((e) => e.stackId === state.activeWindowId);
    if (active) return active;
  }
  return [...visible].sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0))[0] || null;
}

function getDetailModalEntry(stackId) {
  if (stackId) {
    return state.detailModalStack.find((e) => e.stackId === stackId) || null;
  }
  return getTopDetailModal();
}

function getWindowDockLabel(entry) {
  if (entry.kind === "matter") {
    const m = state.matters.find((x) => x.id === entry.id);
    if (m) return `${m.caseNo} · ${m.title}`;
    return String(entry.id || "사건");
  }
  if (entry.kind === "client") {
    const c = state.clients.find((x) => x.id === entry.id);
    if (c) return `${c.name} (${c.type === "corp" ? "법인" : "개인"})`;
    return String(entry.id || "의뢰인");
  }
  if (entry.kind === "party") {
    return `${entry.extra?.partyName || entry.id} (당사자)`;
  }
  return `${entry.extra?.caseNo || entry.id} (미등록)`;
}

function applyWindowRectToDom(winEl, rect) {
  if (!winEl || !rect) return;
  winEl.style.left = `${rect.x}px`;
  winEl.style.top = `${rect.y}px`;
  winEl.style.width = `${rect.w}px`;
  winEl.style.height = `${rect.h}px`;
}

function syncFloatingWindowStyles() {
  const root = document.getElementById("detail-modal-stack-root");
  if (!root) return;
  const total = state.detailModalStack.length;
  state.detailModalStack.forEach((entry, idx) => {
    const winEl = root.querySelector(`[data-stack-id="${entry.stackId}"]`);
    if (!winEl) return;
    const isActive = !entry.hidden && state.activeWindowId === entry.stackId;
    winEl.style.zIndex = String(entry.zIndex || 60 + idx);
    winEl.classList.toggle("is-active", isActive);
    winEl.classList.toggle("is-hidden", Boolean(entry.hidden));
    winEl.dataset.active = isActive ? "true" : "false";
    winEl.dataset.winHidden = entry.hidden ? "true" : "false";
    applyWindowRectToDom(winEl, entry.rect);
    const badgeEl = winEl.querySelector("[data-stack-badge]");
    if (badgeEl) {
      if (total > 1) {
        badgeEl.textContent = `창 ${idx + 1}/${total}`;
        badgeEl.classList.remove("hidden");
      } else {
        badgeEl.classList.add("hidden");
      }
    }
    const closeAllBtn = winEl.querySelector("[data-stack-close-all]");
    if (closeAllBtn) {
      closeAllBtn.classList.toggle("hidden", total <= 1);
    }
  });
}

function renderWindowDock() {
  const dock = document.getElementById("lv-window-dock");
  if (!dock) return;
  if (state.detailModalStack.length === 0) {
    dock.classList.add("hidden");
    dock.classList.remove("flex");
    dock.innerHTML = "";
    return;
  }
  dock.classList.remove("hidden");
  dock.classList.add("flex");

  const anyHidden = state.detailModalStack.some((w) => w.hidden);
  const anyVisible = state.detailModalStack.some((w) => !w.hidden);

  const itemsHtml = state.detailModalStack
    .map((entry) => {
      const label = getWindowDockLabel(entry);
      const isActive = !entry.hidden && state.activeWindowId === entry.stackId;
      const badgeKind =
        entry.kind === "matter"
          ? "사건"
          : entry.kind === "client"
            ? "의뢰인"
            : entry.kind === "party"
              ? "당사자"
              : "연동";
      return `
        <div class="group flex shrink-0 items-center rounded-xl border transition ${
          isActive
            ? "border-emerald-500/70 bg-emerald-500/15 text-emerald-200"
            : entry.hidden
              ? "border-dashed border-slate-600 bg-slate-900 text-slate-300 hover:border-slate-400"
              : "border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500"
        }">
          <button
            type="button"
            data-dock-win="${entry.stackId}"
            onclick="focusDetailWindow('${entry.stackId}')"
            title="${escapeHtml(label)}"
            class="flex max-w-[190px] items-center gap-1.5 px-2.5 py-1 text-left text-[11px] font-medium"
          >
            <span class="shrink-0 rounded bg-slate-800 px-1 py-0.5 text-[9px] font-semibold ${
              isActive ? "text-emerald-300" : "text-slate-400"
            }">${badgeKind}</span>
            <span class="truncate ${entry.hidden ? "italic" : ""}">${escapeHtml(label)}</span>
          </button>
          <button
            type="button"
            onclick="event.stopPropagation(); closeDetailModal('${entry.stackId}')"
            title="창 닫기"
            aria-label="창 닫기"
            class="mr-1 rounded p-0.5 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-rose-300"
          >×</button>
        </div>
      `;
    })
    .join("");

  dock.innerHTML = `
    <div class="flex shrink-0 items-center gap-1">
      <button
        type="button"
        data-dock-action="show-all"
        onclick="showAllDetailWindows()"
        ${!anyHidden ? "" : ""}
        class="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
        title="가려진 창을 포함해 모든 창 보이기"
      >전체 보이기</button>
      <button
        type="button"
        data-dock-action="hide-all"
        onclick="hideAllDetailWindows()"
        ${!anyVisible ? "disabled" : ""}
        class="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-slate-500 hover:text-white disabled:opacity-40"
        title="열린 모든 창 일시 가리기 (바탕화면 클릭과 동일)"
      >전체 가리기</button>
    </div>
    <span class="h-4 w-px shrink-0 bg-slate-700"></span>
    <div class="custom-scroll flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5">
      ${itemsHtml}
    </div>
    ${
      state.detailModalStack.length > 1
        ? `<button type="button" onclick="closeAllDetailModals()" title="모든 창 닫기" class="shrink-0 rounded-xl border border-rose-500/30 px-2 py-1 text-[10px] text-rose-300 hover:bg-rose-500/15">모두 닫기</button>`
        : ""
    }
  `;
}

function updateStackBadges() {
  syncFloatingWindowStyles();
  renderWindowDock();
}

window.focusDetailWindow = function (stackId) {
  const entry = getDetailModalEntry(stackId);
  if (!entry) return;
  entry.hidden = false;
  entry.zIndex = ++windowZCounter;
  state.activeWindowId = entry.stackId;
  if (entry.kind === "matter") state.selectedMatterId = entry.id;
  syncFloatingWindowStyles();
  renderWindowDock();
};

window.hideDetailWindow = function (stackId) {
  const entry = getDetailModalEntry(stackId);
  if (!entry) return;
  entry.hidden = true;
  if (state.activeWindowId === stackId) {
    const nextTop = [...state.detailModalStack]
      .filter((e) => !e.hidden)
      .sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0))[0];
    state.activeWindowId = nextTop ? nextTop.stackId : null;
  }
  syncFloatingWindowStyles();
  renderWindowDock();
};

window.showAllDetailWindows = function () {
  if (state.detailModalStack.length === 0) return;
  state.detailModalStack.forEach((e) => {
    e.hidden = false;
  });
  const curActive = state.detailModalStack.find((e) => e.stackId === state.activeWindowId);
  if (!curActive) {
    const top = [...state.detailModalStack].sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0))[0];
    if (top) {
      top.zIndex = ++windowZCounter;
      state.activeWindowId = top.stackId;
    }
  } else {
    curActive.zIndex = ++windowZCounter;
  }
  syncFloatingWindowStyles();
  renderWindowDock();
};

window.hideAllDetailWindows = function () {
  if (state.detailModalStack.length === 0) return;
  state.detailModalStack.forEach((e) => {
    e.hidden = true;
  });
  state.activeWindowId = null;
  if (typeof closeCustomDropdown === "function" && activeCustomDropdown) {
    closeCustomDropdown(false);
  }
  syncFloatingWindowStyles();
  renderWindowDock();
};

function bindWindowGlobalListeners() {
  if (windowGlobalListenersBound) return;
  windowGlobalListenersBound = true;

  document.addEventListener("pointerdown", (e) => {
    if (!hasVisibleDetailWindows()) return;
    if (state.captureMode) return;
    const t = e.target;
    if (!t || typeof t.closest !== "function") return;
    if (
      t.closest(".lv-floating-window") ||
      t.closest("#lv-window-dock") ||
      t.closest("#lv-dropdown-menu") ||
      t.closest(".lv-select-trigger") ||
      t.closest("#col-filter-popover") ||
      t.closest("[data-entity-trigger]") ||
      t.closest("[data-matter-row]") ||
      t.closest("[data-client-row]") ||
      t.closest('[onclick*="openDetailModal"]') ||
      t.closest('[onclick*="openPartyModal"]') ||
      t.closest('[onclick*="openMatterByRef"]') ||
      t.closest("#floating-feedback-bar") ||
      t.closest("#shortcuts-modal") ||
      t.closest("#search-modal") ||
      t.closest("#intake-modal") ||
      t.closest("#client-intake-modal") ||
      t.closest("#capture-guide-modal") ||
      t.closest("#security-intro-modal") ||
      t.closest("#capture-composer") ||
      t.closest("#capture-lightbox") ||
      t.closest("#capture-overlay") ||
      t.closest("#feedback-drawer")
    ) {
      return;
    }
    window.hideAllDetailWindows();
  });

  window.addEventListener("resize", () => {
    if (state.detailModalStack.length === 0) return;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    state.detailModalStack.forEach((entry) => {
      entry.rect = clampWindowPosition(entry.rect, vw, vh);
    });
    syncFloatingWindowStyles();
  });
}

window.openDetailModal = function (kind, id, extra = {}) {
  bindWindowGlobalListeners();
  closeColFilterPopover();
  if (typeof closeCustomDropdown === "function" && activeCustomDropdown) {
    closeCustomDropdown(false);
  }
  const existing = state.detailModalStack.find((e) => e.kind === kind && e.id === id);
  if (existing) {
    window.focusDetailWindow(existing.stackId);
    return existing.stackId;
  }
  if (state.detailModalStack.length >= 8) {
    showToast("열린 창이 최대 8개입니다. 기존 창을 닫고 열어주세요.");
    return null;
  }
  const entry = {
    stackId: `dm_${++detailModalSeq}`,
    kind,
    id,
    extra: extra || {},
    confirmDelete: false,
    showAddHearing: false,
    courtTab: null,
    draft: null,
    rect: getInitialPreviewWindowRect(kind, state.detailModalStack.length),
    zIndex: ++windowZCounter,
    hidden: false,
  };
  state.detailModalStack.push(entry);
  state.activeWindowId = entry.stackId;
  if (kind === "matter") state.selectedMatterId = id;
  appendDetailModalLayer(entry);
  updateStackBadges();
  return entry.stackId;
};

window.openPartyModal = function (partyName, partyPosition = "", partyRole = "", sourceMatterId = "") {
  const trimmed = String(partyName || "").trim();
  if (!trimmed) return;
  const matchedClient = state.clients.find((c) => c.name.trim() === trimmed);
  if (matchedClient) {
    return window.openDetailModal("client", matchedClient.id);
  }
  return window.openDetailModal("party", trimmed, {
    partyName: trimmed,
    partyPosition: String(partyPosition || "").trim(),
    partyRole: String(partyRole || "").trim(),
    sourceMatterId: String(sourceMatterId || "").trim(),
  });
};

window.openMatterByRef = function (idOrCaseNo, courtName = "", relationLabel = "") {
  const ref = String(idOrCaseNo || "").trim();
  if (!ref) return;
  const parsed = parseCaseNumber(ref);
  const norm = (parsed?.caseNoNormalized || ref).replace(/\s+/g, "");
  const found = state.matters.find(
    (m) => m.id === ref || String(m.caseNo || "").replace(/\s+/g, "") === norm
  );
  if (found) {
    return window.openDetailModal("matter", found.id);
  }
  return window.openDetailModal("matter_external", norm, {
    caseNo: norm,
    courtName: String(courtName || parsed?.courtName || "서울중앙지방법원").trim(),
    relationLabel: String(relationLabel || "관련사건").trim(),
  });
};

function closeDetailModal(stackId) {
  const target = getDetailModalEntry(stackId);
  if (!target) return;
  if (typeof closeCustomDropdown === "function" && activeCustomDropdown) {
    closeCustomDropdown(false);
  }
  state.detailModalStack = state.detailModalStack.filter((e) => e.stackId !== target.stackId);
  const root = document.getElementById("detail-modal-stack-root");
  const winEl = root?.querySelector(`[data-stack-id="${target.stackId}"]`);
  if (winEl) winEl.remove();
  if (state.activeWindowId === target.stackId) {
    const nextTop = [...state.detailModalStack]
      .filter((e) => !e.hidden)
      .sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0))[0];
    state.activeWindowId = nextTop ? nextTop.stackId : null;
  }
  updateStackBadges();
}

function closeAllDetailModals() {
  if (typeof closeCustomDropdown === "function" && activeCustomDropdown) {
    closeCustomDropdown(false);
  }
  state.detailModalStack = [];
  state.activeWindowId = null;
  const root = document.getElementById("detail-modal-stack-root");
  if (root) root.innerHTML = "";
  renderWindowDock();
}

window.closeDetailModal = closeDetailModal;
window.closeAllDetailModals = closeAllDetailModals;

function captureLayerDraft(stackId) {
  const entry = getDetailModalEntry(stackId);
  const root = document.getElementById("detail-modal-stack-root");
  const layer = root?.querySelector(`[data-stack-id="${stackId}"]`);
  if (!entry || !layer) return;
  const card = layer.querySelector("[data-detail-card]");
  const expectedKey = `${entry.kind}:${entry.id}`;
  if (!card || card.dataset.modalKey !== expectedKey) return;

  const val = (form, field) => form.querySelector(`[data-field="${field}"]`)?.value ?? "";

  if (entry.kind === "matter") {
    const form = layer.querySelector(`#modal-edit-matter-form-${stackId}`);
    if (!form) return;
    flushMultiTagInputs(form);
    entry.draft = {
      caseNo: val(form, "caseNo"),
      title: val(form, "title"),
      subCategory: val(form, "subCategory"),
      isElectronic: val(form, "isElectronic") === "elec",
      clientName: val(form, "clientName"),
      clientPosition: val(form, "clientPosition"),
      opponentName: val(form, "opponentName"),
      courtName: val(form, "courtName"),
      courtDepartment: val(form, "courtDepartment"),
      retainingLawyer: val(form, "retainingLawyer"),
      handlingLawyer: val(form, "handlingLawyer"),
      assistantStaff: val(form, "assistantStaff"),
      assignedDepartment: val(form, "assignedDepartment"),
      retainedOn: val(form, "retainedOn"),
      relatedCaseNo: val(form, "relatedCaseNo"),
      resultNote: val(form, "resultNote"),
      spare1: val(form, "spare1"),
      spare2: val(form, "spare2"),
      editMode: val(form, "editMode") || entry.draft?.editMode || "correction",
      transitionType: form.querySelector('[data-field="transitionType"]')
        ? val(form, "transitionType")
        : entry.draft?.transitionType || "항소 (1심→2심)",
      transitionDate: form.querySelector('[data-field="transitionDate"]')
        ? val(form, "transitionDate")
        : entry.draft?.transitionDate || "2026-12-11",
      transitionNote: form.querySelector('[data-field="transitionNote"]')
        ? val(form, "transitionNote")
        : entry.draft?.transitionNote || "",
    };
  } else if (entry.kind === "client") {
    const form = layer.querySelector(`#modal-edit-client-form-${stackId}`);
    if (!form) return;
    entry.draft = {
      type: val(form, "type") || "person",
      name: val(form, "name"),
      assignedLawyer: val(form, "assignedLawyer"),
      companyOrTitle: val(form, "companyOrTitle"),
      phone: val(form, "phone"),
      idNumber: val(form, "idNumber"),
      email: val(form, "email"),
      address: val(form, "address"),
      memo: val(form, "memo"),
    };
  } else if (entry.kind === "party") {
    const form = layer.querySelector(`#modal-edit-party-form-${stackId}`);
    if (!form) return;
    entry.draft = {
      type: val(form, "type") || "person",
      name: val(form, "name"),
      position: val(form, "position"),
      phone: val(form, "phone"),
      idNumber: val(form, "idNumber"),
      email: val(form, "email"),
      address: val(form, "address"),
      companyOrTitle: val(form, "companyOrTitle"),
      memo: val(form, "memo"),
    };
  } else if (entry.kind === "matter_external") {
    const form = layer.querySelector(`#modal-edit-ext-matter-form-${stackId}`);
    if (!form) return;
    flushMultiTagInputs(form);
    entry.draft = {
      caseNo: val(form, "caseNo"),
      title: val(form, "title"),
      courtName: val(form, "courtName"),
      courtDepartment: val(form, "courtDepartment"),
      subCategory: val(form, "subCategory"),
      isElectronic: val(form, "isElectronic") === "elec",
      clientName: val(form, "clientName"),
      opponentName: val(form, "opponentName"),
    };
  }
}

function getLayerCardHtml(entry, idx, total) {
  const sid = entry.stackId;
  const stackBadgeHtml = `<span data-stack-badge class="${
    total > 1 ? "" : "hidden "
  }rounded-md border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-emerald-300">창 ${
    idx + 1
  }/${total}</span>`;
  const closeAllBtnHtml = `<button type="button" data-stack-close-all onclick="closeAllDetailModals()" title="모든 모달 닫기" class="${
    total > 1 ? "" : "hidden "
  }rounded-lg border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800">모두 닫기</button>`;

  if (entry.kind === "matter") {
    const filtered = getFilteredMatters();
    const mIdx = filtered.findIndex((x) => x.id === entry.id);
    const m = state.matters.find((x) => x.id === entry.id);
    if (!m) return null;

    const clientP = m.parties.find((p) => p.role === "의뢰인");
    const oppP = m.parties.filter((p) => p.role === "상대방");
    const hasPrev = mIdx > 0;
    const hasNext = mIdx >= 0 && mIdx < filtered.length - 1;
    const d = entry.draft || {};
    const valSubCat = d.subCategory ?? m.subCategory;
    const valElec = d.isElectronic !== undefined ? d.isElectronic : Boolean(m.isElectronic);

    return {
      modalKey: `matter:${m.id}`,
      maxWidth: "max-w-4xl",
      html: `
        <div data-win-drag-handle="1" class="lv-win-titlebar flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-3.5">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              ${stackBadgeHtml}
              ${renderCaseNoTriggerHtml(m.id, m.caseNo, escapeHtml(m.caseNo), "text-xs font-bold")}
              ${
                m.isElectronic
                  ? '<span class="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">전자소송</span>'
                  : '<span class="rounded border border-slate-700/70 bg-slate-800/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">종이소송</span>'
              }
              <span class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">${escapeHtml(m.subCategory)}</span>
            </div>
            <h2 class="mt-1 truncate text-base font-semibold text-white">${escapeHtml(m.title)}</h2>
            <p class="text-xs text-slate-400">${escapeHtml([formatMultiTags(m.courtName), formatMultiTags(m.courtDepartment)].filter(Boolean).join(" · ") || "기관 미지정")}</p>
          </div>
          <div class="flex shrink-0 items-center gap-1.5">
            ${closeAllBtnHtml}
            <button type="button" ${!hasPrev ? "disabled" : ""} onclick="navigateMatterModal(-1, '${sid}')" title="이전 행 (↑)" class="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-35">↑</button>
            <button type="button" ${!hasNext ? "disabled" : ""} onclick="navigateMatterModal(1, '${sid}')" title="다음 행 (↓)" class="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-35">↓</button>
            <button type="button" onclick="hideDetailWindow('${sid}')" title="창 가리기 (하단 바에서 다시 열기)" aria-label="창 가리기" class="rounded-lg px-2 py-1 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white">—</button>
            <button type="button" onclick="closeDetailModal('${sid}')" title="닫기 (ESC)" class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">✕</button>
          </div>
        </div>

        <div data-scroll-key="win-body-${sid}" class="custom-scroll flex-1 space-y-5 overflow-y-auto p-6">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap gap-1.5">
              ${m.parties
                .map(
                  (p) => `<button type="button" onclick="openPartyModal(decodeURIComponent('${encArg(p.name)}'), decodeURIComponent('${encArg(p.position || "")}'), decodeURIComponent('${encArg(p.role || "")}'), '${m.id}')" title="클릭하여 당사자·의뢰인 정보 모달 열기" class="lv-interactive-item rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-200 transition hover:border-emerald-500/60 hover:text-emerald-200">${escapeHtml(p.position || p.role)}: <strong>${escapeHtml(p.name)}</strong></button>`
                )
                .join("")}
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" onclick="toggleModalAddHearing('${sid}')" class="h-8 rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-slate-200 hover:border-slate-500">+ 기일 직접 추가</button>
              <button type="button" onclick="simulateCourtSync('${m.id}')" class="h-8 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700">↻ 전자소송 동기화</button>
              <button type="button" onclick="openMatter('${m.id}')" class="h-8 rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-slate-200 hover:border-slate-500">전체 페이지 →</button>
            </div>
          </div>

          ${
            entry.showAddHearing
              ? `<form onsubmit="addModalHearing(event, '${m.id}', '${sid}')" class="grid gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3 sm:grid-cols-5">
                  <input data-hfield="type" required placeholder="기일명" class="h-9 rounded-lg border border-slate-700 bg-slate-900 px-2 text-xs text-white" />
                  <input data-hfield="date" required type="date" class="h-9 rounded-lg border border-slate-700 bg-slate-900 px-2 text-xs text-white" />
                  <input data-hfield="time" type="time" value="10:00" class="h-9 rounded-lg border border-slate-700 bg-slate-900 px-2 text-xs text-white" />
                  <input data-hfield="room" placeholder="법정/장소" class="h-9 rounded-lg border border-slate-700 bg-slate-900 px-2 text-xs text-white" />
                  <button type="submit" class="h-9 rounded-lg bg-emerald-600 px-2.5 text-xs font-semibold text-white hover:bg-emerald-500">추가</button>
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
                  <div class="lv-interactive-item flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2.5 text-xs ${h.changeState !== "confirmed" ? "border-l-4 border-l-amber-500" : ""}">
                    <div>
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="font-semibold text-white">${escapeHtml(h.hearingType)}</span>
                        <span class="rounded px-1.5 py-0.5 text-[10px] ${h.changeState === "confirmed" ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/20 text-amber-300"}">${h.changeState === "confirmed" ? "확인완료" : h.changeState === "updated" ? "변경됨" : "신규"}</span>
                        ${renderCourtSyncItemChipHtml(m.id, h.lastSyncedAt || m.lastCourtSyncedAt, h.hearingType)}
                      </div>
                      <p class="mt-0.5 tabular-nums text-slate-400">${formatKst(h.scheduledAt)} · ${escapeHtml(h.courtroom || "장소 미정")}</p>
                    </div>
                    <div class="flex items-center gap-1.5">
                      ${h.changeState !== "confirmed" ? renderAckNewButtonHtml("hearing", m.id, h.id) : ""}
                      <button type="button" onclick="deleteModalHearing('${m.id}', '${h.id}', '${sid}')" class="h-8 rounded-lg border border-rose-500/30 px-2 text-[11px] text-rose-300 hover:bg-rose-500/15">삭제</button>
                    </div>
                  </div>`
                    )
                    .join("")
            }
          </div>

          <form id="modal-edit-matter-form-${sid}" onsubmit="saveMatterModalEdit(event, '${m.id}', '${sid}')" class="space-y-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
              <h3 class="text-xs font-semibold text-slate-200">사건 상세 정보 (바로 수정 가능)</h3>
              <span class="font-mono text-[11px] text-slate-400">관리번호: ${escapeHtml(m.managementNo || "-")} (자동 부여) · 등록: ${escapeHtml(m.registeredAt || "-")} (${escapeHtml(m.registeredByName || "-")})</span>
            </div>
            ${(() => {
              const eMode = d.editMode === "stage_transition" ? "stage_transition" : "correction";
              const tType = d.transitionType || "송치 (경찰→공소청)";
              const tDate = d.transitionDate || "2026-12-11";
              const tNote = d.transitionNote || "";
              const presets = [
                "송치 (경찰→공소청)",
                "기소 (공소청→법원)",
                "항소 (1심→2심)",
                "상고 (2심→대법원)",
                "관할 이송",
                "파기환송·재심",
                "기타 단계 변경",
              ];
              return `
                <div class="rounded-xl border ${eMode === "stage_transition" ? "border-indigo-500/50 bg-indigo-950/20" : "border-slate-800 bg-slate-900/50"} p-3 text-xs">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-semibold text-slate-200">수정 구분 선택</span>
                    <div class="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
                      <button type="button" onclick="setModalMatterEditMode('${sid}', 'correction')" class="rounded-md px-2.5 py-1 font-medium ${eMode === "correction" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"}">(1) 단순 기재 정정</button>
                      <button type="button" onclick="setModalMatterEditMode('${sid}', 'stage_transition')" class="rounded-md px-2.5 py-1 font-medium ${eMode === "stage_transition" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"}">(2) 사건 단계·관할 변경 (이력 보존)</button>
                    </div>
                  </div>
                  <input type="hidden" data-field="editMode" value="${eMode}" />
                  ${
                    eMode === "correction"
                      ? `<p class="mt-1.5 text-[11px] text-slate-400">단순 오타·표기만 수정하며 하단 변경 이력에는 남기지 않습니다.</p>`
                      : `<div class="mt-2.5 space-y-2 border-t border-indigo-500/25 pt-2.5">
                          <p class="text-[11px] text-indigo-200">현재 사건(<strong class="font-mono">${escapeHtml(m.caseNo || "-")}</strong> · ${escapeHtml(m.courtName || "-")})이 아래 <strong>사건 변경 이력</strong>으로 안전하게 보관된 뒤 새 단계 정보로 갱신됩니다.</p>
                          <div class="flex flex-wrap gap-1">
                            ${presets.map((p) => `<button type="button" onclick="setModalTransitionPreset('${sid}', decodeURIComponent('${encArg(p)}'))" class="rounded-full border px-2 py-0.5 text-[11px] ${tType === p ? "border-indigo-400 bg-indigo-600 text-white" : "border-slate-700 bg-slate-950 text-slate-300 hover:border-indigo-500/60"}">${escapeHtml(p)}</button>`).join("")}
                          </div>
                          <div class="grid gap-2 sm:grid-cols-3">
                            <div><label class="mb-1 block text-[11px] text-slate-400">변경 사유</label><input data-field="transitionType" value="${escapeHtml(tType)}" class="h-8 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 text-xs text-white" /></div>
                            <div><label class="mb-1 block text-[11px] text-slate-400">변경 일자</label><input data-field="transitionDate" type="date" value="${escapeHtml(tDate)}" class="h-8 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 text-xs text-white" /></div>
                            <div><label class="mb-1 block text-[11px] text-slate-400">변경/송치 메모</label><input data-field="transitionNote" value="${escapeHtml(tNote)}" placeholder="예: 1심 판결 후 항소 제기" class="h-8 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 text-xs text-white" /></div>
                          </div>
                        </div>`
                  }
                </div>
              `;
            })()}
            <div class="grid gap-3 sm:grid-cols-3 text-xs">
              <div><label class="mb-1 block text-slate-400">사건번호</label><input data-field="caseNo" value="${escapeHtml(d.caseNo ?? m.caseNo)}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 font-mono text-white" /></div>
              <div><label class="mb-1 block text-slate-400">사건명 *</label><input data-field="title" required value="${escapeHtml(d.title ?? m.title)}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">소분류 / 소송방식</label><div class="flex gap-2"><select id="${sid}-mm-subcat" data-field="subCategory" class="h-9 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2 text-white">${["민사","상사","형사","가사","행정","기타"].map((s)=>`<option value="${s}" ${valSubCat===s?"selected":""}>${s}</option>`).join("")}</select><select id="${sid}-mm-elec" data-field="isElectronic" class="h-9 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2 text-white"><option value="elec" ${valElec?"selected":""}>전자소송</option><option value="paper" ${!valElec?"selected":""}>종이소송</option></select></div></div>
              <div><label class="mb-1 block text-slate-400">의뢰인</label><input data-field="clientName" value="${escapeHtml(d.clientName ?? (clientP?.name || ""))}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">의)지위</label><input data-field="clientPosition" value="${escapeHtml(d.clientPosition ?? (clientP?.position || m.clientPosition || ""))}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">상대방</label><input data-field="opponentName" value="${escapeHtml(d.opponentName ?? oppP.map((p)=>p.name).join(", "))}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-white" /></div>
              <div class="sm:col-span-3 grid gap-3 sm:grid-cols-2">
                <div><label class="mb-1 block text-slate-400">법원·공소청·경찰 등 기관 (복수 입력)</label>${renderMultiTagInputHtml("courtName", d.courtName ?? (m.courtName || ""), "예: 서울중앙지방법원, 공소청, 서초경찰서 (Enter/쉼표)", sid)}</div>
                <div><label class="mb-1 block text-slate-400">담당부·재판장·주심판사·주임검사·담당수사관 등 (복수 입력)</label>${renderMultiTagInputHtml("courtDepartment", d.courtDepartment ?? (m.courtDepartment || ""), "예: 민사합의 제15부, 주심판사, 주임검사 (Enter/쉼표)", sid)}</div>
              </div>
              <div>
                <label class="mb-1 block text-slate-400">관리번호 (자동 부여)</label>
                <div
                  class="flex h-9 w-full items-center justify-between rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 font-mono text-slate-300"
                  title="시스템이 자동 부여하며 수정할 수 없습니다."
                >
                  <span>${escapeHtml(m.managementNo || "-")}</span>
                  <span class="text-[10px] text-slate-400">수정 불가</span>
                </div>
              </div>
              <div><label class="mb-1 block text-slate-400">수임</label><input data-field="retainingLawyer" value="${escapeHtml(d.retainingLawyer ?? (m.retainingLawyer || ""))}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">수행</label><input data-field="handlingLawyer" value="${escapeHtml(d.handlingLawyer ?? (m.handlingLawyer || ""))}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">보조</label><input data-field="assistantStaff" value="${escapeHtml(d.assistantStaff ?? (m.assistantStaff || ""))}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">담당부서</label><input data-field="assignedDepartment" value="${escapeHtml(d.assignedDepartment ?? (m.assignedDepartment || ""))}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">수임일</label><input data-field="retainedOn" type="date" value="${escapeHtml(d.retainedOn ?? (m.retainedOn || ""))}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">관련사건</label><input data-field="relatedCaseNo" value="${escapeHtml(d.relatedCaseNo ?? (m.relatedCaseNo || ""))}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 font-mono text-white" /></div>
              <div><label class="mb-1 block text-slate-400">특이[결과]</label><input data-field="resultNote" value="${escapeHtml(d.resultNote ?? (m.resultNote || ""))}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">Spare1</label><input data-field="spare1" value="${escapeHtml(d.spare1 ?? (m.spare1 || ""))}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">Spare2</label><input data-field="spare2" value="${escapeHtml(d.spare2 ?? (m.spare2 || ""))}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-white" /></div>
            </div>
          </form>

          ${renderMatterCourtWidgetsHtml(m, entry.courtTab)}

          ${renderMatterStageHistoryHtml(m)}
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/70 px-6 py-3.5">
          <div>
            ${
              entry.confirmDelete
                ? `<div class="flex items-center gap-2"><span class="text-xs text-rose-300">정말 삭제할까요?</span><button type="button" onclick="confirmDeleteMatter('${m.id}')" class="h-9 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white">삭제합니다</button><button type="button" onclick="setDetailConfirmDelete(false, '${sid}')" class="h-9 rounded-lg border border-slate-700 px-2.5 text-xs text-slate-300">취소</button></div>`
                : `<button type="button" onclick="setDetailConfirmDelete(true, '${sid}')" class="h-9 rounded-lg border border-rose-500/40 px-3 text-xs text-rose-300 hover:bg-rose-500/15">사건 삭제</button>`
            }
          </div>
          <div class="flex gap-2">
            <button type="button" onclick="closeDetailModal('${sid}')" class="h-9 rounded-lg border border-slate-700 px-3 text-xs text-slate-300 hover:bg-slate-800">닫기</button>
            <button type="submit" form="modal-edit-matter-form-${sid}" class="h-9 rounded-lg ${entry.draft?.editMode === "stage_transition" ? "bg-indigo-600 hover:bg-indigo-500" : "bg-emerald-600 hover:bg-emerald-500"} px-3.5 text-xs font-semibold text-white">${entry.draft?.editMode === "stage_transition" ? "이전 이력 보존 후 변경 저장" : "변경 저장"}</button>
          </div>
        </div>
      `,
    };
  }

  if (entry.kind === "client") {
    const c = state.clients.find((x) => x.id === entry.id);
    if (!c) return null;
    const isRevealed = Boolean(state.revealedClients[c.id]);
    const linked = getClientLinkedMatters(c);
    const assignedLawyer = getClientAssignedLawyerLabel(c);
    const d = entry.draft || {};
    const valType = d.type ?? c.type;

    return {
      modalKey: `client:${c.id}`,
      maxWidth: "max-w-3xl",
      html: `
        <div data-win-drag-handle="1" class="lv-win-titlebar flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-3.5">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              ${stackBadgeHtml}
              <span class="rounded bg-slate-800 px-2 py-0.5 text-[11px] ${c.type === "corp" ? "text-emerald-300" : "text-slate-300"}">${c.type === "corp" ? "법인" : "개인"}</span>
              <h2 class="text-base font-semibold text-white">${escapeHtml(c.name)}</h2>
              <span class="rounded border border-sky-500/35 bg-sky-500/10 px-2 py-0.5 text-[11px] text-sky-300">담당: ${escapeHtml(assignedLawyer)}</span>
            </div>
            <p class="mt-0.5 text-xs text-slate-400">연락처·주민/사업자번호는 암호화되어 안전하게 보호됩니다.</p>
          </div>
          <div class="flex items-center gap-1.5">
            ${closeAllBtnHtml}
            <button type="button" onclick="hideDetailWindow('${sid}')" title="창 가리기 (하단 바에서 다시 열기)" aria-label="창 가리기" class="rounded-lg px-2 py-1 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white">—</button>
            <button type="button" onclick="closeDetailModal('${sid}')" title="닫기 (ESC)" class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">✕</button>
          </div>
        </div>

        <div data-scroll-key="win-body-${sid}" class="custom-scroll flex-1 space-y-5 overflow-y-auto p-6">
          <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs">
            <div class="space-y-1">
              <p class="text-slate-400">연락처: <strong class="font-mono ${isRevealed ? "text-emerald-300" : "text-white"}">${isRevealed ? escapeHtml(c.phone) : escapeHtml(c.phoneMasked)}</strong></p>
              <p class="text-slate-400">주민/사업자번호: <strong class="font-mono ${isRevealed ? "text-emerald-300" : "text-white"}">${isRevealed ? escapeHtml(c.idNumber) : escapeHtml(c.idMasked)}</strong></p>
            </div>
            <button type="button" onclick="toggleRevealPii('${c.id}')" class="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-emerald-500 hover:text-emerald-300">
              ${isRevealed ? "다시 가리기" : `${LV_ICONS.eye}<span>원문 보기</span>`}
            </button>
          </div>

          <form id="modal-edit-client-form-${sid}" onsubmit="saveClientModalEdit(event, '${c.id}', '${sid}')" class="space-y-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4 text-xs">
            <div class="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 class="text-xs font-semibold text-slate-200">고객 정보 (바로 수정 가능)</h3>
              <span class="text-[11px] text-slate-400">변경 후 하단 ‘암호화 저장’을 누르세요</span>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div><label class="mb-1 block text-slate-400">구분</label><select id="${sid}-mc-type" data-field="type" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"><option value="person" ${valType==="person"?"selected":""}>개인</option><option value="corp" ${valType==="corp"?"selected":""}>법인</option></select></div>
              <div><label class="mb-1 block text-slate-400">성명/법인명 *</label><input data-field="name" required value="${escapeHtml(d.name ?? c.name)}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div><label class="mb-1 block text-slate-400">담당 변호사</label><input data-field="assignedLawyer" value="${escapeHtml(d.assignedLawyer ?? (c.assignedLawyer || ""))}" placeholder="예: 이소속 변호사" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">소속 · 직책</label><input data-field="companyOrTitle" value="${escapeHtml(d.companyOrTitle ?? (c.companyOrTitle || ""))}" placeholder="소속·직책/유입경로" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div><label class="mb-1 block text-slate-400">연락처 (변경 시 입력)</label><input data-field="phone" value="${escapeHtml(d.phone ?? "")}" placeholder="${escapeHtml(isRevealed ? c.phone : c.phoneMasked)}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-white" /></div>
              <div><label class="mb-1 block text-slate-400">식별번호 (변경 시 입력)</label><input data-field="idNumber" value="${escapeHtml(d.idNumber ?? "")}" placeholder="${escapeHtml(isRevealed ? c.idNumber : c.idMasked)}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-white" /></div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div><label class="mb-1 block text-slate-400">이메일</label><input data-field="email" type="email" value="${escapeHtml(d.email ?? (c.email || ""))}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">주소</label><input data-field="address" value="${escapeHtml(d.address ?? (c.address || ""))}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
            </div>
            <div><label class="mb-1 block text-slate-400">메모</label><textarea data-field="memo" rows="3" class="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white">${escapeHtml(d.memo ?? (c.memo || ""))}</textarea></div>
          </form>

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
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/70 px-6 py-3.5">
          <div>
            ${
              entry.confirmDelete
                ? `<div class="flex items-center gap-2"><span class="text-xs text-rose-300">정말 삭제할까요?</span><button type="button" onclick="confirmDeleteClient('${c.id}')" class="h-9 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white">삭제합니다</button><button type="button" onclick="setDetailConfirmDelete(false, '${sid}')" class="h-9 rounded-lg border border-slate-700 px-2.5 text-xs text-slate-300">취소</button></div>`
                : `<button type="button" onclick="setDetailConfirmDelete(true, '${sid}')" class="h-9 rounded-lg border border-rose-500/40 px-3 text-xs text-rose-300 hover:bg-rose-500/15">고객 삭제</button>`
            }
          </div>
          <div class="flex gap-2">
            <button type="button" onclick="closeDetailModal('${sid}')" class="h-9 rounded-lg border border-slate-700 px-3 text-xs text-slate-300 hover:bg-slate-800">닫기</button>
            <button type="submit" form="modal-edit-client-form-${sid}" class="h-9 rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-500">암호화 저장</button>
          </div>
        </div>
      `,
    };
  }

  if (entry.kind === "party") {
    const pName = entry.extra?.partyName || entry.id;
    const saved = state.partyProfiles[pName] || {};
    const relatedMatters = state.matters.filter((m) =>
      m.parties.some((p) => p.name.trim() === pName)
    );
    const roleLabel = entry.extra?.partyPosition || entry.extra?.partyRole || "상대방";
    const d = entry.draft || {};
    const valType = d.type ?? saved.type ?? (pName.includes("주식회사") || pName.includes("(주)") ? "corp" : "person");

    return {
      modalKey: `party:${entry.id}`,
      maxWidth: "max-w-3xl",
      html: `
        <div data-win-drag-handle="1" class="lv-win-titlebar flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-3.5">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              ${stackBadgeHtml}
              <span class="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-amber-300">${escapeHtml(roleLabel)}</span>
              <h2 class="text-base font-semibold text-white">${escapeHtml(pName)}</h2>
              <span class="rounded border border-slate-700 bg-slate-800/70 px-2 py-0.5 text-[10px] text-slate-300">사건 당사자 (미등록 고객)</span>
            </div>
            <p class="mt-0.5 text-xs text-slate-400">당사자 정보를 수정하거나 암호화 고객(의뢰인) DB로 바로 등록할 수 있습니다.</p>
          </div>
          <div class="flex items-center gap-1.5">
            ${closeAllBtnHtml}
            <button type="button" onclick="hideDetailWindow('${sid}')" title="창 가리기 (하단 바에서 다시 열기)" aria-label="창 가리기" class="rounded-lg px-2 py-1 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white">—</button>
            <button type="button" onclick="closeDetailModal('${sid}')" title="닫기 (ESC)" class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">✕</button>
          </div>
        </div>

        <div data-scroll-key="win-body-${sid}" class="custom-scroll flex-1 space-y-5 overflow-y-auto p-6">
          <form id="modal-edit-party-form-${sid}" onsubmit="savePartyModalEdit(event, '${sid}')" class="space-y-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4 text-xs">
            <div class="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 class="text-xs font-semibold text-slate-200">당사자 정보 (바로 수정 가능)</h3>
              <span class="text-[11px] text-slate-400">수정 내용은 연관 사건 당사자에도 반영됩니다</span>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div><label class="mb-1 block text-slate-400">구분</label><select id="${sid}-mp-type" data-field="type" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"><option value="person" ${valType==="person"?"selected":""}>개인</option><option value="corp" ${valType==="corp"?"selected":""}>법인</option></select></div>
              <div><label class="mb-1 block text-slate-400">당사자명 *</label><input data-field="name" required value="${escapeHtml(d.name ?? pName)}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div><label class="mb-1 block text-slate-400">지위 / 역할</label><input data-field="position" value="${escapeHtml(d.position ?? roleLabel)}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">소속 · 직책 / 대리인</label><input data-field="companyOrTitle" value="${escapeHtml(d.companyOrTitle ?? (saved.companyOrTitle || ""))}" placeholder="소속·직책 또는 상대 대리인" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div><label class="mb-1 block text-slate-400">연락처</label><input data-field="phone" value="${escapeHtml(d.phone ?? (saved.phone || ""))}" placeholder="010-0000-0000" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-white" /></div>
              <div><label class="mb-1 block text-slate-400">식별번호 / 사업자번호</label><input data-field="idNumber" value="${escapeHtml(d.idNumber ?? (saved.idNumber || ""))}" placeholder="생년월일 또는 사업자번호" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-white" /></div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div><label class="mb-1 block text-slate-400">이메일</label><input data-field="email" type="email" value="${escapeHtml(d.email ?? (saved.email || ""))}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
              <div><label class="mb-1 block text-slate-400">송달주소</label><input data-field="address" value="${escapeHtml(d.address ?? (saved.address || ""))}" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" /></div>
            </div>
            <div><label class="mb-1 block text-slate-400">메모 / 특이사항</label><textarea data-field="memo" rows="2" class="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white">${escapeHtml(d.memo ?? (saved.memo || ""))}</textarea></div>
          </form>

          <div>
            <p class="mb-2 text-xs font-semibold text-slate-300">관련 사건 (${relatedMatters.length}건)</p>
            <div class="space-y-1.5">
              ${
                relatedMatters.length === 0
                  ? '<p class="text-xs text-slate-500">관련 사건이 없습니다.</p>'
                  : relatedMatters
                      .map((lm) => {
                        const mp = lm.parties.find((p) => p.name.trim() === pName);
                        return `
                    <button type="button" onclick="openDetailModal('matter', '${lm.id}')" class="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-left text-xs hover:border-emerald-500/50">
                      <span><strong class="font-mono text-emerald-300">${escapeHtml(lm.caseNo)}</strong> · ${escapeHtml(lm.title)} <span class="text-slate-500">(${escapeHtml(lm.handlingLawyer || "-")})</span></span>
                      <span class="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">${escapeHtml(mp?.position || mp?.role || "당사자")}</span>
                    </button>`;
                      })
                      .join("")
              }
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/70 px-6 py-3.5">
          <button type="button" onclick="promotePartyToClient('${sid}')" class="rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/20">
            + 고객(의뢰인) DB에 등록
          </button>
          <div class="flex gap-2">
            <button type="button" onclick="closeDetailModal('${sid}')" class="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800">닫기</button>
            <button type="submit" form="modal-edit-party-form-${sid}" class="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500">당사자 정보 저장</button>
          </div>
        </div>
      `,
    };
  }

  // External court-only related matter quick registration modal
  const extCaseNo = entry.extra?.caseNo || entry.id;
  const extCourt = entry.extra?.courtName || "서울중앙지방법원";
  const extRel = entry.extra?.relationLabel || "관련사건";
  const d = entry.draft || {};
  const valSubCat = d.subCategory ?? "민사";
  const valElec = d.isElectronic !== undefined ? d.isElectronic : true;

  return {
    modalKey: `matter_external:${entry.id}`,
    maxWidth: "max-w-2xl",
    html: `
      <div data-win-drag-handle="1" class="lv-win-titlebar flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-3.5">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            ${stackBadgeHtml}
            <span class="rounded bg-sky-500/20 px-2 py-0.5 text-[10px] font-semibold text-sky-300">${escapeHtml(extRel)}</span>
            <span class="font-mono text-xs font-bold text-emerald-400">${escapeHtml(extCaseNo)}</span>
          </div>
          <h2 class="mt-1 text-base font-semibold text-white">미등록 관련사건 · 법원 연동 등록</h2>
          <p class="text-xs text-slate-400">${escapeHtml(extCourt)} 사건을 바로 수정·저장해 내 사건 목록에 등록할 수 있습니다.</p>
        </div>
        <div class="flex items-center gap-1.5">
          ${closeAllBtnHtml}
          <button type="button" onclick="hideDetailWindow('${sid}')" title="창 가리기 (하단 바에서 다시 열기)" aria-label="창 가리기" class="rounded-lg px-2 py-1 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white">—</button>
          <button type="button" onclick="closeDetailModal('${sid}')" class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">✕</button>
        </div>
      </div>

      <div data-scroll-key="win-body-${sid}" class="custom-scroll flex-1 overflow-y-auto p-6">
        <form id="modal-edit-ext-matter-form-${sid}" onsubmit="saveExternalMatterFromModal(event, '${sid}')" class="space-y-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4 text-xs">
          <div class="grid gap-3 sm:grid-cols-2">
            <div><label class="mb-1 block text-slate-400">사건번호 *</label><input data-field="caseNo" required value="${escapeHtml(d.caseNo ?? extCaseNo)}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 font-mono text-white" /></div>
            <div><label class="mb-1 block text-slate-400">사건명 *</label><input data-field="title" required value="${escapeHtml(d.title ?? `${extCaseNo} ${extRel}`)}" class="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-white" /></div>
            <div><label class="mb-1 block text-slate-400">법원·공소청·경찰 등 기관 (복수 입력)</label>${renderMultiTagInputHtml("courtName", d.courtName ?? extCourt, "예: 서울중앙지방법원, 공소청 (Enter/쉼표)", sid)}</div>
            <div><label class="mb-1 block text-slate-400">담당부·재판장·주심판사·주임검사·담당수사관 등 (복수 입력)</label>${renderMultiTagInputHtml("courtDepartment", d.courtDepartment ?? "", "예: 민사제1부, 주심판사, 주임검사 (Enter/쉼표)", sid)}</div>
            <div><label class="mb-1 block text-slate-400">소분류 / 소송방식</label><div class="flex gap-2"><select id="${sid}-em-subcat" data-field="subCategory" class="h-9 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2 text-white">${["민사","상사","형사","가사","행정","기타"].map((s)=>`<option value="${s}" ${valSubCat===s?"selected":""}>${s}</option>`).join("")}</select><select id="${sid}-em-elec" data-field="isElectronic" class="h-9 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2 text-white"><option value="elec" ${valElec?"selected":""}>전자소송</option><option value="paper" ${!valElec?"selected":""}>종이소송</option></select></div></div>
            <div><label class="mb-1 block text-slate-400">의뢰인 / 상대방</label><div class="grid grid-cols-2 gap-1.5"><input data-field="clientName" value="${escapeHtml(d.clientName ?? "")}" placeholder="의뢰인" class="h-9 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-white" /><input data-field="opponentName" value="${escapeHtml(d.opponentName ?? "")}" placeholder="상대방" class="h-9 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-white" /></div></div>
          </div>
        </form>
      </div>

      <div class="flex items-center justify-end gap-2 border-t border-slate-800 bg-slate-950/70 px-6 py-3.5">
        <button type="button" onclick="closeDetailModal('${sid}')" class="h-9 rounded-lg border border-slate-700 px-3 text-xs text-slate-300 hover:bg-slate-800">닫기</button>
        <button type="submit" form="modal-edit-ext-matter-form-${sid}" class="h-9 rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-500">사건 목록에 등록</button>
      </div>
    `,
  };
}

function attachWindowPointerBehaviors(winEl, stackId) {
  const dirs = ["n", "s", "e", "w", "nw", "ne", "se", "sw"];
  dirs.forEach((dir) => {
    const handle = document.createElement("div");
    handle.className = `lv-win-resize-handle lv-win-resize-${dir}`;
    handle.dataset.resizeDir = dir;
    handle.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const entry = getDetailModalEntry(stackId);
      if (!entry) return;
      window.focusDetailWindow(stackId);
      const startX = e.clientX;
      const startY = e.clientY;
      const startRect = { ...entry.rect };
      document.body.classList.add("lv-window-dragging");

      const onMove = (mv) => {
        const vw = window.innerWidth || 1280;
        const vh = window.innerHeight || 800;
        const nextRect = resizePreviewWindowRect(
          startRect,
          dir,
          mv.clientX - startX,
          mv.clientY - startY,
          vw,
          vh
        );
        entry.rect = nextRect;
        applyWindowRectToDom(winEl, nextRect);
      };
      const onUp = () => {
        document.body.classList.remove("lv-window-dragging");
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
    winEl.appendChild(handle);
  });

  winEl.addEventListener("pointerdown", (e) => {
    const entry = getDetailModalEntry(stackId);
    if (!entry) return;
    if (state.activeWindowId !== stackId) {
      window.focusDetailWindow(stackId);
    }
    const dragBar = e.target.closest("[data-win-drag-handle]");
    if (!dragBar) return;
    if (e.target.closest("button, a, input, select, textarea, [role='button']")) return;
    if (e.button !== 0) return;

    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const startRect = { ...entry.rect };
    document.body.classList.add("lv-window-dragging");

    const onMove = (mv) => {
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      const nextRect = clampWindowPosition(
        {
          x: startRect.x + (mv.clientX - startX),
          y: startRect.y + (mv.clientY - startY),
          w: startRect.w,
          h: startRect.h,
        },
        vw,
        vh
      );
      entry.rect = nextRect;
      applyWindowRectToDom(winEl, nextRect);
    };
    const onUp = () => {
      document.body.classList.remove("lv-window-dragging");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  });
}

function appendDetailModalLayer(entry) {
  const root = document.getElementById("detail-modal-stack-root");
  if (!root || !entry) return;
  const idx = state.detailModalStack.findIndex((e) => e.stackId === entry.stackId);
  const total = state.detailModalStack.length;
  const rendered = getLayerCardHtml(entry, idx, total);
  if (!rendered) {
    closeDetailModal(entry.stackId);
    return;
  }
  const winEl = document.createElement("div");
  winEl.className = "lv-floating-window";
  winEl.dataset.stackId = entry.stackId;
  winEl.setAttribute("role", "dialog");
  winEl.setAttribute("aria-modal", "false");
  applyWindowRectToDom(winEl, entry.rect);
  winEl.style.zIndex = String(entry.zIndex || 62);

  const card = document.createElement("div");
  card.setAttribute("data-detail-card", "1");
  card.dataset.modalKey = rendered.modalKey;
  card.className = "custom-scroll flex h-full w-full flex-col overflow-hidden";
  card.innerHTML = rendered.html;
  winEl.appendChild(card);
  attachWindowPointerBehaviors(winEl, entry.stackId);
  root.appendChild(winEl);
  enhanceCustomDropdowns(winEl);
}

function rerenderDetailModalLayer(stackId) {
  preserveScrollPositions(() => {
    const entry = getDetailModalEntry(stackId);
    const root = document.getElementById("detail-modal-stack-root");
    const layer = root?.querySelector(`[data-stack-id="${stackId}"]`);
    if (!entry || !layer) return;

    captureLayerDraft(stackId);
    const idx = state.detailModalStack.findIndex((e) => e.stackId === stackId);
    const total = state.detailModalStack.length;
    const rendered = getLayerCardHtml(entry, idx, total);
    if (!rendered) {
      closeDetailModal(stackId);
      return;
    }
    const card = layer.querySelector("[data-detail-card]");
    if (!card) return;
    card.dataset.modalKey = rendered.modalKey;
    card.className = "custom-scroll flex h-full w-full flex-col overflow-hidden";
    card.innerHTML = rendered.html;
    enhanceCustomDropdowns(layer);
    updateStackBadges();
  });
}

function rerenderDetailLayersMatching(kind, id = null) {
  state.detailModalStack
    .filter((e) => e.kind === kind && (id === null || e.id === id))
    .forEach((e) => rerenderDetailModalLayer(e.stackId));
}

window.navigateMatterModal = function (delta, stackId) {
  const entry = getDetailModalEntry(stackId);
  if (!entry || entry.kind !== "matter") return;
  const filtered = getFilteredMatters();
  const idx = filtered.findIndex((m) => m.id === entry.id);
  const next = filtered[idx + delta];
  if (next) {
    entry.id = next.id;
    entry.confirmDelete = false;
    entry.showAddHearing = false;
    entry.draft = null;
    state.selectedMatterId = next.id;
    rerenderDetailModalLayer(entry.stackId);
  }
};

window.setDetailEditing = function () {};

window.setDetailConfirmDelete = function (on, stackId) {
  const entry = getDetailModalEntry(stackId);
  if (!entry) return;
  entry.confirmDelete = on;
  rerenderDetailModalLayer(entry.stackId);
};

window.toggleModalAddHearing = function (stackId) {
  const entry = getDetailModalEntry(stackId);
  if (!entry) return;
  entry.showAddHearing = !entry.showAddHearing;
  rerenderDetailModalLayer(entry.stackId);
};

window.addModalHearing = function (e, matterId, stackId) {
  e.preventDefault();
  const m = state.matters.find((x) => x.id === matterId);
  if (!m) return;
  const form = e.target;
  const hType = form.querySelector('[data-hfield="type"]')?.value.trim();
  const hDate = form.querySelector('[data-hfield="date"]')?.value;
  const hTime = form.querySelector('[data-hfield="time"]')?.value || "10:00";
  const hRoom = form.querySelector('[data-hfield="room"]')?.value.trim() || "법정 미정";
  if (!hType || !hDate) return;
  m.hearings.push({
    id: `h_man_${Date.now()}`,
    hearingType: hType,
    scheduledAt: `${hDate}T${hTime}:00+09:00`,
    courtroom: hRoom,
    source: "직접 입력",
    changeState: "confirmed",
  });
  const entry = getDetailModalEntry(stackId);
  if (entry) entry.showAddHearing = false;
  appendAudit("HEARING_CREATE", `${m.caseNo} ${hType}`);
  showToast("✓ 기일이 추가되었습니다.");
  rerenderDetailLayersMatching("matter", matterId);
  if (state.activeTab === "matters") patchMattersWorkspace();
};

window.deleteModalHearing = function (matterId, hearingId) {
  const m = state.matters.find((x) => x.id === matterId);
  if (!m) return;
  m.hearings = m.hearings.filter((h) => h.id !== hearingId);
  appendAudit("HEARING_DELETE", `${m.caseNo}`);
  showToast("✓ 기일이 삭제되었습니다.");
  rerenderDetailLayersMatching("matter", matterId);
  if (state.activeTab === "matters") patchMattersWorkspace();
};

window.setModalMatterEditMode = function (stackId, mode) {
  const entry = getDetailModalEntry(stackId);
  if (!entry) return;
  const form = document.getElementById(`modal-edit-matter-form-${stackId}`);
  if (form) {
    flushMultiTagInputs(form);
    entry.draft = entry.draft || {};
    form.querySelectorAll("[data-field]").forEach((el) => {
      const k = el.getAttribute("data-field");
      if (k) entry.draft[k] = el.value;
    });
  }
  const nextMode = mode === "stage_transition" ? "stage_transition" : "correction";
  entry.draft = entry.draft || {};
  entry.draft.editMode = nextMode;
  const modeInp = form?.querySelector('[data-field="editMode"]');
  if (modeInp) modeInp.value = nextMode;
  rerenderDetailModalLayer(stackId);
};

window.setModalTransitionPreset = function (stackId, label) {
  const entry = getDetailModalEntry(stackId);
  if (!entry) return;
  entry.draft = entry.draft || {};
  entry.draft.transitionType = label;
  const form = document.getElementById(`modal-edit-matter-form-${stackId}`);
  const inp = form?.querySelector('[data-field="transitionType"]');
  if (inp) inp.value = label;
  rerenderDetailModalLayer(stackId);
};

window.saveMatterModalEdit = function (e, matterId, stackId) {
  e.preventDefault();
  const m = state.matters.find((x) => x.id === matterId);
  if (!m) return;
  const form = e.target;
  flushMultiTagInputs(form);
  const f = (field) => form.querySelector(`[data-field="${field}"]`)?.value;

  const editMode = f("editMode") === "stage_transition" ? "stage_transition" : "correction";
  const prevSnapshot = {
    caseNo: m.caseNo || "",
    courtName: m.courtName || "",
    courtDepartment: m.courtDepartment || "",
    resultNote: m.resultNote || "",
  };

  const rawCase = (f("caseNo") || "").trim();
  if (rawCase) {
    const parsed = parseCaseNumber(rawCase);
    m.caseNo = parsed?.caseNoNormalized || rawCase;
  }
  m.title = (f("title") || "").trim() || m.title;
  m.subCategory = f("subCategory") || m.subCategory;
  m.isElectronic = f("isElectronic") === "elec";
  const cName = (f("clientName") || "").trim();
  const cPos = (f("clientPosition") || "").trim();
  upsertMatterParty(m, "의뢰인", cName, cPos);
  m.clientPosition = cPos;
  upsertMatterParty(m, "상대방", (f("opponentName") || "").trim(), "피고");
  m.courtName = formatMultiTags(f("courtName") || "");
  m.courtDepartment = formatMultiTags(f("courtDepartment") || "");
  m.retainingLawyer = (f("retainingLawyer") || "").trim();
  m.handlingLawyer = (f("handlingLawyer") || "").trim();
  m.assistantStaff = (f("assistantStaff") || "").trim();
  m.assignedDepartment = (f("assignedDepartment") || "").trim();
  m.retainedOn = f("retainedOn") || "";
  m.relatedCaseNo = (f("relatedCaseNo") || "").trim();
  m.resultNote = (f("resultNote") || "").trim();
  m.spare1 = (f("spare1") || "").trim();
  m.spare2 = (f("spare2") || "").trim();

  if (editMode === "stage_transition") {
    m.stageHistories = m.stageHistories || [];
    const curUser = getActivePersona();
    m.stageHistories.unshift({
      id: `sh_${Date.now()}`,
      transitionType: (f("transitionType") || "").trim() || "사건 단계·관할 변경",
      transitionDate: f("transitionDate") || "2026-12-11",
      prevCaseNo: prevSnapshot.caseNo,
      prevCourtName: prevSnapshot.courtName,
      prevCourtDepartment: prevSnapshot.courtDepartment,
      prevResultNote: prevSnapshot.resultNote,
      nextCaseNo: m.caseNo,
      nextCourtName: m.courtName,
      nextCourtDepartment: m.courtDepartment,
      memo: (f("transitionNote") || "").trim(),
      changedByName: curUser?.name || "윤진주 부장",
      createdAt: new Date().toISOString(),
    });
  }

  const entry = getDetailModalEntry(stackId);
  if (entry) entry.draft = null;
  const card = form.closest("[data-detail-card]");
  if (card) delete card.dataset.modalKey;

  appendAudit(editMode === "stage_transition" ? "MATTER_STAGE_TRANSITION" : "MATTER_UPDATE", `${m.caseNo}`);
  showToast(
    editMode === "stage_transition"
      ? `✓ 이전 이력을 보존하고 ${m.caseNo}로 단계 변경했습니다.`
      : `✓ ${m.caseNo} 사건 정보가 정정되었습니다.`
  );
  rerenderDetailLayersMatching("matter", matterId);
  if (state.activeTab === "matters") patchMattersWorkspace();
  else if (state.activeTab === "dashboard") patchDashboardResults();
};

window.saveClientModalEdit = function (e, clientId, stackId) {
  e.preventDefault();
  const c = state.clients.find((x) => x.id === clientId);
  if (!c) return;
  const form = e.target;
  const f = (field) => form.querySelector(`[data-field="${field}"]`)?.value;

  c.type = f("type") || c.type;
  c.name = (f("name") || "").trim() || c.name;
  c.assignedLawyer = (f("assignedLawyer") || "").trim();
  c.companyOrTitle = (f("companyOrTitle") || "").trim();
  c.email = (f("email") || "").trim();
  c.address = (f("address") || "").trim();
  const newPhone = (f("phone") || "").trim();
  const newId = (f("idNumber") || "").trim();
  if (newPhone && !newPhone.includes("*")) {
    c.phone = newPhone;
    c.phoneMasked = maskPhone(newPhone);
  }
  if (newId && !newId.includes("*")) {
    c.idNumber = newId;
    c.idMasked = maskIdNumber(newId);
  }
  c.memo = (f("memo") || "").trim();

  const entry = getDetailModalEntry(stackId);
  if (entry) entry.draft = null;
  const card = form.closest("[data-detail-card]");
  if (card) delete card.dataset.modalKey;

  appendAudit("CLIENT_UPDATE", `${c.name}`);
  showToast(`✓ ${c.name} 고객 정보가 수정되었습니다.`);
  rerenderDetailLayersMatching("client", clientId);
  if (state.activeTab === "clients") renderApp();
};

window.savePartyModalEdit = function (e, stackId) {
  e.preventDefault();
  const entry = getDetailModalEntry(stackId);
  if (!entry) return;
  const oldName = entry.extra?.partyName || entry.id;
  const form = e.target;
  const f = (field) => form.querySelector(`[data-field="${field}"]`)?.value;

  const newName = (f("name") || "").trim() || oldName;
  const newPos = (f("position") || "").trim();
  const profile = {
    type: f("type") || "person",
    name: newName,
    position: newPos,
    companyOrTitle: (f("companyOrTitle") || "").trim(),
    phone: (f("phone") || "").trim(),
    idNumber: (f("idNumber") || "").trim(),
    email: (f("email") || "").trim(),
    address: (f("address") || "").trim(),
    memo: (f("memo") || "").trim(),
  };

  if (oldName !== newName) delete state.partyProfiles[oldName];
  state.partyProfiles[newName] = profile;

  state.matters.forEach((m) => {
    m.parties.forEach((p) => {
      if (p.name.trim() === oldName) {
        p.name = newName;
        if (newPos) p.position = newPos;
      }
    });
  });

  entry.id = newName;
  entry.extra.partyName = newName;
  if (newPos) entry.extra.partyPosition = newPos;
  entry.draft = null;
  const card = form.closest("[data-detail-card]");
  if (card) delete card.dataset.modalKey;

  appendAudit("PARTY_UPDATE", `${newName}`);
  showToast(`✓ ${newName} 당사자 정보가 저장되었습니다.`);
  rerenderDetailModalLayer(stackId);
  state.detailModalStack
    .filter((layer) => layer.kind === "matter")
    .forEach((layer) => rerenderDetailModalLayer(layer.stackId));
  if (state.activeTab === "matters") patchMattersWorkspace();
};

window.promotePartyToClient = function (stackId) {
  const entry = getDetailModalEntry(stackId);
  const root = document.getElementById("detail-modal-stack-root");
  const layer = root?.querySelector(`[data-stack-id="${stackId}"]`);
  const form = layer?.querySelector(`#modal-edit-party-form-${stackId}`);
  if (!entry || !form) return;
  const f = (field) => form.querySelector(`[data-field="${field}"]`)?.value;
  const name = (f("name") || "").trim() || entry.extra?.partyName || entry.id;
  const phone = (f("phone") || "").trim() || "010-0000-0000";
  const idNumber = (f("idNumber") || "").trim() || "900101-1000000";

  const existing = state.clients.find((c) => c.name.trim() === name);
  let targetClientId = existing?.id;
  if (!existing) {
    targetClientId = `c_${Date.now()}`;
    state.clients.unshift({
      id: targetClientId,
      type: f("type") || "person",
      name,
      assignedLawyer: "이소속 변호사",
      companyOrTitle: (f("companyOrTitle") || "").trim(),
      phone,
      phoneMasked: maskPhone(phone),
      email: (f("email") || "").trim(),
      address: (f("address") || "").trim(),
      idNumber,
      idMasked: maskIdNumber(idNumber),
      memo: (f("memo") || "").trim() || "사건 당사자에서 등록됨",
    });
    appendAudit("CLIENT_CREATE", `${name} (당사자 전환)`);
  }

  entry.kind = "client";
  entry.id = targetClientId;
  entry.draft = null;
  const card = layer.querySelector("[data-detail-card]");
  if (card) delete card.dataset.modalKey;
  showToast(`✓ ${name} 고객 DB 등록 및 암호화 완료`);
  rerenderDetailModalLayer(stackId);
  if (state.activeTab === "clients") renderApp();
};

window.saveExternalMatterFromModal = function (e, stackId) {
  e.preventDefault();
  const entry = getDetailModalEntry(stackId);
  const form = e.target;
  flushMultiTagInputs(form);
  const f = (field) => form.querySelector(`[data-field="${field}"]`)?.value;
  const rawCase = (f("caseNo") || "").trim();
  const parsed = parseCaseNumber(rawCase);
  const caseNo = parsed?.caseNoNormalized || rawCase;
  const newMatterId = `m_${Date.now()}`;
  const cName = (f("clientName") || "").trim() || "미지정 의뢰인";
  const oppName = (f("opponentName") || "").trim();

  const autoMgmtNo = generateNextManagementNo();
  state.matters.unshift({
    id: newMatterId,
    externalKey: autoMgmtNo,
    caseNo,
    courtName: formatMultiTags(f("courtName") || "") || "서울중앙지방법원",
    courtDepartment: formatMultiTags(f("courtDepartment") || ""),
    title: (f("title") || "").trim() || `${caseNo} 관련사건`,
    subCategory: f("subCategory") || "민사",
    isElectronic: f("isElectronic") === "elec",
    status: "active",
    leadLawyerId: state.activePersonaId === "u1" ? "u2" : state.activePersonaId,
    clientPosition: "원고",
    retainingLawyer: "김정의",
    handlingLawyer: "이소속",
    assistantStaff: "윤진주",
    assignedDepartment: "송무팀",
    registeredAt: new Date().toISOString().slice(0, 10),
    registeredByName: getActivePersona().name,
    retainedOn: new Date().toISOString().slice(0, 10),
    managementNo: autoMgmtNo,
    relatedCaseNo: "",
    resultNote: "",
    spare1: "",
    spare2: "",
    parties: [
      { name: cName, role: "의뢰인", position: "원고" },
      ...(oppName ? [{ name: oppName, role: "상대방", position: "피고" }] : []),
    ],
    hearings: [],
    syncLogs: [],
  });

  if (entry) {
    entry.kind = "matter";
    entry.id = newMatterId;
    entry.draft = null;
    const card = form.closest("[data-detail-card]");
    if (card) delete card.dataset.modalKey;
    rerenderDetailModalLayer(stackId);
  }
  appendAudit("MATTER_CREATE", `${caseNo} (관련사건 등록)`);
  showToast(`✓ ${caseNo} 사건이 등록되었습니다.`);
  if (state.activeTab === "matters") patchMattersWorkspace();
};

window.triggerAckNewButton = function (e, kind, matterId, itemId) {
  if (e && typeof e.stopPropagation === "function") e.stopPropagation();
  const key = `${kind}:${itemId}`;
  state.ackAnimating = state.ackAnimating || {};
  if (state.ackAnimating[key]) return;
  state.ackAnimating[key] = "checked";

  const escapedKey = typeof CSS !== "undefined" && CSS.escape ? CSS.escape(key) : key.replace(/"/g, '\\"');
  const findButtons = () => document.querySelectorAll(`[data-ack-btn="${escapedKey}"]`);

  findButtons().forEach((btn) => {
    btn.classList.add("is-checked");
    btn.setAttribute("disabled", "true");
    btn.innerHTML = `${LV_ICONS.check}<span>Checked</span>`;
  });

  setTimeout(() => {
    if (!state.ackAnimating) state.ackAnimating = {};
    state.ackAnimating[key] = "exiting";
    findButtons().forEach((btn) => btn.classList.add("is-exiting"));
  }, 540);

  setTimeout(() => {
    if (state.ackAnimating) delete state.ackAnimating[key];
    if (kind === "delivery") {
      window.ackDemoDelivery(matterId, itemId);
    } else {
      window.ackDemoHearing(matterId, itemId);
    }
  }, 800);
};

window.ackDemoHearing = function (matterId, hearingId) {
  const m = state.matters.find((x) => x.id === matterId);
  const h = m?.hearings.find((x) => x.id === hearingId);
  if (!h) return;
  h.changeState = "confirmed";
  appendAudit("COURT_HEARING_ACK", `${m.caseNo} ${h.hearingType}`);
  showToast(`✓ ${m.caseNo} ${h.hearingType} 기일을 확인했습니다.`);
  rerenderDetailLayersMatching("matter", matterId);
  if (state.activeTab === "matters") {
    patchMattersWorkspace();
  } else if (state.activeTab === "dashboard") {
    patchDashboardResults();
  } else {
    renderApp();
  }
};

window.simulateCourtSync = function (matterId, itemLabel = "") {
  const m = state.matters.find((x) => x.id === matterId);
  if (!m) return;
  const nowIso = new Date().toISOString();
  m.lastCourtSyncedAt = nowIso;
  m.courtSyncStatus = "success";
  state.courtSync.lastSyncAt = nowIso;

  (m.hearings || []).forEach((h) => {
    h.lastSyncedAt = nowIso;
  });
  (m.deliveries || []).forEach((d) => {
    d.lastSyncedAt = nowIso;
  });
  (m.progressEvents || []).forEach((p) => {
    p.lastSyncedAt = nowIso;
  });
  (m.relatedCases || []).forEach((rc) => {
    rc.lastSyncedAt = nowIso;
  });
  if (m.courtBasic) {
    m.courtBasic.lastSyncedAt = nowIso;
  }

  if (!itemLabel) {
    m.hearings.push({
      id: `h_sync_${Date.now()}`,
      hearingType: "선고기일 (신규 동기화)",
      scheduledAt: "2027-01-22T10:00:00+09:00",
      courtroom: "서관 405호 법정",
      source: "법원 API",
      changeState: "new",
      note: "방금 동기화로 신규 지정 감지",
      lastSyncedAt: nowIso,
    });
  }
  m.progressEvents = m.progressEvents || [];
  m.progressEvents.unshift({
    id: `ps_${Date.now()}`,
    date: "2026-12-11",
    cat: "brief",
    content: itemLabel ? `전자소송 동기화 (${itemLabel}) — 최신 정보 반영 완료` : "법원 API 실시간 조회 — 최신 진행내역·기일 반영 완료",
    actor: "대법원 나의사건검색",
    result: "동기화 완료",
    lastSyncedAt: nowIso,
  });
  m.syncLogs = m.syncLogs || [];
  m.syncLogs.unshift({
    status: "성공",
    detail: itemLabel ? `${itemLabel} 동기화 완료` : "신규 기일 1건 및 진행내역 반영",
    time: "방금 전",
  });
  appendAudit("COURT_HEARING_SYNC", `${m.caseNo}${itemLabel ? ` (${itemLabel})` : ""} 전자소송 동기화`);
  showToast(`✓ ${m.caseNo}${itemLabel ? ` (${itemLabel})` : ""} 전자소송 동기화 완료`);
  rerenderDetailLayersMatching("matter", matterId);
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
      (m.hearings || []).forEach((h) => { h.lastSyncedAt = nowIso; });
      (m.deliveries || []).forEach((d) => { d.lastSyncedAt = nowIso; });
      (m.progressEvents || []).forEach((p) => { p.lastSyncedAt = nowIso; });
      (m.relatedCases || []).forEach((rc) => { rc.lastSyncedAt = nowIso; });
      if (m.courtBasic) m.courtBasic.lastSyncedAt = nowIso;
      if (idx === 0) {
        m.progressEvents = m.progressEvents || [];
        m.progressEvents.unshift({
          id: `sync_ev_${Date.now()}`,
          date: "2026-12-11",
          cat: "brief",
          content: "상대방 추가 증거자료 제출 (실시간 동기화 감지)",
          actor: "피고 소송대리인",
          result: "신규 감지",
          lastSyncedAt: nowIso,
        });
      }
    });

    state.courtSync.isSyncing = false;
    state.courtSync.syncProgress = 100;
    state.courtSync.lastSyncAt = nowIso;
    state.courtSync.selectedMatterIds = {};
    state.courtSync.history.unshift({
      id: `cs_${Date.now()}`,
      time: `오늘 ${kstClock}`,
      provider: "대법원 전자소송 연동",
      summary: `${targets.length}건 동기화 완료 (기일·진행·송달 최신화)`,
      status: "성공",
    });

    appendAudit("COURT_SYNC_ALL", `접근 사건 ${targets.length}건 일괄 동기화`);
    showToast(`✓ 법원 사건 ${targets.length}건 동기화 완료 (최근 시각: 방금 전)`);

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
  showToast(`✓ "${d.docName}" 전자송달을 확인했습니다.`);
  rerenderDetailLayersMatching("matter", matterId);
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

window.setModalCourtTab = function (tab, triggerEl) {
  const layer = triggerEl?.closest?.("[data-stack-id]");
  const stackId = layer?.getAttribute("data-stack-id");
  const entry = stackId ? getDetailModalEntry(stackId) : null;
  if (entry && entry.kind === "matter") {
    entry.courtTab = tab || "snapshot";
    rerenderDetailModalLayer(entry.stackId);
    return;
  }
  state.courtSync.modalCourtTab = tab || "snapshot";
  const top = getTopDetailModal();
  if (top?.kind === "matter") rerenderDetailModalLayer(top.stackId);
  else if (state.activeTab === "matterDetail") renderApp();
};

window.toggleMatterBatchSelect = function (matterId, checked) {
  if (checked) state.courtSync.selectedMatterIds[matterId] = true;
  else delete state.courtSync.selectedMatterIds[matterId];
  patchMattersSyncWidget();
};

window.toggleAllMatterBatchSelect = function (checked) {
  const rows = paginateList(getFilteredMatters(), state.matterPage, LIST_PAGE_SIZE).items;
  if (checked) {
    rows.forEach((m) => {
      state.courtSync.selectedMatterIds[m.id] = true;
    });
  } else {
    rows.forEach((m) => {
      delete state.courtSync.selectedMatterIds[m.id];
    });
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
    showToast(`${c?.name || "고객"} 개인정보 원문이 표시되었습니다.`);
  }
  rerenderDetailLayersMatching("client", clientId);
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
    showToast(`목록 전체 ${rows.length}명 PII가 복호화되었습니다.`);
  }
  rerenderDetailLayersMatching("client");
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

window.openCaptureGuideModal = function () {
  const modal = document.getElementById("capture-guide-modal");
  if (!modal) return;
  modal.classList.remove("hidden");
};

window.closeCaptureGuideModal = function () {
  const modal = document.getElementById("capture-guide-modal");
  if (!modal) return;
  modal.classList.add("hidden");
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
  state.auditPage = 1;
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
function syncSearchActiveHighlight(shouldScroll = true) {
  const container = document.getElementById("search-modal-results");
  if (!container) return;
  const buttons = container.querySelectorAll(".search-hit-btn");
  buttons.forEach((btn, idx) => {
    const active = idx === state.searchActiveIdx;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
    if (active && shouldScroll) {
      btn.scrollIntoView({ block: "nearest" });
    }
  });
}

function activateSearchHit(idx) {
  const hit = state.searchHits[idx];
  if (!hit) return;
  closeSearchModal();
  if (hit.type === "matter") {
    window.openDetailModal("matter", hit.id);
  } else {
    window.openDetailModal("client", hit.id);
  }
}

function runDemoSearch(raw) {
  const q = String(raw || "").trim();
  const container = document.getElementById("search-modal-results");
  if (!q) {
    state.searchHits = [];
    state.searchActiveIdx = -1;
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

  state.searchHits = hits;
  if (hits.length === 0) {
    state.searchActiveIdx = -1;
    container.innerHTML = `<p class="px-3 py-6 text-center text-xs text-slate-500">일치하는 접근 가능 데이터가 없습니다.</p>`;
    return;
  }

  state.searchActiveIdx = 0;
  container.innerHTML = hits
    .map(
      (h, idx) => `
    <button type="button" role="option" aria-selected="${idx === 0 ? "true" : "false"}" data-hit-idx="${idx}" class="search-hit-btn flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${idx === 0 ? "is-active" : "hover:bg-slate-800"}" data-type="${h.type}" data-id="${h.id}">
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
    const idx = Number(btn.getAttribute("data-hit-idx"));
    btn.addEventListener("mouseenter", () => {
      if (Number.isInteger(idx) && state.searchActiveIdx !== idx) {
        state.searchActiveIdx = idx;
        syncSearchActiveHighlight(false);
      }
    });
    btn.addEventListener("click", () => {
      activateSearchHit(idx);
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
  state.searchHits = [];
  state.searchActiveIdx = -1;
}

// ==========================================
// Fast Intake Modal
// ==========================================
window.openIntakeModal = function () {
  const modal = document.getElementById("intake-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  if (typeof enhanceCustomDropdowns === "function") enhanceCustomDropdowns(modal);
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
  box.innerHTML = `<strong class="inline-flex items-center gap-1">${LV_ICONS.alertTriangle}<span>이해충돌 주의 감지:</span></strong> 기존 수임 사건 당사자와 유사합니다 → ${escapeHtml(matches.join(", "))}`;
  box.classList.remove("hidden");
}

// ==========================================
// Feedback Drawer, Region Capture & Threaded Replies
// ==========================================
const SCREEN_LABELS = {
  general: "전체 컨셉",
  matters: "사건관리/로탑25열",
  clients: "고객/PII",
  dashboard: "최근/기일",
  search: "통합검색",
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
      getTopDetailModal()?.kind === "matter") &&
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
    if (nEl) nEl.value = saved.nickname || DEFAULT_FEEDBACK_NICKNAME;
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
  preserveScrollPositions(() => {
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
          <span class="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded bg-slate-950/85 px-1.5 py-0.5 text-[10px] text-slate-300 group-hover:text-emerald-300">
            ${LV_ICONS.search}<span>크게 보기 / 댓글</span>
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
          class="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 hover:underline"
        >
          ${LV_ICONS.messageSquare}<span>댓글 달기 (${thread.replies.length})</span>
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
              value="${escapeHtml(saved.nickname || DEFAULT_FEEDBACK_NICKNAME)}"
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
  });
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
  if (sel) {
    sel.value = getCurrentScreenKey();
    syncCustomDropdownLabel(sel);
  }
  const drawer = document.getElementById("feedback-drawer");
  drawer.classList.remove("hidden");
  drawer.classList.add("flex");
  enhanceCustomDropdowns(drawer);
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
  const ccScreenSel = document.getElementById("cc-screen");
  if (ccScreenSel) {
    ccScreenSel.value = getCurrentScreenKey();
    syncCustomDropdownLabel(ccScreenSel);
  }
  const composerEl = document.getElementById("capture-composer");
  if (composerEl) enhanceCustomDropdowns(composerEl);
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
// User-Controlled Preview Theme (Light / Dark / System)
// ==========================================
const PREVIEW_THEME_STORAGE_KEY = "lv-office-preview-theme";

function getPreviewThemePreference() {
  try {
    const saved = window.localStorage.getItem(PREVIEW_THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark" || saved === "system") {
      return saved;
    }
  } catch {
    // Ignore restricted storage
  }
  return "system";
}

function resolvePreviewEffectiveTheme(pref) {
  if (pref === "light") return "light";
  if (pref === "dark") return "dark";
  return window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function syncPreviewThemeUI(pref, effective) {
  const r = document.documentElement;
  r.classList.toggle("lv-light", effective === "light");
  r.classList.toggle("dark", effective === "dark");
  r.dataset.theme = effective;
  r.style.colorScheme = effective;

  document
    .querySelectorAll("#theme-switcher [data-theme-choice]")
    .forEach((btn) => {
      const choice = btn.getAttribute("data-theme-choice");
      const isSelected = choice === pref;
      btn.setAttribute("aria-checked", isSelected ? "true" : "false");
      btn.classList.toggle("is-active", isSelected);
    });
}

window.setPreviewTheme = function (pref, announce = true) {
  const normalized =
    pref === "light" || pref === "dark" || pref === "system" ? pref : "system";
  try {
    window.localStorage.setItem(PREVIEW_THEME_STORAGE_KEY, normalized);
  } catch {
    // Ignore storage error
  }
  const effective = resolvePreviewEffectiveTheme(normalized);
  syncPreviewThemeUI(normalized, effective);
  if (announce && typeof showToast === "function") {
    const label =
      normalized === "light"
        ? "라이트 모드"
        : normalized === "dark"
          ? "다크 모드"
          : "시스템 설정 따름";
    showToast(`✓ 화면 테마: ${label}`);
  }
};

function initPreviewTheme() {
  const pref = getPreviewThemePreference();
  syncPreviewThemeUI(pref, resolvePreviewEffectiveTheme(pref));
  if (window.matchMedia) {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", () => {
      if (getPreviewThemePreference() === "system") {
        syncPreviewThemeUI("system", resolvePreviewEffectiveTheme("system"));
      }
    });
  }
}

// ==========================================
// Custom Dropdown Widget Engine (Zero OS <select> Popups)
// ==========================================
let activeCustomDropdown = null; // { selectEl, triggerBtn, menuEl, activeIdx }
let dropdownGlobalListenersBound = false;

function getSelectTriggerLabel(selectEl) {
  const opt = selectEl.options[selectEl.selectedIndex];
  return opt ? opt.textContent.trim() : "";
}

function syncCustomDropdownLabel(selectEl) {
  if (!selectEl || !selectEl._lvTriggerBtn) return;
  const labelSpan = selectEl._lvTriggerBtn.querySelector(".lv-select-label");
  if (labelSpan) labelSpan.textContent = getSelectTriggerLabel(selectEl);
}

function positionCustomDropdownMenu() {
  if (!activeCustomDropdown) return;
  const { triggerBtn, menuEl } = activeCustomDropdown;
  const rect = triggerBtn.getBoundingClientRect();
  const optCount = menuEl.querySelectorAll(".lv-dropdown-option").length;
  const estimatedH = Math.min(280, Math.max(44, optCount * 32 + 10));
  const spaceBelow = window.innerHeight - rect.bottom - 8;
  const spaceAbove = rect.top - 8;
  const openUpward = spaceBelow < estimatedH && spaceAbove > spaceBelow;
  const minW = Math.max(rect.width, 136);
  const maxLeft = Math.max(8, window.innerWidth - minW - 8);
  const left = Math.min(Math.max(8, rect.left), maxLeft);
  const top = openUpward
    ? Math.max(8, rect.top - Math.min(estimatedH, spaceAbove) - 4)
    : rect.bottom + 4;
  menuEl.style.left = `${Math.round(left)}px`;
  menuEl.style.top = `${Math.round(top)}px`;
  menuEl.style.minWidth = `${Math.round(minW)}px`;
}

function closeCustomDropdown(restoreFocus = false) {
  if (!activeCustomDropdown) return;
  const { triggerBtn, menuEl } = activeCustomDropdown;
  triggerBtn.setAttribute("aria-expanded", "false");
  menuEl.remove();
  activeCustomDropdown = null;
  if (restoreFocus && triggerBtn.isConnected) {
    triggerBtn.focus();
  }
}

function setDropdownActiveOption(idx) {
  if (!activeCustomDropdown) return;
  const items = [...activeCustomDropdown.menuEl.querySelectorAll(".lv-dropdown-option")];
  if (items.length === 0) return;
  const bounded = ((idx % items.length) + items.length) % items.length;
  activeCustomDropdown.activeIdx = bounded;
  items.forEach((el, i) => el.classList.toggle("is-active", i === bounded));
}

function openCustomDropdown(selectEl, triggerBtn) {
  if (activeCustomDropdown && activeCustomDropdown.selectEl === selectEl) {
    closeCustomDropdown(true);
    return;
  }
  closeCustomDropdown(false);

  const menuEl = document.createElement("div");
  menuEl.id = "lv-dropdown-menu";
  menuEl.setAttribute("role", "listbox");
  menuEl.className = "custom-scroll";
  if (selectEl.id) menuEl.setAttribute("data-menu-for", selectEl.id);

  const options = [...selectEl.options];
  const initialIdx = Math.max(0, selectEl.selectedIndex);

  options.forEach((opt, idx) => {
    const isSelected = idx === selectEl.selectedIndex;
    const itemBtn = document.createElement("button");
    itemBtn.type = "button";
    itemBtn.setAttribute("role", "option");
    itemBtn.setAttribute("aria-selected", isSelected ? "true" : "false");
    itemBtn.setAttribute("data-option-value", opt.value);
    itemBtn.className = `lv-dropdown-option${isSelected ? " is-selected" : ""}${
      idx === initialIdx ? " is-active" : ""
    }`;

    const textSpan = document.createElement("span");
    textSpan.className = "truncate";
    textSpan.textContent = opt.textContent.trim();
    itemBtn.appendChild(textSpan);

    if (isSelected) {
      const checkSpan = document.createElement("span");
      checkSpan.className = "lv-dropdown-check";
      checkSpan.textContent = "✓";
      itemBtn.appendChild(checkSpan);
    }

    itemBtn.addEventListener("mouseenter", () => setDropdownActiveOption(idx));
    itemBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      selectEl.value = opt.value;
      syncCustomDropdownLabel(selectEl);
      closeCustomDropdown(true);
      selectEl.dispatchEvent(new Event("change", { bubbles: true }));
    });
    menuEl.appendChild(itemBtn);
  });

  document.body.appendChild(menuEl);
  triggerBtn.setAttribute("aria-expanded", "true");
  activeCustomDropdown = { selectEl, triggerBtn, menuEl, activeIdx: initialIdx };
  positionCustomDropdownMenu();
}

function bindDropdownGlobalListeners() {
  if (dropdownGlobalListenersBound) return;
  dropdownGlobalListenersBound = true;
  document.addEventListener("mousedown", (e) => {
    if (!activeCustomDropdown) return;
    const { triggerBtn, menuEl } = activeCustomDropdown;
    if (triggerBtn.contains(e.target) || menuEl.contains(e.target)) return;
    closeCustomDropdown(false);
  });
  window.addEventListener("resize", () => {
    if (activeCustomDropdown) positionCustomDropdownMenu();
  });
  window.addEventListener(
    "scroll",
    (e) => {
      if (!activeCustomDropdown) return;
      if (activeCustomDropdown.menuEl.contains(e.target)) return;
      positionCustomDropdownMenu();
    },
    true
  );
}

function enhanceCustomDropdowns(root = document) {
  bindDropdownGlobalListeners();
  closeCustomDropdown(false);

  const selects = root.querySelectorAll ? [...root.querySelectorAll("select")] : [];
  for (const selectEl of selects) {
    if (selectEl.dataset.lvEnhanced === "1") {
      syncCustomDropdownLabel(selectEl);
      continue;
    }

    const isRoleSwitcher = selectEl.id === "role-switcher";
    const cls = selectEl.className || "";
    const isFull = cls.includes("w-full") || cls.includes("flex-1");
    const isCompact = cls.includes("py-1") && !cls.includes("py-2") && !cls.includes("py-1.5");

    selectEl.dataset.lvEnhanced = "1";
    selectEl.classList.add("lv-native-select-hidden");
    selectEl.setAttribute("tabindex", "-1");
    selectEl.setAttribute("aria-hidden", "true");

    const wrap = document.createElement("span");
    wrap.className = `lv-select-wrap${isFull ? " is-full" : ""}`;
    selectEl.parentNode.insertBefore(wrap, selectEl);
    wrap.appendChild(selectEl);

    const triggerBtn = document.createElement("button");
    triggerBtn.type = "button";
    triggerBtn.setAttribute("role", "combobox");
    triggerBtn.setAttribute("aria-haspopup", "listbox");
    triggerBtn.setAttribute("aria-expanded", "false");
    if (selectEl.id) triggerBtn.setAttribute("data-for-select", selectEl.id);
    if (selectEl.getAttribute("aria-label")) {
      triggerBtn.setAttribute("aria-label", selectEl.getAttribute("aria-label"));
    }
    triggerBtn.className = `lv-select-trigger${isFull ? " is-full" : ""}${
      isCompact ? " is-compact" : ""
    }${isRoleSwitcher ? " is-header-role" : ""}`;

    const labelSpan = document.createElement("span");
    labelSpan.className = "lv-select-label truncate";
    labelSpan.textContent = getSelectTriggerLabel(selectEl);

    const chevronSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    chevronSvg.setAttribute("viewBox", "0 0 24 24");
    chevronSvg.setAttribute("fill", "none");
    chevronSvg.setAttribute("stroke", "currentColor");
    chevronSvg.setAttribute("stroke-width", "2");
    chevronSvg.setAttribute("class", "lv-select-chevron");
    chevronSvg.setAttribute("aria-hidden", "true");
    const pathEl = document.createElementNS("http://www.w3.org/2000/svg", "path");
    pathEl.setAttribute("d", "m6 9 6 6 6-6");
    chevronSvg.appendChild(pathEl);

    triggerBtn.appendChild(labelSpan);
    triggerBtn.appendChild(chevronSvg);
    wrap.appendChild(triggerBtn);
    selectEl._lvTriggerBtn = triggerBtn;

    triggerBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openCustomDropdown(selectEl, triggerBtn);
    });

    triggerBtn.addEventListener("keydown", (e) => {
      if (!activeCustomDropdown && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault();
        openCustomDropdown(selectEl, triggerBtn);
      }
    });

    selectEl.addEventListener("change", () => syncCustomDropdownLabel(selectEl));
  }
}

// ==========================================
// Bootstrap Event Listeners
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  initPreviewTheme();
  renderApp();
  enhanceCustomDropdowns(document);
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
  document.getElementById("search-modal-input").addEventListener("keydown", (e) => {
    if (window.KoreanSearch?.isImeComposing?.(e) || isImeComposingEvent(e)) return;
    if (state.searchHits.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      state.searchActiveIdx =
        state.searchActiveIdx < 0
          ? 0
          : (state.searchActiveIdx + 1) % state.searchHits.length;
      syncSearchActiveHighlight(true);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      state.searchActiveIdx =
        state.searchActiveIdx <= 0
          ? state.searchHits.length - 1
          : state.searchActiveIdx - 1;
      syncSearchActiveHighlight(true);
    } else if (e.key === "Enter" && state.searchActiveIdx >= 0 && state.searchHits[state.searchActiveIdx]) {
      e.preventDefault();
      activateSearchHit(state.searchActiveIdx);
    }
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

  function isEditableElement(target) {
    if (!target || typeof target !== "object") return false;
    const tag = target.tagName?.toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    if (target.isContentEditable) return true;
    return typeof target.closest === "function" && Boolean(target.closest('[contenteditable="true"]'));
  }

  function isInteractiveActivateElement(target) {
    if (!target || typeof target !== "object") return false;
    const tag = target.tagName?.toUpperCase();
    if (tag === "BUTTON" || tag === "A" || tag === "SUMMARY") return true;
    return (
      typeof target.closest === "function" &&
      Boolean(target.closest('button, a, [role="button"], [role="link"]'))
    );
  }

  function resolvePhysicalLetter(e) {
    if (e.code && /^Key[A-Z]$/.test(e.code)) return e.code.slice(3).toLowerCase();
    if (e.key && /^[a-zA-Z]$/.test(e.key)) return e.key.toLowerCase();
    return null;
  }

  function resolvePhysicalDigit(e) {
    if (e.code && /^Digit[0-9]$/.test(e.code)) return e.code.slice(5);
    if (e.code && /^Numpad[0-9]$/.test(e.code)) return e.code.slice(6);
    if (e.key && /^[0-9]$/.test(e.key)) return e.key;
    return null;
  }

  function hasNonShiftModifier(e) {
    return Boolean(e.metaKey || e.ctrlKey || e.altKey);
  }

  function isPlainSingleKeyEvent(e) {
    return !e.repeat && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey;
  }

  function isSlashShortcut(e) {
    if (e.repeat || e.shiftKey || hasNonShiftModifier(e)) return false;
    return e.code === "Slash" || e.key === "/";
  }

  function isQuestionShortcut(e) {
    if (e.repeat || hasNonShiftModifier(e)) return false;
    return (e.code === "Slash" && Boolean(e.shiftKey)) || e.key === "?";
  }

  function isCommandSearchCombo(e) {
    if (e.repeat || (!e.metaKey && !e.ctrlKey)) return false;
    if (e.altKey || e.shiftKey) return false;
    return resolvePhysicalLetter(e) === "k";
  }

  window.addEventListener("keydown", (e) => {
    const activeEl = document.activeElement;
    const inInput = isEditableElement(e.target) || isEditableElement(activeEl);

    if (isCommandSearchCombo(e)) {
      if (inInput && isImeComposingEvent(e)) return;
      e.preventDefault();
      const searchModal = document.getElementById("search-modal");
      if (searchModal && !searchModal.classList.contains("hidden")) closeSearchModal();
      else window.openSearchModal();
      return;
    }

    if (e.key === "Escape") {
      if (inInput && isImeComposingEvent(e)) return;
      const caseMenuEl = document.getElementById("lv-caseno-menu");
      if (caseMenuEl && !caseMenuEl.classList.contains("hidden")) {
        e.preventDefault();
        window.closeCaseNoContextMenu();
        return;
      }
      const courtHelperEl = document.getElementById("lv-court-helper-modal");
      if (courtHelperEl && !courtHelperEl.classList.contains("hidden")) {
        e.preventDefault();
        window.closeCourtHelperModal();
        return;
      }
      if (state.excelExport?.open) {
        e.preventDefault();
        window.closeExcelExportModal();
        return;
      }
      if (activeCustomDropdown) {
        e.preventDefault();
        closeCustomDropdown(true);
        return;
      }
      const shortcutsEl = document.getElementById("shortcuts-modal");
      if (shortcutsEl && !shortcutsEl.classList.contains("hidden")) {
        window.closeShortcutsModal();
        return;
      }
      const captureGuideEl = document.getElementById("capture-guide-modal");
      if (captureGuideEl && !captureGuideEl.classList.contains("hidden")) {
        window.closeCaptureGuideModal();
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
      if (hasVisibleDetailWindows()) {
        closeDetailModal();
        return;
      }
      closeSearchModal();
      closeIntakeModal();
      closeClientIntakeModal();
      closeFeedbackDrawer();
      if (inInput && activeEl) {
        activeEl.blur();
      }
      return;
    }

    const topModal = getTopDetailModal();
    if (
      topModal?.kind === "matter" &&
      !activeCustomDropdown &&
      (e.key === "ArrowDown" || e.key === "ArrowUp")
    ) {
      if (inInput) return;
      e.preventDefault();
      window.navigateMatterModal(e.key === "ArrowDown" ? 1 : -1, topModal.stackId);
      return;
    }

    if (activeCustomDropdown) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setDropdownActiveOption(activeCustomDropdown.activeIdx + 1);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setDropdownActiveOption(activeCustomDropdown.activeIdx - 1);
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const opts = activeCustomDropdown.menuEl.querySelectorAll(".lv-dropdown-option");
        const chosen = opts[activeCustomDropdown.activeIdx];
        if (chosen) chosen.click();
        return;
      }
    }

    // Allow ArrowDown / ArrowUp / Enter row selection while page quick-search input has focus
    if (
      inInput &&
      !hasNonShiftModifier(e) &&
      !activeCustomDropdown &&
      !isImeComposingEvent(e) &&
      activeEl?.id &&
      (activeEl.id === "matters-quick-search" || activeEl.id === "clients-quick-search")
    ) {
      if (state.activeTab === "matters" && !state.matterEditMode) {
        const rows = getFilteredMatters();
        if (rows.length > 0 && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
          e.preventDefault();
          state.focusedMatterRowIdx =
            e.key === "ArrowDown"
              ? Math.min(rows.length - 1, state.focusedMatterRowIdx + 1)
              : Math.max(0, state.focusedMatterRowIdx - 1);
          patchMattersWorkspace();
          document.querySelector('[data-kb-focused="true"]')?.scrollIntoView({ block: "nearest" });
          return;
        }
        if (e.key === "Enter" && state.focusedMatterRowIdx >= 0 && rows[state.focusedMatterRowIdx]) {
          e.preventDefault();
          window.openDetailModal("matter", rows[state.focusedMatterRowIdx].id);
          return;
        }
      } else if (state.activeTab === "clients" && !state.clientEditMode) {
        const rows = getFilteredClients();
        if (rows.length > 0 && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
          e.preventDefault();
          state.focusedClientRowIdx =
            e.key === "ArrowDown"
              ? Math.min(rows.length - 1, state.focusedClientRowIdx + 1)
              : Math.max(0, state.focusedClientRowIdx - 1);
          patchClientsWorkspace();
          document.querySelector('[data-kb-focused="true"]')?.scrollIntoView({ block: "nearest" });
          return;
        }
        if (e.key === "Enter" && state.focusedClientRowIdx >= 0 && rows[state.focusedClientRowIdx]) {
          e.preventDefault();
          window.openDetailModal("client", rows[state.focusedClientRowIdx].id);
          return;
        }
      }
    }

    // Ignore single-key shortcuts while typing inside form controls or holding modifiers
    if (inInput || hasNonShiftModifier(e) || activeCustomDropdown) {
      return;
    }

    const shortcutsOpen = !document
      .getElementById("shortcuts-modal")
      ?.classList.contains("hidden");

    const otherModalOpen =
      hasVisibleDetailWindows() ||
      state.captureMode ||
      !document.getElementById("capture-guide-modal")?.classList.contains("hidden") ||
      !document.getElementById("security-intro-modal")?.classList.contains("hidden") ||
      !document.getElementById("search-modal")?.classList.contains("hidden") ||
      !document.getElementById("intake-modal")?.classList.contains("hidden") ||
      !document.getElementById("client-intake-modal")?.classList.contains("hidden") ||
      !document.getElementById("capture-lightbox")?.classList.contains("hidden") ||
      !document.getElementById("capture-composer")?.classList.contains("hidden");

    if (isQuestionShortcut(e)) {
      if (!shortcutsOpen && otherModalOpen) return;
      e.preventDefault();
      if (shortcutsOpen) window.closeShortcutsModal();
      else window.openShortcutsModal();
      return;
    }

    if (shortcutsOpen || otherModalOpen) return;

    if (isSlashShortcut(e)) {
      e.preventDefault();
      const targetSearchId =
        state.activeTab === "matters"
          ? "matters-quick-search"
          : state.activeTab === "clients"
          ? "clients-quick-search"
          : state.activeTab === "dashboard"
          ? "dashboard-quick-search"
          : "";
      const searchEl = document.getElementById(targetSearchId);
      if (searchEl) setTimeout(() => searchEl.focus(), 10);
      else window.openSearchModal();
      return;
    }

    if (!isPlainSingleKeyEvent(e)) return;

    // Common tab navigation (1..3) via physical digit or numpad
    const digit = resolvePhysicalDigit(e);
    if (digit === "1") {
      e.preventDefault();
      window.switchTab("matters");
      return;
    }
    if (digit === "2") {
      e.preventDefault();
      window.switchTab("clients");
      return;
    }
    if (digit === "3") {
      e.preventDefault();
      window.switchTab("dashboard");
      return;
    }

    const k = resolvePhysicalLetter(e);
    if (k === "k") {
      e.preventDefault();
      window.openSearchModal();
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
          window.triggerAckNewButton(null, "hearing", firstUnacked.matterId, firstUnacked.id);
        }
      }
      return;
    }

    if (state.activeTab === "matters") {
      const rows = paginateList(getFilteredMatters(), state.matterPage, LIST_PAGE_SIZE).items;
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
        document.querySelector('[data-kb-focused="true"]')?.scrollIntoView({ block: "nearest" });
      } else if (e.key === "ArrowUp" && !state.matterEditMode && rows.length > 0) {
        e.preventDefault();
        state.focusedMatterRowIdx = Math.max(0, state.focusedMatterRowIdx - 1);
        patchMattersWorkspace();
        document.querySelector('[data-kb-focused="true"]')?.scrollIntoView({ block: "nearest" });
      } else if (
        e.key === "Enter" &&
        !state.matterEditMode &&
        !isInteractiveActivateElement(activeEl) &&
        state.focusedMatterRowIdx >= 0 &&
        rows[state.focusedMatterRowIdx]
      ) {
        e.preventDefault();
        window.openDetailModal("matter", rows[state.focusedMatterRowIdx].id);
      }
      return;
    }

    if (state.activeTab === "clients") {
      const rows = paginateList(getFilteredClients(), state.clientPage, LIST_PAGE_SIZE).items;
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
        patchClientsWorkspace();
        document.querySelector('[data-kb-focused="true"]')?.scrollIntoView({ block: "nearest" });
      } else if (e.key === "ArrowUp" && !state.clientEditMode && rows.length > 0) {
        e.preventDefault();
        state.focusedClientRowIdx = Math.max(0, state.focusedClientRowIdx - 1);
        patchClientsWorkspace();
        document.querySelector('[data-kb-focused="true"]')?.scrollIntoView({ block: "nearest" });
      } else if (
        e.key === "Enter" &&
        !state.clientEditMode &&
        !isInteractiveActivateElement(activeEl) &&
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
      }
    }
  }, { capture: true });

  document.getElementById("btn-close-intake").addEventListener("click", closeIntakeModal);

  document
    .getElementById("btn-open-capture-guide")
    ?.addEventListener("click", () => window.openCaptureGuideModal());
  document
    .getElementById("btn-close-capture-guide")
    ?.addEventListener("click", () => window.closeCaptureGuideModal());
  document
    .getElementById("btn-start-capture-guide")
    ?.addEventListener("click", () => window.closeCaptureGuideModal());
  document
    .getElementById("btn-try-capture-now")
    ?.addEventListener("click", () => {
      window.closeCaptureGuideModal();
      startCaptureMode();
    });
  document.getElementById("capture-guide-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "capture-guide-modal") window.closeCaptureGuideModal();
  });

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
      ? `인식됨: ${parsed.courtName || "기관 미지정"} · ${parsed.caseNoNormalized}`
      : "";
    const courtNameInput = document.getElementById("intake-court-name");
    if (parsed?.courtName && courtNameInput && !courtNameInput.value.trim()) {
      courtNameInput.value = parsed.courtName;
      const chipEl = document.getElementById("intake-court-name-chips");
      if (chipEl) chipEl.innerHTML = renderMultiTagChipsReadonlyHtml(courtNameInput.value, "", "emerald");
    }
  });
  document.getElementById("intake-court-name")?.addEventListener("input", (e) => {
    const chipEl = document.getElementById("intake-court-name-chips");
    if (chipEl) chipEl.innerHTML = e.target.value.trim() ? renderMultiTagChipsReadonlyHtml(e.target.value, "", "emerald") : "";
  });
  document.getElementById("intake-court-dept")?.addEventListener("input", (e) => {
    const chipEl = document.getElementById("intake-court-dept-chips");
    if (chipEl) chipEl.innerHTML = e.target.value.trim() ? renderMultiTagChipsReadonlyHtml(e.target.value, "", "slate") : "";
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
    const courtNameRaw = document.getElementById("intake-court-name")?.value.trim() || "";
    const courtNameVal = formatMultiTags(courtNameRaw) || parsed?.courtName || "서울중앙지방법원";
    const courtDept = formatMultiTags(document.getElementById("intake-court-dept").value.trim());
    const subCat = document.getElementById("intake-sub-cat").value;
    const isElec = document.getElementById("intake-elec").value === "elec";
    const retaining = document.getElementById("intake-retaining").value.trim() || "김정의";
    const handling = document.getElementById("intake-handling").value.trim() || "이소속";
    const assistant = document.getElementById("intake-assistant").value.trim() || "윤진주";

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
    const autoMgmtNo = generateNextManagementNo();
    state.matters.unshift({
      id: newMatterId,
      externalKey: autoMgmtNo,
      caseNo,
      courtName: courtNameVal,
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
      managementNo: autoMgmtNo,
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
    const cnChips = document.getElementById("intake-court-name-chips");
    if (cnChips) cnChips.innerHTML = "";
    const cdChips = document.getElementById("intake-court-dept-chips");
    if (cdChips) cdChips.innerHTML = "";
    showToast(`✓ ${caseNo} 사건이 데모 목록에 등록되었습니다.`);
    state.selectedMatterId = newMatterId;
    state.activeTab = "matters";
    renderApp();
    window.openDetailModal("matter", newMatterId);
  });

  // Client intake modal and column filter outside click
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

/* ============================================================================
 * Case-Number Context Menu & Chrome Court Helper Bridge
 * ============================================================================ */
let activeCaseNoMenuContext = null;

function resolveMatterForCaseMenu(matterId, fallbackCaseNo) {
  const byId = matterId ? state.matters.find((m) => m.id === matterId) : null;
  if (byId) return byId;
  const clean = String(fallbackCaseNo || "").replace(/\s+/g, "");
  return clean
    ? state.matters.find((m) => String(m.caseNo || "").replace(/\s+/g, "") === clean) || null
    : null;
}

window.closeCaseNoContextMenu = function () {
  const menu = document.getElementById("lv-caseno-menu");
  if (menu) menu.classList.add("hidden");
  activeCaseNoMenuContext = null;
};

window.openCourtHelperModal = function () {
  window.closeCaseNoContextMenu();
  const modal = document.getElementById("lv-court-helper-modal");
  const statusEl = document.getElementById("lv-court-helper-modal-status");
  if (statusEl) {
    statusEl.textContent = isCourtHelperInstalled()
      ? `현재 상태: 크롬 확장 연동됨 (v${document.documentElement.dataset.lvCourtHelperVersion})`
      : "현재 상태: 크롬 확장 미감지 (압축 해제 후 로드 필요)";
  }
  if (modal) {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }
};

window.closeCourtHelperModal = function () {
  const modal = document.getElementById("lv-court-helper-modal");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }
};

window.copyCaseMenuValue = function (mode) {
  if (!activeCaseNoMenuContext) return;
  const ctx = activeCaseNoMenuContext;
  const text =
    mode === "caseNo"
      ? ctx.caseNo
      : [ctx.courtName, ctx.caseNo, ctx.partyName].filter(Boolean).join(" ");
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
  showToast(
    mode === "caseNo"
      ? `✓ 사건번호 "${ctx.caseNo}" 복사됨`
      : `✓ 조회정보("${text}") 복사됨`
  );
  window.closeCaseNoContextMenu();
};

window.launchCourtSite = function (target) {
  if (!activeCaseNoMenuContext) return;
  const ctx = activeCaseNoMenuContext;
  const isEcfs = target === "ecfs";
  const url = isEcfs
    ? "https://ecfs.scourt.go.kr/ecf/index.jsp"
    : "https://ssgo.scourt.go.kr/ssgo/index.html";

  const copySummary = isEcfs
    ? ctx.caseNo
    : [ctx.courtName, ctx.caseNo, ctx.partyName].filter(Boolean).join(" ");
  if (copySummary && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(copySummary).catch(() => {});
  }

  window.closeCaseNoContextMenu();

  const requestId = `lv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  let settled = false;

  const fallbackOpen = () => {
    if (settled) return;
    settled = true;
    window.removeEventListener("message", onAck);
    window.open(url, "_blank", "noopener,noreferrer");
    showToast(
      isEcfs
        ? `전자소송 열기 · 사건번호 "${ctx.caseNo}"가 클립보드에 복사되었습니다.`
        : `나의사건검색 열기 · "${copySummary}" 복사됨 (확장 설치 시 법원·사건번호·당사자 자동 채움)`
    );
  };

  const timer = setTimeout(fallbackOpen, 360);

  function onAck(event) {
    if (event.source !== window || event.origin !== window.location.origin) return;
    const data = event.data;
    if (!data || data.type !== "LV_OPEN_COURT_SITE_ACK" || data.requestId !== requestId) return;
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    window.removeEventListener("message", onAck);
    if (data.ok) {
      showToast(
        isEcfs
          ? `✓ 전자소송 탭에 ${ctx.caseNo} 전달 완료`
          : `✓ 나의사건검색에 법원(${ctx.courtName || "-"})·사건번호·당사자 입력 전달됨 (보안문자 직접 입력)`
      );
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
      showToast(`확장 응답 지연으로 새 탭을 열었습니다. ("${copySummary}" 복사됨)`);
    }
  }

  window.addEventListener("message", onAck);
  window.postMessage(
    {
      type: "LV_OPEN_COURT_SITE",
      requestId,
      payload: {
        target: isEcfs ? "ecfs" : "ssgo",
        caseNo: ctx.caseNo,
        caseYear: ctx.caseYear,
        caseCode: ctx.caseCode,
        caseSerial: ctx.caseSerial,
        courtName: ctx.courtName,
        partyName: ctx.partyName,
        matterTitle: ctx.matterTitle,
      },
    },
    window.location.origin
  );
};

window.openCaseNoContextMenu = function (event, matterId, fallbackCaseNo) {
  if (event && typeof event.stopPropagation === "function") event.stopPropagation();
  if (event && typeof event.preventDefault === "function") event.preventDefault();

  const m = resolveMatterForCaseMenu(matterId, fallbackCaseNo);
  const rawCaseNo = m?.caseNo || fallbackCaseNo || "";
  const parts = parseCaseNoParts(rawCaseNo);
  const courtName = extractPrimaryCourtName(m?.courtName || "");
  const clientParty = m?.parties?.find((p) => p.role === "의뢰인")?.name || m?.parties?.[0]?.name || "";

  activeCaseNoMenuContext = {
    matterId: m?.id || matterId || "",
    caseNo: parts.caseNo || rawCaseNo,
    caseYear: parts.caseYear,
    caseCode: parts.caseCode,
    caseSerial: parts.caseSerial,
    courtName,
    partyName: clientParty,
    matterTitle: m?.title || "",
  };

  const menu = document.getElementById("lv-caseno-menu");
  if (!menu) return;

  const installed = isCourtHelperInstalled();
  const ctx = activeCaseNoMenuContext;

  menu.innerHTML = `
    <div class="border-b border-slate-800 px-2.5 py-2">
      <div class="flex items-center justify-between gap-2">
        <span class="font-mono text-xs font-bold text-emerald-400">${escapeHtml(ctx.caseNo || "사건번호")}</span>
        <span class="rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
          installed
            ? "bg-emerald-500/20 text-emerald-300"
            : "bg-amber-500/15 text-amber-300"
        }">${installed ? "확장 연동됨 ✓" : "클립보드 보조"}</span>
      </div>
      <p class="mt-0.5 truncate text-[11px] text-slate-400">
        ${escapeHtml([ctx.courtName || "법원 미지정", ctx.partyName ? `당사자: ${ctx.partyName}` : ""].filter(Boolean).join(" · "))}
      </p>
    </div>
    <div class="my-1 space-y-0.5">
      <button type="button" onclick="launchCourtSite('ecfs')" class="lv-caseno-menu-item">
        <span class="mt-0.5 text-sky-400">${LV_ICONS.externalLink}</span>
        <span>
          <span class="block font-semibold">전자소송에서 사건 보기</span>
          <span class="block text-[10px] text-slate-400">ecfs.scourt.go.kr · 사건번호 전달/복사</span>
        </span>
      </button>
      <button type="button" onclick="launchCourtSite('ssgo')" class="lv-caseno-menu-item">
        <span class="mt-0.5 text-emerald-400">${LV_ICONS.scale}</span>
        <span>
          <span class="block font-semibold">대법원 나의사건검색에서 보기</span>
          <span class="block text-[10px] text-slate-400">법원·사건번호·당사자 입력 (보안문자 직접 입력)</span>
        </span>
      </button>
    </div>
    <div class="my-1 border-t border-slate-800 pt-1 space-y-0.5">
      ${
        ctx.matterId
          ? `<button type="button" onclick="closeCaseNoContextMenu(); openDetailModal('matter', '${escapeHtml(ctx.matterId)}')" class="lv-caseno-menu-item">
              <span class="mt-0.5 text-slate-400">${LV_ICONS.eye}</span>
              <span class="font-medium">사건 상세 창 열기</span>
            </button>`
          : ""
      }
      <button type="button" onclick="copyCaseMenuValue('caseNo')" class="lv-caseno-menu-item">
        <span class="mt-0.5 text-slate-400">${LV_ICONS.copy}</span>
        <span class="font-medium">사건번호 복사 (${escapeHtml(ctx.caseNo)})</span>
      </button>
      <button type="button" onclick="copyCaseMenuValue('full')" class="lv-caseno-menu-item">
        <span class="mt-0.5 text-slate-400">${LV_ICONS.copy}</span>
        <span class="font-medium">조회정보 복사 (법원·사건번호·당사자)</span>
      </button>
    </div>
    <div class="border-t border-slate-800 pt-1">
      <button type="button" onclick="openCourtHelperModal()" class="lv-caseno-menu-item">
        <span class="mt-0.5 text-amber-400">${LV_ICONS.puzzle}</span>
        <span>
          <span class="block font-medium">${installed ? "크롬 확장 연결 정보" : "크롬 확장 설치 안내 (자동 입력용)"}</span>
          <span class="block text-[10px] text-slate-400">나의사건검색 자동 채우기 (.zip 다운로드)</span>
        </span>
      </button>
    </div>
  `;

  menu.classList.remove("hidden");
  const targetRect = event?.currentTarget?.getBoundingClientRect?.();
  const menuW = 288;
  const menuH = menu.offsetHeight || 290;
  let left = targetRect ? targetRect.left : (event?.clientX || 120);
  let top = targetRect ? targetRect.bottom + 6 : (event?.clientY || 120);
  if (left + menuW > window.innerWidth - 10) left = Math.max(10, window.innerWidth - menuW - 10);
  if (top + menuH > window.innerHeight - 10) top = Math.max(10, (targetRect ? targetRect.top - menuH - 6 : window.innerHeight - menuH - 10));
  menu.style.left = `${Math.round(left)}px`;
  menu.style.top = `${Math.round(top)}px`;
};

document.addEventListener("click", (e) => {
  const menu = document.getElementById("lv-caseno-menu");
  if (!menu || menu.classList.contains("hidden")) return;
  if (!menu.contains(e.target) && !e.target?.closest?.(".lv-caseno-trigger")) {
    window.closeCaseNoContextMenu();
  }
});

window.addEventListener(
  "scroll",
  () => {
    const menu = document.getElementById("lv-caseno-menu");
    if (menu && !menu.classList.contains("hidden")) window.closeCaseNoContextMenu();
  },
  true
);

/* ============================================================================
 * Table Excel (.xlsx) Export Modal — Lawyer Primary Filter + Column Selection
 * ============================================================================ */
function getExportTableConfig(kind) {
  if (kind === "clients") {
    const orderedCols = getOrderedColumns("clients").map((c) => ({
      key: c.key,
      label: c.label,
      getValue: (row) => {
        if (state.excelExport.includeDecryptedPii && state.revealedClients?.[row.id]) {
          if (c.key === "phone") return row.phone || row.phoneMasked || "(없음)";
          if (c.key === "idNumber") return row.idNumber || row.idMasked || "(없음)";
        }
        return getClientColFilterValue(row, c.key);
      },
    }));
    const rows = getFilteredClients();
    const lawyerSet = new Set();
    state.clients.forEach((c) => {
      const lbl = getClientAssignedLawyerLabel(c);
      lbl.split(/[,/]+/).map((s) => s.trim()).filter((s) => s && s !== "(미지정)").forEach((n) => lawyerSet.add(n));
    });
    return {
      title: "고객 · PII 테이블 엑셀 추출",
      filePrefix: "고객PII",
      sheetName: "고객_PII",
      rows,
      columns: orderedCols,
      lawyerOptions: Array.from(lawyerSet).sort((a, b) => a.localeCompare(b, "ko")),
      getRowLawyers: (c) =>
        getClientAssignedLawyerLabel(c)
          .split(/[,/]+/)
          .map((s) => s.trim())
          .filter(Boolean),
      visibleDefaultCols: orderedCols.map((c) => c.key),
      coreDefaultCols: orderedCols.map((c) => c.key),
      currentColFilters: state.clientColFilters || {},
    };
  }

  const orderedCols = getOrderedColumns("matters").map((c) => ({
    key: c.key,
    label: c.label,
    getValue: (m) => getMatterColFilterValue(m, c.key),
  }));
  const visible = getVisibleMatters();
  const lawyerSet = new Set();
  visible.forEach((m) => {
    if (m.handlingLawyer) lawyerSet.add(m.handlingLawyer.trim());
    if (m.retainingLawyer) lawyerSet.add(m.retainingLawyer.trim());
  });
  return {
    title: "사건 관리 테이블 엑셀 추출",
    filePrefix: "사건관리",
    sheetName: "사건관리",
    rows: getFilteredMatters(),
    columns: orderedCols,
    lawyerOptions: Array.from(lawyerSet).sort((a, b) => a.localeCompare(b, "ko")),
    getRowLawyers: (m, mode) => {
      if (mode === "handling") return m.handlingLawyer ? [m.handlingLawyer.trim()] : [];
      if (mode === "retaining") return m.retainingLawyer ? [m.retainingLawyer.trim()] : [];
      return [m.handlingLawyer, m.retainingLawyer].map((s) => (s || "").trim()).filter(Boolean);
    },
    visibleDefaultCols: orderedCols.filter((c) => state.visibleCols[c.key]).map((c) => c.key),
    coreDefaultCols: orderedCols.filter((c) => CORE_COL_PRESET[c.key]).map((c) => c.key),
    currentColFilters: state.matterColFilters || {},
  };
}

function getFilteredExportRows(cfg) {
  const ex = state.excelExport;
  const lawyerSet = new Set((ex.selectedLawyers || []).filter(Boolean));
  const colMap = new Map(cfg.columns.map((c) => [c.key, c]));
  const valueEntries = Object.entries(ex.colValueFilters || {}).filter(([, arr]) => Array.isArray(arr) && arr.length > 0);
  const textEntries = Object.entries(ex.colTextFilters || {}).filter(([, q]) => String(q || "").trim().length > 0);

  return cfg.rows.filter((row) => {
    if (lawyerSet.size > 0) {
      const rowLawyers = cfg.getRowLawyers(row, ex.lawyerMode || "all");
      if (!rowLawyers.some((n) => lawyerSet.has(n))) return false;
    }
    for (const [colKey, allowed] of valueEntries) {
      const col = colMap.get(colKey);
      if (!col) continue;
      const val = String(col.getValue(row) ?? "").trim() || "(없음)";
      if (!allowed.includes(val)) return false;
    }
    for (const [colKey, query] of textEntries) {
      const col = colMap.get(colKey);
      if (!col) continue;
      if (!matchKoreanQuery(String(col.getValue(row) ?? ""), query)) return false;
    }
    return true;
  });
}

window.openExcelExportModal = function (kind) {
  const cfg = getExportTableConfig(kind);
  state.excelExport = {
    open: true,
    kind,
    selectedLawyers:
      kind === "matters" && state.matterLawyer && state.matterLawyer !== "all"
        ? [state.matterLawyer]
        : [],
    lawyerMode: "all",
    selectedCols: [...cfg.visibleDefaultCols],
    colValueFilters: JSON.parse(JSON.stringify(cfg.currentColFilters || {})),
    colTextFilters: {},
    activeFilterCol: cfg.columns[0]?.key || "",
    includeDecryptedPii: false,
  };
  const modal = document.getElementById("lv-excel-export-modal");
  if (modal) {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }
  renderExcelExportModal();
};

window.closeExcelExportModal = function () {
  state.excelExport.open = false;
  const modal = document.getElementById("lv-excel-export-modal");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }
};

window.toggleExportLawyer = function (name) {
  const list = state.excelExport.selectedLawyers || [];
  if (list.includes(name)) {
    state.excelExport.selectedLawyers = list.filter((x) => x !== name);
  } else {
    state.excelExport.selectedLawyers = [...list, name];
  }
  renderExcelExportModal();
};

window.selectAllExportLawyers = function () {
  state.excelExport.selectedLawyers = [];
  renderExcelExportModal();
};

window.setExportLawyerMode = function (mode) {
  state.excelExport.lawyerMode = mode || "all";
  renderExcelExportModal();
};

window.applyExportColPreset = function (preset) {
  const cfg = getExportTableConfig(state.excelExport.kind);
  if (preset === "all") state.excelExport.selectedCols = cfg.columns.map((c) => c.key);
  else if (preset === "core") state.excelExport.selectedCols = [...cfg.coreDefaultCols];
  else state.excelExport.selectedCols = [...cfg.visibleDefaultCols];
  renderExcelExportModal();
};

window.toggleExportCol = function (colKey) {
  const sel = state.excelExport.selectedCols || [];
  if (sel.includes(colKey)) {
    if (sel.length <= 1) {
      showToast("최소 1개 이상의 열을 선택해야 합니다.");
      return;
    }
    state.excelExport.selectedCols = sel.filter((k) => k !== colKey);
  } else {
    state.excelExport.selectedCols = [...sel, colKey];
  }
  renderExcelExportModal();
};

window.setExportActiveFilterCol = function (colKey) {
  state.excelExport.activeFilterCol = colKey;
  renderExcelExportModal();
};

window.setExportColTextFilter = function (colKey, val) {
  if (String(val || "").length === 0) {
    delete state.excelExport.colTextFilters[colKey];
  } else {
    state.excelExport.colTextFilters[colKey] = val;
  }
  patchExcelExportDynamicSections();
};

window.toggleExportColValue = function (colKey, val) {
  const cur = state.excelExport.colValueFilters[colKey] || [];
  if (cur.includes(val)) {
    const next = cur.filter((x) => x !== val);
    if (next.length === 0) delete state.excelExport.colValueFilters[colKey];
    else state.excelExport.colValueFilters[colKey] = next;
  } else {
    state.excelExport.colValueFilters[colKey] = [...cur, val];
  }
  renderExcelExportModal();
};

window.clearExportColFilter = function (colKey) {
  delete state.excelExport.colValueFilters[colKey];
  delete state.excelExport.colTextFilters[colKey];
  const inp = document.getElementById("lv-export-col-search");
  if (inp) inp.value = "";
  renderExcelExportModal();
};

window.resetAllExportFilters = function () {
  state.excelExport.selectedLawyers = [];
  state.excelExport.lawyerMode = "all";
  state.excelExport.colValueFilters = {};
  state.excelExport.colTextFilters = {};
  renderExcelExportModal();
};

window.toggleExportIncludeDecryptedPii = function () {
  state.excelExport.includeDecryptedPii = !state.excelExport.includeDecryptedPii;
  renderExcelExportModal();
};

window.executeExcelExportDownload = function () {
  const cfg = getExportTableConfig(state.excelExport.kind);
  const selectedSet = new Set(state.excelExport.selectedCols || []);
  const exportCols = cfg.columns.filter((c) => selectedSet.has(c.key));
  if (exportCols.length === 0) {
    showToast("추출할 열을 1개 이상 선택해주세요.");
    return;
  }
  const filteredRows = getFilteredExportRows(cfg);
  if (filteredRows.length === 0) {
    showToast("현재 필터 조건에 일치하는 행이 없습니다.");
    return;
  }
  const filename = window.LvXlsxExport.buildExportFilename(
    cfg.filePrefix,
    state.excelExport.selectedLawyers
  );
  window.LvXlsxExport.downloadXlsxFile({
    filename,
    sheetName: cfg.sheetName,
    columns: exportCols,
    rows: filteredRows,
  });
  showToast(`✓ ${filename} (${filteredRows.length}건 · ${exportCols.length}열) 다운로드됨`);
  window.closeExcelExportModal();
};

function getExportDistinctValues(cfg, activeCol, query) {
  if (!activeCol) return { allCount: 0, values: [] };
  const all = Array.from(
    new Set(cfg.rows.map((r) => String(activeCol.getValue(r) ?? "").trim() || "(없음)"))
  ).sort((a, b) => a.localeCompare(b, "ko", { numeric: true }));
  const q = String(query || "").trim();
  const filtered = q ? all.filter((v) => matchKoreanQuery(v, q)) : all;
  return { allCount: all.length, values: filtered.slice(0, 60) };
}

function renderExportFilterHeadingHtml(ex, activeFilterCount) {
  return `
    <h3 class="text-xs font-bold text-white">나머지 열별 추가 필터링 ${activeFilterCount > 0 ? `<span class="text-amber-300">(${activeFilterCount})</span>` : ""}</h3>
    ${
      activeFilterCount > 0 || ex.selectedLawyers.length > 0
        ? `<button type="button" onclick="resetAllExportFilters()" class="text-[11px] text-amber-300 hover:underline">전체 필터 초기화</button>`
        : ""
    }
  `;
}

function renderExportColTabsHtml(cfg, ex, activeCol) {
  return cfg.columns
    .map((col) => {
      const hasValFilter = (ex.colValueFilters[col.key] || []).length > 0;
      const hasTextFilter = Boolean(String(ex.colTextFilters[col.key] || "").trim());
      const isAct = activeCol?.key === col.key;
      return `<button
        type="button"
        onclick="setExportActiveFilterCol('${escapeHtml(col.key)}')"
        class="shrink-0 rounded-md border px-2 py-1 text-[11px] transition ${
          isAct
            ? "border-emerald-500 bg-emerald-600/25 font-semibold text-emerald-200"
            : hasValFilter || hasTextFilter
            ? "border-amber-500/50 bg-amber-500/15 text-amber-200"
            : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
        }"
      >${escapeHtml(col.label.split(" ")[0])}${hasValFilter || hasTextFilter ? " ●" : ""}</button>`;
    })
    .join("");
}

function renderExportDistinctListHtml(activeCol, distinctVals, selectedValsForActive, activeColSearch) {
  if (!activeCol) return "";
  const q = String(activeColSearch || "").trim();
  if (distinctVals.length === 0) {
    return `<p class="py-4 text-center text-[11px] text-slate-400">"${escapeHtml(q)}"에 일치하는 항목이 없습니다.</p>`;
  }
  return distinctVals
    .map(
      (val) => `
    <label class="flex cursor-pointer items-center gap-2 rounded px-1.5 py-0.5 text-[11px] text-slate-200 hover:bg-slate-800">
      <input
        type="checkbox"
        ${selectedValsForActive.has(val) ? "checked" : ""}
        onchange="toggleExportColValue('${escapeHtml(activeCol.key)}', decodeURIComponent('${encArg(val)}'))"
        class="h-3.5 w-3.5 accent-emerald-500"
      />
      <span class="truncate">${q ? sharedHighlightMatchHtml(val, q, escapeHtml) : escapeHtml(val)}</span>
    </label>`
    )
    .join("");
}

function renderExportPreviewSectionHtml(cfg, ex, filteredRows, exportCols) {
  return `
    <div class="mb-2 flex items-center justify-between text-[11px] text-slate-400">
      <span>추출 미리보기 (상위 ${Math.min(3, filteredRows.length)}건 / 전체 ${filteredRows.length}건)</span>
      <span class="font-mono">${escapeHtml(window.LvXlsxExport.buildExportFilename(cfg.filePrefix, ex.selectedLawyers))}</span>
    </div>
    ${
      filteredRows.length === 0
        ? `<p class="py-4 text-center text-xs text-amber-300">현재 필터 조건에 해당하는 행이 없습니다. 조건을 완화해주세요.</p>`
        : `<div class="custom-scroll overflow-x-auto">
            <table class="w-full border-collapse text-left text-[11px]">
              <thead>
                <tr class="border-b border-slate-800 text-slate-300">
                  ${exportCols.slice(0, 6).map((c) => `<th class="px-2 py-1 font-semibold whitespace-nowrap">${escapeHtml(c.label)}</th>`).join("")}
                  ${exportCols.length > 6 ? `<th class="px-2 py-1 text-slate-500">+${exportCols.length - 6}열</th>` : ""}
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/70 text-slate-300">
                ${filteredRows
                  .slice(0, 3)
                  .map(
                    (r) => `
                  <tr>
                    ${exportCols
                      .slice(0, 6)
                      .map((c) => `<td class="max-w-[160px] truncate px-2 py-1">${escapeHtml(c.getValue(r))}</td>`)
                      .join("")}
                    ${exportCols.length > 6 ? `<td class="px-2 py-1 text-slate-500">…</td>` : ""}
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>`
    }
  `;
}

function patchExcelExportDynamicSections() {
  const ex = state.excelExport;
  if (!ex?.open) return;
  const cfg = getExportTableConfig(ex.kind);
  const filteredRows = getFilteredExportRows(cfg);
  const selectedColSet = new Set(ex.selectedCols || []);
  const exportCols = cfg.columns.filter((c) => selectedColSet.has(c.key));
  const activeCol = cfg.columns.find((c) => c.key === ex.activeFilterCol) || cfg.columns[0];
  const activeColSearch = activeCol ? ex.colTextFilters[activeCol.key] || "" : "";
  const { values: distinctVals } = getExportDistinctValues(cfg, activeCol, activeColSearch);
  const selectedValsForActive = new Set(ex.colValueFilters[activeCol?.key] || []);
  const activeFilterCount =
    Object.keys(ex.colValueFilters || {}).length +
    Object.values(ex.colTextFilters || {}).filter((v) => String(v || "").trim()).length;

  const badge = document.getElementById("lv-export-summary-badge");
  if (badge) badge.textContent = `추출 대상 ${filteredRows.length}건 · ${exportCols.length}열`;

  const heading = document.getElementById("lv-export-filter-heading");
  if (heading) heading.innerHTML = renderExportFilterHeadingHtml(ex, activeFilterCount);

  const tabs = document.getElementById("lv-export-col-tabs");
  if (tabs) {
    const prevLeft = tabs.scrollLeft;
    tabs.innerHTML = renderExportColTabsHtml(cfg, ex, activeCol);
    tabs.scrollLeft = prevLeft;
  }

  const clearWrap = document.getElementById("lv-export-col-clear-wrap");
  if (clearWrap && activeCol) {
    clearWrap.innerHTML =
      selectedValsForActive.size > 0 || activeColSearch
        ? `<button type="button" onclick="clearExportColFilter('${escapeHtml(activeCol.key)}')" class="h-8 rounded-lg border border-slate-700 px-2 text-[11px] text-slate-300 hover:text-white">해제</button>`
        : "";
  }

  const distinctList = document.getElementById("lv-export-distinct-list");
  if (distinctList) {
    distinctList.innerHTML = renderExportDistinctListHtml(
      activeCol,
      distinctVals,
      selectedValsForActive,
      activeColSearch
    );
  }

  const previewSec = document.getElementById("lv-export-preview-section");
  if (previewSec) {
    previewSec.innerHTML = renderExportPreviewSectionHtml(cfg, ex, filteredRows, exportCols);
  }

  const btn = document.getElementById("btn-confirm-excel-export");
  if (btn) {
    btn.disabled = filteredRows.length === 0 || exportCols.length === 0;
    const lbl = btn.querySelector("span");
    if (lbl) lbl.textContent = `엑셀(.xlsx) 다운로드 (${filteredRows.length}건 · ${exportCols.length}열)`;
  }
}

function renderExcelExportModal() {
  const body = document.getElementById("lv-excel-export-body");
  if (!body || !state.excelExport?.open) return;

  const ex = state.excelExport;
  const cfg = getExportTableConfig(ex.kind);
  const filteredRows = getFilteredExportRows(cfg);
  const selectedColSet = new Set(ex.selectedCols || []);
  const exportCols = cfg.columns.filter((c) => selectedColSet.has(c.key));
  const activeCol = cfg.columns.find((c) => c.key === ex.activeFilterCol) || cfg.columns[0];
  const activeColSearch = ex.colTextFilters[activeCol?.key] || "";
  const { values: distinctVals } = getExportDistinctValues(cfg, activeCol, activeColSearch);
  const selectedValsForActive = new Set(ex.colValueFilters[activeCol?.key] || []);

  const activeFilterCount =
    Object.keys(ex.colValueFilters || {}).length +
    Object.values(ex.colTextFilters || {}).filter((v) => String(v || "").trim()).length;

  body.innerHTML = `
    <div class="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3">
      <div>
        <div class="flex items-center gap-2">
          <span class="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">${LV_ICONS.fileSpreadsheet}</span>
          <h2 id="lv-excel-export-title" class="text-base font-bold text-white">${escapeHtml(cfg.title)}</h2>
          <span id="lv-export-summary-badge" class="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-emerald-300">
            추출 대상 ${filteredRows.length}건 · ${exportCols.length}열
          </span>
        </div>
        <p class="mt-1 text-xs text-slate-400">
          변호사별 필터를 우선 선택한 뒤, 원하는 열과 열별 상세 필터를 조합해 .xlsx 파일로 내려받습니다.
        </p>
      </div>
      <button type="button" onclick="window.closeExcelExportModal()" class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white" aria-label="닫기">✕</button>
    </div>

    <!-- 1. Primary UI: Lawyer Filter -->
    <div class="mt-4 rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-3.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">기본 필터</span>
          <h3 class="text-xs font-bold text-white">변호사별 필터링</h3>
          <span class="text-[11px] text-slate-400">${ex.selectedLawyers.length === 0 ? "전체 변호사 선택됨" : `${ex.selectedLawyers.length}명 선택됨`}</span>
        </div>
        ${
          ex.kind === "matters"
            ? `<div class="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
                ${[
                  ["all", "수임·수행 모두"],
                  ["handling", "수행변호사만"],
                  ["retaining", "수임변호사만"],
                ]
                  .map(
                    ([k, lbl]) => `<button type="button" onclick="setExportLawyerMode('${k}')" class="rounded-md px-2 py-0.5 font-medium ${ex.lawyerMode === k ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"}">${lbl}</button>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>
      <div class="mt-2.5 flex flex-wrap gap-1.5">
        <button
          type="button"
          onclick="selectAllExportLawyers()"
          class="rounded-full border px-3 py-1 text-xs font-semibold transition ${
            ex.selectedLawyers.length === 0
              ? "border-emerald-500 bg-emerald-600 text-white"
              : "border-slate-700 bg-slate-950 text-slate-300 hover:border-emerald-500/60"
          }"
        >
          전체 변호사 (${cfg.rows.length}건)
        </button>
        ${cfg.lawyerOptions
          .map((name) => {
            const active = ex.selectedLawyers.includes(name);
            return `<button
              type="button"
              data-export-lawyer="${escapeHtml(name)}"
              onclick="toggleExportLawyer(decodeURIComponent('${encArg(name)}'))"
              class="rounded-full border px-3 py-1 text-xs font-medium transition ${
                active
                  ? "border-emerald-500 bg-emerald-600 text-white"
                  : "border-slate-700 bg-slate-950 text-slate-300 hover:border-emerald-500/60 hover:text-white"
              }"
            >${escapeHtml(name)}</button>`;
          })
          .join("")}
      </div>
    </div>

    <!-- 2 & 3: Column Picker + Per-Column Filtering -->
    <div class="mt-3 grid gap-3 lg:grid-cols-2">
      <!-- Column Selection -->
      <div class="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
          <h3 class="text-xs font-bold text-white">추출 열 선택 (${exportCols.length}/${cfg.columns.length})</h3>
          <div class="flex flex-wrap gap-1 text-[11px]">
            <button type="button" onclick="applyExportColPreset('visible')" class="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-300 hover:text-white">현재 화면 열</button>
            <button type="button" onclick="applyExportColPreset('core')" class="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-300 hover:text-white">핵심 열</button>
            <button type="button" onclick="applyExportColPreset('all')" class="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-300 hover:text-white">전체 열</button>
          </div>
        </div>
        <div class="custom-scroll mt-2.5 grid max-h-52 grid-cols-2 gap-1.5 overflow-y-auto pr-1">
          ${cfg.columns
            .map(
              (col) => `
            <label class="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800/80 bg-slate-900/70 px-2.5 py-1.5 text-[11px] text-slate-200 hover:border-emerald-500/45">
              <input
                type="checkbox"
                data-export-col="${escapeHtml(col.key)}"
                ${selectedColSet.has(col.key) ? "checked" : ""}
                onchange="toggleExportCol('${escapeHtml(col.key)}')"
                class="h-3.5 w-3.5 accent-emerald-500"
              />
              <span class="truncate">${escapeHtml(col.label)}</span>
            </label>`
            )
            .join("")}
        </div>
      </div>

      <!-- Per-Column Filtering -->
      <div class="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
        <div id="lv-export-filter-heading" class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
          ${renderExportFilterHeadingHtml(ex, activeFilterCount)}
        </div>
        <div id="lv-export-col-tabs" class="custom-scroll mt-2 flex gap-1 overflow-x-auto pb-1">
          ${renderExportColTabsHtml(cfg, ex, activeCol)}
        </div>
        ${
          activeCol
            ? `<div class="mt-2 space-y-2">
                <div class="flex items-center gap-1.5">
                  <input
                    id="lv-export-col-search"
                    type="text"
                    value="${escapeHtml(activeColSearch)}"
                    placeholder="${escapeHtml(activeCol.label)} 포함/초성 필터..."
                    oninput="setExportColTextFilter('${escapeHtml(activeCol.key)}', this.value)"
                    class="h-8 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs text-white outline-none focus:border-emerald-500"
                  />
                  <span id="lv-export-col-clear-wrap">${
                    selectedValsForActive.size > 0 || activeColSearch
                      ? `<button type="button" onclick="clearExportColFilter('${escapeHtml(activeCol.key)}')" class="h-8 rounded-lg border border-slate-700 px-2 text-[11px] text-slate-300 hover:text-white">해제</button>`
                      : ""
                  }</span>
                </div>
                <div id="lv-export-distinct-list" class="custom-scroll max-h-32 space-y-1 overflow-y-auto pr-1">
                  ${renderExportDistinctListHtml(activeCol, distinctVals, selectedValsForActive, activeColSearch)}
                </div>
              </div>`
            : ""
        }
      </div>
    </div>

    ${
      ex.kind === "clients"
        ? `<div class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2 text-xs">
            <span class="text-slate-300">보안 설정: 연락처 · 주민/사업자번호는 기본적으로 마스킹 상태로 추출됩니다.</span>
            <label class="flex cursor-pointer items-center gap-2 font-medium text-emerald-300">
              <input type="checkbox" ${ex.includeDecryptedPii ? "checked" : ""} onchange="toggleExportIncludeDecryptedPii()" class="h-3.5 w-3.5 accent-emerald-500" />
              <span>현재 복호화된 원문 포함</span>
            </label>
          </div>`
        : ""
    }

    <!-- Live Preview (top 3 rows) -->
    <div id="lv-export-preview-section" class="mt-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
      ${renderExportPreviewSectionHtml(cfg, ex, filteredRows, exportCols)}
    </div>

    <div class="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-800 pt-3">
      <button type="button" onclick="window.closeExcelExportModal()" class="h-9 rounded-lg border border-slate-700 px-3.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white">취소</button>
      <button
        type="button"
        id="btn-confirm-excel-export"
        ${filteredRows.length === 0 || exportCols.length === 0 ? "disabled" : ""}
        onclick="executeExcelExportDownload()"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white shadow-sm hover:bg-emerald-500 disabled:opacity-40"
      >
        ${LV_ICONS.fileSpreadsheet}
        <span>엑셀(.xlsx) 다운로드 (${filteredRows.length}건 · ${exportCols.length}열)</span>
      </button>
    </div>
  `;
}

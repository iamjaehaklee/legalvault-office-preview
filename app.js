const FEEDBACK_API_URL =
  "https://nczbouaiqvsezztqhxpk.supabase.co/functions/v1/preview-feedback";
const DEADLINE_ISO = "2026-12-11T18:00:00+09:00";
const DEADLINE_MS = Date.parse(DEADLINE_ISO);
const REMEMBER_STORAGE_KEY = "lv_preview_remember";

const CHOSUNG_LIST = [
  "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ",
  "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];

function extractChosung(input) {
  let out = "";
  for (const ch of String(input || "").trim()) {
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      out += CHOSUNG_LIST[Math.floor((code - 0xac00) / 588)] || "";
    } else if (/^[ㄱ-ㅎa-z0-9]$/i.test(ch)) {
      out += ch.toLowerCase();
    }
  }
  return out;
}

const COURT_ALIASES = [
  { code: "210", name: "서울중앙지방법원", keys: ["서울중앙지방법원", "서울중앙지법", "서울중앙"] },
  { code: "214", name: "서울동부지방법원", keys: ["서울동부지방법원", "서울동부지법", "서울동부"] },
  { code: "250", name: "수원지방법원", keys: ["수원지방법원", "수원지법", "수원"] },
  { code: "260", name: "인천지방법원", keys: ["인천지방법원", "인천지법", "인천"] },
  { code: "510", name: "부산지방법원", keys: ["부산지방법원", "부산지법", "부산"] },
  { code: "230", name: "서울행정법원", keys: ["서울행정법원", "서울행정"] },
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

function formatKst(iso) {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ==========================================
// Rich Fake Sample Data (No Login Required)
// ==========================================
const state = {
  activeTab: "dashboard", // dashboard | matters | matterDetail | clients | security | vault
  selectedMatterId: "m1",
  matterFilter: "all",
  clientQuery: "",
  revealedClients: {},
  feedbackOpen: false,
  feedbackOpenFlag: Date.now() < DEADLINE_MS,
  feedbackItems: [],
  clients: [
    {
      id: "c1",
      type: "person",
      name: "홍길동",
      phone: "010-4821-5678",
      phoneMasked: "***-****-5678",
      idNumber: "890315-1429102",
      idMasked: "890315-1******",
      memo: "부동산 인도 및 손해배상 청구 원고",
    },
    {
      id: "c2",
      type: "corp",
      name: "(주)한빛테크놀로지",
      phone: "02-555-4321",
      phoneMasked: "***-***-4321",
      idNumber: "214-88-90312",
      idMasked: "214-88-*****",
      memo: "SW 개발 용역대금 미지급 사건",
    },
    {
      id: "c3",
      type: "person",
      name: "김민수",
      phone: "010-7710-9012",
      phoneMasked: "***-****-9012",
      idNumber: "921102-1823411",
      idMasked: "921102-1******",
      memo: "형사 사기 피의사건 변호인 선임",
    },
    {
      id: "c4",
      type: "person",
      name: "이수진",
      phone: "010-3329-7788",
      phoneMasked: "***-****-7788",
      idNumber: "850724-2104912",
      idMasked: "850724-2******",
      memo: "가사 재산분할 및 양육비 심판",
    },
  ],
  matters: [
    {
      id: "m1",
      caseNo: "2026가합12345",
      courtName: "서울중앙지방법원",
      title: "홍길동 손해배상(기) 청구",
      category: "민사",
      status: "active",
      leadLawyer: "김정의 대표변호사",
      parties: [
        { name: "홍길동", role: "의뢰인(원고)" },
        { name: "주식회사 알파상사", role: "상대방(피고)" },
      ],
      hearings: [
        {
          id: "h1",
          hearingType: "제1회 변론기일",
          scheduledAt: "2026-12-14T10:30:00+09:00",
          courtroom: "서관 405호 법정",
          source: "법원 API",
          changeState: "updated",
          note: "재판부 사정으로 12/12 -> 12/14 연기 감지",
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
    },
    {
      id: "m2",
      caseNo: "2026가단50912",
      courtName: "수원지방법원",
      title: "(주)한빛테크놀로지 물품·용역대금 청구",
      category: "민사",
      status: "active",
      leadLawyer: "이소속 변호사",
      parties: [
        { name: "(주)한빛테크놀로지", role: "의뢰인(원고)" },
        { name: "(주)넥스트솔루션", role: "상대방(피고)" },
      ],
      hearings: [
        {
          id: "h3",
          hearingType: "변론준비기일",
          scheduledAt: "2026-12-16T11:00:00+09:00",
          courtroom: "본관 302호 법정",
          source: "법원 API",
          changeState: "new",
          note: "금일 법원 동기화로 신규 지정 감지",
        },
      ],
      syncLogs: [
        { status: "성공", detail: "신규 기일 1건 등록", time: "오늘 08:31" },
      ],
    },
    {
      id: "m3",
      caseNo: "2026고단8821",
      courtName: "서울동부지방법원",
      title: "김민수 특정경제범죄가중처벌법(사기) 피의사건",
      category: "형사",
      status: "active",
      leadLawyer: "김정의 대표변호사",
      parties: [
        { name: "김민수", role: "의뢰인(피고인)" },
        { name: "서울동부지방검찰청", role: "상대방(검사)" },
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
    },
    {
      id: "m4",
      caseNo: "2026느단3410",
      courtName: "서울가정법원",
      title: "이수진 재산분할 심판청구",
      category: "가사",
      status: "active",
      leadLawyer: "박수습 변호사",
      parties: [
        { name: "이수진", role: "의뢰인(청구인)" },
        { name: "최현우", role: "상대방" },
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
    { action: "CLIENT_PII_REVEAL", target: "김민수 (연락처)", actor: "김정의", time: "오늘 09:12" },
    { action: "CONFLICT_CHECK_PASS", target: "2026가단50912", actor: "이소속", time: "어제 17:45" },
    { action: "MFA_AAL2_VERIFIED", target: "MacBook Pro (203.0.113.10)", actor: "김정의", time: "어제 09:01" },
  ],
};

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add("hidden"), 3200);
}

function appendAudit(action, target, actor = "김정의 (미리보기)") {
  state.auditLogs.unshift({
    action,
    target,
    actor,
    time: "방금 전",
  });
}

function getAllHearings() {
  const list = [];
  for (const m of state.matters) {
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
}

function renderDashboard() {
  const allHearings = getAllHearings();
  const unacked = allHearings.filter((h) => h.changeState !== "confirmed");
  const activeCount = state.matters.filter((m) => m.status === "active").length;

  return `
    <div class="space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl font-bold text-white">오늘의 기일 & 사건 현황</h1>
          <p class="text-xs text-slate-400">
            가짜 샘플 데이터를 기반으로 소형 법률사무소의 핵심 업무 흐름과 보안 통제를 체험할 수 있습니다.
          </p>
        </div>
        <div class="flex gap-2">
          <button type="button" onclick="openSearchModal()" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500">
            ⌘K 통합검색 체험
          </button>
          <button type="button" onclick="openIntakeModal()" class="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500">
            + 빠른 사건 등록
          </button>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <p class="text-xs text-slate-400">진행 중 사건</p>
          <p class="mt-1 text-2xl font-bold text-white">${activeCount}건</p>
          <p class="mt-1 text-[11px] text-emerald-400">PostgreSQL RLS 테넌트 격리</p>
        </div>
        <div class="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
          <p class="text-xs text-amber-300">미확인(Ack 필요) 기일</p>
          <p class="mt-1 text-2xl font-bold text-amber-300">${unacked.length}건</p>
          <p class="mt-1 text-[11px] text-amber-200/70">D-3 미확인 시 파트너 에스컬레이션</p>
        </div>
        <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <p class="text-xs text-slate-400">암호화 보호 고객</p>
          <p class="mt-1 text-2xl font-bold text-white">${state.clients.length}명</p>
          <p class="mt-1 text-[11px] text-sky-400">AES-256-GCM + Blind Index</p>
        </div>
        <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <p class="text-xs text-slate-400">법원 동기화 상태</p>
          <p class="mt-1 text-2xl font-bold text-emerald-400">정상</p>
          <p class="mt-1 text-[11px] text-slate-400">매일 08:30 / 14:00 자동 체크</p>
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
                  <p class="mt-0.5 text-xs text-slate-400">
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
            <span class="text-[11px] text-slate-400">법원 API + 전자소송 임포트</span>
          </div>
          <div class="space-y-2.5">
            ${allHearings
              .map(
                (h) => `
              <button type="button" onclick="openMatter('${h.matterId}')" class="block w-full rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-left transition hover:border-slate-600">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-sm font-medium text-white">${escapeHtml(h.caseNo)} · ${escapeHtml(h.hearingType)}</span>
                  <span class="text-xs font-medium text-sky-300">${formatKst(h.scheduledAt)}</span>
                </div>
                <p class="mt-1 text-xs text-slate-400">${escapeHtml(h.courtName)} ${escapeHtml(h.courtroom)} · ${escapeHtml(h.matterTitle)}</p>
              </button>
            `
              )
              .join("")}
          </div>
        </section>

        <section class="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div class="mb-4 flex items-center justify-between">
            <h2 class="text-sm font-semibold text-white">최근 감사로그 (실시간 체험)</h2>
            <button type="button" onclick="switchTab('security')" class="text-xs text-emerald-400 hover:underline">전체 보안 로그 →</button>
          </div>
          <div class="space-y-2">
            ${state.auditLogs
              .slice(0, 6)
              .map(
                (log) => `
              <div class="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/70 px-3 py-2 text-xs">
                <div>
                  <span class="font-mono font-semibold text-emerald-300">${escapeHtml(log.action)}</span>
                  <span class="ml-2 text-slate-300">${escapeHtml(log.target)}</span>
                </div>
                <span class="text-[11px] text-slate-500">${escapeHtml(log.actor)} · ${escapeHtml(log.time)}</span>
              </div>
            `
              )
              .join("")}
          </div>
        </section>
      </div>
    </div>
  `;
}

function renderMatters() {
  const filtered = state.matters.filter((m) => {
    if (state.matterFilter === "active") return m.status === "active";
    if (state.matterFilter === "unacked") {
      return m.hearings.some((h) => h.changeState !== "confirmed");
    }
    if (state.matterFilter === "this_week") {
      const limit = Date.now() + 7 * 24 * 60 * 60 * 1000;
      return m.hearings.some((h) => Date.parse(h.scheduledAt) <= limit);
    }
    return true;
  });

  const filters = [
    { key: "all", label: "전체" },
    { key: "active", label: "진행중" },
    { key: "this_week", label: "이번주 기일" },
    { key: "unacked", label: "미확인 기일" },
  ];

  return `
    <div class="space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl font-bold text-white">사건 관리</h1>
          <p class="text-xs text-slate-400">한 줄 사건번호 파서와 실시간 이해충돌 경고로 20초 내 사건을 등록합니다.</p>
        </div>
        <button type="button" onclick="openIntakeModal()" class="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500">
          + 빠른 사건 등록
        </button>
      </div>

      <div class="flex flex-wrap gap-2">
        ${filters
          .map(
            (f) => `
          <button type="button" onclick="setMatterFilter('${f.key}')" class="rounded-lg px-3 py-1.5 text-xs font-medium transition ${
            state.matterFilter === f.key
              ? "bg-emerald-600 text-white"
              : "border border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
          }">${f.label}</button>
        `
          )
          .join("")}
      </div>

      <div class="space-y-3">
        ${filtered
          .map(
            (m) => `
          <button type="button" onclick="openMatter('${m.id}')" class="block w-full rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-left transition hover:border-slate-600">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2">
                <span class="rounded bg-sky-500/15 px-2 py-0.5 text-[11px] font-medium text-sky-300">${escapeHtml(m.category)}</span>
                <span class="text-sm font-semibold text-white">${escapeHtml(m.caseNo)} · ${escapeHtml(m.title)}</span>
              </div>
              <span class="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">${escapeHtml(m.courtName || "법원 미지정")} · ${escapeHtml(m.leadLawyer)}</span>
            </div>
            <div class="mt-2.5 flex flex-wrap gap-2">
              ${m.parties
                .map(
                  (p) => `
                <span class="rounded-md bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300">
                  ${escapeHtml(p.role)}: ${escapeHtml(p.name)}
                </span>
              `
                )
                .join("")}
            </div>
          </button>
        `
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderMatterDetail() {
  const m = state.matters.find((x) => x.id === state.selectedMatterId) || state.matters[0];
  return `
    <div class="space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button type="button" onclick="switchTab('matters')" class="mb-1 text-xs text-slate-400 hover:text-white">
            ← 사건 목록으로
          </button>
          <h1 class="text-xl font-bold text-white">${escapeHtml(m.caseNo)} · ${escapeHtml(m.title)}</h1>
          <p class="text-xs text-slate-400">${escapeHtml(m.courtName)} · 담당: ${escapeHtml(m.leadLawyer)}</p>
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
            <span class="text-slate-400">${escapeHtml(p.role)}: </span>
            <span class="font-medium text-white">${escapeHtml(p.name)}</span>
          </div>
        `
          )
          .join("")}
      </div>

      <section class="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 class="mb-4 text-sm font-semibold text-white">기일 히스토리 & 확인(Ack)</h2>
        <div class="space-y-2.5">
          ${m.hearings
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
                <p class="mt-0.5 text-xs text-slate-400">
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
            .join("")}
        </div>
      </section>

      <section class="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
        <h2 class="mb-3 text-xs font-semibold text-slate-300">법원 동기화 이력</h2>
        <div class="space-y-1.5 text-xs text-slate-400">
          ${
            m.syncLogs.length === 0
              ? "<p>아직 동기화 이력이 없습니다. 우측 상단 동기화 버튼을 눌러 체험해 보세요.</p>"
              : m.syncLogs
                  .map(
                    (s) => `
                <div class="flex justify-between rounded bg-slate-950/60 px-3 py-2">
                  <span>[${escapeHtml(s.status)}] ${escapeHtml(s.detail)}</span>
                  <span class="text-slate-500">${escapeHtml(s.time)}</span>
                </div>
              `
                  )
                  .join("")
          }
        </div>
      </section>
    </div>
  `;
}

function renderClients() {
  const q = state.clientQuery.trim();
  const qNorm = q.toLowerCase();
  const qCho = extractChosung(q);

  const rows = state.clients.filter((c) => {
    if (!q) return true;
    if (/^\d{4}$/.test(q)) {
      return c.phone.replace(/\D/g, "").endsWith(q);
    }
    return (
      c.name.toLowerCase().includes(qNorm) ||
      extractChosung(c.name).includes(qCho) ||
      c.memo.toLowerCase().includes(qNorm)
    );
  });

  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-xl font-bold text-white">고객(의뢰인) · PII 암호화 관리</h1>
        <p class="text-xs text-slate-400">
          주민번호·연락처는 DB에 AES-256-GCM 암호화 저장되며, 원문 열람 시 즉시 감사로그가 기록됩니다.
        </p>
      </div>

      <div class="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5">
        <input
          type="text"
          value="${escapeHtml(state.clientQuery)}"
          oninput="setClientQuery(this.value)"
          placeholder="성명, 한글 초성(ㅎㄱㄷ), 전화번호 뒷4자리(5678, 4321) 입력..."
          class="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
        />
      </div>

      <div class="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-slate-800 bg-slate-900 text-xs text-slate-400">
            <tr>
              <th class="px-4 py-3">구분</th>
              <th class="px-4 py-3">성명 / 법인명</th>
              <th class="px-4 py-3">연락처</th>
              <th class="px-4 py-3">주민/사업자번호</th>
              <th class="px-4 py-3">PII 복호화</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/80">
            ${rows
              .map((c) => {
                const isRevealed = Boolean(state.revealedClients[c.id]);
                return `
                <tr class="hover:bg-slate-900/80">
                  <td class="px-4 py-3 text-xs text-slate-400">${c.type === "corp" ? "법인" : "개인"}</td>
                  <td class="px-4 py-3 font-medium text-white">${escapeHtml(c.name)}</td>
                  <td class="px-4 py-3 font-mono text-xs ${isRevealed ? "text-emerald-300" : "text-slate-300"}">
                    ${isRevealed ? escapeHtml(c.phone) : escapeHtml(c.phoneMasked)}
                  </td>
                  <td class="px-4 py-3 font-mono text-xs ${isRevealed ? "text-emerald-300" : "text-slate-300"}">
                    ${isRevealed ? escapeHtml(c.idNumber) : escapeHtml(c.idMasked)}
                  </td>
                  <td class="px-4 py-3">
                    <button type="button" onclick="toggleRevealPii('${c.id}')" class="rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:border-emerald-500 hover:text-emerald-300">
                      ${isRevealed ? "다시 가리기" : "👁 원문 보기 (로그기록)"}
                    </button>
                  </td>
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

function renderSecurity() {
  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-xl font-bold text-white">보안 통제 · Kill Switch · 감사로그</h1>
        <p class="text-xs text-slate-400">
          PostgreSQL RLS 테넌트 격리, TOTP 2차 인증, 퇴사자 원격 세션 차단(Kill Switch)을 한 화면에서 통제합니다.
        </p>
      </div>

      <div class="grid gap-3 sm:grid-cols-3">
        <div class="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4">
          <p class="text-xs font-semibold text-emerald-300">RLS 테넌트 격리</p>
          <p class="mt-1 text-xs text-slate-300">FORCE ROW LEVEL SECURITY + BFF 전용 최소권한 역할</p>
        </div>
        <div class="rounded-2xl border border-sky-500/30 bg-sky-500/5 p-4">
          <p class="text-xs font-semibold text-sky-300">TOTP MFA (aal2) 의무화</p>
          <p class="mt-1 text-xs text-slate-300">1차 비밀번호만으로는 사건·고객 API 접근 차단</p>
        </div>
        <div class="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
          <p class="text-xs font-semibold text-amber-300">Append-Only 감사로그</p>
          <p class="mt-1 text-xs text-slate-300">앱 DB 계정에 UPDATE/DELETE 권한 미부여</p>
        </div>
      </div>

      <section class="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 class="mb-4 text-sm font-semibold text-white">구성원 접근 통제 & 원격 Kill Switch 체험</h2>
        <div class="space-y-2.5">
          ${state.teamUsers
            .map(
              (u) => `
            <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-3">
              <div>
                <p class="text-sm font-medium text-white">${escapeHtml(u.name)} <span class="text-xs text-slate-400">(${escapeHtml(u.email)})</span></p>
                <p class="text-xs text-slate-400">
                  인증: ${escapeHtml(u.mfa)} · 상태:
                  <span class="${u.status === "active" ? "text-emerald-400" : "text-rose-400 font-semibold"}">${u.status === "active" ? "활성" : "정지됨 (모든 세션 차단)"}</span>
                </p>
              </div>
              ${
                u.role !== "owner"
                  ? `<button type="button" onclick="toggleUserKillSwitch('${u.id}')" class="rounded-lg border px-3 py-1.5 text-xs font-medium ${
                      u.status === "active"
                        ? "border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                        : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                    }">${u.status === "active" ? "⚡ 즉시 정지 (Kill Switch)" : "재활성화"}</button>`
                  : `<span class="rounded bg-slate-800 px-2.5 py-1 text-[11px] text-slate-400">대표변호사 (본인)</span>`
              }
            </div>
          `
            )
            .join("")}
        </div>
      </section>

      <section class="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 class="mb-3 text-sm font-semibold text-white">불변 감사로그 스트림</h2>
        <div class="space-y-1.5 font-mono text-xs">
          ${state.auditLogs
            .map(
              (l) => `
            <div class="flex flex-wrap justify-between gap-2 rounded-lg bg-slate-950/70 px-3 py-2">
              <span><span class="text-emerald-400">${escapeHtml(l.action)}</span> · ${escapeHtml(l.target)}</span>
              <span class="text-slate-500">${escapeHtml(l.actor)} · ${escapeHtml(l.time)}</span>
            </div>
          `
            )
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
        <h1 class="text-xl font-bold text-white">보안 문서고 & 중·대형 로펌 확장 컨셉</h1>
        <p class="text-xs text-slate-400">
          Phase 2~3 확장 예정인 Zero-Download 보안 뷰어(동적 포렌식 워터마크)와 Ethical Wall(존재 은닉) 컨셉 목업입니다.
        </p>
      </div>

      <div class="grid gap-6 lg:grid-cols-3">
        <!-- Zero-Download Secure Viewer Mockup -->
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

        <!-- Ethical Wall Concept -->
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

function renderApp() {
  renderNav();
  const root = document.getElementById("app-content");
  if (state.activeTab === "dashboard") root.innerHTML = renderDashboard();
  else if (state.activeTab === "matters") root.innerHTML = renderMatters();
  else if (state.activeTab === "matterDetail") root.innerHTML = renderMatterDetail();
  else if (state.activeTab === "clients") root.innerHTML = renderClients();
  else if (state.activeTab === "security") root.innerHTML = renderSecurity();
  else if (state.activeTab === "vault") root.innerHTML = renderVaultConcept();
}

// ==========================================
// Interactive Demo Actions
// ==========================================
window.switchTab = function (tab) {
  state.activeTab = tab;
  renderApp();
};

window.openMatter = function (matterId) {
  state.selectedMatterId = matterId;
  state.activeTab = "matterDetail";
  renderApp();
};

window.setMatterFilter = function (key) {
  state.matterFilter = key;
  renderApp();
};

window.setClientQuery = function (val) {
  state.clientQuery = val;
  renderApp();
};

window.ackDemoHearing = function (matterId, hearingId) {
  const m = state.matters.find((x) => x.id === matterId);
  const h = m?.hearings.find((x) => x.id === hearingId);
  if (!h) return;
  h.changeState = "confirmed";
  appendAudit("COURT_HEARING_ACK", `${m.caseNo} ${h.hearingType}`);
  showToast(`✓ ${m.caseNo} ${h.hearingType} 확인(Ack) 완료 (감사로그 기록)`);
  renderApp();
};

window.simulateCourtSync = function (matterId) {
  const m = state.matters.find((x) => x.id === matterId);
  if (!m) return;
  const newId = `h_sync_${Date.now()}`;
  m.hearings.push({
    id: newId,
    hearingType: "선고기일 (신규 동기화)",
    scheduledAt: "2027-01-22T10:00:00+09:00",
    courtroom: "서관 405호 법정",
    source: "법원 API",
    changeState: "new",
    note: "방금 동기화로 신규 지정 감지",
  });
  m.syncLogs.unshift({
    status: "성공",
    detail: "신규 기일 1건 감지 (선고기일)",
    time: "방금 전",
  });
  appendAudit("COURT_HEARING_SYNC", `${m.caseNo} 신규 기일 1건`);
  showToast("법원 동기화 완료: 신규 선고기일 1건이 감지되었습니다.");
  renderApp();
};

window.toggleRevealPii = function (clientId) {
  if (state.revealedClients[clientId]) {
    delete state.revealedClients[clientId];
    renderApp();
    return;
  }
  const c = state.clients.find((x) => x.id === clientId);
  state.revealedClients[clientId] = true;
  appendAudit("CLIENT_PII_REVEAL", `${c?.name || clientId} 원문 열람`);
  showToast(`${c?.name || "고객"} 개인정보 열람 — 감사로그에 기록되었습니다.`);
  renderApp();
};

window.toggleUserKillSwitch = function (userId) {
  const u = state.teamUsers.find((x) => x.id === userId);
  if (!u) return;
  u.status = u.status === "active" ? "suspended" : "active";
  appendAudit(
    u.status === "suspended" ? "USER_KILL_SWITCH_SUSPEND" : "USER_REACTIVATE",
    u.email
  );
  showToast(
    u.status === "suspended"
      ? `⚡ ${u.name} 계정이 즉시 정지(Kill Switch)되었습니다.`
      : `${u.name} 계정이 재활성화되었습니다.`
  );
  renderApp();
};

// ==========================================
// Search Modal (Cmd+K)
// ==========================================
function runDemoSearch(raw) {
  const q = String(raw || "").trim();
  const container = document.getElementById("search-modal-results");
  if (!q) {
    container.innerHTML = `<p class="px-3 py-6 text-center text-xs text-slate-500">사건번호, 당사자명, 한글 초성(ㅎㄱㄷ), 전화번호 뒷4자리를 입력해 보세요.</p>`;
    return;
  }

  const compact = q.replace(/[\s-]+/g, "").toLowerCase();
  const qNorm = q.toLowerCase();
  const qCho = extractChosung(q);
  const hits = [];

  for (const m of state.matters) {
    const caseMatch = m.caseNo.toLowerCase().includes(compact);
    const titleMatch = m.title.toLowerCase().includes(qNorm);
    const partyMatch = m.parties.some(
      (p) =>
        p.name.toLowerCase().includes(qNorm) ||
        (qCho && extractChosung(p.name).includes(qCho))
    );
    if (caseMatch || titleMatch || partyMatch) {
      hits.push({
        type: "matter",
        id: m.id,
        title: `${m.caseNo} · ${m.title}`,
        sub: `${m.courtName} · ${m.parties.map((p) => p.name).join(" vs ")}`,
        badge: caseMatch ? "사건번호" : "당사자/초성",
      });
    }
  }

  for (const c of state.clients) {
    const isPhone = /^\d{4}$/.test(q) && c.phone.replace(/\D/g, "").endsWith(q);
    const isName =
      c.name.toLowerCase().includes(qNorm) ||
      (qCho && extractChosung(c.name).includes(qCho));
    if (isPhone || isName) {
      hits.push({
        type: "client",
        id: c.id,
        title: c.name,
        sub: isPhone ? `전화번호 끝자리 ${q} (Blind Index 매칭)` : c.memo,
        badge: isPhone ? "뒷4자리" : "고객",
      });
    }
  }

  if (hits.length === 0) {
    container.innerHTML = `<p class="px-3 py-6 text-center text-xs text-slate-500">일치하는 샘플 데이터가 없습니다.</p>`;
    return;
  }

  container.innerHTML = hits
    .map(
      (h) => `
    <button type="button" class="search-hit-btn flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-slate-800" data-type="${h.type}" data-id="${h.id}">
      <div>
        <p class="text-sm font-medium text-white">${escapeHtml(h.title)}</p>
        <p class="text-xs text-slate-400">${escapeHtml(h.sub)}</p>
      </div>
      <span class="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-emerald-300">${escapeHtml(h.badge)}</span>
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
// Feedback Drawer (Edge Function + Remember Checkbox)
// ==========================================
const SCREEN_LABELS = {
  general: "전체 컨셉",
  dashboard: "대시보드/기일",
  matters: "사건관리/입력",
  search: "통합검색",
  clients: "고객/PII",
  security: "보안/KillSwitch",
  vault: "문서고/확장",
};

function getCurrentScreenKey() {
  if (state.activeTab === "matterDetail") return "matters";
  return state.activeTab || "general";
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
  const form = document.getElementById("feedback-form");
  if (!open) {
    closedBanner.classList.remove("hidden");
    form.classList.add("hidden");
  } else {
    closedBanner.classList.add("hidden");
    form.classList.remove("hidden");
  }
}

function renderFeedbackList() {
  const count = state.feedbackItems.length;
  document.getElementById("feedback-count-badge").textContent = String(count);
  document.getElementById("feedback-count-float").textContent = String(count);
  document.getElementById("fb-list-count").textContent = String(count);

  const listEl = document.getElementById("fb-list");
  if (count === 0) {
    listEl.innerHTML = `<p class="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center text-xs text-slate-500">아직 등록된 의견이 없습니다. 첫 번째 의견을 남겨 주세요.</p>`;
    return;
  }

  listEl.innerHTML = state.feedbackItems
    .map(
      (item) => `
    <div class="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
      <div class="mb-1.5 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold text-white">${escapeHtml(item.nickname)}</span>
          <span class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-emerald-300">${escapeHtml(SCREEN_LABELS[item.screen_key] || item.screen_key)}</span>
        </div>
        <span class="text-[10px] text-slate-500">${formatKst(item.created_at)}</span>
      </div>
      <p class="whitespace-pre-wrap text-xs leading-relaxed text-slate-300">${escapeHtml(item.content)}</p>
    </div>
  `
    )
    .join("");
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
  } catch {
    // Keep existing UI state silently if offline
  }
}

function loadRememberedCredentials() {
  try {
    const raw = localStorage.getItem(REMEMBER_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.nickname) document.getElementById("fb-nickname").value = saved.nickname;
    if (saved.password) document.getElementById("fb-password").value = saved.password;
    document.getElementById("fb-remember").checked = true;
  } catch {
    // Ignore storage errors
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
}

function openFeedbackDrawer() {
  document.getElementById("fb-screen").value = getCurrentScreenKey();
  const drawer = document.getElementById("feedback-drawer");
  drawer.classList.remove("hidden");
  drawer.classList.add("flex");
  fetchFeedbackList();
}

function closeFeedbackDrawer() {
  const drawer = document.getElementById("feedback-drawer");
  drawer.classList.add("hidden");
  drawer.classList.remove("flex");
}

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

  // Search modal events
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
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      window.openSearchModal();
    } else if (e.key === "Escape") {
      closeSearchModal();
      closeIntakeModal();
      closeFeedbackDrawer();
    }
  });

  // Intake modal events
  document.getElementById("btn-close-intake").addEventListener("click", closeIntakeModal);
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
    const clientPhone = document.getElementById("intake-client-phone").value.trim() || "010-0000-0000";
    const oppName = document.getElementById("intake-opponent-name").value.trim();
    const customTitle = document.getElementById("intake-title").value.trim();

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
      caseNo,
      courtName: parsed?.courtName || "서울중앙지방법원",
      title: customTitle || `${clientName} · ${caseNo}`,
      category: "민사",
      status: "active",
      leadLawyer: "김정의 대표변호사",
      parties: [
        { name: clientName, role: "의뢰인(원고)" },
        ...(oppName ? [{ name: oppName, role: "상대방(피고)" }] : []),
      ],
      hearings: [],
      syncLogs: [],
    });

    appendAudit("MATTER_CREATE", `${caseNo} (${clientName})`);
    closeIntakeModal();
    document.getElementById("intake-form").reset();
    document.getElementById("intake-parsed-preview").textContent = "";
    showToast(`✓ ${caseNo} 사건이 데모 목록에 등록되었습니다.`);
    window.openMatter(newMatterId);
  });

  // Feedback drawer events
  document.getElementById("btn-open-feedback-banner").addEventListener("click", openFeedbackDrawer);
  document.getElementById("btn-open-feedback-header").addEventListener("click", openFeedbackDrawer);
  document.getElementById("btn-open-feedback-float").addEventListener("click", openFeedbackDrawer);
  document.getElementById("btn-close-feedback").addEventListener("click", closeFeedbackDrawer);
  document.getElementById("btn-refresh-feedback").addEventListener("click", fetchFeedbackList);
  document.getElementById("feedback-drawer").addEventListener("click", (e) => {
    if (e.target.id === "feedback-drawer") closeFeedbackDrawer();
  });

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
      const res = await fetch(FEEDBACK_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ screenKey, nickname, password, content }),
      });
      const data = await res.json();
      if (!res.ok) {
        errEl.textContent = data.error || "의견 등록에 실패했습니다.";
        errEl.classList.remove("hidden");
        if (res.status === 403) {
          state.feedbackOpenFlag = false;
          updateCountdown();
        }
        return;
      }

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
    } catch {
      errEl.textContent = "네트워크 오류로 의견을 등록하지 못했습니다.";
      errEl.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "의견 등록하기";
    }
  });
});

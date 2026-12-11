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
  return { text: `${kstDate} (${weekday}) ${kstTime}`, dLabel, urgent: diffDays >= 0 && diffDays <= 1 };
}

// ==========================================
// Rich 100% Fake Sample Data (Lawtop 25-col + Staff/Lawyer RLS)
// ==========================================
const state = {
  activeTab: "matters", // Start directly or keep dashboard? Keep dashboard default for first impression
  activePersonaId: "u1", // u1: owner, u2: lawyer, u3: staff
  selectedMatterId: "m1",
  inspectorOpen: false,
  matterQuery: "",
  matterFilter: "all",
  matterSubCat: "all",
  matterLawyer: "all",
  matterSort: "hearing",
  colPreset: "core", // core | all
  colPickerOpen: false,
  visibleCols: {
    externalKey: false,
    managementNo: true,
    retainedOn: true,
    assistantStaff: false,
    assignedDepartment: false,
    relatedCaseNo: false,
    resultNote: false,
    registeredAt: false,
    spare1: false,
  },
  clientQuery: "",
  revealedClients: {},
  feedbackOpen: false,
  feedbackOpenFlag: Date.now() < DEADLINE_MS,
  feedbackItems: [],
  captureMode: false,
  captureDraft: null,
  showPins: true,
  feedbackFilter: "all", // current | all
  openReplyThreadId: null,
  lightboxThreadId: null,
  staffLawyerMap: {
    u3: ["u2"], // 박송무 과장 -> 이소속 변호사 담당 사건 접근 허용
  },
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
    {
      id: "c5",
      type: "corp",
      name: "(주)청명로지스",
      phone: "031-442-1190",
      phoneMasked: "***-***-1190",
      idNumber: "134-81-55210",
      idMasked: "134-81-*****",
      memo: "행정 과징금 취소소송 원고",
    },
  ],
  matters: [
    {
      id: "m1",
      externalKey: "J202612010001",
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
    },
    {
      id: "m2",
      externalKey: "J202612020002",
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
    },
    {
      id: "m3",
      externalKey: "J202611150003",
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
    },
    {
      id: "m4",
      externalKey: "J202611200004",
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
    },
    {
      id: "m5",
      externalKey: "J202612040005",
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
    },
    {
      id: "m6",
      externalKey: "J202610100006",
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

function buildSearchIndex(m) {
  const partyText = m.parties.map((p) => `${p.name} ${p.position || ""}`).join(" ");
  const full = [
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
    partyText,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return {
    full,
    compact: full.replace(/[\s-]+/g, ""),
    chosung: extractChosung(`${m.title} ${partyText} ${m.courtName || ""} ${m.handlingLawyer || ""}`),
  };
}

function getFilteredMatters() {
  const visible = getVisibleMatters();
  const q = state.matterQuery.trim().toLowerCase();
  const qCompact = q.replace(/[\s-]+/g, "");
  const qCho = extractChosung(state.matterQuery);
  const now = Date.now();
  const weekLimit = now + 7 * 24 * 60 * 60 * 1000;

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

    if (q) {
      const idx = buildSearchIndex(m);
      const textHit = idx.full.includes(q) || idx.compact.includes(qCompact);
      const choHit = qCho.length > 0 && idx.chosung.includes(qCho);
      if (!textHit && !choHit) return false;
    }
    return true;
  });

  list.sort((a, b) => {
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

function renderDashboard() {
  const visibleMatters = getVisibleMatters();
  const allHearings = getAllHearings();
  const unacked = allHearings.filter((h) => h.changeState !== "confirmed");
  const activeCount = visibleMatters.filter((m) => m.status === "active").length;
  const persona = getActivePersona();

  return `
    <div class="space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl font-bold text-white">오늘의 기일 &amp; 사건 현황</h1>
          <p class="text-xs text-slate-400">
            현재 접속 역할: <strong class="text-emerald-300">${escapeHtml(persona.name)}</strong> (${escapeHtml(persona.role)}) · 접근 가능 사건 ${visibleMatters.length}/${state.matters.length}건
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

      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <p class="text-xs text-slate-400">접근 가능 진행 사건</p>
          <p class="mt-1 text-2xl font-bold tabular-nums text-white">${activeCount}건</p>
          <p class="mt-1 text-[11px] text-emerald-400">사건 단위 RLS 자동 필터링</p>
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
            ${allHearings
              .map(
                (h) => `
              <button type="button" onclick="openMatter('${h.matterId}')" class="block w-full rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-left hover:border-slate-600">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-sm font-medium text-white">${escapeHtml(h.caseNo)} · ${escapeHtml(h.hearingType)}</span>
                  <span class="text-xs font-medium tabular-nums text-sky-300">${formatKst(h.scheduledAt)}</span>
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
            <button type="button" onclick="switchTab('security')" class="text-xs text-emerald-400 hover:underline">권한 매핑 · 보안 로그 →</button>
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

// ==========================================
// Zero-Latency Lawtop 25-Col Matters Workspace
// ==========================================
function renderMattersTableHtml(filtered) {
  const c = state.visibleCols;
  if (filtered.length === 0) {
    return `
      <div class="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-12 text-center">
        <p class="text-sm font-medium text-slate-300">조건에 맞는 사건이 없습니다.</p>
        <p class="mt-1 text-xs text-slate-500">검색어나 역할 권한(보안 탭)을 확인해 주세요.</p>
      </div>
    `;
  }

  return `
    <div class="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
      <div class="custom-scroll max-h-[68vh] overflow-auto">
        <table class="w-full whitespace-nowrap text-left text-xs">
          <thead class="sticky top-0 z-10 border-b border-slate-800 bg-slate-900 text-slate-400">
            <tr>
              <th class="px-3 py-2.5">사건번호 · 사건명</th>
              <th class="px-3 py-2.5">의뢰인 (지위)</th>
              <th class="px-3 py-2.5">상대방</th>
              <th class="px-3 py-2.5">계속기관 · 부서</th>
              <th class="px-3 py-2.5">기일명 · 잔여일 · 시각</th>
              <th class="px-3 py-2.5">전자 / 소분류</th>
              <th class="px-3 py-2.5">수임 / 수행</th>
              ${c.assistantStaff ? '<th class="px-3 py-2.5">보조</th>' : ""}
              ${c.assignedDepartment ? '<th class="px-3 py-2.5">담당부서</th>' : ""}
              ${c.retainedOn ? '<th class="px-3 py-2.5">수임일</th>' : ""}
              ${c.managementNo ? '<th class="px-3 py-2.5">관리번호</th>' : ""}
              ${c.externalKey ? '<th class="px-3 py-2.5">키값</th>' : ""}
              ${c.relatedCaseNo ? '<th class="px-3 py-2.5">관련사건</th>' : ""}
              ${c.resultNote ? '<th class="px-3 py-2.5">특이[결과]</th>' : ""}
              ${c.registeredAt ? '<th class="px-3 py-2.5">등록일 / 등록인</th>' : ""}
              ${c.spare1 ? '<th class="px-3 py-2.5">Spare1 / 2</th>' : ""}
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/80">
            ${filtered
              .map((m) => {
                const isSelected = state.inspectorOpen && m.id === state.selectedMatterId;
                const clientP = m.parties.filter((p) => p.role === "의뢰인");
                const oppP = m.parties.filter((p) => p.role === "상대방");
                const nextH = m.hearings[0];
                const hBadge = nextH ? formatHearingBadge(nextH.scheduledAt) : null;
                const unacked = m.hearings.filter((h) => h.changeState !== "confirmed").length;

                return `
                  <tr
                    data-matter-row="${m.id}"
                    class="cursor-pointer ${
                      isSelected ? "bg-emerald-950/40" : "hover:bg-slate-800/50"
                    }"
                  >
                    <td class="px-3 py-2.5">
                      <div class="max-w-[220px] truncate">
                        <span class="font-mono font-semibold tabular-nums text-emerald-300">${escapeHtml(m.caseNo)}</span>
                        ${
                          unacked > 0
                            ? `<span class="ml-1 rounded bg-amber-500/20 px-1 py-0.2 text-[10px] font-semibold text-amber-300">Ack ${unacked}</span>`
                            : ""
                        }
                        <p class="truncate text-slate-200">${escapeHtml(m.title)}</p>
                      </div>
                    </td>
                    <td class="px-3 py-2.5">
                      ${clientP
                        .map(
                          (p) =>
                            `<span class="font-medium text-white">${escapeHtml(p.name)}</span> <span class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-sky-300">${escapeHtml(p.position || m.clientPosition || "")}</span>`
                        )
                        .join(" ")}
                    </td>
                    <td class="px-3 py-2.5 text-slate-300">${escapeHtml(oppP.map((p) => p.name).join(", ") || "-")}</td>
                    <td class="px-3 py-2.5 text-slate-300">${escapeHtml([m.courtName, m.courtDepartment].filter(Boolean).join(" · ") || "-")}</td>
                    <td class="px-3 py-2.5 tabular-nums">
                      ${
                        hBadge
                          ? `<span class="mr-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              hBadge.urgent ? "bg-rose-500/20 text-rose-300" : "bg-amber-500/20 text-amber-300"
                            }">${hBadge.dLabel}</span><span class="text-slate-200">${escapeHtml(nextH.hearingType)} · ${hBadge.text}</span>`
                          : '<span class="text-slate-500">-</span>'
                      }
                    </td>
                    <td class="px-3 py-2.5">
                      ${m.isElectronic ? '<span class="mr-1 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">ELEC</span>' : ""}
                      <span class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">${escapeHtml(m.subCategory)}</span>
                    </td>
                    <td class="px-3 py-2.5 text-slate-300">${escapeHtml(m.retainingLawyer || "-")} / ${escapeHtml(m.handlingLawyer || "-")}</td>
                    ${c.assistantStaff ? `<td class="px-3 py-2.5 text-slate-400">${escapeHtml(m.assistantStaff || "-")}</td>` : ""}
                    ${c.assignedDepartment ? `<td class="px-3 py-2.5 text-slate-400">${escapeHtml(m.assignedDepartment || "-")}</td>` : ""}
                    ${c.retainedOn ? `<td class="px-3 py-2.5 tabular-nums text-slate-400">${escapeHtml(m.retainedOn || "-")}</td>` : ""}
                    ${c.managementNo ? `<td class="px-3 py-2.5 font-mono tabular-nums text-slate-400">${escapeHtml(m.managementNo || "-")}</td>` : ""}
                    ${c.externalKey ? `<td class="px-3 py-2.5 font-mono tabular-nums text-slate-400">${escapeHtml(m.externalKey || "-")}</td>` : ""}
                    ${c.relatedCaseNo ? `<td class="px-3 py-2.5 font-mono text-slate-400">${escapeHtml(m.relatedCaseNo || "-")}</td>` : ""}
                    ${c.resultNote ? `<td class="px-3 py-2.5 text-slate-400">${escapeHtml(m.resultNote || "-")}</td>` : ""}
                    ${c.registeredAt ? `<td class="px-3 py-2.5 tabular-nums text-slate-400">${escapeHtml(m.registeredAt || "-")} / ${escapeHtml(m.registeredByName || "-")}</td>` : ""}
                    ${c.spare1 ? `<td class="px-3 py-2.5 text-slate-400">${escapeHtml([m.spare1, m.spare2].filter(Boolean).join(" / ") || "-")}</td>` : ""}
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

function renderInspectorHtml(m) {
  if (!state.inspectorOpen || !m) return "";
  return `
    <div class="custom-scroll sticky top-20 max-h-[76vh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900/95 p-5 shadow-2xl">
      <div class="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="font-mono text-xs font-bold text-emerald-400">${escapeHtml(m.caseNo)}</span>
            ${m.isElectronic ? '<span class="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">ELEC</span>' : ""}
            <span class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">${escapeHtml(m.subCategory)}</span>
          </div>
          <h2 class="mt-1 truncate text-base font-semibold text-white">${escapeHtml(m.title)}</h2>
          <p class="text-xs text-slate-400">${escapeHtml([m.courtName, m.courtDepartment].filter(Boolean).join(" · "))}</p>
        </div>
        <button type="button" onclick="closeInspector()" class="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white" title="닫기 (ESC)">✕</button>
      </div>

      <div class="mt-3 flex flex-wrap gap-2">
        <button type="button" onclick="simulateCourtSync('${m.id}')" class="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500">
          ↻ 지금 법원 동기화
        </button>
        <button type="button" onclick="openMatter('${m.id}')" class="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500">
          전체 상세 화면 →
        </button>
      </div>

      <div class="mt-4 flex flex-wrap gap-1.5">
        ${m.parties
          .map(
            (p) =>
              `<span class="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-200">${escapeHtml(p.position || p.role)}: <strong>${escapeHtml(p.name)}</strong></span>`
          )
          .join("")}
      </div>

      <div class="mt-5 space-y-2">
        <h3 class="text-xs font-semibold text-slate-300">기일 히스토리 (${m.hearings.length})</h3>
        ${
          m.hearings.length === 0
            ? '<p class="rounded-xl bg-slate-950/60 px-3 py-3 text-xs text-slate-500">등록된 기일이 없습니다.</p>'
            : m.hearings
                .map(
                  (h) => `
              <div class="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2.5 text-xs ${
                h.changeState !== "confirmed" ? "border-l-4 border-l-amber-500" : ""
              }">
                <div>
                  <div class="flex items-center gap-1.5">
                    <span class="font-semibold text-white">${escapeHtml(h.hearingType)}</span>
                    <span class="rounded px-1.5 py-0.5 text-[10px] ${
                      h.changeState === "confirmed"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-amber-500/20 text-amber-300"
                    }">${h.changeState === "confirmed" ? "확인완료" : h.changeState === "updated" ? "변경됨" : "신규"}</span>
                  </div>
                  <p class="mt-0.5 tabular-nums text-slate-400">${formatKst(h.scheduledAt)} · ${escapeHtml(h.courtroom)}</p>
                </div>
                ${
                  h.changeState !== "confirmed"
                    ? `<button type="button" onclick="ackDemoHearing('${m.id}', '${h.id}')" class="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-500">Ack</button>`
                    : ""
                }
              </div>
            `
                )
                .join("")
        }
      </div>

      <dl class="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-800 pt-4 text-xs">
        <div>
          <dt class="text-[11px] text-slate-500">수임 / 수행 / 보조</dt>
          <dd class="text-slate-200">${escapeHtml(m.retainingLawyer || "-")} / ${escapeHtml(m.handlingLawyer || "-")} / ${escapeHtml(m.assistantStaff || "-")}</dd>
        </div>
        <div>
          <dt class="text-[11px] text-slate-500">담당부서 / 수임일</dt>
          <dd class="tabular-nums text-slate-200">${escapeHtml(m.assignedDepartment || "-")} / ${escapeHtml(m.retainedOn || "-")}</dd>
        </div>
        <div>
          <dt class="text-[11px] text-slate-500">키값 / 관리번호</dt>
          <dd class="font-mono tabular-nums text-slate-200">${escapeHtml(m.externalKey || "-")} / ${escapeHtml(m.managementNo || "-")}</dd>
        </div>
        <div>
          <dt class="text-[11px] text-slate-500">등록일 / 등록인</dt>
          <dd class="tabular-nums text-slate-200">${escapeHtml(m.registeredAt || "-")} / ${escapeHtml(m.registeredByName || "-")}</dd>
        </div>
        <div>
          <dt class="text-[11px] text-slate-500">관련사건</dt>
          <dd class="font-mono text-slate-200">${escapeHtml(m.relatedCaseNo || "-")}</dd>
        </div>
        <div>
          <dt class="text-[11px] text-slate-500">특이[결과]</dt>
          <dd class="text-slate-200">${escapeHtml(m.resultNote || "-")}</dd>
        </div>
        <div class="col-span-2">
          <dt class="text-[11px] text-slate-500">Spare1 / Spare2</dt>
          <dd class="text-slate-300">${escapeHtml(m.spare1 || "-")} / ${escapeHtml(m.spare2 || "-")}</dd>
        </div>
      </dl>
    </div>
  `;
}

function patchMattersWorkspace() {
  const filtered = getFilteredMatters();
  const visibleCount = getVisibleMatters().length;
  const countBadge = document.getElementById("matters-count-badge");
  if (countBadge) countBadge.textContent = `${filtered.length} / ${visibleCount}건`;

  const gridWrap = document.getElementById("matters-split-grid");
  const tableWrap = document.getElementById("matters-table-container");
  const inspectorWrap = document.getElementById("matter-inspector-container");
  if (!gridWrap || !tableWrap || !inspectorWrap) return;

  const selected = filtered.find((m) => m.id === state.selectedMatterId) || null;
  const showInspector = state.inspectorOpen && Boolean(selected);

  tableWrap.className = showInspector ? "min-w-0 lg:col-span-7" : "min-w-0 lg:col-span-12";
  inspectorWrap.className = showInspector ? "lg:col-span-5" : "hidden";

  tableWrap.innerHTML = renderMattersTableHtml(filtered);
  inspectorWrap.innerHTML = showInspector ? renderInspectorHtml(selected) : "";
}

function renderMatters() {
  const persona = getActivePersona();
  const visible = getVisibleMatters();
  const lawyers = [...new Set(visible.map((m) => m.handlingLawyer).filter(Boolean))].sort();
  const filters = [
    { key: "all", label: "전체" },
    { key: "active", label: "진행중" },
    { key: "this_week", label: "이번주 기일" },
    { key: "unacked", label: "미확인 기일" },
    { key: "elec", label: "ELEC 전자" },
  ];
  const optCols = [
    { key: "externalKey", label: "키값 (A)" },
    { key: "managementNo", label: "관리번호 (W)" },
    { key: "retainedOn", label: "수임일 (V)" },
    { key: "assistantStaff", label: "보조 (R)" },
    { key: "assignedDepartment", label: "담당부서 (S)" },
    { key: "relatedCaseNo", label: "관련사건 (M)" },
    { key: "resultNote", label: "특이[결과] (L)" },
    { key: "registeredAt", label: "등록일/인 (T/U)" },
    { key: "spare1", label: "Spare1/2 (X/Y)" },
  ];

  return `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-xl font-bold text-white">사건 관리</h1>
            <span id="matters-count-badge" class="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-emerald-300"></span>
          </div>
          <p class="mt-0.5 text-xs text-slate-400">
            로탑 25개 열 호환 · <strong class="text-slate-200">${escapeHtml(persona.name)}</strong> 권한 기준 즉시 필터링 · 행 클릭 시 우측 인스펙터 0ms 전환 (↑↓/ESC)
          </p>
        </div>
        <button type="button" onclick="openIntakeModal()" class="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500">
          + 빠른 사건 등록
        </button>
      </div>

      <!-- Fixed Search & Filter Toolbar (Never re-rendered while typing) -->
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
          <div class="flex flex-wrap gap-1.5">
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
          </div>

          <div class="relative flex flex-wrap items-center gap-2">
            <div class="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-0.5">
              <button type="button" onclick="applyColPreset('core')" class="rounded-md px-2 py-1 text-[11px] font-medium ${
                state.colPreset === "core" ? "bg-slate-800 text-white" : "text-slate-400"
              }">핵심 보기</button>
              <button type="button" onclick="applyColPreset('all')" class="rounded-md px-2 py-1 text-[11px] font-medium ${
                state.colPreset === "all" ? "bg-slate-800 text-white" : "text-slate-400"
              }">로탑 25열 전체</button>
            </div>
            <button type="button" onclick="toggleColPicker()" class="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-300 hover:text-white">
              열 선택
            </button>
            ${
              state.colPickerOpen
                ? `<div class="absolute top-9 right-0 z-20 w-52 rounded-xl border border-slate-700 bg-slate-900 p-3 shadow-2xl">
                    <p class="mb-2 text-[11px] font-semibold text-slate-400">로탑 추가 열 표시</p>
                    <div class="space-y-1.5">
                      ${optCols
                        .map(
                          (col) => `
                        <label class="flex cursor-pointer items-center gap-2 text-xs text-slate-200">
                          <input type="checkbox" ${state.visibleCols[col.key] ? "checked" : ""} onchange="toggleMatterCol('${col.key}')" class="h-3.5 w-3.5 accent-emerald-500" />
                          ${col.label}
                        </label>
                      `
                        )
                        .join("")}
                    </div>
                  </div>`
                : ""
            }
          </div>
        </div>
      </div>

      <!-- Partial-patched Split Grid -->
      <div id="matters-split-grid" class="grid gap-4 lg:grid-cols-12">
        <div id="matters-table-container" class="min-w-0 lg:col-span-12"></div>
        <aside id="matter-inspector-container" class="hidden"></aside>
      </div>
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
      state.matterSort = e.target.value;
      patchMattersWorkspace();
    });
  }
  const tableContainer = document.getElementById("matters-table-container");
  if (tableContainer) {
    tableContainer.addEventListener("click", (e) => {
      const row = e.target.closest("[data-matter-row]");
      if (!row) return;
      state.selectedMatterId = row.getAttribute("data-matter-row");
      state.inspectorOpen = true;
      patchMattersWorkspace();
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
                  <td class="px-4 py-3 font-mono text-xs tabular-nums ${isRevealed ? "text-emerald-300" : "text-slate-300"}">
                    ${isRevealed ? escapeHtml(c.phone) : escapeHtml(c.phoneMasked)}
                  </td>
                  <td class="px-4 py-3 font-mono text-xs tabular-nums ${isRevealed ? "text-emerald-300" : "text-slate-300"}">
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
  const staffList = state.teamUsers.filter((u) => u.role === "staff");
  const lawyerList = state.teamUsers.filter((u) => u.role === "owner" || u.role === "lawyer");

  return `
    <div class="space-y-6">
      <div>
        <h1 class="text-xl font-bold text-white">보안 · 직원-변호사 권한 매핑 · Kill Switch</h1>
        <p class="text-xs text-slate-400">
          직원이 자신이 담당하는 변호사들의 사건에만 업무상 접근할 수 있도록 PostgreSQL RLS를 강제합니다.
        </p>
      </div>

      <!-- Staff <-> Lawyer Mapping Experience -->
      <section class="rounded-2xl border border-emerald-500/30 bg-slate-900/70 p-5">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-sm font-semibold text-white">직원 ↔ 담당 변호사 매핑 (업무상 사건 접근 제어)</h2>
          <span class="rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] text-emerald-300">토글 후 상단 접속 역할을 &lsquo;박송무 과장&rsquo;으로 바꿔 확인하세요</span>
        </div>
        <div class="space-y-3">
          ${staffList
            .map((staff) => {
              const mapped = state.staffLawyerMap[staff.id] || [];
              return `
                <div class="rounded-xl border border-slate-800 bg-slate-950/75 p-4">
                  <p class="text-sm font-semibold text-white">${escapeHtml(staff.name)} <span class="text-xs font-normal text-slate-400">(${escapeHtml(staff.email)})</span></p>
                  <p class="mt-0.5 text-[11px] text-slate-400">선택된 변호사의 담당 사건·기일·통합검색만 접근 허용됩니다.</p>
                  <div class="mt-3 flex flex-wrap gap-2">
                    ${lawyerList
                      .map((lawyer) => {
                        const active = mapped.includes(lawyer.id);
                        return `
                          <button type="button" onclick="toggleStaffLawyerMap('${staff.id}', '${lawyer.id}')" class="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                            active
                              ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                              : "border-slate-700 bg-slate-900 text-slate-400 hover:text-white"
                          }">
                            <span class="h-2 w-2 rounded-full ${active ? "bg-emerald-400" : "bg-slate-600"}"></span>
                            ${escapeHtml(lawyer.name)} (${active ? "허용" : "차단"})
                          </button>
                        `;
                      })
                      .join("")}
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      </section>

      <section class="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 class="mb-4 text-sm font-semibold text-white">구성원 접근 통제 &amp; 원격 Kill Switch 체험</h2>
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
        <div class="space-y-1.5 font-mono text-xs tabular-nums">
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
  if (typeof renderScreenPins === "function") renderScreenPins();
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

window.closeInspector = function () {
  state.inspectorOpen = false;
  patchMattersWorkspace();
};

window.setMatterFilter = function (key) {
  state.matterFilter = key;
  renderApp();
};

window.applyColPreset = function (preset) {
  state.colPreset = preset;
  const val = preset === "all";
  Object.keys(state.visibleCols).forEach((k) => {
    state.visibleCols[k] = val ? true : k === "managementNo" || k === "retainedOn";
  });
  renderApp();
};

window.toggleColPicker = function () {
  state.colPickerOpen = !state.colPickerOpen;
  renderApp();
};

window.toggleMatterCol = function (key) {
  state.visibleCols[key] = !state.visibleCols[key];
  patchMattersWorkspace();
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
  if (state.activeTab === "matters") {
    patchMattersWorkspace();
  } else {
    renderApp();
  }
};

window.simulateCourtSync = function (matterId) {
  const m = state.matters.find((x) => x.id === matterId);
  if (!m) return;
  m.hearings.push({
    id: `h_sync_${Date.now()}`,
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
  if (state.activeTab === "matters") {
    patchMattersWorkspace();
  } else {
    renderApp();
  }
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

window.toggleStaffLawyerMap = function (staffId, lawyerId) {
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
    container.innerHTML = `<p class="px-3 py-6 text-center text-xs text-slate-500">사건번호, 당사자명, 한글 초성(ㅎㄱㄷ), 전화번호 뒷4자리, 관리번호를 입력해 보세요.</p>`;
    return;
  }

  const compact = q.replace(/[\s-]+/g, "").toLowerCase();
  const qNorm = q.toLowerCase();
  const qCho = extractChosung(q);
  const hits = [];

  for (const m of getVisibleMatters()) {
    const idx = buildSearchIndex(m);
    const hit =
      idx.full.includes(qNorm) ||
      idx.compact.includes(compact) ||
      (qCho && idx.chosung.includes(qCho));
    if (hit) {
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
    container.innerHTML = `<p class="px-3 py-6 text-center text-xs text-slate-500">일치하는 접근 가능 데이터가 없습니다.</p>`;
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
      (state.activeTab === "matters" && state.inspectorOpen)) &&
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
      state.inspectorOpen = false;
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
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      window.openSearchModal();
    } else if (e.key === "Escape") {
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
      closeSearchModal();
      closeIntakeModal();
      closeFeedbackDrawer();
      if (state.activeTab === "matters" && state.inspectorOpen) {
        window.closeInspector();
      }
    } else if (
      state.activeTab === "matters" &&
      state.inspectorOpen &&
      (e.key === "ArrowDown" || e.key === "ArrowUp")
    ) {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const filtered = getFilteredMatters();
      if (filtered.length === 0) return;
      e.preventDefault();
      const idx = filtered.findIndex((m) => m.id === state.selectedMatterId);
      const nextIdx =
        e.key === "ArrowDown"
          ? Math.min(filtered.length - 1, idx + 1)
          : Math.max(0, idx - 1);
      state.selectedMatterId = filtered[nextIdx].id;
      patchMattersWorkspace();
    }
  });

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
      externalKey: `J${Date.now().toString().slice(-12)}`,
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
    state.inspectorOpen = true;
    state.activeTab = "matters";
    renderApp();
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

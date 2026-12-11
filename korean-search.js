(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.KoreanSearch = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const CHOSUNG_LIST = [
    "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ",
    "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
  ];

  const JONGSUNG_LIST = [
    "", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ",
    "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ",
    "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
  ];

  const DOUBLE_JONGSUNG_SPLIT = {
    ㄳ: ["ㄱ", "ㅅ"],
    ㄵ: ["ㄴ", "ㅈ"],
    ㄶ: ["ㄴ", "ㅎ"],
    ㄺ: ["ㄹ", "ㄱ"],
    ㄻ: ["ㄹ", "ㅁ"],
    ㄼ: ["ㄹ", "ㅂ"],
    ㄽ: ["ㄹ", "ㅅ"],
    ㄾ: ["ㄹ", "ㅌ"],
    ㄿ: ["ㄹ", "ㅍ"],
    ㅀ: ["ㄹ", "ㅎ"],
    ㅄ: ["ㅂ", "ㅅ"],
  };

  const HANGUL_START = 0xac00;
  const HANGUL_END = 0xd7a3;

  function extractChosung(input) {
    let result = "";
    for (const ch of String(input || "").trim()) {
      const code = ch.charCodeAt(0);
      if (code >= HANGUL_START && code <= HANGUL_END) {
        const idx = Math.floor((code - HANGUL_START) / 588);
        result += CHOSUNG_LIST[idx] || "";
      } else if (/^[ㄱ-ㅎa-z0-9]$/i.test(ch)) {
        result += ch.toLowerCase();
      }
    }
    return result;
  }

  function isImeComposing(e) {
    return Boolean(
      e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229)
    );
  }

  function decomposeHangulSyllable(ch) {
    if (!ch) return null;
    const code = ch.charCodeAt(0);
    if (code < HANGUL_START || code > HANGUL_END) return null;
    const offset = code - HANGUL_START;
    const choIdx = Math.floor(offset / 588);
    const jungIdx = Math.floor((offset % 588) / 28);
    const jongIdx = offset % 28;
    return {
      cho: CHOSUNG_LIST[choIdx] || "",
      jungIdx,
      jong: JONGSUNG_LIST[jongIdx] || "",
    };
  }

  function mergeRanges(ranges) {
    if (ranges.length <= 1) return ranges;
    const sorted = [...ranges].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const merged = [sorted[0]];
    for (let i = 1; i < sorted.length; i++) {
      const prev = merged[merged.length - 1];
      const curr = sorted[i];
      if (curr[0] <= prev[1]) {
        prev[1] = Math.max(prev[1], curr[1]);
      } else {
        merged.push([curr[0], curr[1]]);
      }
    }
    return merged;
  }

  function findSingleTokenRanges(str, q) {
    const lowerStr = str.toLowerCase();
    const lowerQ = q.toLowerCase();
    const ranges = [];

    // 1. Direct case-insensitive substring match
    let idx = lowerStr.indexOf(lowerQ);
    while (idx !== -1) {
      ranges.push([idx, idx + lowerQ.length]);
      idx = lowerStr.indexOf(lowerQ, idx + Math.max(1, lowerQ.length));
    }
    if (ranges.length > 0) return mergeRanges(ranges);

    // Build space/hyphen-removed char map back to original string indices
    const tChars = [];
    const compactChars = [];
    const origMap = [];
    for (let i = 0; i < str.length; i++) {
      if (!/[\s-]/.test(str[i])) {
        tChars.push(str[i]);
        compactChars.push(str[i].toLowerCase());
        origMap.push(i);
      }
    }

    // 2. Space/hyphen-insensitive match
    const compactQ = lowerQ.replace(/[\s-]+/g, "");
    if (compactQ.length >= 2) {
      const compactStr = compactChars.join("");
      let cPos = compactStr.indexOf(compactQ);
      while (cPos !== -1) {
        ranges.push([origMap[cPos], origMap[cPos + compactQ.length - 1] + 1]);
        cPos = compactStr.indexOf(compactQ, cPos + compactQ.length);
      }
      if (ranges.length > 0) return mergeRanges(ranges);
    }

    // 3. Unified Korean Chosung + Mixed Hangul + Active IME Prefix / Jongseong-Carryover match
    const qChars = Array.from(q.replace(/[\s-]+/g, ""));
    if (qChars.length === 0 || tChars.length === 0) return [];

    for (let start = 0; start <= tChars.length - qChars.length; start++) {
      let matched = true;
      let endIdx = start + qChars.length - 1;

      for (let j = 0; j < qChars.length; j++) {
        const qCh = qChars[j];
        const tCh = tChars[start + j];
        if (!tCh) {
          matched = false;
          break;
        }

        if (/^[ㄱ-ㅎ]$/.test(qCh)) {
          if (tCh !== qCh) {
            const tDec = decomposeHangulSyllable(tCh);
            if (!tDec || tDec.cho !== qCh) {
              matched = false;
              break;
            }
          }
          continue;
        }

        const qDec = decomposeHangulSyllable(qCh);
        if (qDec) {
          if (j < qChars.length - 1) {
            if (tCh !== qCh) {
              matched = false;
              break;
            }
            continue;
          }

          if (tCh === qCh) continue;

          const tDec = decomposeHangulSyllable(tCh);
          if (!tDec || tDec.cho !== qDec.cho || tDec.jungIdx !== qDec.jungIdx) {
            matched = false;
            break;
          }

          if (qDec.jong === "") {
            continue;
          }

          if (
            tDec.jong === qDec.jong ||
            (DOUBLE_JONGSUNG_SPLIT[tDec.jong] && DOUBLE_JONGSUNG_SPLIT[tDec.jong][0] === qDec.jong)
          ) {
            continue;
          }

          const tNext = tChars[start + j + 1];
          const tNextDec = decomposeHangulSyllable(tNext);
          if (
            tDec.jong === "" &&
            tNext &&
            (tNext === qDec.jong || (tNextDec && tNextDec.cho === qDec.jong))
          ) {
            endIdx = start + j + 1;
            continue;
          }

          const split = DOUBLE_JONGSUNG_SPLIT[qDec.jong];
          if (
            split &&
            tDec.jong === split[0] &&
            tNext &&
            (tNext === split[1] || (tNextDec && tNextDec.cho === split[1]))
          ) {
            endIdx = start + j + 1;
            continue;
          }

          matched = false;
          break;
        }

        if (tCh.toLowerCase() !== qCh.toLowerCase()) {
          matched = false;
          break;
        }
      }

      if (matched && origMap[start] !== undefined && origMap[endIdx] !== undefined) {
        ranges.push([origMap[start], origMap[endIdx] + 1]);
        start = endIdx;
      }
    }

    return mergeRanges(ranges);
  }

  function findKoreanMatchRanges(rawText, rawQuery) {
    const str = String(rawText ?? "");
    const q = String(rawQuery ?? "").trim();
    if (!str || !q) return [];

    const direct = findSingleTokenRanges(str, q);
    if (direct.length > 0) return direct;

    if (/\s/.test(q)) {
      const tokens = q.split(/\s+/).filter(Boolean);
      if (tokens.length > 1) {
        const combinedRanges = [];
        for (const tok of tokens) {
          combinedRanges.push(...findSingleTokenRanges(str, tok));
        }
        return mergeRanges(combinedRanges);
      }
    }

    return [];
  }

  function matchKoreanQuery(rawText, rawQuery) {
    const q = String(rawQuery ?? "").trim();
    if (!q) return true;
    const str = String(rawText ?? "");
    if (!str) return false;

    if (findSingleTokenRanges(str, q).length > 0) return true;

    const tokens = q.split(/\s+/).filter(Boolean);
    if (tokens.length > 1) {
      return tokens.every((tok) => findSingleTokenRanges(str, tok).length > 0);
    }
    return false;
  }

  function matchesAnyField(fields, rawQuery) {
    const q = String(rawQuery ?? "").trim();
    if (!q) return true;
    const nonEmpty = (fields || []).map((f) => String(f ?? "").trim()).filter(Boolean);
    if (nonEmpty.length === 0) return false;

    if (nonEmpty.some((f) => findSingleTokenRanges(f, q).length > 0)) return true;
    const combined = nonEmpty.join(" ");
    if (findSingleTokenRanges(combined, q).length > 0) return true;

    const tokens = q.split(/\s+/).filter(Boolean);
    if (tokens.length > 1) {
      return tokens.every(
        (tok) =>
          nonEmpty.some((f) => findSingleTokenRanges(f, tok).length > 0) ||
          findSingleTokenRanges(combined, tok).length > 0
      );
    }
    return false;
  }

  function defaultEscapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function highlightMatchHtml(rawText, rawQuery, escapeFn) {
    const esc = escapeFn || defaultEscapeHtml;
    const str = String(rawText ?? "");
    const ranges = findKoreanMatchRanges(str, rawQuery);
    if (ranges.length === 0) return esc(str);

    let out = "";
    let cursor = 0;
    for (const [start, end] of ranges) {
      if (start < cursor) continue;
      if (start > cursor) out += esc(str.slice(cursor, start));
      out += `<mark class="lv-search-mark">${esc(str.slice(start, end))}</mark>`;
      cursor = end;
    }
    if (cursor < str.length) out += esc(str.slice(cursor));
    return out;
  }

  return {
    extractChosung,
    isImeComposing,
    decomposeHangulSyllable,
    findKoreanMatchRanges,
    matchKoreanQuery,
    matchesAnyField,
    highlightMatchHtml,
  };
});

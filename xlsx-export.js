(() => {
  const CRC32_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function escapeXml(value) {
    return String(value ?? "")
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function toExcelColName(idx) {
    let n = idx + 1;
    let out = "";
    while (n > 0) {
      const rem = (n - 1) % 26;
      out = String.fromCharCode(65 + rem) + out;
      n = Math.floor((n - 1) / 26);
    }
    return out;
  }

  function estimateWidth(text) {
    let w = 0;
    for (const ch of String(text || "")) {
      const code = ch.charCodeAt(0);
      w += code >= 0x1100 && code <= 0xd7af ? 2 : 1;
    }
    return w;
  }

  function sanitizeSheetName(raw) {
    const cleaned = String(raw || "Sheet1").replace(/[\\/*?:\[\]]/g, " ").trim();
    return (cleaned || "Sheet1").slice(0, 31);
  }

  function buildZipStore(entries) {
    const encoder = new TextEncoder();
    const localChunks = [];
    const centralChunks = [];
    let offset = 0;

    for (const entry of entries) {
      const nameBytes = encoder.encode(entry.name);
      const data = entry.data;
      const crc = crc32(data);

      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x5821, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);
      localChunks.push(localHeader, data);

      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x5821, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      centralHeader.set(nameBytes, 46);
      centralChunks.push(centralHeader);

      offset += localHeader.length + data.length;
    }

    const centralSize = centralChunks.reduce((s, c) => s + c.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    const out = new Uint8Array(offset + centralSize + eocd.length);
    let cursor = 0;
    for (const c of localChunks) { out.set(c, cursor); cursor += c.length; }
    for (const c of centralChunks) { out.set(c, cursor); cursor += c.length; }
    out.set(eocd, cursor);
    return out;
  }

  function buildXlsxBytes({ sheetName, columns, rows }) {
    const safeSheet = sanitizeSheetName(sheetName);
    const safeCols = columns && columns.length ? columns : [{ key: "empty", label: "항목", getValue: () => "" }];
    const matrix = [
      safeCols.map((c) => c.label),
      ...rows.map((r) => safeCols.map((c) => String(c.getValue(r) ?? ""))),
    ];

    const colWidths = safeCols.map((c, idx) => {
      let maxW = estimateWidth(c.label) + 4;
      for (let r = 1; r < matrix.length; r++) {
        const firstLine = (matrix[r][idx] || "").split(/\r?\n/)[0] || "";
        maxW = Math.max(maxW, Math.min(54, estimateWidth(firstLine) + 3));
      }
      return Math.max(10, Math.min(54, maxW));
    });

    const lastCol = toExcelColName(safeCols.length - 1);
    const lastRow = Math.max(1, matrix.length);
    const fullRef = `A1:${lastCol}${lastRow}`;
    const colsXml = colWidths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("");
    const rowsXml = matrix
      .map((rowVals, rIdx) => {
        const rowNum = rIdx + 1;
        const isHeader = rIdx === 0;
        const sAttr = isHeader ? ` s="1"` : ` s="2"`;
        const cells = rowVals
          .map((val, cIdx) => {
            const ref = `${toExcelColName(cIdx)}${rowNum}`;
            const preserve = /^\s|\s$|\n/.test(val) ? ` xml:space="preserve"` : "";
            return `<c r="${ref}" t="inlineStr"${sAttr}><is><t${preserve}>${escapeXml(val)}</t></is></c>`;
          })
          .join("");
        return `<row r="${rowNum}"${isHeader ? ` ht="24" customHeight="1"` : ""}>${cells}</row>`;
      })
      .join("");

    const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

    const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

    const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="${escapeXml(safeSheet)}" sheetId="1" r:id="rId1"/></sheets>
</workbook>`;

    const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="10"/><color rgb="FF0F172A"/><name val="Malgun Gothic"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Malgun Gothic"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1E3A5F"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="3">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
  </cellXfs>
</styleSheet>`;

    const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="${fullRef}"/>
  <sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  <sheetFormatPr defaultRowHeight="20"/>
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml}</sheetData>
  <autoFilter ref="A1:${lastCol}1"/>
</worksheet>`;

    const enc = new TextEncoder();
    return buildZipStore([
      { name: "[Content_Types].xml", data: enc.encode(contentTypesXml) },
      { name: "_rels/.rels", data: enc.encode(rootRelsXml) },
      { name: "xl/workbook.xml", data: enc.encode(workbookXml) },
      { name: "xl/_rels/workbook.xml.rels", data: enc.encode(workbookRelsXml) },
      { name: "xl/styles.xml", data: enc.encode(stylesXml) },
      { name: "xl/worksheets/sheet1.xml", data: enc.encode(sheetXml) },
    ]);
  }

  function downloadXlsxFile({ filename, sheetName, columns, rows }) {
    const bytes = buildXlsxBytes({ sheetName, columns, rows });
    const blob = new Blob([bytes.buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 1000);
  }

  function buildExportFilename(tableLabel, selectedLawyers) {
    const safeTable = String(tableLabel || "Table").replace(/[^\w가-힣-]+/g, "_");
    const list = selectedLawyers || [];
    const lawyerTag =
      list.length === 0
        ? "전체변호사"
        : list.length <= 2
        ? list.join("_").replace(/[^\w가-힣-]+/g, "_")
        : `${list[0]}_외${list.length - 1}명`;
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `LegalVault_${safeTable}_${lawyerTag}_${y}-${m}-${day}.xlsx`;
  }

  window.LvXlsxExport = {
    buildXlsxBytes,
    downloadXlsxFile,
    buildExportFilename,
  };
})();

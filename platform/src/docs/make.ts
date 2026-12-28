// Turns a document description into the real file: PDF, Excel, CSV or text, and ZIP packs of them.
import { strToU8, zipSync } from 'fflate'
import { plain } from './index'
import type { Doc, Sheet, SheetDoc, TextDoc, Val } from './types'

const esc = (s: Val) => String(s).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]!)
const colName = (n: number): string => (n < 26 ? '' : colName(Math.floor(n / 26) - 1)) + String.fromCharCode(65 + (n % 26))

/* ---- Excel. Style numbers: 0 plain, 1 heading, 2 grey line, 3 column header, 4 money, 5 whole number, 6 total, 7 total money, 8 total number, 9 text kept as text */
const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;₦&quot;#,##0.00;[Red]\\-&quot;₦&quot;#,##0.00"/></numFmts><fonts count="5"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font><font><sz val="10"/><color rgb="FF5D5E5A"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF4A6117"/></patternFill></fill></fills><borders count="2"><border/><border><top style="thin"><color rgb="FF121212"/></top></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="10"><xf/><xf fontId="1" applyFont="1"/><xf fontId="2" applyFont="1"/><xf fontId="3" fillId="2" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="164" applyNumberFormat="1"/><xf numFmtId="3" applyNumberFormat="1"/><xf fontId="4" borderId="1" applyFont="1" applyBorder="1"/><xf numFmtId="164" fontId="4" borderId="1" applyNumberFormat="1" applyFont="1" applyBorder="1"/><xf numFmtId="3" fontId="4" borderId="1" applyNumberFormat="1" applyFont="1" applyBorder="1"/><xf numFmtId="49" applyNumberFormat="1"/></cellXfs></styleSheet>`

function sheetXml(s: Sheet) {
  const rows: string[] = []
  let n = 0
  const add = (cells: [Val, number][]) => {
    n++
    rows.push(`<row r="${n}">${cells.map(([v, st], i) => v === '' ? `<c r="${colName(i)}${n}" s="${st}"/>` : typeof v === 'number' ? `<c r="${colName(i)}${n}" s="${st}"><v>${v}</v></c>` : `<c r="${colName(i)}${n}" s="${st}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`).join('')}</row>`)
  }
  if (s.heading) add([[s.heading, 1]])
  s.lines?.forEach((l) => add([[l, 2]]))
  if (s.heading || s.lines?.length) add([])
  add(s.cols.map((c) => [c.t, 3]))
  const top = n
  const fmt = (i: number, v: Val) => (typeof v === 'number' ? (s.cols[i]?.f === 'money' ? 4 : 5) : 9)
  s.rows.forEach((r) => add(r.map((v, i) => [v, fmt(i, v)])))
  if (s.total) add(s.total.map((v, i) => [v, typeof v === 'number' ? (s.cols[i]?.f === 'money' ? 7 : 8) : 6]))
  const wide = (i: number) => s.cols[i].w ?? Math.min(44, Math.max(11, s.cols[i].t.length + 2, ...s.rows.slice(0, 60).map((r) => (typeof r[i] === 'number' ? 16 : String(r[i] ?? '').length + 2))))
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0" showGridLines="1"><pane ySplit="${top}" topLeftCell="A${top + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${s.cols.map((_, i) => `<col min="${i + 1}" max="${i + 1}" width="${wide(i)}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.join('')}</sheetData>${s.rows.length ? `<autoFilter ref="A${top}:${colName(s.cols.length - 1)}${top + s.rows.length}"/>` : ''}<pageSetup orientation="landscape" fitToHeight="0"/></worksheet>`
}

export function makeXlsx(d: SheetDoc): Uint8Array {
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
  const safe = d.sheets.map((s) => esc(s.name.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31)))
  const files: Record<string, Uint8Array> = {
    '[Content_Types].xml': strToU8(`${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${d.sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`),
    '_rels/.rels': strToU8(`${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
    'xl/workbook.xml': strToU8(`${X}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${rel}"><sheets>${safe.map((n, i) => `<sheet name="${n}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`),
    'xl/_rels/workbook.xml.rels': strToU8(`${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${d.sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${d.sheets.length + 1}" Type="${rel}/styles" Target="styles.xml"/></Relationships>`),
    'xl/styles.xml': strToU8(STYLES),
  }
  d.sheets.forEach((s, i) => { files[`xl/worksheets/sheet${i + 1}.xml`] = strToU8(sheetXml(s)) })
  return zipSync(files)
}

export function makeText(d: TextDoc): Uint8Array {
  const sep = d.sep ?? ','
  const q = (v: Val) => { const t = typeof v === 'number' && !Number.isInteger(v) ? v.toFixed(2) : String(v); return sep === ',' && /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t }
  // The mark at the start makes Excel read ₦ and names with accents properly.
  return strToU8((d.file.endsWith('.csv') ? '\uFEFF' : '') + [...(d.cols ? [d.cols] : []), ...d.rows].map((r) => r.map(q).join(sep)).join('\r\n') + '\r\n')
}

export const MIME = { pdf: 'application/pdf', sheet: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', text: 'text/csv;charset=utf-8', zip: 'application/zip' }

/** Stand-in for a photo somebody uploaded: a plain passport-style silhouette. */
function drawPhoto(file: string): Promise<Blob> {
  const c = document.createElement('canvas'); c.width = 700; c.height = 900
  const g = c.getContext('2d')!
  const fill = (color: string, draw: () => void) => { g.fillStyle = color; g.beginPath(); draw(); g.fill() }
  fill('#EDEFE8', () => g.rect(0, 0, 700, 900))
  fill('#4A6117', () => g.ellipse(350, 900, 270, 250, 0, 0, Math.PI * 2))
  fill('#8A9671', () => g.rect(295, 540, 110, 150))
  fill('#A9B493', () => g.ellipse(350, 400, 150, 190, 0, 0, Math.PI * 2))
  g.fillStyle = '#FFFFFF'; g.font = '600 30px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('Sample photo', 350, 850)
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('no photo'))), /\.png$/i.test(file) ? 'image/png' : 'image/jpeg', 0.9))
}

export async function makeFile(d: Doc): Promise<Blob> {
  if (d.kind === 'pdf') return (await import('./pdf')).makePdf(d)
  if (d.kind === 'sheet') return new Blob([makeXlsx(d) as BlobPart], { type: MIME.sheet })
  if (d.kind === 'text') return new Blob([makeText(d) as BlobPart], { type: d.file.endsWith('.csv') ? MIME.text : 'text/plain;charset=utf-8' })
  if (d.kind === 'image') return drawPhoto(d.file)
  const files: Record<string, Uint8Array> = {}
  for (const f of d.files) files[plain(f.path + f.doc.file)] = new Uint8Array(await (await makeFile(f.doc)).arrayBuffer())
  return new Blob([zipSync(files) as BlobPart], { type: MIME.zip })
}

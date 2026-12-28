// Draws a PdfDoc as an A4 file. One set of styles, so every document from McGeorge looks like it came from the same place.
import { Document, Font, Page, Path, Rect, StyleSheet, Svg, Text, View, pdf } from '@react-pdf/renderer'
import qrcode from 'qrcode-generator'
import type { ReactNode } from 'react'
import regular from './fonts/Inter-Regular.ttf'
import medium from './fonts/Inter-Medium.ttf'
import semibold from './fonts/Inter-SemiBold.ttf'
import bold from './fonts/Inter-Bold.ttf'
import signature from './fonts/Signature.ttf'
import type { Block, Col, PdfDoc } from './types'

Font.register({ family: 'Inter', fonts: [{ src: regular }, { src: medium, fontWeight: 500 }, { src: semibold, fontWeight: 600 }, { src: bold, fontWeight: 700 }] })
Font.register({ family: 'Signature', src: signature })
Font.registerHyphenationCallback((w) => [w])

const C = { ink: '#121212', soft: '#5d5e5a', line: '#dcddd8', strong: '#8d8e8a', green: '#4a6117', tint: '#f1f6ea', grey: '#f6f7f3' }
export const COMPANY = { name: 'McGeorge Consulting Ltd', line: 'Victoria Island, Lagos · RC 1184207', contact: '+234 700 626 4367 · hr@mcgeorgeconsulting.com' }

const st = StyleSheet.create({
  page: { fontFamily: 'Inter', fontSize: 9.5, lineHeight: 1.5, color: C.ink, paddingTop: 92, paddingBottom: 64, paddingHorizontal: 48 },
  head: { position: 'absolute', top: 32, left: 48, right: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: C.line },
  tile: { width: 28, height: 28, borderRadius: 5, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  foot: { position: 'absolute', left: 48, right: 48, flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingTop: 8, borderTopWidth: 1, borderTopColor: C.line, fontSize: 7.5, color: C.soft },
  small: { fontSize: 8, color: C.soft },
  body: { gap: 12 },
  h: { fontSize: 11, fontWeight: 600, marginBottom: 2 },
  title: { fontSize: 18, fontWeight: 700, lineHeight: 1.3 },
  factRow: { flexDirection: 'row', gap: 12, paddingVertical: 4, borderBottomWidth: 0.75, borderBottomColor: C.line },
  th: { flexDirection: 'row', backgroundColor: C.tint, borderBottomWidth: 1, borderBottomColor: C.green, paddingVertical: 5, paddingHorizontal: 6, gap: 12 },
  tr: { flexDirection: 'row', borderBottomWidth: 0.75, borderBottomColor: C.line, paddingVertical: 4, paddingHorizontal: 6, gap: 12 },
  figure: { backgroundColor: C.tint, borderRadius: 6, paddingVertical: 12, paddingHorizontal: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 16 },
  note: { backgroundColor: C.grey, borderRadius: 6, padding: 10, gap: 2 },
})

function Qr({ text, size = 72 }: { text: string; size?: number }) {
  const q = qrcode(0, 'M'); q.addData(text); q.make()
  const n = q.getModuleCount()
  let d = ''
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`
  return <Svg width={size} height={size} viewBox={`0 0 ${n} ${n}`}><Rect x={0} y={0} width={n} height={n} fill="#ffffff" /><Path d={d} fill={C.ink} /></Svg>
}

const cell = (c: Col) => ({ flexGrow: c.w ?? 1, flexShrink: 1, flexBasis: 0, textAlign: c.r ? 'right' as const : 'left' as const })

function Table({ b }: { b: Extract<Block, { k: 'table' }> }) {
  const fs = b.small ? 7.5 : 8.75
  return (
    <View>
      {b.title && <Text style={[st.h, { marginBottom: 6 }]} minPresenceAhead={60}>{b.title}</Text>}
      <View style={[st.th, { fontSize: fs }]} fixed={b.rows.length > 4}>{b.cols.map((c, i) => <Text key={i} style={[cell(c), { fontWeight: 600 }]}>{c.t}</Text>)}</View>
      {b.rows.map((r, y) => <View key={y} style={[st.tr, { fontSize: fs }]} wrap={false}>{b.cols.map((c, i) => <Text key={i} style={cell(c)}>{r[i] ?? ''}</Text>)}</View>)}
      {b.total && <View style={[st.tr, { fontSize: fs, borderBottomWidth: 0, borderTopWidth: 1, borderTopColor: C.ink }]} wrap={false}>{b.cols.map((c, i) => <Text key={i} style={[cell(c), { fontWeight: 700 }]}>{b.total![i] ?? ''}</Text>)}</View>}
    </View>
  )
}

const Fact = ({ r, narrow }: { r: [string, string]; narrow?: boolean }) => (
  <View style={st.factRow} wrap={false}><Text style={{ width: narrow ? '42%' : '32%', color: C.soft }}>{r[0]}</Text><Text style={{ flex: 1, fontWeight: 500 }}>{r[1]}</Text></View>
)

function draw(b: Block, i: number, cert?: boolean): ReactNode {
  switch (b.k) {
    case 'p': return <Text key={i} style={{ color: b.muted ? C.soft : C.ink, fontSize: b.muted ? 8.5 : cert ? 12 : 10, fontWeight: b.bold ? 600 : 400, textAlign: b.center || cert ? 'center' : 'left', lineHeight: 1.6 }}>{b.t}</Text>
    case 'h': return <Text key={i} style={[st.h, { marginTop: 4 }]} minPresenceAhead={50}>{b.t}</Text>
    case 'facts': {
      if (b.cols !== 2) return <View key={i} style={{ borderTopWidth: 0.75, borderTopColor: C.line, ...(cert ? { width: 380 } : {}) }}>{b.rows.map((r, j) => <Fact key={j} r={r} />)}</View>
      const half = Math.ceil(b.rows.length / 2)
      return <View key={i} style={{ flexDirection: 'row', gap: 24 }}>{[b.rows.slice(0, half), b.rows.slice(half)].map((rs, c) => <View key={c} style={{ flex: 1, borderTopWidth: 0.75, borderTopColor: C.line }}>{rs.map((r, j) => <Fact key={j} r={r} narrow />)}</View>)}</View>
    }
    case 'table': return <Table key={i} b={b} />
    case 'two': return <View key={i} style={{ flexDirection: 'row', gap: 20 }}><View style={{ flex: 1, gap: 10 }}>{b.a.map((x, j) => draw(x, j))}</View><View style={{ flex: 1, gap: 10 }}>{b.b.map((x, j) => draw(x, j))}</View></View>
    case 'figure': return <View key={i} style={st.figure} wrap={false}><View style={{ flex: 1 }}><Text style={{ fontWeight: 600, fontSize: 10.5 }}>{b.label}</Text>{b.sub && <Text style={st.small}>{b.sub}</Text>}</View><Text style={{ fontSize: 17, fontWeight: 700 }}>{b.value}</Text></View>
    case 'note': return <View key={i} style={st.note} wrap={false}>{b.title && <Text style={{ fontWeight: 600 }}>{b.title}</Text>}<Text style={{ fontSize: 8.75 }}>{b.t}</Text></View>
    case 'list': return <View key={i} style={{ gap: 5 }}>{b.items.map((t, j) => <View key={j} style={{ flexDirection: 'row', gap: 8 }} wrap={false}><Text style={{ width: b.num ? 16 : 8, color: C.green, fontWeight: 600 }}>{b.num ? `${j + 1}.` : '•'}</Text><Text style={{ flex: 1 }}>{t}</Text></View>)}</View>
    case 'sign': return (
      <View key={i} style={{ flexDirection: 'row', gap: 24, marginTop: 10, justifyContent: cert ? 'center' : 'flex-start' }} wrap={false}>
        {b.who.map((w, j) => (
          <View key={j} style={{ flexBasis: 0, flexGrow: b.who.length > 1 ? 1 : 0, minWidth: 170 }}>
            <View style={{ height: 46, justifyContent: 'flex-end' }}>{!w.blank && <Text style={{ fontFamily: 'Signature', fontSize: 24, lineHeight: 1, marginBottom: 9, color: '#1f2d5a' }}>{w.name}</Text>}</View>
            <View style={{ borderTopWidth: 1, borderTopColor: C.strong, paddingTop: 5 }}><Text style={{ fontWeight: 600 }}>{w.name}</Text><Text style={st.small}>{w.role}</Text>{w.when && <Text style={st.small}>{w.when}</Text>}</View>
          </View>
        ))}
      </View>
    )
    case 'fill': return (
      <View key={i} style={{ gap: 16 }}>{b.rows.map((r, j) => <View key={j} style={{ flexDirection: 'row', gap: 20 }} wrap={false}>{r.map((l, x) => <View key={x} style={{ flex: 1 }}><Text style={st.small}>{l}</Text><View style={{ height: 18, borderBottomWidth: 1, borderBottomColor: C.strong }} /></View>)}</View>)}</View>
    )
    case 'bars': {
      const max = Math.max(...b.rows.map((r) => r.n), 1)
      return <View key={i} wrap={false}><Text style={[st.h, { marginBottom: 6 }]}>{b.title}</Text>{b.rows.map((r, j) => <View key={j} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 }}><Text style={{ width: 110 }}>{r.t}</Text><View style={{ flex: 1, height: 9, backgroundColor: C.grey }}><View style={{ height: 9, width: `${(r.n / max) * 100}%`, backgroundColor: C.green }} /></View><Text style={{ width: 140, textAlign: 'right', fontWeight: 500 }}>{r.v}</Text></View>)}</View>
    }
    case 'qr': return (
      <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', marginTop: 8, alignSelf: cert ? 'center' : 'flex-start' }} wrap={false}>
        <Qr text={`https://workmerate-hr.vercel.app/verify/${b.code}`} />
        <View><Text style={{ fontWeight: 600, fontSize: 12, letterSpacing: 1.5 }}>{b.code}</Text><Text style={st.small}>Scan to check this document is genuine,</Text><Text style={st.small}>or enter the code at verify.workmerate.com</Text><Text style={st.small}>{b.ref}</Text></View>
      </View>
    )
    case 'break': return <View key={i} break />
  }
}

function Watermark({ text }: { text: string }) {
  const long = text.length > 20
  return (
    <View fixed style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: long ? 'space-around' : 'center', alignItems: 'center' }}>
      {(long ? [0, 1, 2] : [0]).map((n) => <Text key={n} style={{ fontSize: long ? 17 : Math.min(96, 640 / text.length), fontWeight: 700, color: C.ink, opacity: long ? 0.11 : 0.06, transform: 'rotate(-28deg)', textAlign: 'center' }}>{text}</Text>)}
    </View>
  )
}

function Head({ d }: { d: PdfDoc }) {
  const own = !d.issuer
  const who = d.issuer ?? COMPANY
  return (
    <View style={st.head} fixed>
      {!d.issuer?.plain && <View style={[st.tile, own ? {} : { backgroundColor: C.soft }]}><Text style={{ color: '#ffffff', fontWeight: 700, fontSize: 14, lineHeight: 1 }}>{who.name[0]}</Text></View>}
      <View style={{ flex: 1 }}><Text style={{ fontWeight: 600, fontSize: 10.5 }}>{who.name}</Text><Text style={st.small}>{who.line}</Text></View>
      {d.mark && <Text style={{ fontSize: 8, fontWeight: 600, color: C.soft }}>{d.mark}</Text>}
    </View>
  )
}

function Sheet({ d }: { d: PdfDoc }) {
  const outside = d.look === 'outside'
  const cert = d.look === 'certificate'
  const left = outside ? `Sample for the WorkMerate HR prototype. Not issued by ${d.issuer?.name ?? 'anyone'}.` : d.issuer ? d.issuer.name : `${COMPANY.name} · ${COMPANY.contact}`
  if (cert) return (
    <Page size="A4" orientation="landscape" style={{ fontFamily: 'Inter', fontSize: 9.5, lineHeight: 1.5, color: C.ink, padding: 26 }}>
      <View style={{ flex: 1, borderWidth: 2, borderColor: C.green, padding: 5 }}>
        <View style={{ flex: 1, borderWidth: 0.75, borderColor: C.green, paddingVertical: 24, paddingHorizontal: 80, alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ alignItems: 'center', gap: 6 }}><View style={[st.tile, d.issuer ? { backgroundColor: C.soft } : {}]}><Text style={{ color: '#ffffff', fontWeight: 700, fontSize: 14, lineHeight: 1 }}>{(d.issuer ?? COMPANY).name[0]}</Text></View><Text style={{ fontWeight: 600, fontSize: 11 }}>{(d.issuer ?? COMPANY).name}</Text><Text style={st.small}>{(d.issuer ?? COMPANY).line}</Text></View>
          <View style={{ alignItems: 'center', gap: 12 }}><Text style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.25, textAlign: 'center' }}>{d.title}</Text>{d.blocks.filter((b) => b.k !== 'sign' && b.k !== 'qr').map((b, i) => draw(b, i, true))}</View>
          <View style={{ flexDirection: 'row', gap: 48, alignItems: 'flex-end' }}>{d.blocks.filter((b) => b.k === 'sign' || b.k === 'qr').map((b, i) => draw(b, i, true))}</View>
          <Text style={st.small}>{d.issuer && d.watermark ? `Sample for the WorkMerate HR prototype. Not issued by ${d.issuer.name}.` : [d.ref, d.date].filter(Boolean).join(' · ')}</Text>
        </View>
      </View>
      {d.watermark && <Watermark text={d.watermark} />}
    </Page>
  )
  return (
    <Page size="A4" orientation={d.landscape ? 'landscape' : 'portrait'} style={st.page}>
      <Head d={d} />
      <View style={[st.foot, { top: d.landscape ? 548 : 795 }]} fixed><Text style={{ flex: 1 }}>{left}</Text><Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} /></View>
      <View style={st.body}>
        {d.look === 'letter' ? (
          <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', color: C.soft }}><Text>{d.ref ?? ''}</Text><Text>{d.date ?? ''}</Text></View>
            {d.to && <View>{d.to.map((t, i) => <Text key={i} style={{ fontSize: 10, fontWeight: i ? 400 : 600 }}>{t}</Text>)}</View>}
            <Text style={{ fontSize: 13, fontWeight: 700 }}>{d.title}</Text>
          </>
        ) : (
          <View style={{ gap: 2, marginBottom: 2 }}>
            <Text style={st.title}>{d.title}</Text>
            {d.sub && <Text style={{ color: C.soft, fontSize: 10 }}>{d.sub}</Text>}
            {(d.ref || d.date) && <Text style={{ color: C.soft }}>{[d.ref, d.date].filter(Boolean).join(' · ')}</Text>}
          </View>
        )}
        {d.blocks.map((b, i) => {
          // One signature and its check code sit side by side.
          const next = d.blocks[i + 1], last = d.blocks[i - 1]
          if (b.k === 'sign' && b.who.length === 1 && next?.k === 'qr') return <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24 }} wrap={false}>{draw(b, 0)}{draw(next, 1)}</View>
          return b.k === 'qr' && last?.k === 'sign' && last.who.length === 1 ? null : draw(b, i)
        })}
      </View>
      {d.watermark && <Watermark text={d.watermark} />}
      {outside && !d.watermark && <Watermark text="SAMPLE" />}
    </Page>
  )
}

export const makePdf = (d: PdfDoc): Promise<Blob> =>
  pdf(<Document title={d.title} author={d.issuer?.name ?? COMPANY.name} creator="WorkMerate HR" producer="WorkMerate HR"><Sheet d={d} /></Document>).toBlob()

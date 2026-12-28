// S9 · 01 Search results (shared design 237:2052), computer. The phone keeps the full-screen search (S9 · 02).
import { portalOf } from '../portal/registry'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react'
import { Page } from '../components/Shell'
import { Results, isGroup, useRecent, hitsFor, type Hit } from '../components/Search'
import { Badge, Empty, Tabs } from '../components/ui'
import { useIsMobile } from '../components/useIsMobile'
import { useApp } from '../store/app'

const COLS: Record<string, [string, string, string]> = {
  Pages: ['Page', 'Where', ''],
  Requests: ['Request', 'Sent', 'Status'],
  Memos: ['Memo', 'Reference', ''],
  Payslips: ['Payslip', 'Net pay', ''],
  Staff: ['Name', 'Job and place', ''],
  'Letters and memos': ['Item', 'Detail', ''],
  Candidates: ['Name', 'Job', 'Stage'],
  Jobs: ['Job', 'Detail', ''],
  Offers: ['Offer', 'Memo', ''],
}

/** S9 · 02 Search, phone: normal top bar, the field in the page, results grouped in cards. */
function SearchPage() {
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const { recent, remember, clear } = useRecent()
  const change = (v: string) => { setQ(v); setParams(v.trim() ? { q: v } : {}, { replace: true }) }
  return (
    <Page title="Search" back="-1" backLabel="Back">
      <label className="filter-search search-field"><MagnifyingGlassIcon size={20} />
        <input autoFocus placeholder="Search pages, memos, payslips" aria-label="Search" value={q} onChange={(e) => change(e.target.value)} />
        {q && <button className="icon-btn sm" aria-label="Clear search" onClick={() => change('')}><XIcon size={16} /></button>}
      </label>
      <Results cards q={q} onPick={(h) => { remember(q); nav(h.to) }} recent={recent} onRecent={change} onClear={clear} />
    </Page>
  )
}

export function SearchRoute() {
  const [params] = useSearchParams()
  return useIsMobile() ? <SearchPage /> : <SearchResults key={params.get('q') ?? ''} />
}

function SearchResults() {
  const { s } = useApp()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const q = (params.get('q') ?? '').trim()
  const [tab, setTab] = useState('all')
  const hits = hitsFor(s, q)
  const groups = [...new Set(hits.map((h) => h.group))]
  const shown = tab === 'all' ? groups : groups.filter((g) => g === tab)
  const rec = s.flags.space === 'rec'
  const hr = s.flags.space === 'hr' || s.flags.space === 'payroll' || s.flags.space === 'md' || isGroup(s.flags.space) || rec || !!portalOf(s.flags.space as string)
  const second = (h: Hit) => hr && h.group !== 'Pages' ? h.sub : h.group === 'Requests' ? (h.date ?? '') : h.group === 'Payslips' ? h.sub.replace(/^.*Net pay /, '') : h.group === 'Memos' ? h.sub.split(' · ')[1] ?? h.sub : h.sub
  const first = (h: Hit) => hr ? '' : h.group === 'Memos' ? h.sub.split(' · ')[0] : h.group === 'Requests' ? h.sub.split(' · ')[1] : h.group === 'Payslips' && h.sub.startsWith('Preview') ? 'Preview' : ''
  return (
    <Page title={q ? (hr ? `Search results for “${q}”` : `Results for “${q}”`) : 'Search'} sub={q ? (portalOf(s.flags.space as string) ? `${hits.length} result${hits.length === 1 ? '' : 's'}. Only records you are authorised to view are shown.` : s.flags.space === 'md' ? 'Searching all of McGeorge Consulting Ltd: people, approvals and memos.' : isGroup(s.flags.space) ? 'Searching ' + (s.flags.space === 'group' ? 'companies, subsidiary staff and group pages.' : 'this company only.') : rec ? 'You can search candidates, jobs, requisitions and offers. Staff records are not open to recruiters.' : hr && s.flags.space !== 'payroll' && s.flags.space !== 'md' ? 'HR sees everyone at McGeorge. Pay and bank details stay hidden here.' : `${hits.length} result${hits.length === 1 ? '' : 's'}. Only records you are authorised to view are shown.`) : 'Enter a search term in the search bar at the top and press Enter.'}>
      {q && hits.length > 0 && (
        <Tabs value={tab} onChange={setTab} tabs={[
          { value: 'all', label: <span className="row gsm">All<span className="count-pill num">{hits.length}</span></span> },
          ...groups.map((g) => ({ value: g, label: <span className="row gsm">{g}<span className="count-pill num">{hits.filter((h) => h.group === g).length}</span></span> })),
        ]} />
      )}
      {q && hits.length === 0 && (
        <div className="card"><Empty icon={<MagnifyingGlassIcon />} title={`No results for “${q}”`}>{rec ? 'Try a candidate’s name or a job title.' : hr ? `Try a first name, a surname or a staff ID such as ${isGroup(s.flags.space) ? 'EPC-0004' : 'MCG-0187'}.` : 'Try another search term, such as “leave”, “payslip” or “loan”. Staff names are not searchable from the employee portal.'}</Empty></div>
      )}
      {shown.map((g) => {
        const list = hits.filter((h) => h.group === g)
        const cut = tab === 'all' ? list.slice(0, 5) : list
        const [c1, c2, c3] = COLS[g] ?? ['Name', '', '']
        return (
          <section key={g} className="card stack gmd">
            <div className="row gmd"><h2 className="h4 grow">{g}</h2>{tab === 'all' && list.length > cut.length && <button className="link small" onClick={() => setTab(g)}>View all {list.length}</button>}</div>
            <div className="table-card">
              <table className="table">
                <colgroup><col style={{ width: '45%' }} /><col style={{ width: '25%' }} /><col /></colgroup>
                <thead><tr><th>{c1}</th><th>{c2}</th><th>{c3}</th></tr></thead>
                <tbody>
                  {cut.map((h) => (
                    <tr key={h.to + h.title} className="click" tabIndex={0} onClick={() => nav(h.to)} onKeyDown={(e) => { if (e.key === 'Enter') nav(h.to) }}>
                      <td><div className="stack"><span className="body">{h.title}</span>{first(h) && <span className="small c2">{first(h)}</span>}</div></td>
                      <td className="num">{second(h)}</td>
                      <td>{h.status ? <Badge tone={h.tone}>{h.status}</Badge> : null}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )
      })}
    </Page>
  )
}

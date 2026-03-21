import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Sidebar from '../components/Sidebar.jsx'
import BottomNav from '../components/BottomNav.jsx'

const ALL_DISTRICTS = [
  'Koraput','Malkangiri','Rayagada','Kalahandi','Kandhamal','Nabarangpur','Mayurbhanj',
  'Angul','Balasore','Bargarh','Bhadrak','Bolangir','Boudh','Cuttack','Deogarh',
  'Dhenkanal','Gajapati','Ganjam','Jagatsinghpur','Jajpur','Jharsuguda','Kendrapara',
  'Kendujhar','Khordha','Nayagarh','Nuapada','Puri','Sambalpur','Subarnapur','Sundargarh',
]

const SEVERITY_ORDER = { red: 0, yellow: 1, green: 2 }
const PAGE_SIZE = 20
const TEAL = '#0F6E56'

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function todayStart() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

export default function HomePage() {
  const navigate = useNavigate()

  const [activeTab, setActiveTab]       = useState('ALL')
  const [sortMode, setSortMode]         = useState('latest')
  const [query, setQuery]               = useState('')
  const [districtFilter, setDistrictFilter] = useState('')
  const debounceRef = useRef(null)
  const [isOnline, setIsOnline]         = useState(navigator.onLine)

  const [records, setRecords]           = useState([])
  const [loading, setLoading]           = useState(false)
  const [page, setPage]                 = useState(0)
  const [hasMore, setHasMore]           = useState(false)
  const [totalCount, setTotalCount]     = useState(0)
  const [showCount, setShowCount]       = useState(6)

  // Today's counts per severity
  const [todayCounts, setTodayCounts]   = useState({ red: 0, yellow: 0, green: 0 })

  // Online/offline listener
  useEffect(() => {
    const on = () => setIsOnline(true)
    const off = () => setIsOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  // Fetch today's counts
  useEffect(() => {
    async function fetchCounts() {
      const since = todayStart()
      const counts = { red: 0, yellow: 0, green: 0 }
      for (const sev of ['red', 'yellow', 'green']) {
        const { count } = await supabase
          .from('triage_records')
          .select('id', { count: 'exact', head: true })
          .eq('severity', sev)
          .gte('created_at', since)
        counts[sev] = count || 0
      }
      setTodayCounts(counts)
    }
    fetchCounts()
  }, [records]) // refetch when records change

  const fetchRecords = useCallback(async (pageNum = 0, append = false) => {
    setLoading(true)
    const from = pageNum * PAGE_SIZE
    const to = from + PAGE_SIZE - 1

    let q = supabase
      .from('triage_records')
      .select('id, patient_name, age, gender, district, severity, created_at, symptom_text, brief', { count: 'exact' })

    if (activeTab !== 'ALL') q = q.eq('severity', activeTab.toLowerCase())
    if (query.trim().length >= 2) q = q.ilike('patient_name', `%${query.trim()}%`)
    if (districtFilter) q = q.eq('district', districtFilter)
    q = q.order('created_at', { ascending: false }).range(from, to)

    const { data, count } = await q
    const rows = data || []
    const sorted = sortMode === 'critical'
      ? [...rows].sort((a, b) => (SEVERITY_ORDER[a.severity] ?? 3) - (SEVERITY_ORDER[b.severity] ?? 3))
      : rows

    if (append) setRecords(prev => [...prev, ...sorted])
    else { setRecords(sorted); setShowCount(6) }
    setTotalCount(count || 0)
    setHasMore((pageNum + 1) * PAGE_SIZE < (count || 0))
    setLoading(false)
  }, [activeTab, query, districtFilter, sortMode])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setPage(0)
      fetchRecords(0, false)
    }, query ? 400 : 0)
    return () => clearTimeout(debounceRef.current)
  }, [activeTab, query, districtFilter, sortMode, fetchRecords])

  function loadMore() {
    const next = page + 1
    setPage(next)
    fetchRecords(next, true)
  }

  function handlePatientClick(r) {
    navigate('/patient', { state: { prefill: { name: r.patient_name, age: r.age, gender: r.gender, district: r.district } } })
  }

  const visibleRecords = records.slice(0, showCount)

  return (
    <div style={{ minHeight: '100dvh', background: '#f7f9f8', display: 'flex', flexDirection: 'column', paddingBottom: 60 }}>
      <Sidebar />

      {/* Header */}
      <header style={{ background: '#fff', borderBottom: '1px solid #e5e7eb', padding: '0.875rem 1.25rem 0.875rem 4rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.0625rem', color: '#111' }}>ଡ୍ୟାଶବୋର୍ଡ</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Dashboard</div>
          </div>
          {/* Online indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: isOnline ? '#22c55e' : '#9ca3af' }} />
            <span style={{ fontSize: '0.6875rem', color: isOnline ? '#16a34a' : '#6b7280' }}>{isOnline ? 'Online' : 'Offline'}</span>
          </div>
        </div>
        <button
          onClick={() => navigate('/patient')}
          style={{ minHeight: 48, padding: '0 1.25rem', background: TEAL, color: '#fff', border: 'none', borderRadius: 10, fontSize: '0.9375rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          ➕ <span>ନୂତନ ରୋଗୀ</span>
        </button>
      </header>

      <main style={{ flex: 1, padding: '1rem 1rem 1.5rem', maxWidth: 1100, width: '100%', margin: '0 auto' }}>

        {/* Today's summary bar */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.625rem', marginBottom: '1rem' }}>
          {[
            { sev: 'red',    label: 'ଜରୁରୀ',  sub: 'RED today',    bg: '#FEF2F2', border: '#FCA5A5', text: '#DC2626', count: todayCounts.red },
            { sev: 'yellow', label: 'ମଧ୍ୟମ',  sub: 'YELLOW today', bg: '#FFFBEB', border: '#FCD34D', text: '#D97706', count: todayCounts.yellow },
            { sev: 'green',  label: 'ସୁରକ୍ଷିତ', sub: 'GREEN today',  bg: '#F0FDF4', border: '#86EFAC', text: '#16A34A', count: todayCounts.green },
          ].map(item => (
            <button key={item.sev}
              onClick={() => setActiveTab(item.sev.toUpperCase())}
              style={{ background: item.bg, border: `2px solid ${activeTab === item.sev.toUpperCase() ? item.text : item.border}`, borderRadius: 12, padding: '0.625rem', textAlign: 'center', cursor: 'pointer', minHeight: 64, transition: 'border-color 0.15s' }}
            >
              <div style={{ fontSize: '1.625rem', fontWeight: 800, color: item.text, lineHeight: 1 }}>{item.count}</div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: item.text, fontFamily: "'Noto Sans Oriya', sans-serif" }}>{item.label}</div>
              <div style={{ fontSize: '0.625rem', color: '#9ca3af' }}>{item.sub}</div>
            </button>
          ))}
        </div>

        {/* Filter bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.625rem', marginBottom: '1rem', alignItems: 'center' }}>
          {/* Severity tabs */}
          <div style={{ display: 'flex', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden' }}>
            {['ALL', 'RED', 'YELLOW', 'GREEN'].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                style={{
                  minHeight: 40, padding: '0 0.875rem', border: 'none',
                  borderRight: tab !== 'GREEN' ? '1px solid #e5e7eb' : 'none',
                  background: activeTab === tab
                    ? tab === 'RED' ? '#DC2626' : tab === 'YELLOW' ? '#D97706' : tab === 'GREEN' ? '#16A34A' : TEAL
                    : 'transparent',
                  color: activeTab === tab ? '#fff' : '#374151',
                  fontWeight: activeTab === tab ? 700 : 500,
                  fontSize: '0.875rem', cursor: 'pointer',
                }}
              >{tab}</button>
            ))}
          </div>

          {/* Sort */}
          <div style={{ display: 'flex', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden' }}>
            {[{ key: 'latest', label: '🕐 Latest' }, { key: 'critical', label: '⚠ Critical' }].map(s => (
              <button key={s.key} onClick={() => setSortMode(s.key)}
                style={{
                  minHeight: 40, padding: '0 0.875rem', border: 'none',
                  borderRight: s.key === 'latest' ? '1px solid #e5e7eb' : 'none',
                  background: sortMode === s.key ? TEAL : 'transparent',
                  color: sortMode === s.key ? '#fff' : '#374151',
                  fontWeight: sortMode === s.key ? 700 : 500,
                  fontSize: '0.875rem', cursor: 'pointer',
                }}
              >{s.label}</button>
            ))}
          </div>

          <div style={{ flex: 1 }} />

          {/* District */}
          <select value={districtFilter} onChange={e => setDistrictFilter(e.target.value)}
            style={{ minHeight: 40, padding: '0 2rem 0 0.75rem', fontSize: '0.875rem', border: '1px solid #e5e7eb', borderRadius: 10, background: '#fff', color: '#374151' }}>
            <option value="">📍 All Districts</option>
            {ALL_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>

          {/* Search */}
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none' }}>🔍</span>
            <input type="text"
              style={{ minHeight: 40, paddingLeft: '2rem', paddingRight: '0.75rem', width: 180, fontSize: '0.875rem', border: '1px solid #e5e7eb', borderRadius: 10, background: '#fff', color: '#374151', outline: 'none' }}
              placeholder="Search by name…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              autoComplete="off"
            />
          </div>
        </div>

        {/* Record count */}
        <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem' }}>
          {loading ? 'Loading…' : `${totalCount} record${totalCount !== 1 ? 's' : ''} found`}
        </div>

        {/* Empty state */}
        {!loading && records.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280', fontSize: '1rem' }}>
             କୋଣସି ରେକର୍ଡ ନାହିଁ<br/><span style={{ fontSize: '0.875rem' }}>No records found.</span>
          </div>
        )}

        {/* Skeleton */}
        {loading && records.length === 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '0.75rem' }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: '1rem', opacity: 0.5 }}>
                <div style={{ height: 16, background: '#e5e7eb', borderRadius: 4, marginBottom: 8, width: '60%' }} />
                <div style={{ height: 12, background: '#e5e7eb', borderRadius: 4, marginBottom: 8, width: '40%' }} />
                <div style={{ height: 12, background: '#e5e7eb', borderRadius: 4, width: '80%' }} />
              </div>
            ))}
          </div>
        )}

        {/* Cards grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '0.75rem' }}>
          {visibleRecords.map(r => {
            const isRed = r.severity === 'red'
            const isYellow = r.severity === 'yellow'
            return (
              <button key={r.id} onClick={() => handlePatientClick(r)}
                style={{
                  textAlign: 'left', width: '100%', cursor: 'pointer',
                  background: isRed ? '#FEF2F2' : '#fff',
                  border: isRed ? '1.5px solid #FCA5A5' : isYellow ? '1.5px solid #FCD34D' : '1.5px solid #e5e7eb',
                  borderLeft: isRed ? '6px solid #DC2626' : isYellow ? '4px solid #D97706' : '1.5px solid #e5e7eb',
                  borderRadius: 12, padding: '0.875rem 0.875rem 0.875rem ' + (isRed ? '0.625rem' : '0.875rem'),
                  transition: 'box-shadow 0.15s, transform 0.1s',
                  position: 'relative',
                  minHeight: 48,
                }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)' }}
              >
                {/* URGENT badge for red */}
                {isRed && (
                  <div style={{ position: 'absolute', top: 10, right: 10, background: '#DC2626', color: '#fff', borderRadius: 99, padding: '0.175rem 0.5rem', fontSize: '0.7rem', fontWeight: 700, fontFamily: "'Noto Sans Oriya', sans-serif" }}>
                    ⚠ ଜରୁରୀ
                  </div>
                )}

                {/* Name + badge */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.375rem', paddingRight: isRed ? '4rem' : 0 }}>
                  <span style={{ fontWeight: 700, fontSize: '1rem', color: '#111' }}>{r.patient_name}</span>
                  {!isRed && (
                    <span style={{
                      flexShrink: 0, marginLeft: '0.5rem',
                      padding: '0.175rem 0.625rem', borderRadius: 99, fontSize: '0.75rem', fontWeight: 700,
                      background: isYellow ? '#FEF3C7' : '#DCFCE7',
                      color: isYellow ? '#D97706' : '#16A34A',
                      border: `1px solid ${isYellow ? '#FCD34D' : '#86EFAC'}`,
                    }}>
                      {r.severity?.toUpperCase()}
                    </span>
                  )}
                </div>

                {/* Meta */}
                <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.375rem', display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                  {r.age && <span>{r.age} yrs</span>}
                  {r.gender && <span>· {r.gender}</span>}
                  {r.district && <span>· 📍 {r.district}</span>}
                </div>

                {/* Brief */}
                {(r.brief || r.symptom_text) && (
                  <div style={{ fontSize: '0.8125rem', color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: '0.375rem', opacity: 0.85 }}>
                    {r.brief || r.symptom_text}
                  </div>
                )}

                {/* Time ago */}
                <div style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'flex', alignItems: 'center', gap: 4 }}>
                  🕐 {timeAgo(r.created_at)}
                </div>
              </button>
            )
          })}
        </div>

        {/* Show more / Load more */}
        {records.length > showCount && (
          <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
            <button onClick={() => setShowCount(c => c + 6)}
              style={{ minHeight: 48, padding: '0 2rem', background: '#fff', border: `1.5px solid ${TEAL}`, color: TEAL, borderRadius: 10, fontSize: '0.9375rem', fontWeight: 700, cursor: 'pointer' }}>
              ଆହୁରି ଦେଖନ୍ତୁ / Show more ({records.length - showCount} remaining)
            </button>
          </div>
        )}

        {showCount >= records.length && hasMore && (
          <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
            <button onClick={loadMore} disabled={loading}
              style={{ minHeight: 48, padding: '0 2rem', background: '#fff', border: '1.5px solid #e5e7eb', color: '#374151', borderRadius: 10, fontSize: '0.9375rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              {loading ? 'Loading…' : 'Load more from server'}
            </button>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Sidebar from '../components/Sidebar.jsx'

const ALL_DISTRICTS = [
  'Koraput','Malkangiri','Rayagada','Kalahandi','Kandhamal','Nabarangpur','Mayurbhanj',
  'Angul','Balasore','Bargarh','Bhadrak','Bolangir','Boudh','Cuttack','Deogarh',
  'Dhenkanal','Gajapati','Ganjam','Jagatsinghpur','Jajpur','Jharsuguda','Kendrapara',
  'Kendujhar','Khordha','Koraput','Malkangiri','Nayagarh','Nuapada','Puri','Sambalpur',
  'Subarnapur','Sundargarh',
]

const BADGE_CLASS = { green: 'badge-green', yellow: 'badge-yellow', red: 'badge-red' }
const SEVERITY_ORDER = { red: 0, yellow: 1, green: 2 }
const PAGE_SIZE = 20

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function HomePage() {
  const navigate = useNavigate()

  // Filters
  const [activeTab, setActiveTab] = useState('ALL') // ALL | RED | YELLOW | GREEN
  const [sortMode, setSortMode] = useState('latest') // latest | critical
  const [query, setQuery] = useState('')
  const [districtFilter, setDistrictFilter] = useState('')
  const debounceRef = useRef(null)

  // Records
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [totalCount, setTotalCount] = useState(0)

  const fetchRecords = useCallback(async (pageNum = 0, append = false) => {
    setLoading(true)
    const from = pageNum * PAGE_SIZE
    const to = from + PAGE_SIZE - 1

    let q = supabase
      .from('triage_records')
      .select('id, patient_name, age, gender, district, severity, created_at, symptom_text, brief', { count: 'exact' })

    // Severity tab filter
    if (activeTab !== 'ALL') q = q.eq('severity', activeTab.toLowerCase())

    // Name search
    if (query.trim().length >= 2) q = q.ilike('patient_name', `%${query.trim()}%`)

    // District filter
    if (districtFilter) q = q.eq('district', districtFilter)

    // Sort
    if (sortMode === 'latest') {
      q = q.order('created_at', { ascending: false })
    } else {
      // Most critical: sort by severity order client-side after fetch
      q = q.order('created_at', { ascending: false })
    }

    q = q.range(from, to)

    const { data, count } = await q
    const rows = data || []

    const sorted = sortMode === 'critical'
      ? [...rows].sort((a, b) => (SEVERITY_ORDER[a.severity] ?? 3) - (SEVERITY_ORDER[b.severity] ?? 3))
      : rows

    if (append) {
      setRecords(prev => [...prev, ...sorted])
    } else {
      setRecords(sorted)
    }
    setTotalCount(count || 0)
    setHasMore((pageNum + 1) * PAGE_SIZE < (count || 0))
    setLoading(false)
  }, [activeTab, query, districtFilter, sortMode])

  // Refetch when filters change (debounce name query)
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

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--color-bg)', display: 'flex', flexDirection: 'column' }}>
      <Sidebar />

      {/* Header */}
      <header className="page-header" style={{ maxWidth: '100%', paddingLeft: '4rem' }}>
        <div className="page-header-title">
          <h2>Dashboard</h2>
          <span className="odia-label">ଡ୍ୟାଶବୋର୍ଡ</span>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/patient')}
          style={{ padding: '0.5rem 1.125rem', fontSize: '0.9375rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
            <line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" />
          </svg>
          New Patient
        </button>
      </header>

      <main style={{ flex: 1, padding: '1.5rem', maxWidth: 1100, width: '100%', margin: '0 auto' }}>

        {/* ── Filter bar ── */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem', alignItems: 'center' }}>

          {/* Severity tabs */}
          <div style={{ display: 'flex', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
            {['ALL', 'RED', 'YELLOW', 'GREEN'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '0.5rem 1rem',
                  border: 'none',
                  borderRight: tab !== 'GREEN' ? '1px solid var(--color-border)' : 'none',
                  background: activeTab === tab
                    ? tab === 'RED' ? 'var(--color-red)' : tab === 'YELLOW' ? 'var(--color-yellow)' : tab === 'GREEN' ? 'var(--color-green)' : 'var(--color-primary)'
                    : 'transparent',
                  color: activeTab === tab ? '#fff' : 'var(--color-text)',
                  fontWeight: activeTab === tab ? 700 : 500,
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  transition: 'background 0.15s, color 0.15s',
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div style={{ display: 'flex', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
            {[{ key: 'latest', label: 'Latest' }, { key: 'critical', label: 'Most Critical' }].map(s => (
              <button
                key={s.key}
                onClick={() => setSortMode(s.key)}
                style={{
                  padding: '0.5rem 1rem',
                  border: 'none',
                  borderRight: s.key === 'latest' ? '1px solid var(--color-border)' : 'none',
                  background: sortMode === s.key ? 'var(--color-primary)' : 'transparent',
                  color: sortMode === s.key ? '#fff' : 'var(--color-text)',
                  fontWeight: sortMode === s.key ? 700 : 500,
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  transition: 'background 0.15s, color 0.15s',
                }}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Spacer */}
          <div style={{ flex: 1 }} />

          {/* District dropdown */}
          <select
            className="form-select"
            value={districtFilter}
            onChange={e => setDistrictFilter(e.target.value)}
            style={{ width: 180, padding: '0.5rem 2rem 0.5rem 0.75rem', fontSize: '0.875rem' }}
          >
            <option value="">All Districts</option>
            {ALL_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>

          {/* Name search */}
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', display: 'flex', pointerEvents: 'none' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '2rem', width: 200, fontSize: '0.875rem', padding: '0.5rem 0.75rem 0.5rem 2rem' }}
              placeholder="Search by name…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              autoComplete="off"
            />
          </div>
        </div>

        {/* ── Record count ── */}
        <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginBottom: '0.875rem' }}>
          {loading ? 'Loading…' : `${totalCount} record${totalCount !== 1 ? 's' : ''} found`}
        </div>

        {/* ── Records grid ── */}
        {!loading && records.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)', fontSize: '0.9375rem' }}>
            No records found.
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '0.875rem' }}>
          {records.map(r => (
            <button
              key={r.id}
              onClick={() => handlePatientClick(r)}
              style={{
                textAlign: 'left', background: 'var(--color-surface)',
                border: `1.5px solid ${r.severity === 'red' ? 'var(--color-red-border)' : r.severity === 'yellow' ? 'var(--color-yellow-border)' : 'var(--color-border)'}`,
                borderRadius: 'var(--radius)', padding: '1rem',
                cursor: 'pointer', transition: 'box-shadow 0.15s, transform 0.15s',
                width: '100%',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)' }}
            >
              {/* Top row: name + badge */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--color-text)' }}>
                  {r.patient_name}
                </span>
                <span className={`badge ${BADGE_CLASS[r.severity] || 'badge-green'}`} style={{ flexShrink: 0, marginLeft: '0.5rem' }}>
                  {r.severity?.toUpperCase()}
                </span>
              </div>

              {/* Meta row */}
              <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
                {[r.age && `${r.age} yrs`, r.gender, r.district].filter(Boolean).join(' · ')}
              </div>

              {/* Symptom preview */}
              {(r.brief || r.symptom_text) && (
                <div style={{
                  fontSize: '0.8125rem', color: 'var(--color-text)',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  marginBottom: '0.5rem', opacity: 0.75,
                }}>
                  {r.brief || r.symptom_text}
                </div>
              )}

              {/* Date */}
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                {formatDate(r.created_at)}
              </div>
            </button>
          ))}
        </div>

        {/* ── Load more ── */}
        {hasMore && (
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <button
              onClick={loadMore}
              disabled={loading}
              className="btn btn-secondary"
              style={{ width: 'auto', padding: '0.625rem 2rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
            >
              {loading ? <><span className="spinner spinner-dark" style={{ width: 16, height: 16 }} />Loading…</> : 'Load more'}
            </button>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && records.length === 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '0.875rem' }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', padding: '1rem', opacity: 0.5 }}>
                <div style={{ height: 16, background: 'var(--color-border)', borderRadius: 4, marginBottom: 8, width: '60%' }} />
                <div style={{ height: 12, background: 'var(--color-border)', borderRadius: 4, marginBottom: 8, width: '40%' }} />
                <div style={{ height: 12, background: 'var(--color-border)', borderRadius: 4, width: '80%' }} />
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

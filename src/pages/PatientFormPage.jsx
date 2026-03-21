/*
 * ============================================================
 *  SUPABASE TABLE SETUP SQL
 *  Run this in the Supabase SQL Editor before using the app:
 * ============================================================
 *
 * create table if not exists public.triage_records (
 *   id            uuid primary key default gen_random_uuid(),
 *   user_id       uuid references auth.users(id) on delete cascade,
 *   patient_name  text not null,
 *   age           integer not null,
 *   gender        text not null,
 *   district      text not null,
 *   symptom_text  text not null,
 *   severity      text not null,
 *   symptoms      text[] not null,
 *   sickle_cell_risk boolean not null default false,
 *   brief         text not null,
 *   created_at    timestamptz default now()
 * );
 *
 * -- Enable Row Level Security
 * alter table public.triage_records enable row level security;
 *
 * -- Policy: users can only read/write their own records
 * create policy "Users manage own records"
 *   on public.triage_records
 *   for all
 *   using (auth.uid() = user_id)
 *   with check (auth.uid() = user_id);
 *
 * ============================================================
 */

import React, { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { usePatient } from '../context/PatientContext.jsx'
import { useTriage } from '../hooks/useTriage'
import TriageCard from '../components/TriageCard.jsx'
import Sidebar from '../components/Sidebar.jsx'

const ALL_DISTRICTS = [
  // High-risk (sickle cell priority) — listed first
  'Koraput',
  'Malkangiri',
  'Rayagada',
  'Kalahandi',
  'Kandhamal',
  'Nabarangpur',
  'Mayurbhanj',
  // Other Odisha districts
  'Angul',
  'Balasore',
  'Bargarh',
  'Bhadrak',
  'Berhampur',
  'Bhubaneswar',
  'Boudh',
  'Cuttack',
  'Deogarh',
  'Dhenkanal',
  'Gajapati',
  'Ganjam',
  'Jagatsinghpur',
  'Jajpur',
  'Jharsuguda',
  'Kendrapara',
  'Kendujhar',
  'Khordha',
  'Nayagarh',
  'Nuapada',
  'Puri',
  'Sambalpur',
  'Sonepur',
  'Sundargarh',
]

const HIGH_RISK = new Set([
  'Koraput', 'Malkangiri', 'Rayagada', 'Kalahandi',
  'Kandhamal', 'Nabarangpur', 'Mayurbhanj',
])

export default function PatientFormPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const prefill = location.state?.prefill
  const { setPatientData, setTriageResult } = usePatient()
  const { result, loading: triageLoading, error: triageError, runTriage } = useTriage()

  const [form, setForm] = useState({
    name: prefill?.name || '',
    age: prefill?.age || '',
    gender: prefill?.gender || '',
    district: prefill?.district || '',
    symptomText: '',
  })
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [listening, setListening] = useState(false)
  const [voiceError, setVoiceError] = useState('')
  const recognitionRef = useRef(null)

  function startVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { setVoiceError('Voice input not supported. Please use Chrome.'); return }
    setVoiceError('')
    const rec = new SR()
    rec.lang = 'en-IN'
    rec.continuous = true
    rec.interimResults = false
    rec.onstart = () => setListening(true)
    rec.onend = () => setListening(false)
    rec.onerror = () => { setListening(false); setVoiceError('Could not hear you. Try again.') }
    rec.onresult = (e) => {
      const transcript = Array.from(e.results)
        .map(r => r[0].transcript)
        .join(' ')
      setForm(prev => ({ ...prev, symptomText: prev.symptomText ? prev.symptomText + ' ' + transcript : transcript }))
    }
    recognitionRef.current = rec
    rec.start()
  }

  function stopVoice() {
    recognitionRef.current?.stop()
    setListening(false)
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaveError('')
    setShowResult(false)

    // Basic validation
    if (!form.name.trim() || !form.age || !form.gender || !form.district || !form.symptomText.trim()) {
      setSaveError('Please fill in all fields before analyzing.')
      return
    }

    const triaged = await runTriage(form.symptomText, form.district)
    if (!triaged) return // error handled by hook

    setShowResult(true)

    // Persist to context
    const patientObj = {
      name: form.name.trim(),
      age: parseInt(form.age, 10),
      gender: form.gender,
      district: form.district,
      symptomText: form.symptomText.trim(),
    }
    setPatientData(patientObj)
    setTriageResult(triaged)

    // Save to Supabase
    setSaving(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      const { error } = await supabase.from('triage_records').insert({
        user_id: user?.id,
        patient_name: patientObj.name,
        age: patientObj.age,
        gender: patientObj.gender,
        district: patientObj.district,
        symptom_text: patientObj.symptomText,
        severity: triaged.severity,
        symptoms: triaged.symptoms,
        sickle_cell_risk: triaged.sickle_cell_risk,
        brief: triaged.brief,
      })
      if (error) throw error
    } catch (err) {
      setSaveError('Record could not be saved to database: ' + (err.message || ''))
    } finally {
      setSaving(false)
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/')
  }

  function handleGoToChat() {
    navigate('/chat')
  }

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--color-bg)', display: 'flex', flexDirection: 'column' }}>
      <Sidebar />
      {/* Header */}
      <header className="page-header" style={{ maxWidth: '100%', paddingLeft: '4rem' }}>
        <div className="page-header-title">
          <h2>New Patient</h2>
          <span className="odia-label">ନୂତନ ରୋଗୀ</span>
        </div>
      </header>

      {/* Form */}
      <main style={{ flex: 1, padding: '2rem 1.5rem', maxWidth: 820, width: '100%', margin: '0 auto' }}>
        <form onSubmit={handleSubmit} noValidate>
          {/* Patient Name */}
          <div className="form-group">
            <label className="form-label" htmlFor="name">
              Patient Name
              <span className="odia-label">ରୋଗୀର ନାମ</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              className="form-input"
              placeholder="Full name of patient"
              value={form.name}
              onChange={handleChange}
              autoCapitalize="words"
              autoComplete="name"
            />
          </div>

          {/* Age + Gender row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="age">
                Age
                <span className="odia-label">ବୟସ</span>
              </label>
              <input
                id="age"
                name="age"
                type="number"
                inputMode="numeric"
                min={0}
                max={120}
                className="form-input"
                placeholder="Years"
                value={form.age}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="gender">
                Gender
                <span className="odia-label">ଲିଙ୍ଗ</span>
              </label>
              <select
                id="gender"
                name="gender"
                className="form-select"
                value={form.gender}
                onChange={handleChange}
              >
                <option value="">Select</option>
                <option value="Male">Male / ପୁରୁଷ</option>
                <option value="Female">Female / ମହିଳା</option>
                <option value="Other">Other / ଅନ୍ୟ</option>
              </select>
            </div>
          </div>

          {/* District */}
          <div className="form-group">
            <label className="form-label" htmlFor="district">
              District
              <span className="odia-label">ଜିଲ୍ଲା</span>
            </label>
            <select
              id="district"
              name="district"
              className="form-select"
              value={form.district}
              onChange={handleChange}
            >
              <option value="">Select district</option>
              <optgroup label="High-Risk Districts / ଉଚ୍ଚ-ଝୁଁକି ଜିଲ୍ଲା">
                {ALL_DISTRICTS.filter((d) => HIGH_RISK.has(d)).map((d) => (
                  <option key={d} value={d}>{d} ⚠</option>
                ))}
              </optgroup>
              <optgroup label="Other Districts / ଅନ୍ୟ ଜିଲ୍ଲା">
                {ALL_DISTRICTS.filter((d) => !HIGH_RISK.has(d)).map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </optgroup>
            </select>
            {form.district && HIGH_RISK.has(form.district) && (
              <p style={{ fontSize: '0.8125rem', color: 'var(--color-red)', marginTop: '0.375rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                ⚠ High-risk district — sickle cell screening recommended
              </p>
            )}
          </div>

          {/* Visit History */}
          {form.name.trim().length >= 3 && <VisitHistory name={form.name} />}

          {/* Symptoms */}
          <div className="form-group">
            <label className="form-label" htmlFor="symptomText">
              Describe Symptoms
              <span className="odia-label">ଲକ୍ଷଣ ବର୍ଣ୍ଣନା କରନ୍ତୁ</span>
            </label>
            <textarea
              id="symptomText"
              name="symptomText"
              className="form-textarea"
              placeholder="e.g. High fever for 3 days, joint pain, fatigue, loss of appetite…"
              value={form.symptomText}
              onChange={handleChange}
              rows={4}
            />
          </div>

          {/* Voice Input — real Web Speech API */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.875rem',
              background: listening ? 'rgba(231,76,60,0.05)' : 'var(--color-bg)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.875rem 1rem',
              marginBottom: '1.25rem',
              border: `1.5px solid ${listening ? 'var(--color-red)' : 'var(--color-border)'}`,
              transition: 'border-color 0.2s, background 0.2s',
            }}
          >
            <button
              type="button"
              onClick={listening ? stopVoice : startVoice}
              style={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                background: listening ? '#e74c3c' : '#f39c12',
                color: '#fff',
                fontSize: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: 'none',
                cursor: 'pointer',
                flexShrink: 0,
                boxShadow: listening
                  ? '0 0 0 6px rgba(231,76,60,0.2)'
                  : '0 2px 8px rgba(243,156,18,0.4)',
                animation: listening ? 'pulse 1.2s ease-in-out infinite' : 'none',
                transition: 'background 0.2s, box-shadow 0.2s',
              }}
              aria-label={listening ? 'Stop voice input' : 'Start voice input'}
            >
              {listening ? '⏹' : '🎤'}
            </button>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: listening ? 'var(--color-red)' : 'var(--color-text)' }}>
                {listening ? 'Listening… speak now' : 'Voice Input'}
              </div>
              <div style={{ fontFamily: "'Noto Sans Oriya', sans-serif", fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
                {listening ? 'ଶୁଣୁଛି… କହନ୍ତୁ' : 'ଭଏସ ଇନପୁଟ'}
              </div>
              <div style={{ fontSize: '0.75rem', color: listening ? 'var(--color-red)' : 'var(--color-text-muted)', marginTop: 2 }}>
                {listening ? 'Click ⏹ to stop' : 'Click 🎤 to describe symptoms by voice'}
              </div>
            </div>
          </div>
          {voiceError && (
            <div className="alert alert-error" style={{ marginBottom: '1rem' }}>⚠ {voiceError}</div>
          )}

          {/* Errors */}
          {(triageError || saveError) && (
            <div className="alert alert-error" role="alert">
              <span aria-hidden="true">⚠</span>
              {triageError || saveError}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={triageLoading || saving}
          >
            {triageLoading ? (
              <>
                <span className="spinner" />
                Analyzing… / ବିଶ୍ଳେଷଣ ହେଉଛି…
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                Analyze / ବିଶ୍ଳେଷଣ କରନ୍ତୁ
              </>
            )}
          </button>
        </form>

        {/* Triage Result */}
        {showResult && result && (
          <div style={{ marginTop: '1.5rem' }}>
            <TriageCard
              severity={result.severity}
              symptoms={result.symptoms}
              sickle_cell_risk={result.sickle_cell_risk}
              brief={result.brief}
            />

            {saving && (
              <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.875rem', marginTop: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <span className="spinner spinner-dark" style={{ width: 16, height: 16 }} />
                Saving record…
              </p>
            )}

            {!saving && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleGoToChat}
                style={{ marginTop: '1rem' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                Go to Chat
                <span style={{ fontFamily: "'Noto Sans Oriya', sans-serif", fontSize: '0.9375rem' }}>
                  / ଚ୍ୟାଟ୍‌କୁ ଯାଆନ୍ତୁ
                </span>
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

function VisitHistory({ name }) {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!name || name.trim().length < 3) return
    setLoading(true)
    supabase
      .from('triage_records')
      .select('id, severity, brief, created_at, district, symptoms')
      .ilike('patient_name', `%${name.trim()}%`)
      .order('created_at', { ascending: false })
      .limit(5)
      .then(({ data }) => {
        setRecords(data || [])
        setLoading(false)
      })
  }, [name])

  if (loading) return <div style={{ padding: '0.75rem 0', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Loading history…</div>
  if (!records.length) return null

  const BADGE = { green: 'badge-green', yellow: 'badge-yellow', red: 'badge-red' }

  return (
    <div style={{ marginBottom: '1.25rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
      <div style={{ padding: '0.625rem 0.875rem', background: 'var(--color-bg)', borderBottom: '1px solid var(--color-border)', fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        Visit History / ପୂର୍ବ ପରିଦର୍ଶନ
      </div>
      {records.map((r) => (
        <div key={r.id} style={{ padding: '0.75rem 0.875rem', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className={`badge ${BADGE[r.severity] || 'badge-green'}`} style={{ flexShrink: 0 }}>{r.severity?.toUpperCase()}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.brief}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
              {new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              {r.district ? ` · ${r.district}` : ''}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

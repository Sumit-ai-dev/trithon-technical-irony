import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const ODISHA_DISTRICTS = [
  'Angul', 'Balangir', 'Balasore', 'Bargarh', 'Bhadrak', 'Boudh',
  'Cuttack', 'Deogarh', 'Dhenkanal', 'Gajapati', 'Ganjam', 'Jagatsinghpur',
  'Jajpur', 'Jharsuguda', 'Kalahandi', 'Kandhamal', 'Kendrapara', 'Keonjhar',
  'Khordha', 'Koraput', 'Malkangiri', 'Mayurbhanj', 'Nabarangpur', 'Nayagarh',
  'Nuapada', 'Puri', 'Rayagada', 'Sambalpur', 'Sonepur', 'Sundargarh',
]

export default function DMOLoginPage() {
  const navigate = useNavigate()
  const [district, setDistrict] = useState('')
  const [name, setName] = useState('')
  const [empId, setEmpId] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!district || !name.trim() || !empId.trim()) {
      setError('Please fill in all fields.')
      return
    }
    localStorage.setItem('dmoDistrict', district)
    localStorage.setItem('dmoName', name.trim())
    localStorage.setItem('dmoId', empId.trim())
    navigate('/dmo-dashboard')
  }

  return (
    <div
      style={{
        minHeight: '100dvh',
        background: 'linear-gradient(135deg, #0F6E56 0%, #085041 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          background: '#fff',
          borderRadius: '16px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            background: '#0f172a',
            padding: '2rem 2rem 1.75rem',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🏥</div>
          <h1 style={{ color: '#fff', fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>
            Swasthya Setu
          </h1>
          <div style={{ color: '#94a3b8', fontSize: '1rem', fontWeight: 500, marginBottom: '0.375rem' }}>
            District Medical Officer Portal
          </div>
          <div
            style={{
              fontFamily: "'Noto Sans Oriya', sans-serif",
              color: '#64748b',
              fontSize: '0.9375rem',
            }}
          >
            ଜିଲ୍ଲା ଚିକିତ୍ସା ଅଧିକାରୀ ପୋର୍ଟାଲ
          </div>
        </div>

        {/* Form */}
        <div style={{ padding: '2rem 1.75rem' }}>
          {error && (
            <div
              style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#dc2626',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                fontSize: '0.875rem',
                marginBottom: '1.25rem',
              }}
            >
              ⚠ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1.25rem' }}>
              <label
                style={{
                  display: 'block',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  color: '#374151',
                  marginBottom: '0.5rem',
                }}
              >
                Select District
                <span
                  style={{
                    fontFamily: "'Noto Sans Oriya', sans-serif",
                    fontWeight: 400,
                    color: '#6b7280',
                    fontSize: '0.8125rem',
                    marginLeft: '0.5rem',
                  }}
                >
                  ଜିଲ୍ଲା ବାଛନ୍ତୁ
                </span>
              </label>
              <select
                value={district}
                onChange={e => { setDistrict(e.target.value); setError('') }}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '1.5px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '0.9375rem',
                  color: district ? '#111827' : '#9ca3af',
                  background: '#fff',
                  cursor: 'pointer',
                }}
              >
                <option value="">-- Choose your district --</option>
                {ODISHA_DISTRICTS.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label
                style={{
                  display: 'block',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  color: '#374151',
                  marginBottom: '0.5rem',
                }}
              >
                Officer Name
                <span
                  style={{
                    fontFamily: "'Noto Sans Oriya', sans-serif",
                    fontWeight: 400,
                    color: '#6b7280',
                    fontSize: '0.8125rem',
                    marginLeft: '0.5rem',
                  }}
                >
                  ଅଧିକାରୀଙ୍କ ନାମ
                </span>
              </label>
              <input
                type="text"
                value={name}
                onChange={e => { setName(e.target.value); setError('') }}
                placeholder="Dr. Full Name"
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '1.5px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '0.9375rem',
                  color: '#111827',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ marginBottom: '1.75rem' }}>
              <label
                style={{
                  display: 'block',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  color: '#374151',
                  marginBottom: '0.5rem',
                }}
              >
                Employee ID
                <span
                  style={{
                    fontFamily: "'Noto Sans Oriya', sans-serif",
                    fontWeight: 400,
                    color: '#6b7280',
                    fontSize: '0.8125rem',
                    marginLeft: '0.5rem',
                  }}
                >
                  କର୍ମଚାରୀ ପରିଚୟ
                </span>
              </label>
              <input
                type="text"
                value={empId}
                onChange={e => { setEmpId(e.target.value); setError('') }}
                placeholder="e.g. ODMOH-2024-001"
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '1.5px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '0.9375rem',
                  color: '#111827',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '0.875rem 1rem',
                background: 'linear-gradient(135deg, #0F6E56 0%, #085041 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: 700,
                cursor: 'pointer',
                letterSpacing: '0.01em',
              }}
            >
              Login as DMO
              <span
                style={{
                  fontFamily: "'Noto Sans Oriya', sans-serif",
                  fontWeight: 400,
                  marginLeft: '0.5rem',
                  fontSize: '0.9375rem',
                }}
              >
                / ପ୍ରବେଶ କରନ୍ତୁ
              </span>
            </button>
          </form>

          <p
            style={{
              textAlign: 'center',
              color: '#9ca3af',
              fontSize: '0.8125rem',
              marginTop: '1.5rem',
            }}
          >
            Government of Odisha · Health &amp; Family Welfare Department
          </p>
        </div>
      </div>
    </div>
  )
}

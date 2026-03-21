import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const TEAL = '#0F6E56'

const ITEMS = [
  { path: '/home',    label: 'Home',    odia: 'ଘର',      icon: '🏠' },
  { path: '/patient', label: 'Patient', odia: 'ରୋଗୀ',    icon: '➕' },
  { path: '/isl',    label: 'ISL',     odia: 'ସଙ୍କେତ',  icon: '🤟' },
  { path: '/chat',   label: 'Chat',    odia: 'ଚ୍ୟାଟ',   icon: '💬' },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      height: 60, background: '#fff',
      borderTop: '1px solid #e5e7eb',
      display: 'flex', zIndex: 200,
      boxShadow: '0 -2px 10px rgba(0,0,0,0.08)',
    }}>
      {ITEMS.map(item => {
        const active = pathname === item.path
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              gap: 2, border: 'none', background: 'transparent',
              cursor: 'pointer', minHeight: 60,
              borderTop: active ? `3px solid ${TEAL}` : '3px solid transparent',
              transition: 'border-color 0.15s',
            }}
          >
            <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>{item.icon}</span>
            <span style={{ fontSize: '0.6875rem', fontWeight: active ? 700 : 500, color: active ? TEAL : '#6b7280', fontFamily: "'Noto Sans Oriya', sans-serif" }}>
              {item.odia}
            </span>
          </button>
        )
      })}
    </nav>
  )
}

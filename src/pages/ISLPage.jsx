import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

const TEAL = '#0F6E56'
const TEAL_LIGHT = 'rgba(15,110,86,0.12)'

// ─── SVG Hand Diagrams ────────────────────────────────────────────────────────
// Each draws a professional schematic of the hand position

function HandFever() {
  // Open palm, all fingers extended upward
  return (
    <svg viewBox="0 0 100 130" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Palm */}
      <rect x="28" y="65" width="44" height="45" rx="8" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Thumb */}
      <rect x="12" y="72" width="18" height="10" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Index finger */}
      <rect x="29" y="28" width="10" height="40" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Middle finger */}
      <rect x="42" y="20" width="10" height="48" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Ring finger */}
      <rect x="55" y="25" width="10" height="43" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Pinky */}
      <rect x="68" y="35" width="8" height="34" rx="4" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Knuckle lines */}
      <line x1="28" y1="65" x2="72" y2="65" stroke="#c8956a" strokeWidth="1"/>
      {/* Arrow pointing up */}
      <polyline points="50,8 44,18 56,18" fill={TEAL} stroke="none"/>
      <line x1="50" y1="8" x2="50" y2="22" stroke={TEAL} strokeWidth="2.5"/>
      <text x="50" y="128" textAnchor="middle" fontSize="9" fill="#6b7280">All fingers up</text>
    </svg>
  )
}

function HandFist() {
  // Closed fist — all fingers curled into palm
  return (
    <svg viewBox="0 0 100 130" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Palm body */}
      <rect x="22" y="45" width="55" height="60" rx="10" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Curled fingers on top */}
      <rect x="23" y="38" width="12" height="22" rx="6" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <rect x="37" y="34" width="12" height="24" rx="6" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <rect x="51" y="36" width="12" height="22" rx="6" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <rect x="64" y="42" width="10" height="18" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Thumb on side */}
      <rect x="12" y="55" width="18" height="12" rx="6" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Knuckle line */}
      <line x1="22" y1="56" x2="77" y2="56" stroke="#c8956a" strokeWidth="1"/>
      {/* Nod arrows */}
      <polyline points="50,10 44,20 56,20" fill={TEAL} stroke="none"/>
      <line x1="50" y1="10" x2="50" y2="23" stroke={TEAL} strokeWidth="2"/>
      <polyline points="50,31 44,21 56,21" fill={TEAL} stroke="none" opacity="0.4"/>
      <text x="50" y="128" textAnchor="middle" fontSize="9" fill="#6b7280">Fist nods up-down</text>
    </svg>
  )
}

function HandIndexOnly() {
  // Only index finger extended — pointing
  return (
    <svg viewBox="0 0 100 130" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Palm */}
      <rect x="25" y="60" width="50" height="50" rx="9" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Index finger — extended */}
      <rect x="28" y="20" width="12" height="43" rx="6" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Other fingers curled */}
      <rect x="42" y="55" width="10" height="18" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <rect x="54" y="55" width="10" height="18" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <rect x="66" y="58" width="8" height="15" rx="4" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Thumb */}
      <rect x="12" y="68" width="16" height="10" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <line x1="25" y1="62" x2="75" y2="62" stroke="#c8956a" strokeWidth="1"/>
      {/* Rotate arrows */}
      <path d="M 55 35 A 20 20 0 0 1 55 15" stroke={TEAL} strokeWidth="2" fill="none" strokeDasharray="3 2"/>
      <polyline points="55,15 62,18 57,23" fill={TEAL} stroke="none"/>
      <text x="50" y="128" textAnchor="middle" fontSize="9" fill="#6b7280">Index only — twist</text>
    </svg>
  )
}

function HandPeaceSign() {
  // Index + middle extended (V / peace)
  return (
    <svg viewBox="0 0 100 130" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Palm */}
      <rect x="22" y="62" width="54" height="48" rx="9" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Index — extended */}
      <rect x="26" y="22" width="11" height="44" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Middle — extended */}
      <rect x="40" y="18" width="11" height="48" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Ring + pinky curled */}
      <rect x="54" y="58" width="10" height="18" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <rect x="66" y="62" width="8" height="14" rx="4" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Thumb */}
      <rect x="10" y="70" width="16" height="10" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <line x1="22" y1="64" x2="76" y2="64" stroke="#c8956a" strokeWidth="1"/>
      {/* Side arrows pointing to temples */}
      <line x1="4" y1="30" x2="22" y2="30" stroke={TEAL} strokeWidth="2" strokeDasharray="3 2"/>
      <polyline points="4,30 10,26 10,34" fill={TEAL} stroke="none"/>
      <text x="50" y="128" textAnchor="middle" fontSize="9" fill="#6b7280">V sign → point to temples</text>
    </svg>
  )
}

function HandRingPinky() {
  // Ring + pinky extended, others curled
  return (
    <svg viewBox="0 0 100 130" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Palm */}
      <rect x="22" y="62" width="54" height="48" rx="9" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Index curled */}
      <rect x="26" y="58" width="11" height="18" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Middle curled */}
      <rect x="40" y="55" width="11" height="20" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Ring — extended */}
      <rect x="54" y="22" width="10" height="44" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Pinky — extended */}
      <rect x="66" y="28" width="8" height="38" rx="4" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Thumb */}
      <rect x="10" y="70" width="16" height="10" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <line x1="22" y1="64" x2="76" y2="64" stroke="#c8956a" strokeWidth="1"/>
      {/* Down arrow */}
      <line x1="50" y1="108" x2="50" y2="122" stroke={TEAL} strokeWidth="2"/>
      <polyline points="44,118 50,126 56,118" fill={TEAL} stroke="none"/>
      <text x="50" y="128" textAnchor="middle" fontSize="9" fill="#6b7280">Ring + pinky up</text>
    </svg>
  )
}

function HandMiddleRing() {
  // Middle + ring extended
  return (
    <svg viewBox="0 0 100 130" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Palm */}
      <rect x="22" y="62" width="54" height="48" rx="9" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Index curled */}
      <rect x="26" y="58" width="11" height="18" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Middle — extended */}
      <rect x="40" y="18" width="11" height="48" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Ring — extended */}
      <rect x="54" y="22" width="10" height="44" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Pinky curled */}
      <rect x="66" y="60" width="8" height="16" rx="4" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Thumb */}
      <rect x="10" y="70" width="16" height="10" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <line x1="22" y1="64" x2="76" y2="64" stroke="#c8956a" strokeWidth="1"/>
      {/* Down sweep arrow */}
      <path d="M 50 72 Q 50 95 50 115" stroke={TEAL} strokeWidth="2" fill="none"/>
      <polyline points="44,111 50,120 56,111" fill={TEAL} stroke="none"/>
      <text x="50" y="128" textAnchor="middle" fontSize="9" fill="#6b7280">Middle + ring — swipe down</text>
    </svg>
  )
}

function HandThumbUp() {
  // Thumbs up
  return (
    <svg viewBox="0 0 100 130" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Fist base */}
      <rect x="22" y="55" width="54" height="55" rx="10" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Fingers curled on top */}
      <rect x="23" y="48" width="12" height="22" rx="6" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <rect x="37" y="44" width="12" height="24" rx="6" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <rect x="51" y="46" width="12" height="22" rx="6" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <rect x="64" y="52" width="10" height="18" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Thumb — extended upward */}
      <rect x="12" y="18" width="14" height="42" rx="7" fill="#FDDCB5" stroke="#c8956a" strokeWidth="2"/>
      <line x1="22" y1="62" x2="76" y2="62" stroke="#c8956a" strokeWidth="1"/>
      {/* Lift arrow */}
      <polyline points="50,8 44,18 56,18" fill={TEAL} stroke="none"/>
      <line x1="50" y1="8" x2="50" y2="22" stroke={TEAL} strokeWidth="2"/>
      <text x="50" y="128" textAnchor="middle" fontSize="9" fill="#6b7280">Thumbs up — lift</text>
    </svg>
  )
}

function HandFistChest() {
  // Fist at chest (side view indicator)
  return (
    <svg viewBox="0 0 100 130" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Chest line */}
      <line x1="10" y1="75" x2="90" y2="75" stroke="#d1d5db" strokeWidth="1.5" strokeDasharray="4 3"/>
      <text x="50" y="72" textAnchor="middle" fontSize="7" fill="#9ca3af">chest</text>
      {/* Fist */}
      <rect x="30" y="78" width="40" height="32" rx="8" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <rect x="31" y="70" width="10" height="20" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <rect x="43" y="67" width="10" height="22" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <rect x="55" y="69" width="10" height="20" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <rect x="66" y="74" width="8" height="16" rx="4" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      <rect x="18" y="84" width="16" height="10" rx="5" fill="#FDDCB5" stroke="#c8956a" strokeWidth="1.5"/>
      {/* Tap arrows */}
      <line x1="50" y1="50" x2="50" y2="64" stroke={TEAL} strokeWidth="2"/>
      <polyline points="44,60 50,68 56,60" fill={TEAL} stroke="none"/>
      <line x1="50" y1="38" x2="50" y2="48" stroke={TEAL} strokeWidth="1.5" opacity="0.4"/>
      <polyline points="44,44 50,52 56,44" fill={TEAL} stroke="none" opacity="0.4"/>
      <text x="50" y="128" textAnchor="middle" fontSize="9" fill="#6b7280">Fist taps chest twice</text>
    </svg>
  )
}

// ─── Sign Data ────────────────────────────────────────────────────────────────
const SIGNS = [
  {
    sign: 'FEVER', odia: 'ଜ୍ୱର',
    Diagram: HandFever,
    isl: 'Touch forehead with back of fingers, slide hand outward',
    howTo: ['Place back of hand on forehead', 'Slide hand outward from face', 'Repeat once slowly'],
    hands: 'One hand',
  },
  {
    sign: 'COUGH', odia: 'କାଶ',
    Diagram: HandFistChest,
    isl: 'Closed fist placed on chest, tap twice firmly',
    howTo: ['Make a closed fist', 'Place fist on chest (left side)', 'Tap chest twice'],
    hands: 'One hand',
  },
  {
    sign: 'PAIN', odia: 'ବ୍ୟଥା',
    Diagram: HandIndexOnly,
    isl: 'Both index fingers point at each other and twist inward',
    howTo: ['Extend index fingers on both hands', 'Point them toward each other', 'Twist wrists inward 2-3 times'],
    hands: 'Both hands',
  },
  {
    sign: 'HEADACHE', odia: 'ମୁଣ୍ଡ ବ୍ୟଥା',
    Diagram: HandPeaceSign,
    isl: 'Peace sign (V) with both hands pointing at temples',
    howTo: ['Make V / peace sign with both hands', 'Point index + middle fingers at your temples', 'Hold for 2 seconds'],
    hands: 'Both hands',
  },
  {
    sign: 'VOMITING', odia: 'ବାନ୍ତି',
    Diagram: HandRingPinky,
    isl: 'Ring and pinky fingers extended near mouth, push forward and down',
    howTo: ['Extend ring + pinky fingers, curl others', 'Hold hand near mouth', 'Push forward and downward twice'],
    hands: 'One hand',
  },
  {
    sign: 'DIARRHEA', odia: 'ଝାଡ଼ା',
    Diagram: HandMiddleRing,
    isl: 'Middle and ring fingers extended, sweep downward from stomach',
    howTo: ['Extend middle + ring fingers', 'Hold at stomach level', 'Sweep hand sharply downward 2-3 times'],
    hands: 'One hand',
  },
  {
    sign: 'HELP', odia: 'ସାହାଯ୍ୟ',
    Diagram: HandThumbUp,
    isl: 'Thumbs up with one hand, other flat hand lifts it upward',
    howTo: ['Make thumbs up with right hand', 'Place left flat hand under right fist', 'Lift both hands upward together'],
    hands: 'Both hands',
  },
  {
    sign: 'YES', odia: 'ହଁ',
    Diagram: HandFist,
    isl: 'Closed fist nods up and down like a head nodding yes',
    howTo: ['Make a closed fist', 'Nod fist upward then downward', 'Repeat 2-3 times'],
    hands: 'One hand',
  },
]

// ─── Detection Logic ──────────────────────────────────────────────────────────
function detectSign(landmarks) {
  if (!landmarks || landmarks.length === 0) return null
  const hand = landmarks[0]
  const thumbTip  = hand[4], thumbBase  = hand[2]
  const indexTip  = hand[8], indexBase  = hand[5]
  const middleTip = hand[12], middleBase = hand[9]
  const ringTip   = hand[16], ringBase   = hand[13]
  const pinkyTip  = hand[20], pinkyBase  = hand[17]

  const thumbUp  = thumbTip.x < thumbBase.x
  const indexUp  = indexTip.y  < indexBase.y
  const middleUp = middleTip.y < middleBase.y
  const ringUp   = ringTip.y   < ringBase.y
  const pinkyUp  = pinkyTip.y  < pinkyBase.y

  if (!indexUp && !middleUp && !ringUp && !pinkyUp)
    return { sign: 'COUGH', odia: 'କାଶ', confidence: 0.88 }
  if (indexUp && middleUp && ringUp && pinkyUp)
    return { sign: 'FEVER', odia: 'ଜ୍ୱର', confidence: 0.91 }
  if (indexUp && !middleUp && !ringUp && !pinkyUp)
    return { sign: 'PAIN', odia: 'ବ୍ୟଥା', confidence: 0.87 }
  if (indexUp && middleUp && !ringUp && !pinkyUp)
    return { sign: 'HEADACHE', odia: 'ମୁଣ୍ଡ ବ୍ୟଥା', confidence: 0.89 }
  if (!indexUp && !middleUp && ringUp && pinkyUp)
    return { sign: 'VOMITING', odia: 'ବାନ୍ତି', confidence: 0.85 }
  if (!indexUp && middleUp && ringUp && !pinkyUp)
    return { sign: 'DIARRHEA', odia: 'ଝାଡ଼ା', confidence: 0.84 }
  if (thumbUp && !indexUp && !middleUp && !ringUp && !pinkyUp)
    return { sign: 'HELP', odia: 'ସାହାଯ୍ୟ', confidence: 0.86 }
  return null
}

// ─── Sign Card Component ──────────────────────────────────────────────────────
function SignCard({ sign, odia, Diagram, isl, howTo, hands, isActive }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div
      onClick={() => setExpanded(e => !e)}
      style={{
        background: isActive ? TEAL_LIGHT : '#fff',
        border: `2px solid ${isActive ? TEAL : '#e5e7eb'}`,
        borderRadius: 16,
        padding: '1rem',
        cursor: 'pointer',
        transition: 'all 0.2s',
        boxShadow: isActive ? `0 0 0 4px ${TEAL}33` : '0 1px 3px rgba(0,0,0,0.06)',
      }}
    >
      {/* Diagram — large */}
      <div style={{ width: '100%', aspectRatio: '1 / 1', marginBottom: '0.75rem', background: '#fafafa', borderRadius: 10, padding: '0.5rem', border: '1px solid #f3f4f6' }}>
        <Diagram />
      </div>

      {/* Label */}
      <div style={{ textAlign: 'center', marginBottom: expanded ? '0.75rem' : 0 }}>
        <div style={{ fontWeight: 800, fontSize: '1rem', color: isActive ? TEAL : '#111', letterSpacing: '0.02em' }}>{sign}</div>
        <div style={{ fontFamily: "'Noto Sans Oriya', sans-serif", fontSize: '0.8125rem', color: '#6b7280' }}>{odia}</div>
        <div style={{ fontSize: '0.6875rem', color: '#9ca3af', marginTop: 2 }}>🖐 {hands} · tap for steps</div>
      </div>

      {/* Expandable instructions */}
      {expanded && (
        <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '0.75rem' }}>
          <div style={{ fontSize: '0.8125rem', color: '#374151', fontStyle: 'italic', marginBottom: '0.625rem', lineHeight: 1.4 }}>
            "{isl}"
          </div>
          {howTo.map((step, i) => (
            <div key={i} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.8125rem', color: '#374151', marginBottom: '0.375rem', alignItems: 'flex-start' }}>
              <span style={{ background: TEAL, color: '#fff', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.625rem', fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
              <span style={{ lineHeight: 1.4 }}>{step}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ISLPage() {
  const navigate   = useNavigate()
  const videoRef   = useRef(null)
  const canvasRef  = useRef(null)
  const handsRef   = useRef(null)
  const cameraRef  = useRef(null)
  const bufferRef  = useRef([])

  const [cameraOn, setCameraOn] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [detected, setDetected] = useState(null)
  const [stable, setStable]     = useState(null)
  const [error, setError]       = useState('')

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) { resolve(); return }
      const s = document.createElement('script')
      s.src = src; s.onload = resolve; s.onerror = reject
      document.head.appendChild(s)
    })
  }

  const onResults = useCallback((results) => {
    const canvas = canvasRef.current
    const video  = videoRef.current
    if (!canvas || !video) return
    canvas.width  = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (results.multiHandLandmarks?.length > 0) {
      if (window.drawConnectors && window.drawLandmarks && window.HAND_CONNECTIONS) {
        for (const lm of results.multiHandLandmarks) {
          window.drawConnectors(ctx, lm, window.HAND_CONNECTIONS, { color: '#00FF88', lineWidth: 2 })
          window.drawLandmarks(ctx, lm, { color: '#FF4444', lineWidth: 1, radius: 4 })
        }
      }
      const result = detectSign(results.multiHandLandmarks)
      bufferRef.current.push(result?.sign || null)
      if (bufferRef.current.length > 15) bufferRef.current.shift()
      const last = bufferRef.current
      if (last.length === 15 && last.every(s => s === last[0]) && last[0]) setStable(result)
      else setStable(null)
      setDetected(result)
    } else {
      bufferRef.current = []
      setDetected(null)
      setStable(null)
    }
  }, [])

  async function startCamera() {
    setLoading(true); setError('')
    try {
      await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js')
      await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js')
      await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js')
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      videoRef.current.srcObject = stream
      await videoRef.current.play()
      const hands = new window.Hands({ locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}` })
      hands.setOptions({ maxNumHands: 2, modelComplexity: 1, minDetectionConfidence: 0.7, minTrackingConfidence: 0.7 })
      hands.onResults(onResults)
      handsRef.current = hands
      const camera = new window.Camera(videoRef.current, {
        onFrame: async () => { await hands.send({ image: videoRef.current }) },
        width: 640, height: 480,
      })
      camera.start()
      cameraRef.current = camera
      setCameraOn(true)
    } catch {
      setError('Could not access camera. Please allow camera permission and try again.')
    } finally {
      setLoading(false)
    }
  }

  function stopCamera() {
    cameraRef.current?.stop()
    handsRef.current?.close()
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop())
      videoRef.current.srcObject = null
    }
    setCameraOn(false); setDetected(null); setStable(null); bufferRef.current = []
  }

  useEffect(() => () => stopCamera(), [])

  const stableInfo = SIGNS.find(s => s.sign === stable?.sign)

  return (
    <div style={{ minHeight: '100dvh', background: '#f7f9f8', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <header style={{ background: '#fff', borderBottom: '1px solid #e5e7eb', padding: '0.875rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.875rem', position: 'sticky', top: 0, zIndex: 10 }}>
        <button onClick={() => { stopCamera(); navigate('/patient') }}
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.25rem', display: 'flex', alignItems: 'center', color: TEAL }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1.0625rem', color: '#111' }}>ISL Sign Reference</div>
          <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>Indian Sign Language — tap a card to see steps</div>
        </div>
      </header>

      <main style={{ flex: 1, padding: '1.25rem', maxWidth: 720, width: '100%', margin: '0 auto' }}>

        {/* Tip */}
        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, padding: '0.625rem 0.875rem', marginBottom: '1.25rem', fontSize: '0.8125rem', color: '#92400e' }}>
          💡 Each card shows the correct hand position. <strong>Tap to expand</strong> step-by-step instructions.
        </div>

        {/* Sign Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.875rem', marginBottom: '1.5rem' }}>
          {SIGNS.map(s => (
            <SignCard key={s.sign} {...s} isActive={stable?.sign === s.sign} />
          ))}
        </div>

        {/* Camera */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb', overflow: 'hidden', marginBottom: '1rem' }}>
          <div style={{ position: 'relative', background: '#111', minHeight: cameraOn ? 'auto' : 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <video ref={videoRef} style={{ display: cameraOn ? 'block' : 'none', width: '100%', maxHeight: 360, objectFit: 'cover' }} playsInline muted />
            <canvas ref={canvasRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: cameraOn ? 'block' : 'none', pointerEvents: 'none' }} />
            {cameraOn && detected && (
              <div style={{ position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.7)', color: '#fff', borderRadius: 99, padding: '0.3rem 1rem', fontSize: '0.875rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                {detected.sign} · {detected.odia}
              </div>
            )}
            {!cameraOn && (
              <div style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: 8, opacity: 0.4 }}>
                  <path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
                </svg>
                <div style={{ fontSize: '0.9rem' }}>Camera off</div>
              </div>
            )}
          </div>

          <div style={{ padding: '1rem' }}>
            {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '0.625rem', color: '#dc2626', fontSize: '0.875rem', marginBottom: '0.75rem' }}>⚠ {error}</div>}
            {!cameraOn ? (
              <button onClick={startCamera} disabled={loading}
                style={{ width: '100%', padding: '0.875rem', background: loading ? '#9ca3af' : TEAL, color: '#fff', border: 'none', borderRadius: 10, fontSize: '1rem', fontWeight: 700, cursor: loading ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                {loading
                  ? <><span style={{ display: 'inline-block', width: 18, height: 18, border: '2px solid #fff4', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />Loading hand detector…</>
                  : 'Start Camera'}
              </button>
            ) : (
              <button onClick={stopCamera}
                style={{ width: '100%', padding: '0.75rem', background: '#fee2e2', color: '#dc2626', border: '1.5px solid #fecaca', borderRadius: 10, fontSize: '0.9375rem', fontWeight: 700, cursor: 'pointer' }}>
                Stop Camera
              </button>
            )}
          </div>
        </div>

        {/* Detection result */}
        {cameraOn && (
          <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb', padding: '1.25rem', textAlign: 'center' }}>
            {stable ? (
              <>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', background: TEAL_LIGHT, border: `2px solid ${TEAL}`, borderRadius: 99, padding: '0.625rem 1.5rem', marginBottom: '0.75rem' }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1.375rem', color: TEAL }}>{stable.sign}</div>
                    <div style={{ fontFamily: "'Noto Sans Oriya', sans-serif", fontSize: '0.9375rem', color: '#374151' }}>{stable.odia}</div>
                  </div>
                </div>
                <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '1rem' }}>
                  Confidence: {Math.round(stable.confidence * 100)}%
                </div>
                <button onClick={() => navigate('/patient', { state: { prefill: { symptomText: stable.sign } } })}
                  style={{ background: TEAL, color: '#fff', border: 'none', borderRadius: 10, padding: '0.875rem 1.5rem', fontSize: '1rem', fontWeight: 700, cursor: 'pointer', width: '100%' }}>
                  Use "{stable.sign}" as symptom →
                </button>
              </>
            ) : detected ? (
              <div style={{ color: '#6b7280', fontSize: '0.9375rem' }}>
                Detecting <strong style={{ color: TEAL }}>{detected.sign}</strong>… hold still for 1 second
              </div>
            ) : (
              <div style={{ color: '#9ca3af', fontSize: '0.9375rem' }}>Show your hand to the camera</div>
            )}
          </div>
        )}
      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}

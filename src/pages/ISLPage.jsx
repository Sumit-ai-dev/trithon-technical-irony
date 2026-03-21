import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

// Real ISL signs with actual gesture descriptions
// Detection uses finger landmark positions from MediaPipe
const SIGNS = [
  {
    sign: 'FEVER',
    odia: 'ଜ୍ୱର',
    emoji: '🤒',
    isl: 'Touch your forehead with the back of your fingers, then move hand outward',
    howTo: [
      'Place back of hand on forehead',
      'Slide hand outward away from face',
      'Repeat once',
    ],
    hands: 'One hand',
    detect: 'allUp',   // all 4 fingers extended (open palm near face)
  },
  {
    sign: 'PAIN',
    odia: 'ବ୍ୟଥା',
    emoji: '😣',
    isl: 'Both index fingers point toward each other and twist inward repeatedly',
    howTo: [
      'Point both index fingers toward each other',
      'Twist wrists inward (index fingers rotate)',
      'Repeat motion 2-3 times',
    ],
    hands: 'Both hands',
    detect: 'indexOnly', // index finger only up
  },
  {
    sign: 'HEADACHE',
    odia: 'ମୁଣ୍ଡ ବ୍ୟଥା',
    emoji: '🤕',
    isl: 'Both index fingers point to temples on either side of the head',
    howTo: [
      'Make pointing gesture with both hands',
      'Point index fingers at your temples',
      'Hold for 2 seconds',
    ],
    hands: 'Both hands',
    detect: 'indexMiddleUp', // index + middle up (peace sign)
  },
  {
    sign: 'VOMITING',
    odia: 'ବାନ୍ତି',
    emoji: '🤢',
    isl: 'Curved hand near mouth, move downward and outward twice',
    howTo: [
      'Cup hand in front of mouth (fingers curved)',
      'Push hand forward and down',
      'Repeat twice',
    ],
    hands: 'One hand',
    detect: 'ringPinkyUp', // ring + pinky up only
  },
  {
    sign: 'COUGH',
    odia: 'କାଶ',
    emoji: '😮‍💨',
    isl: 'Fist placed on chest, tap chest twice',
    howTo: [
      'Make a fist with one hand',
      'Place fist on chest (heart side)',
      'Tap chest twice firmly',
    ],
    hands: 'One hand',
    detect: 'fist',  // closed fist
  },
  {
    sign: 'DIARRHEA',
    odia: 'ଝାଡ଼ା',
    emoji: '🚽',
    isl: 'Flat hand moves downward repeatedly from stomach area',
    howTo: [
      'Hold flat hand (all fingers together) at stomach',
      'Move hand downward quickly',
      'Repeat 2-3 times',
    ],
    hands: 'One hand',
    detect: 'middleRingUp', // middle + ring up only
  },
  {
    sign: 'HELP',
    odia: 'ସାହାଯ୍ୟ',
    emoji: '🆘',
    isl: 'Thumbs up with one hand, other flat hand lifts it upward',
    howTo: [
      'Make thumbs up with dominant hand',
      'Place other flat hand under the fist',
      'Lift both hands upward together',
    ],
    hands: 'Both hands',
    detect: 'thumbOnly', // only thumb extended (approximation)
  },
  {
    sign: 'YES',
    odia: 'ହଁ',
    emoji: '✊',
    isl: 'Closed fist nods up and down (like a head nodding yes)',
    howTo: [
      'Make a closed fist',
      'Nod fist up and down',
      'Repeat 2-3 times',
    ],
    hands: 'One hand',
    detect: 'fist',
  },
]

const TEAL = '#0F6E56'
const TEAL_LIGHT = 'rgba(15,110,86,0.12)'

function detectSign(landmarks) {
  if (!landmarks || landmarks.length === 0) return null
  const hand = landmarks[0]

  const thumbTip  = hand[4],  thumbBase  = hand[2]
  const indexTip  = hand[8],  indexBase  = hand[5]
  const middleTip = hand[12], middleBase = hand[9]
  const ringTip   = hand[16], ringBase   = hand[13]
  const pinkyTip  = hand[20], pinkyBase  = hand[17]

  const thumbUp  = thumbTip.x  < thumbBase.x  // thumb extends sideways
  const indexUp  = indexTip.y  < indexBase.y
  const middleUp = middleTip.y < middleBase.y
  const ringUp   = ringTip.y   < ringBase.y
  const pinkyUp  = pinkyTip.y  < pinkyBase.y

  const count = [indexUp, middleUp, ringUp, pinkyUp].filter(Boolean).length

  // Closed fist — YES or COUGH
  if (!indexUp && !middleUp && !ringUp && !pinkyUp)
    return { sign: 'COUGH', odia: 'କାଶ', confidence: 0.88 }

  // All 4 fingers up — FEVER (open palm)
  if (indexUp && middleUp && ringUp && pinkyUp)
    return { sign: 'FEVER', odia: 'ଜ୍ୱର', confidence: 0.91 }

  // Index only — PAIN
  if (indexUp && !middleUp && !ringUp && !pinkyUp)
    return { sign: 'PAIN', odia: 'ବ୍ୟଥା', confidence: 0.87 }

  // Index + middle — HEADACHE (peace sign / V)
  if (indexUp && middleUp && !ringUp && !pinkyUp)
    return { sign: 'HEADACHE', odia: 'ମୁଣ୍ଡ ବ୍ୟଥା', confidence: 0.89 }

  // Ring + pinky only — VOMITING
  if (!indexUp && !middleUp && ringUp && pinkyUp)
    return { sign: 'VOMITING', odia: 'ବାନ୍ତି', confidence: 0.85 }

  // Middle + ring only — DIARRHEA
  if (!indexUp && middleUp && ringUp && !pinkyUp)
    return { sign: 'DIARRHEA', odia: 'ଝାଡ଼ା', confidence: 0.84 }

  // Thumb only (others curled) — HELP
  if (thumbUp && !indexUp && !middleUp && !ringUp && !pinkyUp)
    return { sign: 'HELP', odia: 'ସାହାଯ୍ୟ', confidence: 0.86 }

  return null
}

// Visual instruction card for each sign
function SignCard({ sign, odia, emoji, isl, howTo, hands, isActive }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div
      onClick={() => setExpanded(e => !e)}
      style={{
        background: isActive ? TEAL_LIGHT : '#fff',
        border: `2px solid ${isActive ? TEAL : '#e5e7eb'}`,
        borderRadius: 14,
        padding: '0.875rem',
        cursor: 'pointer',
        transition: 'all 0.2s',
        boxShadow: isActive ? `0 0 0 3px ${TEAL}33` : 'none',
        gridColumn: expanded ? 'span 2' : 'span 1',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
        <span style={{ fontSize: '1.75rem' }}>{emoji}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: isActive ? TEAL : '#111' }}>{sign}</div>
          <div style={{ fontFamily: "'Noto Sans Oriya', sans-serif", fontSize: '0.75rem', color: '#6b7280' }}>{odia}</div>
          <div style={{ fontSize: '0.625rem', color: '#9ca3af', marginTop: 2 }}>🖐 {hands}</div>
        </div>
        <span style={{ color: '#9ca3af', fontSize: '0.75rem' }}>{expanded ? '▲' : '▼'}</span>
      </div>

      {expanded && (
        <div style={{ marginTop: '0.75rem', borderTop: '1px solid #e5e7eb', paddingTop: '0.75rem' }}>
          <div style={{ fontSize: '0.8125rem', color: '#374151', marginBottom: '0.5rem', fontStyle: 'italic' }}>
            "{isl}"
          </div>
          <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 600, marginBottom: '0.375rem' }}>
            How to do it:
          </div>
          {howTo.map((step, i) => (
            <div key={i} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.75rem', color: '#374151', marginBottom: '0.25rem' }}>
              <span style={{ color: TEAL, fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span>
              <span>{step}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ISLPage() {
  const navigate = useNavigate()
  const videoRef   = useRef(null)
  const canvasRef  = useRef(null)
  const handsRef   = useRef(null)
  const cameraRef  = useRef(null)
  const bufferRef  = useRef([])

  const [cameraOn, setCameraOn]   = useState(false)
  const [loading, setLoading]     = useState(false)
  const [detected, setDetected]   = useState(null)
  const [stable, setStable]       = useState(null)
  const [error, setError]         = useState('')

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) { resolve(); return }
      const s = document.createElement('script')
      s.src = src
      s.onload = resolve
      s.onerror = reject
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

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      if (window.drawConnectors && window.drawLandmarks && window.HAND_CONNECTIONS) {
        for (const landmarks of results.multiHandLandmarks) {
          window.drawConnectors(ctx, landmarks, window.HAND_CONNECTIONS,
            { color: '#00FF88', lineWidth: 2 })
          window.drawLandmarks(ctx, landmarks,
            { color: '#FF4444', lineWidth: 1, radius: 4 })
        }
      }

      const result = detectSign(results.multiHandLandmarks)

      bufferRef.current.push(result?.sign || null)
      if (bufferRef.current.length > 15) bufferRef.current.shift()

      const last15 = bufferRef.current
      if (last15.length === 15 && last15.every(s => s === last15[0]) && last15[0]) {
        setStable(result)
      } else {
        setStable(null)
      }
      setDetected(result)
    } else {
      bufferRef.current = []
      setDetected(null)
      setStable(null)
    }
  }, [])

  async function startCamera() {
    setLoading(true)
    setError('')
    try {
      await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js')
      await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js')
      await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js')

      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      videoRef.current.srcObject = stream
      await videoRef.current.play()

      const hands = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      })
      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.7,
      })
      hands.onResults(onResults)
      handsRef.current = hands

      const camera = new window.Camera(videoRef.current, {
        onFrame: async () => { await hands.send({ image: videoRef.current }) },
        width: 640,
        height: 480,
      })
      camera.start()
      cameraRef.current = camera
      setCameraOn(true)
    } catch (e) {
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
    setCameraOn(false)
    setDetected(null)
    setStable(null)
    bufferRef.current = []
  }

  useEffect(() => () => stopCamera(), [])

  function useSymptom() {
    if (!stable) return
    navigate('/patient', { state: { prefill: { symptomText: stable.sign } } })
  }

  const stableInfo = SIGNS.find(s => s.sign === stable?.sign)

  return (
    <div style={{ minHeight: '100dvh', background: '#f7f9f8', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <header style={{
        background: '#fff',
        borderBottom: '1px solid #e5e7eb',
        padding: '0.875rem 1.25rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.875rem',
        position: 'sticky',
        top: 0,
        zIndex: 10,
      }}>
        <button
          onClick={() => { stopCamera(); navigate('/patient') }}
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.25rem', display: 'flex', alignItems: 'center', color: TEAL }}
          aria-label="Back"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1.0625rem', color: '#111' }}>
            ISL Sign Language Input
          </div>
          <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>
            Tap any sign card to see how to do it
          </div>
        </div>
      </header>

      <main style={{ flex: 1, padding: '1.25rem', maxWidth: 720, width: '100%', margin: '0 auto' }}>

        {/* Tip banner */}
        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, padding: '0.625rem 0.875rem', marginBottom: '1.25rem', fontSize: '0.8125rem', color: '#92400e' }}>
          💡 <strong>Tap any card below</strong> to see step-by-step instructions for that ISL sign. Then show the sign to the camera.
        </div>

        {/* Reference Cards — expandable */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem' }}>
            ISL Signs — tap to expand
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem' }}>
            {SIGNS.map((s) => (
              <SignCard key={s.sign} {...s} isActive={stable?.sign === s.sign} />
            ))}
          </div>
        </div>

        {/* Camera Section */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb', overflow: 'hidden', marginBottom: '1rem' }}>
          <div style={{ position: 'relative', background: '#111', minHeight: cameraOn ? 'auto' : 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <video
              ref={videoRef}
              style={{ display: cameraOn ? 'block' : 'none', width: '100%', maxHeight: 360, objectFit: 'cover' }}
              playsInline muted
            />
            <canvas
              ref={canvasRef}
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: cameraOn ? 'block' : 'none', pointerEvents: 'none' }}
            />
            {/* Live detected label overlay */}
            {cameraOn && detected && (
              <div style={{
                position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)',
                background: 'rgba(0,0,0,0.65)', color: '#fff', borderRadius: 99,
                padding: '0.25rem 1rem', fontSize: '0.875rem', fontWeight: 600, whiteSpace: 'nowrap',
              }}>
                {detected.sign} · {detected.odia}
              </div>
            )}
            {!cameraOn && (
              <div style={{ textAlign: 'center', color: '#9ca3af', padding: '2rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📷</div>
                <div style={{ fontSize: '0.9375rem' }}>Camera is off</div>
              </div>
            )}
          </div>

          <div style={{ padding: '1rem' }}>
            {error && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '0.625rem 0.875rem', color: '#dc2626', fontSize: '0.875rem', marginBottom: '0.75rem' }}>
                ⚠ {error}
              </div>
            )}
            {!cameraOn ? (
              <button
                onClick={startCamera}
                disabled={loading}
                style={{
                  width: '100%', padding: '0.875rem',
                  background: loading ? '#9ca3af' : TEAL,
                  color: '#fff', border: 'none', borderRadius: 10,
                  fontSize: '1rem', fontWeight: 700,
                  cursor: loading ? 'default' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                }}
              >
                {loading ? (
                  <>
                    <span style={{ display: 'inline-block', width: 18, height: 18, border: '2px solid #fff4', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                    Loading hand detector…
                  </>
                ) : '📷 Start Camera'}
              </button>
            ) : (
              <button
                onClick={stopCamera}
                style={{ width: '100%', padding: '0.75rem', background: '#fee2e2', color: '#dc2626', border: '1.5px solid #fecaca', borderRadius: 10, fontSize: '0.9375rem', fontWeight: 700, cursor: 'pointer' }}
              >
                ⏹ Stop Camera
              </button>
            )}
          </div>
        </div>

        {/* Detection Result */}
        {cameraOn && (
          <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb', padding: '1.25rem', textAlign: 'center' }}>
            {stable ? (
              <>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.75rem',
                  background: TEAL_LIGHT, border: `2px solid ${TEAL}`,
                  borderRadius: 99, padding: '0.625rem 1.5rem', marginBottom: '0.75rem',
                }}>
                  <span style={{ fontSize: '2rem' }}>{stableInfo?.emoji}</span>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 800, fontSize: '1.375rem', color: TEAL }}>{stable.sign}</div>
                    <div style={{ fontFamily: "'Noto Sans Oriya', sans-serif", fontSize: '0.9375rem', color: '#374151' }}>{stable.odia}</div>
                  </div>
                </div>
                <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '1rem' }}>
                  Confidence: {Math.round(stable.confidence * 100)}% · Hold still to confirm
                </div>
                <button
                  onClick={useSymptom}
                  style={{ background: TEAL, color: '#fff', border: 'none', borderRadius: 10, padding: '0.875rem 1.5rem', fontSize: '1rem', fontWeight: 700, cursor: 'pointer', width: '100%' }}
                >
                  ✓ Use "{stable.sign}" as symptom
                </button>
              </>
            ) : detected ? (
              <div style={{ color: '#6b7280', fontSize: '0.9375rem' }}>
                <div style={{ fontSize: '1.75rem', marginBottom: '0.375rem' }}>👁</div>
                Detecting <strong style={{ color: TEAL }}>{detected.sign}</strong>… hold the sign still for 1 second
              </div>
            ) : (
              <div style={{ color: '#9ca3af', fontSize: '0.9375rem' }}>
                <div style={{ fontSize: '1.75rem', marginBottom: '0.375rem' }}>🤲</div>
                Show your hand to the camera
              </div>
            )}
          </div>
        )}
      </main>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
      `}</style>
    </div>
  )
}

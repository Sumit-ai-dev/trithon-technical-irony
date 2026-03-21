import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

const SIGNS = [
  { sign: 'FEVER',  odia: 'ଜ୍ୱର',    emoji: '🤒', hint: 'Open palm — all 4 fingers up' },
  { sign: 'PAIN',   odia: 'ବ୍ୟଥା',   emoji: '😣', hint: 'Ring & pinky fingers up only' },
  { sign: 'HELP',   odia: 'ସାହାଯ୍ୟ', emoji: '🙋', hint: 'Index finger pointing up only' },
  { sign: 'YES',    odia: 'ହଁ',       emoji: '✊', hint: 'Closed fist — no fingers up' },
  { sign: 'NO',     odia: 'ନା',       emoji: '✌️', hint: 'Index & middle fingers up only' },
]

const TEAL = '#0F6E56'
const TEAL_LIGHT = 'rgba(15,110,86,0.12)'

function detectSign(landmarks) {
  if (!landmarks || landmarks.length === 0) return null
  const hand = landmarks[0]

  const indexTip  = hand[8],  indexBase  = hand[5]
  const middleTip = hand[12], middleBase = hand[9]
  const ringTip   = hand[16], ringBase   = hand[13]
  const pinkyTip  = hand[20], pinkyBase  = hand[17]

  const indexUp  = indexTip.y  < indexBase.y
  const middleUp = middleTip.y < middleBase.y
  const ringUp   = ringTip.y   < ringBase.y
  const pinkyUp  = pinkyTip.y  < pinkyBase.y

  if (!indexUp && !middleUp && !ringUp && !pinkyUp)
    return { sign: 'YES',   odia: 'ହଁ',       confidence: 0.92 }
  if (indexUp && middleUp && !ringUp && !pinkyUp)
    return { sign: 'NO',    odia: 'ନା',        confidence: 0.89 }
  if (indexUp && !middleUp && !ringUp && !pinkyUp)
    return { sign: 'HELP',  odia: 'ସାହାଯ୍ୟ',  confidence: 0.87 }
  if (indexUp && middleUp && ringUp && pinkyUp)
    return { sign: 'FEVER', odia: 'ଜ୍ୱର',    confidence: 0.91 }
  if (!indexUp && !middleUp && ringUp && pinkyUp)
    return { sign: 'PAIN',  odia: 'ବ୍ୟଥା',   confidence: 0.85 }
  return null
}

export default function ISLPage() {
  const navigate = useNavigate()
  const videoRef   = useRef(null)
  const canvasRef  = useRef(null)
  const handsRef   = useRef(null)
  const cameraRef  = useRef(null)
  const bufferRef  = useRef([])

  const [cameraOn, setCameraOn]       = useState(false)
  const [loading, setLoading]         = useState(false)
  const [detected, setDetected]       = useState(null)   // { sign, odia, confidence }
  const [stable, setStable]           = useState(null)   // confirmed after 15 frames
  const [error, setError]             = useState('')

  // Load MediaPipe scripts dynamically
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
      // Draw skeleton using MediaPipe drawing utils if available
      if (window.drawConnectors && window.drawLandmarks && window.HAND_CONNECTIONS) {
        for (const landmarks of results.multiHandLandmarks) {
          window.drawConnectors(ctx, landmarks, window.HAND_CONNECTIONS,
            { color: '#00FF00', lineWidth: 2 })
          window.drawLandmarks(ctx, landmarks,
            { color: '#FF0000', lineWidth: 1, radius: 4 })
        }
      }

      const result = detectSign(results.multiHandLandmarks)

      // Stability buffer — confirm after 15 consecutive same frames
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

      const Hands = window.Hands
      const hands = new Hands({
        locateFile: (file) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      })
      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.7,
      })
      hands.onResults(onResults)
      handsRef.current = hands

      const Camera = window.Camera
      const camera = new Camera(videoRef.current, {
        onFrame: async () => {
          await hands.send({ image: videoRef.current })
        },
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

  // Cleanup on unmount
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
      }}>
        <button
          onClick={() => { stopCamera(); navigate('/patient') }}
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            padding: '0.25rem',
            display: 'flex',
            alignItems: 'center',
            color: TEAL,
          }}
          aria-label="Back"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1.0625rem', color: '#111' }}>
            Sign Language Input
          </div>
          <div style={{ fontSize: '0.8125rem', color: '#6b7280', fontFamily: "'Noto Sans Oriya', sans-serif" }}>
            ସାଙ୍କେତିକ ଭାଷା — Show symptoms using hand signs
          </div>
        </div>
      </header>

      <main style={{ flex: 1, padding: '1.25rem', maxWidth: 720, width: '100%', margin: '0 auto' }}>

        {/* Reference Cards */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem' }}>
            Hand Sign Reference
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.625rem' }}>
            {SIGNS.map(({ sign, odia, emoji, hint }) => {
              const isActive = stable?.sign === sign
              return (
                <div
                  key={sign}
                  style={{
                    background: isActive ? TEAL_LIGHT : '#fff',
                    border: `2px solid ${isActive ? TEAL : '#e5e7eb'}`,
                    borderRadius: 12,
                    padding: '0.75rem 0.5rem',
                    textAlign: 'center',
                    transition: 'all 0.2s',
                    boxShadow: isActive ? `0 0 0 3px ${TEAL}33` : 'none',
                  }}
                >
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>{emoji}</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: isActive ? TEAL : '#111' }}>{sign}</div>
                  <div style={{ fontFamily: "'Noto Sans Oriya', sans-serif", fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>{odia}</div>
                  <div style={{ fontSize: '0.625rem', color: '#9ca3af', lineHeight: 1.3 }}>{hint}</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Camera Section */}
        <div style={{
          background: '#fff',
          borderRadius: 16,
          border: '1px solid #e5e7eb',
          overflow: 'hidden',
        }}>
          {/* Camera viewport */}
          <div style={{ position: 'relative', background: '#111', minHeight: cameraOn ? 'auto' : 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <video
              ref={videoRef}
              style={{ display: cameraOn ? 'block' : 'none', width: '100%', maxHeight: 360, objectFit: 'cover' }}
              playsInline
              muted
            />
            <canvas
              ref={canvasRef}
              style={{
                position: 'absolute', top: 0, left: 0,
                width: '100%', height: '100%',
                display: cameraOn ? 'block' : 'none',
                pointerEvents: 'none',
              }}
            />
            {!cameraOn && (
              <div style={{ textAlign: 'center', color: '#9ca3af', padding: '2rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📷</div>
                <div style={{ fontSize: '0.9375rem' }}>Camera is off</div>
              </div>
            )}
          </div>

          {/* Controls */}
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
                  width: '100%',
                  padding: '0.875rem',
                  background: loading ? '#9ca3af' : TEAL,
                  color: '#fff',
                  border: 'none',
                  borderRadius: 10,
                  fontSize: '1rem',
                  fontWeight: 700,
                  cursor: loading ? 'default' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                }}
              >
                {loading ? (
                  <>
                    <span style={{ display: 'inline-block', width: 18, height: 18, border: '2px solid #fff4', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                    Loading MediaPipe…
                  </>
                ) : (
                  <>📷 Start Camera</>
                )}
              </button>
            ) : (
              <button
                onClick={stopCamera}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  background: '#fee2e2',
                  color: '#dc2626',
                  border: '1.5px solid #fecaca',
                  borderRadius: 10,
                  fontSize: '0.9375rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ⏹ Stop Camera
              </button>
            )}
          </div>
        </div>

        {/* Detection Result */}
        {cameraOn && (
          <div style={{ marginTop: '1rem', background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb', padding: '1.25rem', textAlign: 'center' }}>
            {stable ? (
              <>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: TEAL_LIGHT,
                  border: `2px solid ${TEAL}`,
                  borderRadius: 99,
                  padding: '0.5rem 1.25rem',
                  marginBottom: '0.75rem',
                }}>
                  <span style={{ fontSize: '1.75rem' }}>{stableInfo?.emoji}</span>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 800, fontSize: '1.25rem', color: TEAL }}>{stable.sign}</div>
                    <div style={{ fontFamily: "'Noto Sans Oriya', sans-serif", fontSize: '0.875rem', color: '#374151' }}>{stable.odia}</div>
                  </div>
                </div>
                <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '1rem' }}>
                  Confidence: {Math.round(stable.confidence * 100)}%
                </div>
                <button
                  onClick={useSymptom}
                  style={{
                    background: TEAL,
                    color: '#fff',
                    border: 'none',
                    borderRadius: 10,
                    padding: '0.75rem 1.5rem',
                    fontSize: '0.9375rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    width: '100%',
                  }}
                >
                  Use "{stable.sign}" as symptom →
                </button>
              </>
            ) : detected ? (
              <div style={{ color: '#9ca3af', fontSize: '0.9375rem' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.375rem' }}>👁</div>
                Detecting <strong style={{ color: '#374151' }}>{detected.sign}</strong>… hold still
              </div>
            ) : (
              <div style={{ color: '#9ca3af', fontSize: '0.9375rem' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.375rem' }}>🤲</div>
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

import { useState, useRef, useEffect, useCallback } from 'react'
import { Video, Mic, Square, AlertCircle, RotateCcw } from 'lucide-react'

const RECORD_SECONDS = 8

export default function CaptureRecorder({ onRecorded, onCancel }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const recorderRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)

  const [permissionState, setPermissionState] = useState('requesting') // requesting | granted | denied
  const [recording, setRecording] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(RECORD_SECONDS)
  const [error, setError] = useState('')
  const [previewBlob, setPreviewBlob] = useState(null)

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
  }, [])

  const requestPermission = useCallback(async () => {
    setPermissionState('requesting')
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: true,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setPermissionState('granted')
    } catch (err) {
      setPermissionState('denied')
      if (err.name === 'NotFoundError') {
        setError('No camera or microphone found on this device.')
      } else if (err.name === 'NotAllowedError') {
        setError('Camera/microphone access was denied.')
      } else {
        setError('Could not access camera/microphone: ' + err.message)
      }
    }
  }, [])

  useEffect(() => {
    requestPermission()
    return () => { stopStream(); clearInterval(timerRef.current) }
  }, [requestPermission, stopStream])

  const startRecording = () => {
    if (!streamRef.current) return
    chunksRef.current = []
    setSecondsLeft(RECORD_SECONDS)

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
      ? 'video/webm;codecs=vp8,opus'
      : 'video/webm'

    const recorder = new MediaRecorder(streamRef.current, { mimeType })
    recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data) }
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mimeType })
      setPreviewBlob(blob)
      stopStream()
    }
    recorder.start()
    recorderRef.current = recorder
    setRecording(true)

    timerRef.current = setInterval(() => {
      setSecondsLeft(s => {
        if (s <= 1) {
          clearInterval(timerRef.current)
          recorder.stop()
          setRecording(false)
          return 0
        }
        return s - 1
      })
    }, 1000)
  }

  const stopRecordingEarly = () => {
    clearInterval(timerRef.current)
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop()
    }
    setRecording(false)
  }

  const retake = () => {
    setPreviewBlob(null)
    chunksRef.current = []
    requestPermission()
  }

  const confirmUse = () => {
    if (previewBlob) onRecorded(previewBlob, 'capture.webm', previewBlob.type)
  }

  if (permissionState === 'requesting') {
    return (
      <div style={panelStyle}>
        <p style={{ fontSize: 13, color: '#999' }}>Requesting camera and microphone access…</p>
      </div>
    )
  }

  if (permissionState === 'denied') {
    return (
      <div style={panelStyle}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <AlertCircle size={18} color="#e24b4a" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <p style={{ fontSize: 13, color: '#a32d2d', marginBottom: 10 }}>{error}</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={requestPermission} style={btnSecondary}>Try again</button>
              <button onClick={onCancel} style={btnSecondary}>Use manual mode instead</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={panelStyle}>
      <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', background: '#000',
        aspectRatio: '4/3', maxWidth: 420, margin: '0 auto' }}>
        {previewBlob ? (
          <video src={URL.createObjectURL(previewBlob)} controls
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <video ref={videoRef} autoPlay playsInline muted
            style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }} />
        )}

        {recording && (
          <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', alignItems: 'center', gap: 6,
            background: 'rgba(0,0,0,0.6)', padding: '5px 10px', borderRadius: 20 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#e24b4a',
              animation: 'pulse 1s infinite' }} />
            <span style={{ fontSize: 12, color: '#fff', fontWeight: 500 }}>{secondsLeft}s</span>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16 }}>
        {!previewBlob && !recording && (
          <>
            <button onClick={startRecording} style={btnPrimary}>
              <Video size={14} /> <Mic size={14} /> Record {RECORD_SECONDS}s clip
            </button>
            <button onClick={onCancel} style={btnSecondary}>Cancel</button>
          </>
        )}
        {recording && (
          <button onClick={stopRecordingEarly} style={{ ...btnPrimary, background: '#e24b4a' }}>
            <Square size={14} /> Stop now
          </button>
        )}
        {previewBlob && (
          <>
            <button onClick={confirmUse} style={btnPrimary}>Use this recording</button>
            <button onClick={retake} style={btnSecondary}>
              <RotateCcw size={14} /> Retake
            </button>
          </>
        )}
      </div>

      <p style={{ fontSize: 11, color: '#bbb', textAlign: 'center', marginTop: 10 }}>
        Recording stays on this device until you choose to analyze it.
      </p>

      <style>{`@keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }`}</style>
    </div>
  )
}

const panelStyle = { padding: 20 }

const btnPrimary = {
  display: 'inline-flex', alignItems: 'center', gap: 7,
  padding: '9px 16px', background: '#534ab7', color: '#fff',
  border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 500,
  cursor: 'pointer', fontFamily: 'inherit',
}

const btnSecondary = {
  display: 'inline-flex', alignItems: 'center', gap: 7,
  padding: '9px 16px', background: '#fff', color: '#666',
  border: '1px solid #e0e0de', borderRadius: 9, fontSize: 13, fontWeight: 500,
  cursor: 'pointer', fontFamily: 'inherit',
}

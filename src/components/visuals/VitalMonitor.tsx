import { useEffect, useRef, useState } from 'react'
import { Activity, HeartPulse, Thermometer, Wind } from 'lucide-react'

interface VitalMonitorProps {
  patientName?: string
  bedLabel?: string
  bpm?: number
  spo2?: number
  bp?: string
  temp?: number
  status?: 'Stable' | 'Observation' | 'Critical'
  compact?: boolean
}

// Realistic P-QRS-T cardiac waveform generator over phase [0, 1)
function ecgWaveform(phase: number): number {
  const g = (mu: number, sigma: number, amp: number) =>
    amp * Math.exp(-Math.pow(phase - mu, 2) / (2 * sigma * sigma))
  // P wave, Q dip, sharp R spike, S dip, T wave
  return (
    g(0.16, 0.025, 0.18) +
    g(0.28, 0.009, -0.15) +
    g(0.31, 0.011, 1.05) +
    g(0.34, 0.01, -0.28) +
    g(0.54, 0.042, 0.32)
  )
}

function plethWaveform(phase: number): number {
  const p = (phase + 0.85) % 1
  if (p < 0.25) return Math.sin((p / 0.25) * (Math.PI / 2)) * 0.9
  // Dicrotic notch
  return Math.max(0, (1 - (p - 0.25) / 0.75) * 0.9 + Math.exp(-Math.pow(p - 0.45, 2) / 0.002) * 0.16)
}

export function VitalMonitor({
  patientName = 'Bed ICU-01 · Karthik Shetty',
  bedLabel = 'TELEMETRY LEAD II',
  bpm = 74,
  spo2 = 98,
  bp = '122/78',
  temp = 36.8,
  status = 'Stable',
  compact = false,
}: VitalMonitorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [liveBpm, setLiveBpm] = useState(bpm)
  const [pulseBeat, setPulseBeat] = useState(false)

  useEffect(() => {
    setLiveBpm(bpm)
    const interval = setInterval(() => {
      setLiveBpm((prev) => {
        const delta = Math.random() > 0.5 ? 1 : -1
        return Math.min(Math.max(prev + delta, bpm - 3), bpm + 3)
      })
    }, 2400)
    return () => clearInterval(interval)
  }, [bpm])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let x = 0
    let phase = 0
    const speedPx = 2.1

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth || 420
      const h = canvas.clientHeight || (compact ? 110 : 150)
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = '#07111e'
      ctx.fillRect(0, 0, w, h)
      x = 0
    }
    resize()
    window.addEventListener('resize', resize)

    let lastTime = performance.now()
    let prevY1 = 0
    let prevY2 = 0

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      const w = canvas.clientWidth || 420
      const h = canvas.clientHeight || (compact ? 110 : 150)

      // Advance phase based on BPM
      const beatsPerSec = liveBpm / 60
      const prevPhase = phase
      phase = (phase + dt * beatsPerSec) % 1
      if (prevPhase < 0.31 && phase >= 0.31) {
        setPulseBeat(true)
        setTimeout(() => setPulseBeat(false), 160)
      }

      const nextX = (x + speedPx) % w
      // Sweep-erase bar ahead of trace
      ctx.fillStyle = '#07111e'
      ctx.fillRect(nextX, 0, 18, h)

      // Subtle medical grid
      ctx.strokeStyle = 'rgba(20, 184, 166, 0.09)'
      ctx.lineWidth = 1
      if (Math.floor(nextX) % 20 < 3) {
        ctx.beginPath()
        ctx.moveTo(nextX, 0)
        ctx.lineTo(nextX, h)
        ctx.stroke()
      }

      const yMid1 = h * 0.38
      const yMid2 = h * 0.8
      const y1 = yMid1 - ecgWaveform(phase) * (h * 0.28)
      const y2 = yMid2 - plethWaveform(phase) * (h * 0.16)

      if (nextX > x) {
        // ECG Trace (Neon Emerald)
        ctx.strokeStyle = status === 'Critical' ? '#fb7185' : '#2dd4bf'
        ctx.lineWidth = 2.1
        ctx.shadowColor = status === 'Critical' ? '#f43f5e' : '#14b8a6'
        ctx.shadowBlur = 6
        ctx.beginPath()
        ctx.moveTo(x, prevY1 || y1)
        ctx.lineTo(nextX, y1)
        ctx.stroke()

        // SpO2 Pleth Trace (Cyan)
        ctx.strokeStyle = '#38bdf8'
        ctx.lineWidth = 1.6
        ctx.shadowColor = '#0ea5e9'
        ctx.shadowBlur = 4
        ctx.beginPath()
        ctx.moveTo(x, prevY2 || y2)
        ctx.lineTo(nextX, y2)
        ctx.stroke()
        ctx.shadowBlur = 0
      }

      x = nextX
      prevY1 = y1
      prevY2 = y2
      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [liveBpm, status, compact])

  const statusBadge =
    status === 'Critical'
      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
      : status === 'Observation'
        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'

  return (
    <div className="rounded-2xl bg-[#07111e] text-slate-100 border border-teal-500/25 shadow-2xl overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-900/90 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-block w-2.5 h-2.5 rounded-full transition-transform duration-150 ${
              status === 'Critical' ? 'bg-rose-500' : 'bg-emerald-400'
            } ${pulseBeat ? 'scale-150 shadow-[0_0_12px_#2dd4bf]' : 'scale-100'}`}
          />
          <span className="text-xs font-mono tracking-wider uppercase text-teal-300 font-semibold">
            {bedLabel}
          </span>
          <span className="text-xs text-slate-400 hidden sm:inline">· {patientName}</span>
        </div>
        <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${statusBadge}`}>
          {status.toUpperCase()}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 relative">
          <canvas
            ref={canvasRef}
            className={`w-full block ${compact ? 'h-[115px]' : 'h-[155px]'}`}
          />
          <div className="absolute top-2 left-3 text-[10px] font-mono text-teal-400/80">ECG II · 25mm/s</div>
          <div className="absolute bottom-2 left-3 text-[10px] font-mono text-sky-400/80">PLETH · SpO₂</div>
        </div>

        <div className="lg:col-span-4 grid grid-cols-2 gap-2 p-3 bg-slate-950/70 border-t lg:border-t-0 lg:border-l border-slate-800/80 font-mono">
          <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center gap-1 text-[10px] text-emerald-400 uppercase">
              <HeartPulse className={`w-3.5 h-3.5 ${pulseBeat ? 'scale-125' : ''} transition-transform`} /> HR
            </div>
            <div className="text-xl font-bold text-emerald-300 mt-0.5">{liveBpm} <span className="text-[10px] font-normal text-slate-400">bpm</span></div>
          </div>

          <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center gap-1 text-[10px] text-sky-400 uppercase">
              <Wind className="w-3.5 h-3.5" /> SpO₂
            </div>
            <div className="text-xl font-bold text-sky-300 mt-0.5">{spo2}<span className="text-xs">%</span></div>
          </div>

          <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center gap-1 text-[10px] text-amber-400 uppercase">
              <Activity className="w-3.5 h-3.5" /> NIBP
            </div>
            <div className="text-base font-bold text-amber-300 mt-0.5">{bp}</div>
          </div>

          <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center gap-1 text-[10px] text-violet-400 uppercase">
              <Thermometer className="w-3.5 h-3.5" /> TEMP
            </div>
            <div className="text-base font-bold text-violet-300 mt-0.5">{temp.toFixed(1)}°C</div>
          </div>
        </div>
      </div>
    </div>
  )
}

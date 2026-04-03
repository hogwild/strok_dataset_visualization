import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../../context/LocaleContext'
import { SCATTER } from '../../data/strokeData'

const XMIN = 0, XMAX = 90, YMIN = 50, YMAX = 285
const C0 = 'rgba(55,138,221,0.45)', C1 = '#D85A30', C1B = '#993C1D'

export default function Chart5Scatter({ visible }) {
  const { locale, t } = useLocale()
  const c = t.chart5
  const canvasRef = useRef(null)
  const wrapRef   = useRef(null)
  const [tip, setTip] = useState(null)

  useEffect(() => {
    if (!visible) return
    const canvas = canvasRef.current
    if (!canvas) return

    const W = canvas.parentElement.clientWidth || 680
    const H = 340
    const DPR = window.devicePixelRatio || 1
    canvas.width  = W * DPR; canvas.height = H * DPR
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px'
    const ctx = canvas.getContext('2d'); ctx.scale(DPR, DPR)

    const PAD_L = 52, PAD_R = 16, PAD_T = 16, PAD_B = 44
    const PW = W - PAD_L - PAD_R, PH = H - PAD_T - PAD_B

    const isDark  = window.matchMedia('(prefers-color-scheme: dark)').matches
    const gridC   = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
    const axisC   = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'
    const labelC  = isDark ? '#888780' : '#888780'
    const zoneC   = isDark ? 'rgba(216,90,48,0.08)' : 'rgba(216,90,48,0.06)'
    const dashC   = isDark ? 'rgba(216,90,48,0.5)' : '#D85A30'
    const zLabelC = isDark ? 'rgba(216,90,48,0.65)' : '#993C1D'

    const xPx = age  => PAD_L + (age  - XMIN) / (XMAX - XMIN) * PW
    const yPx = gluc => PAD_T + PH * (1 - (gluc - YMIN) / (YMAX - YMIN))

    canvas._pts = []

    ;[0, 20, 40, 60, 80].forEach(v => {
      const x = xPx(v)
      ctx.strokeStyle = gridC; ctx.lineWidth = 0.5
      ctx.beginPath(); ctx.moveTo(x, PAD_T); ctx.lineTo(x, PAD_T + PH); ctx.stroke()
      ctx.fillStyle = labelC; ctx.font = '10px sans-serif'
      ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(v, x, PAD_T + PH + 6)
    })
    ;[50, 100, 150, 200, 250].forEach(v => {
      const y = yPx(v)
      ctx.strokeStyle = gridC; ctx.lineWidth = 0.5
      ctx.beginPath(); ctx.moveTo(PAD_L, y); ctx.lineTo(PAD_L + PW, y); ctx.stroke()
      ctx.fillStyle = labelC; ctx.font = '10px sans-serif'
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(v, PAD_L - 5, y)
    })

    ctx.strokeStyle = axisC; ctx.lineWidth = 0.5
    ctx.beginPath(); ctx.moveTo(PAD_L, PAD_T); ctx.lineTo(PAD_L, PAD_T + PH); ctx.lineTo(PAD_L + PW, PAD_T + PH); ctx.stroke()

    ctx.fillStyle = labelC; ctx.font = '11px sans-serif'
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'
    ctx.fillText(c.xLabel, PAD_L + PW / 2, H - 2)
    ctx.save(); ctx.translate(13, PAD_T + PH / 2); ctx.rotate(-Math.PI / 2)
    ctx.textAlign = 'center'; ctx.fillText(c.yLabel, 0, 0); ctx.restore()

    const zx = xPx(60), zy = yPx(140)
    ctx.fillStyle = zoneC; ctx.fillRect(zx, PAD_T, PAD_L + PW - zx, zy - PAD_T)
    ctx.setLineDash([4, 3]); ctx.strokeStyle = dashC; ctx.lineWidth = 1.2
    ctx.beginPath(); ctx.moveTo(zx, PAD_T); ctx.lineTo(zx, PAD_T + PH); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(PAD_L, zy); ctx.lineTo(PAD_L + PW, zy); ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = zLabelC; ctx.font = '10px sans-serif'
    ctx.textAlign = 'right'; ctx.textBaseline = 'top'
    ctx.fillText(c.zoneLabel, PAD_L + PW - 4, PAD_T + 4)

    const { noStroke, stroke } = SCATTER
    noStroke.age.forEach((a, i) => {
      const g = noStroke.gluc[i]
      if (a < XMIN || a > XMAX || g < YMIN || g > YMAX) return
      ctx.beginPath(); ctx.arc(xPx(a), yPx(g), 2.8, 0, Math.PI * 2)
      ctx.fillStyle = C0; ctx.fill()
      canvas._pts.push({ x: xPx(a), y: yPx(g), age: a, gluc: g, s: 0 })
    })
    stroke.age.forEach((a, i) => {
      const g = stroke.gluc[i]
      if (a < XMIN || a > XMAX || g < YMIN || g > YMAX) return
      ctx.beginPath(); ctx.arc(xPx(a), yPx(g), 3.5, 0, Math.PI * 2)
      ctx.fillStyle = C1; ctx.globalAlpha = 0.82; ctx.fill(); ctx.globalAlpha = 1
      ctx.strokeStyle = C1B; ctx.lineWidth = 0.5; ctx.stroke()
      canvas._pts.push({ x: xPx(a), y: yPx(g), age: a, gluc: g, s: 1 })
    })
  }, [visible, locale])

  function handleMouseMove(e) {
    const canvas = canvasRef.current
    if (!canvas || !canvas._pts) return
    const rect = canvas.getBoundingClientRect()
    const sx = canvas.width / rect.width / (window.devicePixelRatio || 1)
    const sy = canvas.height / rect.height / (window.devicePixelRatio || 1)
    const mx = (e.clientX - rect.left) * sx
    const my = (e.clientY - rect.top)  * sy
    let best = null, bestD = Infinity
    canvas._pts.forEach(p => {
      const d = Math.hypot(p.x - mx, p.y - my)
      if (d < bestD) { bestD = d; best = p }
    })
    if (best && bestD < 18) {
      setTip({ x: e.clientX - wrapRef.current.getBoundingClientRect().left + 14,
               y: e.clientY - wrapRef.current.getBoundingClientRect().top  - 8, ...best })
    } else setTip(null)
  }

  return (
    <div>
      <div style={{ display:'flex', gap:20, marginBottom:14, fontSize:12, color:'#888', flexWrap:'wrap', alignItems:'center' }}>
        <span style={{ display:'flex', alignItems:'center', gap:6 }}>
          <svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="#85B7EB" opacity="0.6"/></svg>
          {c.legendNoStroke}
        </span>
        <span style={{ display:'flex', alignItems:'center', gap:6 }}>
          <svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="#D85A30"/></svg>
          {c.legendStroke}
        </span>
        <span style={{ display:'flex', alignItems:'center', gap:6 }}>
          <svg width="16" height="12"><line x1="0" y1="6" x2="16" y2="6" stroke="#D85A30" strokeWidth="1.5" strokeDasharray="3,2"/></svg>
          {c.legendThreshold}
        </span>
      </div>

      <div ref={wrapRef} style={{ position:'relative' }}>
        <canvas ref={canvasRef} style={{ display:'block', width:'100%' }}
          onMouseMove={handleMouseMove} onMouseLeave={() => setTip(null)} />
        {tip && (
          <div style={{ position:'absolute', left:tip.x, top:tip.y, pointerEvents:'none',
            background:'#fff', border:'0.5px solid #ddd', borderRadius:8,
            padding:'7px 11px', fontSize:12, lineHeight:1.7, whiteSpace:'nowrap' }}>
            <span style={{ fontWeight:500, color: tip.s ? '#D85A30' : '#378ADD' }}>
              {tip.s ? c.tipStroke : c.tipNoStroke}
            </span><br/>
            {c.tipAge}: {tip.age}{c.tipAgeUnit}<br/>
            {c.tipGlucose}: {tip.gluc.toFixed(1)} mg/dL
          </div>
        )}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginTop:14 }}>
        <div style={{ padding:'10px 14px', background:'#f9f9f7', borderRadius:8, borderTop:'2.5px solid #D85A30' }}>
          <p style={{ fontSize:22, fontWeight:500, margin:0, letterSpacing:'-0.5px', color:'#111' }}>{c.card1Rate}</p>
          <p style={{ fontSize:11, color:'#777', margin:'4px 0 0', lineHeight:1.5 }}>
            {c.card1Label}<br/><span style={{ color:'#aaa' }}>{c.card1Sub}</span>
          </p>
        </div>
        <div style={{ padding:'10px 14px', background:'#f9f9f7', borderRadius:8, borderTop:'2.5px solid #85B7EB' }}>
          <p style={{ fontSize:22, fontWeight:500, margin:0, letterSpacing:'-0.5px', color:'#111' }}>{c.card2Rate}</p>
          <p style={{ fontSize:11, color:'#777', margin:'4px 0 0', lineHeight:1.5 }}>
            {c.card2Label}<br/><span style={{ color:'#aaa' }}>{c.card2Sub}</span>
          </p>
        </div>
      </div>

      <div style={{ marginTop:10, padding:'12px 14px', borderLeft:'3px solid #D85A30', background:'#f9f9f7' }}>
        <p style={{ margin:0, fontSize:13, lineHeight:1.7, color:'#555' }}>
          {c.insightPre}<strong>{c.insightBold1}</strong>{c.insightMid}<strong>{c.insightBold2}</strong>{c.insightPost}
        </p>
      </div>
    </div>
  )
}

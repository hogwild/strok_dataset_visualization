import { useEffect, useRef } from 'react'
import { useLocale } from '../../context/LocaleContext'
import { KDE_DATA } from '../../data/strokeData'

const C_STROKE    = '#D85A30'
const C_NOSTROKE  = '#378ADD'
const C_STROKE_F  = 'rgba(216,90,48,0.13)'
const C_NOSTROKE_F = 'rgba(55,138,221,0.10)'

export default function Chart2AgeDist({ visible }) {
  const { locale, t } = useLocale()
  const c = t.chart2
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!visible) return
    const canvas = canvasRef.current
    if (!canvas) return

    const W = canvas.parentElement.clientWidth || 680
    const H = 300
    const DPR = window.devicePixelRatio || 1
    canvas.width  = W * DPR
    canvas.height = H * DPR
    canvas.style.width  = W + 'px'
    canvas.style.height = H + 'px'
    const ctx = canvas.getContext('2d')
    ctx.scale(DPR, DPR)

    const PAD_L = 48, PAD_R = 20, PAD_T = 28, PAD_B = 40
    const PW = W - PAD_L - PAD_R
    const PH = H - PAD_T - PAD_B
    const { xs, noStroke, stroke } = KDE_DATA
    const N = xs.length
    const xPx = (i) => PAD_L + (i / (N - 1)) * PW
    const yPx = (v) => PAD_T + PH * (1 - v)

    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const gridC  = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
    const labelC = isDark ? '#888780' : '#888780'

    ;[0, 0.25, 0.5, 0.75, 1].forEach(v => {
      const y = yPx(v)
      ctx.strokeStyle = gridC; ctx.lineWidth = 0.5
      ctx.beginPath(); ctx.moveTo(PAD_L, y); ctx.lineTo(W - PAD_R, y); ctx.stroke()
    })
    ;[0, 20, 40, 60, 80, 100].forEach(age => {
      const x = PAD_L + (age / 100) * PW
      ctx.strokeStyle = gridC; ctx.lineWidth = 0.5
      ctx.beginPath(); ctx.moveTo(x, PAD_T); ctx.lineTo(x, PAD_T + PH); ctx.stroke()
      ctx.fillStyle = labelC; ctx.font = '11px sans-serif'
      ctx.textAlign = 'center'; ctx.textBaseline = 'top'
      ctx.fillText(age, x, PAD_T + PH + 6)
    })

    ctx.fillStyle = labelC; ctx.font = '11px sans-serif'
    ctx.textAlign = 'center'; ctx.fillText(c.xLabel, PAD_L + PW / 2, H - 6)
    ctx.save(); ctx.translate(12, PAD_T + PH / 2); ctx.rotate(-Math.PI / 2)
    ctx.textAlign = 'center'; ctx.fillText(c.yLabel, 0, 0); ctx.restore()

    const medians = [
      { idx: 21, label: c.medianNoStroke, color: C_NOSTROKE },
      { idx: 35, label: c.medianStroke,   color: C_STROKE   },
    ]
    medians.forEach(m => {
      const x = xPx(m.idx)
      ctx.save()
      ctx.setLineDash([4, 3]); ctx.strokeStyle = m.color; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.7
      ctx.beginPath(); ctx.moveTo(x, PAD_T); ctx.lineTo(x, PAD_T + PH); ctx.stroke()
      ctx.setLineDash([]); ctx.globalAlpha = 1
      ctx.fillStyle = m.color; ctx.font = '10px sans-serif'
      ctx.textAlign = 'center'; ctx.textBaseline = 'top'
      ctx.fillText(m.label, x, PAD_T + 4)
      ctx.restore()
    })

    function drawArea(data, fillColor, strokeColor, lineWidth) {
      ctx.beginPath()
      ctx.moveTo(xPx(0), yPx(data[0]))
      data.forEach((v, i) => { if (i > 0) ctx.lineTo(xPx(i), yPx(v)) })
      ctx.lineTo(xPx(N - 1), yPx(0)); ctx.lineTo(xPx(0), yPx(0)); ctx.closePath()
      ctx.fillStyle = fillColor; ctx.fill()
      ctx.beginPath()
      ctx.moveTo(xPx(0), yPx(data[0]))
      data.forEach((v, i) => { if (i > 0) ctx.lineTo(xPx(i), yPx(v)) })
      ctx.strokeStyle = strokeColor; ctx.lineWidth = lineWidth; ctx.stroke()
    }

    drawArea(noStroke, C_NOSTROKE_F, C_NOSTROKE, 2)
    drawArea(stroke,   C_STROKE_F,   C_STROKE,   2.5)
  }, [visible, locale])

  return (
    <div>
      <div style={{ display:'flex', gap:20, marginBottom:16, fontSize:13, color:'#888' }}>
        <span style={{ display:'flex', alignItems:'center', gap:6 }}>
          <span style={{ width:24, height:3, background:C_NOSTROKE, borderRadius:2, display:'inline-block' }}/>
          {c.legendNoStroke}
        </span>
        <span style={{ display:'flex', alignItems:'center', gap:6 }}>
          <span style={{ width:24, height:3, background:C_STROKE, borderRadius:2, display:'inline-block' }}/>
          {c.legendStroke}
        </span>
      </div>

      <canvas ref={canvasRef} style={{ display:'block', width:'100%' }} />

      <div style={{ marginTop:16, padding:'12px 14px', borderLeft:'3px solid #D85A30', background:'#f9f9f7' }}>
        <p style={{ margin:0, fontSize:13, lineHeight:1.7, color:'#555' }}>
          {c.insightPre}<strong>{c.insightBold1}</strong>{c.insightMid}<strong>{c.insightBold2}</strong>{c.insightPost}
        </p>
      </div>
    </div>
  )
}

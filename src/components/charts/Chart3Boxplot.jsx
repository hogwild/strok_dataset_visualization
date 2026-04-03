import { useEffect, useRef } from 'react'
import { useLocale } from '../../context/LocaleContext'
import { BOX_STATS } from '../../data/strokeData'

const C0 = '#378ADD', C1 = '#D85A30'
const C0F = 'rgba(55,138,221,0.15)'
const C1F = 'rgba(216,90,48,0.15)'

function drawBox(ctx, panel, px, stats, color, fill, BOX_W, H, PAD_T, PAD_B) {
  const PH = H - PAD_T - PAD_B
  const yPx = v => PAD_T + PH * (1 - (v - panel.ymin) / (panel.ymax - panel.ymin))
  const y1 = yPx(stats.q1), y3 = yPx(stats.q3)
  const ym = yPx(stats.med), yl = yPx(stats.lo), yh = yPx(stats.hi)
  const ymn = yPx(stats.mean)

  ctx.fillStyle = fill; ctx.strokeStyle = color; ctx.lineWidth = 1.2
  ctx.beginPath(); ctx.rect(px - BOX_W/2, y3, BOX_W, y1 - y3); ctx.fill(); ctx.stroke()
  ctx.strokeStyle = color; ctx.lineWidth = 2
  ctx.beginPath(); ctx.moveTo(px - BOX_W/2, ym); ctx.lineTo(px + BOX_W/2, ym); ctx.stroke()
  ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.setLineDash([3, 3])
  ctx.beginPath(); ctx.moveTo(px, y1); ctx.lineTo(px, yl); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(px, y3); ctx.lineTo(px, yh); ctx.stroke()
  ctx.setLineDash([])
  ;[[yl, 5], [yh, 5]].forEach(([y, half]) => {
    ctx.beginPath(); ctx.moveTo(px - half, y); ctx.lineTo(px + half, y); ctx.stroke()
  })
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(px, ymn - 5); ctx.lineTo(px + 4, ymn); ctx.lineTo(px, ymn + 5); ctx.lineTo(px - 4, ymn)
  ctx.closePath(); ctx.fill()
  stats.outliers.forEach(v => {
    const yo = yPx(v)
    if (yo < PAD_T - 4 || yo > H - PAD_B + 4) return
    ctx.beginPath(); ctx.arc(px, yo, 2.2, 0, Math.PI * 2)
    ctx.fillStyle = color; ctx.globalAlpha = 0.3; ctx.fill(); ctx.globalAlpha = 1
  })
}

const PANEL_KEYS = ['age', 'glucose', 'bmi']
const YTICKS = [[0,20,40,60,80], [50,100,150,200,250], [10,20,30,40,50,60,70]]
const YMINS  = [0, 50, 10]
const YMAXS  = [90, 285, 80]

export default function Chart3Boxplot({ visible }) {
  const { locale, t } = useLocale()
  const c = t.chart3
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!visible) return
    const canvas = canvasRef.current
    if (!canvas) return

    const W = canvas.parentElement.clientWidth || 680
    const H = 300
    const DPR = window.devicePixelRatio || 1
    canvas.width  = W * DPR; canvas.height = H * DPR
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px'
    const ctx = canvas.getContext('2d')
    ctx.scale(DPR, DPR)

    const PAD_L = 48, PAD_R = 12, PAD_T = 24, PAD_B = 36
    const PW = W - PAD_L - PAD_R
    const panelW = PW / 3
    const BOX_W  = panelW * 0.21
    const GAP    = panelW * 0.13

    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const gridC  = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
    const labelC = isDark ? '#888780' : '#888780'
    const textC  = isDark ? '#c2c0b6' : '#3d3d3a'
    const sepC   = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)'

    PANEL_KEYS.forEach((key, pi) => {
      const panel = { ymin: YMINS[pi], ymax: YMAXS[pi] }
      const panelX = PAD_L + pi * panelW
      const cx = panelX + panelW / 2
      const PH = H - PAD_T - PAD_B
      const yPx = v => PAD_T + PH * (1 - (v - panel.ymin) / (panel.ymax - panel.ymin))

      YTICKS[pi].forEach(v => {
        const y = yPx(v)
        ctx.strokeStyle = gridC; ctx.lineWidth = 0.5
        ctx.beginPath(); ctx.moveTo(panelX, y); ctx.lineTo(panelX + panelW, y); ctx.stroke()
        if (pi === 0) {
          ctx.fillStyle = labelC; ctx.font = '10px sans-serif'
          ctx.textAlign = 'right'; ctx.textBaseline = 'middle'
          ctx.fillText(v, PAD_L - 5, y)
        }
      })

      ctx.strokeStyle = sepC; ctx.lineWidth = 0.5
      ctx.beginPath(); ctx.moveTo(panelX, PAD_T); ctx.lineTo(panelX, H - PAD_B); ctx.stroke()

      const px0 = cx - BOX_W/2 - GAP/2
      const px1 = cx + BOX_W/2 + GAP/2

      drawBox(ctx, panel, px0, BOX_STATS[key].s0, C0, C0F, BOX_W, H, PAD_T, PAD_B)
      drawBox(ctx, panel, px1, BOX_STATS[key].s1, C1, C1F, BOX_W, H, PAD_T, PAD_B)

      ctx.fillStyle = textC; ctx.font = '11px sans-serif'
      ctx.textAlign = 'center'; ctx.textBaseline = 'top'
      ctx.fillText(c.panels[pi].label, cx, H - PAD_B + 6)

      ctx.fillStyle = labelC; ctx.font = '10px sans-serif'
      ctx.fillText(c.groupNoStroke, px0, PAD_T - 14)
      ctx.fillText(c.groupStroke,   px1, PAD_T - 14)
    })
  }, [visible, locale])

  return (
    <div>
      <div style={{ display:'flex', gap:20, marginBottom:14, fontSize:12, color:'#888', flexWrap:'wrap' }}>
        <span style={{ display:'flex', alignItems:'center', gap:6 }}>
          <span style={{ width:12, height:12, background:C0, borderRadius:2, display:'inline-block' }}/> {c.groupNoStroke}
        </span>
        <span style={{ display:'flex', alignItems:'center', gap:6 }}>
          <span style={{ width:12, height:12, background:C1, borderRadius:2, display:'inline-block' }}/> {c.groupStroke}
        </span>
        <span style={{ color:'#aaa' }}>{c.legend}</span>
      </div>

      <canvas ref={canvasRef} style={{ display:'block', width:'100%' }} />

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, marginTop:16 }}>
        {c.cards.map((card, i) => (
          <div key={i} style={{ padding:'10px 12px', border:'0.5px solid #e5e5e5', borderRadius:8, borderTop:`2.5px solid ${card.accent}` }}>
            <p style={{ fontSize:11, fontWeight:500, margin:'0 0 4px', color:'#222' }}>{card.title}</p>
            <p style={{ fontSize:11, color:'#777', margin:0, lineHeight:1.6 }}>{card.body}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

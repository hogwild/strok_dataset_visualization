import { useEffect, useRef } from 'react'
import { useLocale } from '../../context/LocaleContext'
import { CATEGORY_RATES } from '../../data/strokeData'

const YMAX = 20
const C_HIGH    = '#D85A30', C_NORMAL = '#378ADD'
const C_HIGH_F  = 'rgba(216,90,48,0.15)', C_NORMAL_F = 'rgba(55,138,221,0.15)'

const PANEL_KEYS = ['hypertension', 'heartDisease', 'marriage', 'smoking']

function PanelCanvas({ panelKey, title, badge, visible, baselineLabel, labels }) {
  const canvasRef = useRef(null)
  const { locale } = useLocale()
  const rates = CATEGORY_RATES[panelKey]
  const bars = rates.map((d, i) => ({ ...d, label: labels[i] }))

  useEffect(() => {
    if (!visible) return
    const canvas = canvasRef.current
    if (!canvas) return

    const W = canvas.parentElement.clientWidth || 160
    const H = 180
    const DPR = window.devicePixelRatio || 1
    canvas.width  = W * DPR; canvas.height = H * DPR
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px'
    const ctx = canvas.getContext('2d'); ctx.scale(DPR, DPR)

    const PAD_L = 28, PAD_T = 8, PAD_B = 40
    const PW = W - PAD_L - 6, PH = H - PAD_T - PAD_B
    const n = bars.length
    const barW = Math.min(PW / n * 0.55, 32)
    const gap  = PW / n
    const yPx  = v => PAD_T + PH * (1 - v / YMAX)

    const isDark  = window.matchMedia('(prefers-color-scheme: dark)').matches
    const gridC   = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
    const labelC  = isDark ? '#888780' : '#888780'
    const baseC   = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.10)'

    ;[0, 5, 10, 15, 20].forEach(v => {
      const y = yPx(v)
      ctx.strokeStyle = gridC; ctx.lineWidth = 0.5
      ctx.beginPath(); ctx.moveTo(PAD_L, y); ctx.lineTo(W - 6, y); ctx.stroke()
      ctx.fillStyle = labelC; ctx.font = '9px sans-serif'
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle'
      ctx.fillText(v + '%', PAD_L - 3, y)
    })

    const baseY = yPx(4.9)
    ctx.strokeStyle = baseC; ctx.lineWidth = 1; ctx.setLineDash([3, 3])
    ctx.beginPath(); ctx.moveTo(PAD_L, baseY); ctx.lineTo(W - 6, baseY); ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = labelC; ctx.font = '8px sans-serif'
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'
    ctx.fillText(baselineLabel, PAD_L + 2, baseY - 1)

    bars.forEach((b, i) => {
      const bx  = PAD_L + gap * (i + 0.5) - barW / 2
      const by  = yPx(b.rate)
      const bh  = PH + PAD_T - by
      const col  = b.highlight ? C_HIGH   : C_NORMAL
      const colF = b.highlight ? C_HIGH_F : C_NORMAL_F

      ctx.fillStyle = colF; ctx.strokeStyle = col; ctx.lineWidth = 1.2
      ctx.beginPath()
      if (ctx.roundRect) ctx.roundRect(bx, by, barW, bh, [3, 3, 0, 0])
      else ctx.rect(bx, by, barW, bh)
      ctx.fill(); ctx.stroke()

      const valColor = b.highlight ? (isDark ? '#F0997B' : '#712B13') : (isDark ? '#85B7EB' : '#185FA5')
      ctx.fillStyle = valColor
      ctx.font = `${b.highlight ? '500 ' : ''}10px sans-serif`
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'
      ctx.fillText(b.rate.toFixed(1) + '%', bx + barW / 2, by - 2)

      ctx.fillStyle = labelC; ctx.font = '9px sans-serif'; ctx.textBaseline = 'top'
      ctx.fillText(b.label, bx + barW / 2, PAD_T + PH + 5)

      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.2)'
      ctx.font = '8px sans-serif'
      ctx.fillText('n=' + b.n.toLocaleString(), bx + barW / 2, PAD_T + PH + 17)
    })
  }, [visible, locale, bars, baselineLabel])

  return (
    <div style={{ background:'#fff', border:'0.5px solid #eee', borderRadius:10, padding:'12px 10px 8px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
        <span style={{ fontSize:12, fontWeight:500, color:'#222' }}>{title}</span>
        {badge && (
          <span style={{ fontSize:10, fontWeight:500, padding:'1px 6px', borderRadius:20, background:'rgba(216,90,48,0.12)', color:'#712B13' }}>
            {badge}
          </span>
        )}
      </div>
      <canvas ref={canvasRef} style={{ display:'block', width:'100%' }} />
    </div>
  )
}

export default function Chart4Category({ visible }) {
  const { t } = useLocale()
  const c = t.chart4

  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12 }}>
        {PANEL_KEYS.map((key, i) => (
          <PanelCanvas
            key={key}
            panelKey={key}
            title={c.panels[i].title}
            badge={c.panels[i].badge}
            visible={visible}
            baselineLabel={c.baselineLabel}
            labels={c.categoryLabels[key]}
          />
        ))}
      </div>

      <div style={{ marginTop:16, padding:'12px 14px', borderLeft:'3px solid #D85A30', background:'#f9f9f7' }}>
        <p style={{ margin:0, fontSize:13, lineHeight:1.7, color:'#555' }}>
          {c.insightPre}<strong>{c.insightBold1}</strong>{c.insightMid1}<strong>{c.insightBold2}</strong>
          {c.insightMid2}<strong>{c.insightBold3}</strong>{c.insightMid3}<strong>{c.insightBold4}</strong>{c.insightPost}
        </p>
      </div>
    </div>
  )
}

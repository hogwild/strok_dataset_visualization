import { useEffect, useState } from 'react'
import { useLocale } from '../../context/LocaleContext'
import { SUMMARY } from '../../data/strokeData'

function AnimatedNumber({ target, duration = 1200, decimals = 0, visible }) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!visible) return
    const start = performance.now()
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(eased * target)
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [visible, target, duration])
  return decimals > 0 ? value.toFixed(decimals) : Math.round(value)
}

export default function Chart1Hook({ visible }) {
  const { t } = useLocale()
  const c = t.chart1
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (!visible) return
    const timer = setTimeout(() => setShow(true), 80)
    return () => clearTimeout(timer)
  }, [visible])

  const fade = (delay) => ({
    opacity:   show ? 1 : 0,
    transform: show ? 'translateY(0)' : 'translateY(14px)',
    transition: `opacity 0.55s ${delay}ms ease, transform 0.55s ${delay}ms ease`,
  })

  return (
    <div style={{ maxWidth: 560 }}>
      <p style={{ ...fade(0), fontSize:11, letterSpacing:'0.12em', color:'#aaa', textTransform:'uppercase', margin:'0 0 28px' }}>
        {c.eyebrow} · n = {SUMMARY.total.toLocaleString()}
      </p>

      <div style={{ ...fade(80), marginBottom:8, lineHeight:1 }}>
        <span style={{ fontSize:96, fontWeight:500, letterSpacing:'-2px', color:'#111' }}>
          {visible
            ? <AnimatedNumber target={SUMMARY.strokeRate} decimals={1} duration={1000} visible={visible} />
            : '0.0'}
        </span>
        <span style={{ fontSize:48, fontWeight:500, color:'#888', letterSpacing:'-1px' }}>%</span>
      </div>

      <p style={{ ...fade(180), fontSize:18, fontWeight:500, color:'#111', margin:'0 0 32px', lineHeight:1.4 }}>
        {c.subtitle}
      </p>

      <div style={{ ...fade(280), height:'0.5px', background:'#e5e5e5', marginBottom:28 }} />

      <div style={{ ...fade(360), display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:0 }}>
        {[
          { value: SUMMARY.strokeCount.toLocaleString(), label: c.stat0Label, delay: 0   },
          { value: SUMMARY.strokeMedianAge + c.stat1Unit, label: c.stat1Label, delay: 80  },
          { value: SUMMARY.over60Pct + '%',              label: c.stat2Label, delay: 160 },
        ].map((s, i) => (
          <div key={i} style={{
            paddingRight: i < 2 ? 20 : 0,
            paddingLeft:  i > 0 ? 20 : 0,
            borderRight:  i < 2 ? '0.5px solid #e5e5e5' : 'none',
            opacity:    show ? 1 : 0,
            transform:  show ? 'translateY(0)' : 'translateY(10px)',
            transition: `opacity 0.5s ${360 + s.delay}ms ease, transform 0.5s ${360 + s.delay}ms ease`,
          }}>
            <p style={{ fontSize:26, fontWeight:500, margin:0, letterSpacing:'-0.5px', color:'#111' }}>{s.value}</p>
            <p style={{ fontSize:12, color:'#888', margin:'4px 0 0' }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div style={{ ...fade(560), marginTop:32, padding:'14px 16px', borderLeft:'3px solid #D85A30', background:'#f9f9f7' }}>
        <p style={{ margin:0, fontSize:13, color:'#555', lineHeight:1.7 }}>
          {c.insightPre}{SUMMARY.total.toLocaleString()}{c.insightMid}<strong>{c.insightBold}</strong>{c.insightPost}
        </p>
      </div>
    </div>
  )
}

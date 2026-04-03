import { useEffect, useRef } from 'react'
import { useLocale } from '../../context/LocaleContext'
import { RISK_FACTORS } from '../../data/strokeData'

const MAXR    = 0.26
const C_POS   = '#D85A30', C_NEG   = '#378ADD'
const C_POS_F = 'rgba(216,90,48,0.14)', C_NEG_F = 'rgba(55,138,221,0.14)'

function BarRow({ item, rank, label, visible, delay, tagModifiable, tagStrongest }) {
  const barRef = useRef(null)

  useEffect(() => {
    if (!visible || !barRef.current) return
    const bar = barRef.current
    const timer = setTimeout(() => { bar.style.transform = 'scaleX(1)' }, delay)
    return () => clearTimeout(timer)
  }, [visible, delay])

  const isPos      = item.r >= 0
  const absR       = Math.abs(item.r)
  const isClinical = item.group === 'clinical' && absR >= 0.12
  const isTop      = rank === 1
  const pct        = (absR / MAXR * 92).toFixed(1)
  const col        = isPos ? C_POS : C_NEG
  const colF       = isPos ? C_POS_F : C_NEG_F
  const sign       = isPos ? '+' : ''

  return (
    <div style={{ display:'flex', alignItems:'center', gap:8,
      padding:'4px 8px 4px 6px', borderRadius:6,
      background: isTop ? 'rgba(216,90,48,0.05)' : 'transparent', transition:'background .15s' }}>
      <span style={{ fontSize:10, color:'#aaa', minWidth:16, textAlign:'right' }}>{rank}</span>
      <span style={{ fontSize:12, minWidth:90, textAlign:'right',
        fontWeight: isTop || isClinical ? 500 : 400,
        color: isTop || isClinical ? '#222' : '#888' }}>
        {label}
      </span>
      <div style={{ flex:1, position:'relative', height:22 }}>
        <div style={{ position:'absolute', left:0, top:0, bottom:0, width:'0.5px', background:'rgba(0,0,0,0.12)' }} />
        <div ref={barRef} style={{
          position:'absolute', left:0, top:'50%',
          transform:'scaleY(1) scaleX(0)', transformOrigin:'left center',
          height:13, width: pct + '%', marginTop:-6.5,
          borderRadius:'0 3px 3px 0', background: colF,
          border: `0.5px solid ${col}`, transition: 'transform 0.5s ease',
        }} />
      </div>
      <span style={{ fontSize:11, minWidth:48, textAlign:'right',
        fontVariantNumeric:'tabular-nums',
        fontWeight: absR >= 0.12 ? 500 : 400, color: absR >= 0.12 ? col : '#aaa' }}>
        {sign}{item.r.toFixed(3)}
      </span>
      {isClinical && (
        <span style={{ fontSize:9, padding:'1px 5px', borderRadius:20, whiteSpace:'nowrap',
          background:'rgba(216,90,48,0.12)', color:'#712B13' }}>{tagModifiable}</span>
      )}
      {isTop && (
        <span style={{ fontSize:9, padding:'1px 5px', borderRadius:20, whiteSpace:'nowrap',
          background:'rgba(216,90,48,0.12)', color:'#712B13' }}>{tagStrongest}</span>
      )}
    </div>
  )
}

export default function Chart6Ranking({ visible }) {
  const { t } = useLocale()
  const c = t.chart6

  return (
    <div>
      <div style={{ display:'flex', gap:20, marginBottom:18, fontSize:12, color:'#888' }}>
        <span style={{ display:'flex', alignItems:'center', gap:6 }}>
          <span style={{ width:12, height:12, background:C_POS, borderRadius:2, display:'inline-block' }}/> {c.legendPos}
        </span>
        <span style={{ display:'flex', alignItems:'center', gap:6 }}>
          <span style={{ width:12, height:12, background:C_NEG, borderRadius:2, display:'inline-block' }}/> {c.legendNeg}
        </span>
      </div>

      <div>
        {RISK_FACTORS.map((item, i) => (
          <div key={i}>
            {i === 5 && <div style={{ height:'0.5px', background:'#eee', margin:'6px 0' }} />}
            <BarRow
              item={item} rank={i + 1} label={c.riskLabels[i]}
              visible={visible} delay={i * 45}
              tagModifiable={c.tagModifiable} tagStrongest={c.tagStrongest}
            />
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginTop:20 }}>
        <div style={{ padding:'12px 14px', border:'0.5px solid #eee', borderRadius:8, borderLeft:'3px solid #D85A30' }}>
          <p style={{ fontSize:12, fontWeight:500, margin:'0 0 5px', color:'#222' }}>{c.card1Title}</p>
          <p style={{ fontSize:11, color:'#777', margin:0, lineHeight:1.6 }}>{c.card1Body}</p>
        </div>
        <div style={{ padding:'12px 14px', border:'0.5px solid #eee', borderRadius:8, borderLeft:'3px solid #D85A30' }}>
          <p style={{ fontSize:12, fontWeight:500, margin:'0 0 5px', color:'#222' }}>{c.card2Title}</p>
          <p style={{ fontSize:11, color:'#777', margin:0, lineHeight:1.6 }}>{c.card2Body}</p>
        </div>
      </div>

      <div style={{ marginTop:10, padding:'12px 14px', borderLeft:'3px solid #888', background:'#f9f9f7' }}>
        <p style={{ margin:0, fontSize:13, color:'#555', lineHeight:1.7 }}>{c.note}</p>
      </div>
    </div>
  )
}

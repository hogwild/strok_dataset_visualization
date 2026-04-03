import { useEffect, useRef, useState } from 'react'

export default function ScrollSection({ id, title, subtitle, children }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold: 0.2 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      id={id}
      ref={ref}
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '80px 48px',
        maxWidth: 900,
        margin: '0 auto',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transition: 'opacity 0.6s ease, transform 0.6s ease',
      }}
    >
      {title && <p style={{ fontSize: 12, letterSpacing: '0.1em', color: '#888', marginBottom: 12 }}>
        {title}
      </p>}
      {subtitle && <h2 style={{ fontSize: 28, fontWeight: 500, marginBottom: 32 }}>
        {subtitle}
      </h2>}
      {/* visible prop 传给子图表，控制图表内部动画时机 */}
      {typeof children === 'function' ? children(visible) : children}
    </section>
  )
}
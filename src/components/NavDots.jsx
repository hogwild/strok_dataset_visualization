export default function NavDots({ sections, activeId }) {
  return (
    <nav style={{
      position: 'fixed', right: 24, top: '50%',
      transform: 'translateY(-50%)',
      display: 'flex', flexDirection: 'column', gap: 10, zIndex: 100,
    }}>
      {sections.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          title={s.label}
          style={{
            width: 8, height: 8, borderRadius: '50%',
            background: activeId === s.id ? '#D85A30' : '#ccc',
            transition: 'background 0.3s, transform 0.3s',
            transform: activeId === s.id ? 'scale(1.4)' : 'scale(1)',
            display: 'block',
          }}
        ></a>
      ))}
    </nav>
  )
}
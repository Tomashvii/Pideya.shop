import { useMemo } from 'react'

export function Starfield({ count = 90 }: { count?: number }) {
  const stars = useMemo(() => {
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    return Array.from({ length: count }, () => ({
      top: rnd() * 100, left: rnd() * 100, size: rnd() < 0.85 ? 1 : 2,
      d: 2 + rnd() * 4, delay: rnd() * 5,
    }))
  }, [count])
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {stars.map((s, i) => (
        <span key={i} className="star" style={{
          top: `${s.top}%`, left: `${s.left}%`, width: s.size, height: s.size,
          ['--d' as string]: `${s.d}s`, ['--delay' as string]: `${s.delay}s`,
        }} />
      ))}
    </div>
  )
}

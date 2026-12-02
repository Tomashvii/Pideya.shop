export function Logo({ small = false }: { small?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <img src="/favicon.svg" alt="" className={small ? 'h-7 w-7' : 'h-10 w-10'} />
      <span className={`font-display font-extrabold tracking-[-0.02em] ${small ? 'text-lg' : 'text-2xl'}`}>
        PideYa<span className="text-star-500">.shop</span>
      </span>
    </div>
  )
}

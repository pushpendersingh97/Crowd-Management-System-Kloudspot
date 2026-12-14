/** Brand mark: generic location/signal pin + wordmark. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 32 36" className="h-8 w-7" aria-hidden>
        <path d="M16 1C7.7 1 1 7.5 1 15.6c0 6 3.7 10.4 8.4 13.2L12 35l4-5.4C24.3 29.6 31 22.5 31 15.6 31 7.5 24.3 1 16 1Z" fill="currentColor" />
        <circle cx="13" cy="18" r="2.4" fill="var(--color-brand-800)" />
        <path d="M13 12.5a5.5 5.5 0 0 1 5.5 5.5M13 8a10 10 0 0 1 10 10" stroke="var(--color-brand-800)" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </svg>
      <span className="text-2xl font-semibold tracking-tight">kloudspot</span>
    </div>
  )
}

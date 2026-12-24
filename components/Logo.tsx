/**
 * The mark: an M made of two crystal polyhedra that share a corner, one ion passing between them. The files to use
 * elsewhere are in brand/. Its colours follow the theme (--logo-* in globals.css); `onNight` is for the night panels,
 * which stay dark in both themes.
 */
export function LogoMark({ className = "h-8 w-8", onNight = false }: { className?: string; onNight?: boolean }) {
  return (
    <svg viewBox="2 6 60 52" className={`${onNight ? "logo-on-night" : ""} ${className}`} aria-hidden="true">
      <path fill="var(--logo-side)" d="M15 8 4 56h11Z" />
      <path fill="var(--logo-left)" d="M15 8v48l17-12Z" />
      <path fill="var(--logo-right)" d="M49 8 32 44l17 12Z" />
      <path fill="var(--logo-side)" d="M49 8v48h11Z" />
      <circle fill="var(--logo-ion)" cx="32" cy="19" r="6" />
    </svg>
  );
}

export function Wordmark({ className = "", onNight = false }: { className?: string; onNight?: boolean }) {
  return (
    <span className={`keep-italic flex items-center gap-2 ${className}`}>
      <LogoMark onNight={onNight} />
      <span className="text-[1.3rem] font-medium leading-none tracking-[-0.03em]">
        MoukhlijMat<span className="accent-italic text-[1.45rem]">Extract</span>
      </span>
    </span>
  );
}

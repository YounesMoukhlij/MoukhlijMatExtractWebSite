/** The mark: a cell seen edge-on — anode, solid electrolyte, cathode — with one ion crossing. */
export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="none">
      <rect x="4" y="5" width="24" height="5" rx="2.5" fill="currentColor" />
      <rect x="4" y="13.5" width="24" height="5" rx="2.5" fill="currentColor" opacity="0.35" />
      <rect x="4" y="22" width="24" height="5" rx="2.5" fill="currentColor" />
      <circle cx="21" cy="16" r="3.4" fill="#4fd8ff" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`keep-italic flex items-center gap-2 ${className}`}>
      <LogoMark />
      <span className="text-[1.3rem] font-medium leading-none tracking-[-0.03em]">
        MoukhlijMat<span className="accent-italic text-[1.45rem]">Extract</span>
      </span>
    </span>
  );
}

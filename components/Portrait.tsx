import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";

/**
 * A person's photo from public/team/<id>.jpg (or .png, .webp) when there is one; otherwise a monogram on a
 * night panel with a small lattice, so a missing photo still looks deliberate.
 */
export function Portrait({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const file = ["jpg", "jpeg", "png", "webp"].map((ext) => `${id}.${ext}`).find((f) => existsSync(join(process.cwd(), "public", "team", f)));
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

  return (
    <div className={`relative aspect-[4/5] overflow-hidden rounded-[28px] ${className}`}>
      {file ? (
        <Image src={`/team/${file}`} alt={`Portrait of ${name}`} fill sizes="(min-width: 1024px) 380px, 90vw" className="object-cover" />
      ) : (
        <div className="night-panel night-panel-grain relative flex h-full w-full items-center justify-center" role="img" aria-label={name}>
          <svg viewBox="0 0 200 250" className="absolute inset-0 h-full w-full opacity-50" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
            {Array.from({ length: 6 }, (_, i) =>
              Array.from({ length: 7 }, (_, j) => (
                <circle key={`${i}-${j}`} cx={20 + i * 32} cy={20 + j * 35} r={j === 4 && i % 2 ? 3.6 : 1.6} fill={j === 4 && i % 2 ? "#4fd8ff" : "#fff"} opacity={j === 4 && i % 2 ? 0.9 : 0.3} />
              )),
            )}
          </svg>
          <span className="keep-italic relative text-[5.5rem] font-light tracking-[-0.06em] text-white/90">
            {initials[0]}
            <span className="accent-italic">{initials[1]}</span>
          </span>
        </div>
      )}
    </div>
  );
}

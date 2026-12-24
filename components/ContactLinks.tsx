import { Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "./Icons";
import { site } from "@/lib/site";
import { CopyEmail } from "./CopyEmail";

const links = [
  { href: `mailto:${site.author.email}`, text: site.author.email, name: "E-mail", Icon: Mail },
  { href: site.author.linkedin, text: "LinkedIn", name: "LinkedIn", Icon: LinkedInIcon },
  { href: site.author.github, text: "GitHub", name: "GitHub", Icon: GitHubIcon },
];

/** The author's e-mail (with a copy button), LinkedIn and GitHub, each written out. The profiles open in a new tab. */
export function ContactLinks({ onNight = false, className = "" }: { onNight?: boolean; className?: string }) {
  return (
    <ul dir="ltr" className={`flex flex-wrap gap-2.5 ${className}`}>
      {links.map(({ href, text, name, Icon }) => (
        <li key={name} className="flex max-w-full flex-wrap items-center gap-1.5 [justify-content:inherit]">
          <a
            href={href}
            {...(href.startsWith("http") ? { target: "_blank", rel: "me noopener", "aria-label": `${site.author.name}, ${name}` } : {})}
            className={`inline-flex min-h-11 max-w-full items-center gap-2.5 rounded-full border px-4 py-2 text-[0.93rem] transition ${
              onNight ? "border-white/30 text-white hover:border-white hover:bg-white/10" : "border-ink/20 text-ink hover:border-ink/50"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-words">{text}</span>
          </a>
          {href.startsWith("mailto:") && <CopyEmail email={text} onNight={onNight} />}
        </li>
      ))}
    </ul>
  );
}

import Link from "@/components/i18n";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeHighlight from "rehype-highlight";
import { docFileToSlug } from "@/lib/content";
import { repoFile } from "@/lib/site";

/** Resolves a link of a repository document (relative to `base`, e.g. "docs/") to a site or GitHub URL. */
function resolveHref(href: string, base: string): string {
  if (/^(https?:|mailto:|#)/.test(href)) return href;
  const [path, hash] = href.split("#");
  const parts = (base + path).split("/");
  const stack: string[] = [];
  for (const p of parts) {
    if (p === "..") stack.pop();
    else if (p && p !== ".") stack.push(p);
  }
  const full = stack.join("/");
  const frag = hash ? `#${hash}` : "";
  if (full === "CHANGELOG.md") return `/changelog${frag}`;
  if (full === "Evaluation/README.md" || full === "core/Evaluation/README.md") return `/docs/evaluation${frag}`;
  if (full.startsWith("docs/") && full.endsWith(".md")) {
    const slug = docFileToSlug[full.slice(5)];
    if (slug) return `/docs/${slug}${frag}`;
  }
  return repoFile(full) + frag;
}

export function Markdown({ source, base = "docs/" }: { source: string; base?: string }) {
  const components: Components = {
    a({ href = "", children, node: _node, ...rest }) {
      const to = resolveHref(href, base);
      if (to.startsWith("/")) return <Link href={to} {...rest}>{children}</Link>;
      return <a href={to} {...rest}>{children}</a>;
    },
    // long lines scroll: the keyboard must reach them
    pre({ children, node: _node, ...rest }) {
      return (
        <pre tabIndex={0} {...rest}>
          {children}
        </pre>
      );
    },
    table({ children, node: _node, ...rest }) {
      return (
        <div className="table-wrap" tabIndex={0}>
          <table {...rest}>{children}</table>
        </div>
      );
    },
    h2({ children, id, node: _node, ...rest }) {
      return (
        <h2 id={id} className="group" {...rest}>
          {children}
          <a href={`#${id}`} className="ms-2 !text-muted !no-underline opacity-0 transition group-hover:opacity-100 focus:opacity-100" aria-label="Link to this section">
            #
          </a>
        </h2>
      );
    },
    h3({ children, id, node: _node, ...rest }) {
      return (
        <h3 id={id} className="group" {...rest}>
          {children}
          <a href={`#${id}`} className="ms-2 !text-muted !no-underline opacity-0 transition group-hover:opacity-100 focus:opacity-100" aria-label="Link to this section">
            #
          </a>
        </h3>
      );
    },
  };

  return (
    <div className="prose-mme">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug, [rehypeHighlight, { detect: false, ignoreMissing: true }]]}
        components={components}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}

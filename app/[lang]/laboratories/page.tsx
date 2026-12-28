import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { EnglishOnly } from "@/components/EnglishOnly";
import Link from "@/components/i18n";
import { ButtonLink, Callout, Card, DataTable, Kbd, PageHeader, Section } from "@/components/ui";
import { repoFile, site } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, "/laboratories", {
    title: "For laboratories",
    description:
      "What MoukhlijMatExtract does and does not do, what it sends online, where it keeps your files, the systems it runs on, its licence, and how to cite it or report a problem.",
  });
}

const link = "text-accent underline decoration-accent/35 underline-offset-2 hover:decoration-accent";
const list = "mt-4 list-disc space-y-2.5 pl-5 text-[0.95rem] leading-relaxed text-ink-2 marker:text-muted";

const online: React.ReactNode[][] = [
  [<b key="a" className="text-ink">Install MME</b>, "yes", "Python packages and the English language model are downloaded"],
  [<><b className="text-ink">Extract your own PDFs</b>, with <span className="whitespace-nowrap"><Kbd>--offline</Kbd></span></>, "no", "nothing"],
  [<b key="c" className="text-ink">Extract your own PDFs</b>, "yes", <>the DOI, the arXiv number or the title of each paper, to OpenAlex and sometimes Crossref, to complete its title, authors, journal and licence; with it, your contact e-mail and your OpenAlex key, if you saved them. <b className="text-ink">Never the PDF, its text or your values</b></>],
  [<b key="d" className="text-ink">Classify, rank, make a dataset</b>, "no", "nothing"],
  [<><b className="text-ink">Classify or rank</b>, with <span className="whitespace-nowrap"><Kbd>--materials-project</Kbd></span></>, "yes", "the formulas of your materials, to the Materials Project with your own key; for the classification, also to the open crystal database COD, and to any paid one whose key you saved"],
  [<b key="g" className="text-ink">Ask for an AI opinion in the Verify tab</b>, "no", <>nothing: the model runs on your computer, with the program Ollama. Only installing Ollama and downloading a model (3 to 20 GB) use the internet. This option is off until you turn it on</>],
  [<b key="e" className="text-ink">Draw papers to measure the accuracy</b>, "sometimes", <>if a PDF of the web search was deleted since its extraction, its DOI and your contact e-mail, to the legal sources that hold it. With <Kbd>--no-download</Kbd>, nothing</>],
  [<b key="f" className="text-ink">Search the web for papers</b>, "yes", "your keywords and DOIs, to the search services you chose; then requests for the papers, to the sites that hold them. Your contact e-mail goes with every one of these requests"],
];

export default async function LaboratoriesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <EnglishOnly lang={lang}>
    <>
      <PageHeader
        eyebrow="For laboratories"
        title="Before you use MME in your laboratory"
        lead="What it does, what it does not do, what leaves your computer, and under which licence. MME is free, and it runs on an ordinary computer: there is no account and no MME server."
      />

      <Section id="does" title="What it does, and what it does not do">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h3 className="font-display text-xl text-ink">It does</h3>
            <ul className={list}>
              <li>read papers (PDF) on solid electrolytes, cathodes and anodes;</li>
              <li>extract activation energies, ionic and electronic conductivities and diffusion coefficients;</li>
              <li>link each value to its page, sentence, table or figure caption;</li>
              <li>search the literature and download legal open copies, if you ask;</li>
              <li>classify the materials, rank them, and make datasets for machine learning;</li>
              <li>show each value beside its page, so that you can check it.</li>
            </ul>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">It does not</h3>
            <ul className={list}>
              <li>replace reading the paper: <Link href="/validation" className={link}>many records contain an error</Link>;</li>
              <li>read values from plots by itself. You can read an Arrhenius plot with its help, point by point;</li>
              <li>read papers in languages other than English;</li>
              <li>read a table printed as an image, or one whose rows run together in the PDF;</li>
              <li>use shadow libraries, or get around a publisher’s refusal;</li>
              <li>change or delete your PDFs.</li>
            </ul>
          </Card>
        </div>
        <p className="mt-6 text-[0.95rem] text-ink-2">
          The full list, with measurements: <Link href="/docs/limitations" className={link}>known limitations</Link>.
        </p>
      </Section>

      <Section
        id="online"
        title="What goes online, and what stays on your computer"
        lead="Your PDFs, their text and the values extracted from them stay on your computer. Some steps do contact other services. Here is what each one sends."
        className="border-t border-rule"
      >
        <DataTable head={["When you…", "Goes online?", "What is sent"]} rows={online} />
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Callout tone="good" title="To work fully offline">
            Once MME is installed, add <Kbd>--offline</Kbd> to <Kbd>mme-local</Kbd>, or set <Kbd>MME_OFFLINE=1</Kbd> on the
            computer. Your papers are then extracted without any connection; only their description is less complete.
          </Callout>
          <Callout tone="warn" title="Your e-mail is visible in web searches">
            The web search needs a contact e-mail: one of its services, Unpaywall, asks for it. MME writes it in the header of
            every request of the search, so each site it contacts can see it. Use a professional address.
          </Callout>
        </div>
        <ul className={`${list} max-w-3xl`}>
          <li>Your e-mail and your API keys are kept in one file on your computer, <Kbd>~/MoukhlijMatExtract/.env</Kbd>. Every key is optional.</li>
          <li>If a request of the web search fails, MME tests the connection by contacting Google, Cloudflare or Baidu.</li>
          <li>When MME stops with an error, it saves a report on your computer. Nothing is sent: you choose whether to share it.</li>
          <li>A paper’s DOI button opens the publisher’s page in your browser.</li>
        </ul>
      </Section>

      <Section
        id="files"
        title="Where files are kept"
        lead="Everything is in one folder of your home folder. Copy it to make a backup."
        className="border-t border-rule"
      >
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <pre tabIndex={0} className="overflow-x-auto rounded-[20px] bg-surface p-5 font-mono text-[0.78rem] leading-[1.8] text-ink-2 shadow-[var(--shadow)]">{`~/MoukhlijMatExtract/
├── .env                          your e-mail and API keys
├── configs/                      job files of the web search: electrolyte/, cathode/, anode/
├── LocalExtraction/papers/       ← your own PDFs
├── LocalExtraction/local_output/ values of your PDFs
├── WebScraping/papers/           PDFs downloaded by MME
├── WebScraping/web_output/       values of these PDFs
├── Classification/               the families
├── SelectingTopMaterial/results/ the ranking
├── Ready for ML/                 datasets for machine learning
├── Verification/                 your checks by hand
├── AI opinions/                  answers of the AI model, if you use it
├── Evaluation/                   accuracy measurements
└── logs/                         error reports`}</pre>
          <ul className="list-disc space-y-3 pl-5 text-[0.95rem] leading-relaxed text-ink-2 marker:text-muted">
            <li>Each database comes as CSV, Excel and JSON, so you can use it without MME.</li>
            <li>The checks made by hand are kept apart. Rebuilding a database does not lose them.</li>
            <li>Before you share the folder, take out <Kbd>.env</Kbd>: it holds your keys. Take out the PDFs too, unless their licence lets you share them.</li>
            <li>The extracted tables contain sentences of the papers. These keep the licence of the paper.</li>
          </ul>
        </div>
      </Section>

      <Section id="systems" title="Which computers it runs on" className="border-t border-rule">
        <DataTable
          head={["System", "Python", "How it was tested"]}
          rows={[
            [<b key="m" className="text-ink">macOS</b>, "3.13", "used daily, and by automatic tests"],
            [<b key="l" className="text-ink">Linux (Ubuntu)</b>, "3.11, 3.12, 3.13", "by automatic tests, windows included"],
            [<b key="w" className="text-ink">Windows</b>, "3.13", "by automatic tests, windows included"],
          ]}
        />
        <p className="mt-5 max-w-3xl text-[0.95rem] leading-relaxed text-ink-2">
          The commands, the windows and the files are the same on the three systems. Other Linux distributions have not been tried.
          MME also needs Tesseract to read scanned pages, and Tk to draw its windows.{" "}
          <Link href="/get-started" className={link}>Install it in a few steps</Link>.
        </p>
      </Section>

      <Section
        id="licence"
        title="The licence: AGPL-3.0"
        lead="MME is free software, under the GNU Affero General Public License, version 3 or later, with the additional terms of its NOTICE file. In short:"
        className="border-t border-rule"
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h3 className="font-display text-xl text-ink">If you use it as it is</h3>
            <ul className={list}>
              <li>You may use it for any purpose, on as many computers as you like, and copy it.</li>
              <li>The licence covers the program, not your results. Your database is yours; the sentences quoted in it keep the licence of their paper.</li>
              <li>It comes without any warranty.</li>
            </ul>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">If you change it</h3>
            <ul className={list}>
              <li>Share your source code, under the same licence, with everyone you let use it, over a network included.</li>
              <li>Keep the NOTICE file, the copyright, the author’s name and CITATION.cff.</li>
              <li>Say clearly that it is modified, by whom and when. Do not call it MoukhlijMatExtract or MME.</li>
              <li>Say in your results that the program was modified.</li>
            </ul>
          </Card>
        </div>
        <p className="mt-6 max-w-3xl text-[0.95rem] leading-relaxed text-ink-2">
          This is a summary. The texts that count are <a className={link} href={repoFile("LICENSE")}>LICENSE</a> and{" "}
          <a className={link} href={repoFile("NOTICE")}>NOTICE</a>.
        </p>
      </Section>

      <Section id="cite" title="Cite it, report a problem, contribute" className="border-t border-rule">
        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <h3 className="font-display text-xl text-ink">Cite it</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">
              If MME helps your research, please cite it, with its version ({site.version}). Cite also the papers your values come
              from.
            </p>
            <p className="mt-4"><Link href="/cite" className={link}>Copy the citation (BibTeX, APA)</Link></p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">Report a problem</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">
              Open a <a className={link} href={`${site.repo}/issues`}>GitHub issue</a>: what you ran, what you expected, what happened,
              and a short example. If MME stopped with an error, add the report saved in <Kbd>~/MoukhlijMatExtract/logs/</Kbd>.
            </p>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">
              GitHub issues are public. For anything sensitive, write to{" "}
              <a className={`${link} break-words`} href={`mailto:${site.author.email}`}>{site.author.email}</a>.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-xl text-ink">Contribute</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">
              Bug reports, suggestions and questions are welcome. A value that MME reads wrongly, with the paper’s DOI, is a useful
              report.
            </p>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">
              Changes to the code are not accepted: only the author changes the official version.{" "}
              <a className={link} href={repoFile("CONTRIBUTING.md")}>How to contribute</a>.
            </p>
          </Card>
        </div>
        <div className="mt-10">
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/get-started">Your first results in 10 minutes</ButtonLink>
            <ButtonLink href="/validation" variant="secondary">How accurate is it?</ButtonLink>
          </div>
        </div>
      </Section>
    </>
    </EnglishOnly>
  );
}

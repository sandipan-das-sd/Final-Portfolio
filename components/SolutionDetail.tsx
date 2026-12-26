import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  MoveRight,
  Sparkles,
  Route,
  WandSparkles,
  ChartNoAxesCombined,
  Boxes,
} from "lucide-react";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import { ProcessCarousel } from "@/components/ProcessCarousel";
import type { SolutionPage } from "@/lib/solutions";

export function SolutionDetail({
  item,
  section,
  related,
}: {
  item: SolutionPage;
  section: "automation" | "industries" | "hire";
  related: SolutionPage[];
}) {
  const hire = section === "hire";
  const sectionName =
    section === "automation"
      ? "Automation"
      : section === "industries"
        ? "Industries"
        : "Roles";
  const backLabel = hire ? "All roles" : `All ${sectionName.toLowerCase()}`;
  return (
    <main className="solution-shell">
      <Header />
      <article>
        <header className="solution-hero">
          <div className="solution-orbit" aria-hidden="true">
            <i />
            <i />
            <i />
            <Sparkles />
          </div>
          <Link href={`/${section}`}>
            <ArrowLeft /> {backLabel}
          </Link>
          <p className="eyebrow">
            <i /> {item.eyebrow}
          </p>
          <h1>{item.title}</h1>
          <p>{item.intro}</p>
          <div>
            <Link className="button lime" href="/#contact">
              {hire ? "Hire me" : "Book a free consultation"} <ArrowUpRight />
            </Link>
            <a className="under-link" href="mailto:dsandipan3002@gmail.com">
              Email directly <ArrowUpRight />
            </a>
          </div>
        </header>
        <section className="solution-outcomes">
          <div className="outcome-intro">
            <p className="section-label">Designed for results</p>
            <h2>Improvements your team can feel every day.</h2>
            <p>
              Each feature is connected to a practical outcome: clearer work,
              fewer repetitive steps and better visibility for the people making
              decisions.
            </p>
          </div>
          <div>
            {item.outcomes.map((outcome, index) => {
              const Icon =
                [Route, WandSparkles, ChartNoAxesCombined][index] || Check;
              return (
                <article
                  key={outcome}
                  style={
                    {
                      "--outcome-delay": `${index * 90}ms`,
                    } as React.CSSProperties
                  }
                >
                  <span>0{index + 1}</span>
                  <Icon />
                  <b>{outcome}</b>
                  <p>
                    {index === 0
                      ? "Create one connected journey across people, information and actions."
                      : index === 1
                        ? "Remove avoidable handoffs so the team can focus on higher-value work."
                        : "Make progress, exceptions and next steps easier to understand."}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
        <section className="solution-capabilities">
          <div>
            <p className="section-label">
              {hire ? "What I bring to the role" : "What we can build"}
            </p>
            <h2>
              {hire
                ? "Skills matched to the role."
                : "Technology shaped around the workflow."}
            </h2>
            <p>{item.description}</p>
          </div>
          <div className="capability-cards">
            {item.capabilities.map((capability, index) => (
              <article key={capability}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{capability}</h3>
                <MoveRight />
              </article>
            ))}
          </div>
        </section>
        <section className="solution-process">
          <div>
            <p className="section-label">
              {hire ? "How we'd start working together" : "A clear delivery path"}
            </p>
            <h2>
              {hire
                ? "From first contact to day one."
                : "From discovery to a working system."}
            </h2>
            <p>
              {hire
                ? "Follow each stage as the conversation moves from a quick intro to you having me on the team."
                : "Follow each stage as the plan moves from understanding the problem to a supported release."}
            </p>
          </div>
          <ProcessCarousel steps={item.process.map((title) => ({ title }))} />
        </section>
        <section className="solution-tools">
          <div>
            <p className="section-label">Relevant toolkit</p>
            <h2>The right tools, chosen for the job.</h2>
            <p>
              A focused stack selected around reliability, maintainability and
              your existing systems.
            </p>
          </div>
          <div>
            {item.technologies.map((tool) => (
              <span key={tool}>
                <Boxes />
                {tool}
              </span>
            ))}
          </div>
        </section>
        <section className="solution-faq">
          <div>
            <p className="section-label">Questions, answered</p>
            <h2>Good to know.</h2>
          </div>
          <div>
            {item.faqs.map((faq) => (
              <details key={faq.question}>
                <summary>
                  {faq.question}
                  <span>+</span>
                </summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="solution-proof">
          <div>
            <p className="section-label">Work, not just words</p>
            <h2>See how ideas become useful products.</h2>
            <p>
              Explore real applications across education, healthcare, enterprise
              operations, mobile experiences and AI.
            </p>
          </div>
          <Link href="/#work">
            Explore case studies <ArrowUpRight />
          </Link>
        </section>
        <section className="related-solutions">
          <div>
            <p className="section-label">Explore next</p>
            <h2>{hire ? "Related roles." : "Related solutions."}</h2>
          </div>
          <div>
            {related.map((next) => (
              <Link href={`/${section}/${next.slug}`} key={next.slug}>
                <span>{next.eyebrow}</span>
                <h3>{next.title}</h3>
                <ArrowUpRight />
              </Link>
            ))}
          </div>
        </section>
        <section className="solution-cta">
          <p>
            {hire
              ? "Looking for a developer to join your team or project?"
              : "Have a workflow that needs attention?"}
          </p>
          <h2>
            {hire ? (
              <>
                Let&apos;s talk about the role,
                <br />
                timeline and next steps.
              </>
            ) : (
              <>
                Let&apos;s make it simpler,
                <br />
                faster and connected.
              </>
            )}
          </h2>
          <Link href="/#contact">
            Start a conversation <ArrowUpRight />
          </Link>
        </section>
      </article>
      <SiteFooter />
    </main>
  );
}

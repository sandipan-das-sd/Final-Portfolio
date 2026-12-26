import Link from "next/link";
import { ArrowUpRight, Boxes, BriefcaseBusiness, Workflow } from "lucide-react";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import type { SolutionPage } from "@/lib/solutions";

export function SolutionIndex({
  type,
  items,
}: {
  type: "automation" | "industries" | "hire";
  items: SolutionPage[];
}) {
  const automation = type === "automation";
  const hire = type === "hire";
  return (
    <main className="solution-shell">
      <Header />
      <header className="solution-index-hero">
        <span>
          {hire ? <BriefcaseBusiness /> : automation ? <Workflow /> : <Boxes />}
        </span>
        <p className="eyebrow">
          <i />{" "}
          {hire
            ? "Open to work"
            : automation
              ? "Connected business systems"
              : "Industry-specific software"}
        </p>
        <h1>
          {hire ? (
            <>
              Hire me for the role
              <br />
              <em>you&apos;re looking to fill.</em>
            </>
          ) : automation ? (
            <>
              Less manual work.
              <br />
              <em>Better operations.</em>
            </>
          ) : (
            <>
              Smart technology.
              <br />
              <em>Built for your industry.</em>
            </>
          )}
        </h1>
        <p>
          {hire
            ? "Open to full-time roles, contract-based engagements and freelance projects — pick the role closest to your need and see how I can help."
            : automation
              ? "Automation, ERP, AI and integrations designed around the way your business actually works."
              : "Practical software that starts with your users, operating constraints and measurable outcomes."}
        </p>
      </header>
      <section className="solution-index-cards">
        {items.map((item, index) => (
          <Link href={`/${type}/${item.slug}`} key={item.slug}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <h2>{item.title}</h2>
            <p>{item.description}</p>
            <b>
              {hire ? "See the role" : "Explore solution"} <ArrowUpRight />
            </b>
          </Link>
        ))}
      </section>
      <section className="solution-cta">
        <p>{hire ? "Have a role or project in mind?" : "Not sure where to begin?"}</p>
        <h2>
          {hire ? (
            <>
              Let&apos;s talk about the role,
              <br />
              timeline and next steps.
            </>
          ) : (
            <>
              Start with the problem.
              <br />
              We&apos;ll map the solution.
            </>
          )}
        </h2>
        <Link href="/#contact">
          {hire ? "Start a conversation" : "Book a free consultation"}{" "}
          <ArrowUpRight />
        </Link>
      </section>
      <SiteFooter />
    </main>
  );
}

import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/Header";
import { ProjectSlider } from "@/components/ProjectSlider";
import { ContactForm } from "@/components/ContactForm";
import { LeadChatbot } from "@/components/LeadChatbot";
import { ProcessCarousel } from "@/components/ProcessCarousel";
import { MotionLayer } from "@/components/MotionLayer";
import { getResumeUrl, listProjects } from "@/lib/portfolio";
import { automationPages, industryPages } from "@/lib/solutions";
import { rolePages } from "@/lib/roles";
import {
  ArrowDown,
  ArrowUpRight,
  Award,
  Bot,
  Braces,
  BrainCircuit,
  BriefcaseBusiness,
  Check,
  Database,
  MessageSquare,
  Search,
  Sparkles,
  CloudCog,
  Code2,
  Download,
  Github,
  GraduationCap,
  Layers3,
  Linkedin,
  Mail,
  Package,
  ServerCog,
  Smartphone,
  Workflow,
  Factory,
  Leaf,
  Wheat,
  Pill,
  Truck,
  ShoppingBag,
  School,
  Gauge,
  PlugZap,
  BarChart3,
  Quote,
  Star,
} from "lucide-react";
import { FaAws, FaCss3Alt, FaHtml5, FaJava } from "react-icons/fa";
import {
  SiDocker,
  SiExpress,
  SiFiverr,
  SiGit,
  SiJavascript,
  SiMongodb,
  SiMysql,
  SiNginx,
  SiNodedotjs,
  SiPm2,
  SiPostgresql,
  SiReact,
  SiRedux,
  SiSap,
  SiSpringboot,
} from "react-icons/si";

const services = [
  {
    icon: Code2,
    title: "Full-stack products",
    text: "Responsive React experiences backed by secure Node.js or Spring Boot APIs.",
    href: "/services/full-stack-development",
  },
  {
    icon: ServerCog,
    title: "Business websites",
    text: "Fast, responsive websites with clear conversion paths and technical SEO foundations.",
    href: "/services/website-development-kolkata",
  },
  {
    icon: Smartphone,
    title: "Mobile applications",
    text: "Cross-platform React Native products with notifications, payments and cloud services.",
    href: "/services/mobile-app-development",
  },
  {
    icon: BrainCircuit,
    title: "AI applications",
    text: "RAG, LangGraph agents, vector search and useful LLM-powered product workflows.",
    href: "/services/ai-ml-development",
  },
  {
    icon: Workflow,
    title: "SAP ABAP",
    text: "Open SQL, Data Dictionary objects, reports, modularization, CRUD and debugging.",
    href: "/services/sap-abap-development",
  },
  {
    icon: Layers3,
    title: "SAP integrations",
    text: "Technical MII, FICO and MM support for defined enterprise requirements.",
    href: "/services/sap-mii-integration",
  },
];

const automationServices = [
  {
    icon: Workflow,
    title: "n8n workflow automation",
    text: "Connect forms, CRMs, email, spreadsheets and APIs to remove repetitive work.",
  },
  {
    icon: Gauge,
    title: "Custom ERP systems",
    text: "Role-based operations, inventory, orders, reporting and approvals in one system.",
  },
  {
    icon: Bot,
    title: "AI assistants & agents",
    text: "Grounded chatbots, document search and practical AI workflows connected to your data.",
  },
  {
    icon: PlugZap,
    title: "System integrations",
    text: "Reliable data flow between SAP, internal software, third-party tools and cloud services.",
  },
  {
    icon: BarChart3,
    title: "Dashboards & analytics",
    text: "Turn scattered operational data into clear, decision-ready views and alerts.",
  },
  {
    icon: CloudCog,
    title: "Cloud & deployment",
    text: "Secure deployment, databases, monitoring and scalable application infrastructure.",
  },
];

const industries = [
  {
    icon: Factory,
    name: "Manufacturing",
    detail: "Production, inventory and plant workflows",
  },
  {
    icon: Leaf,
    name: "Tea industry",
    detail: "Garden, factory and supply visibility",
  },
  {
    icon: Wheat,
    name: "Food processing",
    detail: "Batch, quality and dispatch systems",
  },
  {
    icon: Pill,
    name: "Pharmaceuticals",
    detail: "Controlled operations and traceability",
  },
  {
    icon: Truck,
    name: "Logistics",
    detail: "Fleet, shipment and delivery workflows",
  },
  {
    icon: ShoppingBag,
    name: "Retail",
    detail: "Orders, stock and customer operations",
  },
  {
    icon: School,
    name: "Education",
    detail: "Learning, assessment and administration",
  },
];

const hireRoles = [
  {
    icon: Code2,
    title: "Full-Stack Developer",
    text: "React, Next.js, Node.js and Spring Boot APIs for complete products.",
  },
  {
    icon: Database,
    title: "MERN Stack Developer",
    text: "React, Node.js, Express and MongoDB with real-time features.",
  },
  {
    icon: Smartphone,
    title: "React Native Developer",
    text: "Cross-platform mobile apps with payments, notifications and APIs.",
  },
  {
    icon: Workflow,
    title: "SAP ABAP Developer",
    text: "Reports, Data Dictionary objects, CRUD programs and CPI/MII support.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Freelance Software Developer",
    text: "Web, mobile and backend projects from requirements to deployment.",
  },
];

const process = [
  {
    title: "Discover the business problem",
    text: "Clarify the goal, bottlenecks and result that matters.",
  },
  {
    title: "Map users, data and workflows",
    text: "Understand who does what, with which information and tools.",
  },
  {
    title: "Design, build and test",
    text: "Deliver working milestones and validate them with real scenarios.",
  },
  {
    title: "Launch, train and improve",
    text: "Release confidently, support adoption and learn from usage.",
  },
];
const faqs = [
  [
    "Is the consultation really free?",
    "Yes. The first requirement review is free and helps clarify scope, priorities, risks and the right delivery approach.",
  ],
  [
    "What happens after I submit my requirement?",
    "I review the workflow, technical needs and priorities, then contact you with recommended next steps and a clear delivery plan.",
  ],
  [
    "Can you automate our existing tools with n8n?",
    "Yes. I can connect supported APIs, webhooks, email, databases, spreadsheets and business tools, with monitoring and failure handling.",
  ],
  [
    "How will you contact me?",
    "After reviewing your requirement, I&apos;ll reply directly to the email address you provide.",
  ],
  [
    "Do you build complete enterprise ERP software?",
    "I build scoped custom ERP modules and operational platforms. Large programmes begin with discovery and are delivered in milestones.",
  ],
];

const stack = [
  ["Languages", "Java, JavaScript, HTML, CSS, SQL"],
  ["Front end", "React, React Native, Redux"],
  ["Back end", "Node.js, Express, Spring Boot, REST APIs"],
  ["Data", "MongoDB, PostgreSQL, MySQL"],
  ["Cloud & tools", "AWS, Docker, Git, PM2, Nginx"],
  ["Enterprise", "SAP ABAP, Open SQL, Data Dictionary"],
];

const techIcons = [
  { name: "Java", Icon: FaJava, color: "#007396" },
  { name: "JavaScript", Icon: SiJavascript, color: "#f0db4f" },
  { name: "HTML5", Icon: FaHtml5, color: "#e34f26" },
  { name: "CSS3", Icon: FaCss3Alt, color: "#1572b6" },
  { name: "React", Icon: SiReact, color: "#61dafb" },
  { name: "Redux", Icon: SiRedux, color: "#764abc" },
  { name: "Node.js", Icon: SiNodedotjs, color: "#339933" },
  { name: "Express", Icon: SiExpress, color: "#4a4a4a" },
  { name: "Spring Boot", Icon: SiSpringboot, color: "#6db33f" },
  { name: "MongoDB", Icon: SiMongodb, color: "#47a248" },
  { name: "PostgreSQL", Icon: SiPostgresql, color: "#4169e1" },
  { name: "MySQL", Icon: SiMysql, color: "#4479a1" },
  { name: "AWS", Icon: FaAws, color: "#ff9900" },
  { name: "Docker", Icon: SiDocker, color: "#2496ed" },
  { name: "Git", Icon: SiGit, color: "#f05032" },
  { name: "PM2", Icon: SiPm2, color: "#2b037a" },
  { name: "Nginx", Icon: SiNginx, color: "#009639" },
  { name: "SAP ABAP", Icon: SiSap, color: "#0faaff" },
];

const skillGroups = [
  {
    name: "Frontend",
    number: "01",
    skills: ["HTML5", "CSS3", "JavaScript", "React", "Redux"],
  },
  {
    name: "Backend",
    number: "02",
    skills: ["Node.js", "Express", "Java", "Spring Boot"],
  },
  {
    name: "Databases",
    number: "03",
    skills: ["MongoDB", "PostgreSQL", "MySQL"],
  },
  {
    name: "Deployment",
    number: "04",
    skills: ["AWS", "Docker", "Nginx", "PM2", "Git"],
  },
  {
    name: "Enterprise",
    number: "05",
    skills: ["SAP ABAP"],
  },
].map((group) => ({
  ...group,
  skills: group.skills.map((name) =>
    techIcons.find((item) => item.name === name)!,
  ),
}));

const sapProjects = [
  [
    "Student Management",
    "CRUD operations, internal tables, Open SQL and filtered reports.",
  ],
  [
    "Employee Records",
    "Dictionary tables, domains, data elements and record management.",
  ],
  [
    "Sales Report Generator",
    "Classical reports, modularization, debugging and testing in ADT.",
  ],
];

const mobileApps = [
  {
    name: "PulpitFill",
    type: "Faith-tech marketplace · iOS",
    description:
      "A role-based mobile marketplace helping churches find trusted preachers, manage requests, coordinate availability and communicate in one product.",
    platforms: ["iPhone", "iPad", "Role-based accounts", "Messaging"],
    images: [
      "/work/pulpitfill-ios-dashboard.webp",
      "/work/pulpitfill-ios-messages.webp",
    ],
    storeLabel: "View on the App Store",
    storeUrl: "https://apps.apple.com/us/app/pulpitfill/id6799709331",
    websiteUrl: "https://pulpitfill.com",
  },
  {
    name: "Gyanoda",
    type: "EdTech learning app · Android",
    description:
      "A mobile learning experience for WBJEE preparation with previous-year questions, step-by-step video solutions, course discovery and doubt support.",
    platforms: ["Android", "Video learning", "Mock tests", "Secure accounts"],
    images: [
      "/work/gyanoda-android-home.webp",
      "/work/gyanoda-android-learning.webp",
    ],
    storeLabel: "Get it on Google Play",
    storeUrl:
      "https://play.google.com/store/apps/details?id=com.gyanodapyq.studybloom24",
    websiteUrl: "https://www.gyanoda.com",
  },
];

export const dynamic = "force-dynamic";

export default async function Home() {
  const [projects, resumeUrl] = await Promise.all([
    listProjects(),
    getResumeUrl(),
  ]);
  return (
    <main>
      <MotionLayer />
      <Header />

      <section className="hero" id="top">
        <div className="hero-grid" />
        <div className="hero-glow" />
        <div className="orbit">
          <span />
          <span />
          <span />
          <div>
            <Braces />
          </div>
        </div>
        <div className="hero-copy">
          <p className="eyebrow">
            <i /> Full Stack Developer · Kolkata
          </p>
          <h1>
            I build digital
            <br />
            <em>systems that work.</em>
          </h1>
          <p className="hero-note">
            From responsive interfaces to scalable APIs, real-time products and
            SAP applications—I turn complex requirements into useful software.
          </p>
          <div className="hero-actions">
            <Link className="button lime" href="/hire">
              Hire Me <ArrowUpRight size={17} />
            </Link>
            <a className="under-link" href="#work">
              Explore my work <ArrowDown size={16} />
            </a>
            <a className="under-link" href="mailto:dsandipan3002@gmail.com">
              dsandipan3002@gmail.com <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
        <div className="hero-stats">
          <span>
            <b>6+</b>Production projects
          </span>
          <span>
            <b>3</b>SAP ABAP builds
          </span>
          <span>
            <b>1st</b>Hackathon prize
          </span>
          <span>
            <b>2026</b>B.Tech graduate
          </span>
        </div>
      </section>

      <section className="intro section" id="about">
        <p className="section-label">01 / Profile</p>
        <div>
          <h2>
            Product-minded.
            <br />
            Backend-strong.
          </h2>
          <p>
            I&apos;m a computer science graduate with hands-on freelance and
            independent project experience across full-stack engineering,
            scalable backend systems and SAP ABAP. I enjoy owning a product from
            its data model and API to the final interface people use, and I
            pick up new tools, frameworks and domains fast.
          </p>
          <p>
            <b>Currently open to work</b> — full-time, contract-based and
            freelance roles.
          </p>
          <Link className="under-link" href="/hire">
            See the roles I&apos;m best suited for <ArrowUpRight size={14} />
          </Link>
          <div className="socials">
            <a
              href="https://github.com/sandipan-das-sd"
              target="_blank"
              rel="noreferrer"
            >
              <Github size={18} /> GitHub <ArrowUpRight size={14} />
            </a>
            <a
              href="https://linkedin.com/in/sandipan-das-13968b1b0"
              target="_blank"
              rel="noreferrer"
            >
              <Linkedin size={18} /> LinkedIn <ArrowUpRight size={14} />
            </a>
            <a
              href="https://leetcode.com/u/sandipanbabu/"
              target="_blank"
              rel="noreferrer"
            >
              <Code2 size={18} /> LeetCode <ArrowUpRight size={14} />
            </a>
            <a
              href="https://www.fiverr.com/s/50AWaV6plse"
              target="_blank"
              rel="noreferrer"
            >
              <SiFiverr size={18} /> Fiverr <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
        <figure className="profile-portrait">
          <div className="portrait-ring" aria-hidden="true">
            <span>React</span>
            <span>Node</span>
            <span>ABAP</span>
          </div>
          <div className="portrait-frame">
            <Image
              src="/generated/sandipan-professional-portrait-v2.png"
              alt="Sandipan Das, Full Stack and SAP ABAP Developer"
              fill
              priority
              sizes="(max-width: 850px) 72vw, 26vw"
            />
          </div>
          <figcaption>
            <i />
            <span>
              <b>Open to work</b>
              <small>Full-time · Contract · Freelance — remote &amp; hybrid</small>
            </span>
          </figcaption>
        </figure>
      </section>

      <section className="services section" id="services">
        <div className="section-head">
          <div>
            <p className="section-label">02 / What I do</p>
            <h2>
              Ideas, engineered
              <br />
              end to end.
            </h2>
          </div>
          <p>
            I combine product thinking with hands-on development to take useful
            software from concept to deployment.
          </p>
        </div>
        <div className="service-grid">
          {services.map((service, index) => (
            <a href={service.href} key={service.title}>
              <span>0{index + 1}</span>
              <service.icon />
              <h3>{service.title}</h3>
              <p>{service.text}</p>
              <ArrowUpRight />
            </a>
          ))}
        </div>
      </section>

      <section className="automation section" id="automation">
        <div className="section-head">
          <div>
            <p className="section-label">03 / Business automation</p>
            <h2>
              Less manual work.
              <br />
              Better operations.
            </h2>
          </div>
          <p>
            From n8n automations to custom ERP platforms, I design connected
            systems around the way your business actually works.
          </p>
        </div>
        <div className="automation-grid">
          {automationServices.map((item, index) => (
            <Link
              href={`/automation/${automationPages[index].slug}`}
              key={item.title}
            >
              <item.icon />
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <span>
                Explore <ArrowUpRight />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="industries section" id="industries">
        <div className="industry-intro">
          <p className="section-label">Industry-specific solutions</p>
          <h2>Smart technology for solving industry problems.</h2>
          <p>
            Software is most useful when it understands the workflow behind the
            screen. Each engagement starts with your users, operational
            constraints and measurable outcome.
          </p>
          <a className="button lime" href="#contact">
            Book a free consultation <ArrowUpRight size={17} />
          </a>
        </div>
        <div className="industry-grid">
          {industries.map((item, index) => (
            <Link
              href={`/industries/${industryPages[index].slug}`}
              key={item.name}
            >
              <item.icon />
              <span>
                <b>{item.name}</b>
                <small>{item.detail}</small>
              </span>
              <ArrowUpRight />
            </Link>
          ))}
        </div>
      </section>

      <section className="work section" id="work">
        <div className="section-head">
          <div>
            <p className="section-label">04 / Selected work</p>
            <h2>
              Built to solve
              <br />
              real problems.
            </h2>
          </div>
          <p>
            Products I&apos;ve built across AI, healthcare, community, fintech,
            enterprise, communication and travel.
          </p>
          <div className="resume-actions">
            <a
              href="/documents/Sandipan-Das-Project-Portfolio.pdf"
              target="_blank"
              rel="noreferrer"
            >
              View project portfolio (PDF) <ArrowUpRight />
            </a>
            <a
              className="resume-download-button"
              href="/documents/Sandipan-Das-Project-Portfolio.pdf"
              download
            >
              <Download /> Download PDF
            </a>
          </div>
        </div>
        <ProjectSlider projects={projects} />
      </section>

      <section className="mobile-work section" id="mobile-work">
        <div className="section-head">
          <div>
            <p className="section-label">04 / Mobile products</p>
            <h2>
              Apps built for
              <br />
              the small screen.
            </h2>
          </div>
          <p>
            Production mobile experiences spanning community marketplaces and
            exam preparation, available through verified public store listings.
          </p>
        </div>
        <div className="mobile-app-grid">
          {mobileApps.map((app) => (
            <article className="mobile-app-card" key={app.name}>
              <div className="mobile-app-visual">
                <div className="phone-shot phone-shot-primary">
                  <Image
                    src={app.images[0]}
                    alt={`${app.name} mobile application screen`}
                    fill
                    sizes="(max-width: 700px) 58vw, 24vw"
                  />
                </div>
                <div className="phone-shot phone-shot-secondary">
                  <Image
                    src={app.images[1]}
                    alt={`${app.name} secondary mobile application screen`}
                    fill
                    sizes="(max-width: 700px) 42vw, 18vw"
                  />
                </div>
                <span className="mobile-platform-orbit">
                  {app.name === "PulpitFill" ? "iOS" : "Android"}
                </span>
              </div>
              <div className="mobile-app-copy">
                <p>{app.type}</p>
                <h3>{app.name}</h3>
                <div className="mobile-tags">
                  {app.platforms.map((platform) => (
                    <span key={platform}>{platform}</span>
                  ))}
                </div>
                <p>{app.description}</p>
                <div className="mobile-app-links">
                  <a href={app.storeUrl} target="_blank" rel="noreferrer">
                    {app.storeLabel} <ArrowUpRight />
                  </a>
                  <a href={app.websiteUrl} target="_blank" rel="noreferrer">
                    Visit website <ArrowUpRight />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="oss-feature section" id="open-source">
        <div className="oss-copy">
          <p className="eyebrow">
            <i /> Featured open source
          </p>
          <div className="oss-title">
            <span>
              <Package />
            </span>
            <h2>
              LaTeX Content
              <br />
              Renderer.
            </h2>
          </div>
          <p>
            A universal npm package I built to render mathematics, chemistry,
            molecular structures and scientific content across web and mobile
            applications—with safe output for streamed AI responses.
          </p>
          <div className="oss-pills">
            <span>TypeScript</span>
            <span>MathJax 3</span>
            <span>SMILES</span>
            <span>React Native</span>
            <span>MIT</span>
          </div>
          <div className="oss-links">
            <a
              className="button lime"
              href="/open-source/latex-content-renderer"
            >
              Explore the package <ArrowUpRight />
            </a>
            <a
              href="https://www.npmjs.com/package/latex-content-renderer"
              target="_blank"
              rel="noreferrer"
            >
              npm <ArrowUpRight />
            </a>
            <a
              href="https://github.com/sandipan-das-sd/latex-content-renderer"
              target="_blank"
              rel="noreferrer"
            >
              <Github /> GitHub <ArrowUpRight />
            </a>
          </div>
        </div>
        <div
          className="oss-terminal"
          aria-label="latex-content-renderer installation and React example"
        >
          <div className="oss-terminal-bar">
            <span>
              <i />
              <i />
              <i />
            </span>
            <b>quick-start.tsx</b>
            <small>v1.1.3</small>
          </div>
          <pre>
            <code>
              <em>$</em> npm install latex-content-renderer{"\n\n"}
              <strong>import</strong> &#123; SciContent &#125;{" "}
              <strong>from</strong>
              {"\n"} <mark>&apos;latex-content-renderer&apos;</mark>;{"\n\n"}
              <strong>export default function</strong> Science() &#123;{"\n"}{" "}
              <strong>return</strong> &lt;SciContent{"\n"} content=&#123;
              <mark>&quot;E = mc² · H₂O · CCO&quot;</mark>&#125;{"\n"} /&gt;;
              {"\n"}&#125;
            </code>
          </pre>
          <div className="oss-output">
            <span>Rendered output</span>
            <b>
              E = mc<sup>2</sup>
            </b>
            <i>
              H<sub>2</sub>O
            </i>
            <svg
              viewBox="0 0 120 50"
              aria-label="Simple molecular structure illustration"
            >
              <path d="M10 25h25l15-18 20 18 20-18 20 18" />
              <circle cx="10" cy="25" r="4" />
              <circle cx="110" cy="25" r="4" />
            </svg>
          </div>
        </div>
      </section>

      <section className="skills section" id="skills">
        <div className="skills-copy">
          <p className="section-label">05 / Toolkit</p>
          <h2>
            One developer,
            <br />
            across the stack.
          </h2>
          <p>
            Comfortable moving between interface details, server architecture,
            data and deployment.
          </p>
        </div>
        <div className="skill-groups" aria-label="Technologies by discipline">
          {skillGroups.map((group, groupIndex) => (
            <article
              className="skill-group"
              key={group.name}
              style={{ "--group-index": groupIndex } as CSSProperties}
            >
              <header>
                <span>{group.number}</span>
                <h3>{group.name}</h3>
                <ArrowUpRight aria-hidden="true" />
              </header>
              <div>
                {group.skills.map(({ name, Icon, color }) => (
                  <span
                    className="skill-chip"
                    key={name}
                    style={{ "--brand": color } as CSSProperties}
                  >
                    <Icon aria-hidden="true" />
                    {name}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
        <div className="tech-marquee">
          <div>
            {[
              ...stack.flatMap((item) => item[1].split(", ")),
              ...stack.flatMap((item) => item[1].split(", ")),
            ].map((tech, i) => (
              <span key={`${tech}-${i}`}>
                {tech} <i>✦</i>
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="ai-practice section">
        <div className="ai-copy">
          <p className="eyebrow">
            <i /> AI engineering
          </p>
          <h2>
            Intelligence,
            <br />
            grounded in data.
          </h2>
          <p>
            I build practical LLM workflows that connect models with trusted
            knowledge, tools and production applications.
          </p>
          <div className="ai-tags">
            {[
              "LangChain",
              "LangGraph",
              "RAG",
              "Vector databases",
              "LLM APIs",
              "Embeddings",
              "AI agents",
              "Prompt engineering",
            ].map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
        <div
          className="ai-flow"
          aria-label="Animated retrieval augmented generation workflow"
        >
          <div className="flow-top">
            <span>
              <i />
              <i />
              <i />
            </span>
            <b>rag_pipeline.graph</b>
            <small>Live workflow</small>
          </div>
          <div className="flow-canvas">
            <svg
              viewBox="0 0 660 430"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path className="flow-line" d="M118 98 C185 98 180 195 255 195" />
              <path className="flow-line" d="M355 195 C420 195 405 92 480 92" />
              <path
                className="flow-line"
                d="M355 210 C430 210 415 220 480 220"
              />
              <path className="flow-line" d="M535 136 L535 176" />
              <path
                className="flow-line"
                d="M535 264 C535 325 430 330 355 330"
              />
              <path
                className="flow-line"
                d="M255 330 C190 330 190 350 118 350"
              />
              <circle className="flow-particle p1" r="5">
                <animateMotion
                  dur="2.8s"
                  repeatCount="indefinite"
                  path="M118 98 C185 98 180 195 255 195"
                />
              </circle>
              <circle className="flow-particle p2" r="5">
                <animateMotion
                  dur="3.2s"
                  repeatCount="indefinite"
                  path="M355 195 C420 195 405 92 480 92"
                />
              </circle>
              <circle className="flow-particle p3" r="5">
                <animateMotion
                  dur="3s"
                  repeatCount="indefinite"
                  path="M535 264 C535 325 430 330 355 330"
                />
              </circle>
              <circle className="flow-particle p4" r="5">
                <animateMotion
                  dur="2.5s"
                  repeatCount="indefinite"
                  path="M255 330 C190 330 190 350 118 350"
                />
              </circle>
            </svg>
            <div className="flow-node query-node">
              <Search />
              <span>
                <small>Input</small>
                <b>User query</b>
              </span>
            </div>
            <div className="flow-node agent-node">
              <Workflow />
              <span>
                <small>Orchestrate</small>
                <b>LangGraph agent</b>
              </span>
            </div>
            <div className="flow-node vector-node">
              <Database />
              <span>
                <small>Retrieve</small>
                <b>Vector database</b>
              </span>
            </div>
            <div className="flow-node context-node">
              <Sparkles />
              <span>
                <small>Ground</small>
                <b>RAG context</b>
              </span>
            </div>
            <div className="flow-node llm-node">
              <BrainCircuit />
              <span>
                <small>Reason</small>
                <b>LLM response</b>
              </span>
            </div>
            <div className="flow-node answer-node">
              <MessageSquare />
              <span>
                <small>Output</small>
                <b>Grounded answer</b>
              </span>
            </div>
          </div>
          <div className="flow-status">
            <span>
              <i /> Pipeline active
            </span>
            <b>6 connected steps</b>
          </div>
        </div>
      </section>

      <section className="sap section">
        <div className="sap-visual">
          <Image
            src="/generated/sap-enterprise-systems.png"
            alt="Three connected SAP enterprise applications for education, employee records and sales analytics"
            fill
            sizes="(max-width: 850px) 100vw, 50vw"
          />
          <div
            className="code-window"
            aria-label="Animated SAP ABAP code example"
          >
            <div className="code-bar">
              <span>
                <i />
                <i />
                <i />
              </span>
              <b>z_student_manager.abap</b>
              <small>ABAP</small>
            </div>
            <div className="code-body">
              <div className="code-line line-one">
                <em>01</em>
                <code>
                  <strong>REPORT</strong> z_student_manager.
                </code>
              </div>
              <div className="code-line line-two">
                <em>02</em>
                <code>&nbsp;</code>
              </div>
              <div className="code-line line-three">
                <em>03</em>
                <code>
                  <strong>SELECT</strong> * <strong>FROM</strong> zstudents
                </code>
              </div>
              <div className="code-line line-four">
                <em>04</em>
                <code>
                  &nbsp;&nbsp;<strong>INTO TABLE</strong> lt_students.
                </code>
              </div>
              <div className="code-line line-five">
                <em>05</em>
                <code>
                  <strong>IF</strong> sy-subrc = 0.
                </code>
              </div>
              <div className="code-line line-six">
                <em>06</em>
                <code>
                  &nbsp;&nbsp;<mark>WRITE</mark>: / &apos;Records loaded&apos;.
                </code>
              </div>
              <div className="code-line line-seven">
                <em>07</em>
                <code>
                  <strong>ENDIF</strong>.<i className="caret" />
                </code>
              </div>
            </div>
            <div className="code-status">
              <span>✓</span> Build successful <b>3 enterprise systems</b>
            </div>
          </div>
        </div>
        <div className="sap-copy">
          <p className="eyebrow">
            <i /> SAP ABAP practice
          </p>
          <h2>
            Enterprise logic,
            <br />
            built with precision.
          </h2>
          <p>
            Hands-on mini projects in Eclipse ADT covering core ABAP
            development, data modeling, reporting and debugging.
          </p>
          <div className="sap-projects">
            {sapProjects.map(([title, text]) => (
              <div key={title}>
                <Check size={16} />
                <span>
                  <b>{title}</b>
                  <small>{text}</small>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="experience-section section" id="experience">
        <div className="experience-heading">
          <p className="section-label">06 / Experience</p>
          <div className="experience-intro">
            <div>
              <h2>
                Real projects.
                <br />
                Real ownership.
              </h2>
              <p>
                Full-time product development and independent delivery across
                practical software, with clear communication and reliable execution.
              </p>
            </div>
            <div className="experience-stat">
              <b>3+</b>
              <span>Years building software</span>
              <small>
                Full-stack development across professional and independent work
              </small>
            </div>
          </div>
        </div>
        <div className="experience-availability">
          <span>
            <i /> Open to work
          </span>
          <p>
            Open to full-time roles, contract-based engagements and freelance
            opportunities
          </p>
          <ArrowUpRight aria-hidden="true" />
        </div>
        <div className="experience-list">
          <article
            className="experience-card experience-card-current"
            data-role="01"
          >
            <div className="experience-card-top">
              <span className="experience-date">Dec 1 — Dec 21, 2026</span>
              <span className="experience-status">
                <i /> Contract concluded
              </span>
            </div>
            <div className="experience-title">
              <span className="experience-icon">
                <ServerCog />
              </span>
              <div>
                <p>Saprix Infomedia · Remote · Mumbai, Maharashtra, India</p>
                <h3>Full-Stack Developer</h3>
              </div>
            </div>
            <div
              className="experience-platforms"
              aria-label="Technologies used"
            >
              <span>React</span>
              <span>Next.js</span>
              <span>Node.js</span>
              <span>REST APIs</span>
              <span>Databases</span>
              <span>Cloud deployment</span>
            </div>
            <div className="experience-body">
              <p>
                Worked as a full-stack developer from 1 December 2026 to 21
                December 2026, contributing across the development lifecycle
                to build reliable, user-friendly software. (The engagement
                concluded ahead of schedule following the client&apos;s
                project closure and resulting budget constraints, unrelated
                to performance.)
              </p>
              <div className="experience-points">
                <span>
                  <Check /> Develop responsive interfaces and reusable components
                </span>
                <span>
                  <Check /> Build backend services and REST API integrations
                </span>
                <span>
                  <Check /> Work with data models, access controls and business workflows
                </span>
                <span>
                  <Check /> Collaborate across the full product development lifecycle
                </span>
                <span>
                  <Check /> Improve reliability, usability and maintainability
                </span>
              </div>
            </div>
          </article>

          <div className="experience-flow-arrow" aria-hidden="true">
            <span>
              <ArrowUpRight />
            </span>
            <span>
              <ArrowUpRight />
            </span>
            <span>
              <ArrowUpRight />
            </span>
          </div>

          <article
            className="experience-card experience-card-freelance"
            data-role="02"
          >
            <div className="experience-card-top">
              <span className="experience-date">Jan 2024 — Present</span>
              <span className="experience-status">
                <i /> Freelance experience
              </span>
            </div>
            <div className="experience-title">
              <span className="experience-icon">
                <BriefcaseBusiness />
              </span>
              <div>
                <p>Full-stack development</p>
                <h3>Freelance &amp; Independent Software Developer</h3>
              </div>
            </div>
            <div className="experience-platforms" aria-label="Work sources">
              <span>Fiverr</span>
              <span>Upwork</span>
              <span>Local clients</span>
              <span>Remote collaboration</span>
            </div>
            <div className="experience-body">
              <p>
                Built and shipped web, mobile and backend solutions from initial
                requirements through development, testing and deployment. Worked
                directly with stakeholders, translated business needs into
                useful features and improved products through feedback.
              </p>
              <div className="experience-points">
                <span>
                  <Check /> Full-stack web applications
                </span>
                <span>
                  <Check /> React Native mobile products
                </span>
                <span>
                  <Check /> REST APIs &amp; database design
                </span>
                <span>
                  <Check /> Deployment &amp; ongoing support
                </span>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="automation section" id="hire-me">
        <div className="section-head">
          <div>
            <p className="section-label">Open to roles</p>
            <h2>
              Ready to join your team
              <br />
              or your next project.
            </h2>
          </div>
          <p>
            Full-time, contract-based or freelance — I adapt fast to new
            stacks, teams and requirements, and ramp up on live projects
            within days.
          </p>
        </div>
        <div className="automation-grid">
          {hireRoles.map((role, index) => (
            <Link href={`/hire/${rolePages[index].slug}`} key={role.title}>
              <role.icon />
              <h3>{role.title}</h3>
              <p>{role.text}</p>
              <span>
                Explore <ArrowUpRight />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="journey section" id="education">
        <p className="section-label">07 / Education</p>
        <div className="timeline">
          <article data-step="01">
            <span>2015 — 2020</span>
            <GraduationCap />
            <div>
              <h3>Secondary Education</h3>
              <p>Shyamnagar Kanti Chandra High School · WBBSE</p>
              <b>89.5%</b>
            </div>
          </article>
          <div className="education-connector" aria-hidden="true">
            <ArrowDown />
            <ArrowDown />
            <ArrowDown />
          </div>
          <article data-step="02">
            <span>2020 — 2022</span>
            <GraduationCap />
            <div>
              <h3>Higher Secondary · Science</h3>
              <p>Naihati Narendra Vidyaniketan · West Bengal</p>
              <b>83.6%</b>
            </div>
          </article>
          <div className="education-connector" aria-hidden="true">
            <ArrowDown />
            <ArrowDown />
            <ArrowDown />
          </div>
          <article data-step="03">
            <span>2022 — 2026</span>
            <GraduationCap />
            <div>
              <h3>B.Tech in Computer Science</h3>
              <p>Future Institute of Engineering and Management · MAKAUT</p>
              <b>CGPA 7.39 / 10</b>
            </div>
          </article>
          <div className="education-connector" aria-hidden="true">
            <ArrowDown />
            <ArrowDown />
            <ArrowDown />
          </div>
          <article data-step="04">
            <span>2025 — 2026</span>
            <Award />
            <div>
              <h3>Specialised learning</h3>
              <p>
                Cloud Computing with AWS · MERN Full Stack Development · SAP
                ABAP
              </p>
              <div className="certs">
                <a
                  href="https://certificate.ardentsoftware.co.in/generate/136286"
                  target="_blank"
                  rel="noreferrer"
                >
                  AWS ↗
                </a>
                <a
                  href="https://certificate.ardentsoftware.co.in/generate/100044"
                  target="_blank"
                  rel="noreferrer"
                >
                  MERN ↗
                </a>
                <a
                  href="https://udemy-certificate.s3.amazonaws.com/image/UC-ab34d519-8174-40d2-b57b-5a78d8b9217f.jpg"
                  target="_blank"
                  rel="noreferrer"
                >
                  ABAP ↗
                </a>
              </div>
            </div>
          </article>
          <div className="education-connector" aria-hidden="true">
            <ArrowDown />
            <ArrowDown />
            <ArrowDown />
          </div>
          <article data-step="05">
            <span>Achievement</span>
            <BriefcaseBusiness />
            <div>
              <h3>1st Prize · Directrix Hackathon</h3>
              <p>
                Built a C-based college library system with inventory,
                issue/return tracking and fine calculation.
              </p>
              <b>Also participated in Smart India Hackathon</b>
            </div>
          </article>
        </div>
      </section>

      <section className="why-me section" id="why-me">
        <div className="proof-strip" aria-label="Professional highlights">
          <div>
            <b>2.5+</b>
            <span>
              Years building through freelance projects and internship
            </span>
          </div>
          <div>
            <b>3 layers</b>
            <span>Web, mobile and backend delivery capability</span>
          </div>
          <div>
            <b>End to end</b>
            <span>From product idea through production deployment</span>
          </div>
          <div>
            <b>Remote</b>
            <span>Clear collaboration with clients and development teams</span>
          </div>
        </div>

        <div className="why-heading">
          <p className="section-label">08 / Why work with me</p>
          <h2>
            More than code.
            <br />A dependable product partner.
          </h2>
          <p>
            I combine full-stack development, deployment knowledge and business
            understanding to build software that is practical, maintainable and
            ready for real users.
          </p>
        </div>

        <div className="why-grid">
          {[
            {
              icon: Layers3,
              title: "End-to-end ownership",
              text: "From requirements and architecture to development, testing and deployment, I can support the complete product lifecycle.",
            },
            {
              icon: BrainCircuit,
              title: "Business-first thinking",
              text: "I focus on the problem behind a feature so each decision improves usability, efficiency or a meaningful business outcome.",
            },
            {
              icon: MessageSquare,
              title: "Clear communication",
              text: "Straightforward updates, realistic timelines and early visibility into progress without unnecessary technical complexity.",
            },
            {
              icon: Gauge,
              title: "Built for the real world",
              text: "Security, performance, responsiveness, error handling and maintainability are considered from the beginning.",
            },
            {
              icon: Workflow,
              title: "Flexible collaboration",
              text: "Available for full-time remote opportunities, freelance projects and clearly scoped development engagements.",
            },
          ].map(({ icon: Icon, title, text }, index) => (
            <article
              key={title}
              style={{ "--why-index": index } as CSSProperties}
            >
              <span>
                <Icon />
              </span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
              <small>0{index + 1}</small>
            </article>
          ))}
        </div>
      </section>

      <section className="engagement section" id="engagement">
        <div className="engagement-heading">
          <div>
            <p className="section-label">09 / Ways we can work together</p>
            <h2>Choose the right engagement for your goal.</h2>
          </div>
          <p>
            Whether you need a complete product, support for an existing team or
            help automating a business process, we can define a practical way to
            work together.
          </p>
        </div>

        <div className="engagement-grid">
          {[
            {
              icon: BriefcaseBusiness,
              title: "Full-time remote role",
              text: "Join a product or engineering team and contribute across backend development, APIs, databases, deployment and frontend integration.",
              best: "Companies looking for a committed full-stack or backend developer.",
            },
            {
              icon: Package,
              title: "Freelance project",
              text: "Build a website, web application, mobile product, API or internal business system from requirements to deployment.",
              best: "Startups, businesses and founders with a defined product idea.",
            },
            {
              icon: PlugZap,
              title: "Feature development",
              text: "Add a new module, integration, dashboard, payment workflow or automation to an existing application.",
              best: "Teams that need focused development support.",
            },
            {
              icon: ServerCog,
              title: "Maintenance & improvement",
              text: "Fix bugs, improve performance, modernise existing code or support a reliable production deployment.",
              best: "Existing products that need dependable technical attention.",
            },
          ].map(({ icon: Icon, title, text, best }) => (
            <article key={title}>
              <span className="engagement-icon">
                <Icon />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
              <div>
                <b>Best for</b>
                <span>{best}</span>
              </div>
            </article>
          ))}
        </div>

        <div className="expectations">
          <div>
            <p className="eyebrow">
              <i /> What you can expect
            </p>
            <h3>A clear process with visible progress.</h3>
          </div>
          <div className="expectations-list">
            {[
              "Requirement discussion before development begins",
              "Clear scope, priorities and realistic milestones",
              "Responsive interfaces across desktop and mobile",
              "Secure APIs and structured database design",
              "Regular progress updates and working demonstrations",
              "Deployment support and practical documentation",
              "Post-launch fixes and improvement planning",
            ].map((item) => (
              <span key={item}>
                <Check /> {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="fiverr-promo section" id="fiverr">
        <div className="fiverr-promo-icon" aria-hidden="true">
          <SiFiverr />
        </div>
        <div className="fiverr-promo-copy">
          <p className="eyebrow">
            <i /> Also booking through Fiverr
          </p>
          <h2>
            Prefer Fiverr?
            <br />
            Order directly through my gig.
          </h2>
          <p>
            Message me, agree the scope and check out through Fiverr&apos;s
            secure payment and order system — the same hands-on process you
            get everywhere else on this site.
          </p>
          <a
            className="button lime"
            href="https://www.fiverr.com/s/50AWaV6plse"
            target="_blank"
            rel="noreferrer"
          >
            <SiFiverr size={18} /> View my Fiverr gig <ArrowUpRight />
          </a>
        </div>
      </section>

      <section className="reviews section" id="reviews">
        <div className="reviews-heading">
          <div>
            <p className="section-label">10 / Client perspective</p>
            <h2>
              Good work should feel
              <br /> clear to the people using it.
            </h2>
          </div>
          <p>
            These are illustrative review examples showing the kind of feedback
            I aim to earn through reliable delivery, thoughtful communication
            and maintainable software. Verified client testimonials will be
            added as they are approved for publication.
          </p>
        </div>
        <div className="reviews-grid">
          {[
            {
              quote:
                "The biggest difference was the clarity. We always knew what was being built, why it mattered and what would happen next.",
              name: "Project stakeholder",
              context: "Illustrative feedback · Full-stack product",
            },
            {
              quote:
                "The system connected the workflow end to end instead of leaving us with another isolated dashboard or prototype.",
              name: "Operations lead",
              context: "Illustrative feedback · Business automation",
            },
            {
              quote:
                "Thoughtful about edge cases, deployment and the details users notice. The result felt dependable, not just visually complete.",
              name: "Product collaborator",
              context: "Illustrative feedback · Web and mobile experience",
            },
          ].map(({ quote, name, context }) => (
            <article key={name + context}>
              <div className="review-topline">
                <Quote />
                <span>
                  {[1, 2, 3, 4, 5].map((item) => (
                    <Star key={item} />
                  ))}
                </span>
              </div>
              <blockquote>“{quote}”</blockquote>
              <footer>
                <b>{name}</b>
                <span>{context}</span>
              </footer>
            </article>
          ))}
        </div>
      </section>

      <section className="resume section" id="resume">
        <div className="resume-head">
          <div>
            <p className="eyebrow">
              <i /> My résumé
            </p>
            <h2>
              See the complete
              <br />
              résumé right here.
            </h2>
            <p>
              Review my education, technical skills, SAP practice,
              certifications, achievements and complete project experience
              below.
            </p>
          </div>
          <div className="resume-actions">
            <a href={resumeUrl} target="_blank" rel="noreferrer">
              Open full résumé <ArrowUpRight />
            </a>
            <a className="resume-download-button" href={resumeUrl} download>
              <Download /> Download PDF
            </a>
          </div>
        </div>
        <div className="resume-viewer">
          <iframe
            src={`${resumeUrl}#view=FitH&toolbar=1`}
            title="Sandipan Das résumé PDF"
          />
          <div className="resume-mobile-fallback">
            <span>Sandipan Das</span>
            <b>Full Stack Developer</b>
            <p>
              The résumé preview opens best in your browser&apos;s PDF viewer.
            </p>
            <a href={resumeUrl} target="_blank" rel="noreferrer">
              View résumé <ArrowUpRight />
            </a>
          </div>
        </div>
      </section>

      <section className="contact section" id="contact">
        <div>
          <p className="eyebrow">
            <i /> Free consultation
          </p>
          <h2>
            Have a process
            <br />
            worth improving?
          </h2>
          <p className="contact-note">
            Tell me about your workflow, goals and timeline. I&apos;ll review
            your requirements and reply directly by email.
          </p>
        </div>
        <ContactForm />
      </section>

      <section className="delivery section" id="process">
        <div className="delivery-head">
          <p className="section-label">How I work</p>
          <h2>From problem to production, step by step.</h2>
          <p>
            A clear path keeps decisions visible, reduces surprises and turns
            progress into something you can review.
          </p>
        </div>
        <ProcessCarousel steps={process} />
      </section>

      <section className="home-faq section">
        <div>
          <p className="section-label">Frequently asked questions</p>
          <h2>Before we start.</h2>
        </div>
        <div>
          {faqs.map(([question, answer]) => (
            <details key={question}>
              <summary>
                {question}
                <span>+</span>
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-pitch">
            <p className="eyebrow">
              <i /> Open to full-time remote &amp; hybrid opportunities
            </p>
            <h2>
              Let&apos;s turn your
              <br />
              idea into a system.
            </h2>
            <a href="#contact">
              Start a conversation <ArrowUpRight />
            </a>
          </div>
          <div className="footer-links">
            <div>
              <span>Explore</span>
              <a href="#work">Selected work</a>
              <a href="#automation">Automation</a>
              <a href="#industries">Industries</a>
              <Link href="/services">Services</Link>
            </div>
            <div>
              <span>Connect</span>
              <a href="mailto:dsandipan3002@gmail.com">Email</a>
              <a href="tel:+918335019404">Phone</a>
              <a
                href="https://github.com/sandipan-das-sd"
                target="_blank"
                rel="noreferrer"
              >
                GitHub
              </a>
              <a
                href="https://linkedin.com/in/sandipan-das-13968b1b0"
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <a className="brand" href="#top">
            <span>SD</span> Sandipan Das
          </a>
          <p>Full-stack · AI · Automation · SAP</p>
          <small>© 2026 Sandipan Das. Built with care in Kolkata.</small>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
      <LeadChatbot />
    </main>
  );
}

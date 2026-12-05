"use client";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Hand } from "lucide-react";
import { useRef, useState } from "react";
import type { PortfolioProject } from "@/lib/portfolio";
import { projectSlug } from "@/lib/projectCaseStudies";

type PortfolioView = "all" | "mobile" | "web";

const projectProfile = (project: PortfolioProject) => {
  const key = project.title.toLowerCase().replace(/[^a-z0-9]/g, "");
  const profiles: Record<
    string,
    { industry: string; platform: "mobile" | "web" | "hybrid" }
  > = {
    pulpitfill: { industry: "FaithTech", platform: "mobile" },
    gyanoda: { industry: "EdTech", platform: "hybrid" },
    melbuddy: { industry: "SocialTech", platform: "mobile" },
    rijplanner: { industry: "Mobility SaaS", platform: "hybrid" },
    infinitelaundry: { industry: "Business Services", platform: "web" },
    relicatlas: { industry: "HeritageTech", platform: "web" },
    billbnk: { industry: "FinTech", platform: "mobile" },
    geoattendance: { industry: "WorkforceTech", platform: "mobile" },
    emaalertsystem: { industry: "FinTech", platform: "web" },
    sapcpimcpsuite: { industry: "Enterprise", platform: "web" },
    hospitalmanagementsystem: { industry: "HealthTech", platform: "web" },
    aaranya: { industry: "Hospitality", platform: "web" },
    realtimechat: { industry: "Communication", platform: "web" },
  };
  if (profiles[key]) return profiles[key];

  const searchable = `${project.type} ${project.tech.join(" ")}`.toLowerCase();
  const mobile = /mobile|react native|ios|android/.test(searchable);
  const industry = /ai|llm|rag/.test(searchable)
    ? "AI"
    : /sap|enterprise/.test(searchable)
      ? "Enterprise"
      : /fintech|bank|payment/.test(searchable)
        ? "FinTech"
        : /education|learning|edtech/.test(searchable)
          ? "EdTech"
          : "Digital Products";
  return { industry, platform: mobile ? "mobile" : "web" } as const;
};

export function ProjectSlider({ projects }: { projects: PortfolioProject[] }) {
  const [active, setActive] = useState(0);
  const [view, setView] = useState<PortfolioView>("all");
  const [industry, setIndustry] = useState("All industries");
  const touchStart = useRef<number | null>(null);
  const industries = [
    "All industries",
    ...Array.from(
      new Set(projects.map((project) => projectProfile(project).industry)),
    ),
  ];
  const filteredProjects = projects.filter((project) => {
    const profile = projectProfile(project);
    const matchesView =
      view === "all" ||
      profile.platform === view ||
      profile.platform === "hybrid";
    return (
      matchesView &&
      (industry === "All industries" || profile.industry === industry)
    );
  });
  const index = Math.min(active, Math.max(0, filteredProjects.length - 1));
  const move = (direction: number) =>
    setActive(
      (current) =>
        (current + direction + filteredProjects.length) %
        filteredProjects.length,
    );
  const project = filteredProjects[index];
  const profile = project ? projectProfile(project) : null;
  return (
    <div className="portfolio-browser">
      <div className="portfolio-filters">
        <div className="platform-tabs" aria-label="Filter by platform">
          {[
            ["all", "All work"],
            ["mobile", "Mobile apps"],
            ["web", "Web apps & websites"],
          ].map(([value, label]) => (
            <button
              className={view === value ? "active" : ""}
              key={value}
              onClick={() => {
                setView(value as PortfolioView);
                setActive(0);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="industry-tabs" aria-label="Filter by industry">
          {industries.map((item) => (
            <button
              className={industry === item ? "active" : ""}
              key={item}
              onClick={() => {
                setIndustry(item);
                setActive(0);
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {!project || !profile ? (
        <div className="portfolio-empty">
          <p>No projects match these filters.</p>
          <button
            onClick={() => {
              setView("all");
              setIndustry("All industries");
            }}
          >
            Show all work
          </button>
        </div>
      ) : (
        <div
          className="project-slider"
          onTouchStart={(e) => {
            touchStart.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStart.current === null) return;
            const d = e.changedTouches[0].clientX - touchStart.current;
            if (Math.abs(d) > 45) move(d > 0 ? -1 : 1);
            touchStart.current = null;
          }}
        >
          <article className="project-slide" key={project.id}>
            <div className="slide-image">
              <Image
                src={project.image}
                alt={`${project.title} project preview`}
                fill
                priority={index === 0}
                sizes="(max-width: 700px) 92vw, 42vw"
                unoptimized={project.image.startsWith("http")}
              />
              <span>
                {String(index + 1).padStart(2, "0")} /{" "}
                {String(filteredProjects.length).padStart(2, "0")}
              </span>
            </div>
            <div className="slide-copy">
              <div className="project-classification">
                <span>{profile.industry}</span>
                <span>
                  {profile.platform === "hybrid"
                    ? "Mobile + Web"
                    : profile.platform === "mobile"
                      ? "Mobile App"
                      : "Web App / Website"}
                </span>
                {project.title === "RijPlanner" && <b>In development</b>}
              </div>
              <p className="slide-type">{project.type}</p>
              <h3>{project.title}</h3>
              <p>{project.text}</p>
              <div className="tech-tags">
                {project.tech.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
              <a href={`/projects/${projectSlug(project.title)}`}>
                Read case study <ArrowUpRight size={17} />
              </a>
            </div>
          </article>
          <div className="swipe-hint" aria-hidden="true">
            <span>More projects</span>
            <Hand />
            <ArrowRight />
          </div>
          <div className="slider-nav">
            <div>
              {filteredProjects.map((item, i) => (
                <button
                  className={i === index ? "active" : ""}
                  key={item.id}
                  onClick={() => setActive(i)}
                  aria-label={`Show ${item.title}`}
                />
              ))}
            </div>
            <span>
              <button onClick={() => move(-1)} aria-label="Previous project">
                <ArrowLeft />
              </button>
              <button onClick={() => move(1)} aria-label="Next project">
                <ArrowRight />
              </button>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

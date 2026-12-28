"use client";

import {
  ArrowUpRight,
  Award,
  BriefcaseBusiness,
  ChevronDown,
  Code2,
  Database,
  Factory,
  FileText,
  Layers3,
  LayoutGrid,
  Menu,
  Smartphone,
  Sparkles,
  Workflow,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ComponentType } from "react";

type NavChild = {
  label: string;
  href: string;
  icon: ComponentType<{ size?: number }>;
  file?: boolean;
};
type NavItem = { label: string; href: string; children?: NavChild[] };

const navItems: NavItem[] = [
  {
    label: "Work",
    href: "/#work",
    children: [
      { label: "Selected Work", href: "/#work", icon: LayoutGrid },
      { label: "Mobile Products", href: "/#mobile-work", icon: Smartphone },
      { label: "Skills", href: "/#skills", icon: Code2 },
      { label: "Experience", href: "/#experience", icon: BriefcaseBusiness },
    ],
  },
  {
    label: "Services",
    href: "/services",
    children: [
      { label: "All Services", href: "/services", icon: Layers3 },
      { label: "Automation & ERP", href: "/automation", icon: Workflow },
      { label: "Industry Solutions", href: "/industries", icon: Factory },
    ],
  },
  {
    label: "Hire Me",
    href: "/hire",
    children: [
      { label: "Overview", href: "/hire", icon: Sparkles },
      {
        label: "Full-Stack Developer",
        href: "/hire/full-stack-developer-for-hire",
        icon: Code2,
      },
      {
        label: "MERN Stack Developer",
        href: "/hire/mern-stack-developer-for-hire",
        icon: Database,
      },
      {
        label: "React Native Developer",
        href: "/hire/react-native-developer-for-hire",
        icon: Smartphone,
      },
      {
        label: "SAP ABAP Developer",
        href: "/hire/sap-abap-developer-for-hire",
        icon: Workflow,
      },
      {
        label: "Freelance Developer",
        href: "/hire/freelance-software-developer",
        icon: BriefcaseBusiness,
      },
      {
        label: "Project Portfolio (PDF)",
        href: "/documents/Sandipan-Das-Project-Portfolio.pdf",
        icon: FileText,
        file: true,
      },
      { label: "Résumé", href: "/#resume", icon: Award },
    ],
  },
  { label: "Study Notes", href: "/study-notes" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 30);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const clearClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  const scheduleClose = () => {
    clearClose();
    closeTimer.current = setTimeout(() => setOpenMenu(null), 200);
  };
  const openNow = (label: string) => {
    clearClose();
    setOpenMenu(label);
  };

  const navigate = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    setOpen(false);
    setOpenMenu(null);
    if (pathname !== "/" || !href.startsWith("/#")) return;
    const id = href.slice(2);
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    window.history.pushState(null, "", `#${id}`);
    window.requestAnimationFrame(() =>
      target.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  };

  const isHrefActive = (href: string) =>
    pathname === href || (!href.startsWith("/#") && pathname.startsWith(href));
  const isItemActive = (item: NavItem) =>
    isHrefActive(item.href) ||
    (item.children?.some((child) => isHrefActive(child.href)) ?? false);

  return (
    <header
      className={`nav-wrap${scrolled ? " scrolled" : ""}${open ? " menu-open" : ""}`}
    >
      <Link
        className="brand"
        href="/#top"
        onClick={(event) => navigate(event, "/#top")}
      >
        <span>SD</span> Sandipan Das
      </Link>
      <nav className={open ? "open" : ""} aria-label="Primary navigation">
        {navItems.map((item) => (
          <div
            className={`nav-item${item.children && item.children.length > 5 ? " nav-item-wide" : ""}`}
            key={item.href}
            onMouseEnter={() => item.children && openNow(item.label)}
            onMouseLeave={() => item.children && scheduleClose()}
          >
            <Link
              className={`nav-link${isItemActive(item) ? " active" : ""}`}
              href={item.href}
              onClick={(event) => navigate(event, item.href)}
              onFocus={() => item.children && openNow(item.label)}
              aria-haspopup={item.children ? "true" : undefined}
              aria-expanded={item.children ? openMenu === item.label : undefined}
            >
              {item.label}
              {item.children && <ChevronDown size={13} className="nav-chevron" />}
            </Link>
            {item.children && (
              <div
                className={`nav-dropdown${openMenu === item.label ? " open" : ""}`}
              >
                <div className="nav-dropdown-card">
                  {item.children.map((child) => {
                    const Icon = child.icon;
                    return child.file ? (
                      <a
                        key={child.href}
                        href={child.href}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => {
                          setOpen(false);
                          setOpenMenu(null);
                        }}
                      >
                        <span className="nav-dropdown-icon">
                          <Icon size={15} />
                        </span>
                        {child.label}
                      </a>
                    ) : (
                      <Link
                        key={child.href}
                        href={child.href}
                        onClick={(event) => navigate(event, child.href)}
                      >
                        <span className="nav-dropdown-icon">
                          <Icon size={15} />
                        </span>
                        {child.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ))}
        <Link
          className="nav-cta"
          href="/#contact"
          onClick={(event) => navigate(event, "/#contact")}
        >
          Free consultation <ArrowUpRight size={15} />
        </Link>
      </nav>
      <button
        className="mobile-menu"
        onClick={() => setOpen((value) => !value)}
        aria-label="Toggle navigation"
        aria-expanded={open}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}

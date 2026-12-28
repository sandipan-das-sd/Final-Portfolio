"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type NavChild = { label: string; href: string; file?: boolean };
type NavItem = { label: string; href: string; children?: NavChild[] };

const navItems: NavItem[] = [
  {
    label: "Work",
    href: "/#work",
    children: [
      { label: "Selected Work", href: "/#work" },
      { label: "Mobile Products", href: "/#mobile-work" },
      { label: "Skills", href: "/#skills" },
      { label: "Experience", href: "/#experience" },
    ],
  },
  {
    label: "Services",
    href: "/services",
    children: [
      { label: "All Services", href: "/services" },
      { label: "Automation & ERP", href: "/automation" },
      { label: "Industry Solutions", href: "/industries" },
    ],
  },
  {
    label: "Hire Me",
    href: "/hire",
    children: [
      { label: "Overview", href: "/hire" },
      { label: "Full-Stack Developer", href: "/hire/full-stack-developer-for-hire" },
      { label: "MERN Stack Developer", href: "/hire/mern-stack-developer-for-hire" },
      { label: "React Native Developer", href: "/hire/react-native-developer-for-hire" },
      { label: "SAP ABAP Developer", href: "/hire/sap-abap-developer-for-hire" },
      { label: "Freelance Developer", href: "/hire/freelance-software-developer" },
      {
        label: "Project Portfolio (PDF)",
        href: "/documents/Sandipan-Das-Project-Portfolio.pdf",
        file: true,
      },
      { label: "Résumé", href: "/#resume" },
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
    closeTimer.current = setTimeout(() => setOpenMenu(null), 160);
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

  const activeItem = navItems.find((item) => item.label === openMenu);

  return (
    <header
      className={`nav-wrap${scrolled ? " scrolled" : ""}${open ? " menu-open" : ""}`}
      onMouseLeave={scheduleClose}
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
          <Link
            className={isItemActive(item) ? "active" : ""}
            href={item.href}
            onClick={(event) => navigate(event, item.href)}
            onMouseEnter={() => item.children && openNow(item.label)}
            onFocus={() => item.children && openNow(item.label)}
            aria-haspopup={item.children ? "true" : undefined}
            aria-expanded={item.children ? openMenu === item.label : undefined}
            key={item.href}
          >
            {item.label}
          </Link>
        ))}
        <Link
          className="nav-cta"
          href="/#contact"
          onClick={(event) => navigate(event, "/#contact")}
        >
          Free consultation <ArrowUpRight size={15} />
        </Link>
      </nav>
      <div
        className={`mega-menu${activeItem?.children ? " open" : ""}`}
        onMouseEnter={clearClose}
        onMouseLeave={scheduleClose}
      >
        {activeItem?.children && (
          <div className="mega-menu-inner">
            <p className="mega-menu-label">{activeItem.label}</p>
            <div className="mega-menu-grid">
              {activeItem.children.map((child) =>
                child.file ? (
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
                    {child.label} <ArrowUpRight size={14} />
                  </a>
                ) : (
                  <Link
                    key={child.href}
                    href={child.href}
                    onClick={(event) => navigate(event, child.href)}
                  >
                    {child.label} <ArrowUpRight size={14} />
                  </Link>
                ),
              )}
            </div>
          </div>
        )}
      </div>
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

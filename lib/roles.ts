import type { SolutionPage } from "@/lib/solutions";

const hireProcess = [
  "Share the role, project scope or team need",
  "Quick intro call to confirm fit and expectations",
  "Agree on the engagement — full-time, contract or freelance",
  "Onboard and start delivering from day one",
];

const hireOutcomes = [
  "Fast ramp-up on new codebases and tools",
  "Clear communication on progress, blockers and trade-offs",
  "Ownership from requirements through to deployment",
];

export const rolePages: SolutionPage[] = [
  {
    slug: "full-stack-developer-for-hire",
    title: "Full-Stack Developer for Hire",
    eyebrow: "Hire · Full-Stack Developer",
    description:
      "Hire Sandipan Das, a full-stack developer experienced in React, Next.js, Node.js, Spring Boot and SQL/NoSQL databases — open to full-time roles, contracts and freelance projects.",
    intro:
      "I design and build complete products end to end, from data models and APIs to polished, responsive interfaces, and I pick up new stacks fast.",
    capabilities: [
      "React & Next.js interfaces",
      "Node.js & Spring Boot APIs",
      "PostgreSQL & MongoDB data design",
      "Authentication & role-based access",
      "Cloud deployment (AWS, Vercel)",
      "Code review & team collaboration",
    ],
    outcomes: hireOutcomes,
    process: hireProcess,
    technologies: [
      "React",
      "Next.js",
      "Node.js",
      "Spring Boot",
      "PostgreSQL",
      "MongoDB",
      "AWS",
      "Docker",
    ],
    faqs: [
      {
        question: "Is Sandipan open to full-time roles?",
        answer:
          "Yes. Full-time remote or hybrid roles are welcome, alongside contract and freelance work.",
      },
      {
        question: "Does he take freelance or contract projects?",
        answer:
          "Yes, through Upwork, Fiverr, direct clients, or short and long-term contracts.",
      },
      {
        question: "How fast can he learn a new stack?",
        answer:
          "Very fast. He regularly picks up new frameworks, APIs and tools on live projects and ramps up within days, not weeks.",
      },
    ],
  },
  {
    slug: "mern-stack-developer-for-hire",
    title: "MERN Stack Developer for Hire",
    eyebrow: "Hire · MERN Stack Developer",
    description:
      "Hire a MERN stack developer for React, Node.js, Express and MongoDB products — real-time features, REST APIs and scalable backend systems.",
    intro:
      "I build production MERN applications end to end: authenticated APIs, real-time features with Socket.io and interfaces that stay fast under real usage.",
    capabilities: [
      "React & Redux interfaces",
      "Node.js & Express REST APIs",
      "MongoDB schema & query design",
      "JWT authentication & sessions",
      "Socket.io real-time features",
      "Deployment & monitoring",
    ],
    outcomes: hireOutcomes,
    process: hireProcess,
    technologies: [
      "React",
      "Redux",
      "Node.js",
      "Express",
      "MongoDB",
      "Socket.io",
      "JWT",
      "Docker",
    ],
    faqs: [
      {
        question: "Can he build a real-time MERN application?",
        answer:
          "Yes. He has shipped real-time chat and notification systems using Socket.io on top of a MERN stack.",
      },
      {
        question: "Is he available for contract MERN work?",
        answer:
          "Yes, for full-time, contract-based and freelance MERN stack engagements.",
      },
    ],
  },
  {
    slug: "react-native-developer-for-hire",
    title: "React Native Developer for Hire",
    eyebrow: "Hire · React Native Developer",
    description:
      "Hire a React Native developer for cross-platform mobile apps with secure APIs, push notifications, payments and cloud-connected workflows.",
    intro:
      "I develop cross-platform mobile products that connect clean interfaces with reliable backend services, from geofencing to payments and verification flows.",
    capabilities: [
      "React Native cross-platform UI",
      "Push notifications & background jobs",
      "Payment & identity verification integrations",
      "GPS & geofencing features",
      "REST API integration",
      "App store release support",
    ],
    outcomes: hireOutcomes,
    process: hireProcess,
    technologies: [
      "React Native",
      "Node.js",
      "MongoDB",
      "AWS",
      "Firebase",
      "REST APIs",
    ],
    faqs: [
      {
        question: "Has he shipped apps to production?",
        answer:
          "Yes, including social, fintech and workforce-attendance mobile apps with real users.",
      },
      {
        question: "Can he work alongside an existing mobile team?",
        answer:
          "Yes, he collaborates well in existing codebases and adapts to a team's conventions quickly.",
      },
    ],
  },
  {
    slug: "sap-abap-developer-for-hire",
    title: "SAP ABAP Developer for Hire",
    eyebrow: "Hire · SAP ABAP Developer",
    description:
      "Hire an SAP ABAP developer for reports, Data Dictionary objects, modularization, CRUD programs, debugging and SAP CPI/MII integration support.",
    intro:
      "I work across SAP ABAP development and integration — from Open SQL and Data Dictionary objects to CPI and MII touchpoints — with a fast, structured learning approach to new modules.",
    capabilities: [
      "Open SQL & Data Dictionary objects",
      "Reports & modularization techniques",
      "CRUD programs & debugging",
      "SAP CPI integration support",
      "SAP MII & FICO technical support",
      "Documentation & handover",
    ],
    outcomes: hireOutcomes,
    process: hireProcess,
    technologies: ["SAP ABAP", "SAP CPI", "SAP MII", "SAP BTP", "Open SQL"],
    faqs: [
      {
        question: "Is he available for SAP contract work?",
        answer:
          "Yes, for defined SAP ABAP and integration requirements on a contract or freelance basis.",
      },
      {
        question: "Can he support SAP CPI or MII alongside ABAP?",
        answer:
          "Yes, he has hands-on experience with SAP CPI integration flows and MII technical support.",
      },
    ],
  },
  {
    slug: "freelance-software-developer",
    title: "Freelance Software Developer",
    eyebrow: "Hire · Freelance Software Developer",
    description:
      "Hire a freelance software developer for web, mobile and backend projects — from initial requirements through development, testing and deployment.",
    intro:
      "I take freelance and independent projects from requirements through delivery, working directly with clients and translating business needs into working software.",
    capabilities: [
      "Full-stack web applications",
      "React Native mobile products",
      "REST APIs & database design",
      "AI-assisted product features",
      "Deployment & ongoing support",
      "Direct client communication",
    ],
    outcomes: hireOutcomes,
    process: hireProcess,
    technologies: ["React", "Next.js", "Node.js", "MongoDB", "PostgreSQL", "AWS"],
    faqs: [
      {
        question: "Where can a freelance project be started?",
        answer:
          "Directly by email or contact form, or through Upwork and Fiverr for platform-managed engagements.",
      },
      {
        question: "Does he support a project after launch?",
        answer:
          "Yes, ongoing support and iteration is available after the initial delivery.",
      },
    ],
  },
];

export const getRole = (slug: string) =>
  rolePages.find((item) => item.slug === slug);

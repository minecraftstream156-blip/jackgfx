import work1 from "@/assets/work-1.jpg";
import work2 from "@/assets/work-2.jpg";
import work3 from "@/assets/work-3.jpg";
import work4 from "@/assets/work-4.jpg";
import work5 from "@/assets/work-5.jpg";
import work6 from "@/assets/work-6.jpg";

export const SITE = {
  name: "JackOG GFX",
  tagline: "Design that moves the needle",
  description:
    "A digital creative agency crafting brand systems, interfaces, motion, and campaigns for ambitious teams.",
  email: "hello@jackog.gfx",
  phone: "+1 (415) 555-0182",
  address: "1 Market Street, San Francisco, CA",
  mapEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.109!2d-122.394!3d37.7942!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzfCsDQ3JzM5LjEiTiAxMjLCsDIzJzM4LjQiVw!5e0!3m2!1sen!2sus!4v1000000000000",
  whatsapp: "14155550182",
  socials: {
    twitter: "https://twitter.com/",
    instagram: "https://instagram.com/",
    dribbble: "https://dribbble.com/",
    linkedin: "https://linkedin.com/",
  },
};

export const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/portfolio", label: "Portfolio" },
  { to: "/projects", label: "Projects" },
  { to: "/blog", label: "Blog" },
  { to: "/contact", label: "Contact" },
] as const;

export const SERVICES = [
  {
    slug: "brand-identity",
    title: "Brand Identity",
    blurb: "Logos, systems, guidelines, and rollouts that make you unmissable.",
    icon: "Sparkles",
  },
  {
    slug: "web-product",
    title: "Web & Product Design",
    blurb: "Marketing sites and product interfaces designed to convert and delight.",
    icon: "Layout",
  },
  {
    slug: "motion",
    title: "Motion & 3D",
    blurb: "Explainers, product films, launch reels, and 3D key art.",
    icon: "Film",
  },
  {
    slug: "social",
    title: "Social & Campaigns",
    blurb: "Ad creative, launch campaigns, and always-on social systems.",
    icon: "Megaphone",
  },
  {
    slug: "packaging",
    title: "Packaging",
    blurb: "Structural and surface design for products people display, not hide.",
    icon: "Package",
  },
  {
    slug: "content",
    title: "Content & Photography",
    blurb: "Studio photography, editorial content, and brand storytelling.",
    icon: "Camera",
  },
] as const;

export const PORTFOLIO = [
  {
    slug: "atlas-magazine",
    title: "Atlas Magazine",
    category: "Editorial",
    client: "Atlas Publishing",
    cover: work1,
    summary: "Rebrand and print system for a longform culture magazine.",
    year: 2025,
  },
  {
    slug: "north-legal",
    title: "North Legal",
    category: "Brand Identity",
    client: "North Legal Partners",
    cover: work2,
    summary: "Understated identity for a boutique corporate law firm.",
    year: 2025,
  },
  {
    slug: "runway-app",
    title: "Runway",
    category: "Product",
    client: "Runway HQ",
    cover: work3,
    summary: "Analytics dashboard for a next-gen ops platform.",
    year: 2024,
  },
  {
    slug: "obsidian-motion",
    title: "Obsidian",
    category: "Motion",
    client: "Obsidian Studios",
    cover: work4,
    summary: "3D key art and launch film for a hardware unveil.",
    year: 2025,
  },
  {
    slug: "candid-campaign",
    title: "Candid",
    category: "Social",
    client: "Candid Beauty",
    cover: work5,
    summary: "Always-on social system for a DTC beauty brand.",
    year: 2024,
  },
  {
    slug: "midnight-noir",
    title: "Midnight Noir",
    category: "Packaging",
    client: "Noir Spirits",
    cover: work6,
    summary: "Bottle, label, and unboxing system for a premium spirits line.",
    year: 2025,
  },
];

export const PORTFOLIO_CATEGORIES = [
  "All",
  "Editorial",
  "Brand Identity",
  "Product",
  "Motion",
  "Social",
  "Packaging",
];

export const TESTIMONIALS = [
  {
    name: "Amelia Kwon",
    role: "Head of Brand",
    company: "Runway",
    quote:
      "JackOG GFX shipped a rebrand that our sales team now leads with. Rare when design and business share a language.",
  },
  {
    name: "Marcus Bell",
    role: "Founder",
    company: "Noir Spirits",
    quote:
      "Our packaging moved from 'nice' to 'ask for it by name'. Retail conversion doubled in six weeks.",
  },
  {
    name: "Priya Shah",
    role: "VP Marketing",
    company: "Candid Beauty",
    quote:
      "The best creative partner we've had. Ideas are original, execution is precise, timelines held.",
  },
];

export const STATS = [
  { value: 148, suffix: "+", label: "Projects delivered" },
  { value: 62, suffix: "", label: "Brands partnered" },
  { value: 12, suffix: "", label: "Design awards" },
  { value: 98, suffix: "%", label: "Client retention" },
];

export const FAQ = [
  {
    q: "What kinds of projects do you take on?",
    a: "Brand identity, web and product design, motion and 3D, social systems, and packaging. We work with early-stage teams through public companies.",
  },
  {
    q: "How does engagement start?",
    a: "You send a brief, we schedule a 30-minute intro, and within a week you receive a proposal with scope, price, and timeline.",
  },
  {
    q: "What is a typical timeline?",
    a: "Identity work runs 4–8 weeks. Web builds 6–12 weeks. Motion 2–6 weeks. We can move faster for launches — ask.",
  },
  {
    q: "Do you work retainers?",
    a: "Yes. Most partnerships shift into a monthly retainer after the first project so we can move together long-term.",
  },
  {
    q: "Where are you based?",
    a: "San Francisco, with collaborators in New York, London, and Lisbon.",
  },
];

export const BLOG = [
  {
    slug: "why-we-still-sketch",
    title: "Why we still sketch first",
    excerpt:
      "Screens are efficient. Paper is honest. We start every project with pencils, not pixels — here's why.",
    date: "2025-05-14",
    read: "5 min",
  },
  {
    slug: "brand-systems-as-products",
    title: "Brand systems, treated as products",
    excerpt:
      "The best identity systems ship, iterate, and versioned like software. A field guide from the studio.",
    date: "2025-04-02",
    read: "8 min",
  },
  {
    slug: "motion-that-earns-attention",
    title: "Motion that earns attention",
    excerpt:
      "Not every element needs to move. A short manifesto on restraint, timing, and taste in interface motion.",
    date: "2025-02-19",
    read: "6 min",
  },
];
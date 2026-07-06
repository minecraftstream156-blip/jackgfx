export const SITE = {
  name: "JackOG GFX",
  tagline: "Thumbnails engineered for clicks",
  description:
    "A specialist Minecraft thumbnail studio. Bold characters, cinematic light, high-CTR compositions — built for creators who ship.",
  email: "hello@jackog.gfx",
  discord: "https://discord.gg/your-invite",
  twitter: "https://twitter.com/",
  youtube: "https://youtube.com/",
  socials: {
    twitter: "https://twitter.com/",
    instagram: "https://instagram.com/",
    discord: "https://discord.gg/your-invite",
    youtube: "https://youtube.com/",
  },
};

export const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/portfolio", label: "Thumbnails" },
  { to: "/clients", label: "Clients" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
] as const;

export const STATS = [
  { value: 480, suffix: "+", label: "Thumbnails delivered" },
  { value: 62, suffix: "", label: "Creators served" },
  { value: 24, suffix: "h", label: "Average turnaround" },
  { value: 98, suffix: "%", label: "Repeat rate" },
];

export const PROCESS = [
  { step: "01", title: "Open a ticket", body: "Drop your video idea, style refs, and deadline in a ticket. It's chat-based." },
  { step: "02", title: "Sketch & quote", body: "You get a quick composition sketch plus a firm price within hours." },
  { step: "03", title: "Render & polish", body: "Full render with lighting, effects, and character work. One free revision round." },
  { step: "04", title: "Delivered", body: "PSD + PNG shipped in your ticket. Approve and go live." },
];

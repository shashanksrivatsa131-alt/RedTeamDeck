import type { PathSeed } from "./types";

export const PATHS: PathSeed[] = [
  {
    slug: "fundamentals",
    name: "Fundamentals",
    tagline: "The operator's base camp",
    description:
      "Everything an offensive operator must be fluent in before touching a target: how engagements are authorized, how to move through Linux and networks like a local, and how to script the boring parts away.",
    icon: "Compass",
  },
  {
    slug: "web-exploitation",
    name: "Web Exploitation",
    tagline: "From HTTP to full compromise",
    description:
      "The largest attack surface on earth. Map a web application, break its parsers and queries, abuse its trust decisions, and chain single bugs into account takeover.",
    icon: "Globe",
  },
  {
    slug: "network-and-ad",
    name: "Network & AD",
    tagline: "Own the enterprise",
    description:
      "Internal network attacks, lateral movement and the crown jewel of enterprise offense: Active Directory. Recon, relay, coercion, and living-off-the-land post-exploitation.",
    icon: "Network",
  },
  {
    slug: "binary-and-re",
    name: "Binary & RE",
    tagline: "Where the bits meet the metal",
    description:
      "Read assembly like prose, smash the stack on purpose, defeat modern mitigations, and understand memory corruption from the allocator's point of view.",
    icon: "Binary",
  },
  {
    slug: "wireless-and-physical",
    name: "Wireless & Physical",
    tagline: "Attack the edges",
    description:
      "Radio, hardware and mobile: the attack surface that starts where the cable ends. WiFi, RF, badge cloning, rogue devices and mobile app surfaces.",
    icon: "Radio",
  },
  {
    slug: "social-engineering",
    name: "Social Engineering",
    tagline: "The human attack surface",
    description:
      "The oldest and still the most reliable entry vector. Psychology, pretext design, phishing infrastructure, and the tradecraft of impersonation at scale.",
    icon: "Users",
  },
  {
    slug: "cloud-and-container",
    name: "Cloud & Container",
    tagline: "Compromise the control plane",
    description:
      "Modern estates run on IAM, containers and pipelines. Learn the privilege boundaries of cloud providers, Kubernetes, and CI/CD — and how they get crossed.",
    icon: "Cloud",
  },
  {
    slug: "purple-ops",
    name: "Purple Ops",
    tagline: "Offense that teaches defense",
    description:
      "Run attacks that defenders can see, measure and learn from. Detection engineering, telemetry coverage, Sigma/KQL hunting, and ATT&CK-mapped red/blue feedback loops.",
    icon: "Radar",
  },
  {
    slug: "defensive-ops",
    name: "Defensive Ops",
    tagline: "Hold the line, hunt the intruder",
    description:
      "The blue side of the craft: SOC alert triage and escalation, incident response sequencing, digital forensics and memory analysis, malware dissection, vulnerability management, and threat intelligence that converts to detections.",
    icon: "Shield",
  },
  {
    slug: "security-leadership",
    name: "Security Leadership",
    tagline: "Govern, design, measure",
    description:
      "The direction that multiplies every other skill: security architecture and zero trust, threat modeling and quantitative risk, GRC and audit evidence, privacy engineering, and the research & secure-engineering discipline that keeps programs compounding.",
    icon: "Scale",
  },
  {
    slug: "mobile-exploitation",
    name: "Mobile Exploitation",
    tagline: "The pocket-sized perimeter",
    description:
      "Two-thirds of the planet's computing now happens on phones. Android internals and APK anatomy, static and dynamic app analysis with Frida, iOS code-signing and Keychain boundaries, mobile backend APIs, malware droppers and supply chains, and full mobile red-team engagements.",
    icon: "Smartphone",
  },
  {
    slug: "ai-and-llm-red-team",
    name: "AI & LLM Red Team",
    tagline: "Attack the models running the world",
    description:
      "The newest attack surface on earth: LLM system architecture and trust boundaries, prompt injection and jailbreak tradecraft, agentic tool hijacking and multi-agent trust breakdowns, data exfiltration through generated output and side channels, poisoned model supply chains, and full AI red-team operations — scoped, measured and reported.",
    icon: "BrainCircuit",
  },
];

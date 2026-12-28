import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db/mongoose";
import { User, SiteSettings, Service, CaseStudy } from "../src/lib/db/models";

async function main() {
  await connectDB();

  const ownerEmail = (process.env.OWNER_EMAIL || "owner@softwavesolution.com").toLowerCase().trim();
  await User.findOneAndUpdate(
    { email: ownerEmail },
    {
      $setOnInsert: {
        email: ownerEmail,
        name: "Softwave Owner",
        role: "OWNER",
        isActive: true,
      },
    },
    { upsert: true, new: true }
  );
  console.log(`Ensured OWNER user: ${ownerEmail}`);

  await SiteSettings.findByIdAndUpdate(
    "global",
    {
      $setOnInsert: {
        _id: "global",
        companyName: "Softwave Solution",
        availabilityBadge: "Accepting Q1 2027 projects",
        workingHoursLabel: "Sun–Thu, 10 AM – 7 PM (GMT+6)",
        calcomEventSlug: process.env.NEXT_PUBLIC_CALCOM_LINK || "softwave-solution/discovery-call",
        bdtPerUsdRate: 120,
        fxUpdatedAt: new Date(),
        email: "hello@softwavesolution.com",
        phone: "+8801700000000",
        whatsappNumber: "8801700000000",
        whatsappTemplate: "Hello Softwave Solution! I would like to discuss a project.",
        showWhatsappWidget: true,
        showLiveChatWidget: true,
        chatOfflineMessage:
          "We are offline right now. Leave a message and our engineering team will email you back.",
        socialLinks: {
          linkedin: "https://linkedin.com/company/softwavesolution",
          github: "https://github.com/softwavesolution",
          instagram: "https://instagram.com/softwavesolution",
        },
        adminAlertEmails: [process.env.ADMIN_ALERT_EMAIL || "hello@softwavesolution.com"],
      },
    },
    { upsert: true, new: true }
  );
  console.log("Ensured global site_settings.");

  const servicesSeed = [
    {
      slug: "web-saas-development",
      title: "Web & SaaS Development",
      shortDesc: "High-performance React, Next.js, and Node.js platforms engineered to scale.",
      fullDesc:
        "## Built for reliability and speed\n\nWe architect multi-tenant SaaS products, internal tools, and customer portals with strict TypeScript, resilient MongoDB Atlas / PostgreSQL data layers, and sub-second Core Web Vitals.",
      deliverables: [
        "Product Architecture & UI System",
        "API, Auth & RBAC",
        "Admin Dashboard & Analytics",
        "CI/CD & Cloud Deployment",
      ],
      stack: ["Next.js", "TypeScript", "Node.js", "MongoDB Atlas", "Tailwind CSS"],
      startingPriceUsd: 3500,
      startingPriceBdt: 420000,
      minWeeks: 4,
      maxWeeks: 8,
      sortOrder: 1,
      isPublished: true,
    },
    {
      slug: "mobile-app-engineering",
      title: "Mobile App Engineering",
      shortDesc: "Cross-platform and native Android/iOS apps with offline-first performance.",
      fullDesc:
        "## Native feel, rapid delivery\n\nFrom consumer marketplaces to field-ops tools, we ship smooth mobile experiences backed by clean APIs and automated release pipelines.",
      deliverables: [
        "iOS & Android Builds",
        "Offline Sync & Push Notifications",
        "App Store & Play Store Submission",
        "Crash & Performance Telemetry",
      ],
      stack: ["React Native", "Flutter", "Kotlin", "Swift", "Firebase"],
      startingPriceUsd: 4000,
      startingPriceBdt: 480000,
      minWeeks: 6,
      maxWeeks: 10,
      sortOrder: 2,
      isPublished: true,
    },
    {
      slug: "ai-ml-solutions",
      title: "AI & ML Engineering",
      shortDesc: "Production LLM workflows, computer vision, and on-device inference models.",
      fullDesc:
        "## Practical AI that ships to production\n\nWe turn prototypes into measurable systems—whether quantized edge CNNs, RAG pipelines, or automated document intelligence with strict evaluation harnesses.",
      deliverables: [
        "Model Selection & Fine-Tuning",
        "Evaluation & Guardrail Suite",
        "API / Edge Deployment",
        "Cost & Latency Monitoring",
      ],
      stack: ["Python", "PyTorch", "TensorFlow", "Next.js", "Vector Search"],
      startingPriceUsd: 4500,
      startingPriceBdt: 540000,
      minWeeks: 4,
      maxWeeks: 10,
      sortOrder: 3,
      isPublished: true,
    },
    {
      slug: "backend-cloud-architecture",
      title: "Backend, API & Cloud",
      shortDesc: "High-throughput APIs, real-time WebSockets, and zero-downtime cloud infra.",
      fullDesc:
        "## Resilient systems under load\n\nWe modernize legacy backends, design event-driven microservices, and harden cloud deployments with observability and automated backups.",
      deliverables: [
        "API & Database Architecture",
        "Real-Time WebSockets & Queues",
        "Docker & Cloud Infrastructure",
        "Security Audit & Load Testing",
      ],
      stack: ["Node.js", "Go", "MongoDB Atlas", "Redis", "Docker", "Cloudflare"],
      startingPriceUsd: 2500,
      startingPriceBdt: 300000,
      minWeeks: 3,
      maxWeeks: 6,
      sortOrder: 4,
      isPublished: true,
    },
  ];

  const serviceIds: Record<string, mongoose.Types.ObjectId> = {};
  for (const s of servicesSeed) {
    const doc = await Service.findOneAndUpdate(
      { slug: s.slug },
      { $setOnInsert: s },
      { upsert: true, new: true }
    );
    serviceIds[s.slug] = doc._id;
  }
  console.log("Ensured 4 core services.");

  const caseStudiesSeed = [
    {
      slug: "freshlens-produce-ai",
      serviceId: serviceIds["ai-ml-solutions"],
      title: "FreshLens Produce AI",
      clientName: "AgriVision Lab",
      category: "AI_ML",
      year: 2026,
      headlineMetric: "96.4% Classification Accuracy",
      summary: "Real-time Android deep learning app grading fresh produce on-device in under 200ms.",
      challenge:
        "Regional cold-storage warehouses operated in low-connectivity environments where cloud vision APIs timed out and delayed dispatch queues.",
      solution:
        "We trained and INT8-quantized a MobileNet-based CNN deployed directly inside a Kotlin Android app with batch quality sync when connectivity returns.",
      impact:
        "- **96.4%** top-1 grading accuracy across 14 produce varieties.\n- **< 180 ms** inference latency on mid-range Android devices.\n- **3.2x** faster warehouse intake throughput.",
      stack: ["Python", "TensorFlow Lite", "Kotlin", "Android"],
      coverPreset: "preset-emerald",
      seoTitle: "FreshLens Produce AI Case Study | Softwave Solution",
      seoDescription: "On-device Android computer vision achieving 96.4% accuracy in under 200ms.",
      status: "PUBLISHED",
      publishedAt: new Date("2026-11-15T06:00:00Z"),
    },
    {
      slug: "bdcommerce-multivendor-saas",
      serviceId: serviceIds["web-saas-development"],
      title: "BDCommerce Multi-Vendor SaaS",
      clientName: "BDCommerce Ltd.",
      category: "WEB_SAAS",
      year: 2026,
      headlineMetric: "42% Faster Checkout Conversion",
      summary: "Full-stack multi-vendor marketplace with seller payouts, inventory sync, and live analytics.",
      challenge:
        "A monolithic PHP storefront struggled during Eid flash sales, suffering 6-second page loads and oversold SKU inventory.",
      solution:
        "Rebuilt on Next.js App Router with ISR product pages, atomic MongoDB Atlas inventory reservations, and an isolated seller dashboard.",
      impact:
        "- **42%** increase in mobile checkout completion.\n- **0.9s** median LCP during 15,000 concurrent shoppers.\n- **Zero** oversold SKUs across 3 major campaigns.",
      stack: ["Next.js", "TypeScript", "MongoDB Atlas", "Redis", "Tailwind CSS"],
      coverPreset: "preset-cyan",
      seoTitle: "BDCommerce Multi-Vendor SaaS Case Study | Softwave Solution",
      seoDescription: "How Softwave Solution rebuilt a high-traffic marketplace on Next.js & MongoDB Atlas.",
      status: "PUBLISHED",
      publishedAt: new Date("2026-10-20T06:00:00Z"),
    },
    {
      slug: "pulsefleet-realtime-telemetry",
      serviceId: serviceIds["backend-cloud-architecture"],
      title: "PulseFleet Real-Time Dispatch",
      clientName: "LogiCore Europe",
      category: "BACKEND_CLOUD",
      year: 2026,
      headlineMetric: "99.98% Uptime at 50k Events/min",
      summary: "Low-latency Socket.IO & Redis dispatch platform tracking 2,400 delivery vehicles live.",
      challenge:
        "Polling-based REST endpoints saturated the database every 5 seconds and left dispatchers viewing 45-second stale GPS positions.",
      solution:
        "Engineered a dedicated Node.js + Socket.IO ingestion gateway backed by Upstash Redis pub/sub and batched MongoDB Atlas time-series writes.",
      impact:
        "- **99.98%** uptime over 9 months in production.\n- **< 250 ms** map update latency across EU dispatch centers.\n- **64%** reduction in monthly database compute spend.",
      stack: ["Node.js", "Socket.IO", "MongoDB Atlas", "Redis", "Docker"],
      coverPreset: "preset-navy",
      seoTitle: "PulseFleet Real-Time Dispatch Case Study | Softwave Solution",
      seoDescription: "50k events/min Socket.IO & MongoDB Atlas logistics telemetry platform.",
      status: "PUBLISHED",
      publishedAt: new Date("2026-09-12T06:00:00Z"),
    },
  ];

  for (const c of caseStudiesSeed) {
    await CaseStudy.findOneAndUpdate(
      { slug: c.slug },
      { $setOnInsert: c },
      { upsert: true, new: true }
    );
  }
  console.log("Ensured 3 published case studies.");

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

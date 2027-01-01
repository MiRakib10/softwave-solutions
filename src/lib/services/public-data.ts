import { unstable_cache } from "next/cache";
import { createPublicSupabase } from "@/lib/supabase/server";
import type { CaseCategory } from "@/lib/db/constants";

export interface AboutValueItem {
  id: string;
  title: string;
  description: string;
}

export interface PublicAboutContent {
  badge: string;
  headline: string;
  intro: string;
  missionTitle: string;
  missionBody: string;
  visionTitle: string;
  visionBody: string;
  values: AboutValueItem[];
}

export interface PublicSiteSettings {
  companyName: string;
  availabilityBadge: string;
  workingHoursLabel: string;
  calcomEventSlug: string;
  bdtPerUsdRate: number;
  email: string;
  phone: string;
  whatsappNumber: string;
  whatsappTemplate: string;
  showWhatsappWidget: boolean;
  showLiveChatWidget: boolean;
  chatOfflineMessage: string;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    x?: string;
  };
  aboutContent: PublicAboutContent;
}

export interface PublicService {
  id: string;
  slug: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  deliverables: string[];
  stack: string[];
  startingPriceUsd: number;
  startingPriceBdt?: number;
  minWeeks: number;
  maxWeeks: number;
  sortOrder: number;
}

export interface PublicCaseStudy {
  id: string;
  slug: string;
  serviceId?: string;
  title: string;
  clientName?: string;
  category: CaseCategory;
  year: number;
  headlineMetric?: string;
  summary: string;
  challenge: string;
  solution: string;
  impact: string;
  stack: string[];
  coverImageUrl?: string;
  coverPreset?: string;
  seoTitle?: string;
  seoDescription?: string;
  publishedAt?: string;
}

export type JobEmploymentType = "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP";

export interface PublicJobPosting {
  id: string;
  slug: string;
  title: string;
  department: string;
  location: string;
  employmentType: JobEmploymentType;
  experienceLevel: string;
  salaryRange?: string;
  summary: string;
  description: string;
  requirements: string[];
  benefits: string[];
  applyEmail?: string;
  applyUrl?: string;
  publishedAt?: string;
}

export interface PublicTeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  bio: string;
  photoUrl?: string;
  linkedinUrl?: string;
  email?: string;
  sortOrder: number;
}

export interface PublicIndustry {
  id: string;
  name: string;
  subtitle: string;
  categoryLabel: string;
  description: string;
  features: string[];
  iconKey: string;
  accentColor: string;
  sortOrder: number;
}

export interface PublicFaq {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
}

export const DEFAULT_ABOUT_CONTENT: PublicAboutContent = {
  badge: "About Softwave Solutions • Global Software & AI Studio",
  headline: "Engineering world-class software & AI systems that drive your business forward.",
  intro:
    "Softwave Solutions is an international software engineering, UI/UX, digital growth, and applied AI studio partnering with ambitious startups and global enterprises worldwide to solve real-world operational challenges, automate workflows, and scale mission-critical digital products.",
  missionTitle:
    "Building innovative software & AI systems that drive your business forward.",
  missionBody:
    "Our mission is to empower global businesses with innovative, scalable software solutions that drive growth, operational efficiency, and lasting digital transformation. From custom SaaS platforms, responsive web and native mobile apps, and cloud-native APIs to Machine Learning, Deep Learning, autonomous Agentic AI workflows, and result-driven digital marketing—we solve real-world operational challenges with senior engineering rigor and transparent agile delivery so our clients maximize visibility, leads, and market leadership worldwide.",
  visionTitle:
    "Be a trusted global leader bridging complex technology with everyday business growth.",
  visionBody:
    "Our vision is to set the global benchmark for borderless software engineering, applied AI, and digital transformation—empowering startups and enterprises across every continent to scale smoothly through modern, user-friendly, high-performance digital tools. We strive to be recognized worldwide for architectural precision, human-centered UI/UX design, responsible AI innovation, and long-term engineering partnerships.",
  values: [
    {
      id: "val-1",
      title: "Engineering Rigor",
      description:
        "We treat architecture, type safety, security, and observability as non-negotiable foundations—never afterthoughts.",
    },
    {
      id: "val-2",
      title: "AI-First Pragmatism",
      description:
        "We deploy Machine Learning, Deep Learning, and Agentic AI where they create real speed, accuracy, and ROI—not hype.",
    },
    {
      id: "val-3",
      title: "Radical Transparency",
      description:
        "Clear weekly sprints, honest estimates, direct access to the engineers building your product, and zero hidden surprises.",
    },
    {
      id: "val-4",
      title: "Velocity With Craft",
      description:
        "We ship investor-ready MVPs and production features rapidly without sacrificing visual polish or long-term maintainability.",
    },
    {
      id: "val-5",
      title: "Ownership Mindset",
      description:
        "We think like co-founders—challenging assumptions, spotting bottlenecks early, and optimizing for measurable business outcomes.",
    },
    {
      id: "val-6",
      title: "Continuous Evolution",
      description:
        "Technology shifts fast. Our studio constantly benchmarks modern frameworks, cloud patterns, and AI tooling to keep clients ahead.",
    },
    {
      id: "val-7",
      title: "Innovation & Excellence",
      description:
        "Leveraging modern frameworks, cloud platforms, and next-gen AI stacks to engineer scalable, future-proof digital products.",
    },
    {
      id: "val-8",
      title: "Client-Centric Collaboration",
      description:
        "Working closely with every client as an extension of their team through tailored agile workflows aligned to unique business goals.",
    },
    {
      id: "val-9",
      title: "Data-Driven Reliability & Support",
      description:
        "Merging strategic analytics, robust security architecture, and dedicated post-launch maintenance to guarantee measurable, long-term growth.",
    },
  ],
};

const DEFAULT_SETTINGS: PublicSiteSettings = {
  companyName: "Softwave Solutions",
  availabilityBadge: "Accepting Q1 2027 Projects",
  workingHoursLabel: "Sun–Thu, 10 AM – 7 PM (GMT+6)",
  calcomEventSlug: process.env.NEXT_PUBLIC_CALCOM_LINK || "softwave-solution/discovery-call",
  bdtPerUsdRate: 120,
  email: "hello@softwavesolution.com",
  phone: "+8801700000000",
  whatsappNumber: "8801700000000",
  whatsappTemplate: "Hello Softwave Solutions! I would like to discuss a project.",
  showWhatsappWidget: true,
  showLiveChatWidget: false,
  chatOfflineMessage:
    "We are offline right now. Leave a message and our engineers will email you back.",
  socialLinks: {
    facebook: "https://facebook.com/softwavesolutions",
    instagram: "https://instagram.com/softwavesolutions",
    linkedin: "https://linkedin.com/company/softwavesolutions",
  },
  aboutContent: DEFAULT_ABOUT_CONTENT,
};

export const getPublicSiteSettings = unstable_cache(
  async (): Promise<PublicSiteSettings> => {
    const supabase = createPublicSupabase();
    if (!supabase) return DEFAULT_SETTINGS;
    try {
      const { data } = await supabase
        .from("site_settings")
        .select("*")
        .eq("id", "global")
        .maybeSingle();
      if (!data) return DEFAULT_SETTINGS;
      return {
        companyName: data.company_name ?? DEFAULT_SETTINGS.companyName,
        availabilityBadge: data.availability_badge ?? DEFAULT_SETTINGS.availabilityBadge,
        workingHoursLabel: data.working_hours_label ?? DEFAULT_SETTINGS.workingHoursLabel,
        calcomEventSlug: data.calcom_event_slug ?? DEFAULT_SETTINGS.calcomEventSlug,
        bdtPerUsdRate: Number(data.bdt_per_usd_rate ?? 120),
        email: data.email ?? DEFAULT_SETTINGS.email,
        phone: data.phone ?? DEFAULT_SETTINGS.phone,
        whatsappNumber: data.whatsapp_number ?? DEFAULT_SETTINGS.whatsappNumber,
        whatsappTemplate: data.whatsapp_template ?? DEFAULT_SETTINGS.whatsappTemplate,
        showWhatsappWidget: Boolean(data.show_whatsapp_widget),
        showLiveChatWidget: Boolean(data.show_live_chat_widget),
        chatOfflineMessage: data.chat_offline_message ?? DEFAULT_SETTINGS.chatOfflineMessage,
        socialLinks: (data.social_links as PublicSiteSettings["socialLinks"]) ?? DEFAULT_SETTINGS.socialLinks,
        aboutContent:
          data.about_content && typeof data.about_content === "object"
            ? {
                ...DEFAULT_ABOUT_CONTENT,
                ...(data.about_content as Partial<PublicAboutContent>),
                values: Array.isArray((data.about_content as Partial<PublicAboutContent>).values)
                  ? ((data.about_content as Partial<PublicAboutContent>).values as AboutValueItem[])
                  : DEFAULT_ABOUT_CONTENT.values,
              }
            : DEFAULT_ABOUT_CONTENT,
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },
  ["public-site-settings-supabase"],
  { tags: ["site-settings"], revalidate: 300 }
);

export const getPublishedServices = unstable_cache(
  async (): Promise<PublicService[]> => {
    const supabase = createPublicSupabase();
    if (!supabase) return [];
    try {
      const { data } = await supabase
        .from("services")
        .select("*")
        .eq("is_published", true)
        .is("archived_at", null)
        .order("sort_order", { ascending: true });

      if (!data) return [];
      return data.map((d) => ({
        id: d.id,
        slug: d.slug,
        title: d.title,
        shortDesc: d.short_desc,
        fullDesc: d.full_desc ?? "",
        deliverables: d.deliverables ?? [],
        stack: d.stack ?? [],
        startingPriceUsd: Number(d.starting_price_usd ?? 0),
        startingPriceBdt: d.starting_price_bdt != null ? Number(d.starting_price_bdt) : undefined,
        minWeeks: Number(d.min_weeks ?? 4),
        maxWeeks: Number(d.max_weeks ?? 8),
        sortOrder: Number(d.sort_order ?? 0),
      }));
    } catch {
      return [];
    }
  },
  ["published-services-supabase"],
  { tags: ["services"], revalidate: 300 }
);

export const getPublishedCaseStudies = unstable_cache(
  async (): Promise<PublicCaseStudy[]> => {
    const supabase = createPublicSupabase();
    if (!supabase) return [];
    try {
      const { data } = await supabase
        .from("case_studies")
        .select("*")
        .eq("status", "PUBLISHED")
        .order("published_at", { ascending: false });

      if (!data) return [];
      return data.map((d) => ({
        id: d.id,
        slug: d.slug,
        serviceId: d.service_id ?? undefined,
        title: d.title,
        clientName: d.client_name ?? undefined,
        category: d.category as CaseCategory,
        year: Number(d.year ?? 2026),
        headlineMetric: d.headline_metric ?? undefined,
        summary: d.summary,
        challenge: d.challenge ?? "",
        solution: d.solution ?? "",
        impact: d.impact ?? "",
        stack: d.stack ?? [],
        coverImageUrl: d.cover_image_url ?? undefined,
        coverPreset: d.cover_preset ?? "preset-navy",
        seoTitle: d.seo_title ?? undefined,
        seoDescription: d.seo_description ?? undefined,
        publishedAt: d.published_at ?? undefined,
      }));
    } catch {
      return [];
    }
  },
  ["published-case-studies-supabase"],
  { tags: ["case-studies"], revalidate: 300 }
);

export const getPublishedJobs = unstable_cache(
  async (): Promise<PublicJobPosting[]> => {
    const supabase = createPublicSupabase();
    if (!supabase) return [];
    try {
      const { data } = await supabase
        .from("job_postings")
        .select("*")
        .eq("status", "PUBLISHED")
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false });

      if (!data) return [];
      return data.map((d) => ({
        id: d.id,
        slug: d.slug,
        title: d.title,
        department: d.department || "Engineering",
        location: d.location || "Dhaka / Remote",
        employmentType: (d.employment_type || "FULL_TIME") as JobEmploymentType,
        experienceLevel: d.experience_level || "Mid-Senior",
        salaryRange: d.salary_range ?? undefined,
        summary: d.summary,
        description: d.description ?? "",
        requirements: d.requirements ?? [],
        benefits: d.benefits ?? [],
        applyEmail: d.apply_email ?? undefined,
        applyUrl: d.apply_url ?? undefined,
        publishedAt: d.published_at ?? d.created_at ?? undefined,
      }));
    } catch {
      return [];
    }
  },
  ["published-jobs-supabase"],
  { tags: ["careers"], revalidate: 300 }
);

export const getPublishedTeamMembers = unstable_cache(
  async (): Promise<PublicTeamMember[]> => {
    const supabase = createPublicSupabase();
    if (!supabase) return [];
    try {
      const { data } = await supabase
        .from("team_members")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (!data) return [];
      return data.map((d) => ({
        id: d.id,
        name: d.name,
        role: d.role,
        department: d.department || "Engineering",
        bio: d.bio || "",
        photoUrl: d.photo_url ?? undefined,
        linkedinUrl: d.linkedin_url ?? undefined,
        email: d.email ?? undefined,
        sortOrder: Number(d.sort_order ?? 0),
      }));
    } catch {
      return [];
    }
  },
  ["published-team-members-supabase"],
  { tags: ["team"], revalidate: 300 }
);

export const getPublishedIndustries = unstable_cache(
  async (): Promise<PublicIndustry[]> => {
    const supabase = createPublicSupabase();
    if (!supabase) return [];
    try {
      const { data } = await supabase
        .from("industries")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (!data) return [];
      return data.map((d) => ({
        id: d.id,
        name: d.name,
        subtitle: d.subtitle,
        categoryLabel: d.category_label,
        description: d.description,
        features: d.features ?? [],
        iconKey: d.icon_key || "layers",
        accentColor: d.accent_color || "teal",
        sortOrder: Number(d.sort_order ?? 0),
      }));
    } catch {
      return [];
    }
  },
  ["published-industries-supabase"],
  { tags: ["industries"], revalidate: 300 }
);

export const getPublishedFaqs = unstable_cache(
  async (): Promise<PublicFaq[]> => {
    const supabase = createPublicSupabase();
    if (!supabase) return [];
    try {
      const { data } = await supabase
        .from("faqs")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (!data) return [];
      return data.map((d) => ({
        id: d.id,
        question: d.question,
        answer: d.answer,
        sortOrder: Number(d.sort_order ?? 0),
      }));
    } catch {
      return [];
    }
  },
  ["published-faqs-supabase"],
  { tags: ["faqs"], revalidate: 300 }
);

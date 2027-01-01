import {
  Award,
  Briefcase,
  Building2,
  Cpu,
  Dumbbell,
  Globe,
  GraduationCap,
  HeartPulse,
  Layers,
  Plane,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Trophy,
  UserCheck,
  Utensils,
} from "lucide-react";

export const INDUSTRY_ICON_OPTIONS = [
  { key: "shopping-bag", label: "E-Commerce" },
  { key: "award", label: "Portfolio / VIP" },
  { key: "heart-pulse", label: "Healthcare" },
  { key: "stethoscope", label: "Doctor / Clinic" },
  { key: "dumbbell", label: "Trainer / Fitness" },
  { key: "trophy", label: "Sports / Athlete" },
  { key: "graduation-cap", label: "Education" },
  { key: "utensils", label: "Restaurant" },
  { key: "building-2", label: "Real Estate" },
  { key: "plane", label: "Travel" },
  { key: "cpu", label: "AI & Tech" },
  { key: "briefcase", label: "Corporate / B2B" },
  { key: "user-check", label: "Personal Brand" },
  { key: "globe", label: "Global / SaaS" },
  { key: "sparkles", label: "Creative" },
  { key: "layers", label: "General" },
] as const;

export const INDUSTRY_ACCENT_OPTIONS = [
  {
    key: "teal",
    label: "Sea Green",
    badgeBg: "bg-[#18E0C0]/15 text-[#18E0C0] border-[#18E0C0]/30",
    labelText: "text-[#18E0C0]",
    dot: "bg-[#18E0C0]",
  },
  {
    key: "blue",
    label: "Ocean Blue",
    badgeBg: "bg-[#22B8F6]/15 text-[#22B8F6] border-[#22B8F6]/30",
    labelText: "text-[#22B8F6]",
    dot: "bg-[#22B8F6]",
  },
  {
    key: "emerald",
    label: "Emerald",
    badgeBg: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    labelText: "text-emerald-400",
    dot: "bg-emerald-400",
  },
  {
    key: "amber",
    label: "Amber",
    badgeBg: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    labelText: "text-amber-400",
    dot: "bg-amber-400",
  },
  {
    key: "rose",
    label: "Rose",
    badgeBg: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    labelText: "text-rose-400",
    dot: "bg-rose-400",
  },
  {
    key: "sky",
    label: "Sky",
    badgeBg: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    labelText: "text-sky-400",
    dot: "bg-sky-400",
  },
  {
    key: "violet",
    label: "Violet",
    badgeBg: "bg-violet-500/15 text-violet-400 border-violet-500/30",
    labelText: "text-violet-400",
    dot: "bg-violet-400",
  },
] as const;

export function getAccentClasses(accentKey: string) {
  return (
    INDUSTRY_ACCENT_OPTIONS.find((a) => a.key === accentKey) || INDUSTRY_ACCENT_OPTIONS[0]
  );
}

export function IndustryIcon({
  iconKey,
  className = "h-5 w-5",
}: {
  iconKey: string;
  className?: string;
}) {
  switch (iconKey) {
    case "shopping-bag":
      return <ShoppingBag className={className} />;
    case "award":
      return <Award className={className} />;
    case "heart-pulse":
      return <HeartPulse className={className} />;
    case "stethoscope":
      return <Stethoscope className={className} />;
    case "dumbbell":
      return <Dumbbell className={className} />;
    case "trophy":
      return <Trophy className={className} />;
    case "graduation-cap":
      return <GraduationCap className={className} />;
    case "utensils":
      return <Utensils className={className} />;
    case "building-2":
      return <Building2 className={className} />;
    case "plane":
      return <Plane className={className} />;
    case "cpu":
      return <Cpu className={className} />;
    case "briefcase":
      return <Briefcase className={className} />;
    case "user-check":
      return <UserCheck className={className} />;
    case "globe":
      return <Globe className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    default:
      return <Layers className={className} />;
  }
}

import {
  BookOpen,
  Bot,
  Brain,
  BrainCircuit,
  Briefcase,
  Camera,
  Code2,
  Coffee,
  Compass,
  Cpu,
  Dumbbell,
  Film,
  FlaskConical,
  Globe,
  GraduationCap,
  Heart,
  Landmark,
  Leaf,
  Lightbulb,
  Music,
  Newspaper,
  Palette,
  PawPrint,
  PenLine,
  Plane,
  Quote,
  Repeat,
  Rocket,
  ShieldCheck,
  Smile,
  Sparkles,
  Sprout,
  Star,
  Sun,
  TrendingUp,
  TreePine,
  Users,
  UtensilsCrossed,
  Zap,
  Coins,
  type LucideIcon,
} from "lucide-react";
import { TOPICS } from "@/lib/topics";

const ICONS: Record<string, LucideIcon> = {
  "self-improvement": Sprout,
  psychology: Brain,
  mindfulness: Leaf,
  productivity: Zap,
  "personal-growth": TrendingUp,
  habits: Repeat,
  mindset: Sparkles,
  philosophy: Compass,
  spirituality: Sun,
  relationships: Heart,
  lifestyle: Coffee,
  creativity: Palette,
  writing: PenLine,
  books: BookOpen,
  reading: BookOpen,
  art: Palette,
  design: Palette,
  music: Music,
  film: Film,
  photography: Camera,
  poetry: Quote,
  travel: Plane,
  food: UtensilsCrossed,
  cooking: UtensilsCrossed,
  health: Heart,
  fitness: Dumbbell,
  science: FlaskConical,
  history: Landmark,
  culture: Globe,
  education: GraduationCap,
  learning: Lightbulb,
  career: Compass,
  money: Coins,
  finance: TrendingUp,
  business: Briefcase,
  marketing: TrendingUp,
  leadership: Star,
  startup: Rocket,
  nature: TreePine,
  pets: PawPrint,
  parenting: Users,
  sports: Dumbbell,
  humor: Smile,
  astrology: Star,
  society: Users,
  technology: Cpu,
  "artificial-intelligence": Bot,
  "machine-learning": BrainCircuit,
  "data-science": TrendingUp,
  programming: Code2,
  javascript: Code2,
  typescript: Code2,
  react: Code2,
  nodejs: Code2,
  python: Code2,
  "web-development": Globe,
  cybersecurity: ShieldCheck,
};

export function tagLabel(tag: string): string {
  const known = TOPICS.find((t) => t.slug === tag);
  if (known) return known.label;
  if (tag.startsWith("@")) return "Author pick";
  if (tag === "saved") return "Saved story";
  return tag
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Branded fallback cover for stories without a usable thumbnail. */
export default function TopicCover({ tag, className = "" }: { tag: string; className?: string }) {
  const Icon = ICONS[tag] || Newspaper;
  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#18265c] via-[#101c46] to-[#0a1230] ${className}`}
      aria-hidden="true"
    >
      <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#ffc94d]/[0.13] blur-2xl" />
      <div className="absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-[#5b7cfa]/[0.16] blur-2xl" />
      <div
        className="absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.10) 1px, transparent 0)",
          backgroundSize: "22px 22px",
        }}
      />
      <span className="relative flex h-[72px] w-[72px] items-center justify-center rounded-[24px] border border-white/10 bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-sm sm:h-20 sm:w-20">
        <Icon className="h-9 w-9 text-[#ffc94d] sm:h-10 sm:w-10" strokeWidth={1.7} />
      </span>
      <span className="absolute bottom-3.5 left-4 rounded-full bg-black/25 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-white/80 backdrop-blur-sm">
        {tagLabel(tag)}
      </span>
    </div>
  );
}

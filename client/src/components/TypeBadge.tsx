import { cn } from "@/lib/utils";

const TYPE_COLORS: Record<string, string> = {
  normal: "bg-slate-200 text-slate-700",
  fire: "bg-orange-500 text-white",
  water: "bg-blue-500 text-white",
  electric: "bg-yellow-400 text-yellow-900",
  grass: "bg-green-500 text-white",
  ice: "bg-cyan-200 text-cyan-800",
  fighting: "bg-red-700 text-white",
  poison: "bg-purple-500 text-white",
  ground: "bg-amber-600 text-white",
  flying: "bg-indigo-300 text-indigo-900",
  psychic: "bg-pink-500 text-white",
  bug: "bg-lime-500 text-lime-900",
  rock: "bg-stone-500 text-white",
  ghost: "bg-violet-700 text-white",
  dragon: "bg-indigo-600 text-white",
  steel: "bg-slate-400 text-white",
  fairy: "bg-pink-300 text-pink-900",
};

interface TypeBadgeProps {
  type: string;
  className?: string;
}

export function TypeBadge({ type, className }: TypeBadgeProps) {
  return (
    <span
      className={cn(
        "px-3 py-1 rounded-lg text-sm font-bold capitalize shadow-sm tracking-wide",
        TYPE_COLORS[type] || "bg-slate-200 text-slate-700",
        className
      )}
    >
      {type}
    </span>
  );
}

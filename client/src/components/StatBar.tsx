import { motion } from "framer-motion";

interface StatBarProps {
  label: string;
  value: number;
  max?: number;
  color?: string;
}

export function StatBar({ label, value, max = 255, color = "bg-primary" }: StatBarProps) {
  const percentage = Math.min((value / max) * 100, 100);

  return (
    <div className="flex items-center gap-4 text-sm mb-3">
      <span className="w-24 font-bold text-slate-500 uppercase tracking-wider text-xs">
        {label === "hp" ? "HP" : label === "special-attack" ? "Sp. Atk" : label === "special-defense" ? "Sp. Def" : label}
      </span>
      <span className="w-8 font-bold text-right tabular-nums">{value}</span>
      <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
    </div>
  );
}

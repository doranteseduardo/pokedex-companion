import { TypeBadge } from "./TypeBadge";
import { Shield, Target, Minus } from "lucide-react";

const TYPE_CHART: Record<string, { weak: string[], resist: string[], immune: string[] }> = {
  normal: { weak: ["fighting"], resist: [], immune: ["ghost"] },
  fire: { weak: ["water", "ground", "rock"], resist: ["fire", "grass", "ice", "bug", "steel", "fairy"], immune: [] },
  water: { weak: ["electric", "grass"], resist: ["fire", "water", "ice", "steel"], immune: [] },
  electric: { weak: ["ground"], resist: ["electric", "flying", "steel"], immune: [] },
  grass: { weak: ["fire", "ice", "poison", "flying", "bug"], resist: ["water", "electric", "grass", "ground"], immune: [] },
  ice: { weak: ["fire", "fighting", "rock", "steel"], resist: ["ice"], immune: [] },
  fighting: { weak: ["flying", "psychic", "fairy"], resist: ["bug", "rock", "dark"], immune: [] },
  poison: { weak: ["ground", "psychic"], resist: ["grass", "fighting", "poison", "bug", "fairy"], immune: [] },
  ground: { weak: ["water", "grass", "ice"], resist: ["poison", "rock"], immune: ["electric"] },
  flying: { weak: ["electric", "ice", "rock"], resist: ["grass", "fighting", "bug"], immune: ["ground"] },
  psychic: { weak: ["bug", "ghost", "dark"], resist: ["fighting", "psychic"], immune: [] },
  bug: { weak: ["fire", "flying", "rock"], resist: ["grass", "fighting", "ground"], immune: [] },
  rock: { weak: ["water", "grass", "fighting", "ground", "steel"], resist: ["normal", "fire", "poison", "flying"], immune: [] },
  ghost: { weak: ["ghost", "dark"], resist: ["poison", "bug"], immune: ["normal", "fighting"] },
  dragon: { weak: ["ice", "dragon", "fairy"], resist: ["fire", "water", "electric", "grass"], immune: [] },
  dark: { weak: ["fighting", "bug", "fairy"], resist: ["ghost", "dark"], immune: ["psychic"] },
  steel: { weak: ["fire", "fighting", "ground"], resist: ["normal", "grass", "ice", "flying", "psychic", "bug", "rock", "dragon", "steel", "fairy"], immune: ["poison"] },
  fairy: { weak: ["poison", "steel"], resist: ["fighting", "bug", "dark"], immune: ["dragon"] },
};

export function calculateTypeMatchup(types: string[]) {
  const multipliers: Record<string, number> = {};
  
  for (const type of types) {
    const chart = TYPE_CHART[type];
    if (!chart) continue;
    
    for (const weak of chart.weak) {
      multipliers[weak] = (multipliers[weak] || 1) * 2;
    }
    for (const resist of chart.resist) {
      multipliers[resist] = (multipliers[resist] || 1) * 0.5;
    }
    for (const immune of chart.immune) {
      multipliers[immune] = 0;
    }
  }
  
  const weaknesses = Object.entries(multipliers).filter(([, v]) => v > 1).map(([k, v]) => ({ type: k, multiplier: v }));
  const resistances = Object.entries(multipliers).filter(([, v]) => v > 0 && v < 1).map(([k, v]) => ({ type: k, multiplier: v }));
  const immunities = Object.entries(multipliers).filter(([, v]) => v === 0).map(([k]) => k);
  
  return { weaknesses, resistances, immunities };
}

interface TypeMatchupProps {
  types: string[];
}

export function TypeMatchup({ types }: TypeMatchupProps) {
  const { weaknesses, resistances, immunities } = calculateTypeMatchup(types);
  
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-widest text-destructive flex items-center gap-2">
          <Target className="w-3 h-3" />
          Weak To
        </h4>
        <div className="flex flex-wrap gap-2">
          {weaknesses.length === 0 ? (
            <span className="text-sm text-muted-foreground">None</span>
          ) : (
            weaknesses.map(({ type, multiplier }) => (
              <div key={type} className="flex items-center gap-1">
                <TypeBadge type={type} />
                <span className="text-xs font-bold text-destructive">{multiplier}x</span>
              </div>
            ))
          )}
        </div>
      </div>
      
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-widest text-green-600 dark:text-green-400 flex items-center gap-2">
          <Shield className="w-3 h-3" />
          Resistant To
        </h4>
        <div className="flex flex-wrap gap-2">
          {resistances.length === 0 ? (
            <span className="text-sm text-muted-foreground">None</span>
          ) : (
            resistances.map(({ type, multiplier }) => (
              <div key={type} className="flex items-center gap-1">
                <TypeBadge type={type} />
                <span className="text-xs font-bold text-green-600 dark:text-green-400">{multiplier}x</span>
              </div>
            ))
          )}
        </div>
      </div>
      
      {immunities.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Minus className="w-3 h-3" />
            Immune To
          </h4>
          <div className="flex flex-wrap gap-2">
            {immunities.map((type) => (
              <TypeBadge key={type} type={type} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

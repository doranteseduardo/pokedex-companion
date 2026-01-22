import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import type { PokemonBasic } from "@/hooks/use-pokemon";
import { useFavorites, useToggleFavorite } from "@/hooks/use-pokemon";

interface PokemonCardProps {
  pokemon: PokemonBasic;
  index?: number;
}

export function PokemonCard({ pokemon, index = 0 }: PokemonCardProps) {
  const { data: favorites = [] } = useFavorites();
  const { mutate: toggleFavorite, isPending } = useToggleFavorite();

  const isFavorite = favorites.some((f) => f.pokemonId === pokemon.id);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(pokemon);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: (index % 10) * 0.05 }}
    >
      <Link href={`/pokemon/${pokemon.id}`} className="block group">
        <div className="pokemon-card relative bg-white dark:bg-card rounded-3xl p-6 border border-border/50 shadow-sm hover:border-primary/20 overflow-visible h-full">
          {/* Background ID Watermark */}
          <span className="absolute top-4 right-6 text-6xl font-black text-slate-100 dark:text-slate-800/50 z-0 pointer-events-none select-none font-display">
            #{String(pokemon.id).padStart(3, "0")}
          </span>

          {/* Content Container */}
          <div className="relative z-10 flex flex-col items-center">
            {/* Image with glow effect */}
            <div className="relative w-40 h-40 mb-4 group-hover:scale-110 transition-transform duration-300">
              <div className="absolute inset-0 bg-primary/20 blur-[40px] rounded-full scale-75 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <img
                src={pokemon.image}
                alt={pokemon.name}
                className="w-full h-full object-contain drop-shadow-xl relative z-10"
                loading="lazy"
              />
            </div>

            <h3 className="text-xl font-bold capitalize text-foreground mb-1 font-display tracking-tight group-hover:text-primary transition-colors">
              {pokemon.name}
            </h3>

            {/* Action Bar */}
            <button
              onClick={handleFavoriteClick}
              disabled={isPending}
              className={cn(
                "mt-4 p-2.5 rounded-full transition-all duration-300",
                isFavorite
                  ? "bg-red-50 text-red-500 hover:bg-red-100 shadow-sm"
                  : "bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
              )}
            >
              <Heart
                className={cn("w-5 h-5", isFavorite && "fill-current")}
              />
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

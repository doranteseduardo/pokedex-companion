import { useRoute } from "wouter";
import { usePokemonDetail } from "@/hooks/use-pokemon";
import { Loader2, ArrowLeft, Heart, Ruler, Weight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { TypeBadge } from "@/components/TypeBadge";
import { StatBar } from "@/components/StatBar";
import { motion } from "framer-motion";
import { useFavorites, useToggleFavorite } from "@/hooks/use-pokemon";
import { cn } from "@/lib/utils";

export default function PokemonDetail() {
  const [, params] = useRoute("/pokemon/:id");
  const id = parseInt(params?.id || "0");
  const { data: pokemon, isLoading, error } = usePokemonDetail(id);
  const { data: favorites = [] } = useFavorites();
  const { mutate: toggleFavorite, isPending } = useToggleFavorite();

  const isFavorite = favorites.some((f) => f.pokemonId === id);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !pokemon) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Pokémon not found</h2>
        <Link href="/">
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Pokedex
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="mb-8">
        <Link href="/">
          <Button variant="ghost" className="hover:bg-primary/10 hover:text-primary">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Pokedex
          </Button>
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-12 items-start">
        {/* Visuals Column */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative aspect-square rounded-[3rem] bg-gradient-to-br from-primary/5 to-primary/20 flex items-center justify-center p-12 overflow-hidden"
        >
          <div className="absolute top-10 right-10 text-9xl font-black text-primary/5 select-none">
            #{String(pokemon.id).padStart(3, "0")}
          </div>
          <img
            src={pokemon.sprites.other["official-artwork"].front_default}
            alt={pokemon.name}
            className="w-full h-full object-contain relative z-10 drop-shadow-2xl"
          />
        </motion.div>

        {/* Info Column */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <h1 className="text-4xl md:text-6xl font-black capitalize tracking-tighter">
                {pokemon.name}
              </h1>
              <div className="flex flex-wrap gap-2">
                {pokemon.types.map((t) => (
                  <TypeBadge key={t.type.name} type={t.type.name} size="lg" />
                ))}
              </div>
            </div>
            <Button
              size="icon"
              variant={isFavorite ? "default" : "outline"}
              className={cn(
                "h-14 w-14 rounded-2xl transition-all duration-300",
                isFavorite && "bg-red-500 hover:bg-red-600 border-none shadow-lg shadow-red-500/20"
              )}
              onClick={() => toggleFavorite({
                id: pokemon.id,
                name: pokemon.name,
                image: pokemon.sprites.other["official-artwork"].front_default,
                url: ""
              })}
              disabled={isPending}
            >
              <Heart className={cn("w-6 h-6", isFavorite && "fill-current")} />
            </Button>
          </div>

          {/* Physical Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-card p-6 rounded-3xl border border-border/50 flex flex-col items-center text-center space-y-2">
              <Ruler className="w-5 h-5 text-muted-foreground" />
              <div className="text-2xl font-bold">{pokemon.height / 10}m</div>
              <div className="text-sm text-muted-foreground font-medium">Height</div>
            </div>
            <div className="bg-card p-6 rounded-3xl border border-border/50 flex flex-col items-center text-center space-y-2">
              <Weight className="w-5 h-5 text-muted-foreground" />
              <div className="text-2xl font-bold">{pokemon.weight / 10}kg</div>
              <div className="text-sm text-muted-foreground font-medium">Weight</div>
            </div>
          </div>

          {/* Base Stats */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold font-display tracking-tight">Base Stats</h2>
            <div className="bg-card p-6 rounded-3xl border border-border/50 space-y-4">
              {pokemon.stats.map((s) => (
                <StatBar
                  key={s.stat.name}
                  label={s.stat.name}
                  value={s.base_stat}
                />
              ))}
            </div>
          </div>

          {/* Abilities */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold font-display tracking-tight">Abilities</h2>
            <div className="flex flex-wrap gap-2">
              {pokemon.abilities.map((a) => (
                <div 
                  key={a.ability.name}
                  className="px-4 py-2 rounded-xl bg-secondary font-medium capitalize"
                >
                  {a.ability.name.replace("-", " ")}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
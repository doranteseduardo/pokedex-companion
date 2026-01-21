import { useFavorites } from "@/hooks/use-pokemon";
import { PokemonCard } from "@/components/PokemonCard";
import { Link } from "wouter";
import { ArrowLeft, Ghost } from "lucide-react";
import type { PokemonBasic } from "@/hooks/use-pokemon";

export default function Favorites() {
  const { data: favorites, isLoading } = useFavorites();

  // Convert favorites to PokemonBasic structure for the card
  const favoritePokemon: PokemonBasic[] = favorites?.map(f => ({
    id: f.pokemonId,
    name: f.name,
    image: f.sprite,
    url: `https://pokeapi.co/api/v2/pokemon/${f.pokemonId}`
  })) || [];

  return (
    <div className="space-y-12 pb-20">
      <section className="relative pt-12 pb-8 px-4 container mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight text-foreground mb-4">
              My <span className="text-primary">Team</span>
            </h1>
            <p className="text-lg text-muted-foreground">
              Your personally selected collection of favorites.
            </p>
          </div>
          <Link href="/">
            <button className="flex items-center gap-2 px-6 py-3 rounded-full bg-white shadow-md border border-border hover:bg-slate-50 transition-colors font-semibold">
              <ArrowLeft className="w-5 h-5" />
              Back to Dex
            </button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-72 bg-slate-100 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : favoritePokemon.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[40vh] text-center p-8 bg-white/50 rounded-3xl border-2 border-dashed border-slate-200">
            <div className="bg-slate-100 p-6 rounded-full mb-6">
              <Ghost className="w-12 h-12 text-slate-400" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-2">No favorites yet</h3>
            <p className="text-muted-foreground max-w-md mb-8">
              Explore the Pokédex and click the heart icon to add Pokémon to your team!
            </p>
            <Link href="/">
              <button className="px-8 py-3 bg-primary text-primary-foreground rounded-xl font-bold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all">
                Go Explore
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
            {favoritePokemon.map((p, index) => (
              <PokemonCard key={p.id} pokemon={p} index={index} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

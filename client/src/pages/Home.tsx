import { useState } from "react";
import { usePokemonList } from "@/hooks/use-pokemon";
import { PokemonCard } from "@/components/PokemonCard";
import { SearchBar } from "@/components/SearchBar";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { data: pokemon, isLoading, error } = usePokemonList();
  const [search, setSearch] = useState("");

  const filteredPokemon = pokemon?.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8">
        <div className="bg-destructive/10 text-destructive p-4 rounded-full mb-4">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Failed to load Pokémon</h2>
        <p className="text-muted-foreground">Please check your connection and try again.</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-20">
      {/* Hero Section */}
      <section className="relative pt-12 pb-8 text-center space-y-6">
        <h1 className="text-5xl md:text-7xl font-display font-black tracking-tighter text-foreground bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">
          Who's that <br className="hidden sm:block" />
          <span className="text-primary">Pokémon?</span>
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          Explore the world of Pokémon. Search for your favorites and build your ultimate team.
        </p>
        
        <div className="pt-4">
          <SearchBar value={search} onChange={setSearch} />
        </div>
      </section>

      {/* Grid Section */}
      <section className="container mx-auto px-4">
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="h-72 bg-slate-100 dark:bg-slate-800 rounded-3xl animate-pulse"
              />
            ))}
          </div>
        ) : filteredPokemon?.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-2xl font-bold text-muted-foreground">No Pokémon found matching "{search}"</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
            {filteredPokemon?.map((p, index) => (
              <PokemonCard key={p.id} pokemon={p} index={index} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

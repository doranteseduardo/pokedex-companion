import { useState, useMemo } from "react";
import { usePokemonList, usePokemonTypes, REGIONS, type RegionName, usePokemonDetail, useSearchHistory, useAddSearchHistory } from "@/hooks/use-pokemon";
import { PokemonCard } from "@/components/PokemonCard";
import { SearchBar } from "@/components/SearchBar";
import { DailyChallengeWidget } from "@/components/DailyChallengeWidget";
import { Loader2, Filter, SlidersHorizontal, X, Sparkles, Clock } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";

function PokemonOfTheDay() {
  const [, setLocation] = useLocation();
  const today = new Date().toISOString().split('T')[0];
  const seed = today.split('-').reduce((acc, val) => acc + parseInt(val), 0);
  const pokemonId = (seed % 151) + 1;
  
  const { data: pokemon, isLoading } = usePokemonDetail(pokemonId);

  if (isLoading || !pokemon) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="container mx-auto px-4 mt-8"
    >
      <div 
        onClick={() => setLocation(`/pokemon/${pokemon.id}`)}
        className="group relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20 p-8 cursor-pointer hover:border-primary/40 transition-all duration-500"
      >
        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
          <Sparkles className="w-32 h-32 text-primary" />
        </div>
        
        <div className="relative flex flex-col md:flex-row items-center gap-8">
          <div className="relative w-48 h-48 flex-shrink-0">
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse" />
            <img 
              src={pokemon.sprites.other?.["official-artwork"].front_default} 
              alt={pokemon.name}
              className="w-full h-full object-contain relative z-10 drop-shadow-2xl group-hover:scale-110 transition-transform duration-500"
            />
          </div>
          
          <div className="flex-1 text-center md:text-left space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/20 text-primary text-xs font-black uppercase tracking-widest border border-primary/20">
              <Sparkles className="w-3 h-3" />
              Pokémon of the Day
            </div>
            
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase italic text-foreground group-hover:text-primary transition-colors">
              {pokemon.name}
            </h2>
            
            <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl italic">
              {(pokemon as any).flavor_text_entries?.find((e: any) => e.language.name === 'en')?.flavor_text.replace(/\f/g, ' ') || 
               `A mysterious Pokémon discovered in the Kanto region.`}
            </p>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-3">
              {pokemon.types.map(t => (
                <div key={t.type.name} className="px-4 py-1.5 rounded-xl bg-white/50 backdrop-blur-sm border border-white/20 text-xs font-bold uppercase">
                  {t.type.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Home() {
  const [region, setRegion] = useState<RegionName>("Kanto");
  const { data: pokemon, isLoading, error } = usePokemonList(region);
  const { data: allTypes } = usePokemonTypes();
  const [search, setSearch] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"id" | "name" | "height" | "weight">("id");
  const { data: searchHistory } = useSearchHistory();
  const { mutate: addSearchHistory } = useAddSearchHistory();

  const handleSearch = (value: string) => {
    setSearch(value);
    if (value.trim().length >= 3) {
      addSearchHistory(value.trim());
    }
  };

  const filteredPokemon = useMemo(() => {
    if (!pokemon) return [];
    
    let result = [...pokemon];

    // Search filter
    if (search) {
      result = result.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        String(p.id).includes(search)
      );
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "height") return (a as any).height - (b as any).height;
      if (sortBy === "weight") return (a as any).weight - (b as any).weight;
      return a.id - b.id;
    });

    return result;
  }, [pokemon, search, sortBy]);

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
    <div className="mobile-container space-y-8 pb-20">
      {/* Hero Section */}
      <section className="relative pt-6 sm:pt-12 pb-4 text-center space-y-6">
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-display font-black tracking-tighter text-foreground bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">
          Who's that <br className="hidden sm:block" />
          <span className="text-primary">Pokémon?</span>
        </h1>
        
        <div className="pt-4 px-4 max-w-2xl mx-auto flex gap-3">
          <div className="flex-1">
            <SearchBar value={search} onChange={handleSearch} />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="rounded-2xl">
                <SlidersHorizontal className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2">
              <DropdownMenuLabel>Sort By</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem checked={sortBy === "id"} onCheckedChange={() => setSortBy("id")}>Number</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={sortBy === "name"} onCheckedChange={() => setSortBy("name")}>Name</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={sortBy === "height"} onCheckedChange={() => setSortBy("height")}>Height</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={sortBy === "weight"} onCheckedChange={() => setSortBy("weight")}>Weight</DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </section>

      <PokemonOfTheDay />

      {/* Daily Challenge Widget */}
      <section className="container mx-auto px-4">
        <DailyChallengeWidget />
      </section>

      {/* Search History */}
      {searchHistory && searchHistory.length > 0 && !search && (
        <section className="container mx-auto px-4">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">Recent Searches</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {searchHistory.slice(0, 8).map((h: any) => (
              <Badge 
                key={h.id}
                variant="secondary" 
                className="cursor-pointer"
                onClick={() => setSearch(h.query)}
                data-testid={`badge-search-history-${h.id}`}
              >
                {h.query}
              </Badge>
            ))}
          </div>
        </section>
      )}

      {/* Region Filter */}
      <section>
        <Tabs value={region} onValueChange={(v) => setRegion(v as RegionName)} className="w-full">
          <ScrollArea className="w-full whitespace-nowrap rounded-lg">
            <TabsList className="inline-flex w-full sm:w-auto h-11 p-1 bg-muted/50">
              {REGIONS.map((r) => (
                <TabsTrigger 
                  key={r.name} 
                  value={r.name}
                  className="px-6 rounded-md font-medium transition-all data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm"
                >
                  {r.name}
                </TabsTrigger>
              ))}
            </TabsList>
            <ScrollBar orientation="horizontal" className="invisible" />
          </ScrollArea>
        </Tabs>
      </section>

      {/* Grid Section */}
      <section>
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

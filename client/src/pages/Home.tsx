import { useState, useMemo } from "react";
import { usePokemonList, usePokemonTypes, REGIONS, type RegionName, usePokemonDetail } from "@/hooks/use-pokemon";
import { PokemonCard } from "@/components/PokemonCard";
import { SearchBar } from "@/components/SearchBar";
import { Loader2, Filter, SlidersHorizontal, X } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";

export default function Home() {
  const [region, setRegion] = useState<RegionName>("Kanto");
  const { data: pokemon, isLoading, error } = usePokemonList(region);
  const { data: allTypes } = usePokemonTypes();
  const [search, setSearch] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"id" | "name" | "height" | "weight">("id");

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
    <div className="space-y-8 pb-20">
      {/* Hero Section */}
      <section className="relative pt-12 pb-4 text-center space-y-6">
        <h1 className="text-5xl md:text-7xl font-display font-black tracking-tighter text-foreground bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">
          Who's that <br className="hidden sm:block" />
          <span className="text-primary">Pokémon?</span>
        </h1>
        
        <div className="pt-4 px-4 max-w-2xl mx-auto flex gap-3">
          <div className="flex-1">
            <SearchBar value={search} onChange={setSearch} />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="h-14 w-14 rounded-2xl shrink-0">
                <SlidersHorizontal className="w-6 h-6" />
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

      {/* Region Filter */}
      <section className="container mx-auto px-4">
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

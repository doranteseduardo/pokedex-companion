import { useState } from "react";
import { usePokemonList, usePokemonDetail } from "@/hooks/use-pokemon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { TypeBadge } from "@/components/TypeBadge";
import { StatBar } from "@/components/StatBar";
import { X, Plus, Scale, ArrowLeftRight } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

function PokemonSlot({ pokemonId, onRemove, onSelect }: { pokemonId: number | null; onRemove: () => void; onSelect: (id: number) => void }) {
  const { data: pokemon } = usePokemonDetail(pokemonId || 0);
  const { data: allPokemon } = usePokemonList("Kanto");
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  const filtered = allPokemon?.filter((p: { name: string; id: number }) => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    String(p.id).includes(search)
  ).slice(0, 8);

  if (!pokemonId) {
    return (
      <Card className="flex-1 min-w-0 w-full sm:min-w-[280px] rounded-[2rem] border-dashed border-2 border-muted-foreground/20">
        <CardContent className="p-6 flex flex-col items-center justify-center min-h-[400px] gap-4">
          {showSearch ? (
            <div className="w-full space-y-4">
              <Input
                placeholder="Search Pokémon..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="rounded-xl"
                autoFocus
                data-testid="input-compare-search"
              />
              <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto">
                {filtered?.map((p: { id: number; name: string; image: string }) => (
                  <Button
                    key={p.id}
                    variant="ghost"
                    className="justify-start gap-2 h-auto py-2"
                    onClick={() => {
                      onSelect(p.id);
                      setShowSearch(false);
                      setSearch("");
                    }}
                    data-testid={`button-select-pokemon-${p.id}`}
                  >
                    <img src={p.image} alt={p.name} className="w-8 h-8" />
                    <span className="capitalize text-xs truncate">{p.name}</span>
                  </Button>
                ))}
              </div>
              <Button variant="ghost" size="sm" onClick={() => setShowSearch(false)} className="w-full">
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              className="rounded-2xl h-16 px-8 gap-3"
              onClick={() => setShowSearch(true)}
              data-testid="button-add-pokemon-compare"
            >
              <Plus className="w-5 h-5" />
              Add Pokémon
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  if (!pokemon) return null;

  return (
    <Card className="flex-1 min-w-0 w-full sm:min-w-[280px] rounded-[2rem] overflow-hidden">
      <CardContent className="p-0">
        <div className="relative bg-gradient-to-br from-primary/5 to-primary/10 p-6 pb-0">
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 h-8 w-8 rounded-full bg-background/80"
            onClick={onRemove}
            data-testid="button-remove-compare"
          >
            <X className="w-4 h-4" />
          </Button>
          <motion.img
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            src={pokemon.sprites.other["official-artwork"].front_default}
            alt={pokemon.name}
            className="w-48 h-48 mx-auto object-contain drop-shadow-xl"
          />
        </div>
        
        <div className="p-6 space-y-4">
          <div className="text-center">
            <p className="text-xs text-muted-foreground font-bold">#{String(pokemon.id).padStart(3, "0")}</p>
            <h3 className="text-xl font-black capitalize">{pokemon.name}</h3>
            <div className="flex justify-center gap-2 mt-2">
              {pokemon.types.map(t => <TypeBadge key={t.type.name} type={t.type.name} />)}
            </div>
          </div>
          
          <div className="space-y-3">
            {pokemon.stats.map(s => (
              <StatBar key={s.stat.name} label={s.stat.name} value={s.base_stat} compact />
            ))}
          </div>
          
          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <div className="text-center">
              <p className="text-2xl font-bold">{pokemon.height / 10}m</p>
              <p className="text-xs text-muted-foreground">Height</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">{pokemon.weight / 10}kg</p>
              <p className="text-xs text-muted-foreground">Weight</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Compare() {
  const [slots, setSlots] = useState<(number | null)[]>([null, null]);

  const addSlot = () => {
    if (slots.length < 3) {
      setSlots([...slots, null]);
    }
  };

  const removeSlot = (index: number) => {
    if (slots.length > 2) {
      setSlots(slots.filter((_, i) => i !== index));
    } else {
      const newSlots = [...slots];
      newSlots[index] = null;
      setSlots(newSlots);
    }
  };

  const selectPokemon = (index: number, id: number) => {
    const newSlots = [...slots];
    newSlots[index] = id;
    setSlots(newSlots);
  };

  return (
    <div className="mobile-container space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-primary/10 text-primary">
          <Scale className="w-5 h-5" />
          <span className="font-bold uppercase tracking-widest text-sm">Compare Pokémon</span>
        </div>
        <h1 className="text-4xl font-black tracking-tighter">Side by Side</h1>
        <p className="text-muted-foreground">Compare stats, types, and abilities of your favorite Pokémon</p>
      </div>

      <div className="flex flex-wrap gap-6 justify-center items-stretch">
        {slots.map((slot, index) => (
          <PokemonSlot
            key={index}
            pokemonId={slot}
            onRemove={() => removeSlot(index)}
            onSelect={(id) => selectPokemon(index, id)}
          />
        ))}
      </div>

      {slots.length < 3 && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            className="rounded-2xl gap-2"
            onClick={addSlot}
            data-testid="button-add-slot"
          >
            <Plus className="w-4 h-4" />
            Add Third Pokémon
          </Button>
        </div>
      )}
    </div>
  );
}

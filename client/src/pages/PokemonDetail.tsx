import { useRoute } from "wouter";
import { useState } from "react";
import { usePokemonDetail, usePokemonSpecies, useTeams, useCreateTeam, useEvolutionChain, useAbility, usePokemonNote, useSavePokemonNote } from "@/hooks/use-pokemon";
import { Loader2, ArrowLeft, Heart, Ruler, Weight, SwatchBook, Volume2, Info, Plus, Users, Zap, Shield, Target, Swords, Brain, Fingerprint, Dna, MapPin, Egg, HeartPulse, Sparkles, StickyNote, Save } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { TypeBadge } from "@/components/TypeBadge";
import { StatBar } from "@/components/StatBar";
import { motion, AnimatePresence } from "framer-motion";
import { useFavorites, useToggleFavorite } from "@/hooks/use-pokemon";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

function AbilityInfo({ name }: { name: string }) {
  const { data: ability, isLoading } = useAbility(name);

  if (isLoading) return <Loader2 className="w-3 h-3 animate-spin" />;
  
  const effect = ability?.effect_entries.find(e => e.language.name === "en")?.short_effect;
  
  return (
    <div className="max-w-xs p-2">
      <p className="text-xs leading-relaxed">{effect || "No description available."}</p>
    </div>
  );
}

export default function PokemonDetail() {
  const [, params] = useRoute("/pokemon/:id");
  const id = parseInt(params?.id || "0");
  const [isShiny, setIsShiny] = useState(false);
  const { data: pokemon, isLoading: isPokemonLoading, error: pokemonError } = usePokemonDetail(id);
  const speciesId = id > 10000 && pokemon?.species?.url ? pokemon.species.url.split("/").filter(Boolean).pop() : id;
  const { data: species, isLoading: isSpeciesLoading } = usePokemonSpecies(speciesId ? parseInt(speciesId.toString()) : id);
  const { data: evolution, isLoading: isEvolutionLoading } = useEvolutionChain(species?.evolution_chain?.url);
  const { data: favorites = [] } = useFavorites();
  const { data: teams = [] } = useTeams();
  const { mutate: toggleFavorite, isPending } = useToggleFavorite();
  const { mutate: createTeam } = useCreateTeam();
  const { toast } = useToast();
  const { data: pokemonNote } = usePokemonNote(id);
  const { mutate: saveNote, isPending: isSavingNote } = useSavePokemonNote();
  const [noteText, setNoteText] = useState("");

  const isFavorite = favorites.some((f) => f.pokemonId === id);

  const description = species?.flavor_text_entries
    .find((entry) => entry.language.name === "en")
    ?.flavor_text.replace(/\f/g, " ");

  const playCry = () => {
    if (pokemon?.cries?.latest) {
      const audio = new Audio(pokemon.cries.latest);
      audio.play();
    }
  };

  const handleAddToTeam = (teamId: number) => {
    const team = teams.find(t => t.id === teamId);
    if (!team) return;

    if (team.members.length >= 6) {
      toast({ title: "Team Full", description: "This team already has 6 Pokemon.", variant: "destructive" });
      return;
    }

    if (team.members.some(m => m.pokemonId === id)) {
      toast({ title: "Already in Team", description: "This Pokemon is already in this team.", variant: "destructive" });
      return;
    }

    const members = [...team.members.map(m => ({
      pokemonId: m.pokemonId,
      name: m.name,
      sprite: m.sprite,
      slot: m.slot
    })), {
      pokemonId: id,
      name: pokemon!.name,
      sprite: pokemon!.sprites.other["official-artwork"].front_default,
      slot: team.members.length + 1
    }];

    createTeam({
      team: { name: team.name, description: team.description || undefined },
      members: members as any
    });
  };

  const isLoading = isPokemonLoading || isSpeciesLoading || isEvolutionLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (pokemonError || !pokemon) {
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

  const renderEvolution = (chain: any) => {
    const speciesId = chain.species.url.split("/").filter(Boolean).pop();
    const spriteUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${speciesId}.png`;
    
    return (
      <div className="flex flex-col md:flex-row items-center gap-4">
        <Link href={`/pokemon/${speciesId}`}>
          <div className={cn(
            "flex flex-col items-center p-4 rounded-[2rem] border transition-all hover:scale-105",
            parseInt(speciesId!) === id ? "bg-primary/10 border-primary/30" : "bg-card border-border/50"
          )}>
            <img src={spriteUrl} alt={chain.species.name} className="w-24 h-24 object-contain" />
            <span className="text-xs font-bold capitalize mt-2">{chain.species.name}</span>
          </div>
        </Link>
        {chain.evolves_to.length > 0 && (
          <div className="flex flex-col gap-4">
            {chain.evolves_to.map((evo: any) => (
              <div key={evo.species.name} className="flex items-center gap-4">
                <div className="hidden md:block w-8 h-px bg-border" />
                {renderEvolution(evo)}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="mb-8 flex items-center justify-between">
        <Link href="/">
          <Button variant="ghost" className="hover:bg-primary/10 hover:text-primary">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Pokedex
          </Button>
        </Link>
        {pokemon.cries?.latest && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={playCry}
            className="rounded-full px-4 hover:bg-primary/5 hover:text-primary transition-colors"
          >
            <Volume2 className="w-4 h-4 mr-2" />
            Play Cry
          </Button>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-12 items-start">
        {/* Visuals Column */}
        <div className="space-y-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative aspect-square rounded-[3rem] bg-gradient-to-br from-primary/5 to-primary/20 flex items-center justify-center p-12 overflow-hidden"
          >
            <div className="absolute top-10 right-10 text-9xl font-black text-primary/5 select-none">
              #{String(pokemon.id).padStart(3, "0")}
            </div>
            <AnimatePresence mode="wait">
              <motion.img
                key={isShiny ? "shiny" : "default"}
                initial={{ opacity: 0, scale: 0.8, rotate: isShiny ? 5 : -5 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: "spring", damping: 15 }}
                src={isShiny ? pokemon.sprites.other["official-artwork"].front_shiny : pokemon.sprites.other["official-artwork"].front_default}
                alt={pokemon.name}
                className="w-full h-full object-contain relative z-10 drop-shadow-2xl"
              />
            </AnimatePresence>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsShiny(!isShiny)}
              className={cn(
                "absolute bottom-6 right-6 rounded-2xl h-12 px-4 gap-2 border-border/50 bg-background/80 backdrop-blur-sm transition-all z-20",
                isShiny && "text-yellow-500 border-yellow-500/50 bg-yellow-500/10"
              )}
            >
              <Sparkles className={cn("w-4 h-4", isShiny && "fill-current")} />
              <span className="text-xs font-bold uppercase tracking-wider">Shiny</span>
            </Button>
          </motion.div>

          {/* Training & Breeding Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-card p-6 rounded-[2rem] border border-border/50 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center">
                <Swords className="w-3 h-3 mr-2" />
                Training
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-muted-foreground">Base Exp</span>
                  <span className="text-sm font-bold">{pokemon.base_experience}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-muted-foreground">Capture Rate</span>
                  <span className="text-sm font-bold">{species?.capture_rate ?? 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-muted-foreground">Growth Rate</span>
                  <span className="text-sm font-bold capitalize">{species?.growth_rate?.name?.replace("-", " ") ?? "Unknown"}</span>
                </div>
              </div>
            </div>
            <div className="bg-card p-6 rounded-[2rem] border border-border/50 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center">
                <Egg className="w-3 h-3 mr-2" />
                Breeding
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-muted-foreground">Egg Groups</span>
                  <div className="flex flex-wrap justify-end gap-1">
                    {species?.egg_groups.map(g => (
                      <Badge key={g.name} variant="secondary" className="text-[10px] capitalize px-1.5 h-4">{g.name}</Badge>
                    ))}
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-muted-foreground">Gender Rate</span>
                  <span className="text-sm font-bold">
                    {!species ? "Unknown" : species.gender_rate === -1 ? "Genderless" : (
                      <span className="flex items-center gap-2">
                        <span className="text-blue-500">{(8 - species.gender_rate) * 12.5}% ♂</span>
                        <span className="text-pink-500">{species.gender_rate * 12.5}% ♀</span>
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-muted-foreground">Happiness</span>
                  <span className="text-sm font-bold">{species?.base_happiness ?? 0}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Alternate Forms / Varieties */}
          {species?.varieties && species.varieties.length > 1 && (
            <div className="bg-card p-6 rounded-[2.5rem] border border-border/50">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4 flex items-center">
                <SwatchBook className="w-4 h-4 mr-2" />
                Forms & Varieties
              </h3>
              <div className="flex flex-wrap gap-2">
                {species.varieties.map((v) => {
                  const variantId = v.pokemon.url.split("/").filter(Boolean).pop();
                  return (
                    <Link key={v.pokemon.name} href={`/pokemon/${variantId}`}>
                      <Button 
                        variant={v.pokemon.name === pokemon.name ? "default" : "outline"}
                        size="sm"
                        className="capitalize rounded-xl h-9"
                      >
                        {v.pokemon.name.replace(pokemon.name + "-", "") || "Standard"}
                      </Button>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Info Column */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2">
              <h1 className="text-3xl sm:text-4xl md:text-6xl font-black capitalize tracking-tighter">
                {pokemon.name}
              </h1>
              <div className="flex flex-wrap gap-2">
                {pokemon.types.map((t) => (
                  <TypeBadge key={t.type.name} type={t.type.name} />
                ))}
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="icon"
                    variant="outline"
                    className="rounded-2xl transition-all duration-300 hover:bg-primary/5 hover:text-primary"
                  >
                    <Plus className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2">
                  <DropdownMenuLabel>Add to Team</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {teams.length === 0 ? (
                    <div className="p-4 text-center">
                      <p className="text-xs text-muted-foreground mb-2">No teams created yet</p>
                      <Link href="/teams">
                        <Button size="sm" variant="ghost" className="w-full text-xs">Create a Team</Button>
                      </Link>
                    </div>
                  ) : (
                    teams.map((team) => (
                      <DropdownMenuItem 
                        key={team.id} 
                        onClick={() => handleAddToTeam(team.id)}
                        className="rounded-xl cursor-pointer py-3"
                      >
                        <Users className="w-4 h-4 mr-2 opacity-50" />
                        <span className="font-medium truncate">{team.name}</span>
                        <span className="ml-auto text-[10px] text-muted-foreground">{team.members.length}/6</span>
                      </DropdownMenuItem>
                    ))
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                size="icon"
                variant={isFavorite ? "default" : "outline"}
                className={cn(
                  "rounded-2xl transition-all duration-300",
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
                <Heart className={cn("w-5 h-5", isFavorite && "fill-current")} />
              </Button>
            </div>
          </div>

          {description && (
            <p className="text-lg text-muted-foreground leading-relaxed italic border-l-4 border-primary/20 pl-6 py-2">
              "{description}"
            </p>
          )}

          <Tabs defaultValue="about" className="w-full">
            <TabsList className="w-full bg-muted/50 p-1 rounded-2xl h-auto flex-wrap gap-1">
              <TabsTrigger value="about" className="flex-1 min-w-[60px] rounded-xl text-xs sm:text-sm px-2 sm:px-3 py-2">About</TabsTrigger>
              <TabsTrigger value="stats" className="flex-1 min-w-[60px] rounded-xl text-xs sm:text-sm px-2 sm:px-3 py-2">Stats</TabsTrigger>
              <TabsTrigger value="relations" className="flex-1 min-w-[60px] rounded-xl text-xs sm:text-sm px-2 sm:px-3 py-2">Types</TabsTrigger>
              <TabsTrigger value="moves" className="flex-1 min-w-[60px] rounded-xl text-xs sm:text-sm px-2 sm:px-3 py-2">Moves</TabsTrigger>
              <TabsTrigger value="evolution" className="flex-1 min-w-[60px] rounded-xl text-xs sm:text-sm px-2 sm:px-3 py-2">Evo</TabsTrigger>
              <TabsTrigger value="notes" className="flex-1 min-w-[60px] rounded-xl text-xs sm:text-sm px-2 sm:px-3 py-2">Notes</TabsTrigger>
            </TabsList>

            <TabsContent value="about" className="mt-6 space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-card p-4 rounded-3xl border border-border/50 flex flex-col items-center text-center space-y-1">
                  <Ruler className="w-4 h-4 text-muted-foreground" />
                  <div className="text-xl font-bold">{pokemon.height / 10}m</div>
                  <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Height</div>
                </div>
                <div className="bg-card p-4 rounded-3xl border border-border/50 flex flex-col items-center text-center space-y-1">
                  <Weight className="w-4 h-4 text-muted-foreground" />
                  <div className="text-xl font-bold">{pokemon.weight / 10}kg</div>
                  <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Weight</div>
                </div>
                <div className="bg-card p-4 rounded-3xl border border-border/50 flex flex-col items-center text-center space-y-1">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <div className="text-xl font-bold capitalize">{species?.habitat?.name ?? "None"}</div>
                  <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Habitat</div>
                </div>
                <div className="bg-card p-4 rounded-3xl border border-border/50 flex flex-col items-center text-center space-y-1">
                  <Dna className="w-4 h-4 text-muted-foreground" />
                  <div className="text-xl font-bold capitalize">{species?.shape?.name ?? "None"}</div>
                  <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Shape</div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-bold font-display flex items-center">
                  <Brain className="w-5 h-5 mr-2 text-primary" />
                  Abilities
                </h3>
                <div className="flex flex-wrap gap-3">
                  {pokemon.abilities.map((a) => (
                    <TooltipProvider key={a.ability.name}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div 
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary border border-border/50 group cursor-help hover:border-primary/30 transition-colors"
                          >
                            <span className="font-semibold capitalize text-foreground">
                              {a.ability.name.replace("-", " ")}
                            </span>
                            {a.is_hidden && (
                              <Badge variant="outline" className="text-[10px] uppercase tracking-wider h-5 px-1.5 bg-primary/5 text-primary border-primary/20">
                                Hidden
                              </Badge>
                            )}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="bg-card border-border/50 p-3 rounded-2xl shadow-xl">
                          <div className="space-y-2">
                            <h4 className="font-bold capitalize text-sm">{a.ability.name.replace("-", " ")}</h4>
                            <AbilityInfo name={a.ability.name} />
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  ))}
                </div>
              </div>

              {pokemon.held_items.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold font-display flex items-center">
                    <Target className="w-5 h-5 mr-2 text-primary" />
                    Held Items
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {pokemon.held_items.map(item => (
                      <Badge key={item.item.name} variant="outline" className="capitalize py-1.5 px-3 rounded-lg border-border/50">
                        {item.item.name.replace("-", " ")}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="stats" className="mt-6 space-y-6">
              <div className="bg-card p-8 rounded-3xl border border-border/50 space-y-6">
                {pokemon.stats.map((s) => (
                  <StatBar
                    key={s.stat.name}
                    label={s.stat.name}
                    value={s.base_stat}
                  />
                ))}
                <Separator className="opacity-50" />
                <div className="flex items-center justify-between px-2">
                  <span className="font-bold text-muted-foreground">Total Stats</span>
                  <span className="text-2xl font-black text-primary">
                    {pokemon.stats.reduce((acc, s) => acc + s.base_stat, 0)}
                  </span>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="relations" className="mt-6">
              <div className="bg-card p-8 rounded-[2.5rem] border border-border/50 space-y-8">
                <div className="space-y-4">
                  <h3 className="text-lg font-bold font-display flex items-center">
                    <Shield className="w-5 h-5 mr-2 text-primary" />
                    Types & Relations
                  </h3>
                  <p className="text-sm text-muted-foreground">Effectiveness of different types against {pokemon.name}.</p>
                  
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Primary Types</h4>
                      <div className="flex flex-wrap gap-3">
                        {pokemon.types.map(t => (
                          <TypeBadge key={t.type.name} type={t.type.name} />
                        ))}
                      </div>
                    </div>

                    <Separator className="opacity-50" />

                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Type Advantages</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
                          <div className="text-sm font-bold mb-2 flex items-center text-primary">
                            <Target className="w-4 h-4 mr-2" />
                            Offensive
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            Check moves tab for specific move power and accuracy details.
                          </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-secondary/20 border border-border/50">
                          <div className="text-sm font-bold mb-2 flex items-center">
                            <Shield className="w-4 h-4 mr-2" />
                            Defensive
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            Damage taken depends on {pokemon.name}'s dual-type combination.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="moves" className="mt-6">
              <ScrollArea className="h-[500px] rounded-[2.5rem] border border-border/50 bg-card p-8 shadow-inner">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {pokemon.moves.map((m) => (
                    <div 
                      key={m.move.name}
                      className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/20 group hover:border-primary/30 transition-colors"
                    >
                      <span className="text-sm font-semibold capitalize">{m.move.name.replace("-", " ")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">
                          {m.version_group_details[0].move_learn_method.name.replace("-", " ")}
                        </span>
                        {m.version_group_details[0].level_learned_at > 0 && (
                          <Badge variant="secondary" className="h-5 px-1.5 text-[10px] font-black">
                            Lvl {m.version_group_details[0].level_learned_at}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="evolution" className="mt-6">
              <div className="bg-card p-8 rounded-[2.5rem] border border-border/50 overflow-x-auto">
                {evolution ? (
                  <div className="min-w-[400px] flex justify-center py-4">
                    {renderEvolution(evolution.chain)}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    This Pokémon does not evolve.
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="notes" className="mt-6">
              <div className="bg-card p-8 rounded-[2.5rem] border border-border/50 space-y-4">
                <div className="flex items-center gap-2 text-lg font-bold">
                  <StickyNote className="w-5 h-5 text-primary" />
                  Personal Notes
                </div>
                <p className="text-sm text-muted-foreground">
                  Keep your own notes about this Pokémon - strategies, memories, or anything you like!
                </p>
                <Textarea
                  placeholder={`Write your notes about ${pokemon.name}...`}
                  value={noteText || pokemonNote?.note || ""}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="min-h-[150px] rounded-xl resize-none"
                  data-testid="input-pokemon-note"
                />
                <Button
                  onClick={() => {
                    saveNote({ pokemonId: id, note: noteText || pokemonNote?.note || "" });
                    toast({ title: "Note saved!", description: "Your note has been saved." });
                  }}
                  disabled={isSavingNote || (!noteText && !pokemonNote?.note)}
                  className="rounded-xl"
                  data-testid="button-save-note"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isSavingNote ? "Saving..." : "Save Note"}
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}
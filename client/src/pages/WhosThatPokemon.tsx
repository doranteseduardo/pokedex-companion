import { useState, useEffect } from "react";
import { usePokemonList, usePokemonDetail, type PokemonBasic } from "@/hooks/use-pokemon";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { playSound } from "@/lib/sounds";

export default function WhosThatPokemon() {
  const { data: pokemonList, isLoading: isListLoading } = usePokemonList("Kanto");
  const [targetId, setTargetId] = useState<number | null>(null);
  const [options, setOptions] = useState<number[]>([]);
  const [gameState, setGameState] = useState<"guessing" | "revealed">("guessing");
  const [score, setScore] = useState(0);
  const { toast } = useToast();

  const { data: targetPokemon, isLoading: isPokemonLoading } = usePokemonDetail(targetId || 0);

  const startNewGame = () => {
    if (!pokemonList || pokemonList.length === 0) return;

    const randomTarget = pokemonList[Math.floor(Math.random() * pokemonList.length)];
    const otherOptions = pokemonList
      .filter((p: PokemonBasic) => p.id !== randomTarget.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    
    const allOptions = [...otherOptions, randomTarget]
      .sort(() => 0.5 - Math.random())
      .map((p: PokemonBasic) => p.id);

    setTargetId(randomTarget.id);
    setOptions(allOptions);
    setGameState("guessing");
  };

  useEffect(() => {
    if (pokemonList && !targetId) {
      startNewGame();
    }
  }, [pokemonList, targetId]);

  const handleGuess = (id: number) => {
    if (gameState === "revealed") return;

    if (id === targetId) {
      playSound("correct");
      setScore(s => s + 1);
      toast({
        title: "Correct!",
        description: `It's ${targetPokemon?.name}!`,
        variant: "default",
      });
    } else {
      playSound("wrong");
      setScore(0);
      toast({
        title: "Wrong!",
        description: `It was actually ${targetPokemon?.name}.`,
        variant: "destructive",
      });
    }
    playSound("reveal");
    setGameState("revealed");
  };

  if (isListLoading || (targetId && isPokemonLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="text-center space-y-4 mb-8">
        <div className="flex items-center justify-center gap-2 text-primary">
          <HelpCircle className="w-6 sm:w-8 h-6 sm:h-8 shrink-0" />
          <h1 className="text-2xl sm:text-4xl font-black tracking-tighter uppercase italic">Who's That Pokémon?</h1>
        </div>
        <div className="flex items-center justify-center gap-4">
          <div className="bg-primary/10 px-4 py-2 rounded-xl border border-primary/20">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground mr-2">Score:</span>
            <span className="text-xl font-black text-primary">{score}</span>
          </div>
          <Button variant="outline" size="sm" onClick={() => { setScore(0); startNewGame(); }} className="rounded-xl">
            <RefreshCw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>
      </div>

      <Card className="relative aspect-square rounded-[3rem] bg-gradient-to-br from-primary/5 to-primary/20 flex items-center justify-center p-12 overflow-hidden mb-8 border-border/50">
        <AnimatePresence mode="wait">
          {targetPokemon && (
            <motion.img
              key={targetPokemon.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ 
                opacity: 1, 
                scale: 1,
                filter: gameState === "guessing" ? "brightness(0) contrast(100%)" : "none"
              }}
              src={targetPokemon.sprites.other["official-artwork"].front_default}
              alt="Pokemon Silhouette"
              className="w-full h-full object-contain relative z-10 drop-shadow-2xl transition-all duration-700"
            />
          )}
        </AnimatePresence>
        
        {gameState === "revealed" && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-background/40 backdrop-blur-sm z-20"
          >
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-black capitalize text-primary drop-shadow-lg">{targetPokemon?.name}</h2>
              <Button onClick={startNewGame} size="lg" className="rounded-2xl h-14 px-8 font-bold text-lg hover-elevate shadow-xl">
                Next Pokémon
                <RefreshCw className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </motion.div>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-4">
        {options.map((id) => {
          const p = pokemonList?.find((pokemon: PokemonBasic) => pokemon.id === id);
          return (
            <Button
              key={id}
              disabled={gameState === "revealed"}
              onClick={() => handleGuess(id)}
              variant="outline"
              className={cn(
                "h-20 rounded-2xl text-lg font-bold capitalize transition-all",
                gameState === "revealed" && id === targetId && "bg-green-500/20 border-green-500 text-green-700 dark:text-green-400",
                gameState === "revealed" && id !== targetId && "opacity-50"
              )}
            >
              {p?.name}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

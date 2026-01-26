import { useState, useEffect } from "react";
import { usePokemonList, type PokemonBasic } from "@/hooks/use-pokemon";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, Brain } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { playSound } from "@/lib/sounds";

interface MemoryCard {
  id: string;
  pokemonId: number;
  name: string;
  sprite: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export default function PokeMemory() {
  const { data: pokemonList, isLoading } = usePokemonList("Kanto");
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedCards, setFlippedCards] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const { toast } = useToast();

  const initializeGame = () => {
    if (!pokemonList) return;

    // Pick 8 random pokemon
    const selected = [...pokemonList]
      .sort(() => 0.5 - Math.random())
      .slice(0, 8);

    // Create pairs
    const gameCards: MemoryCard[] = [...selected, ...selected]
      .sort(() => 0.5 - Math.random())
      .map((p, index) => ({
        id: `${p.id}-${index}`,
        pokemonId: p.id,
        name: p.name,
        sprite: p.image,
        isFlipped: false,
        isMatched: false,
      }));

    setCards(gameCards);
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
  };

  useEffect(() => {
    if (pokemonList && cards.length === 0) {
      initializeGame();
    }
  }, [pokemonList]);

  const handleCardClick = (id: string) => {
    if (flippedCards.length === 2 || cards.find(c => c.id === id)?.isFlipped || cards.find(c => c.id === id)?.isMatched) {
      return;
    }

    playSound("flip");
    const newFlipped = [...flippedCards, id];
    setFlippedCards(newFlipped);

    setCards(prev => prev.map(c => c.id === id ? { ...c, isFlipped: true } : c));

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [firstId, secondId] = newFlipped;
      const firstCard = cards.find(c => c.id === firstId);
      const secondCard = cards.find(c => c.id === secondId);

      if (firstCard?.pokemonId === secondCard?.pokemonId) {
        // Match!
        setTimeout(() => {
          playSound("match");
          setCards(prev => prev.map(c => 
            (c.id === firstId || c.id === secondId) ? { ...c, isMatched: true, isFlipped: false } : c
          ));
          setFlippedCards([]);
          setMatches(m => m + 1);
          if (matches + 1 === 8) {
            playSound("win");
            toast({
              title: "Congratulations!",
              description: `You won in ${moves + 1} moves!`,
            });
          }
        }, 600);
      } else {
        // No match
        playSound("wrong");
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            (c.id === firstId || c.id === secondId) ? { ...c, isFlipped: false } : c
          ));
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="text-center space-y-4 mb-8">
        <div className="flex items-center justify-center gap-2 text-primary">
          <Brain className="w-6 sm:w-8 h-6 sm:h-8 shrink-0" />
          <h1 className="text-2xl sm:text-4xl font-black tracking-tighter uppercase italic">PokéMemory</h1>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
          <div className="bg-primary/10 px-3 sm:px-4 py-2 rounded-xl border border-primary/20">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground mr-1 sm:mr-2">Moves:</span>
            <span className="text-lg sm:text-xl font-black text-primary">{moves}</span>
          </div>
          <div className="bg-primary/10 px-3 sm:px-4 py-2 rounded-xl border border-primary/20">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground mr-1 sm:mr-2">Matches:</span>
            <span className="text-lg sm:text-xl font-black text-primary">{matches}/8</span>
          </div>
          <Button variant="outline" size="sm" onClick={initializeGame} className="rounded-xl">
            <RefreshCw className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">New Game</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
        {cards.map((card) => (
          <motion.div
            key={card.id}
            layout
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="perspective-1000 aspect-square"
            onClick={() => handleCardClick(card.id)}
          >
            <div className={cn(
              "relative w-full h-full transition-all duration-500 preserve-3d cursor-pointer rounded-2xl border-2",
              (card.isFlipped || card.isMatched) ? "rotate-y-180" : "bg-primary shadow-lg border-white/20",
              card.isMatched && "border-green-500/50 opacity-60"
            )}>
              {/* Front (Hidden) */}
              <div className="absolute inset-0 backface-hidden flex items-center justify-center p-4">
                <div className="w-12 h-12 rounded-full border-4 border-white/40 flex items-center justify-center">
                  <div className="w-4 h-4 rounded-full bg-white/40" />
                </div>
              </div>

              {/* Back (Pokemon) */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 bg-white dark:bg-slate-900 flex flex-col items-center justify-center p-2 rounded-2xl">
                <img src={card.sprite} alt={card.name} className="w-full h-full object-contain" />
                <span className="text-[10px] font-bold uppercase tracking-tighter truncate w-full text-center">{card.name}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
}

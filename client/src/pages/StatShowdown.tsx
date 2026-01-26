import { useState, useEffect } from "react";
import { usePokemonList, usePokemonDetail, useSubmitScore } from "@/hooks/use-pokemon";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, RotateCcw, Swords, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { playSound } from "@/lib/sounds";

const STAT_NAMES: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Speed",
};

export default function StatShowdown() {
  const { data: allPokemon } = usePokemonList("Kanto");
  const [pokemon1Id, setPokemon1Id] = useState<number | null>(null);
  const [pokemon2Id, setPokemon2Id] = useState<number | null>(null);
  const [currentStat, setCurrentStat] = useState<string>("hp");
  const { data: pokemon1 } = usePokemonDetail(pokemon1Id || 0);
  const { data: pokemon2 } = usePokemonDetail(pokemon2Id || 0);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const { mutate: submitScore } = useSubmitScore();

  const getRandomPair = () => {
    if (!allPokemon || allPokemon.length < 2) return;
    const shuffled = [...allPokemon].sort(() => Math.random() - 0.5);
    setPokemon1Id(shuffled[0].id);
    setPokemon2Id(shuffled[1].id);
    const stats = Object.keys(STAT_NAMES);
    setCurrentStat(stats[Math.floor(Math.random() * stats.length)]);
    setShowResult(false);
  };

  useEffect(() => {
    if (allPokemon && !pokemon1Id) {
      getRandomPair();
    }
  }, [allPokemon]);

  const getStat = (pokemon: any, statName: string) => {
    return pokemon?.stats.find((s: any) => s.stat.name === statName)?.base_stat || 0;
  };

  const handleGuess = (guessedHigher: 1 | 2) => {
    if (!pokemon1 || !pokemon2) return;
    
    const stat1 = getStat(pokemon1, currentStat);
    const stat2 = getStat(pokemon2, currentStat);
    const actualHigher = stat1 > stat2 ? 1 : stat1 < stat2 ? 2 : 0;
    
    const isCorrect = actualHigher === 0 || guessedHigher === actualHigher;
    const newScore = isCorrect ? score + 10 : score;
    if (isCorrect) {
      playSound("correct");
      setScore(newScore);
    } else {
      playSound("wrong");
    }
    
    setShowResult(true);
    
    if (round >= 10) {
      submitScore({ gameType: "stat-showdown", score: newScore });
      playSound("win");
      setTimeout(() => setGameOver(true), 2000);
    }
  };

  const nextRound = () => {
    setRound(round + 1);
    getRandomPair();
  };

  const restartGame = () => {
    setScore(0);
    setRound(1);
    setGameOver(false);
    getRandomPair();
  };

  if (gameOver) {
    return (
      <div className="mobile-container flex flex-col items-center justify-center min-h-[60vh] gap-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-center space-y-4"
        >
          <Trophy className="w-24 h-24 mx-auto text-yellow-500" />
          <h1 className="text-3xl sm:text-5xl font-black">Game Over!</h1>
          <p className="text-2xl text-muted-foreground">Final Score: <span className="text-primary font-bold">{score}</span>/100</p>
        </motion.div>
        <Button
          size="lg"
          className="rounded-2xl h-14 px-8 gap-2"
          onClick={restartGame}
          data-testid="button-restart-stat-showdown"
        >
          <RotateCcw className="w-5 h-5" />
          Play Again
        </Button>
      </div>
    );
  }

  const stat1 = getStat(pokemon1, currentStat);
  const stat2 = getStat(pokemon2, currentStat);

  return (
    <div className="mobile-container space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tighter flex items-center gap-2">
            <Swords className="w-6 sm:w-8 h-6 sm:h-8 text-primary shrink-0" />
            Stat Showdown
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">Which Pokémon has the higher {STAT_NAMES[currentStat]}?</p>
        </div>
        <div className="flex flex-wrap gap-2 sm:gap-4">
          <Badge variant="secondary" className="text-sm sm:text-lg px-3 sm:px-4 py-1 sm:py-2">
            Round {round}/10
          </Badge>
          <Badge variant="default" className="text-sm sm:text-lg px-3 sm:px-4 py-1 sm:py-2">
            Score: {score}
          </Badge>
        </div>
      </div>

      <div className="text-center">
        <Badge variant="outline" className="text-base sm:text-xl px-4 sm:px-6 py-2 sm:py-3 rounded-2xl">
          Which has higher <span className="font-bold text-primary">{STAT_NAMES[currentStat]}</span>?
        </Badge>
      </div>

      <div className="grid md:grid-cols-3 gap-4 items-center">
        <Card 
          className={cn(
            "rounded-[2rem] cursor-pointer transition-all hover:scale-105",
            showResult && stat1 >= stat2 && "ring-4 ring-green-500"
          )}
          onClick={() => !showResult && handleGuess(1)}
          data-testid="button-guess-pokemon-1"
        >
          <CardContent className="p-6 text-center">
            {pokemon1 && (
              <>
                <motion.img
                  key={pokemon1.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  src={pokemon1.sprites.other["official-artwork"].front_default}
                  alt={pokemon1.name}
                  className="w-48 h-48 mx-auto object-contain"
                />
                <h3 className="text-2xl font-black capitalize mt-4">{pokemon1.name}</h3>
                <AnimatePresence>
                  {showResult && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4"
                    >
                      <Badge className="text-2xl px-6 py-2">{stat1}</Badge>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-2xl font-black text-primary">VS</span>
          </div>
        </div>

        <Card 
          className={cn(
            "rounded-[2rem] cursor-pointer transition-all hover:scale-105",
            showResult && stat2 >= stat1 && "ring-4 ring-green-500"
          )}
          onClick={() => !showResult && handleGuess(2)}
          data-testid="button-guess-pokemon-2"
        >
          <CardContent className="p-6 text-center">
            {pokemon2 && (
              <>
                <motion.img
                  key={pokemon2.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  src={pokemon2.sprites.other["official-artwork"].front_default}
                  alt={pokemon2.name}
                  className="w-48 h-48 mx-auto object-contain"
                />
                <h3 className="text-2xl font-black capitalize mt-4">{pokemon2.name}</h3>
                <AnimatePresence>
                  {showResult && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4"
                    >
                      <Badge className="text-2xl px-6 py-2">{stat2}</Badge>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {showResult && round < 10 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex justify-center"
        >
          <Button
            size="lg"
            className="rounded-2xl h-14 px-8 gap-2"
            onClick={nextRound}
            data-testid="button-next-stat-round"
          >
            Next Round
            <ArrowRight className="w-5 h-5" />
          </Button>
        </motion.div>
      )}
    </div>
  );
}

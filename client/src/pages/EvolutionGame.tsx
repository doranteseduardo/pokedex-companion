import { useState, useEffect } from "react";
import { usePokemonDetail, usePokemonSpecies, useEvolutionChain, useSubmitScore } from "@/hooks/use-pokemon";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion, Reorder } from "framer-motion";
import { Trophy, RotateCcw, Dna, ArrowRight, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { playSound } from "@/lib/sounds";

const EVOLUTION_CHAINS = [
  { base: 1, name: "Bulbasaur" },
  { base: 4, name: "Charmander" },
  { base: 7, name: "Squirtle" },
  { base: 25, name: "Pichu" },
  { base: 133, name: "Eevee" },
  { base: 63, name: "Abra" },
  { base: 66, name: "Machop" },
  { base: 74, name: "Geodude" },
  { base: 92, name: "Gastly" },
  { base: 147, name: "Dratini" },
];

interface EvolutionStep {
  id: number;
  name: string;
  sprite: string;
}

export default function EvolutionGame() {
  const [currentChainIndex, setCurrentChainIndex] = useState(0);
  const [shuffledEvolutions, setShuffledEvolutions] = useState<EvolutionStep[]>([]);
  const [correctOrder, setCorrectOrder] = useState<EvolutionStep[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const { mutate: submitScore } = useSubmitScore();

  const currentChain = EVOLUTION_CHAINS[currentChainIndex];
  const { data: species } = usePokemonSpecies(currentChain?.base || 1);
  const { data: evolution } = useEvolutionChain(species?.evolution_chain?.url);

  useEffect(() => {
    if (evolution?.chain) {
      const evos: EvolutionStep[] = [];
      const extractEvolutions = (chain: any) => {
        const speciesId = chain.species.url.split("/").filter(Boolean).pop();
        evos.push({
          id: parseInt(speciesId),
          name: chain.species.name,
          sprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${speciesId}.png`
        });
        if (chain.evolves_to.length > 0) {
          extractEvolutions(chain.evolves_to[0]);
        }
      };
      extractEvolutions(evolution.chain);
      
      if (evos.length >= 2) {
        setCorrectOrder([...evos]);
        setShuffledEvolutions([...evos].sort(() => Math.random() - 0.5));
      }
    }
  }, [evolution]);

  const checkAnswer = () => {
    const isCorrect = shuffledEvolutions.every((evo, index) => evo.id === correctOrder[index]?.id);
    const newScore = isCorrect ? score + 10 : score;
    if (isCorrect) {
      playSound("correct");
      setScore(newScore);
    } else {
      playSound("wrong");
    }
    setShowResult(true);
    
    if (round >= 10) {
      submitScore({ gameType: "evolution-game", score: newScore });
      playSound("win");
      setTimeout(() => setGameOver(true), 2000);
    }
  };

  const nextRound = () => {
    setRound(round + 1);
    setCurrentChainIndex((currentChainIndex + 1) % EVOLUTION_CHAINS.length);
    setShowResult(false);
  };

  const restartGame = () => {
    setScore(0);
    setRound(1);
    setGameOver(false);
    setCurrentChainIndex(0);
    setShowResult(false);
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
          data-testid="button-restart-evolution-game"
        >
          <RotateCcw className="w-5 h-5" />
          Play Again
        </Button>
      </div>
    );
  }

  return (
    <div className="mobile-container space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tighter flex items-center gap-2">
            <Dna className="w-6 sm:w-8 h-6 sm:h-8 text-primary shrink-0" />
            Evolution Chain
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">Arrange the evolution chain in the correct order!</p>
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

      <Card className="rounded-[2.5rem]">
        <CardContent className="p-8">
          <p className="text-center text-sm font-bold uppercase tracking-widest text-muted-foreground mb-6">
            Drag to reorder from first to final evolution
          </p>
          
          <Reorder.Group
            axis="x"
            values={shuffledEvolutions}
            onReorder={setShuffledEvolutions}
            className="flex flex-wrap justify-center gap-4"
          >
            {shuffledEvolutions.map((evo, index) => (
              <Reorder.Item
                key={evo.id}
                value={evo}
                className={cn(
                  "cursor-grab active:cursor-grabbing",
                  showResult && "pointer-events-none"
                )}
              >
                <Card className={cn(
                  "rounded-2xl p-4 transition-all",
                  showResult && evo.id === correctOrder[index]?.id && "ring-4 ring-green-500",
                  showResult && evo.id !== correctOrder[index]?.id && "ring-4 ring-destructive"
                )}>
                  <div className="flex flex-col items-center gap-2">
                    <Badge variant="outline" className="text-xs">{index + 1}</Badge>
                    <motion.img
                      src={evo.sprite}
                      alt={evo.name}
                      className="w-24 h-24 object-contain"
                      whileHover={{ scale: 1.1 }}
                    />
                    <span className="text-sm font-bold capitalize">{evo.name}</span>
                  </div>
                </Card>
              </Reorder.Item>
            ))}
          </Reorder.Group>

          {showResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 text-center"
            >
              <p className="text-lg font-bold mb-2">Correct Order:</p>
              <div className="flex justify-center gap-2">
                {correctOrder.map((evo, index) => (
                  <span key={evo.id} className="capitalize font-semibold">
                    {evo.name}
                    {index < correctOrder.length - 1 && " → "}
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-center">
        {showResult ? (
          <Button
            size="lg"
            className="rounded-2xl h-14 px-8 gap-2"
            onClick={round >= 10 ? () => setGameOver(true) : nextRound}
            data-testid="button-next-evolution-round"
          >
            {round >= 10 ? "See Results" : "Next Round"}
            <ArrowRight className="w-5 h-5" />
          </Button>
        ) : (
          <Button
            size="lg"
            className="rounded-2xl h-14 px-8 gap-2"
            onClick={checkAnswer}
            disabled={shuffledEvolutions.length < 2}
            data-testid="button-check-evolution"
          >
            <Check className="w-5 h-5" />
            Check Order
          </Button>
        )}
      </div>
    </div>
  );
}

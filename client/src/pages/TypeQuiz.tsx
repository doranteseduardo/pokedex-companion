import { useState, useEffect, useRef } from "react";
import { usePokemonList, usePokemonDetail, useSubmitScore } from "@/hooks/use-pokemon";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TypeBadge } from "@/components/TypeBadge";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, Trophy, RotateCcw, Zap, Timer, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { playSound } from "@/lib/sounds";
import { Progress } from "@/components/ui/progress";
import { useSearch } from "wouter";

const ALL_TYPES = [
  "normal", "fire", "water", "electric", "grass", "ice",
  "fighting", "poison", "ground", "flying", "psychic", "bug",
  "rock", "ghost", "dragon", "dark", "steel", "fairy"
];

export default function TypeQuiz() {
  const search = useSearch();
  const isSpeedRun = search.includes("mode=speedrun");
  const GAME_TIME = 60;
  
  const { data: allPokemon } = usePokemonList("Kanto");
  const [currentPokemonId, setCurrentPokemonId] = useState<number | null>(null);
  const { data: pokemon, isLoading } = usePokemonDetail(currentPokemonId || 0);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [round, setRound] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME);
  const [speedRunActive, setSpeedRunActive] = useState(false);
  const { mutate: submitScore } = useSubmitScore();
  const scoreRef = useRef(score);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    if (isSpeedRun && speedRunActive && timeLeft > 0 && !gameOver) {
      const timer = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(timer);
            playSound("win");
            submitScore({ gameType: "type-quiz-speedrun", score: scoreRef.current });
            setGameOver(true);
            return 0;
          }
          if (t <= 10) playSound("countdown");
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isSpeedRun, speedRunActive, timeLeft, gameOver]);

  const getRandomPokemon = () => {
    if (!allPokemon || allPokemon.length === 0) return;
    const random = allPokemon[Math.floor(Math.random() * allPokemon.length)];
    setCurrentPokemonId(random.id);
    setSelectedTypes([]);
    setShowResult(false);
  };

  useEffect(() => {
    if (allPokemon && !currentPokemonId) {
      getRandomPokemon();
    }
  }, [allPokemon]);

  const toggleType = (type: string) => {
    if (showResult) return;
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter(t => t !== type));
    } else if (selectedTypes.length < 2) {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const checkAnswer = () => {
    if (!pokemon) return;
    const correctTypes = pokemon.types.map(t => t.type.name);
    const isCorrect = 
      selectedTypes.length === correctTypes.length &&
      selectedTypes.every(t => correctTypes.includes(t));
    
    if (isCorrect) {
      playSound("correct");
      setScore(score + 10 + streak * 2);
      setStreak(streak + 1);
    } else {
      playSound("wrong");
      setStreak(0);
    }
    
    setShowResult(true);
    
    if (!isSpeedRun && round >= 10) {
      const finalScore = isCorrect ? score + 10 + streak * 2 : score;
      submitScore({ gameType: "type-quiz", score: finalScore });
      playSound("win");
      setTimeout(() => setGameOver(true), 1500);
    }
  };

  const nextRound = () => {
    setRound(round + 1);
    getRandomPokemon();
  };

  const restartGame = () => {
    setScore(0);
    setStreak(0);
    setRound(1);
    setGameOver(false);
    setTimeLeft(GAME_TIME);
    setSpeedRunActive(true);
    getRandomPokemon();
  };

  const startSpeedRun = () => {
    setSpeedRunActive(true);
    setTimeLeft(GAME_TIME);
    getRandomPokemon();
  };

  if (isSpeedRun && !speedRunActive && !gameOver) {
    return (
      <div className="mobile-container flex flex-col items-center justify-center min-h-[60vh] gap-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-center space-y-4"
        >
          <div className="relative">
            <Timer className="w-24 h-24 mx-auto text-primary" />
            <Flame className="w-8 h-8 absolute -top-2 -right-2 text-orange-500" />
          </div>
          <h1 className="text-3xl sm:text-5xl font-black uppercase italic">Speed Run Mode</h1>
          <p className="text-xl text-muted-foreground">Answer as many as you can in 60 seconds!</p>
        </motion.div>
        <Button
          size="lg"
          className="rounded-2xl h-14 px-8 gap-2 bg-gradient-to-r from-orange-500 to-red-500"
          onClick={startSpeedRun}
          data-testid="button-start-speedrun"
        >
          <Flame className="w-5 h-5" />
          Start Speed Run
        </Button>
      </div>
    );
  }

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
          <p className="text-2xl text-muted-foreground">Final Score: <span className="text-primary font-bold">{score}</span></p>
          {isSpeedRun && (
            <p className="text-lg text-muted-foreground">You answered {round} questions!</p>
          )}
        </motion.div>
        <Button
          size="lg"
          className="rounded-2xl h-14 px-8 gap-2"
          onClick={restartGame}
          data-testid="button-restart-type-quiz"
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
          <h1 className="text-2xl sm:text-3xl font-black tracking-tighter">
            {isSpeedRun ? "Speed Run" : "Type Quiz"}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">Guess the Pokémon's type(s)!</p>
        </div>
        <div className="flex flex-wrap gap-2 sm:gap-4">
          {isSpeedRun ? (
            <Badge 
              variant={timeLeft <= 10 ? "destructive" : "secondary"} 
              className={cn(
                "text-sm sm:text-lg px-3 sm:px-4 py-1 sm:py-2",
                timeLeft <= 10 && "animate-pulse"
              )}
            >
              <Timer className="w-4 h-4 mr-1" />
              {timeLeft}s
            </Badge>
          ) : (
            <Badge variant="secondary" className="text-sm sm:text-lg px-3 sm:px-4 py-1 sm:py-2">
              Round {round}/10
            </Badge>
          )}
          <Badge variant="default" className="text-sm sm:text-lg px-3 sm:px-4 py-1 sm:py-2">
            Score: {score}
          </Badge>
          {streak > 1 && (
            <Badge variant="outline" className="text-sm sm:text-lg px-3 sm:px-4 py-1 sm:py-2 text-yellow-500 border-yellow-500">
              <Zap className="w-4 h-4 mr-1" />
              {streak}x Streak
            </Badge>
          )}
        </div>
      </div>

      {isSpeedRun && (
        <Progress value={(timeLeft / GAME_TIME) * 100} className="h-2" />
      )}

      <Card className="rounded-[2.5rem] overflow-hidden">
        <CardContent className="p-8">
          <div className="flex flex-col lg:flex-row gap-8 items-center">
            <div className="flex-1 flex justify-center">
              {isLoading || !pokemon ? (
                <div className="w-64 h-64 bg-muted animate-pulse rounded-3xl" />
              ) : (
                <motion.div
                  key={pokemon.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative"
                >
                  <img
                    src={pokemon.sprites.other["official-artwork"].front_default}
                    alt={pokemon.name}
                    className={cn(
                      "w-64 h-64 object-contain drop-shadow-xl",
                      !showResult && "filter grayscale"
                    )}
                  />
                  <h2 className="text-3xl font-black capitalize text-center mt-4">{pokemon.name}</h2>
                  {showResult && (
                    <div className="flex justify-center gap-2 mt-2">
                      {pokemon.types.map(t => <TypeBadge key={t.type.name} type={t.type.name} />)}
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            <div className="flex-1 space-y-6">
              <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                Select {pokemon?.types.length === 1 ? "1 type" : "1-2 types"}:
              </p>
              <div className="grid grid-cols-3 gap-2">
                {ALL_TYPES.map(type => {
                  const isSelected = selectedTypes.includes(type);
                  const isCorrect = showResult && pokemon?.types.some(t => t.type.name === type);
                  const isWrong = showResult && isSelected && !isCorrect;
                  
                  return (
                    <Button
                      key={type}
                      variant={isSelected ? "default" : "outline"}
                      className={cn(
                        "capitalize rounded-xl h-10 transition-all",
                        isCorrect && "bg-green-500 text-white",
                        isWrong && "bg-destructive text-white"
                      )}
                      onClick={() => toggleType(type)}
                      disabled={showResult}
                      data-testid={`button-type-${type}`}
                    >
                      {type}
                    </Button>
                  );
                })}
              </div>

              <AnimatePresence>
                {showResult ? (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-center"
                  >
                    <Button
                      size="lg"
                      className="rounded-2xl h-14 px-8"
                      onClick={isSpeedRun ? nextRound : (round >= 10 ? () => setGameOver(true) : nextRound)}
                      data-testid="button-next-round"
                    >
                      {isSpeedRun ? "Next!" : (round >= 10 ? "See Results" : "Next Pokémon")}
                    </Button>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-center"
                  >
                    <Button
                      size="lg"
                      className="rounded-2xl h-14 px-8"
                      onClick={checkAnswer}
                      disabled={selectedTypes.length === 0}
                      data-testid="button-check-answer"
                    >
                      Check Answer
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { useState, useEffect, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { HelpCircle, RotateCcw, Trophy, Flame, Droplet, Leaf, Zap, Sparkles } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { playSound } from "@/lib/sounds";
import { useToast } from "@/hooks/use-toast";

const MAX_GUESSES = 6;

interface Hint {
  type: "generation" | "type" | "height" | "weight" | "firstLetter";
  value: string;
}

interface PokemonData {
  id: number;
  name: string;
  types: string[];
  height: number;
  weight: number;
  sprite: string;
}

function getRandomPokemonId(): number {
  return Math.floor(Math.random() * 151) + 1;
}

export default function PokeWordle() {
  const { toast } = useToast();
  const [targetPokemon, setTargetPokemon] = useState<PokemonData | null>(null);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentGuess, setCurrentGuess] = useState("");
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [hints, setHints] = useState<Hint[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const submitScoreMutation = useMutation({
    mutationFn: (score: number) => 
      apiRequest("POST", "/api/leaderboard", { gameType: "poke-wordle", score }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/leaderboard/poke-wordle"] }),
  });

  const fetchPokemon = async (id: number): Promise<PokemonData> => {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const data = await res.json();
    return {
      id: data.id,
      name: data.name.toLowerCase(),
      types: data.types.map((t: any) => t.type.name),
      height: data.height,
      weight: data.weight,
      sprite: data.sprites.front_default,
    };
  };

  const startGame = useCallback(async () => {
    setIsLoading(true);
    setGuesses([]);
    setCurrentGuess("");
    setGameOver(false);
    setWon(false);
    setHints([]);
    
    const pokemon = await fetchPokemon(getRandomPokemonId());
    setTargetPokemon(pokemon);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    startGame();
  }, [startGame]);

  const revealHint = () => {
    if (!targetPokemon || hints.length >= 4) return;
    
    const availableHints: Hint[] = [
      { type: "generation", value: "Gen 1 (Kanto)" },
      { type: "type", value: targetPokemon.types.join("/") },
      { type: "height", value: `${targetPokemon.height / 10}m tall` },
      { type: "firstLetter", value: `Starts with "${targetPokemon.name[0].toUpperCase()}"` },
    ];
    
    const unusedHints = availableHints.filter(h => !hints.find(used => used.type === h.type));
    if (unusedHints.length > 0) {
      setHints([...hints, unusedHints[0]]);
    }
  };

  const submitGuess = async () => {
    if (!targetPokemon || !currentGuess.trim() || gameOver) return;
    
    const guess = currentGuess.toLowerCase().trim();
    const newGuesses = [...guesses, guess];
    setGuesses(newGuesses);
    setCurrentGuess("");

    if (guess === targetPokemon.name) {
      setWon(true);
      setGameOver(true);
      playSound("win");
      const score = Math.max(100 - (newGuesses.length - 1) * 15 - hints.length * 10, 10);
      submitScoreMutation.mutate(score);
      toast({ title: "Correct!", description: `You got it in ${newGuesses.length} ${newGuesses.length === 1 ? "guess" : "guesses"}!` });
    } else {
      playSound("wrong");
      if (newGuesses.length >= MAX_GUESSES) {
        setGameOver(true);
        toast({ title: "Game Over", description: `The Pokémon was ${targetPokemon.name.charAt(0).toUpperCase() + targetPokemon.name.slice(1)}!`, variant: "destructive" });
      }
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 max-w-lg flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-bounce mb-4">
            <Sparkles className="w-12 h-12 text-primary mx-auto" />
          </div>
          <p className="text-muted-foreground">Loading Pokémon...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-lg">
      <Card className="rounded-2xl overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-green-500 to-emerald-600 text-white">
          <CardTitle className="flex items-center justify-between">
            <span className="text-xl font-black uppercase italic">PokéWordle</span>
            <Badge variant="secondary" className="text-green-700">
              {guesses.length}/{MAX_GUESSES} Guesses
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="text-center">
            <div className="w-32 h-32 mx-auto bg-muted/50 rounded-2xl flex items-center justify-center mb-4">
              {gameOver && targetPokemon ? (
                <img src={targetPokemon.sprite} alt="Pokemon" className="w-24 h-24" />
              ) : (
                <HelpCircle className="w-16 h-16 text-muted-foreground" />
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              {gameOver 
                ? won 
                  ? `${targetPokemon?.name.charAt(0).toUpperCase()}${targetPokemon?.name.slice(1)}` 
                  : `It was ${targetPokemon?.name.charAt(0).toUpperCase()}${targetPokemon?.name.slice(1)}`
                : "Guess the Pokémon!"}
            </p>
          </div>

          {hints.length > 0 && (
            <div className="flex flex-wrap gap-2 justify-center">
              {hints.map((hint, i) => (
                <Badge key={i} variant="outline" className="text-xs">
                  {hint.value}
                </Badge>
              ))}
            </div>
          )}

          <Progress value={(guesses.length / MAX_GUESSES) * 100} className="h-2" />

          <div className="space-y-2">
            {guesses.map((guess, i) => (
              <div 
                key={i} 
                className={`p-3 rounded-lg border text-center font-medium capitalize ${
                  guess === targetPokemon?.name 
                    ? "bg-green-100 dark:bg-green-900/30 border-green-500 text-green-700 dark:text-green-400" 
                    : "bg-red-100 dark:bg-red-900/30 border-red-300 text-red-700 dark:text-red-400"
                }`}
              >
                {guess}
              </div>
            ))}
          </div>

          {!gameOver && (
            <div className="flex gap-2">
              <Input
                value={currentGuess}
                onChange={(e) => setCurrentGuess(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submitGuess()}
                placeholder="Enter Pokémon name..."
                className="flex-1"
                data-testid="input-guess"
              />
              <Button onClick={submitGuess} data-testid="button-submit-guess">
                Guess
              </Button>
            </div>
          )}

          <div className="flex gap-2 justify-center">
            {!gameOver && hints.length < 4 && (
              <Button variant="outline" onClick={revealHint} data-testid="button-hint">
                <HelpCircle className="w-4 h-4 mr-2" />
                Hint ({4 - hints.length} left)
              </Button>
            )}
            {gameOver && (
              <Button onClick={startGame} data-testid="button-play-again">
                <RotateCcw className="w-4 h-4 mr-2" />
                Play Again
              </Button>
            )}
          </div>

          {won && (
            <div className="text-center p-4 bg-green-100 dark:bg-green-900/30 rounded-xl">
              <Trophy className="w-8 h-8 mx-auto text-yellow-500 mb-2" />
              <p className="font-bold text-green-700 dark:text-green-400">
                Score: {Math.max(100 - (guesses.length - 1) * 15 - hints.length * 10, 10)} points
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

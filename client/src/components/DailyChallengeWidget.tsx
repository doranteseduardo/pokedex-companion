import { useDailyChallenge } from "@/hooks/use-pokemon";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Calendar, Trophy, Check, HelpCircle, Brain, Zap, Swords, Dna } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const CHALLENGE_INFO: Record<string, { label: string; icon: typeof Zap; path: string }> = {
  "type-quiz": { label: "Type Quiz", icon: Zap, path: "/minigames/type-quiz" },
  "stat-showdown": { label: "Stat Showdown", icon: Swords, path: "/minigames/stat-showdown" },
  "evolution-game": { label: "Evolution Chain", icon: Dna, path: "/minigames/evolution-game" },
  "whos-that-pokemon": { label: "Who's That Pokémon?", icon: HelpCircle, path: "/minigames/whos-that-pokemon" },
  "memory": { label: "PokéMemory", icon: Brain, path: "/minigames/memory" },
};

export function DailyChallengeWidget() {
  const { data: challenge, isLoading } = useDailyChallenge();

  if (isLoading || !challenge) {
    return null;
  }

  const info = CHALLENGE_INFO[challenge.challengeType];
  if (!info) return null;

  const Icon = info.icon;
  const isCompleted = challenge.completed === 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className={cn(
        "rounded-[2rem] overflow-hidden",
        isCompleted && "ring-2 ring-green-500"
      )}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <span className="font-bold uppercase tracking-widest text-xs text-muted-foreground">
                  Daily Challenge
                </span>
                {isCompleted && (
                  <Badge variant="default" className="bg-green-500 text-white">
                    <Check className="w-3 h-3 mr-1" />
                    Completed
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-primary/10">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{info.label}</h3>
                  <p className="text-sm text-muted-foreground">
                    {isCompleted 
                      ? `You scored ${challenge.score} points!` 
                      : "Complete today's challenge to earn points!"}
                  </p>
                </div>
              </div>
            </div>
            {!isCompleted && (
              <Link href={info.path}>
                <Button className="rounded-xl" data-testid="button-start-daily-challenge">
                  <Trophy className="w-4 h-4 mr-2" />
                  Play Now
                </Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

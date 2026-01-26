import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import { Trophy, Crown, Medal, Timer, Flame, Zap, Brain, Users, Calendar, Award } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { format } from "date-fns";

const TOURNAMENT_GAMES = [
  { id: "type-quiz-speedrun", name: "Type Speed Run", icon: Zap, href: "/minigames/type-quiz?mode=speedrun&tournament=true" },
  { id: "whos-that-pokemon", name: "Who's That?", icon: Brain, href: "/minigames/whos-that-pokemon?tournament=true" },
  { id: "memory", name: "Memory Match", icon: Timer, href: "/minigames/memory?tournament=true" },
];

function getRankIcon(rank: number) {
  if (rank === 1) return <Crown className="w-5 h-5 text-yellow-500" />;
  if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
  if (rank === 3) return <Medal className="w-5 h-5 text-orange-400" />;
  return <span className="w-5 h-5 flex items-center justify-center text-muted-foreground font-bold text-sm">{rank}</span>;
}

export default function Tournament() {
  const [selectedGame, setSelectedGame] = useState(TOURNAMENT_GAMES[0].id);
  const today = format(new Date(), "MMMM d, yyyy");

  const { data: leaderboard, isLoading } = useQuery<Array<{
    id: number;
    userId: number;
    score: number;
    username?: string;
  }>>({
    queryKey: ["/api/tournament", selectedGame],
    queryFn: async () => {
      const res = await fetch(`/api/tournament/${selectedGame}`);
      if (!res.ok) throw new Error("Failed to fetch tournament data");
      return res.json();
    },
  });

  const { data: user } = useQuery<{ id: number; username: string } | null>({
    queryKey: ["/api/user"],
  });

  const myEntry = leaderboard?.find(e => e.userId === user?.id);
  const myRank = myEntry && leaderboard ? leaderboard.indexOf(myEntry) + 1 : null;

  return (
    <div className="mobile-container space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <div className="flex items-center justify-center gap-3">
          <Trophy className="w-10 h-10 text-yellow-500" />
          <h1 className="text-3xl sm:text-4xl font-black tracking-tighter">Daily Tournament</h1>
        </div>
        <div className="flex items-center justify-center gap-2 text-muted-foreground">
          <Calendar className="w-4 h-4" />
          <span>{today}</span>
        </div>
        <p className="text-muted-foreground max-w-md mx-auto">
          Compete daily for the top spot! Your best score of the day counts. New tournament starts at midnight.
        </p>
      </motion.div>

      <Card className="rounded-[2.5rem] overflow-hidden border-2 border-primary/20">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Flame className="w-5 h-5 text-orange-500" />
            Choose Your Challenge
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {TOURNAMENT_GAMES.map((game) => (
              <div key={game.id} className="space-y-2">
                <Button
                  variant={selectedGame === game.id ? "default" : "outline"}
                  className="w-full h-20 flex flex-col gap-2 rounded-2xl"
                  onClick={() => setSelectedGame(game.id)}
                  data-testid={`button-tournament-select-${game.id}`}
                >
                  <game.icon className="w-6 h-6" />
                  <span className="font-semibold">{game.name}</span>
                </Button>
                <Link href={game.href}>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full rounded-xl"
                    data-testid={`button-tournament-play-${game.id}`}
                  >
                    Play Now
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs value={selectedGame} onValueChange={setSelectedGame}>
        <TabsList className="w-full bg-muted/50 p-1 rounded-2xl h-auto">
          {TOURNAMENT_GAMES.map((game) => (
            <TabsTrigger
              key={game.id}
              value={game.id}
              className="flex-1 rounded-xl text-xs sm:text-sm py-2"
            >
              {game.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {TOURNAMENT_GAMES.map((game) => (
          <TabsContent key={game.id} value={game.id} className="mt-6">
            <Card className="rounded-[2.5rem]">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-primary" />
                    Today's Leaderboard
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    <Users className="w-3 h-3 mr-1" />
                    {leaderboard?.length || 0} players
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {myRank && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mb-6 p-4 rounded-2xl bg-primary/10 border border-primary/20"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {getRankIcon(myRank)}
                        <span className="font-bold">Your Rank</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-lg font-black text-primary">{myEntry?.score} pts</span>
                        <Badge variant={myRank <= 3 ? "default" : "secondary"}>
                          #{myRank}
                        </Badge>
                      </div>
                    </div>
                  </motion.div>
                )}

                {isLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="h-14 bg-muted animate-pulse rounded-xl" />
                    ))}
                  </div>
                ) : !leaderboard || leaderboard.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Trophy className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="font-medium">No entries yet today!</p>
                    <p className="text-sm">Be the first to compete!</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {leaderboard.slice(0, 10).map((entry, index) => (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={cn(
                          "flex items-center justify-between p-4 rounded-xl transition-colors",
                          index < 3 ? "bg-muted/80" : "bg-muted/40",
                          entry.userId === user?.id && "ring-2 ring-primary"
                        )}
                      >
                        <div className="flex items-center gap-4">
                          {getRankIcon(index + 1)}
                          <span className={cn(
                            "font-semibold",
                            index === 0 && "text-yellow-500",
                            index === 1 && "text-gray-500",
                            index === 2 && "text-orange-500"
                          )}>
                            {entry.username || `Trainer #${entry.userId}`}
                          </span>
                        </div>
                        <Badge
                          variant={index < 3 ? "default" : "secondary"}
                          className="text-sm px-3"
                        >
                          {entry.score} pts
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      <Card className="rounded-[2.5rem] bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="p-6 text-center">
          <h3 className="text-lg font-bold mb-2">Tournament Rules</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>Submit your best score once per game per day</li>
            <li>Only your highest score counts</li>
            <li>Leaderboard resets daily at midnight UTC</li>
            <li>Top 3 trainers earn bonus achievements!</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

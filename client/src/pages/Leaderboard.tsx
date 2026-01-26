import { useState } from "react";
import { useLeaderboard } from "@/hooks/use-pokemon";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Trophy, Medal, Award, Crown, HelpCircle, Brain, Joystick, Zap, Swords, Dna } from "lucide-react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

const GAME_TYPES = [
  { id: "whos-that-pokemon", label: "Who's That?", icon: HelpCircle },
  { id: "memory", label: "Memory", icon: Brain },
  { id: "guess-who", label: "Guess Who", icon: Joystick },
  { id: "type-quiz", label: "Type Quiz", icon: Zap },
  { id: "stat-showdown", label: "Stat Showdown", icon: Swords },
  { id: "evolution-game", label: "Evolution", icon: Dna },
];

function LeaderboardEntry({ entry, rank }: { entry: any; rank: number }) {
  const getRankIcon = () => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Award className="w-6 h-6 text-amber-600" />;
    return <span className="w-6 h-6 flex items-center justify-center text-lg font-bold text-muted-foreground">{rank}</span>;
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: rank * 0.05 }}
      className="flex items-center gap-4 p-4 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-colors"
    >
      <div className="flex items-center justify-center w-10">
        {getRankIcon()}
      </div>
      <Avatar className="h-12 w-12 border-2 border-primary/20">
        <AvatarImage src={entry.user?.profileImageUrl} alt={entry.user?.firstName || 'User'} />
        <AvatarFallback className="bg-primary/10 text-primary font-black">
          {entry.user?.firstName?.[0] || entry.user?.username?.[0] || 'U'}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <p className="font-bold">{entry.user?.firstName || entry.user?.username || 'Anonymous'}</p>
        <p className="text-xs text-muted-foreground">
          {entry.createdAt ? new Date(entry.createdAt).toLocaleDateString() : 'Recent'}
        </p>
      </div>
      <Badge variant="default" className="text-lg px-4 py-2">
        {entry.score}
      </Badge>
    </motion.div>
  );
}

function GameLeaderboard({ gameType }: { gameType: string }) {
  const { data, isLoading } = useLeaderboard(gameType);
  const leaderboard = data as any[] | undefined;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!leaderboard || !Array.isArray(leaderboard) || leaderboard.length === 0) {
    return (
      <div className="text-center py-20">
        <Trophy className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
        <p className="text-muted-foreground">No scores yet. Be the first to play!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {leaderboard.map((entry: any, index: number) => (
        <LeaderboardEntry key={entry.id} entry={entry} rank={index + 1} />
      ))}
    </div>
  );
}

export default function Leaderboard() {
  const [selectedGame, setSelectedGame] = useState(GAME_TYPES[0].id);

  return (
    <div className="mobile-container space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-yellow-500/10 text-yellow-600 dark:text-yellow-400">
          <Trophy className="w-5 h-5" />
          <span className="font-bold uppercase tracking-widest text-sm">Leaderboards</span>
        </div>
        <h1 className="text-4xl font-black tracking-tighter">Hall of Fame</h1>
        <p className="text-muted-foreground">Top trainers across all minigames</p>
      </div>

      <Card className="rounded-[2.5rem]">
        <CardContent className="p-6">
          <Tabs value={selectedGame} onValueChange={setSelectedGame}>
            <TabsList className="w-full bg-muted/50 p-1 rounded-2xl h-auto flex-wrap gap-1">
              {GAME_TYPES.map((game) => {
                const Icon = game.icon;
                return (
                  <TabsTrigger 
                    key={game.id} 
                    value={game.id}
                    className="flex-1 min-w-[100px] rounded-xl gap-2 py-2"
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{game.label}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {GAME_TYPES.map((game) => (
              <TabsContent key={game.id} value={game.id} className="mt-6">
                <GameLeaderboard gameType={game.id} />
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

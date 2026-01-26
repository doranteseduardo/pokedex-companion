import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ACHIEVEMENTS, getAchievementByKey, getRarityColor, getRarityGlow, type AchievementDefinition } from "@/lib/achievements";
import { Heart, Star, Users, Gamepad2, Trophy, Award, Brain, Eye, Calendar, UserPlus, Share2, Search, Scale, Calculator, PenLine, Map, Shield, ArrowUp, BarChart, CalendarDays, Palette, Lock } from "lucide-react";
import type { UserAchievement } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

const iconMap: Record<string, any> = {
  Heart, Star, Users, Gamepad2, Trophy, Award, Brain, Eye, Calendar, UserPlus,
  Share2, Search, Scale, Calculator, PenLine, Map, Shield, ArrowUp, BarChart,
  CalendarDays, Palette
};

function AchievementCard({ 
  achievement, 
  unlocked, 
  unlockedAt 
}: { 
  achievement: AchievementDefinition; 
  unlocked: boolean; 
  unlockedAt?: Date | null;
}) {
  const Icon = iconMap[achievement.icon] || Trophy;
  const rarityClass = getRarityColor(achievement.rarity);
  const glowClass = unlocked ? getRarityGlow(achievement.rarity) : "";

  return (
    <Card 
      className={`relative overflow-hidden transition-all ${
        unlocked 
          ? `${rarityClass} border-2 shadow-lg ${glowClass}` 
          : "bg-muted/50 border-dashed opacity-60"
      }`}
      data-testid={`achievement-card-${achievement.key}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg ${unlocked ? "" : "bg-muted"}`}>
            {unlocked ? (
              <Icon className="w-6 h-6" />
            ) : (
              <Lock className="w-6 h-6 text-muted-foreground" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className={`font-semibold text-sm ${unlocked ? "" : "text-muted-foreground"}`}>
                {achievement.name}
              </h3>
              <Badge variant="outline" className="text-xs capitalize">
                {achievement.rarity}
              </Badge>
            </div>
            <p className={`text-xs mt-1 ${unlocked ? "opacity-80" : "text-muted-foreground"}`}>
              {achievement.description}
            </p>
            {unlocked && unlockedAt && (
              <p className="text-xs mt-2 opacity-60">
                Unlocked {formatDistanceToNow(new Date(unlockedAt), { addSuffix: true })}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Achievements() {
  const { data: userAchievements = [] } = useQuery<UserAchievement[]>({
    queryKey: ["/api/achievements"],
  });

  const unlockedKeys = new Set(userAchievements.map(a => a.achievementKey));
  const totalUnlocked = unlockedKeys.size;
  const totalAchievements = ACHIEVEMENTS.length;
  const progressPercent = (totalUnlocked / totalAchievements) * 100;

  const categories = [
    { id: "all", label: "All", icon: Trophy },
    { id: "collection", label: "Collection", icon: Heart },
    { id: "games", label: "Games", icon: Gamepad2 },
    { id: "social", label: "Social", icon: Users },
    { id: "exploration", label: "Exploration", icon: Search },
  ];

  const getAchievementsByCategory = (category: string) => {
    if (category === "all") return ACHIEVEMENTS;
    return ACHIEVEMENTS.filter(a => a.category === category);
  };

  const getUnlockedAt = (key: string) => {
    return userAchievements.find(a => a.achievementKey === key)?.unlockedAt;
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter mb-2" data-testid="text-achievements-title">
          Achievements
        </h1>
        <p className="text-muted-foreground text-sm">
          Complete challenges to earn badges and track your progress
        </p>
      </div>

      <Card className="mb-8 p-6 rounded-2xl" data-testid="card-progress-overview">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold">Your Progress</h2>
            <p className="text-sm text-muted-foreground">
              {totalUnlocked} of {totalAchievements} achievements unlocked
            </p>
          </div>
          <div className="text-right">
            <span className="text-3xl font-black">{Math.round(progressPercent)}%</span>
          </div>
        </div>
        <Progress value={progressPercent} className="h-3" />
        <div className="flex justify-between mt-4 text-sm text-muted-foreground">
          <span>Common: {ACHIEVEMENTS.filter(a => a.rarity === "common" && unlockedKeys.has(a.key)).length}/{ACHIEVEMENTS.filter(a => a.rarity === "common").length}</span>
          <span>Uncommon: {ACHIEVEMENTS.filter(a => a.rarity === "uncommon" && unlockedKeys.has(a.key)).length}/{ACHIEVEMENTS.filter(a => a.rarity === "uncommon").length}</span>
          <span>Rare: {ACHIEVEMENTS.filter(a => a.rarity === "rare" && unlockedKeys.has(a.key)).length}/{ACHIEVEMENTS.filter(a => a.rarity === "rare").length}</span>
          <span className="hidden sm:inline">Legendary: {ACHIEVEMENTS.filter(a => a.rarity === "legendary" && unlockedKeys.has(a.key)).length}/{ACHIEVEMENTS.filter(a => a.rarity === "legendary").length}</span>
        </div>
      </Card>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid grid-cols-5 w-full mb-6">
          {categories.map(cat => {
            const Icon = cat.icon;
            return (
              <TabsTrigger key={cat.id} value={cat.id} className="flex items-center gap-1" data-testid={`tab-${cat.id}`}>
                <Icon className="w-4 h-4 hidden sm:block" />
                <span className="text-xs sm:text-sm">{cat.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>
        
        {categories.map(cat => (
          <TabsContent key={cat.id} value={cat.id}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {getAchievementsByCategory(cat.id)
                .sort((a, b) => {
                  const aUnlocked = unlockedKeys.has(a.key);
                  const bUnlocked = unlockedKeys.has(b.key);
                  if (aUnlocked !== bUnlocked) return aUnlocked ? -1 : 1;
                  const rarityOrder = { legendary: 0, rare: 1, uncommon: 2, common: 3 };
                  return rarityOrder[a.rarity] - rarityOrder[b.rarity];
                })
                .map(achievement => (
                  <AchievementCard
                    key={achievement.key}
                    achievement={achievement}
                    unlocked={unlockedKeys.has(achievement.key)}
                    unlockedAt={getUnlockedAt(achievement.key)}
                  />
                ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

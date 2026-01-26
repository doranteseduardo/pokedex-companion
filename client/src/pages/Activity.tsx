import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Heart, Users, Trophy, Gamepad2, Star } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { ActivityFeedEntry, User } from "@shared/schema";

const activityIcons: Record<string, any> = {
  favorite_added: Heart,
  team_created: Users,
  achievement_unlocked: Trophy,
  game_won: Gamepad2,
};

const activityColors: Record<string, string> = {
  favorite_added: "text-red-500",
  team_created: "text-blue-500",
  achievement_unlocked: "text-yellow-500",
  game_won: "text-green-500",
};

const activityLabels: Record<string, string> = {
  favorite_added: "added a favorite",
  team_created: "shared a team",
  achievement_unlocked: "unlocked an achievement",
  game_won: "won a game",
};

export default function Activity() {
  const { data: feed = [] } = useQuery<(ActivityFeedEntry & { user?: User })[]>({
    queryKey: ["/api/activity"],
    refetchInterval: 30000,
  });

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter mb-2" data-testid="text-activity-title">
          Activity Feed
        </h1>
        <p className="text-muted-foreground text-sm">
          See what other trainers are doing
        </p>
      </div>

      {feed.length === 0 ? (
        <Card className="p-8 text-center">
          <Star className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No activity yet. Be the first to do something!</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {feed.map((activity) => {
            const Icon = activityIcons[activity.activityType] || Star;
            const colorClass = activityColors[activity.activityType] || "text-primary";
            const label = activityLabels[activity.activityType] || "did something";

            return (
              <Card key={activity.id} className="p-4" data-testid={`activity-item-${activity.id}`}>
                <div className="flex items-start gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={activity.user?.profileImageUrl || undefined} />
                    <AvatarFallback>{activity.user?.username?.[0]?.toUpperCase() || "?"}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium">{activity.user?.username || "Anonymous"}</span>
                      <span className="text-muted-foreground text-sm">{label}</span>
                    </div>
                    {activity.entityName && (
                      <Badge variant="outline" className="mt-1">
                        <Icon className={`w-3 h-3 mr-1 ${colorClass}`} />
                        {activity.entityName}
                      </Badge>
                    )}
                    {activity.createdAt && (
                      <p className="text-xs text-muted-foreground mt-2">
                        {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                      </p>
                    )}
                  </div>
                  <Icon className={`w-5 h-5 ${colorClass}`} />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

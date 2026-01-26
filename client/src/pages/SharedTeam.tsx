import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Users, Loader2, Share2 } from "lucide-react";
import type { TeamWithMembers } from "@shared/schema";

export default function SharedTeam() {
  const { code } = useParams<{ code: string }>();
  
  const { data: team, isLoading, error } = useQuery<TeamWithMembers>({
    queryKey: ["/api/teams/shared", code],
    queryFn: async () => {
      const res = await fetch(`/api/teams/shared/${code}`);
      if (!res.ok) throw new Error("Team not found");
      return res.json();
    },
    enabled: !!code,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !team) {
    return (
      <div className="container mx-auto p-4 max-w-2xl">
        <Card className="p-8 text-center">
          <Share2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-bold mb-2">Team Not Found</h2>
          <p className="text-muted-foreground mb-4">This shared team link may be invalid or expired.</p>
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <Link href="/">
        <Button variant="ghost" className="mb-4" data-testid="button-back">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </Link>

      <Card className="rounded-2xl overflow-hidden" data-testid="card-shared-team">
        <CardHeader className="bg-primary/10 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 rounded-full">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">{team.name}</CardTitle>
              {team.description && (
                <p className="text-sm text-muted-foreground">{team.description}</p>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Badge variant="outline">Shared Team</Badge>
            <Badge variant="secondary">{team.members.length}/6 Pokémon</Badge>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {team.members
              .sort((a, b) => a.slot - b.slot)
              .map((member) => (
                <Link key={member.id} href={`/pokemon/${member.pokemonId}`}>
                  <Card className="p-4 hover-elevate cursor-pointer" data-testid={`card-member-${member.id}`}>
                    <div className="text-center">
                      <img 
                        src={member.sprite} 
                        alt={member.name}
                        className="w-20 h-20 mx-auto"
                      />
                      <p className="font-medium capitalize text-sm mt-2">{member.name}</p>
                      <Badge variant="outline" className="text-xs mt-1">Slot {member.slot}</Badge>
                    </div>
                  </Card>
                </Link>
              ))}
          </div>
          
          {team.members.length === 0 && (
            <p className="text-center text-muted-foreground py-8">This team has no Pokémon yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

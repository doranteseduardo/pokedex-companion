import { useRoute, Link } from "wouter";
import { useTeam, usePokemonDetail } from "@/hooks/use-pokemon";
import { Loader2, ArrowLeft, Share2, Calendar, Shield, Swords } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TypeBadge } from "@/components/TypeBadge";
import { TYPE_CHART } from "@/lib/typeChart";

export default function TeamDetail() {
  const [, params] = useRoute("/teams/:id");
  const id = parseInt(params?.id || "0");
  const { data: team, isLoading, error } = useTeam(id);
  const { toast } = useToast();
  
  const memberIds = team?.members.map(m => m.pokemonId) || [];
  const { data: p1 } = usePokemonDetail(memberIds[0] || 0);
  const { data: p2 } = usePokemonDetail(memberIds[1] || 0);
  const { data: p3 } = usePokemonDetail(memberIds[2] || 0);
  const { data: p4 } = usePokemonDetail(memberIds[3] || 0);
  const { data: p5 } = usePokemonDetail(memberIds[4] || 0);
  const { data: p6 } = usePokemonDetail(memberIds[5] || 0);
  const memberDetails = [p1, p2, p3, p4, p5, p6].filter(p => p && memberIds.includes(p.id));

  const allTypes = Object.keys(TYPE_CHART);
  
  const teamTypes = new Set<string>();
  memberDetails.forEach(p => {
    if (p) {
      p.types.forEach((t: any) => teamTypes.add(t.type.name));
    }
  });
  
  const typeCoverage: Record<string, number> = {};
  teamTypes.forEach(type => {
    const typeData = TYPE_CHART[type as keyof typeof TYPE_CHART];
    if (typeData && typeData.superEffective) {
      typeData.superEffective.forEach((t: string) => {
        typeCoverage[t] = (typeCoverage[t] || 0) + 1;
      });
    }
  });
  
  const teamWeaknesses: Record<string, number> = {};
  memberDetails.forEach(p => {
    if (p) {
      const types = p.types.map((t: any) => t.type.name);
      allTypes.forEach(atkType => {
        let multiplier = 1;
        types.forEach(defType => {
          const typeData = TYPE_CHART[atkType as keyof typeof TYPE_CHART];
          if (typeData?.superEffective?.includes(defType)) multiplier *= 2;
          if (typeData?.notVeryEffective?.includes(defType)) multiplier *= 0.5;
          if (typeData?.noEffect?.includes(defType)) multiplier *= 0;
        });
        if (multiplier >= 2) {
          teamWeaknesses[atkType] = (teamWeaknesses[atkType] || 0) + 1;
        }
      });
    }
  });

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: "Link Copied", description: "Team link copied to clipboard!" });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !team) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Team not found</h2>
        <Link href="/teams">
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Teams
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <Link href="/teams">
            <Button variant="ghost" className="hover:bg-primary/10 hover:text-primary mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Teams
            </Button>
          </Link>
          <h1 className="text-3xl sm:text-5xl md:text-7xl font-display font-black tracking-tighter capitalize">{team.name}</h1>
          <p className="text-base sm:text-xl text-muted-foreground max-w-2xl">{team.description || "A custom Pokémon squad ready for battle."}</p>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span className="text-sm font-medium">Created {format(new Date(team.createdAt!), "MMM d, yyyy")}</span>
          </div>
        </div>
        
        <Button size="lg" onClick={handleShare} className="rounded-full px-6 sm:px-8 font-bold shadow-xl shadow-primary/20">
          <Share2 className="w-5 h-5 mr-2" />
          <span className="hidden sm:inline">Share Team</span>
          <span className="sm:hidden">Share</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {Array.from({ length: 6 }).map((_, i) => {
          const member = team.members.find(m => m.slot === i + 1);
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="group relative bg-white dark:bg-card rounded-[3rem] p-8 border border-border/50 shadow-sm hover:shadow-2xl hover:border-primary/20 transition-all flex flex-col items-center text-center overflow-hidden h-full">
                {member ? (
                  <>
                    <div className="absolute top-8 right-10 text-8xl font-black text-slate-100 dark:text-slate-800/50 z-0 select-none font-display">
                      #{String(member.pokemonId).padStart(3, "0")}
                    </div>
                    <Link href={`/pokemon/${member.pokemonId}`} className="relative z-10 w-full">
                      <div className="relative w-48 h-48 mx-auto mb-6 group-hover:scale-110 transition-transform duration-500">
                        <div className="absolute inset-0 bg-primary/20 blur-[50px] rounded-full scale-75 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <img src={member.sprite} alt={member.name} className="w-full h-full object-contain drop-shadow-2xl relative z-10" />
                      </div>
                      <h3 className="text-2xl font-bold capitalize mb-2 group-hover:text-primary transition-colors font-display tracking-tight">{member.name}</h3>
                      <div className="text-sm font-bold text-primary/60 tracking-widest uppercase">SLOT {member.slot}</div>
                    </Link>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-muted-foreground/20 italic">
                    <div className="w-24 h-24 rounded-full border-4 border-dashed border-current mb-4" />
                    <span>Empty Slot {i + 1}</span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Team Synergy Analysis */}
      {memberDetails.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="rounded-[2rem]">
            <CardContent className="p-8 space-y-6">
              <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
                <Shield className="w-6 h-6 text-primary" />
                Team Synergy Analysis
              </h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h3 className="font-bold flex items-center gap-2">
                    <Swords className="w-4 h-4" />
                    Offensive Coverage
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Types your team can hit super effectively
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(typeCoverage)
                      .sort((a, b) => b[1] - a[1])
                      .map(([type, count]) => (
                        <div key={type} className="flex items-center gap-1">
                          <TypeBadge type={type} />
                          <span className="text-xs font-bold text-muted-foreground">×{count}</span>
                        </div>
                      ))}
                    {Object.keys(typeCoverage).length === 0 && (
                      <span className="text-muted-foreground text-sm">No coverage data</span>
                    )}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h3 className="font-bold flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Team Weaknesses
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Types that threaten your team members
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(teamWeaknesses)
                      .sort((a, b) => b[1] - a[1])
                      .slice(0, 8)
                      .map(([type, count]) => (
                        <div key={type} className="flex items-center gap-1">
                          <TypeBadge type={type} />
                          <Badge variant={count >= 3 ? "destructive" : "secondary"} className="text-xs">
                            {count} weak
                          </Badge>
                        </div>
                      ))}
                    {Object.keys(teamWeaknesses).length === 0 && (
                      <span className="text-muted-foreground text-sm">No weaknesses detected</span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <h3 className="font-bold mb-2">Team Types</h3>
                <div className="flex flex-wrap gap-2">
                  {Array.from(teamTypes).map(type => (
                    <TypeBadge key={type} type={type} />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

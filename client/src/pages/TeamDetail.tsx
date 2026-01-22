import { useRoute, Link } from "wouter";
import { useTeam } from "@/hooks/use-pokemon";
import { Loader2, ArrowLeft, Share2, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { format } from "date-fns";

export default function TeamDetail() {
  const [, params] = useRoute("/teams/:id");
  const id = parseInt(params?.id || "0");
  const { data: team, isLoading, error } = useTeam(id);
  const { toast } = useToast();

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
          <h1 className="text-5xl md:text-7xl font-display font-black tracking-tighter capitalize">{team.name}</h1>
          <p className="text-xl text-muted-foreground max-w-2xl">{team.description || "A custom Pokémon squad ready for battle."}</p>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span className="text-sm font-medium">Created {format(new Date(team.createdAt!), "MMM d, yyyy")}</span>
          </div>
        </div>
        
        <Button size="lg" onClick={handleShare} className="rounded-full px-8 h-14 text-lg font-bold shadow-xl shadow-primary/20">
          <Share2 className="w-5 h-5 mr-3" />
          Share Team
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
    </div>
  );
}

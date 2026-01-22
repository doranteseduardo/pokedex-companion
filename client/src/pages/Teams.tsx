import { useState } from "react";
import { useTeams, useCreateTeam, useDeleteTeam, usePokemonList, REGIONS, type RegionName } from "@/hooks/use-pokemon";
import { Loader2, Plus, Trash2, Share2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { SearchBar } from "@/components/SearchBar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";

export default function Teams() {
  const { data: teams, isLoading } = useTeams();
  const { mutate: createTeam, isPending: isCreating } = useCreateTeam();
  const { mutate: deleteTeam } = useDeleteTeam();
  const { toast } = useToast();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [teamDesc, setTeamDesc] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<RegionName>("Kanto");
  const [search, setSearch] = useState("");
  const [selectedPokemon, setSelectedPokemon] = useState<any[]>([]);
  
  const { data: pokemonList } = usePokemonList(selectedRegion);
  const filteredPokemon = pokemonList?.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const handleAddPokemon = (p: any) => {
    if (selectedPokemon.length >= 6) {
      toast({ title: "Team Full", description: "You can only have up to 6 Pokemon in a team.", variant: "destructive" });
      return;
    }
    if (selectedPokemon.some(sp => sp.id === p.id)) {
      toast({ title: "Already Added", description: "This Pokemon is already in your team.", variant: "destructive" });
      return;
    }
    setSelectedPokemon([...selectedPokemon, p]);
  };

  const handleRemovePokemon = (id: number) => {
    setSelectedPokemon(selectedPokemon.filter(p => p.id !== id));
  };

  const handleCreateTeam = () => {
    if (!teamName) {
      toast({ title: "Missing Name", description: "Please enter a team name.", variant: "destructive" });
      return;
    }
    if (selectedPokemon.length === 0) {
      toast({ title: "Empty Team", description: "Please add at least one Pokemon to your team.", variant: "destructive" });
      return;
    }

    createTeam({
      team: { name: teamName, description: teamDesc },
      members: selectedPokemon.map((p, i) => ({
        pokemonId: p.id,
        name: p.name,
        sprite: p.image,
        slot: i + 1
      }))
    }, {
      onSuccess: () => {
        setIsDialogOpen(false);
        setTeamName("");
        setTeamDesc("");
        setSelectedPokemon([]);
      }
    });
  };

  const handleShare = (id: number) => {
    const url = `${window.location.origin}/teams/${id}`;
    navigator.clipboard.writeText(url);
    toast({ title: "Link Copied", description: "Team link copied to clipboard!" });
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-display font-bold tracking-tight">Custom <span className="text-primary">Teams</span></h1>
          <p className="text-muted-foreground">Create and share your ultimate Pokémon squads.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full px-6 h-12 text-lg font-bold shadow-lg shadow-primary/25">
              <Plus className="w-5 h-5 mr-2" />
              Build New Team
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0 overflow-hidden rounded-[2rem]">
            <DialogHeader className="p-8 pb-0">
              <DialogTitle className="text-3xl font-display font-bold">Build Your Team</DialogTitle>
            </DialogHeader>
            
            <div className="flex-1 overflow-hidden grid md:grid-cols-2 gap-0 p-8 pt-6">
              <div className="space-y-6 pr-6 border-r border-border">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="team-name">Team Name</Label>
                    <Input id="team-name" value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="e.g. My Kanto Squad" className="rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="team-desc">Description</Label>
                    <Textarea id="team-desc" value={teamDesc} onChange={(e) => setTeamDesc(e.target.value)} placeholder="What's this team's strategy?" className="rounded-xl resize-none h-24" />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Current Team ({selectedPokemon.length}/6)</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {Array.from({ length: 6 }).map((_, i) => {
                      const p = selectedPokemon[i];
                      return (
                        <div key={i} className="aspect-square rounded-2xl bg-muted/50 border-2 border-dashed border-border flex items-center justify-center relative group">
                          {p ? (
                            <>
                              <img src={p.image} alt={p.name} className="w-full h-full object-contain p-2" />
                              <button onClick={() => handleRemovePokemon(p.id)} className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </>
                          ) : (
                            <span className="text-muted-foreground/30 font-black text-2xl">#{i + 1}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <Button onClick={handleCreateTeam} disabled={isCreating} className="w-full h-12 rounded-xl font-bold text-lg">
                  {isCreating ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Team"}
                </Button>
              </div>

              <div className="space-y-6 pl-6 flex flex-col overflow-hidden">
                <div className="space-y-4">
                  <SearchBar value={search} onChange={setSearch} />
                  <Tabs value={selectedRegion} onValueChange={(v) => setSelectedRegion(v as RegionName)} className="w-full">
                    <ScrollArea className="w-full whitespace-nowrap rounded-lg">
                      <TabsList className="bg-muted/50 p-1">
                        {REGIONS.map((r) => (
                          <TabsTrigger key={r.name} value={r.name} className="text-xs px-3">{r.name}</TabsTrigger>
                        ))}
                      </TabsList>
                    </ScrollArea>
                  </Tabs>
                </div>

                <ScrollArea className="flex-1 rounded-2xl border border-border bg-muted/20 p-4">
                  <div className="grid grid-cols-2 gap-3">
                    {filteredPokemon?.map((p) => (
                      <button key={p.id} onClick={() => handleAddPokemon(p)} className="flex flex-col items-center p-3 rounded-2xl bg-background border border-border/50 hover:border-primary/30 hover:shadow-md transition-all group">
                        <img src={p.image} alt={p.name} className="w-16 h-16 object-contain group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-bold capitalize mt-2 truncate w-full text-center">{p.name}</span>
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : teams?.length === 0 ? (
        <div className="text-center py-20 bg-muted/30 rounded-[3rem] border-2 border-dashed border-border">
          <Users className="w-16 h-16 text-muted-foreground/30 mx-auto mb-6" />
          <h3 className="text-2xl font-bold text-muted-foreground">No teams built yet</h3>
          <p className="text-muted-foreground mt-2">Start your journey by building your first squad!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {teams?.map((team) => (
            <Card key={team.id} className="rounded-[2.5rem] border-border/50 shadow-sm hover:shadow-xl transition-all group">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-2xl font-display font-bold group-hover:text-primary transition-colors">{team.name}</CardTitle>
                    {team.description && <CardDescription className="line-clamp-2">{team.description}</CardDescription>}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleShare(team.id)} className="rounded-full hover:bg-primary/10 hover:text-primary">
                      <Share2 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteTeam(team.id)} className="rounded-full hover:bg-destructive/10 hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Link href={`/teams/${team.id}`}>
                  <div className="grid grid-cols-6 gap-2 bg-muted/30 p-4 rounded-3xl cursor-pointer hover:bg-muted/50 transition-colors">
                    {Array.from({ length: 6 }).map((_, i) => {
                      const member = team.members.find(m => m.slot === i + 1);
                      return (
                        <div key={i} className="aspect-square bg-background rounded-xl border border-border/50 overflow-hidden flex items-center justify-center">
                          {member ? (
                            <img src={member.sprite} alt={member.name} className="w-full h-full object-contain p-1" />
                          ) : (
                            <div className="w-full h-full bg-muted/10" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

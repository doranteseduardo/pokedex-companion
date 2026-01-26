import { useState, useEffect } from "react";
import { usePokemonDetail, type PokemonBasic } from "@/hooks/use-pokemon";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Users, HelpCircle, Ruler, Weight, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

// Simplified multiplayer using polling for this MVP
export default function GuessWho() {
  const [playerName, setPlayerName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [room, setRoom] = useState<any>(null);
  const [myPlayerId, setMyPlayerId] = useState<number | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const { data: pokemonList } = usePokemonList("Kanto");
  const { toast } = useToast();

  // Polling for room state
  useEffect(() => {
    if (!room?.id) return;

    const interval = setInterval(async () => {
      const res = await fetch(`/api/game/rooms/${room.id}`);
      if (res.ok) {
        const updatedRoom = await res.json();
        setRoom(updatedRoom);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [room?.id]);

  const handleCreateRoom = async () => {
    if (!playerName) return toast({ title: "Name required", variant: "destructive" });
    setIsJoining(true);
    try {
      const res = await fetch("/api/game/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerName })
      });
      const data = await res.json();
      setRoom(data.room);
      setMyPlayerId(data.player.id);
    } catch (err) {
      toast({ title: "Error creating room", variant: "destructive" });
    } finally {
      setIsJoining(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!playerName || !roomCode) return toast({ title: "Name and code required", variant: "destructive" });
    setIsJoining(true);
    try {
      const res = await fetch(`/api/game/rooms/join/${roomCode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerName })
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setRoom(data.room);
      setMyPlayerId(data.player.id);
    } catch (err) {
      toast({ title: "Room not found or full", variant: "destructive" });
    } finally {
      setIsJoining(false);
    }
  };

  const handleStartGame = async () => {
    await fetch(`/api/game/rooms/${room.id}/start`, { method: "POST" });
  };

  if (!room) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-md">
        <Card className="p-8 rounded-[2.5rem] border-border/50 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <Users className="w-12 h-12 mx-auto text-primary" />
            <h1 className="text-3xl font-black tracking-tighter uppercase italic">Guess Who?</h1>
            <p className="text-sm text-muted-foreground">Multiplayer Pokemon Guessing Game</p>
          </div>

          <div className="space-y-4">
            <Input 
              placeholder="Your Name" 
              value={playerName} 
              onChange={e => setPlayerName(e.target.value)}
              className="rounded-xl h-12"
            />
            <div className="grid grid-cols-2 gap-4">
              <Button onClick={handleCreateRoom} disabled={isJoining} className="rounded-xl h-12">
                Create Room
              </Button>
              <div className="space-y-2">
                <Input 
                  placeholder="Code" 
                  value={roomCode} 
                  onChange={e => setRoomCode(e.target.value.toUpperCase())}
                  className="rounded-xl h-12"
                />
                <Button onClick={handleJoinRoom} variant="outline" disabled={isJoining} className="w-full rounded-xl h-12">
                  Join Room
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const me = room.players.find((p: any) => p.id === myPlayerId);
  const otherPlayers = room.players.filter((p: any) => p.id !== myPlayerId);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-black italic">Room: {room.code}</h1>
          <p className="text-sm text-muted-foreground">{room.players.length}/4 Players</p>
        </div>
        {me?.isHost === 1 && room.status === "waiting" && room.players.length >= 2 && (
          <Button onClick={handleStartGame} className="rounded-xl px-8 h-12">
            Start Game
          </Button>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* My Card (Hidden from me) */}
        <Card className="p-8 rounded-[2.5rem] bg-primary/5 border-dashed border-primary/30 flex flex-col items-center justify-center space-y-4 relative overflow-hidden aspect-square">
          <div className="absolute top-4 left-4">
            <Badge className="bg-primary">Your Identity</Badge>
          </div>
          <HelpCircle className="w-32 h-32 text-primary/20 animate-pulse" />
          <p className="text-lg font-bold text-center">Ask others questions to guess your Pokémon!</p>
          <p className="text-xs text-muted-foreground italic">You can see everyone else's Pokémon except yours</p>
        </Card>

        {/* Other Players */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Opponents</h2>
          <div className="grid grid-cols-1 gap-4">
            {otherPlayers.map((player: any) => (
              <PlayerCard key={player.id} player={player} roomStatus={room.status} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PlayerCard({ player, roomStatus }: { player: any, roomStatus: string }) {
  const { data: pokemon } = usePokemonDetail(player.pokemonId || 0);

  if (!player.pokemonId || roomStatus === "waiting") {
    return (
      <Card className="p-4 rounded-2xl border-border/50 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-muted animate-pulse" />
        <span className="font-bold">{player.name} (Waiting...)</span>
      </Card>
    );
  }

  return (
    <Card className="p-6 rounded-[2rem] border-border/50 space-y-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-muted p-2">
          <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${player.pokemonId}.png`} className="w-full h-full object-contain" />
        </div>
        <div>
          <h3 className="font-black text-xl uppercase italic">{player.name}</h3>
          <p className="text-sm font-bold text-primary uppercase tracking-widest">{pokemon?.name}</p>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-muted/50 p-2 rounded-xl flex items-center gap-2">
          <Ruler className="w-3 h-3 opacity-50" />
          <span className="text-[10px] font-bold">{(pokemon?.height || 0) / 10}m</span>
        </div>
        <div className="bg-muted/50 p-2 rounded-xl flex items-center gap-2">
          <Weight className="w-3 h-3 opacity-50" />
          <span className="text-[10px] font-bold">{(pokemon?.weight || 0) / 10}kg</span>
        </div>
        <div className="bg-muted/50 p-2 rounded-xl flex items-center gap-2 col-span-2">
          <Shield className="w-3 h-3 opacity-50" />
          <span className="text-[10px] font-bold uppercase truncate">
            {pokemon?.types.map((t: any) => t.type.name).join(", ")}
          </span>
        </div>
      </div>
    </Card>
  );
}

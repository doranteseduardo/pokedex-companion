import { useState, useEffect, useRef } from "react";
import { usePokemonDetail } from "@/hooks/use-pokemon";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Users, HelpCircle, Ruler, Weight, Shield, Swords, Send, Trophy, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

export default function GuessWho() {
  const { user } = useAuth();
  const [roomCode, setRoomCode] = useState("");
  const [room, setRoom] = useState<any>(null);
  const [myPlayerId, setMyPlayerId] = useState<number | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [question, setQuestion] = useState("");
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [room?.messages]);

  const playerName = user?.firstName || user?.username || 'Player';

  const handleCreateRoom = async () => {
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
    } finally { setIsJoining(false); }
  };

  const handleJoinRoom = async () => {
    if (!roomCode) return toast({ title: "Room code required", variant: "destructive" });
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
      toast({ title: "Room full or not found", variant: "destructive" });
    } finally { setIsJoining(false); }
  };

  const handleStartGame = async () => {
    await fetch(`/api/game/rooms/${room.id}/start`, { method: "POST" });
  };

  const handleSendQuestion = async () => {
    if (!question.trim()) return;
    await fetch(`/api/game/rooms/${room.id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId: myPlayerId, content: question })
    });
    setQuestion("");
  };

  const handleAnswer = async (messageId: number, answer: string) => {
    await fetch(`/api/game/messages/${messageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer })
    });
  };

  const handleWin = async (winnerId: number) => {
    if (me?.isHost !== 1) {
      return toast({ title: "Only the host can confirm victory", variant: "destructive" });
    }
    await fetch(`/api/game/rooms/${room.id}/win`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ winnerId })
    });
  };

  if (!room) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-md">
        <Card className="p-8 rounded-[2.5rem] border-border/50 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-3xl font-black tracking-tighter uppercase italic">Guess Who?</h1>
            <p className="text-sm text-muted-foreground">The ultimate Pokemon social game</p>
          </div>
          <div className="space-y-4">
            <div className="bg-muted/50 rounded-xl p-3 text-center">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Playing as</p>
              <p className="font-bold text-lg">{playerName}</p>
            </div>
            <Button onClick={handleCreateRoom} disabled={isJoining} className="w-full rounded-xl h-12" data-testid="button-create-room">
              {isJoining ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Create New Room
            </Button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">or join existing</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Input 
                placeholder="Room Code" 
                value={roomCode} 
                onChange={e => setRoomCode(e.target.value.toUpperCase())} 
                className="rounded-xl h-12 text-center font-bold tracking-widest flex-1"
                data-testid="input-room-code"
              />
              <Button onClick={handleJoinRoom} variant="outline" disabled={isJoining || !roomCode} className="rounded-xl h-12 px-6" data-testid="button-join-room">
                Join
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const me = room.players.find((p: any) => p.id === myPlayerId);
  const others = room.players.filter((p: any) => p.id !== myPlayerId);
  const winner = room.winnerId ? room.players.find((p: any) => p.id === room.winnerId) : null;

  return (
    <div className="mobile-container max-w-6xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="bg-primary/10 px-4 py-2 rounded-2xl border border-primary/20">
            <span className="text-xs font-black text-primary uppercase tracking-widest block">Room Code</span>
            <span className="text-2xl font-black italic">{room.code}</span>
          </div>
          <div className="bg-muted px-4 py-2 rounded-2xl border border-border">
            <span className="text-xs font-black text-muted-foreground uppercase tracking-widest block">Players</span>
            <span className="text-xl font-bold">{room.players.length}/4</span>
          </div>
        </div>
        {me?.isHost === 1 && room.status === "waiting" && room.players.length >= 2 && (
          <Button onClick={handleStartGame} className="rounded-2xl px-8 h-14 text-lg font-black italic uppercase shadow-xl shadow-primary/20">
            Start Battle
          </Button>
        )}
        {room.status === "finished" && winner && (
          <div className="bg-yellow-500/10 border-2 border-yellow-500/50 p-4 rounded-3xl flex items-center gap-4 animate-bounce">
            <Trophy className="w-8 h-8 text-yellow-500" />
            <div>
              <p className="text-xs font-black uppercase tracking-tighter text-yellow-600">Winner!</p>
              <p className="text-xl font-black italic uppercase">{winner.name}</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 md:gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="grid sm:grid-cols-2 gap-6">
            <Card className="p-8 rounded-[3rem] bg-primary/5 border-dashed border-primary/30 flex flex-col items-center justify-center space-y-4 aspect-square relative overflow-hidden group">
              <div className="absolute top-6 left-6 flex items-center gap-2">
                <Badge className="bg-primary px-3 py-1 rounded-full text-[10px] uppercase font-black italic">Your Identity</Badge>
                <div className="flex items-center gap-1 bg-white/50 backdrop-blur px-2 py-1 rounded-full border border-white/20">
                  <Trophy className="w-3 h-3 text-yellow-500" />
                  <span className="text-[10px] font-black">{me?.score || 0}</span>
                </div>
              </div>
              <HelpCircle className="w-40 h-40 text-primary/10 group-hover:scale-110 transition-transform duration-700" />
              <div className="text-center space-y-2">
                <p className="text-xl font-black uppercase italic tracking-tighter">Who am I?</p>
                <p className="text-xs text-muted-foreground max-w-[200px] mx-auto leading-relaxed">Ask questions to reveal your hidden Pokémon identity!</p>
              </div>
            </Card>

            <div className="space-y-4">
              <div className="flex items-center gap-2 px-2">
                <Users className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-black uppercase italic tracking-tighter">The Arena</h2>
              </div>
              <ScrollArea className="h-[400px] pr-4">
                <div className="grid gap-4">
                  {others.map((p: any) => (
                    <PlayerArenaCard key={p.id} player={p} roomStatus={room.status} onWin={() => handleWin(p.id)} />
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col h-[600px] bg-muted/30 rounded-[2.5rem] border border-border p-4">
          <div className="flex items-center gap-2 mb-4 px-2">
            <HelpCircle className="w-5 h-5 text-primary" />
            <h2 className="text-sm font-black uppercase tracking-widest italic">Q&A History</h2>
          </div>
          <ScrollArea className="flex-1 pr-4 mb-4" ref={scrollRef}>
            <div className="space-y-3">
              {room.messages?.map((m: any) => {
                const p = room.players.find((pl: any) => pl.id === m.playerId);
                const isMe = m.playerId === myPlayerId;
                return (
                  <div key={m.id} className={cn("space-y-1", isMe ? "text-right" : "text-left")}>
                    <span className="text-[10px] font-black uppercase text-muted-foreground">{p?.name} asks:</span>
                    <div className={cn("p-4 rounded-2xl text-sm font-bold shadow-sm inline-block max-w-[85%]", isMe ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-white border border-border rounded-tl-none")}>
                      {m.content}
                    </div>
                    {m.answer ? (
                      <div className={cn("flex gap-1 mt-1", isMe ? "justify-end" : "justify-start")}>
                        <Badge variant={m.answer === 'YES' ? 'default' : 'destructive'} className="rounded-full text-[10px] uppercase font-black italic border-0 shadow-lg px-3">
                          {m.answer}
                        </Badge>
                      </div>
                    ) : !isMe && room.status === 'active' && (
                      <div className="flex gap-2 mt-2">
                        <Button size="sm" onClick={() => handleAnswer(m.id, 'YES')} className="h-7 rounded-full text-[10px] font-black uppercase italic bg-green-500 hover:bg-green-600 border-0">YES</Button>
                        <Button size="sm" onClick={() => handleAnswer(m.id, 'NO')} variant="destructive" className="h-7 rounded-full text-[10px] font-black uppercase italic border-0 shadow-lg">NO</Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
          {room.status === 'active' && (
            <div className="relative mt-auto">
              <Input placeholder="Ask your question..." value={question} onChange={e => setQuestion(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendQuestion()} className="h-14 pr-14 rounded-2xl border-2 border-primary/20 focus-visible:ring-primary shadow-lg" />
              <Button size="icon" onClick={handleSendQuestion} className="absolute right-2 top-2 h-10 w-10 rounded-xl shadow-lg shadow-primary/30">
                <Send className="w-5 h-5" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PlayerArenaCard({ player, roomStatus, onWin }: { player: any, roomStatus: string, onWin: () => void }) {
  const { data: pokemon } = usePokemonDetail(player.pokemonId || 0);
  if (!player.pokemonId || roomStatus === "waiting") return (
    <Card className="p-4 rounded-3xl border-border/50 bg-white/50 animate-pulse flex items-center gap-4">
      <div className="w-12 h-12 rounded-2xl bg-muted" />
      <span className="font-black italic uppercase text-muted-foreground">{player.name} (Joining...)</span>
    </Card>
  );

  return (
    <Card className="p-5 rounded-[2.5rem] border-border/50 bg-white shadow-xl hover:shadow-2xl transition-all duration-300 group overflow-hidden relative">
      <div className="flex items-center gap-5 relative z-10">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-slate-50 p-2 border-2 border-slate-100 flex-shrink-0 relative">
          <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${player.pokemonId}.png`} className="w-full h-full object-contain drop-shadow-lg scale-110 group-hover:scale-125 transition-transform duration-500" />
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="font-black text-xl sm:text-2xl tracking-tighter uppercase italic leading-none">{player.name}</h3>
              <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mt-1">{pokemon?.name}</p>
            </div>
            {roomStatus === 'active' && (
              <Button size="sm" onClick={onWin} className="h-7 sm:h-8 rounded-full bg-yellow-500 hover:bg-yellow-600 text-white border-0 shadow-lg px-3 sm:px-4 text-[9px] sm:text-[10px] font-black uppercase italic">Victory!</Button>
            )}
          </div>
          
          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-muted/30 p-2 rounded-xl border border-border/50 flex items-center gap-2">
                <Ruler className="w-3 h-3 text-primary opacity-50" />
                <span className="text-[10px] font-black uppercase tracking-tighter">{(pokemon?.height || 0) / 10}m</span>
              </div>
              <div className="bg-muted/30 p-2 rounded-xl border border-border/50 flex items-center gap-2">
                <Weight className="w-3 h-3 text-primary opacity-50" />
                <span className="text-[10px] font-black uppercase tracking-tighter">{(pokemon?.weight || 0) / 10}kg</span>
              </div>
            </div>

            <div className="bg-muted/30 p-2.5 rounded-xl border border-border/50 space-y-2">
              <div className="flex items-center gap-2 border-b border-border/30 pb-1.5">
                <Shield className="w-3 h-3 text-primary opacity-50" />
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Types & Stats</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {pokemon?.types.map((t: any) => (
                  <Badge key={t.type.name} variant="outline" className="text-[9px] font-black uppercase tracking-tighter py-0 px-2 h-5 border-primary/20 bg-primary/5 text-primary">
                    {t.type.name}
                  </Badge>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 pt-1">
                {pokemon?.stats.slice(0, 4).map((s: any) => (
                  <div key={s.stat.name} className="flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase text-muted-foreground/70 truncate mr-1">{s.stat.name.replace('special-', 'sp.')}</span>
                    <span className="text-[9px] font-black text-primary">{s.base_stat}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

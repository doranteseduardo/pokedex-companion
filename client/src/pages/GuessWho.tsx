import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "wouter";
import { usePokemonDetail, usePokemonSpecies } from "@/hooks/use-pokemon";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Loader2, Users, HelpCircle, Ruler, Weight, Shield, Swords, Send, Trophy, Info, Gamepad2, MessageCircle, Sparkles, MapPin, Dna, Star, Zap, LogOut, Home, RotateCcw, Filter, Timer } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { playSound } from "@/lib/sounds";

const TURN_TIMER_SECONDS = 30;

const REGION_MAP: Record<number, string> = {
  1: "Kanto", 2: "Johto", 3: "Hoenn", 4: "Sinnoh", 5: "Unova", 6: "Kalos", 7: "Alola", 8: "Galar", 9: "Paldea"
};

export default function GuessWho() {
  const { user } = useAuth();
  const [roomCode, setRoomCode] = useState("");
  const [room, setRoom] = useState<any>(null);
  const [myPlayerId, setMyPlayerId] = useState<number | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [question, setQuestion] = useState("");
  const [activeTab, setActiveTab] = useState("game");
  const [showOnlyMyQuestions, setShowOnlyMyQuestions] = useState(false);
  const [showGuessDialog, setShowGuessDialog] = useState(false);
  const [guessInput, setGuessInput] = useState("");
  const [isGuessing, setIsGuessing] = useState(false);
  const [showReveal, setShowReveal] = useState(false);
  const [revealData, setRevealData] = useState<{ correct: boolean; pokemonName: string; guesserName: string } | null>(null);
  const [timeLeft, setTimeLeft] = useState(TURN_TIMER_SECONDS);
  const [lastTurnPlayerId, setLastTurnPlayerId] = useState<number | null>(null);
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);

  const isMyTurn = room?.currentTurnPlayerId === myPlayerId;
  const currentTurnPlayerId = room?.currentTurnPlayerId;

  // Skip turn when timer expires
  const skipTurn = useCallback(async () => {
    if (!room?.id) return;
    try {
      await fetch(`/api/game/rooms/${room.id}/skip-turn`, { method: "POST" });
    } catch (e) {
      console.error("Failed to skip turn:", e);
    }
  }, [room?.id]);

  // Timer effect - reset when turn changes
  useEffect(() => {
    if (room?.status !== "active") return;
    
    // Reset timer when turn changes
    if (currentTurnPlayerId !== lastTurnPlayerId) {
      setTimeLeft(TURN_TIMER_SECONDS);
      setLastTurnPlayerId(currentTurnPlayerId);
    }
  }, [currentTurnPlayerId, lastTurnPlayerId, room?.status]);

  // Countdown timer
  useEffect(() => {
    if (room?.status !== "active") return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Only the current turn player skips their own turn
          if (isMyTurn) {
            skipTurn();
          }
          return TURN_TIMER_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [room?.status, isMyTurn, skipTurn]);

  useEffect(() => {
    if (!room?.id) return;
    const interval = setInterval(async () => {
      const res = await fetch(`/api/game/rooms/${room.id}`);
      if (res.ok) {
        const updatedRoom = await res.json();
        if (updatedRoom.status === "finished" && room.status !== "finished") {
          const winner = updatedRoom.players.find((p: any) => p.id === updatedRoom.winnerId);
          if (winner && !showReveal) {
            setRevealData({ correct: true, pokemonName: winner.pokemonId ? `Pokemon #${winner.pokemonId}` : "", guesserName: winner.name });
            setShowReveal(true);
          }
        }
        setRoom(updatedRoom);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [room?.id, room?.status]);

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
      const data = await res.json();
      if (!res.ok) {
        toast({ title: data.message || "Room full or not found", variant: "destructive" });
        return;
      }
      setRoom(data.room);
      setMyPlayerId(data.player.id);
    } catch (err) {
      toast({ title: "Failed to join room", variant: "destructive" });
    } finally { setIsJoining(false); }
  };

  const handleStartGame = async () => {
    await fetch(`/api/game/rooms/${room.id}/start`, { method: "POST" });
  };

  const handleLeaveRoom = async () => {
    await fetch(`/api/game/rooms/${room.id}/leave`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId: myPlayerId })
    });
    setRoomCode("");
  };

  const handleSendQuestion = async () => {
    if (!question.trim()) return;
    const res = await fetch(`/api/game/rooms/${room.id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId: myPlayerId, content: question })
    });
    if (res.status === 403) {
      toast({ title: "Not your turn!", description: "Wait for other players to answer.", variant: "destructive" });
      return;
    }
    setQuestion("");
  };

  const handleAnswer = async (messageId: number, answer: string) => {
    await fetch(`/api/game/messages/${messageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer })
    });
  };

  const handleMakeFinalGuess = async () => {
    if (!guessInput.trim()) return;
    setIsGuessing(true);
    try {
      const res = await fetch(`/api/game/rooms/${room.id}/guess`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId: myPlayerId, guess: guessInput.toLowerCase().trim() })
      });
      const data = await res.json();
      setShowGuessDialog(false);
      setGuessInput("");
      
      setRevealData({
        correct: data.correct,
        pokemonName: data.actualPokemon,
        guesserName: playerName
      });
      setShowReveal(true);
      
      if (data.correct) {
        toast({ title: "Correct! You win!", description: `It was ${data.actualPokemon}!` });
      } else {
        toast({ title: "Wrong guess!", description: `It was actually ${data.actualPokemon}. You're out!`, variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Error submitting guess", variant: "destructive" });
    } finally { setIsGuessing(false); }
  };

  if (!room) {
    return (
      <div className="container mx-auto px-4 py-8 sm:py-12 max-w-md">
        <Card className="p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border-border/50 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-primary/10 rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 sm:w-10 sm:h-10 text-primary" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tighter uppercase italic">Guess Who?</h1>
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
  const unreadMessages = room.messages?.filter((m: any) => !m.answer && m.playerId !== myPlayerId).length || 0;
  const currentTurnPlayer = room.players.find((p: any) => p.id === room.currentTurnPlayerId);

  return (
    <div className="mobile-container max-w-6xl pb-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-8">
        <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto">
          <div className="bg-primary/10 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl border border-primary/20 flex-1 sm:flex-none">
            <span className="text-[10px] sm:text-xs font-black text-primary uppercase tracking-widest block">Room</span>
            <span className="text-lg sm:text-2xl font-black italic">{room.code}</span>
          </div>
          <div className="bg-muted px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl border border-border">
            <span className="text-[10px] sm:text-xs font-black text-muted-foreground uppercase tracking-widest block">Players</span>
            <span className="text-base sm:text-xl font-bold">{room.players.length}/4</span>
          </div>
          {room.status === "active" && currentTurnPlayer && (
            <div className="flex items-center gap-2">
              <div className={cn(
                "px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl border",
                isMyTurn ? "bg-green-500/20 border-green-500/50" : "bg-muted border-border"
              )}>
                <span className="text-[10px] sm:text-xs font-black text-muted-foreground uppercase tracking-widest block">Turn</span>
                <span className={cn("text-base sm:text-xl font-bold", isMyTurn && "text-green-600 dark:text-green-400")}>
                  {isMyTurn ? "Your Turn!" : currentTurnPlayer.name}
                </span>
              </div>
              <div className={cn(
                "px-3 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl border flex items-center gap-1.5",
                timeLeft <= 5 ? "bg-red-500/20 border-red-500/50" : "bg-muted border-border"
              )}>
                <Timer className={cn("w-4 h-4", timeLeft <= 5 && "text-red-500 animate-pulse")} />
                <span className={cn(
                  "text-lg sm:text-xl font-black tabular-nums",
                  timeLeft <= 5 && "text-red-500"
                )}>
                  {timeLeft}s
                </span>
              </div>
            </div>
          )}
          {me?.isHost === 1 && room.status === "waiting" && room.players.length >= 2 && (
            <Button onClick={handleStartGame} className="rounded-xl sm:rounded-2xl px-4 sm:px-8 h-10 sm:h-14 text-sm sm:text-lg font-black italic uppercase shadow-xl shadow-primary/20 ml-auto sm:ml-0">
              Start
            </Button>
          )}
          {room.status !== "finished" && (
            <Button 
              onClick={handleLeaveRoom}
              variant="ghost"
              size="icon"
              className="rounded-xl text-muted-foreground hover:text-destructive ml-auto sm:ml-0"
              data-testid="button-leave-room"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          )}
        </div>
        {room.status === "finished" && winner && (
          <div className="bg-yellow-500/10 border-2 border-yellow-500/50 p-3 sm:p-4 rounded-2xl sm:rounded-3xl flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full sm:w-auto justify-center">
            <div className="flex items-center gap-3 sm:gap-4">
              <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-500" />
              <div>
                <p className="text-[10px] sm:text-xs font-black uppercase tracking-tighter text-yellow-600">Winner!</p>
                <p className="text-lg sm:text-xl font-black italic uppercase">{winner.name}</p>
              </div>
            </div>
            <div className="flex gap-2 mt-2 sm:mt-0 sm:ml-4">
              <Button 
                onClick={() => setRoomCode("")}
                variant="outline"
                className="rounded-xl px-4 h-10 font-bold"
                data-testid="button-new-game"
              >
                New Game
              </Button>
              <Link href="/">
                <Button 
                  variant="ghost"
                  className="rounded-xl px-4 h-10 font-bold"
                  data-testid="button-go-home"
                >
                  Home
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>

      <div className="lg:hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full grid grid-cols-2 h-12 rounded-2xl mb-4">
            <TabsTrigger value="game" className="rounded-xl text-sm font-bold gap-2" data-testid="tab-game">
              <Gamepad2 className="w-4 h-4" />
              Game
            </TabsTrigger>
            <TabsTrigger value="chat" className="rounded-xl text-sm font-bold gap-2 relative" data-testid="tab-chat">
              <MessageCircle className="w-4 h-4" />
              Chat
              {unreadMessages > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground text-[10px] font-black rounded-full flex items-center justify-center">
                  {unreadMessages}
                </span>
              )}
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="game" className="mt-0">
            <MobileGameView 
              me={me} 
              others={others} 
              roomStatus={room.status} 
              onShowGuess={() => setShowGuessDialog(true)}
              currentTurnPlayerId={room.currentTurnPlayerId}
            />
          </TabsContent>
          
          <TabsContent value="chat" className="mt-0">
            <MobileChatView
              room={room}
              myPlayerId={myPlayerId}
              question={question}
              setQuestion={setQuestion}
              handleSendQuestion={handleSendQuestion}
              handleAnswer={handleAnswer}
              scrollRef={scrollRef}
              isMyTurn={isMyTurn}
              showOnlyMyQuestions={showOnlyMyQuestions}
              setShowOnlyMyQuestions={setShowOnlyMyQuestions}
            />
          </TabsContent>
        </Tabs>
      </div>

      <div className="hidden lg:grid lg:grid-cols-12 gap-6 md:gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="grid sm:grid-cols-2 gap-6">
            <Card className="p-8 rounded-[3rem] bg-primary/5 border-dashed border-primary/30 flex flex-col items-center justify-center space-y-4 aspect-square relative overflow-hidden group">
              <div className="absolute top-6 left-6 flex items-center gap-2">
                <Badge className="bg-primary px-3 py-1 rounded-full text-[10px] uppercase font-black italic">Your Identity</Badge>
                <div className="flex items-center gap-1 bg-white/50 dark:bg-black/30 backdrop-blur px-2 py-1 rounded-full border border-white/20">
                  <Trophy className="w-3 h-3 text-yellow-500" />
                  <span className="text-[10px] font-black">{me?.score || 0}</span>
                </div>
              </div>
              <HelpCircle className="w-40 h-40 text-primary/10 group-hover:scale-110 transition-transform duration-700" />
              <div className="text-center space-y-2">
                <p className="text-xl font-black uppercase italic tracking-tighter">Who am I?</p>
                <p className="text-xs text-muted-foreground max-w-[200px] mx-auto leading-relaxed">Ask questions to reveal your hidden Pokémon identity!</p>
              </div>
              {room.status === 'active' && me?.eliminated !== 1 && (
                <Button 
                  onClick={() => setShowGuessDialog(true)} 
                  className="rounded-2xl h-12 px-6 bg-yellow-500 text-white font-black uppercase italic shadow-xl"
                  data-testid="button-make-guess"
                >
                  <Sparkles className="w-5 h-5 mr-2" />
                  Make Final Guess
                </Button>
              )}
              {me?.eliminated === 1 && (
                <Badge variant="destructive" className="text-sm px-4 py-2">Eliminated</Badge>
              )}
            </Card>

            <div className="space-y-4">
              <div className="flex items-center gap-2 px-2">
                <Users className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-black uppercase italic tracking-tighter">The Arena</h2>
              </div>
              <ScrollArea className="h-[400px] pr-4">
                <div className="grid gap-4">
                  {others.map((p: any) => (
                    <PlayerArenaCard key={p.id} player={p} roomStatus={room.status} isCurrentTurn={room.currentTurnPlayerId === p.id} />
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col h-[600px] bg-muted/30 rounded-[2.5rem] border border-border p-4">
          <div className="flex items-center justify-between gap-2 mb-4 px-2">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-primary" />
              <h2 className="text-sm font-black uppercase tracking-widest italic">Q&A History</h2>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={showOnlyMyQuestions ? "default" : "ghost"}
                size="icon"
                onClick={() => setShowOnlyMyQuestions(!showOnlyMyQuestions)}
                className="h-7 w-7 rounded-lg"
                data-testid="button-filter-my-questions"
                title="Show only my questions"
              >
                <Filter className="w-3.5 h-3.5" />
              </Button>
              {room.status === 'active' && (
                <Badge variant={isMyTurn ? "default" : "secondary"} className="text-[10px]">
                  {isMyTurn ? "Your Turn!" : "Waiting..."}
                </Badge>
              )}
            </div>
          </div>
          <ScrollArea className="flex-1 pr-4 mb-4" ref={scrollRef}>
            <div className="space-y-3">
              {room.messages?.filter((m: any) => !showOnlyMyQuestions || m.playerId === myPlayerId || m.type === "system").map((m: any) => {
                const p = room.players.find((pl: any) => pl.id === m.playerId);
                const isMe = m.playerId === myPlayerId;
                
                // System messages (player left, etc)
                if (m.type === "system") {
                  return (
                    <div key={m.id} className="text-center py-2">
                      <Badge variant="outline" className="text-[10px] px-3 py-1 bg-yellow-500/10 border-yellow-500/30 text-yellow-600 dark:text-yellow-400">
                        {m.content}
                      </Badge>
                    </div>
                  );
                }
                
                return (
                  <div key={m.id} className={cn("space-y-1", isMe ? "text-right" : "text-left")}>
                    <span className="text-[10px] font-black uppercase text-muted-foreground">{p?.name} asks:</span>
                    <div className={cn("p-4 rounded-2xl text-sm font-bold shadow-sm inline-block max-w-[85%]", isMe ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-card border border-border rounded-tl-none")}>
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
                        <Button size="sm" onClick={() => handleAnswer(m.id, 'YES')} className="h-8 rounded-full text-[10px] font-black uppercase italic bg-green-500 border-0 px-4">YES</Button>
                        <Button size="sm" onClick={() => handleAnswer(m.id, 'NO')} variant="destructive" className="h-8 rounded-full text-[10px] font-black uppercase italic border-0 shadow-lg px-4">NO</Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
          {room.status === 'active' && (
            <div className="relative mt-auto">
              <Input 
                placeholder={isMyTurn ? "Ask a yes/no question about your Pokemon..." : "Wait for your turn..."} 
                value={question} 
                onChange={e => setQuestion(e.target.value)} 
                onKeyDown={e => e.key === 'Enter' && isMyTurn && handleSendQuestion()} 
                disabled={!isMyTurn}
                className={cn("h-14 pr-14 rounded-2xl border-2 focus-visible:ring-primary shadow-lg", isMyTurn ? "border-green-500/50" : "border-primary/20 opacity-60")} 
              />
              <Button size="icon" onClick={handleSendQuestion} disabled={!isMyTurn} className="absolute right-2 top-2 h-10 w-10 rounded-xl shadow-lg shadow-primary/30">
                <Send className="w-5 h-5" />
              </Button>
            </div>
          )}
        </div>
      </div>

      <Dialog open={showGuessDialog} onOpenChange={setShowGuessDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-yellow-500" />
              Final Guess
            </DialogTitle>
            <DialogDescription>
              Think you know your Pokemon? This is your final answer - get it right to win, but get it wrong and you're out!
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Input
              placeholder="Enter Pokemon name..."
              value={guessInput}
              onChange={e => setGuessInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleMakeFinalGuess()}
              className="h-14 rounded-xl text-lg font-bold text-center"
              data-testid="input-final-guess"
            />
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowGuessDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button 
              onClick={handleMakeFinalGuess} 
              disabled={isGuessing || !guessInput.trim()}
              className="rounded-xl bg-yellow-500"
              data-testid="button-confirm-guess"
            >
              {isGuessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              I'm Sure!
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AnimatePresence>
        {showReveal && revealData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowReveal(false)}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="bg-card rounded-3xl p-8 max-w-md w-full text-center space-y-6"
              onClick={e => e.stopPropagation()}
            >
              {revealData.correct ? (
                <>
                  <Trophy className="w-24 h-24 mx-auto text-yellow-500" />
                  <h2 className="text-3xl font-black uppercase italic text-yellow-500">Victory!</h2>
                  <p className="text-lg text-muted-foreground">{revealData.guesserName} guessed correctly!</p>
                </>
              ) : (
                <>
                  <div className="w-24 h-24 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
                    <HelpCircle className="w-16 h-16 text-destructive" />
                  </div>
                  <h2 className="text-3xl font-black uppercase italic text-destructive">Wrong!</h2>
                  <p className="text-lg text-muted-foreground">It was actually <span className="font-bold capitalize">{revealData.pokemonName}</span></p>
                </>
              )}
              <Button onClick={() => setShowReveal(false)} className="rounded-xl">
                Continue
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileGameView({ me, others, roomStatus, onShowGuess, currentTurnPlayerId }: { me: any, others: any[], roomStatus: string, onShowGuess: () => void, currentTurnPlayerId?: number }) {
  return (
    <div className="space-y-4">
      <Card className="p-6 rounded-2xl bg-primary/5 border-dashed border-primary/30 flex flex-col items-center justify-center space-y-4 relative overflow-hidden">
        <div className="flex items-center gap-2 w-full justify-between">
          <Badge className="bg-primary px-3 py-1 rounded-full text-[10px] uppercase font-black italic">Your Identity</Badge>
          <div className="flex items-center gap-1 bg-white/50 dark:bg-black/30 backdrop-blur px-2 py-1 rounded-full border border-white/20">
            <Trophy className="w-3 h-3 text-yellow-500" />
            <span className="text-[10px] font-black">{me?.score || 0}</span>
          </div>
        </div>
        <HelpCircle className="w-20 h-20 text-primary/20" />
        <p className="text-lg font-black uppercase italic tracking-tighter">Who am I?</p>
        {roomStatus === 'active' && me?.eliminated !== 1 && (
          <Button 
            onClick={onShowGuess} 
            className="w-full rounded-xl h-12 bg-yellow-500 text-white font-black uppercase italic shadow-xl"
            data-testid="button-make-guess-mobile"
          >
            <Sparkles className="w-5 h-5 mr-2" />
            Make Final Guess
          </Button>
        )}
        {me?.eliminated === 1 && (
          <Badge variant="destructive" className="text-sm px-4 py-2 w-full justify-center">Eliminated - You made a wrong guess</Badge>
        )}
      </Card>

      <div className="flex items-center gap-2 px-2">
        <Users className="w-4 h-4 text-primary" />
        <h2 className="text-sm font-black uppercase italic tracking-tighter">Opponents</h2>
      </div>
      
      <div className="space-y-3">
        {others.map((p: any) => (
          <PlayerArenaCard key={p.id} player={p} roomStatus={roomStatus} compact isCurrentTurn={currentTurnPlayerId === p.id} />
        ))}
      </div>
    </div>
  );
}

function MobileChatView({ room, myPlayerId, question, setQuestion, handleSendQuestion, handleAnswer, scrollRef, isMyTurn, showOnlyMyQuestions, setShowOnlyMyQuestions }: any) {
  return (
    <div className="flex flex-col h-[60vh] bg-muted/30 rounded-2xl border border-border p-3">
      <div className="flex items-center justify-between gap-2 mb-3 px-2">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-primary" />
          <h2 className="text-xs font-black uppercase tracking-widest italic">Q&A</h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={showOnlyMyQuestions ? "default" : "ghost"}
            size="icon"
            onClick={() => setShowOnlyMyQuestions(!showOnlyMyQuestions)}
            className="h-6 w-6 rounded-lg"
            title="Show only my questions"
          >
            <Filter className="w-3 h-3" />
          </Button>
          {room.status === 'active' && (
            <Badge variant={isMyTurn ? "default" : "secondary"} className="text-[10px]">
              {isMyTurn ? "Your Turn - Ask!" : "Wait for your turn"}
            </Badge>
          )}
        </div>
      </div>
      <ScrollArea className="flex-1 pr-2 mb-3" ref={scrollRef}>
        <div className="space-y-3">
          {room.messages?.filter((m: any) => !showOnlyMyQuestions || m.playerId === myPlayerId || m.type === "system").map((m: any) => {
            const p = room.players.find((pl: any) => pl.id === m.playerId);
            const isMe = m.playerId === myPlayerId;
            
            // System messages (player left, etc)
            if (m.type === "system") {
              return (
                <div key={m.id} className="text-center py-2">
                  <Badge variant="outline" className="text-[10px] px-3 py-1 bg-yellow-500/10 border-yellow-500/30 text-yellow-600 dark:text-yellow-400">
                    {m.content}
                  </Badge>
                </div>
              );
            }
            
            return (
              <div key={m.id} className={cn("space-y-1", isMe ? "text-right" : "text-left")}>
                <span className="text-[10px] font-black uppercase text-muted-foreground">{p?.name}:</span>
                <div className={cn("p-3 rounded-xl text-sm font-bold shadow-sm inline-block max-w-[85%]", isMe ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-card border border-border rounded-tl-none")}>
                  {m.content}
                </div>
                {m.answer ? (
                  <div className={cn("flex gap-1 mt-1", isMe ? "justify-end" : "justify-start")}>
                    <Badge variant={m.answer === 'YES' ? 'default' : 'destructive'} className="rounded-full text-[10px] uppercase font-black italic border-0 px-3">
                      {m.answer}
                    </Badge>
                  </div>
                ) : !isMe && room.status === 'active' && (
                  <div className="flex gap-2 mt-2">
                    <Button size="sm" onClick={() => handleAnswer(m.id, 'YES')} className="h-10 rounded-xl text-xs font-black uppercase bg-green-500 border-0 px-6">YES</Button>
                    <Button size="sm" onClick={() => handleAnswer(m.id, 'NO')} variant="destructive" className="h-10 rounded-xl text-xs font-black uppercase border-0 px-6">NO</Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>
      {room.status === 'active' && (
        <div className="relative mt-auto">
          <Input 
            placeholder={isMyTurn ? "Ask a yes/no question about your Pokemon..." : "Wait for your turn..."}
            value={question} 
            onChange={e => setQuestion(e.target.value)} 
            onKeyDown={e => e.key === 'Enter' && isMyTurn && handleSendQuestion()} 
            disabled={!isMyTurn}
            className={cn("h-12 pr-12 rounded-xl border-2 focus-visible:ring-primary", isMyTurn ? "border-green-500/50" : "border-primary/20 opacity-60")} 
          />
          <Button size="icon" onClick={handleSendQuestion} disabled={!isMyTurn} className="absolute right-1.5 top-1.5 h-9 w-9 rounded-lg">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

function PlayerArenaCard({ player, roomStatus, compact = false, isCurrentTurn = false }: { player: any, roomStatus: string, compact?: boolean, isCurrentTurn?: boolean }) {
  const { data: pokemon } = usePokemonDetail(player.pokemonId || 0);
  const { data: species } = usePokemonSpecies(player.pokemonId || 0);
  
  const speciesData = species as any;
  const pokemonData = pokemon as any;
  const generation = speciesData?.generation?.url ? parseInt(speciesData.generation.url.split('/').filter(Boolean).pop() || '1') : 1;
  const region = REGION_MAP[generation] || "Unknown";
  const isLegendary = speciesData?.is_legendary;
  const isMythical = speciesData?.is_mythical;
  const formCount = speciesData?.varieties?.length || 1;
  const hasMega = speciesData?.varieties?.some((v: any) => v.pokemon.name.includes('-mega'));
  const hasGmax = speciesData?.varieties?.some((v: any) => v.pokemon.name.includes('-gmax'));
  
  const color = speciesData?.color?.name || "unknown";
  const habitat = speciesData?.habitat?.name || "unknown";
  const eggGroups = speciesData?.egg_groups?.map((g: any) => g.name) || [];
  const abilities = pokemonData?.abilities?.map((a: any) => a.ability.name) || [];
  const stats = pokemonData?.stats || [];
  const totalStats = stats.reduce((sum: number, s: any) => sum + (s.base_stat || 0), 0);
  const evolutionPosition = speciesData?.evolves_from_species ? (speciesData?.evolution_chain ? "middle/final" : "evolved") : "base";
  const canEvolve = speciesData?.evolves_from_species || formCount > 1;

  if (!player.pokemonId || roomStatus === "waiting") return (
    <Card className={cn("p-3 sm:p-4 rounded-2xl border-border/50 bg-muted/50 animate-pulse flex items-center gap-3", compact && "p-3")}>
      <div className={cn("w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-muted", compact && "w-10 h-10")} />
      <span className="font-bold text-muted-foreground text-sm">{player.name} (Waiting...)</span>
    </Card>
  );

  if (compact) {
    return (
      <Card className={cn(
        "p-3 rounded-2xl shadow-lg transition-all duration-300 relative",
        isCurrentTurn 
          ? "border-2 border-green-500 bg-green-500/10 ring-2 ring-green-500/30" 
          : "border-border/50 bg-card"
      )}>
        <div className="flex items-start gap-3">
          {isCurrentTurn && (
            <div className="absolute -top-2 -right-2 bg-green-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase">
              Asking
            </div>
          )}
          <div className="w-20 h-20 rounded-xl bg-muted/50 p-1 flex-shrink-0">
            <img 
              src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${player.pokemonId}.png`} 
              className="w-full h-full object-contain" 
              alt=""
            />
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className={cn(
                "font-black text-base tracking-tighter uppercase italic truncate",
                isCurrentTurn && "text-green-600 dark:text-green-400"
              )}>{player.name}</h3>
              <div className="flex items-center gap-1 shrink-0">
                <Trophy className="w-3 h-3 text-yellow-500" />
                <span className="text-xs font-black">{player.score || 0}</span>
              </div>
            </div>
            <p className="text-xs font-bold text-primary capitalize">{pokemon?.name}</p>
            
            <div className="flex flex-wrap gap-1">
              {pokemon?.types.map((t: any) => (
                <Badge key={t.type.name} variant="secondary" className="text-[8px] px-1.5 py-0 h-4 capitalize">
                  {t.type.name}
                </Badge>
              ))}
              <Badge variant="outline" className="text-[8px] px-1.5 py-0 h-4 capitalize">
                {color}
              </Badge>
            </div>
            
            <div className="grid grid-cols-2 gap-1 text-[8px]">
              <div className="bg-muted/50 px-1.5 py-0.5 rounded">
                <span className="text-muted-foreground">Region:</span> <span className="font-bold">{region}</span>
              </div>
              <div className="bg-muted/50 px-1.5 py-0.5 rounded">
                <span className="text-muted-foreground">Gen:</span> <span className="font-bold">{generation}</span>
              </div>
              <div className="bg-muted/50 px-1.5 py-0.5 rounded">
                <span className="text-muted-foreground">Height:</span> <span className="font-bold">{(pokemonData?.height || 0) / 10}m</span>
              </div>
              <div className="bg-muted/50 px-1.5 py-0.5 rounded">
                <span className="text-muted-foreground">Weight:</span> <span className="font-bold">{(pokemonData?.weight || 0) / 10}kg</span>
              </div>
              <div className="bg-muted/50 px-1.5 py-0.5 rounded col-span-2">
                <span className="text-muted-foreground">Stats:</span> <span className="font-bold">{totalStats} total</span>
              </div>
            </div>
            
            {(isLegendary || isMythical) && (
              <Badge className="text-[8px] px-1.5 py-0 h-4 bg-yellow-500">
                <Star className="w-2 h-2 mr-0.5" />{isLegendary ? 'Legendary' : 'Mythical'}
              </Badge>
            )}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className={cn(
      "p-5 rounded-[2rem] shadow-xl hover:shadow-2xl transition-all duration-300 group overflow-hidden relative",
      isCurrentTurn 
        ? "border-2 border-green-500 bg-green-500/10 ring-2 ring-green-500/30" 
        : "border-border/50 bg-card"
    )}>
      {isCurrentTurn && (
        <div className="absolute top-4 right-4 bg-green-500 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase z-20 animate-pulse">
          Asking Question
        </div>
      )}
      <div className="flex items-start gap-4 relative z-10">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-muted/50 p-2 flex-shrink-0 relative">
          <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${player.pokemonId}.png`} className="w-full h-full object-contain drop-shadow-lg scale-110 group-hover:scale-125 transition-transform duration-500" alt="" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-2 gap-2">
            <div className="min-w-0">
              <h3 className={cn(
                "font-black text-xl sm:text-2xl tracking-tighter uppercase italic leading-none truncate",
                isCurrentTurn && "text-green-600 dark:text-green-400"
              )}>{player.name}</h3>
              <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mt-1 capitalize">{pokemon?.name}</p>
            </div>
            <div className="flex items-center gap-1 bg-muted px-2 py-1 rounded-full shrink-0">
              <Trophy className="w-3 h-3 text-yellow-500" />
              <span className="text-xs font-black">{player.score || 0}</span>
            </div>
          </div>
          
          <div className="space-y-2 mt-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-muted/50 p-2 rounded-lg flex items-center gap-2">
                <MapPin className="w-3 h-3 text-primary/60" />
                <span className="text-[10px] font-bold">{region}</span>
              </div>
              <div className="bg-muted/50 p-2 rounded-lg flex items-center gap-2">
                <Dna className="w-3 h-3 text-primary/60" />
                <span className="text-[10px] font-bold">Gen {generation}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {pokemon?.types.map((t: any) => (
                <Badge key={t.type.name} variant="outline" className="text-[9px] font-bold uppercase px-2 py-0.5 capitalize">
                  {t.type.name}
                </Badge>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-[9px]">
              <div className="bg-muted/30 px-2 py-1 rounded flex items-center gap-1">
                <Ruler className="w-2.5 h-2.5 text-muted-foreground" />
                <span className="font-bold">{(pokemon?.height || 0) / 10}m</span>
              </div>
              <div className="bg-muted/30 px-2 py-1 rounded flex items-center gap-1">
                <Weight className="w-2.5 h-2.5 text-muted-foreground" />
                <span className="font-bold">{(pokemon?.weight || 0) / 10}kg</span>
              </div>
              <div className="bg-muted/30 px-2 py-1 rounded flex items-center gap-1 capitalize">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                <span className="font-bold">{color}</span>
              </div>
              <div className="bg-muted/30 px-2 py-1 rounded flex items-center gap-1 capitalize">
                <MapPin className="w-2.5 h-2.5 text-muted-foreground" />
                <span className="font-bold">{habitat}</span>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-[9px] font-bold text-muted-foreground uppercase">Abilities:</p>
              <div className="flex flex-wrap gap-1">
                {abilities.slice(0, 3).map((ability: string) => (
                  <Badge key={ability} variant="outline" className="text-[8px] px-1.5 py-0 h-4 capitalize">
                    {ability.replace('-', ' ')}
                  </Badge>
                ))}
              </div>
            </div>

            {eggGroups.length > 0 && (
              <div className="space-y-1">
                <p className="text-[9px] font-bold text-muted-foreground uppercase">Egg Groups:</p>
                <div className="flex flex-wrap gap-1">
                  {eggGroups.map((group: string) => (
                    <Badge key={group} variant="secondary" className="text-[8px] px-1.5 py-0 h-4 capitalize">
                      {group.replace('-', ' ')}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1">
              <p className="text-[9px] font-bold text-muted-foreground uppercase">Base Stats ({totalStats} total):</p>
              <div className="grid grid-cols-3 gap-1 text-[8px]">
                {stats.slice(0, 6).map((stat: any) => (
                  <div key={stat.stat.name} className="bg-muted/30 px-1.5 py-0.5 rounded flex justify-between">
                    <span className="text-muted-foreground uppercase">{stat.stat.name.replace('special-', 'sp.').replace('attack', 'atk').replace('defense', 'def').slice(0, 6)}</span>
                    <span className="font-bold">{stat.base_stat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {(isLegendary || isMythical) && (
                <Badge className="text-[9px] bg-yellow-500 px-2">
                  <Star className="w-2.5 h-2.5 mr-1" />{isLegendary ? 'Legendary' : 'Mythical'}
                </Badge>
              )}
              {hasMega && (
                <Badge className="text-[9px] bg-purple-500 px-2">
                  <Zap className="w-2.5 h-2.5 mr-1" />Mega
                </Badge>
              )}
              {hasGmax && (
                <Badge className="text-[9px] bg-pink-500 px-2">
                  <Sparkles className="w-2.5 h-2.5 mr-1" />G-Max
                </Badge>
              )}
              <Badge variant="outline" className="text-[9px] px-2">
                <Info className="w-2.5 h-2.5 mr-1" />{formCount} form{formCount > 1 ? 's' : ''}
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

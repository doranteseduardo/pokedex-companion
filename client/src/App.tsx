import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Favorites from "@/pages/Favorites";
import Teams from "@/pages/Teams";
import TeamDetail from "@/pages/TeamDetail";
import PokemonDetail from "@/pages/PokemonDetail";
import WhosThatPokemon from "@/pages/WhosThatPokemon";
import PokeMemory from "@/pages/PokeMemory";
import GuessWho from "@/pages/GuessWho";
import TypeQuiz from "@/pages/TypeQuiz";
import StatShowdown from "@/pages/StatShowdown";
import EvolutionGame from "@/pages/EvolutionGame";
import Compare from "@/pages/Compare";
import Leaderboard from "@/pages/Leaderboard";
import Profile from "@/pages/Profile";
import AuthPage from "@/pages/AuthPage";
import Achievements from "@/pages/Achievements";
import Friends from "@/pages/Friends";
import Activity from "@/pages/Activity";
import SharedTeam from "@/pages/SharedTeam";
import PokeWordle from "@/pages/PokeWordle";
import Tournament from "@/pages/Tournament";
import { Navigation } from "@/components/Navigation";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/pokemon/:id" component={PokemonDetail} />
          <Route path="/auth">
            {user ? <Redirect to="/" /> : <AuthPage />}
          </Route>
          
          {/* Protected Routes */}
          <Route path="/favorites">
            {!user ? <Redirect to="/auth" /> : <Favorites />}
          </Route>
          <Route path="/teams">
            {!user ? <Redirect to="/auth" /> : <Teams />}
          </Route>
          <Route path="/teams/:id">
            {!user ? <Redirect to="/auth" /> : <TeamDetail />}
          </Route>
          <Route path="/minigames/whos-that-pokemon">
            {!user ? <Redirect to="/auth" /> : <WhosThatPokemon />}
          </Route>
          <Route path="/minigames/memory">
            {!user ? <Redirect to="/auth" /> : <PokeMemory />}
          </Route>
          <Route path="/minigames/guess-who">
            {!user ? <Redirect to="/auth" /> : <GuessWho />}
          </Route>
          <Route path="/minigames/type-quiz">
            {!user ? <Redirect to="/auth" /> : <TypeQuiz />}
          </Route>
          <Route path="/minigames/stat-showdown">
            {!user ? <Redirect to="/auth" /> : <StatShowdown />}
          </Route>
          <Route path="/minigames/evolution-game">
            {!user ? <Redirect to="/auth" /> : <EvolutionGame />}
          </Route>
          <Route path="/compare" component={Compare} />
          <Route path="/leaderboard" component={Leaderboard} />
          <Route path="/profile">
            {!user ? <Redirect to="/auth" /> : <Profile />}
          </Route>
          <Route path="/achievements">
            {!user ? <Redirect to="/auth" /> : <Achievements />}
          </Route>
          <Route path="/friends">
            {!user ? <Redirect to="/auth" /> : <Friends />}
          </Route>
          <Route path="/activity" component={Activity} />
          <Route path="/shared/:code" component={SharedTeam} />
          <Route path="/minigames/wordle">
            {!user ? <Redirect to="/auth" /> : <PokeWordle />}
          </Route>
          <Route path="/tournament">
            {!user ? <Redirect to="/auth" /> : <Tournament />}
          </Route>
          
          <Route component={NotFound} />
        </Switch>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground border-t bg-muted/30">
        <p>© 2026 PokéDex Application • v1.0.0</p>
      </footer>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

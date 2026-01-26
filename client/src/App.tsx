import { Switch, Route } from "wouter";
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
import Profile from "@/pages/Profile";
import { Navigation } from "@/components/Navigation";

function Router() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/favorites" component={Favorites} />
          <Route path="/teams" component={Teams} />
          <Route path="/teams/:id" component={TeamDetail} />
          <Route path="/pokemon/:id" component={PokemonDetail} />
          <Route path="/minigames/whos-that-pokemon" component={WhosThatPokemon} />
          <Route path="/minigames/memory" component={PokeMemory} />
          <Route path="/minigames/guess-who" component={GuessWho} />
          <Route path="/profile" component={Profile} />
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

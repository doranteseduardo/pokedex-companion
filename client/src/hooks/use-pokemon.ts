import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type Favorite, type TeamWithMembers } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const POKEAPI_BASE = "https://pokeapi.co/api/v2";

export interface PokemonBasic {
  name: string;
  url: string;
  id: number;
  image: string;
}

export interface PokemonDetail {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number;
  types: Array<{ type: { name: string } }>;
  stats: Array<{ base_stat: number; stat: { name: string } }>;
  abilities: Array<{ 
    ability: { name: string; url: string };
    is_hidden: boolean;
    slot: number;
  }>;
  moves: Array<{ 
    move: { name: string; url: string };
    version_group_details: Array<{
      level_learned_at: number;
      move_learn_method: { name: string };
      version_group: { name: string };
    }>;
  }>;
  sprites: {
    other: {
      "official-artwork": {
        front_default: string;
        front_shiny: string;
      };
    };
  };
  species: {
    name: string;
    url: string;
  };
  cries?: {
    latest: string;
    legacy: string;
  };
  held_items: Array<{
    item: { name: string; url: string };
  }>;
}

export interface EvolutionChain {
  chain: {
    species: { name: string; url: string };
    evolves_to: Array<{
      species: { name: string; url: string };
      evolves_to: Array<{
        species: { name: string; url: string };
        evolves_to: any[];
      }>;
    }>;
  };
}

export interface PokemonSpecies {
  flavor_text_entries: Array<{
    flavor_text: string;
    language: { name: string };
    version: { name: string };
  }>;
  varieties: Array<{
    is_default: boolean;
    pokemon: { name: string; url: string };
  }>;
  egg_groups: Array<{ name: string }>;
  gender_rate: number;
  capture_rate: number;
  base_happiness: number;
  growth_rate: { name: string };
  habitat: { name: string } | null;
  shape: { name: string };
  color: { name: string };
  evolution_chain: { url: string };
}

export interface AbilityDetail {
  id: number;
  name: string;
  effect_entries: Array<{
    effect: string;
    short_effect: string;
    language: { name: string };
  }>;
}

// Helper to extract ID from URL
const getIdFromUrl = (url: string) => {
  const parts = url.split("/").filter(Boolean);
  return parseInt(parts[parts.length - 1]);
};

// --- External API Hooks ---

// Define regions and their ID ranges
export const REGIONS = [
  { name: "Kanto", offset: 0, limit: 151 },
  { name: "Johto", offset: 151, limit: 100 },
  { name: "Hoenn", offset: 251, limit: 135 },
  { name: "Sinnoh", offset: 386, limit: 107 },
  { name: "Unova", offset: 493, limit: 156 },
  { name: "Kalos", offset: 649, limit: 72 },
  { name: "Alola", offset: 721, limit: 88 },
  { name: "Galar", offset: 809, limit: 96 },
  { name: "Paldea", offset: 905, limit: 120 },
] as const;

export type RegionName = typeof REGIONS[number]["name"];

// Fetch list of Pokemon by region
export function usePokemonList(regionName: RegionName = "Kanto") {
  const region = REGIONS.find(r => r.name === regionName) || REGIONS[0];
  
  return useQuery({
    queryKey: ["pokemon-list", regionName],
    queryFn: async () => {
      const res = await fetch(`${POKEAPI_BASE}/pokemon?offset=${region.offset}&limit=${region.limit}`);
      if (!res.ok) throw new Error("Failed to fetch Pokemon list");
      const data = await res.json();
      
      return data.results.map((p: any) => {
        const id = getIdFromUrl(p.url);
        return {
          ...p,
          id,
          image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
        } as PokemonBasic;
      });
    },
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
  });
}

// Fetch single Pokemon details
export function usePokemonDetail(id: number) {
  return useQuery({
    queryKey: ["pokemon-detail", id],
    queryFn: async () => {
      const res = await fetch(`${POKEAPI_BASE}/pokemon/${id}`);
      if (!res.ok) throw new Error("Failed to fetch Pokemon details");
      return (await res.json()) as PokemonDetail;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}

// Fetch Pokemon species
export function usePokemonSpecies(id: number) {
  return useQuery({
    queryKey: ["pokemon-species", id],
    queryFn: async () => {
      const res = await fetch(`${POKEAPI_BASE}/pokemon-species/${id}`);
      if (!res.ok) throw new Error("Failed to fetch Pokemon species");
      return (await res.json()) as PokemonSpecies;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}

// Fetch Evolution Chain
export function useEvolutionChain(url?: string) {
  return useQuery({
    queryKey: ["evolution-chain", url],
    queryFn: async () => {
      if (!url) return null;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch evolution chain");
      return (await res.json()) as EvolutionChain;
    },
    enabled: !!url,
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}

// Fetch all Types
export function usePokemonTypes() {
  return useQuery({
    queryKey: ["pokemon-types"],
    queryFn: async () => {
      const res = await fetch(`${POKEAPI_BASE}/type`);
      if (!res.ok) throw new Error("Failed to fetch types");
      const data = await res.json();
      return data.results.map((t: any) => t.name) as string[];
    },
    staleTime: 1000 * 60 * 60 * 24,
  });
}

// Fetch Ability details
export function useAbility(nameOrId: string | number) {
  return useQuery({
    queryKey: ["ability", nameOrId],
    queryFn: async () => {
      const res = await fetch(`${POKEAPI_BASE}/ability/${nameOrId}`);
      if (!res.ok) throw new Error("Failed to fetch ability details");
      return (await res.json()) as AbilityDetail;
    },
    enabled: !!nameOrId,
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
  });
}

export function useFavorites() {
  return useQuery({
    queryKey: [api.favorites.list.path],
    queryFn: async () => {
      const res = await fetch(api.favorites.list.path);
      if (!res.ok) throw new Error("Failed to fetch favorites");
      return (await res.json()) as Favorite[];
    },
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: favorites = [] } = useFavorites();

  return useMutation({
    mutationFn: async (pokemon: PokemonBasic) => {
      const existing = favorites.find((f) => f.pokemonId === pokemon.id);

      if (existing) {
        // Remove favorite
        const url = buildUrl(api.favorites.delete.path, { id: existing.id });
        const res = await fetch(url, { method: api.favorites.delete.method });
        if (!res.ok) throw new Error("Failed to remove favorite");
        return { action: "removed", name: pokemon.name };
      } else {
        // Add favorite
        const res = await fetch(api.favorites.create.path, {
          method: api.favorites.create.method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pokemonId: pokemon.id,
            name: pokemon.name,
            sprite: pokemon.image,
          }),
        });
        if (!res.ok) throw new Error("Failed to add favorite");
        return { action: "added", name: pokemon.name };
      }
    },
    onSuccess: ({ action, name }) => {
      queryClient.invalidateQueries({ queryKey: [api.favorites.list.path] });
      toast({
        title: action === "added" ? "Added to Pokedex" : "Released",
        description: `${name} has been ${action === "added" ? "saved to" : "removed from"} your favorites.`,
        variant: action === "added" ? "default" : "destructive",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not update favorites. Please try again.",
        variant: "destructive",
      });
    },
  });
}

// --- Backend API Hooks (Teams) ---

export function useTeams() {
  return useQuery({
    queryKey: [api.teams.list.path],
    queryFn: async () => {
      const res = await fetch(api.teams.list.path);
      if (!res.ok) throw new Error("Failed to fetch teams");
      return (await res.json()) as TeamWithMembers[];
    },
  });
}

export function useTeam(id: number) {
  return useQuery({
    queryKey: [api.teams.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.teams.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch team");
      return (await res.json()) as TeamWithMembers;
    },
    enabled: !!id,
  });
}

export function useCreateTeam() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { team: { name: string, description?: string }, members: Omit<Favorite, "id" | "pokemonId" | "teamId" | "slot"> & { pokemonId: number, slot: number }[] }) => {
      const res = await fetch(api.teams.create.path, {
        method: api.teams.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create team");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.teams.list.path] });
      toast({
        title: "Success",
        description: "Team created successfully!",
      });
    },
  });
}

export function useDeleteTeam() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.teams.delete.path, { id });
      const res = await fetch(url, { method: api.teams.delete.method });
      if (!res.ok) throw new Error("Failed to delete team");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.teams.list.path] });
      toast({
        title: "Success",
        description: "Team deleted successfully!",
      });
    },
  });
}

// Leaderboard hooks
export function useLeaderboard(gameType: string) {
  return useQuery({
    queryKey: ["/api", "leaderboard", gameType],
    enabled: !!gameType,
  });
}

export function useSubmitScore() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ gameType, score }: { gameType: string; score: number }) => {
      const res = await apiRequest("POST", "/api/leaderboard", { gameType, score });
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api", "leaderboard", variables.gameType] });
    },
  });
}

// Daily Challenge hooks
export function useDailyChallenge() {
  return useQuery({
    queryKey: ["/api/daily-challenge"],
  });
}

export function useCompleteDailyChallenge() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, score }: { id: number; score: number }) => {
      const res = await apiRequest("POST", `/api/daily-challenge/${id}/complete`, { score });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/daily-challenge"] });
    },
  });
}

// Favorite Categories hooks
export function useFavoriteCategories() {
  return useQuery({
    queryKey: ["/api/favorite-categories"],
  });
}

export function useCreateFavoriteCategory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ name, color }: { name: string; color?: string }) => {
      const res = await apiRequest("POST", "/api/favorite-categories", { name, color });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorite-categories"] });
    },
  });
}

export function useDeleteFavoriteCategory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/favorite-categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorite-categories"] });
    },
  });
}

// Search History hooks
export function useSearchHistory() {
  return useQuery({
    queryKey: ["/api/search-history"],
  });
}

export function useAddSearchHistory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (query: string) => {
      const res = await apiRequest("POST", "/api/search-history", { query });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/search-history"] });
    },
  });
}

export function useClearSearchHistory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/search-history");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/search-history"] });
    },
  });
}

// Pokemon Notes hooks
export function usePokemonNote(pokemonId: number) {
  return useQuery({
    queryKey: ["/api", "pokemon-notes", pokemonId],
    enabled: !!pokemonId,
  });
}

export function useSavePokemonNote() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ pokemonId, note }: { pokemonId: number; note: string }) => {
      const res = await apiRequest("POST", "/api/pokemon-notes", { pokemonId, note });
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api", "pokemon-notes", variables.pokemonId] });
    },
  });
}

export function useDeletePokemonNote() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (pokemonId: number) => {
      await apiRequest("DELETE", `/api/pokemon-notes/${pokemonId}`);
    },
    onSuccess: (_, pokemonId) => {
      queryClient.invalidateQueries({ queryKey: ["/api", "pokemon-notes", pokemonId] });
    },
  });
}

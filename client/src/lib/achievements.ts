export interface AchievementDefinition {
  key: string;
  name: string;
  description: string;
  icon: string;
  category: "collection" | "games" | "social" | "exploration";
  rarity: "common" | "uncommon" | "rare" | "legendary";
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  // Collection achievements
  { key: "first_favorite", name: "Gotta Start Somewhere", description: "Add your first Pokémon to favorites", icon: "Heart", category: "collection", rarity: "common" },
  { key: "ten_favorites", name: "Collector", description: "Add 10 Pokémon to favorites", icon: "Heart", category: "collection", rarity: "uncommon" },
  { key: "fifty_favorites", name: "Pokémon Enthusiast", description: "Add 50 Pokémon to favorites", icon: "Star", category: "collection", rarity: "rare" },
  { key: "all_types_favorite", name: "Type Diversity", description: "Favorite at least one Pokémon of each type", icon: "Palette", category: "collection", rarity: "legendary" },
  
  // Team achievements
  { key: "first_team", name: "Team Builder", description: "Create your first team", icon: "Users", category: "collection", rarity: "common" },
  { key: "full_team", name: "Ready for Battle", description: "Create a team with 6 Pokémon", icon: "Shield", category: "collection", rarity: "uncommon" },
  { key: "five_teams", name: "Strategy Master", description: "Create 5 different teams", icon: "Trophy", category: "collection", rarity: "rare" },
  
  // Game achievements
  { key: "first_game", name: "Player One", description: "Complete your first minigame", icon: "Gamepad2", category: "games", rarity: "common" },
  { key: "perfect_quiz", name: "Type Expert", description: "Get a perfect score in Type Quiz", icon: "Award", category: "games", rarity: "uncommon" },
  { key: "memory_master", name: "Memory Master", description: "Complete PokéMemory in under 60 seconds", icon: "Brain", category: "games", rarity: "rare" },
  { key: "whos_that_streak", name: "Sharp Eye", description: "Get 10 correct in a row in Who's That Pokémon", icon: "Eye", category: "games", rarity: "rare" },
  { key: "evolution_expert", name: "Evolution Expert", description: "Order 5 evolution chains correctly in a row", icon: "ArrowUp", category: "games", rarity: "uncommon" },
  { key: "stat_champion", name: "Stat Champion", description: "Win 10 Stat Showdown rounds in a row", icon: "BarChart", category: "games", rarity: "rare" },
  { key: "daily_streak_7", name: "Weekly Warrior", description: "Complete daily challenges for 7 days in a row", icon: "Calendar", category: "games", rarity: "rare" },
  { key: "daily_streak_30", name: "Monthly Master", description: "Complete daily challenges for 30 days in a row", icon: "CalendarDays", category: "games", rarity: "legendary" },
  
  // Social achievements
  { key: "first_friend", name: "Friendly Trainer", description: "Add your first friend", icon: "UserPlus", category: "social", rarity: "common" },
  { key: "share_team", name: "Sharing is Caring", description: "Share a team publicly", icon: "Share2", category: "social", rarity: "common" },
  { key: "five_friends", name: "Social Butterfly", description: "Have 5 friends", icon: "Users", category: "social", rarity: "uncommon" },
  
  // Exploration achievements
  { key: "browse_100", name: "Pokédex Explorer", description: "View 100 different Pokémon", icon: "Search", category: "exploration", rarity: "uncommon" },
  { key: "use_comparison", name: "Analyst", description: "Use the Pokémon comparison tool", icon: "Scale", category: "exploration", rarity: "common" },
  { key: "use_type_calc", name: "Type Calculator", description: "Use the type matchup calculator", icon: "Calculator", category: "exploration", rarity: "common" },
  { key: "write_note", name: "Note Taker", description: "Write a personal note on a Pokémon", icon: "PenLine", category: "exploration", rarity: "common" },
  { key: "kanto_complete", name: "Kanto Master", description: "View all 151 Kanto Pokémon", icon: "Map", category: "exploration", rarity: "rare" },
  { key: "johto_complete", name: "Johto Master", description: "View all Johto Pokémon", icon: "Map", category: "exploration", rarity: "rare" },
];

export function getAchievementByKey(key: string): AchievementDefinition | undefined {
  return ACHIEVEMENTS.find(a => a.key === key);
}

export function getRarityColor(rarity: string): string {
  switch (rarity) {
    case "common": return "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-600";
    case "uncommon": return "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-400";
    case "rare": return "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-400";
    case "legendary": return "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-400";
    default: return "bg-slate-100 text-slate-600 border-slate-300";
  }
}

export function getRarityGlow(rarity: string): string {
  switch (rarity) {
    case "rare": return "shadow-blue-300/50 dark:shadow-blue-500/30";
    case "legendary": return "shadow-purple-400/50 dark:shadow-purple-500/30 animate-pulse";
    default: return "";
  }
}

import {
  pgTable,
  text,
  serial,
  integer,
  timestamp,
  date,
  json,
  index,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const sessions = pgTable(
  "session",
  {
    sid: text("sid").primaryKey(),
    sess: json("sess").notNull(),
    expire: timestamp("expire", { precision: 6 }).notNull(),
  },
  (table) => ({
    expireIdx: index("IDX_session_expire").on(table.expire),
  }),
);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  profileImageUrl: text("profile_image_url"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const favorites = pgTable("favorites", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  pokemonId: integer("pokemon_id").notNull(),
  name: text("name").notNull(),
  sprite: text("sprite").notNull(),
});

export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  name: text("name").notNull(),
  description: text("description"),
  shareCode: text("share_code"),
  isPublic: integer("is_public").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const teamMembers = pgTable("team_members", {
  id: serial("id").primaryKey(),
  teamId: integer("team_id").notNull(),
  pokemonId: integer("pokemon_id").notNull(),
  name: text("name").notNull(),
  sprite: text("sprite").notNull(),
  slot: integer("slot").notNull(), // 1-6
});

export const gameRooms = pgTable("game_rooms", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  status: text("status").notNull().default("waiting"), // waiting, active, finished
  targetPokemonId: integer("target_pokemon_id"),
  winnerId: integer("winner_id"),
  currentTurnPlayerId: integer("current_turn_player_id"),
  turnStartedAt: timestamp("turn_started_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const gameMessages = pgTable("game_messages", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull(),
  playerId: integer("player_id").notNull(),
  content: text("content").notNull(),
  type: text("type").notNull().default("question"), // question, answer
  answer: text("answer"), // YES, NO
  createdAt: timestamp("created_at").defaultNow(),
});

export const gamePlayers = pgTable("game_players", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull(),
  name: text("name").notNull(),
  pokemonId: integer("pokemon_id"),
  isHost: integer("is_host").notNull().default(0), // 0 or 1
  score: integer("score").notNull().default(0),
  eliminated: integer("eliminated").notNull().default(0), // 0 = active, 1 = eliminated
});

export const leaderboardEntries = pgTable("leaderboard_entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  gameType: text("game_type").notNull(), // whos-that-pokemon, memory, guess-who, type-quiz, stat-showdown, evolution-game
  score: integer("score").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const dailyChallenges = pgTable("daily_challenges", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  challengeType: text("challenge_type").notNull(),
  challengeDate: date("challenge_date").notNull(),
  completed: integer("completed").notNull().default(0), // 0 or 1
  score: integer("score"),
});

export const favoriteCategories = pgTable("favorite_categories", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  name: text("name").notNull(),
  color: text("color").notNull().default("#ef4444"),
});

export const favoriteCategoryAssignments = pgTable(
  "favorite_category_assignments",
  {
    id: serial("id").primaryKey(),
    favoriteId: integer("favorite_id").references(() => favorites.id),
    categoryId: integer("category_id").references(() => favoriteCategories.id),
  },
);

export const searchHistory = pgTable("search_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  query: text("query").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const pokemonNotes = pgTable("pokemon_notes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  pokemonId: integer("pokemon_id").notNull(),
  note: text("note").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const userAchievements = pgTable("user_achievements", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  achievementKey: text("achievement_key").notNull(),
  unlockedAt: timestamp("unlocked_at").defaultNow(),
});

export const friendships = pgTable("friendships", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  friendId: integer("friend_id").references(() => users.id),
  status: text("status").notNull().default("pending"), // pending, accepted
  createdAt: timestamp("created_at").defaultNow(),
});

export const activityFeed = pgTable("activity_feed", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  activityType: text("activity_type").notNull(), // favorite_added, team_created, achievement_unlocked, game_won
  entityId: integer("entity_id"),
  entityName: text("entity_name"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const tournamentEntries = pgTable("tournament_entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  tournamentDate: date("tournament_date").notNull(),
  gameType: text("game_type").notNull(),
  score: integer("score").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  updatedAt: true,
});
export const insertFavoriteSchema = createInsertSchema(favorites).omit({
  id: true,
});
export const insertTeamSchema = createInsertSchema(teams).omit({
  id: true,
  createdAt: true,
});
export const insertTeamMemberSchema = createInsertSchema(teamMembers).omit({
  id: true,
});
export const insertGameRoomSchema = createInsertSchema(gameRooms).omit({
  id: true,
  createdAt: true,
});
export const insertGamePlayerSchema = createInsertSchema(gamePlayers).omit({
  id: true,
});
export const insertGameMessageSchema = createInsertSchema(gameMessages).omit({
  id: true,
  createdAt: true,
});
export const insertLeaderboardEntrySchema = createInsertSchema(
  leaderboardEntries,
).omit({ id: true, createdAt: true });
export const insertDailyChallengeSchema = createInsertSchema(
  dailyChallenges,
).omit({ id: true });
export const insertFavoriteCategorySchema = createInsertSchema(
  favoriteCategories,
).omit({ id: true });
export const insertFavoriteCategoryAssignmentSchema = createInsertSchema(
  favoriteCategoryAssignments,
).omit({ id: true });
export const insertSearchHistorySchema = createInsertSchema(searchHistory).omit(
  { id: true, createdAt: true },
);
export const insertPokemonNoteSchema = createInsertSchema(pokemonNotes).omit({
  id: true,
  updatedAt: true,
});
export const insertUserAchievementSchema = createInsertSchema(
  userAchievements,
).omit({ id: true, unlockedAt: true });
export const insertFriendshipSchema = createInsertSchema(friendships).omit({
  id: true,
  createdAt: true,
});
export const insertActivityFeedSchema = createInsertSchema(activityFeed).omit({
  id: true,
  createdAt: true,
});
export const insertTournamentEntrySchema = createInsertSchema(
  tournamentEntries,
).omit({ id: true, createdAt: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Favorite = typeof favorites.$inferSelect;
export type InsertFavorite = z.infer<typeof insertFavoriteSchema>;
export type Team = typeof teams.$inferSelect;
export type InsertTeam = z.infer<typeof insertTeamSchema>;
export type TeamMember = typeof teamMembers.$inferSelect;
export type InsertTeamMember = z.infer<typeof insertTeamMemberSchema>;
export type GameRoom = typeof gameRooms.$inferSelect;
export type InsertGameRoom = z.infer<typeof insertGameRoomSchema>;
export type GamePlayer = typeof gamePlayers.$inferSelect;
export type InsertGamePlayer = z.infer<typeof insertGamePlayerSchema>;
export type GameMessage = typeof gameMessages.$inferSelect;
export type InsertGameMessage = z.infer<typeof insertGameMessageSchema>;

export type LeaderboardEntry = typeof leaderboardEntries.$inferSelect;
export type InsertLeaderboardEntry = z.infer<
  typeof insertLeaderboardEntrySchema
>;
export type DailyChallenge = typeof dailyChallenges.$inferSelect;
export type InsertDailyChallenge = z.infer<typeof insertDailyChallengeSchema>;
export type FavoriteCategory = typeof favoriteCategories.$inferSelect;
export type InsertFavoriteCategory = z.infer<
  typeof insertFavoriteCategorySchema
>;
export type FavoriteCategoryAssignment =
  typeof favoriteCategoryAssignments.$inferSelect;
export type InsertFavoriteCategoryAssignment = z.infer<
  typeof insertFavoriteCategoryAssignmentSchema
>;
export type SearchHistoryEntry = typeof searchHistory.$inferSelect;
export type InsertSearchHistory = z.infer<typeof insertSearchHistorySchema>;
export type PokemonNote = typeof pokemonNotes.$inferSelect;
export type InsertPokemonNote = z.infer<typeof insertPokemonNoteSchema>;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;
export type Friendship = typeof friendships.$inferSelect;
export type InsertFriendship = z.infer<typeof insertFriendshipSchema>;
export type ActivityFeedEntry = typeof activityFeed.$inferSelect;
export type InsertActivityFeed = z.infer<typeof insertActivityFeedSchema>;
export type TournamentEntry = typeof tournamentEntries.$inferSelect;
export type InsertTournamentEntry = z.infer<typeof insertTournamentEntrySchema>;

export type TeamWithMembers = Team & { members: TeamMember[] };
export type GameRoomWithPlayers = GameRoom & {
  players: GamePlayer[];
  messages: GameMessage[];
};

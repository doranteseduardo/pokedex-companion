import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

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
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, updatedAt: true });
export const insertFavoriteSchema = createInsertSchema(favorites).omit({ id: true });
export const insertTeamSchema = createInsertSchema(teams).omit({ id: true, createdAt: true });
export const insertTeamMemberSchema = createInsertSchema(teamMembers).omit({ id: true });
export const insertGameRoomSchema = createInsertSchema(gameRooms).omit({ id: true, createdAt: true });
export const insertGamePlayerSchema = createInsertSchema(gamePlayers).omit({ id: true });
export const insertGameMessageSchema = createInsertSchema(gameMessages).omit({ id: true, createdAt: true });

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

export type TeamWithMembers = Team & { members: TeamMember[] };
export type GameRoomWithPlayers = GameRoom & { players: GamePlayer[]; messages: GameMessage[] };

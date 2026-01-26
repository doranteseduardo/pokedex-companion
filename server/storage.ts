import { users, favorites, teams, teamMembers, gameRooms, gamePlayers, gameMessages, leaderboardEntries, dailyChallenges, favoriteCategories, favoriteCategoryAssignments, searchHistory, pokemonNotes, type User, type InsertUser, type Favorite, type InsertFavorite, type Team, type InsertTeam, type TeamMember, type InsertTeamMember, type TeamWithMembers, type GameRoom, type InsertGameRoom, type GamePlayer, type InsertGamePlayer, type GameRoomWithPlayers, type GameMessage, type InsertGameMessage, type LeaderboardEntry, type InsertLeaderboardEntry, type DailyChallenge, type InsertDailyChallenge, type FavoriteCategory, type InsertFavoriteCategory, type FavoriteCategoryAssignment, type InsertFavoriteCategoryAssignment, type SearchHistoryEntry, type InsertSearchHistory, type PokemonNote, type InsertPokemonNote } from "@shared/schema";
import { db } from "./db";
import { eq, and, lt, desc, sql } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User>;

  // Favorites
  getFavorites(userId?: number): Promise<Favorite[]>;
  addFavorite(favorite: InsertFavorite & { userId?: number }): Promise<Favorite>;
  removeFavorite(id: number): Promise<void>;
  getFavoriteByPokemonId(pokemonId: number, userId?: number): Promise<Favorite | undefined>;

  // Teams
  getTeams(userId?: number): Promise<TeamWithMembers[]>;
  getTeam(id: number): Promise<TeamWithMembers | undefined>;
  createTeam(team: InsertTeam & { userId?: number }, members: Omit<InsertTeamMember, "teamId">[]): Promise<TeamWithMembers>;
  deleteTeam(id: number): Promise<void>;

  // Multiplayer
  createRoom(room: InsertGameRoom): Promise<GameRoomWithPlayers>;
  getRoomByCode(code: string): Promise<GameRoomWithPlayers | undefined>;
  getRoomById(id: number): Promise<GameRoomWithPlayers | undefined>;
  updateRoomStatus(id: number, status: string, targetPokemonId?: number, winnerId?: number): Promise<void>;
  addPlayer(player: InsertGamePlayer): Promise<GamePlayer>;
  updatePlayerPokemon(id: number, pokemonId: number): Promise<void>;
  updatePlayerScore(id: number, score: number): Promise<void>;
  eliminatePlayer(id: number): Promise<void>;
  deleteRoom(id: number): Promise<void>;
  cleanupOldRooms(): Promise<void>;

  // Chat
  addMessage(message: InsertGameMessage): Promise<GameMessage>;
  updateMessageAnswer(id: number, answer: string): Promise<void>;
  getMessages(roomId: number): Promise<GameMessage[]>;

  // Leaderboards
  getLeaderboard(gameType: string, limit?: number): Promise<(LeaderboardEntry & { user?: User })[]>;
  addLeaderboardEntry(entry: InsertLeaderboardEntry): Promise<LeaderboardEntry>;
  getUserBestScore(userId: number, gameType: string): Promise<number | null>;

  // Daily Challenges
  getDailyChallenge(userId: number, date: string): Promise<DailyChallenge | undefined>;
  createDailyChallenge(challenge: InsertDailyChallenge): Promise<DailyChallenge>;
  completeDailyChallenge(id: number, score: number): Promise<void>;

  // Favorite Categories
  getFavoriteCategories(userId: number): Promise<FavoriteCategory[]>;
  createFavoriteCategory(category: InsertFavoriteCategory): Promise<FavoriteCategory>;
  deleteFavoriteCategory(id: number): Promise<void>;
  assignFavoriteToCategory(favoriteId: number, categoryId: number): Promise<FavoriteCategoryAssignment>;
  removeFavoriteFromCategory(favoriteId: number, categoryId: number): Promise<void>;
  getFavoritesInCategory(categoryId: number): Promise<Favorite[]>;

  // Search History
  getSearchHistory(userId: number, limit?: number): Promise<SearchHistoryEntry[]>;
  addSearchHistory(entry: InsertSearchHistory): Promise<SearchHistoryEntry>;
  clearSearchHistory(userId: number): Promise<void>;

  // Pokemon Notes
  getPokemonNote(userId: number, pokemonId: number): Promise<PokemonNote | undefined>;
  savePokemonNote(note: InsertPokemonNote): Promise<PokemonNote>;
  deletePokemonNote(userId: number, pokemonId: number): Promise<void>;
  getUserNotes(userId: number): Promise<PokemonNote[]>;

  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, userData: Partial<InsertUser>): Promise<User> {
    const [user] = await db.update(users).set({ ...userData, updatedAt: new Date() }).where(eq(users.id, id)).returning();
    return user;
  }

  async getFavorites(userId?: number): Promise<Favorite[]> {
    if (userId) {
      return await db.select().from(favorites).where(eq(favorites.userId, userId));
    }
    return await db.select().from(favorites);
  }

  async addFavorite(insertFavorite: InsertFavorite & { userId?: number }): Promise<Favorite> {
    const [favorite] = await db.insert(favorites).values(insertFavorite).returning();
    return favorite;
  }

  async removeFavorite(id: number): Promise<void> {
    await db.delete(favorites).where(eq(favorites.id, id));
  }

  async getFavoriteByPokemonId(pokemonId: number, userId?: number): Promise<Favorite | undefined> {
    if (!userId) {
      const [favorite] = await db.select().from(favorites).where(eq(favorites.pokemonId, pokemonId));
      return favorite;
    }
    const [favorite] = await db.select().from(favorites).where(and(eq(favorites.pokemonId, pokemonId), eq(favorites.userId, userId)));
    return favorite;
  }

  async getTeams(userId?: number): Promise<TeamWithMembers[]> {
    const allTeams = userId ? await db.select().from(teams).where(eq(teams.userId, userId)) : await db.select().from(teams);
    const results: TeamWithMembers[] = [];
    for (const team of allTeams) {
      const members = await db.select().from(teamMembers).where(eq(teamMembers.teamId, team.id));
      results.push({ ...team, members });
    }
    return results;
  }

  async getTeam(id: number): Promise<TeamWithMembers | undefined> {
    const [team] = await db.select().from(teams).where(eq(teams.id, id));
    if (!team) return undefined;
    const members = await db.select().from(teamMembers).where(eq(teamMembers.teamId, team.id));
    return { ...team, members };
  }

  async createTeam(insertTeam: InsertTeam & { userId?: number }, members: Omit<InsertTeamMember, "teamId">[]): Promise<TeamWithMembers> {
    const [newTeam] = await db.insert(teams).values(insertTeam).returning();
    const teamId = newTeam.id;
    const insertedMembers: TeamMember[] = [];
    for (const member of members) {
      const [newMember] = await db.insert(teamMembers).values({ ...member, teamId }).returning();
      insertedMembers.push(newMember);
    }
    return { ...newTeam, members: insertedMembers };
  }

  async deleteTeam(id: number): Promise<void> {
    await db.delete(teamMembers).where(eq(teamMembers.teamId, id));
    await db.delete(teams).where(eq(teams.id, id));
  }

  async createRoom(insertRoom: InsertGameRoom): Promise<GameRoomWithPlayers> {
    const [room] = await db.insert(gameRooms).values(insertRoom).returning();
    return { ...room, players: [], messages: [] };
  }

  async getRoomByCode(code: string): Promise<GameRoomWithPlayers | undefined> {
    const [room] = await db.select().from(gameRooms).where(eq(gameRooms.code, code));
    if (!room) return undefined;
    const players = await db.select().from(gamePlayers).where(eq(gamePlayers.roomId, room.id));
    const messages = await db.select().from(gameMessages).where(eq(gameMessages.roomId, room.id));
    return { ...room, players, messages };
  }

  async getRoomById(id: number): Promise<GameRoomWithPlayers | undefined> {
    const [room] = await db.select().from(gameRooms).where(eq(gameRooms.id, id));
    if (!room) return undefined;
    const players = await db.select().from(gamePlayers).where(eq(gamePlayers.roomId, room.id));
    const messages = await db.select().from(gameMessages).where(eq(gameMessages.roomId, room.id));
    return { ...room, players, messages };
  }

  async updateRoomStatus(id: number, status: string, targetPokemonId?: number, winnerId?: number): Promise<void> {
    await db.update(gameRooms).set({ status, targetPokemonId, winnerId }).where(eq(gameRooms.id, id));
  }

  async addPlayer(insertPlayer: InsertGamePlayer): Promise<GamePlayer> {
    const [player] = await db.insert(gamePlayers).values(insertPlayer).returning();
    return player;
  }

  async updatePlayerPokemon(id: number, pokemonId: number): Promise<void> {
    await db.update(gamePlayers).set({ pokemonId }).where(eq(gamePlayers.id, id));
  }

  async updatePlayerScore(id: number, score: number): Promise<void> {
    await db.update(gamePlayers).set({ score }).where(eq(gamePlayers.id, id));
  }

  async eliminatePlayer(id: number): Promise<void> {
    await db.update(gamePlayers).set({ eliminated: 1 }).where(eq(gamePlayers.id, id));
  }

  async deleteRoom(id: number): Promise<void> {
    await db.delete(gameMessages).where(eq(gameMessages.roomId, id));
    await db.delete(gamePlayers).where(eq(gamePlayers.roomId, id));
    await db.delete(gameRooms).where(eq(gameRooms.id, id));
  }

  async cleanupOldRooms(): Promise<void> {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const oldRooms = await db.select().from(gameRooms).where(lt(gameRooms.createdAt, oneHourAgo));
    for (const room of oldRooms) {
      await this.deleteRoom(room.id);
    }
  }

  async addMessage(insertMessage: InsertGameMessage): Promise<GameMessage> {
    const [message] = await db.insert(gameMessages).values(insertMessage).returning();
    return message;
  }

  async updateMessageAnswer(id: number, answer: string): Promise<void> {
    await db.update(gameMessages).set({ answer }).where(eq(gameMessages.id, id));
  }

  async getMessages(roomId: number): Promise<GameMessage[]> {
    return await db.select().from(gameMessages).where(eq(gameMessages.roomId, roomId));
  }

  // Leaderboard methods
  async getLeaderboard(gameType: string, limit: number = 10): Promise<(LeaderboardEntry & { user?: User })[]> {
    const entries = await db.select().from(leaderboardEntries)
      .where(eq(leaderboardEntries.gameType, gameType))
      .orderBy(desc(leaderboardEntries.score))
      .limit(limit);
    
    const results: (LeaderboardEntry & { user?: User })[] = [];
    for (const entry of entries) {
      const user = entry.userId ? await this.getUser(entry.userId) : undefined;
      results.push({ ...entry, user });
    }
    return results;
  }

  async addLeaderboardEntry(entry: InsertLeaderboardEntry): Promise<LeaderboardEntry> {
    const [newEntry] = await db.insert(leaderboardEntries).values(entry).returning();
    return newEntry;
  }

  async getUserBestScore(userId: number, gameType: string): Promise<number | null> {
    const [result] = await db.select({ score: leaderboardEntries.score })
      .from(leaderboardEntries)
      .where(and(eq(leaderboardEntries.userId, userId), eq(leaderboardEntries.gameType, gameType)))
      .orderBy(desc(leaderboardEntries.score))
      .limit(1);
    return result?.score ?? null;
  }

  // Daily Challenge methods
  async getDailyChallenge(userId: number, date: string): Promise<DailyChallenge | undefined> {
    const [challenge] = await db.select().from(dailyChallenges)
      .where(and(eq(dailyChallenges.userId, userId), eq(dailyChallenges.challengeDate, date)));
    return challenge;
  }

  async createDailyChallenge(challenge: InsertDailyChallenge): Promise<DailyChallenge> {
    const [newChallenge] = await db.insert(dailyChallenges).values(challenge).returning();
    return newChallenge;
  }

  async completeDailyChallenge(id: number, score: number): Promise<void> {
    await db.update(dailyChallenges).set({ completed: 1, score }).where(eq(dailyChallenges.id, id));
  }

  // Favorite Category methods
  async getFavoriteCategories(userId: number): Promise<FavoriteCategory[]> {
    return await db.select().from(favoriteCategories).where(eq(favoriteCategories.userId, userId));
  }

  async createFavoriteCategory(category: InsertFavoriteCategory): Promise<FavoriteCategory> {
    const [newCategory] = await db.insert(favoriteCategories).values(category).returning();
    return newCategory;
  }

  async deleteFavoriteCategory(id: number): Promise<void> {
    await db.delete(favoriteCategoryAssignments).where(eq(favoriteCategoryAssignments.categoryId, id));
    await db.delete(favoriteCategories).where(eq(favoriteCategories.id, id));
  }

  async assignFavoriteToCategory(favoriteId: number, categoryId: number): Promise<FavoriteCategoryAssignment> {
    const [assignment] = await db.insert(favoriteCategoryAssignments).values({ favoriteId, categoryId }).returning();
    return assignment;
  }

  async removeFavoriteFromCategory(favoriteId: number, categoryId: number): Promise<void> {
    await db.delete(favoriteCategoryAssignments).where(
      and(eq(favoriteCategoryAssignments.favoriteId, favoriteId), eq(favoriteCategoryAssignments.categoryId, categoryId))
    );
  }

  async getFavoritesInCategory(categoryId: number): Promise<Favorite[]> {
    const assignments = await db.select().from(favoriteCategoryAssignments).where(eq(favoriteCategoryAssignments.categoryId, categoryId));
    const favoritesList: Favorite[] = [];
    for (const assignment of assignments) {
      if (assignment.favoriteId) {
        const [fav] = await db.select().from(favorites).where(eq(favorites.id, assignment.favoriteId));
        if (fav) favoritesList.push(fav);
      }
    }
    return favoritesList;
  }

  // Search History methods
  async getSearchHistory(userId: number, limit: number = 10): Promise<SearchHistoryEntry[]> {
    return await db.select().from(searchHistory)
      .where(eq(searchHistory.userId, userId))
      .orderBy(desc(searchHistory.createdAt))
      .limit(limit);
  }

  async addSearchHistory(entry: InsertSearchHistory): Promise<SearchHistoryEntry> {
    const [newEntry] = await db.insert(searchHistory).values(entry).returning();
    return newEntry;
  }

  async clearSearchHistory(userId: number): Promise<void> {
    await db.delete(searchHistory).where(eq(searchHistory.userId, userId));
  }

  // Pokemon Notes methods
  async getPokemonNote(userId: number, pokemonId: number): Promise<PokemonNote | undefined> {
    const [note] = await db.select().from(pokemonNotes)
      .where(and(eq(pokemonNotes.userId, userId), eq(pokemonNotes.pokemonId, pokemonId)));
    return note;
  }

  async savePokemonNote(note: InsertPokemonNote): Promise<PokemonNote> {
    const existing = note.userId ? await this.getPokemonNote(note.userId, note.pokemonId) : undefined;
    if (existing) {
      const [updated] = await db.update(pokemonNotes)
        .set({ note: note.note, updatedAt: new Date() })
        .where(eq(pokemonNotes.id, existing.id))
        .returning();
      return updated;
    }
    const [newNote] = await db.insert(pokemonNotes).values(note).returning();
    return newNote;
  }

  async deletePokemonNote(userId: number, pokemonId: number): Promise<void> {
    await db.delete(pokemonNotes).where(
      and(eq(pokemonNotes.userId, userId), eq(pokemonNotes.pokemonId, pokemonId))
    );
  }

  async getUserNotes(userId: number): Promise<PokemonNote[]> {
    return await db.select().from(pokemonNotes).where(eq(pokemonNotes.userId, userId));
  }
}

export const storage = new DatabaseStorage();

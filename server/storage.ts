import {
  users,
  favorites,
  teams,
  teamMembers,
  gameRooms,
  gamePlayers,
  gameMessages,
  leaderboardEntries,
  dailyChallenges,
  favoriteCategories,
  favoriteCategoryAssignments,
  searchHistory,
  pokemonNotes,
  userAchievements,
  friendships,
  activityFeed,
  tournamentEntries,
  type User,
  type InsertUser,
  type Favorite,
  type InsertFavorite,
  type Team,
  type InsertTeam,
  type TeamMember,
  type InsertTeamMember,
  type TeamWithMembers,
  type GameRoom,
  type InsertGameRoom,
  type GamePlayer,
  type InsertGamePlayer,
  type GameRoomWithPlayers,
  type GameMessage,
  type InsertGameMessage,
  type LeaderboardEntry,
  type InsertLeaderboardEntry,
  type DailyChallenge,
  type InsertDailyChallenge,
  type FavoriteCategory,
  type InsertFavoriteCategory,
  type FavoriteCategoryAssignment,
  type InsertFavoriteCategoryAssignment,
  type SearchHistoryEntry,
  type InsertSearchHistory,
  type PokemonNote,
  type InsertPokemonNote,
  type UserAchievement,
  type InsertUserAchievement,
  type Friendship,
  type InsertFriendship,
  type ActivityFeedEntry,
  type InsertActivityFeed,
  type TournamentEntry,
  type InsertTournamentEntry,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, lt, desc, sql, ilike, ne } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  searchUsers(
    query: string,
    excludeUserId: number,
  ): Promise<Pick<User, "id" | "username" | "profileImageUrl">[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User>;

  // Favorites
  getFavorites(userId?: number): Promise<Favorite[]>;
  addFavorite(
    favorite: InsertFavorite & { userId?: number },
  ): Promise<Favorite>;
  removeFavorite(id: number): Promise<void>;
  getFavoriteByPokemonId(
    pokemonId: number,
    userId?: number,
  ): Promise<Favorite | undefined>;

  // Teams
  getTeams(userId?: number): Promise<TeamWithMembers[]>;
  getTeam(id: number): Promise<TeamWithMembers | undefined>;
  createTeam(
    team: InsertTeam & { userId?: number },
    members: Omit<InsertTeamMember, "teamId">[],
  ): Promise<TeamWithMembers>;
  deleteTeam(id: number): Promise<void>;

  // Multiplayer
  createRoom(room: InsertGameRoom): Promise<GameRoomWithPlayers>;
  getRoomByCode(code: string): Promise<GameRoomWithPlayers | undefined>;
  getRoomById(id: number): Promise<GameRoomWithPlayers | undefined>;
  updateRoomStatus(
    id: number,
    status: string,
    targetPokemonId?: number,
    winnerId?: number,
    currentTurnPlayerId?: number,
  ): Promise<void>;
  setRoomCurrentTurn(id: number, playerId: number): Promise<void>;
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
  getMessageById(id: number): Promise<GameMessage | undefined>;

  // Leaderboards
  getLeaderboard(
    gameType: string,
    limit?: number,
  ): Promise<(LeaderboardEntry & { user?: User })[]>;
  addLeaderboardEntry(entry: InsertLeaderboardEntry): Promise<LeaderboardEntry>;
  getUserBestScore(userId: number, gameType: string): Promise<number | null>;

  // Daily Challenges
  getDailyChallenge(
    userId: number,
    date: string,
  ): Promise<DailyChallenge | undefined>;
  createDailyChallenge(
    challenge: InsertDailyChallenge,
  ): Promise<DailyChallenge>;
  completeDailyChallenge(id: number, score: number): Promise<void>;

  // Favorite Categories
  getFavoriteCategories(userId: number): Promise<FavoriteCategory[]>;
  createFavoriteCategory(
    category: InsertFavoriteCategory,
  ): Promise<FavoriteCategory>;
  deleteFavoriteCategory(id: number): Promise<void>;
  assignFavoriteToCategory(
    favoriteId: number,
    categoryId: number,
  ): Promise<FavoriteCategoryAssignment>;
  removeFavoriteFromCategory(
    favoriteId: number,
    categoryId: number,
  ): Promise<void>;
  getFavoritesInCategory(categoryId: number): Promise<Favorite[]>;

  // Search History
  getSearchHistory(
    userId: number,
    limit?: number,
  ): Promise<SearchHistoryEntry[]>;
  addSearchHistory(entry: InsertSearchHistory): Promise<SearchHistoryEntry>;
  clearSearchHistory(userId: number): Promise<void>;

  // Pokemon Notes
  getPokemonNote(
    userId: number,
    pokemonId: number,
  ): Promise<PokemonNote | undefined>;
  savePokemonNote(note: InsertPokemonNote): Promise<PokemonNote>;
  deletePokemonNote(userId: number, pokemonId: number): Promise<void>;
  getUserNotes(userId: number): Promise<PokemonNote[]>;

  // Achievements
  getUserAchievements(userId: number): Promise<UserAchievement[]>;
  hasAchievement(userId: number, achievementKey: string): Promise<boolean>;
  unlockAchievement(
    achievement: InsertUserAchievement,
  ): Promise<UserAchievement>;

  // Friendships
  getFriendships(userId: number): Promise<(Friendship & { friend?: User })[]>;
  getPendingFriendRequests(
    userId: number,
  ): Promise<(Friendship & { user?: User })[]>;
  createFriendship(friendship: InsertFriendship): Promise<Friendship>;
  acceptFriendship(id: number): Promise<void>;
  deleteFriendship(id: number): Promise<void>;

  // Activity Feed
  getActivityFeed(
    limit?: number,
  ): Promise<(ActivityFeedEntry & { user?: User })[]>;
  getUserActivityFeed(
    userId: number,
    limit?: number,
  ): Promise<ActivityFeedEntry[]>;
  addActivity(activity: InsertActivityFeed): Promise<ActivityFeedEntry>;

  // Tournaments
  getTournamentEntries(
    date: string,
    gameType: string,
  ): Promise<(TournamentEntry & { user?: User })[]>;
  addTournamentEntry(entry: InsertTournamentEntry): Promise<TournamentEntry>;
  getUserTournamentEntry(
    userId: number,
    date: string,
    gameType: string,
  ): Promise<TournamentEntry | undefined>;

  // Teams with sharing
  getTeamByShareCode(shareCode: string): Promise<TeamWithMembers | undefined>;
  updateTeamShareCode(
    teamId: number,
    shareCode: string,
    isPublic: number,
  ): Promise<void>;
  getPublicTeams(limit?: number): Promise<TeamWithMembers[]>;

  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: false,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    // Case-insensitive lookup to prevent duplicate usernames like "Ernesto" vs "ernesto"
    const [user] = await db
      .select()
      .from(users)
      .where(ilike(users.username, username));
    return user;
  }

  async searchUsers(
    query: string,
    excludeUserId: number,
  ): Promise<Pick<User, "id" | "username" | "profileImageUrl">[]> {
    const results = await db
      .selectDistinct({
        id: users.id,
        username: users.username,
        profileImageUrl: users.profileImageUrl,
      })
      .from(users)
      .where(
        and(ilike(users.username, `%${query}%`), ne(users.id, excludeUserId)),
      )
      .limit(10);
    return results;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, userData: Partial<InsertUser>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...userData, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getFavorites(userId?: number): Promise<Favorite[]> {
    if (userId) {
      return await db
        .select()
        .from(favorites)
        .where(eq(favorites.userId, userId));
    }
    return await db.select().from(favorites);
  }

  async addFavorite(
    insertFavorite: InsertFavorite & { userId?: number },
  ): Promise<Favorite> {
    const [favorite] = await db
      .insert(favorites)
      .values(insertFavorite)
      .returning();
    return favorite;
  }

  async removeFavorite(id: number): Promise<void> {
    await db.delete(favorites).where(eq(favorites.id, id));
  }

  async getFavoriteByPokemonId(
    pokemonId: number,
    userId?: number,
  ): Promise<Favorite | undefined> {
    if (!userId) {
      const [favorite] = await db
        .select()
        .from(favorites)
        .where(eq(favorites.pokemonId, pokemonId));
      return favorite;
    }
    const [favorite] = await db
      .select()
      .from(favorites)
      .where(
        and(eq(favorites.pokemonId, pokemonId), eq(favorites.userId, userId)),
      );
    return favorite;
  }

  async getTeams(userId?: number): Promise<TeamWithMembers[]> {
    const allTeams = userId
      ? await db.select().from(teams).where(eq(teams.userId, userId))
      : await db.select().from(teams);
    const results: TeamWithMembers[] = [];
    for (const team of allTeams) {
      const members = await db
        .select()
        .from(teamMembers)
        .where(eq(teamMembers.teamId, team.id));
      results.push({ ...team, members });
    }
    return results;
  }

  async getTeam(id: number): Promise<TeamWithMembers | undefined> {
    const [team] = await db.select().from(teams).where(eq(teams.id, id));
    if (!team) return undefined;
    const members = await db
      .select()
      .from(teamMembers)
      .where(eq(teamMembers.teamId, team.id));
    return { ...team, members };
  }

  async createTeam(
    insertTeam: InsertTeam & { userId?: number },
    members: Omit<InsertTeamMember, "teamId">[],
  ): Promise<TeamWithMembers> {
    const [newTeam] = await db.insert(teams).values(insertTeam).returning();
    const teamId = newTeam.id;
    const insertedMembers: TeamMember[] = [];
    for (const member of members) {
      const [newMember] = await db
        .insert(teamMembers)
        .values({ ...member, teamId })
        .returning();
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
    const [room] = await db
      .select()
      .from(gameRooms)
      .where(eq(gameRooms.code, code));
    if (!room) return undefined;
    const players = await db
      .select()
      .from(gamePlayers)
      .where(eq(gamePlayers.roomId, room.id));
    const messages = await db
      .select()
      .from(gameMessages)
      .where(eq(gameMessages.roomId, room.id));
    return { ...room, players, messages };
  }

  async getRoomById(id: number): Promise<GameRoomWithPlayers | undefined> {
    const [room] = await db
      .select()
      .from(gameRooms)
      .where(eq(gameRooms.id, id));
    if (!room) return undefined;
    const players = await db
      .select()
      .from(gamePlayers)
      .where(eq(gamePlayers.roomId, room.id))
      .orderBy(gamePlayers.id);
    // Order messages by timestamp descending (newest first)
    const messages = await db
      .select()
      .from(gameMessages)
      .where(eq(gameMessages.roomId, room.id))
      .orderBy(desc(gameMessages.createdAt));
    return { ...room, players, messages };
  }

  async updateRoomStatus(
    id: number,
    status: string,
    targetPokemonId?: number,
    winnerId?: number,
    currentTurnPlayerId?: number,
  ): Promise<void> {
    await db
      .update(gameRooms)
      .set({ status, targetPokemonId, winnerId, currentTurnPlayerId })
      .where(eq(gameRooms.id, id));
  }

  async setRoomCurrentTurn(id: number, playerId: number): Promise<void> {
    await db
      .update(gameRooms)
      .set({
        currentTurnPlayerId: playerId,
        turnStartedAt: new Date(),
      })
      .where(eq(gameRooms.id, id));
  }

  async addPlayer(insertPlayer: InsertGamePlayer): Promise<GamePlayer> {
    const [player] = await db
      .insert(gamePlayers)
      .values(insertPlayer)
      .returning();
    return player;
  }

  async updatePlayerPokemon(id: number, pokemonId: number): Promise<void> {
    await db
      .update(gamePlayers)
      .set({ pokemonId })
      .where(eq(gamePlayers.id, id));
  }

  async updatePlayerScore(id: number, score: number): Promise<void> {
    await db.update(gamePlayers).set({ score }).where(eq(gamePlayers.id, id));
  }

  async eliminatePlayer(id: number): Promise<void> {
    await db
      .update(gamePlayers)
      .set({ eliminated: 1 })
      .where(eq(gamePlayers.id, id));
  }

  async deleteRoom(id: number): Promise<void> {
    await db.delete(gameMessages).where(eq(gameMessages.roomId, id));
    await db.delete(gamePlayers).where(eq(gamePlayers.roomId, id));
    await db.delete(gameRooms).where(eq(gameRooms.id, id));
  }

  async cleanupOldRooms(): Promise<void> {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const oldRooms = await db
      .select()
      .from(gameRooms)
      .where(lt(gameRooms.createdAt, oneHourAgo));
    for (const room of oldRooms) {
      await this.deleteRoom(room.id);
    }
  }

  async addMessage(insertMessage: InsertGameMessage): Promise<GameMessage> {
    const [message] = await db
      .insert(gameMessages)
      .values(insertMessage)
      .returning();
    return message;
  }

  async updateMessageAnswer(id: number, answer: string): Promise<void> {
    await db
      .update(gameMessages)
      .set({ answer })
      .where(eq(gameMessages.id, id));
  }

  async getMessages(roomId: number): Promise<GameMessage[]> {
    // Order by timestamp descending (newest first)
    return await db
      .select()
      .from(gameMessages)
      .where(eq(gameMessages.roomId, roomId))
      .orderBy(desc(gameMessages.createdAt));
  }

  async getMessageById(id: number): Promise<GameMessage | undefined> {
    const [message] = await db
      .select()
      .from(gameMessages)
      .where(eq(gameMessages.id, id));
    return message;
  }

  // Leaderboard methods
  async getLeaderboard(
    gameType: string,
    limit: number = 10,
  ): Promise<(LeaderboardEntry & { user?: User })[]> {
    const entries = await db
      .select()
      .from(leaderboardEntries)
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

  async addLeaderboardEntry(
    entry: InsertLeaderboardEntry,
  ): Promise<LeaderboardEntry> {
    const [newEntry] = await db
      .insert(leaderboardEntries)
      .values(entry)
      .returning();
    return newEntry;
  }

  async getUserBestScore(
    userId: number,
    gameType: string,
  ): Promise<number | null> {
    const [result] = await db
      .select({ score: leaderboardEntries.score })
      .from(leaderboardEntries)
      .where(
        and(
          eq(leaderboardEntries.userId, userId),
          eq(leaderboardEntries.gameType, gameType),
        ),
      )
      .orderBy(desc(leaderboardEntries.score))
      .limit(1);
    return result?.score ?? null;
  }

  // Daily Challenge methods
  async getDailyChallenge(
    userId: number,
    date: string,
  ): Promise<DailyChallenge | undefined> {
    const [challenge] = await db
      .select()
      .from(dailyChallenges)
      .where(
        and(
          eq(dailyChallenges.userId, userId),
          eq(dailyChallenges.challengeDate, date),
        ),
      );
    return challenge;
  }

  async createDailyChallenge(
    challenge: InsertDailyChallenge,
  ): Promise<DailyChallenge> {
    const [newChallenge] = await db
      .insert(dailyChallenges)
      .values(challenge)
      .returning();
    return newChallenge;
  }

  async completeDailyChallenge(id: number, score: number): Promise<void> {
    await db
      .update(dailyChallenges)
      .set({ completed: 1, score })
      .where(eq(dailyChallenges.id, id));
  }

  // Favorite Category methods
  async getFavoriteCategories(userId: number): Promise<FavoriteCategory[]> {
    return await db
      .select()
      .from(favoriteCategories)
      .where(eq(favoriteCategories.userId, userId));
  }

  async createFavoriteCategory(
    category: InsertFavoriteCategory,
  ): Promise<FavoriteCategory> {
    const [newCategory] = await db
      .insert(favoriteCategories)
      .values(category)
      .returning();
    return newCategory;
  }

  async deleteFavoriteCategory(id: number): Promise<void> {
    await db
      .delete(favoriteCategoryAssignments)
      .where(eq(favoriteCategoryAssignments.categoryId, id));
    await db.delete(favoriteCategories).where(eq(favoriteCategories.id, id));
  }

  async assignFavoriteToCategory(
    favoriteId: number,
    categoryId: number,
  ): Promise<FavoriteCategoryAssignment> {
    const [assignment] = await db
      .insert(favoriteCategoryAssignments)
      .values({ favoriteId, categoryId })
      .returning();
    return assignment;
  }

  async removeFavoriteFromCategory(
    favoriteId: number,
    categoryId: number,
  ): Promise<void> {
    await db
      .delete(favoriteCategoryAssignments)
      .where(
        and(
          eq(favoriteCategoryAssignments.favoriteId, favoriteId),
          eq(favoriteCategoryAssignments.categoryId, categoryId),
        ),
      );
  }

  async getFavoritesInCategory(categoryId: number): Promise<Favorite[]> {
    const assignments = await db
      .select()
      .from(favoriteCategoryAssignments)
      .where(eq(favoriteCategoryAssignments.categoryId, categoryId));
    const favoritesList: Favorite[] = [];
    for (const assignment of assignments) {
      if (assignment.favoriteId) {
        const [fav] = await db
          .select()
          .from(favorites)
          .where(eq(favorites.id, assignment.favoriteId));
        if (fav) favoritesList.push(fav);
      }
    }
    return favoritesList;
  }

  // Search History methods
  async getSearchHistory(
    userId: number,
    limit: number = 10,
  ): Promise<SearchHistoryEntry[]> {
    return await db
      .select()
      .from(searchHistory)
      .where(eq(searchHistory.userId, userId))
      .orderBy(desc(searchHistory.createdAt))
      .limit(limit);
  }

  async addSearchHistory(
    entry: InsertSearchHistory,
  ): Promise<SearchHistoryEntry> {
    const [newEntry] = await db.insert(searchHistory).values(entry).returning();
    return newEntry;
  }

  async clearSearchHistory(userId: number): Promise<void> {
    await db.delete(searchHistory).where(eq(searchHistory.userId, userId));
  }

  // Pokemon Notes methods
  async getPokemonNote(
    userId: number,
    pokemonId: number,
  ): Promise<PokemonNote | undefined> {
    const [note] = await db
      .select()
      .from(pokemonNotes)
      .where(
        and(
          eq(pokemonNotes.userId, userId),
          eq(pokemonNotes.pokemonId, pokemonId),
        ),
      );
    return note;
  }

  async savePokemonNote(note: InsertPokemonNote): Promise<PokemonNote> {
    const existing = note.userId
      ? await this.getPokemonNote(note.userId, note.pokemonId)
      : undefined;
    if (existing) {
      const [updated] = await db
        .update(pokemonNotes)
        .set({ note: note.note, updatedAt: new Date() })
        .where(eq(pokemonNotes.id, existing.id))
        .returning();
      return updated;
    }
    const [newNote] = await db.insert(pokemonNotes).values(note).returning();
    return newNote;
  }

  async deletePokemonNote(userId: number, pokemonId: number): Promise<void> {
    await db
      .delete(pokemonNotes)
      .where(
        and(
          eq(pokemonNotes.userId, userId),
          eq(pokemonNotes.pokemonId, pokemonId),
        ),
      );
  }

  async getUserNotes(userId: number): Promise<PokemonNote[]> {
    return await db
      .select()
      .from(pokemonNotes)
      .where(eq(pokemonNotes.userId, userId));
  }

  // Achievement methods
  async getUserAchievements(userId: number): Promise<UserAchievement[]> {
    return await db
      .select()
      .from(userAchievements)
      .where(eq(userAchievements.userId, userId))
      .orderBy(desc(userAchievements.unlockedAt));
  }

  async hasAchievement(
    userId: number,
    achievementKey: string,
  ): Promise<boolean> {
    const [existing] = await db
      .select()
      .from(userAchievements)
      .where(
        and(
          eq(userAchievements.userId, userId),
          eq(userAchievements.achievementKey, achievementKey),
        ),
      );
    return !!existing;
  }

  async unlockAchievement(
    achievement: InsertUserAchievement,
  ): Promise<UserAchievement> {
    const [newAchievement] = await db
      .insert(userAchievements)
      .values(achievement)
      .returning();
    return newAchievement;
  }

  // Friendship methods
  async getFriendships(
    userId: number,
  ): Promise<(Friendship & { friend?: User })[]> {
    const friendshipList = await db
      .select()
      .from(friendships)
      .where(
        and(eq(friendships.userId, userId), eq(friendships.status, "accepted")),
      );
    const results: (Friendship & { friend?: User })[] = [];
    for (const f of friendshipList) {
      const friend = f.friendId ? await this.getUser(f.friendId) : undefined;
      results.push({ ...f, friend });
    }
    return results;
  }

  async getPendingFriendRequests(
    userId: number,
  ): Promise<(Friendship & { user?: User })[]> {
    const requests = await db
      .select()
      .from(friendships)
      .where(
        and(
          eq(friendships.friendId, userId),
          eq(friendships.status, "pending"),
        ),
      );
    const results: (Friendship & { user?: User })[] = [];
    for (const r of requests) {
      const user = r.userId ? await this.getUser(r.userId) : undefined;
      results.push({ ...r, user });
    }
    return results;
  }

  async createFriendship(friendship: InsertFriendship): Promise<Friendship> {
    const [newFriendship] = await db
      .insert(friendships)
      .values(friendship)
      .returning();
    return newFriendship;
  }

  async acceptFriendship(id: number): Promise<void> {
    await db
      .update(friendships)
      .set({ status: "accepted" })
      .where(eq(friendships.id, id));
  }

  async deleteFriendship(id: number): Promise<void> {
    await db.delete(friendships).where(eq(friendships.id, id));
  }

  // Activity Feed methods
  async getActivityFeed(
    limit: number = 20,
  ): Promise<(ActivityFeedEntry & { user?: User })[]> {
    const activities = await db
      .select()
      .from(activityFeed)
      .orderBy(desc(activityFeed.createdAt))
      .limit(limit);
    const results: (ActivityFeedEntry & { user?: User })[] = [];
    for (const a of activities) {
      const user = a.userId ? await this.getUser(a.userId) : undefined;
      results.push({ ...a, user });
    }
    return results;
  }

  async getUserActivityFeed(
    userId: number,
    limit: number = 20,
  ): Promise<ActivityFeedEntry[]> {
    return await db
      .select()
      .from(activityFeed)
      .where(eq(activityFeed.userId, userId))
      .orderBy(desc(activityFeed.createdAt))
      .limit(limit);
  }

  async addActivity(activity: InsertActivityFeed): Promise<ActivityFeedEntry> {
    const [newActivity] = await db
      .insert(activityFeed)
      .values(activity)
      .returning();
    return newActivity;
  }

  // Tournament methods
  async getTournamentEntries(
    date: string,
    gameType: string,
  ): Promise<(TournamentEntry & { user?: User })[]> {
    const entries = await db
      .select()
      .from(tournamentEntries)
      .where(
        and(
          eq(tournamentEntries.tournamentDate, date),
          eq(tournamentEntries.gameType, gameType),
        ),
      )
      .orderBy(desc(tournamentEntries.score));
    const results: (TournamentEntry & { user?: User })[] = [];
    for (const e of entries) {
      const user = e.userId ? await this.getUser(e.userId) : undefined;
      results.push({ ...e, user });
    }
    return results;
  }

  async addTournamentEntry(
    entry: InsertTournamentEntry,
  ): Promise<TournamentEntry> {
    const [newEntry] = await db
      .insert(tournamentEntries)
      .values(entry)
      .returning();
    return newEntry;
  }

  async getUserTournamentEntry(
    userId: number,
    date: string,
    gameType: string,
  ): Promise<TournamentEntry | undefined> {
    const [entry] = await db
      .select()
      .from(tournamentEntries)
      .where(
        and(
          eq(tournamentEntries.userId, userId),
          eq(tournamentEntries.tournamentDate, date),
          eq(tournamentEntries.gameType, gameType),
        ),
      );
    return entry;
  }

  // Team sharing methods
  async getTeamByShareCode(
    shareCode: string,
  ): Promise<TeamWithMembers | undefined> {
    const [team] = await db
      .select()
      .from(teams)
      .where(eq(teams.shareCode, shareCode));
    if (!team) return undefined;
    const members = await db
      .select()
      .from(teamMembers)
      .where(eq(teamMembers.teamId, team.id));
    return { ...team, members };
  }

  async updateTeamShareCode(
    teamId: number,
    shareCode: string,
    isPublic: number,
  ): Promise<void> {
    await db
      .update(teams)
      .set({ shareCode, isPublic })
      .where(eq(teams.id, teamId));
  }

  async getPublicTeams(limit: number = 20): Promise<TeamWithMembers[]> {
    const publicTeams = await db
      .select()
      .from(teams)
      .where(eq(teams.isPublic, 1))
      .orderBy(desc(teams.createdAt))
      .limit(limit);
    const results: TeamWithMembers[] = [];
    for (const team of publicTeams) {
      const members = await db
        .select()
        .from(teamMembers)
        .where(eq(teamMembers.teamId, team.id));
      results.push({ ...team, members });
    }
    return results;
  }
}

export const storage = new DatabaseStorage();

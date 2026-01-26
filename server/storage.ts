import { users, favorites, teams, teamMembers, gameRooms, gamePlayers, gameMessages, type User, type InsertUser, type Favorite, type InsertFavorite, type Team, type InsertTeam, type TeamMember, type InsertTeamMember, type TeamWithMembers, type GameRoom, type InsertGameRoom, type GamePlayer, type InsertGamePlayer, type GameRoomWithPlayers, type GameMessage, type InsertGameMessage } from "@shared/schema";
import { db } from "./db";
import { eq, and, lt } from "drizzle-orm";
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
  deleteRoom(id: number): Promise<void>;
  cleanupOldRooms(): Promise<void>;

  // Chat
  addMessage(message: InsertGameMessage): Promise<GameMessage>;
  updateMessageAnswer(id: number, answer: string): Promise<void>;
  getMessages(roomId: number): Promise<GameMessage[]>;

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
}

export const storage = new DatabaseStorage();

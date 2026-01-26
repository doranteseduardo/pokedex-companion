import { db } from "./db";
import { favorites, teams, teamMembers, gameRooms, gamePlayers, type Favorite, type InsertFavorite, type Team, type InsertTeam, type TeamMember, type InsertTeamMember, type TeamWithMembers, type GameRoom, type InsertGameRoom, type GamePlayer, type InsertGamePlayer, type GameRoomWithPlayers } from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getFavorites(): Promise<Favorite[]>;
  addFavorite(favorite: InsertFavorite): Promise<Favorite>;
  removeFavorite(id: number): Promise<void>;
  getFavoriteByPokemonId(pokemonId: number): Promise<Favorite | undefined>;

  getTeams(): Promise<TeamWithMembers[]>;
  getTeam(id: number): Promise<TeamWithMembers | undefined>;
  createTeam(team: InsertTeam, members: Omit<InsertTeamMember, "teamId">[]): Promise<TeamWithMembers>;
  deleteTeam(id: number): Promise<void>;

  createRoom(room: InsertGameRoom): Promise<GameRoomWithPlayers>;
  getRoomByCode(code: string): Promise<GameRoomWithPlayers | undefined>;
  getRoomById(id: number): Promise<GameRoomWithPlayers | undefined>;
  updateRoomStatus(id: number, status: string, targetPokemonId?: number): Promise<void>;
  addPlayer(player: InsertGamePlayer): Promise<GamePlayer>;
  updatePlayerPokemon(id: number, pokemonId: number): Promise<void>;
  deleteRoom(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // ... existing methods ...

  async createRoom(insertRoom: InsertGameRoom): Promise<GameRoomWithPlayers> {
    const [room] = await db.insert(gameRooms).values(insertRoom).returning();
    return { ...room, players: [] };
  }

  async getRoomByCode(code: string): Promise<GameRoomWithPlayers | undefined> {
    const [room] = await db.select().from(gameRooms).where(eq(gameRooms.code, code));
    if (!room) return undefined;
    const players = await db.select().from(gamePlayers).where(eq(gamePlayers.roomId, room.id));
    return { ...room, players };
  }

  async getRoomById(id: number): Promise<GameRoomWithPlayers | undefined> {
    const [room] = await db.select().from(gameRooms).where(eq(gameRooms.id, id));
    if (!room) return undefined;
    const players = await db.select().from(gamePlayers).where(eq(gamePlayers.roomId, room.id));
    return { ...room, players };
  }

  async updateRoomStatus(id: number, status: string, targetPokemonId?: number): Promise<void> {
    await db.update(gameRooms).set({ status, targetPokemonId }).where(eq(gameRooms.id, id));
  }

  async addPlayer(insertPlayer: InsertGamePlayer): Promise<GamePlayer> {
    const [player] = await db.insert(gamePlayers).values(insertPlayer).returning();
    return player;
  }

  async updatePlayerPokemon(id: number, pokemonId: number): Promise<void> {
    await db.update(gamePlayers).set({ pokemonId }).where(eq(gamePlayers.id, id));
  }

  async deleteRoom(id: number): Promise<void> {
    await db.delete(gamePlayers).where(eq(gamePlayers.roomId, id));
    await db.delete(gameRooms).where(eq(gameRooms.id, id));
  }
}
  async getFavorites(): Promise<Favorite[]> {
    return await db.select().from(favorites);
  }

  async addFavorite(insertFavorite: InsertFavorite): Promise<Favorite> {
    const [favorite] = await db.insert(favorites).values(insertFavorite).returning();
    return favorite;
  }

  async removeFavorite(id: number): Promise<void> {
    await db.delete(favorites).where(eq(favorites.id, id));
  }

  async getFavoriteByPokemonId(pokemonId: number): Promise<Favorite | undefined> {
    const [favorite] = await db
      .select()
      .from(favorites)
      .where(eq(favorites.pokemonId, pokemonId));
    return favorite;
  }

  async getTeams(): Promise<TeamWithMembers[]> {
    const allTeams = await db.select().from(teams);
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

  async createTeam(insertTeam: InsertTeam, members: Omit<InsertTeamMember, "teamId">[]): Promise<TeamWithMembers> {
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
    return { ...room, players: [] };
  }

  async getRoomByCode(code: string): Promise<GameRoomWithPlayers | undefined> {
    const [room] = await db.select().from(gameRooms).where(eq(gameRooms.code, code));
    if (!room) return undefined;
    const players = await db.select().from(gamePlayers).where(eq(gamePlayers.roomId, room.id));
    return { ...room, players };
  }

  async getRoomById(id: number): Promise<GameRoomWithPlayers | undefined> {
    const [room] = await db.select().from(gameRooms).where(eq(gameRooms.id, id));
    if (!room) return undefined;
    const players = await db.select().from(gamePlayers).where(eq(gamePlayers.roomId, room.id));
    return { ...room, players };
  }

  async updateRoomStatus(id: number, status: string, targetPokemonId?: number): Promise<void> {
    await db.update(gameRooms).set({ status, targetPokemonId }).where(eq(gameRooms.id, id));
  }

  async addPlayer(insertPlayer: InsertGamePlayer): Promise<GamePlayer> {
    const [player] = await db.insert(gamePlayers).values(insertPlayer).returning();
    return player;
  }

  async updatePlayerPokemon(id: number, pokemonId: number): Promise<void> {
    await db.update(gamePlayers).set({ pokemonId }).where(eq(gamePlayers.id, id));
  }

  async deleteRoom(id: number): Promise<void> {
    await db.delete(gamePlayers).where(eq(gamePlayers.roomId, id));
    await db.delete(gameRooms).where(eq(gameRooms.id, id));
  }
}

export const storage = new DatabaseStorage();

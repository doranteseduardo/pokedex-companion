import { db } from "./db";
import { favorites, teams, teamMembers, type Favorite, type InsertFavorite, type Team, type InsertTeam, type TeamMember, type InsertTeamMember, type TeamWithMembers } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getFavorites(): Promise<Favorite[]>;
  addFavorite(favorite: InsertFavorite): Promise<Favorite>;
  removeFavorite(id: number): Promise<void>;
  getFavoriteByPokemonId(pokemonId: number): Promise<Favorite | undefined>;

  getTeams(): Promise<TeamWithMembers[]>;
  getTeam(id: number): Promise<TeamWithMembers | undefined>;
  createTeam(team: InsertTeam, members: Omit<InsertTeamMember, "teamId">[]): Promise<TeamWithMembers>;
  deleteTeam(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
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
}

export const storage = new DatabaseStorage();

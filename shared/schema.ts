import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const favorites = pgTable("favorites", {
  id: serial("id").primaryKey(),
  pokemonId: integer("pokemon_id").notNull(),
  name: text("name").notNull(),
  sprite: text("sprite").notNull(),
});

export const insertFavoriteSchema = createInsertSchema(favorites).omit({ id: true });

export type Favorite = typeof favorites.$inferSelect;
export type InsertFavorite = z.infer<typeof insertFavoriteSchema>;

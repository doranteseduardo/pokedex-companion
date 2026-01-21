import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.favorites.list.path, async (req, res) => {
    const favorites = await storage.getFavorites();
    res.json(favorites);
  });

  app.post(api.favorites.create.path, async (req, res) => {
    try {
      const input = api.favorites.create.input.parse(req.body);
      // Check if already exists to prevent duplicates
      const existing = await storage.getFavoriteByPokemonId(input.pokemonId);
      if (existing) {
        return res.status(200).json(existing);
      }
      
      const favorite = await storage.addFavorite(input);
      res.status(201).json(favorite);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.favorites.delete.path, async (req, res) => {
    // Note: the route param is :id (database ID), but we might want to support pokemonId too.
    // However, the schema says /api/favorites/:id, and typically that means the primary key.
    // The frontend should know the favorites ID from the list. 
    // If the frontend only knows pokemonId, it should use the list to find the ID or we add a new endpoint.
    // For simplicity, let's stick to ID.
    
    await storage.removeFavorite(Number(req.params.id));
    res.status(204).send();
  });

  return httpServer;
}

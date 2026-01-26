import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth } from "./auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  
  app.get(api.favorites.list.path, async (req, res) => {
    const favorites = await storage.getFavorites(req.user?.id);
    res.json(favorites);
  });

  // Teams routes
  app.get(api.teams.list.path, async (req, res) => {
    const teams = await storage.getTeams(req.user?.id);
    res.json(teams);
  });

  app.get(api.teams.get.path, async (req, res) => {
    const team = await storage.getTeam(Number(req.params.id));
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }
    res.json(team);
  });

  app.post(api.teams.create.path, async (req, res) => {
    try {
      const input = api.teams.create.input.parse(req.body);
      const team = await storage.createTeam({ ...input.team, userId: req.user?.id }, input.members);
      res.status(201).json(team);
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

  app.delete(api.teams.delete.path, async (req, res) => {
    await storage.deleteTeam(Number(req.params.id));
    res.status(204).send();
  });

  app.post(api.favorites.create.path, async (req, res) => {
    try {
      const input = api.favorites.create.input.parse(req.body);
      const userId = req.user?.id;
      // Check if already exists to prevent duplicates
      const existing = await storage.getFavoriteByPokemonId(input.pokemonId, userId);
      if (existing) {
        return res.status(200).json(existing);
      }
      
      const favorite = await storage.addFavorite({ ...input, userId });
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

  app.patch("/api/user", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const user = await storage.updateUser(req.user.id, req.body);
    res.json(user);
  });

  app.delete(api.favorites.delete.path, async (req, res) => {
    await storage.removeFavorite(Number(req.params.id));
    res.status(204).send();
  });

  // Multiplayer Game Routes
  app.post("/api/game/rooms", async (req, res) => {
    const code = Math.random().toString(36).substring(2, 6).toUpperCase();
    const room = await storage.createRoom({ code, status: "waiting", targetPokemonId: null });
    const player = await storage.addPlayer({ roomId: room.id, name: req.body.playerName, isHost: 1, pokemonId: null });
    res.json({ room: { ...room, players: [player] }, player });
  });

  app.get("/api/game/rooms/:id", async (req, res) => {
    const room = await storage.getRoomById(Number(req.params.id));
    if (!room) return res.status(404).send();
    res.json(room);
  });

  app.post("/api/game/rooms/join/:code", async (req, res) => {
    const room = await storage.getRoomByCode(req.params.code);
    if (!room || room.status !== "waiting" || room.players.length >= 4) {
      return res.status(404).json({ message: "Room full or not found" });
    }
    
    // Check for duplicate username
    const playerName = req.body.playerName?.trim();
    if (!playerName) {
      return res.status(400).json({ message: "Username is required" });
    }
    const existingPlayer = room.players.find(p => p.name.toLowerCase() === playerName.toLowerCase());
    if (existingPlayer) {
      return res.status(400).json({ message: "Username already taken in this room" });
    }
    
    const player = await storage.addPlayer({ roomId: room.id, name: playerName, isHost: 0, pokemonId: null });
    res.json({ room: { ...room, players: [...room.players, player] }, player });
  });

  app.post("/api/game/rooms/:id/start", async (req, res) => {
    const room = await storage.getRoomById(Number(req.params.id));
    if (!room) return res.status(404).send();
    
    // Assign random Pokemon to each player
    for (const player of room.players) {
      const randomId = Math.floor(Math.random() * 1025) + 1; // All Pokemon (up to Gen 9)
      await storage.updatePlayerPokemon(player.id, randomId);
    }
    
    // Set first player (by sorted ID) as current turn for consistent order
    const sortedPlayers = [...room.players].sort((a, b) => a.id - b.id);
    const firstPlayer = sortedPlayers[0];
    await storage.updateRoomStatus(room.id, "active", undefined, undefined, firstPlayer?.id);
    res.json({ success: true });
  });

  // Leave room endpoint
  app.post("/api/game/rooms/:id/leave", async (req, res) => {
    const room = await storage.getRoomById(Number(req.params.id));
    if (!room) return res.status(404).send();
    
    const playerId = req.body.playerId;
    const player = room.players.find(p => p.id === playerId);
    if (!player) return res.status(404).send();
    
    // Add a system message that player left
    await storage.addMessage({
      roomId: room.id,
      playerId: playerId,
      content: `${player.name} has left the game`,
      type: "system",
      answer: null
    });
    
    // If game is active and it was their turn, advance to next player
    if (room.status === "active" && room.currentTurnPlayerId === playerId) {
      const activePlayers = room.players
        .filter(p => p.eliminated !== 1 && p.id !== playerId)
        .sort((a, b) => a.id - b.id);
      if (activePlayers.length > 0) {
        await storage.setRoomCurrentTurn(room.id, activePlayers[0].id);
      }
    }
    
    // Mark player as eliminated/left
    await storage.eliminatePlayer(playerId);
    
    // Check if only one player remains - they win
    const remainingPlayers = room.players.filter(p => p.eliminated !== 1 && p.id !== playerId);
    if (remainingPlayers.length === 1 && room.status === "active") {
      const winner = remainingPlayers[0];
      await storage.updatePlayerScore(winner.id, winner.score + 5);
      await storage.updateRoomStatus(room.id, "finished", undefined, winner.id);
    }
    
    res.json({ success: true });
  });

  app.post("/api/game/rooms/:id/messages", async (req, res) => {
    const room = await storage.getRoomById(Number(req.params.id));
    if (!room) return res.status(404).send();
    
    // Enforce turn-based: only current turn player can ask questions
    if (room.currentTurnPlayerId && room.currentTurnPlayerId !== req.body.playerId) {
      return res.status(403).json({ error: "Not your turn" });
    }
    
    const message = await storage.addMessage({
      roomId: Number(req.params.id),
      playerId: req.body.playerId,
      content: req.body.content,
      type: req.body.type || "question",
      answer: null
    });
    res.json(message);
  });

  app.patch("/api/game/messages/:id", async (req, res) => {
    const message = await storage.getMessageById(Number(req.params.id));
    if (!message) return res.status(404).send();
    
    // Prevent double-answering
    if (message.answer) {
      return res.json({ success: true, alreadyAnswered: true });
    }
    
    await storage.updateMessageAnswer(Number(req.params.id), req.body.answer);
    
    // Advance turn after answering a question (only if the message was from current turn player)
    const room = await storage.getRoomById(message.roomId);
    if (room && room.status === "active" && message.playerId === room.currentTurnPlayerId) {
      // Find active players (not eliminated) sorted by ID for consistent order
      const activePlayers = room.players
        .filter(p => p.eliminated !== 1)
        .sort((a, b) => a.id - b.id);
      if (activePlayers.length > 1) {
        const currentIndex = activePlayers.findIndex(p => p.id === room.currentTurnPlayerId);
        // If current player not found, start from first player
        const validIndex = currentIndex >= 0 ? currentIndex : 0;
        const nextIndex = (validIndex + 1) % activePlayers.length;
        await storage.setRoomCurrentTurn(room.id, activePlayers[nextIndex].id);
      }
    }
    
    res.json({ success: true });
  });

  // Skip turn (when timer expires)
  app.post("/api/game/rooms/:id/skip-turn", async (req, res) => {
    const roomId = Number(req.params.id);
    const room = await storage.getRoomById(roomId);
    
    if (!room || room.status !== "active") {
      return res.status(400).json({ error: "Room not active" });
    }
    
    // Find active players sorted consistently by ID
    const activePlayers = room.players
      .filter(p => p.eliminated !== 1)
      .sort((a, b) => a.id - b.id);
    
    if (activePlayers.length < 2) {
      return res.json({ success: true });
    }
    
    const currentIndex = activePlayers.findIndex(p => p.id === room.currentTurnPlayerId);
    const validIndex = currentIndex >= 0 ? currentIndex : 0;
    const nextIndex = (validIndex + 1) % activePlayers.length;
    
    await storage.setRoomCurrentTurn(roomId, activePlayers[nextIndex].id);
    
    res.json({ success: true, nextPlayerId: activePlayers[nextIndex].id });
  });

  app.post("/api/game/rooms/:id/win", async (req, res) => {
    const roomId = Number(req.params.id);
    const winnerId = req.body.winnerId;
    const winner = (await storage.getRoomById(roomId))?.players.find(p => p.id === winnerId);
    if (winner) {
      await storage.updatePlayerScore(winnerId, winner.score + 10);
      await storage.updateRoomStatus(roomId, "finished", undefined, winnerId);
    }
    res.json({ success: true });
  });

  app.post("/api/game/rooms/:id/guess", async (req, res) => {
    const roomId = Number(req.params.id);
    const { playerId, guess } = req.body;
    
    if (!playerId || !guess) {
      return res.status(400).json({ message: "Player ID and guess are required" });
    }
    
    const room = await storage.getRoomById(roomId);
    if (!room) return res.status(404).json({ message: "Room not found" });
    if (room.status !== "active") return res.status(400).json({ message: "Game is not active" });
    
    const player = room.players.find(p => p.id === playerId);
    if (!player || !player.pokemonId) {
      return res.status(400).json({ message: "Player not found or no Pokemon assigned" });
    }
    
    if (player.eliminated === 1) {
      return res.status(400).json({ message: "You have already been eliminated" });
    }
    
    const pokemonRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${player.pokemonId}`);
    const pokemonData = await pokemonRes.json();
    const actualName = pokemonData.name.toLowerCase();
    const isCorrect = guess.toLowerCase().trim() === actualName;
    
    if (isCorrect) {
      await storage.updatePlayerScore(playerId, player.score + 10);
      await storage.updateRoomStatus(roomId, "finished", undefined, playerId);
    } else {
      await storage.eliminatePlayer(playerId);
    }
    
    res.json({ correct: isCorrect, actualPokemon: actualName, eliminated: !isCorrect });
  });

  // Ephemeral cleanup every minute
  setInterval(() => storage.cleanupOldRooms(), 60000);

  // Leaderboard Routes
  app.get("/api/leaderboard/:gameType", async (req, res) => {
    const leaderboard = await storage.getLeaderboard(req.params.gameType, 20);
    res.json(leaderboard);
  });

  app.post("/api/leaderboard", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const entry = await storage.addLeaderboardEntry({
      userId: req.user.id,
      gameType: req.body.gameType,
      score: req.body.score
    });
    res.status(201).json(entry);
  });

  app.get("/api/leaderboard/:gameType/my-best", async (req, res) => {
    if (!req.isAuthenticated()) return res.json({ score: null });
    const score = await storage.getUserBestScore(req.user.id, req.params.gameType);
    res.json({ score });
  });

  // Daily Challenge Routes
  app.get("/api/daily-challenge", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const today = new Date().toISOString().split('T')[0];
    let challenge = await storage.getDailyChallenge(req.user.id, today);
    if (!challenge) {
      const types = ['type-quiz', 'stat-showdown', 'evolution-game', 'whos-that-pokemon'];
      const randomType = types[Math.floor(Math.random() * types.length)];
      challenge = await storage.createDailyChallenge({
        userId: req.user.id,
        challengeType: randomType,
        challengeDate: today,
        completed: 0,
        score: null
      });
    }
    res.json(challenge);
  });

  app.post("/api/daily-challenge/:id/complete", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    await storage.completeDailyChallenge(Number(req.params.id), req.body.score);
    res.json({ success: true });
  });

  // Favorite Categories Routes
  app.get("/api/favorite-categories", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const categories = await storage.getFavoriteCategories(req.user.id);
    res.json(categories);
  });

  app.post("/api/favorite-categories", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const category = await storage.createFavoriteCategory({
      userId: req.user.id,
      name: req.body.name,
      color: req.body.color || '#ef4444'
    });
    res.status(201).json(category);
  });

  app.delete("/api/favorite-categories/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    await storage.deleteFavoriteCategory(Number(req.params.id));
    res.status(204).send();
  });

  app.post("/api/favorite-categories/:categoryId/favorites/:favoriteId", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const assignment = await storage.assignFavoriteToCategory(
      Number(req.params.favoriteId),
      Number(req.params.categoryId)
    );
    res.status(201).json(assignment);
  });

  app.delete("/api/favorite-categories/:categoryId/favorites/:favoriteId", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    await storage.removeFavoriteFromCategory(
      Number(req.params.favoriteId),
      Number(req.params.categoryId)
    );
    res.status(204).send();
  });

  app.get("/api/favorite-categories/:id/favorites", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const favorites = await storage.getFavoritesInCategory(Number(req.params.id));
    res.json(favorites);
  });

  // Search History Routes
  app.get("/api/search-history", async (req, res) => {
    if (!req.isAuthenticated()) return res.json([]);
    const history = await storage.getSearchHistory(req.user.id, 20);
    res.json(history);
  });

  app.post("/api/search-history", async (req, res) => {
    if (!req.isAuthenticated()) return res.status(201).json({ id: 0 });
    const entry = await storage.addSearchHistory({
      userId: req.user.id,
      query: req.body.query
    });
    res.status(201).json(entry);
  });

  app.delete("/api/search-history", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    await storage.clearSearchHistory(req.user.id);
    res.status(204).send();
  });

  // Pokemon Notes Routes
  app.get("/api/pokemon-notes/:pokemonId", async (req, res) => {
    if (!req.isAuthenticated()) return res.json(null);
    const note = await storage.getPokemonNote(req.user.id, Number(req.params.pokemonId));
    res.json(note || null);
  });

  app.post("/api/pokemon-notes", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const note = await storage.savePokemonNote({
      userId: req.user.id,
      pokemonId: req.body.pokemonId,
      note: req.body.note
    });
    res.status(201).json(note);
  });

  app.delete("/api/pokemon-notes/:pokemonId", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    await storage.deletePokemonNote(req.user.id, Number(req.params.pokemonId));
    res.status(204).send();
  });

  app.get("/api/pokemon-notes", async (req, res) => {
    if (!req.isAuthenticated()) return res.json([]);
    const notes = await storage.getUserNotes(req.user.id);
    res.json(notes);
  });

  // Achievement Routes
  app.get("/api/achievements", async (req, res) => {
    if (!req.isAuthenticated()) return res.json([]);
    const achievements = await storage.getUserAchievements(req.user.id);
    res.json(achievements);
  });

  app.post("/api/achievements", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { achievementKey } = req.body;
    const hasIt = await storage.hasAchievement(req.user.id, achievementKey);
    if (hasIt) return res.json({ alreadyUnlocked: true });
    const achievement = await storage.unlockAchievement({
      userId: req.user.id,
      achievementKey
    });
    // Add to activity feed
    await storage.addActivity({
      userId: req.user.id,
      activityType: "achievement_unlocked",
      entityName: achievementKey
    });
    res.status(201).json(achievement);
  });

  // Friend Routes
  app.get("/api/friends", async (req, res) => {
    if (!req.isAuthenticated()) return res.json([]);
    const friends = await storage.getFriendships(req.user.id);
    res.json(friends);
  });

  app.get("/api/friends/pending", async (req, res) => {
    if (!req.isAuthenticated()) return res.json([]);
    const requests = await storage.getPendingFriendRequests(req.user.id);
    res.json(requests);
  });

  app.post("/api/friends", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const friendship = await storage.createFriendship({
      userId: req.user.id,
      friendId: req.body.friendId,
      status: "pending"
    });
    res.status(201).json(friendship);
  });

  app.post("/api/friends/:id/accept", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    await storage.acceptFriendship(Number(req.params.id));
    res.json({ success: true });
  });

  app.delete("/api/friends/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    await storage.deleteFriendship(Number(req.params.id));
    res.status(204).send();
  });

  // User search (for adding friends)
  app.get("/api/users/search", async (req, res) => {
    if (!req.isAuthenticated()) return res.json([]);
    const query = (req.query.q as string)?.trim();
    if (!query || query.length < 1) return res.json([]);
    const results = await storage.searchUsers(query, req.user.id);
    res.json(results);
  });

  // Activity Feed Routes
  app.get("/api/activity", async (req, res) => {
    const feed = await storage.getActivityFeed(30);
    res.json(feed);
  });

  app.get("/api/activity/me", async (req, res) => {
    if (!req.isAuthenticated()) return res.json([]);
    const feed = await storage.getUserActivityFeed(req.user.id, 20);
    res.json(feed);
  });

  // Tournament Routes
  app.get("/api/tournament/:gameType", async (req, res) => {
    const today = new Date().toISOString().split('T')[0];
    const entries = await storage.getTournamentEntries(today, req.params.gameType);
    res.json(entries);
  });

  app.post("/api/tournament", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const today = new Date().toISOString().split('T')[0];
    const existing = await storage.getUserTournamentEntry(req.user.id, today, req.body.gameType);
    if (existing) {
      if (req.body.score > existing.score) {
        // Update if new score is higher - just add a new entry for simplicity
        const entry = await storage.addTournamentEntry({
          userId: req.user.id,
          tournamentDate: today,
          gameType: req.body.gameType,
          score: req.body.score
        });
        return res.status(201).json(entry);
      }
      return res.json(existing);
    }
    const entry = await storage.addTournamentEntry({
      userId: req.user.id,
      tournamentDate: today,
      gameType: req.body.gameType,
      score: req.body.score
    });
    res.status(201).json(entry);
  });

  // Team Sharing Routes
  app.post("/api/teams/:id/share", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const team = await storage.getTeam(Number(req.params.id));
    if (!team || team.userId !== req.user.id) {
      return res.status(404).json({ message: "Team not found" });
    }
    const shareCode = Math.random().toString(36).substring(2, 10).toUpperCase();
    await storage.updateTeamShareCode(team.id, shareCode, 1);
    // Add to activity feed
    await storage.addActivity({
      userId: req.user.id,
      activityType: "team_created",
      entityId: team.id,
      entityName: team.name
    });
    res.json({ shareCode });
  });

  app.get("/api/teams/shared/:code", async (req, res) => {
    const team = await storage.getTeamByShareCode(req.params.code);
    if (!team) return res.status(404).json({ message: "Team not found" });
    res.json(team);
  });

  app.get("/api/teams/public", async (req, res) => {
    const teams = await storage.getPublicTeams(20);
    res.json(teams);
  });

  return httpServer;
}

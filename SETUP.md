# PokéDex Application - Self-Hosted Setup Guide

This guide explains how to deploy the PokéDex application on your own server.

## Prerequisites

- **Node.js 20+** (LTS recommended)
- **PostgreSQL 14+** database
- **npm** or **yarn** package manager

## Quick Start

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd pokedex-app
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory:

```env
# Database connection (required)
DATABASE_URL=postgresql://username:password@localhost:5432/pokedex

# Session secret (required - generate a random string)
SESSION_SECRET=your-super-secret-session-key-change-this

# Node environment
NODE_ENV=production

# Port (optional, defaults to 5000)
PORT=5000
```

### 4. Set Up the Database

**Option A: Using Drizzle (recommended)**

```bash
npm run db:push
```

**Option B: Using SQL dump**

Import the `database-schema.sql` file:

```bash
psql $DATABASE_URL < database-schema.sql
```

### 5. Build the Application

```bash
npm run build
```

### 6. Start the Server

```bash
npm start
```

The application will be available at `http://localhost:5000`

---

## Development Mode

For development with hot-reload:

```bash
npm run dev
```

---

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utilities
├── server/                 # Express backend
│   ├── routes.ts          # API endpoints
│   ├── storage.ts         # Database operations
│   └── auth.ts            # Authentication logic
├── shared/                 # Shared code
│   └── schema.ts          # Database schema (Drizzle ORM)
└── package.json
```

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | Secret key for session encryption |
| `NODE_ENV` | No | `development` or `production` |
| `PORT` | No | Server port (default: 5000) |

---

## Database Schema

The application uses PostgreSQL with Drizzle ORM. Key tables:

- **users** - User accounts and profiles
- **favorites** - Saved favorite Pokémon
- **teams** - Custom Pokémon teams (up to 6 per team)
- **team_members** - Pokémon in each team
- **leaderboard_entries** - Game scores
- **daily_challenges** - Daily challenge progress
- **game_rooms** - Guess Who multiplayer rooms
- **game_players** - Players in game rooms
- **game_messages** - In-game chat/questions
- **friendships** - Friend connections
- **activity_feed** - Recent user activities
- **user_achievements** - Unlocked achievements
- **search_history** - Recent searches
- **pokemon_notes** - Personal notes on Pokémon
- **tournament_entries** - Daily tournament scores

See `database-schema.sql` for the complete schema.

---

## External APIs

The application fetches Pokémon data from:

- **PokeAPI**: `https://pokeapi.co/api/v2/`

No API key is required for PokeAPI.

---

## Authentication

The app uses session-based authentication with bcrypt password hashing:

- Sessions are stored in PostgreSQL
- Sessions persist for 1 year until logout
- Passwords are hashed with bcrypt

---

## Production Deployment

### Using PM2 (recommended)

```bash
npm install -g pm2
npm run build
pm2 start npm --name "pokedex" -- start
pm2 save
```

### Using Docker Compose (recommended)

The easiest way to deploy with Docker:

```bash
# Set your session secret
export SESSION_SECRET=$(openssl rand -base64 32)

# Start everything
docker-compose up -d

# View logs
docker-compose logs -f
```

This starts both the app and PostgreSQL database automatically.

### Using Docker (standalone)

Build and run manually:

```bash
docker build -t pokedex .
docker run -p 5000:5000 \
  -e DATABASE_URL=postgresql://user:pass@host:5432/pokedex \
  -e SESSION_SECRET=your-secret-key \
  pokedex
```

### Nginx Reverse Proxy

Example nginx configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## Troubleshooting

### Database Connection Issues

1. Ensure PostgreSQL is running
2. Check `DATABASE_URL` format: `postgresql://user:pass@host:port/dbname`
3. Verify database user has proper permissions

### Build Errors

1. Clear node_modules: `rm -rf node_modules && npm install`
2. Check Node.js version: `node --version` (should be 20+)

### Session Issues

1. Ensure `SESSION_SECRET` is set
2. Check the `sessions` table exists in the database

---

## Scripts Reference

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run db:push` | Push schema changes to database |
| `npm run check` | TypeScript type checking |

---

## Features

- Browse all 1025 Pokémon (Gen 1-9)
- Save favorites with custom categories
- Build teams of up to 6 Pokémon
- Share teams via unique links
- Minigames: Type Quiz, Memory, Guess Who, PokéWordle, and more
- Leaderboards and achievements
- Friend system and activity feed
- Daily challenges and tournaments
- Dark mode support
- PWA installable
- Sound effects

---

## License

MIT License

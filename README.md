# PokéDex Application

A full-stack Pokémon encyclopedia and team builder with minigames, social features, and PWA support.

## Features

### Core Features
- Browse all 1025 Pokémon (Gen 1-9) with detailed stats, abilities, and evolution chains
- Save favorites with custom categories
- Build teams of up to 6 Pokémon with synergy analysis
- Share teams via unique links
- Dark mode support
- Mobile-first responsive design
- PWA installable

### Minigames
- **Guess Who** - Multiplayer game with turn-based Q&A (30s timer)
- **Type Quiz** - Test your type matchup knowledge
- **PokéWordle** - Daily Pokémon guessing game
- **Memory Game** - Match Pokémon pairs
- **Stat Showdown** - Compare Pokémon stats
- **Evolution Chain** - Guess evolution lines

### Social Features
- Friend system with add/accept functionality
- Activity feed showing community actions
- Leaderboards for all minigames
- Daily challenges and tournaments
- Achievements system with unlockable badges

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Framer Motion
- **Backend**: Express.js 5, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Session-based with bcrypt
- **API**: PokeAPI for Pokémon data

## Quick Start

### Development

```bash
npm install
npm run dev
```

### Production

```bash
npm run build
npm start
```

### Docker

```bash
export SESSION_SECRET=$(openssl rand -base64 32)
docker-compose up -d
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | Secret for session encryption |
| `NODE_ENV` | No | `development` or `production` |
| `PORT` | No | Server port (default: 5000) |

## Documentation

- [Setup Guide](SETUP.md) - Detailed deployment instructions
- [Database Schema](database-schema.sql) - PostgreSQL schema

## License

MIT

# PokéDex Application

## Overview

A full-stack Pokémon encyclopedia and team builder application with minigames and social features. Users can browse Pokémon from the PokeAPI, save favorites, and create custom teams of up to 6 Pokémon. The app features a modern React frontend with a Pokédex-inspired red theme, dark mode support, and an Express.js backend with PostgreSQL for persistent storage.

## Recent Changes (January 2026)
- Added dark mode toggle with theme persistence
- Implemented type matchup calculator component
- Created Pokémon comparison tool (2-3 Pokémon side-by-side)
- Built Type Quiz, Stat Showdown, and Evolution Chain minigames
- Added leaderboard system for all minigames
- Implemented daily challenges with automatic tracking
- Added search history feature on home page
- Created personal notes feature for Pokémon detail pages
- Added team synergy analysis with type coverage visualization
- Created Speed Run mode for Type Quiz (60-second timed variant)
- Built Daily Tournament system with global competition and leaderboards
- Added PokéWordle minigame with hints and scoring
- Implemented friend system with add/accept functionality
- Created activity feed showing recent community actions
- Added team sharing with unique shareable links
- Built achievements system with unlockable badges
- Added sound effects to all minigames
- Configured PWA support for installability
- Built Guess Who multiplayer game with all 1025 Pokémon (Gen 1-9)
- Added 15-second turn timer with auto-skip for Guess Who
- Implemented consistent turn order (A → B → C rotation)
- Added chat message filter to show only user's own questions
- Made sessions persistent (1 year) until user logs out

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack React Query for server state caching and synchronization
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **UI Components**: shadcn/ui component library (Radix UI primitives)
- **Animations**: Framer Motion for smooth transitions and hover effects
- **Build Tool**: Vite with path aliases (@/, @shared/, @assets/)

### Backend Architecture
- **Framework**: Express.js 5 with TypeScript
- **API Pattern**: RESTful JSON API with typed route definitions in shared/routes.ts
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Schema Validation**: Zod schemas generated from Drizzle tables via drizzle-zod
- **Development**: Hot module replacement via Vite middleware in development

### Data Layer
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: shared/schema.ts defines tables for favorites, teams, team_members, leaderboard_entries, daily_challenges, search_history, pokemon_notes, user_achievements, friendships, activity_feed, and tournament_entries
- **Migrations**: Drizzle Kit manages schema migrations (output to /migrations)
- **Storage Pattern**: DatabaseStorage class implements IStorage interface for all database operations

### Shared Code Architecture
- **Schema Types**: TypeScript types exported from shared/schema.ts used by both client and server
- **Route Definitions**: shared/routes.ts defines API endpoints with Zod input/output schemas
- **Type Safety**: End-to-end type safety from database schema through API to frontend

### Key Design Decisions
1. **Monorepo Structure**: Client, server, and shared code colocated with path aliases
2. **External API Integration**: Pokémon data fetched from PokeAPI (https://pokeapi.co/api/v2/pokemon)
3. **Hybrid Data Strategy**: External API for Pokémon data, local PostgreSQL for user data (favorites, teams)
4. **Component Library**: shadcn/ui chosen for accessible, customizable components that can be modified directly

## External Dependencies

### External APIs
- **PokeAPI**: https://pokeapi.co/api/v2/pokemon - Source for all Pokémon data including sprites, stats, types, abilities, and evolution chains

### Database
- **PostgreSQL**: Primary database for storing user favorites and custom teams
- **Connection**: DATABASE_URL environment variable required

### Key NPM Packages
- **@tanstack/react-query**: Server state management and caching
- **drizzle-orm / drizzle-kit**: Database ORM and migration tooling
- **framer-motion**: Animation library for UI transitions
- **date-fns**: Date formatting utilities
- **zod**: Runtime schema validation
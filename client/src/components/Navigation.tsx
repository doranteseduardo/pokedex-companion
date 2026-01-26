import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Gamepad2, Heart, Users, HelpCircle, Brain, LayoutGrid, Joystick, LogIn, LogOut, User, Scale, Zap, Swords, Dna, Trophy } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThemeToggle } from "./ThemeToggle";

export function Navigation() {
  const [location] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  const mainItems = [
    { href: "/", label: "Pokedex", icon: LayoutGrid },
    { href: "/compare", label: "Compare", icon: Scale },
    { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
    { href: "/favorites", label: "Favorites", icon: Heart },
    { href: "/teams", label: "Teams", icon: Users },
  ];

  const gameItems = [
    { href: "/minigames/whos-that-pokemon", label: "Who's That?", icon: HelpCircle },
    { href: "/minigames/memory", label: "Memory", icon: Brain },
    { href: "/minigames/guess-who", label: "Guess Who?", icon: Joystick },
    { href: "/minigames/type-quiz", label: "Type Quiz", icon: Zap },
    { href: "/minigames/stat-showdown", label: "Stat Showdown", icon: Swords },
    { href: "/minigames/evolution-game", label: "Evolution Chain", icon: Dna },
  ];

  const isGameActive = location.startsWith("/minigames");

  return (
    <nav className="sticky top-0 z-50 w-full backdrop-blur-xl bg-background/70 dark:bg-background/80 border-b border-border/50 supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="bg-primary text-primary-foreground p-2 rounded-xl shadow-lg shadow-primary/30 group-hover:scale-105 transition-transform">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight text-foreground group-hover:text-primary transition-colors">
              PokéDex
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden md:flex items-center gap-1">
              {mainItems.map((item) => {
                const isActive = location === item.href;
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant="ghost"
                      className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200",
                        isActive
                          ? "bg-foreground text-background hover:bg-foreground/90 shadow-md scale-105"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <Icon className={cn("w-4 h-4", isActive && "fill-current")} />
                      <span>{item.label}</span>
                    </Button>
                  </Link>
                );
              })}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200",
                    isGameActive
                      ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-md scale-105"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Joystick className="w-4 h-4" />
                  <span>Games</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 p-2 rounded-2xl border-border/50 shadow-xl backdrop-blur-xl bg-card/95">
                {gameItems.map((item) => {
                  const isActive = location === item.href;
                  const Icon = item.icon;
                  return (
                    <Link key={item.href} href={item.href}>
                      <DropdownMenuItem
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-colors",
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </DropdownMenuItem>
                    </Link>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <ThemeToggle />

            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10 border-2 border-primary/20">
                      <AvatarImage src={(user as any)?.profileImageUrl} alt={(user as any)?.firstName || 'User'} />
                      <AvatarFallback className="bg-primary/10 text-primary font-black uppercase">
                        {((user as any)?.firstName?.[0] || (user as any)?.email?.[0] || 'U')}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl border-border/50 shadow-xl backdrop-blur-xl bg-card/95">
                  <div className="px-2 py-3 mb-2 bg-primary/5 rounded-xl">
                    <p className="text-xs font-black uppercase tracking-widest text-primary/60">Logged in as</p>
                    <p className="font-bold text-sm truncate">{(user as any)?.firstName} {(user as any)?.lastName}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{(user as any)?.email}</p>
                  </div>
                  <Link href="/profile">
                    <DropdownMenuItem className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold cursor-pointer hover:bg-slate-100 transition-colors">
                      <User className="w-4 h-4" />
                      Edit Profile
                    </DropdownMenuItem>
                  </Link>
                  <Link href="/api/logout">
                    <DropdownMenuItem 
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive transition-colors"
                      onClick={(e) => {
                        e.preventDefault();
                        logout();
                      }}
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </DropdownMenuItem>
                  </Link>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/auth">
                <Button className="rounded-full px-6 bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg shadow-primary/20">
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

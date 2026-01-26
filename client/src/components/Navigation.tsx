import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Gamepad2, Heart, Users, HelpCircle, Brain, LayoutGrid, Joystick, LogIn, LogOut, User, Scale, Zap, Swords, Dna, Trophy, Menu, X, Award, UserPlus, Activity, Sparkles, Timer, Flame } from "lucide-react";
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
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function Navigation() {
  const [location] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const mainItems = [
    { href: "/", label: "Pokedex", icon: LayoutGrid },
    { href: "/compare", label: "Compare", icon: Scale },
    { href: "/favorites", label: "Favorites", icon: Heart },
    { href: "/teams", label: "Teams", icon: Users },
  ];

  const moreItems = [
    { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
    { href: "/tournament", label: "Tournament", icon: Flame },
    { href: "/achievements", label: "Badges", icon: Award },
    { href: "/friends", label: "Friends", icon: UserPlus },
    { href: "/activity", label: "Activity", icon: Activity },
  ];

  const allMainItems = [...mainItems, ...moreItems];

  const gameItems = [
    { href: "/minigames/whos-that-pokemon", label: "Who's That?", icon: HelpCircle },
    { href: "/minigames/memory", label: "Memory", icon: Brain },
    { href: "/minigames/guess-who", label: "Guess Who?", icon: Joystick },
    { href: "/minigames/type-quiz", label: "Type Quiz", icon: Zap },
    { href: "/minigames/type-quiz?mode=speedrun", label: "Type Speed Run", icon: Timer },
    { href: "/minigames/stat-showdown", label: "Stat Showdown", icon: Swords },
    { href: "/minigames/evolution-game", label: "Evolution Chain", icon: Dna },
    { href: "/minigames/wordle", label: "PokéWordle", icon: Sparkles },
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
            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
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

            {/* More Dropdown - Desktop */}
            <div className="hidden lg:block">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200",
                      moreItems.some(item => location === item.href)
                        ? "bg-foreground text-background hover:bg-foreground/90 shadow-md scale-105"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Trophy className="w-4 h-4" />
                    <span>More</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 p-2 rounded-2xl border-border/50 shadow-xl backdrop-blur-xl bg-card/95">
                  {moreItems.map((item) => {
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
            </div>

            {/* Games Dropdown - Desktop */}
            <div className="hidden lg:block">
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
            </div>

            <ThemeToggle />

            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-full p-0">
                    <Avatar className="h-9 w-9 sm:h-10 sm:w-10 border-2 border-primary/20">
                      <AvatarImage src={(user as any)?.profileImageUrl} alt={(user as any)?.firstName || 'User'} />
                      <AvatarFallback className="bg-primary/10 text-primary font-black uppercase text-xs sm:text-sm">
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
                    <DropdownMenuItem className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold cursor-pointer hover:bg-muted dark:hover:bg-muted transition-colors">
                      <User className="w-4 h-4" />
                      Edit Profile
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuItem 
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive transition-colors"
                    onClick={() => logout()}
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/auth" className="hidden sm:block">
                <Button className="rounded-full px-6 bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg shadow-primary/20">
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign In
                </Button>
              </Link>
            )}

            {/* Mobile Menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 p-0">
                <SheetHeader className="p-6 border-b">
                  <SheetTitle className="flex items-center gap-3">
                    <div className="bg-primary text-primary-foreground p-2 rounded-xl">
                      <Gamepad2 className="w-5 h-5" />
                    </div>
                    PokéDex
                  </SheetTitle>
                </SheetHeader>
                <div className="p-4 space-y-6 overflow-y-auto max-h-[calc(100vh-120px)]">
                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-3 mb-2">Navigation</p>
                    {allMainItems.map((item) => {
                      const isActive = location === item.href;
                      const Icon = item.icon;
                      return (
                        <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                          <div
                            className={cn(
                              "flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition-colors",
                              isActive
                                ? "bg-primary/10 text-primary"
                                : "text-foreground hover:bg-muted"
                            )}
                          >
                            <Icon className="w-5 h-5" />
                            {item.label}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                  
                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-3 mb-2">Games</p>
                    {gameItems.map((item) => {
                      const isActive = location === item.href;
                      const Icon = item.icon;
                      return (
                        <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                          <div
                            className={cn(
                              "flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition-colors",
                              isActive
                                ? "bg-primary/10 text-primary"
                                : "text-foreground hover:bg-muted"
                            )}
                          >
                            <Icon className="w-5 h-5" />
                            {item.label}
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  {!isAuthenticated && (
                    <div className="pt-4 border-t">
                      <Link href="/auth" onClick={() => setMobileMenuOpen(false)}>
                        <Button className="w-full rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
                          <LogIn className="w-4 h-4 mr-2" />
                          Sign In
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}

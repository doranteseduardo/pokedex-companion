import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Gamepad2, Heart, Users, HelpCircle, Brain, LayoutGrid, Joystick } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export function Navigation() {
  const [location] = useLocation();

  const mainItems = [
    { href: "/", label: "Pokedex", icon: LayoutGrid },
    { href: "/favorites", label: "Favorites", icon: Heart },
    { href: "/teams", label: "Teams", icon: Users },
  ];

  const gameItems = [
    { href: "/minigames/whos-that-pokemon", label: "Who's That?", icon: HelpCircle },
    { href: "/minigames/memory", label: "Memory", icon: Brain },
    { href: "/minigames/guess-who", label: "Guess Who?", icon: Joystick },
  ];

  const isGameActive = location.startsWith("/minigames");

  return (
    <nav className="sticky top-0 z-50 w-full backdrop-blur-xl bg-white/70 border-b border-white/20 supports-[backdrop-filter]:bg-white/60">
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
                          : "text-muted-foreground hover:bg-slate-100 hover:text-foreground"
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
                      : "text-muted-foreground hover:bg-slate-100 hover:text-foreground"
                  )}
                >
                  <Joystick className="w-4 h-4" />
                  <span>Games</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 p-2 rounded-2xl border-white/20 shadow-xl backdrop-blur-xl bg-white/90">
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
                            : "text-muted-foreground hover:bg-slate-100 hover:text-foreground"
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
        </div>
      </div>
    </nav>
  );
}

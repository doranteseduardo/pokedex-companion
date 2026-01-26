import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Gamepad2, Heart, Users, HelpCircle, Brain } from "lucide-react";

export function Navigation() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Pokedex", icon: Gamepad2 },
    { href: "/minigames/whos-that-pokemon", label: "Guess", icon: HelpCircle },
    { href: "/minigames/memory", label: "Memory", icon: Brain },
    { href: "/minigames/guess-who", label: "Who?", icon: Users },
    { href: "/favorites", label: "Favorites", icon: Heart },
    { href: "/teams", label: "Teams", icon: Users },
  ];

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

          <div className="flex items-center gap-1 sm:gap-2">
            {navItems.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href}>
                  <div
                    className={cn(
                      "flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer",
                      isActive
                        ? "bg-foreground text-background shadow-md transform scale-105"
                        : "text-muted-foreground hover:bg-slate-100 hover:text-foreground"
                    )}
                  >
                    <Icon className={cn("w-4 h-4", isActive && "fill-current")} />
                    <span className="hidden sm:inline">{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}

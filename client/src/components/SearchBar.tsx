import { Search } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="relative w-full max-w-md mx-auto">
      <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
        <Search className="h-5 w-5 text-muted-foreground" />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search Pokémon..."
        className="
          w-full pl-12 pr-6 py-4 rounded-2xl
          bg-white shadow-lg shadow-black/5 border border-transparent
          text-lg font-medium placeholder:text-muted-foreground/50
          focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/20
          transition-all duration-300
        "
      />
    </div>
  );
}

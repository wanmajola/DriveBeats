import { Home, Search, Library, Sparkles, ListMusic } from "lucide-react";
import { usePlayerStore } from "@/store/playerStore";

const items = [
  { id: "home" as const, icon: Home, label: "Home" },
  { id: "search" as const, icon: Search, label: "Search" },
  { id: "library" as const, icon: Library, label: "Library" },
  { id: "dj" as const, icon: Sparkles, label: "DJ" },
  { id: "queue" as const, icon: ListMusic, label: "Queue" },
];

export function MobileNav() {
  const { activeView, setActiveView } = usePlayerStore();

  return (
    <nav className="md:hidden fixed bottom-[72px] left-0 right-0 z-40 bg-card/95 backdrop-blur-xl border-t border-border">
      <div className="flex items-center justify-around py-2">
        {items.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1 text-[10px] font-medium transition-colors
                ${isActive ? "text-primary" : "text-muted-foreground"}`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

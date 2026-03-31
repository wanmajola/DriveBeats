import { Home, Library, Heart, Clock, Sparkles, Search, ListMusic, Music2 } from "lucide-react";
import { usePlayerStore } from "@/store/playerStore";
import { motion } from "framer-motion";

const navItems = [
  { id: "home" as const, label: "Home", icon: Home },
  { id: "search" as const, label: "Search", icon: Search },
  { id: "library" as const, label: "Library", icon: Library },
  { id: "liked" as const, label: "Liked Songs", icon: Heart },
  { id: "recent" as const, label: "Recently Played", icon: Clock },
  { id: "dj" as const, label: "AI DJ", icon: Sparkles },
  { id: "queue" as const, label: "Queue", icon: ListMusic },
];

export function Sidebar() {
  const { activeView, setActiveView, tracks, likedSongs, djMode } = usePlayerStore();

  return (
    <aside className="hidden md:flex flex-col w-64 bg-sidebar border-r border-sidebar-border h-full">
      {/* Logo */}
      <div className="px-6 py-5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-sidebar-accent/50 flex items-center justify-center border border-white/5 overflow-hidden">
          <img src="/logo.png" alt="DriveBeats" className="w-full h-full object-cover" />
        </div>
        <div>
          <h1 className="font-display text-lg font-bold text-foreground tracking-tight">DriveBeats</h1>
          <a 
            href="https://wan-dev.vercel.app/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-[10px] text-muted-foreground tracking-wider uppercase hover:text-primary transition-colors"
          >
            by WanDev
          </a>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          const isDJ = item.id === "dj";

          return (
            <motion.button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:text-foreground hover:bg-sidebar-accent/50"
                }
                ${isDJ && djMode ? "text-gradient-dj" : ""}
              `}
            >
              <item.icon className={`w-5 h-5 flex-shrink-0 ${isDJ && djMode ? "text-accent" : ""}`} />
              <span>{item.label}</span>
              {item.id === "liked" && likedSongs.length > 0 && (
                <span className="ml-auto text-xs text-muted-foreground">{likedSongs.length}</span>
              )}
              {item.id === "library" && tracks.length > 0 && (
                <span className="ml-auto text-xs text-muted-foreground">{tracks.length}</span>
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-sidebar-border">
        <a 
          href="https://wan-dev.vercel.app/" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-[10px] text-dim tracking-wider uppercase hover:text-primary transition-colors"
        >
          Developed by WanDev
        </a>
      </div>
    </aside>
  );
}

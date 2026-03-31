import { usePlayerStore } from "@/store/playerStore";
import { TrackList } from "./TrackList";
import { Sparkles, Clock, TrendingUp, Music } from "lucide-react";
import { motion } from "framer-motion";

export function HomeView() {
  const { tracks, recentlyPlayed, playCount, setActiveView } = usePlayerStore();

  // Recently added (by modifiedTime)
  const recentlyAdded = [...tracks]
    .sort((a, b) => new Date(b.modifiedTime).getTime() - new Date(a.modifiedTime).getTime())
    .slice(0, 10);

  // Most played
  const mostPlayed = [...tracks]
    .filter((t) => (playCount[t.id] || 0) > 0)
    .sort((a, b) => (playCount[b.id] || 0) - (playCount[a.id] || 0))
    .slice(0, 10);

  const quickActions = [
    { label: "AI DJ", icon: Sparkles, view: "dj" as const, gradient: "var(--gradient-dj)" },
    { label: "Recently Played", icon: Clock, view: "recent" as const, bg: "hsl(var(--secondary))" },
    { label: "Most Played", icon: TrendingUp, view: "library" as const, bg: "hsl(var(--muted))" },
    { label: "All Songs", icon: Music, view: "library" as const, bg: "hsl(var(--secondary))" },
  ];

  return (
    <div className="space-y-10">
      {/* Greeting */}
      <div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">
          {getGreeting()}
        </h1>
        <p className="text-muted-foreground mt-1">
          {tracks.length > 0 ? `${tracks.length} tracks in your library` : "Connect Google Drive to get started"}
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quickActions.map((action) => (
          <motion.button
            key={action.label}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setActiveView(action.view)}
            className="flex items-center gap-3 p-4 rounded-xl hover:brightness-110 transition-all"
            style={{ background: action.gradient || action.bg }}
          >
            <action.icon className="w-5 h-5 text-foreground" />
            <span className="font-medium text-sm text-foreground">{action.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Explore Libraries */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">Explore Libraries</h2>
            <p className="text-sm text-dim">Browse by folder</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {["Exclusive Audio", "Mixtapes", "Mono League", "House Afrika Session", "Number 16", "2026"].map((album) => {
            const albumTracks = tracks.filter(t => t.album === album).slice(0, 4);
            if (albumTracks.length === 0) return null;
            
            return (
              <div 
                key={album}
                className="bg-card/50 rounded-2xl p-5 border border-white/5 hover:border-primary/20 transition-all group"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
                    {album}
                  </h3>
                  <span className="text-xs text-dim">{tracks.filter(t => t.album === album).length} tracks</span>
                </div>
                <div className="space-y-2">
                  {albumTracks.map((track) => (
                    <div key={track.id} className="flex items-center gap-3 text-sm text-muted-foreground">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                      <span className="truncate">{track.title}</span>
                    </div>
                  ))}
                  {tracks.filter(t => t.album === album).length > 4 && (
                    <p className="text-[10px] text-dim italic pt-1">+ more...</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recently Added */}
      {recentlyAdded.length > 0 && (
        <TrackList
          tracks={recentlyAdded}
          title="Recently Added"
          subtitle="Fresh additions to your library"
        />
      )}

      {/* Most Played */}
      {mostPlayed.length > 0 && (
        <TrackList
          tracks={mostPlayed}
          title="Most Played"
          subtitle="Your top tracks"
        />
      )}

      {/* Recently Played */}
      {recentlyPlayed.length > 0 && (
        <TrackList
          tracks={recentlyPlayed.slice(0, 10)}
          title="Recently Played"
          showIndex={false}
        />
      )}
    </div>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

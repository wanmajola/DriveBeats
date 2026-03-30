import { Sparkles, Play } from "lucide-react";
import { usePlayerStore } from "@/store/playerStore";
import { DJMood, moodLabels, getTracksForMood, getDJMessage } from "@/lib/djEngine";
import { motion } from "framer-motion";
import { TrackList } from "./TrackList";

export function DJView() {
  const {
    tracks, djMode, djMood, setDJMode, setDJMood,
    setQueue, setCurrentTrack, setIsPlaying, setQueueIndex, setDJMessage,
  } = usePlayerStore();

  const moods = Object.entries(moodLabels) as [DJMood, typeof moodLabels[DJMood]][];

  const startDJ = (mood: DJMood) => {
    setDJMood(mood);
    setDJMode(true);
    const djTracks = getTracksForMood(tracks, mood, 30);
    if (djTracks.length > 0) {
      setQueue(djTracks);
      setQueueIndex(0);
      setCurrentTrack(djTracks[0]);
      setIsPlaying(true);
      setDJMessage(getDJMessage(mood));
      setTimeout(() => setDJMessage(null), 6000);
    }
  };

  const djTracks = djMode ? getTracksForMood(tracks, djMood, 20) : [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl p-8 md:p-12" style={{ background: "var(--gradient-dj)" }}>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <Sparkles className="w-8 h-8 text-foreground" />
            <span className="text-xs font-semibold uppercase tracking-widest text-foreground/80">AI DJ</span>
          </div>
          <h1 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-2">
            Your Personal DJ
          </h1>
          <p className="text-foreground/70 max-w-md">
            Intelligent mixing powered by your listening patterns. Pick a mood and let the DJ take over.
          </p>
        </div>
        <div className="absolute inset-0 bg-background/30" />
      </div>

      {/* Mood Selection */}
      <div>
        <h3 className="font-display text-lg font-semibold text-foreground mb-4">Choose Your Vibe</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {moods.map(([id, mood]) => (
            <motion.button
              key={id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => startDJ(id)}
              className={`relative group p-5 rounded-xl text-left transition-colors border
                ${djMode && djMood === id
                  ? "bg-muted border-primary/30"
                  : "bg-card border-border hover:border-muted-foreground/20"
                }`}
            >
              <span className="text-2xl mb-2 block">{mood.emoji}</span>
              <h4 className="font-display font-semibold text-sm text-foreground">{mood.label}</h4>
              <p className="text-xs text-muted-foreground mt-1">{mood.description}</p>
              <Play className="absolute top-4 right-4 w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.button>
          ))}
        </div>
      </div>

      {/* DJ Queue */}
      {djMode && djTracks.length > 0 && (
        <TrackList
          tracks={djTracks}
          title={`${moodLabels[djMood].emoji} ${moodLabels[djMood].label} Mix`}
          subtitle="Curated by your AI DJ"
          showIndex
        />
      )}
    </div>
  );
}

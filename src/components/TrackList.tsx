import { Play, Pause, Heart, MoreHorizontal, Music, Clock } from "lucide-react";
import { usePlayerStore } from "@/store/playerStore";
import type { DriveTrack } from "@/lib/googleDrive";
import { motion } from "framer-motion";

interface TrackListProps {
  tracks: DriveTrack[];
  title?: string;
  subtitle?: string;
  showIndex?: boolean;
}

export function TrackList({ tracks, title, subtitle, showIndex = true }: TrackListProps) {
  const {
    currentTrack, isPlaying, setCurrentTrack, setIsPlaying,
    setQueue, setQueueIndex, likedSongs, toggleLike, playCount,
  } = usePlayerStore();

  const handlePlay = (track: DriveTrack, index: number) => {
    if (currentTrack?.id === track.id) {
      setIsPlaying(!isPlaying);
    } else {
      setQueue(tracks);
      setQueueIndex(index);
      setCurrentTrack(track);
      setIsPlaying(true);
    }
  };

  if (tracks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <Music className="w-12 h-12 mb-4 opacity-30" />
        <p className="text-sm">No tracks found</p>
      </div>
    );
  }

  return (
    <div>
      {title && (
        <div className="mb-6">
          <h2 className="font-display text-2xl font-bold text-foreground">{title}</h2>
          {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
        </div>
      )}

      {/* Header */}
      <div className="grid grid-cols-[32px_1fr_100px_40px] md:grid-cols-[32px_1fr_1fr_80px_40px] gap-4 px-4 py-2 text-xs text-muted-foreground uppercase tracking-wider border-b border-border mb-2">
        <span>#</span>
        <span>Title</span>
        <span className="hidden md:block">Album</span>
        <span className="flex items-center justify-end"><Clock className="w-3 h-3" /></span>
        <span></span>
      </div>

      {/* Tracks */}
      <div className="space-y-0.5">
        {tracks.map((track, index) => {
          const isCurrent = currentTrack?.id === track.id;
          const isLiked = likedSongs.includes(track.id);
          const plays = playCount[track.id] || 0;

          return (
            <motion.div
              key={track.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.02 }}
              onClick={() => handlePlay(track, index)}
              className={`group grid grid-cols-[32px_1fr_100px_40px] md:grid-cols-[32px_1fr_1fr_80px_40px] gap-4 px-4 py-2.5 rounded-lg cursor-pointer transition-colors
                ${isCurrent ? "bg-muted" : "hover:bg-muted/50"}`}
            >
              {/* Index / Play */}
              <div className="flex items-center justify-center">
                {isCurrent && isPlaying ? (
                  <Pause className="w-4 h-4 text-primary" />
                ) : (
                  <>
                    <span className={`text-sm group-hover:hidden ${isCurrent ? "text-primary" : "text-muted-foreground"}`}>
                      {showIndex ? index + 1 : "•"}
                    </span>
                    <Play className="w-4 h-4 hidden group-hover:block text-foreground" />
                  </>
                )}
              </div>

              {/* Title & Artist */}
              <div className="min-w-0 flex items-center gap-3">
                <div className="w-10 h-10 rounded bg-secondary flex items-center justify-center flex-shrink-0">
                  {track.thumbnailLink ? (
                    <img src={track.thumbnailLink} alt="" className="w-full h-full object-cover rounded" />
                  ) : (
                    <Music className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-medium truncate ${isCurrent ? "text-primary" : "text-foreground"}`}>
                    {track.title}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{track.artist}</p>
                </div>
              </div>

              {/* Album */}
              <span className="hidden md:flex items-center text-sm text-muted-foreground truncate">
                {track.album}
              </span>

              {/* Duration / Plays */}
              <span className="flex items-center justify-end text-xs text-muted-foreground">
                {plays > 0 ? `${plays}×` : "—"}
              </span>

              {/* Actions */}
              <div className="flex items-center justify-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLike(track.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Heart
                    className={`w-4 h-4 ${isLiked ? "text-primary fill-primary" : "text-muted-foreground hover:text-foreground"}`}
                  />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

import { useRef, useEffect, useCallback } from "react";
import {
  Play, Pause, SkipBack, SkipForward, Repeat, Repeat1,
  Shuffle, Volume2, VolumeX, Heart, ListMusic, Music
} from "lucide-react";
import { usePlayerStore } from "@/store/playerStore";
import { getStreamUrl, getAccessToken } from "@/lib/googleDrive";
import { motion, AnimatePresence } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { Visualizer } from "@/components/Visualizer";

function formatTime(seconds: number): string {
  if (!seconds || isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function Player() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const {
    currentTrack, isPlaying, progress, duration, volume,
    isShuffle, repeatMode, likedSongs,
    setIsPlaying, setProgress, setDuration, setVolume,
    toggleShuffle, cycleRepeat, toggleLike,
    playNext, playPrev, addToRecentlyPlayed, recordPlay,
    setActiveView, djMessage, setDJMessage,
    playbackError, setPlaybackError,
  } = usePlayerStore();

  const isLiked = currentTrack ? likedSongs.includes(currentTrack.id) : false;

  // Audio source management
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    setPlaybackError(null);
    const url = getStreamUrl(currentTrack.id);
    const token = getAccessToken();

    if (token) {
      // Use fetch with auth header for authorized tracks (if any)
      fetch(url, { headers: { Authorization: `Bearer ${token}` } })
        .then((res) => res.blob())
        .then((blob) => {
          const blobUrl = URL.createObjectURL(blob);
          audio.src = blobUrl;
          audio.play().catch(() => {});
          setIsPlaying(true);
          addToRecentlyPlayed(currentTrack);
          recordPlay(currentTrack.id);
        })
        .catch((err) => {
          console.error("Stream error:", err);
          setPlaybackError("Failed to load stream. Please check your connection.");
        });
    } else {
      // Direct stream for public tracks
      audio.src = url;
      audio.load();
      audio.play().catch((err) => {
        console.warn("Playback failed:", err);
      });
      setIsPlaying(true);
      addToRecentlyPlayed(currentTrack);
      recordPlay(currentTrack.id);
    }

    return () => {
      if (audio.src.startsWith("blob:")) URL.revokeObjectURL(audio.src);
    };
  }, [currentTrack?.id]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) audio.play().catch(() => {});
    else audio.pause();
  }, [isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  const handleTimeUpdate = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    setProgress(audio.currentTime);
    setDuration(audio.duration || 0);
  }, []);

  const handleSeek = useCallback((value: number[]) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value[0];
    setProgress(value[0]);
  }, []);

  const handleEnded = useCallback(() => {
    setDJMessage(null);
    playNext();
  }, [playNext]);

  const handleError = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    // For opaque responses (No CORS), we can't see the exact status, but large files
    // return HTML which causes a "NotSupportedError".
    console.error("Audio error:", audio.error);
    if (currentTrack && currentTrack.size > 100 * 1024 * 1024) {
      setPlaybackError("This mix is too large (>100MB) for direct streaming. Google Drive requires a bypass for large files.");
    } else {
      setPlaybackError("Playback failed. This file might be blocked by Google security or privacy settings.");
    }
    setIsPlaying(false);
  }, [currentTrack]);

  if (!currentTrack) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-50 h-[72px] bg-card/95 backdrop-blur-xl border-t border-border flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Select a track to start playing</p>
      </div>
    );
  }

  return (
    <>
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onError={handleError}
        onPlaying={() => setPlaybackError(null)}
        preload="auto"
      />

      {/* DJ Message overlay */}
      <AnimatePresence>
        {djMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed bottom-[80px] left-1/2 -translate-x-1/2 z-50 max-w-md px-5 py-3 rounded-xl surface-elevated border border-border shadow-2xl"
          >
            <p className="text-sm text-gradient-dj font-medium italic">🎧 {djMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Message overlay */}
      <AnimatePresence>
        {playbackError && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed bottom-[80px] left-1/2 -translate-x-1/2 z-50 max-w-md px-5 py-3 rounded-xl bg-destructive/90 backdrop-blur-md border border-destructive-foreground/20 shadow-2xl text-center"
          >
            <p className="text-xs font-semibold uppercase tracking-wider mb-1 text-white">Playback Error</p>
            <p className="text-sm text-white/90">{playbackError}</p>
            {playbackError.includes("large") && (
              <a 
                href={`https://docs.google.com/uc?export=download&id=${currentTrack.id}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="mt-2 inline-block text-[10px] underline underline-offset-2 hover:text-white"
              >
                Open in Drive to authorize
              </a>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-0 left-0 right-0 z-50 h-[72px] md:h-[80px] bg-card/95 backdrop-blur-xl border-t border-border">
        <div className="h-full max-w-screen-2xl mx-auto flex items-center px-3 md:px-6 gap-3 md:gap-6">
          {/* Track info */}
          <div className="flex items-center gap-3 min-w-0 w-1/4 md:w-1/3">
            <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden">
              {currentTrack.thumbnailLink ? (
                <img src={currentTrack.thumbnailLink} alt="" className="w-full h-full object-cover" />
              ) : (
                <Music className="w-5 h-5 text-muted-foreground" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{currentTrack.title}</p>
              <p className="text-xs text-muted-foreground truncate">{currentTrack.artist}</p>
            </div>
            <button
              onClick={() => toggleLike(currentTrack.id)}
              className="hidden md:block flex-shrink-0 ml-2"
            >
              <Heart
                className={`w-4 h-4 transition-colors ${isLiked ? "text-primary fill-primary" : "text-muted-foreground hover:text-foreground"}`}
              />
            </button>
          </div>

          {/* Controls */}
          <div className="flex-1 flex flex-col items-center gap-1 max-w-xl">
            <div className="flex items-center gap-3 md:gap-5">
              <button onClick={toggleShuffle} className="hidden md:block">
                <Shuffle className={`w-4 h-4 ${isShuffle ? "text-primary" : "text-muted-foreground hover:text-foreground"}`} />
              </button>
              <button onClick={playPrev}>
                <SkipBack className="w-5 h-5 text-foreground hover:text-primary transition-colors" />
              </button>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-9 h-9 rounded-full bg-foreground flex items-center justify-center hover:scale-105 transition-transform"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 text-background" />
                ) : (
                  <Play className="w-4 h-4 text-background ml-0.5" />
                )}
              </motion.button>
              <button onClick={playNext}>
                <SkipForward className="w-5 h-5 text-foreground hover:text-primary transition-colors" />
              </button>
              <button onClick={cycleRepeat} className="hidden md:block">
                {repeatMode === "one" ? (
                  <Repeat1 className="w-4 h-4 text-primary" />
                ) : (
                  <Repeat className={`w-4 h-4 ${repeatMode === "all" ? "text-primary" : "text-muted-foreground hover:text-foreground"}`} />
                )}
              </button>
            </div>

            {/* Progress */}
            <div className="w-full flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground w-8 text-right">{formatTime(progress)}</span>
              <Slider
                value={[progress]}
                max={duration || 100}
                step={0.1}
                onValueChange={handleSeek}
                className="flex-1"
              />
              <span className="text-[10px] text-muted-foreground w-8">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right controls */}
          <div className="hidden md:flex items-center gap-3 w-1/4 justify-end">
            <Visualizer isPlaying={isPlaying} />
            <button onClick={() => setActiveView("queue")}>
              <ListMusic className="w-4 h-4 text-muted-foreground hover:text-foreground transition-colors" />
            </button>
            <button onClick={() => setVolume(volume === 0 ? 0.7 : 0)}>
              {volume === 0 ? (
                <VolumeX className="w-4 h-4 text-muted-foreground" />
              ) : (
                <Volume2 className="w-4 h-4 text-muted-foreground hover:text-foreground" />
              )}
            </button>
            <Slider
              value={[volume]}
              max={1}
              step={0.01}
              onValueChange={(v) => setVolume(v[0])}
              className="w-24"
            />
          </div>
        </div>
      </div>
    </>
  );
}

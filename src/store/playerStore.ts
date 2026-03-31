import { create } from "zustand";
import type { DriveTrack } from "@/lib/googleDrive";
import type { DJMood } from "@/lib/djEngine";

interface PlayerState {
  // Auth
  isAuthenticated: boolean;
  setAuthenticated: (val: boolean) => void;

  // Library
  tracks: DriveTrack[];
  setTracks: (tracks: DriveTrack[]) => void;
  isLoadingTracks: boolean;
  setLoadingTracks: (val: boolean) => void;

  // Playback
  currentTrack: DriveTrack | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  volume: number;
  isShuffle: boolean;
  repeatMode: "off" | "all" | "one";
  crossfadeDuration: number;

  setCurrentTrack: (track: DriveTrack | null) => void;
  setIsPlaying: (val: boolean) => void;
  setProgress: (val: number) => void;
  setDuration: (val: number) => void;
  setVolume: (val: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setCrossfadeDuration: (val: number) => void;

  // Queue
  queue: DriveTrack[];
  queueIndex: number;
  setQueue: (tracks: DriveTrack[]) => void;
  setQueueIndex: (index: number) => void;
  addToQueue: (track: DriveTrack) => void;
  removeFromQueue: (index: number) => void;
  playNext: () => void;
  playPrev: () => void;

  // History
  recentlyPlayed: DriveTrack[];
  addToRecentlyPlayed: (track: DriveTrack) => void;
  likedSongs: string[];
  toggleLike: (trackId: string) => void;
  skipCount: Record<string, number>;
  recordSkip: (trackId: string) => void;
  playCount: Record<string, number>;
  recordPlay: (trackId: string) => void;

  // DJ
  djMode: boolean;
  djMood: DJMood;
  djMessage: string | null;
  setDJMode: (val: boolean) => void;
  setDJMood: (mood: DJMood) => void;
  setDJMessage: (msg: string | null) => void;

  // UI
  activeView: "home" | "library" | "liked" | "recent" | "dj" | "search" | "queue" | "playlist";
  setActiveView: (view: PlayerState["activeView"]) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  showMobilePlayer: boolean;
  setShowMobilePlayer: (val: boolean) => void;
  playbackError: string | null;
  setPlaybackError: (err: string | null) => void;
}

// Load persisted state
const loadPersistedState = () => {
  try {
    const volume = parseFloat(localStorage.getItem("player_volume") || "0.7");
    const likedSongs = JSON.parse(localStorage.getItem("liked_songs") || "[]");
    const playCount = JSON.parse(localStorage.getItem("play_count") || "{}");
    const skipCount = JSON.parse(localStorage.getItem("skip_count") || "{}");
    const lastTrackId = localStorage.getItem("last_track_id");
    return { volume, likedSongs, playCount, skipCount, lastTrackId };
  } catch {
    return { volume: 0.7, likedSongs: [], playCount: {}, skipCount: {}, lastTrackId: null };
  }
};

const persisted = loadPersistedState();

export const usePlayerStore = create<PlayerState>((set, get) => ({
  isAuthenticated: true,
  setAuthenticated: (val) => set({ isAuthenticated: val }),

  tracks: [],
  setTracks: (tracks) => set({ tracks }),
  isLoadingTracks: false,
  setLoadingTracks: (val) => set({ isLoadingTracks: val }),

  currentTrack: null,
  isPlaying: false,
  progress: 0,
  duration: 0,
  volume: persisted.volume,
  isShuffle: false,
  repeatMode: "off",
  crossfadeDuration: 3,

  setCurrentTrack: (track) => {
    set({ currentTrack: track });
    if (track) localStorage.setItem("last_track_id", track.id);
  },
  setIsPlaying: (val) => set({ isPlaying: val }),
  setProgress: (val) => set({ progress: val }),
  setDuration: (val) => set({ duration: val }),
  setVolume: (val) => {
    set({ volume: val });
    localStorage.setItem("player_volume", String(val));
  },
  toggleShuffle: () => set((s) => ({ isShuffle: !s.isShuffle })),
  cycleRepeat: () =>
    set((s) => ({
      repeatMode: s.repeatMode === "off" ? "all" : s.repeatMode === "all" ? "one" : "off",
    })),
  setCrossfadeDuration: (val) => set({ crossfadeDuration: val }),

  queue: [],
  queueIndex: -1,
  setQueue: (tracks) => set({ queue: tracks, queueIndex: 0 }),
  setQueueIndex: (index) => set({ queueIndex: index }),
  addToQueue: (track) => set((s) => ({ queue: [...s.queue, track] })),
  removeFromQueue: (index) =>
    set((s) => ({
      queue: s.queue.filter((_, i) => i !== index),
      queueIndex: index < s.queueIndex ? s.queueIndex - 1 : s.queueIndex,
    })),

  playNext: () => {
    const { queue, queueIndex, isShuffle, repeatMode } = get();
    if (queue.length === 0) return;

    let nextIndex: number;
    if (repeatMode === "one") {
      nextIndex = queueIndex;
    } else if (isShuffle) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else {
      nextIndex = queueIndex + 1;
      if (nextIndex >= queue.length) {
        if (repeatMode === "all") nextIndex = 0;
        else return;
      }
    }

    set({ queueIndex: nextIndex, currentTrack: queue[nextIndex], isPlaying: true, progress: 0 });
  },

  playPrev: () => {
    const { queue, queueIndex, progress } = get();
    if (progress > 3) {
      set({ progress: 0 });
      return;
    }
    if (queue.length === 0) return;
    const prevIndex = Math.max(0, queueIndex - 1);
    set({ queueIndex: prevIndex, currentTrack: queue[prevIndex], isPlaying: true, progress: 0 });
  },

  recentlyPlayed: [],
  addToRecentlyPlayed: (track) =>
    set((s) => ({
      recentlyPlayed: [track, ...s.recentlyPlayed.filter((t) => t.id !== track.id)].slice(0, 50),
    })),
  likedSongs: persisted.likedSongs,
  toggleLike: (trackId) =>
    set((s) => {
      const newLiked = s.likedSongs.includes(trackId)
        ? s.likedSongs.filter((id) => id !== trackId)
        : [...s.likedSongs, trackId];
      localStorage.setItem("liked_songs", JSON.stringify(newLiked));
      return { likedSongs: newLiked };
    }),
  skipCount: persisted.skipCount,
  recordSkip: (trackId) =>
    set((s) => {
      const newSkips = { ...s.skipCount, [trackId]: (s.skipCount[trackId] || 0) + 1 };
      localStorage.setItem("skip_count", JSON.stringify(newSkips));
      return { skipCount: newSkips };
    }),
  playCount: persisted.playCount,
  recordPlay: (trackId) =>
    set((s) => {
      const newPlays = { ...s.playCount, [trackId]: (s.playCount[trackId] || 0) + 1 };
      localStorage.setItem("play_count", JSON.stringify(newPlays));
      return { playCount: newPlays };
    }),

  djMode: false,
  djMood: "late-night",
  djMessage: null,
  setDJMode: (val) => set({ djMode: val }),
  setDJMood: (mood) => set({ djMood: mood }),
  setDJMessage: (msg) => set({ djMessage: msg }),

  activeView: "home",
  setActiveView: (view) => set({ activeView: view }),
  searchQuery: "",
  setSearchQuery: (q) => set({ searchQuery: q }),
  showMobilePlayer: false,
  setShowMobilePlayer: (val: boolean) => set({ showMobilePlayer: val }),
  playbackError: null,
  setPlaybackError: (err) => set({ playbackError: err }),
}));

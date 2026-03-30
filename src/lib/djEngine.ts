import type { DriveTrack } from "./googleDrive";

export type DJMood =
  | "deep-focus"
  | "late-night"
  | "gym-energy"
  | "coding-session"
  | "sunday-chill"
  | "random-discovery";

export interface DJMessage {
  text: string;
  mood: DJMood;
}

const moodKeywords: Record<DJMood, string[]> = {
  "deep-focus": ["ambient", "focus", "calm", "piano", "meditation", "study", "instrumental", "lo-fi", "lofi"],
  "late-night": ["amapiano", "deep house", "soulful", "night", "chill", "groove", "jazz", "soul", "late"],
  "gym-energy": ["gym", "workout", "energy", "bass", "edm", "hype", "power", "intense", "pump"],
  "coding-session": ["electronic", "techno", "synth", "code", "hack", "cyber", "minimal", "beat", "instrumental"],
  "sunday-chill": ["chill", "sunday", "relax", "acoustic", "mellow", "easy", "soft", "gentle", "morning"],
  "random-discovery": [],
};

const djMessages: Record<DJMood, string[]> = {
  "deep-focus": [
    "Locking in that deep focus energy. Let this one carry you through the next sprint.",
    "Nothing but pure concentration vibes. Your flow state starts now.",
    "Clearing the mental noise with something smooth and minimal.",
    "Zone in. This next track is built for deep work.",
  ],
  "late-night": [
    "Keeping the soulful deep-house energy going, here's something smoother from your late-night collection.",
    "The city sleeps but the groove doesn't. Let this one wash over you.",
    "Late night sessions hit different with the right soundtrack. This is it.",
    "Midnight vibes only. Let the bassline do the talking.",
  ],
  "gym-energy": [
    "Time to push harder. This beat doesn't know the meaning of quit.",
    "Energy levels about to go through the roof. You ready?",
    "No breaks, no excuses. Let this track fuel the next set.",
    "Maximum intensity incoming. Let's go.",
  ],
  "coding-session": [
    "Algorithm-friendly beats incoming. Your IDE is about to thank you.",
    "Clean code, clean beats. Here's your next compile soundtrack.",
    "Synth waves to ride while you refactor. Let it flow.",
    "Debugging feels smoother with this in your ears. Trust the process.",
  ],
  "sunday-chill": [
    "No rush, no stress. Just easy listening for a perfect day.",
    "Let this one slow things down. You've earned the rest.",
    "Sunday mornings were made for tracks like this. Enjoy.",
    "Breathe in, breathe out. This vibe is yours.",
  ],
  "random-discovery": [
    "Here's something you might not expect. Keep an open mind.",
    "Shuffling through the vault. Let's see what hidden gems surface.",
    "Discovery mode activated. Every track is a surprise.",
    "Your library is deeper than you think. Check this one out.",
  ],
};

function scoreTrackForMood(track: DriveTrack, mood: DJMood): number {
  if (mood === "random-discovery") return Math.random();
  
  const keywords = moodKeywords[mood];
  const searchText = `${track.name} ${track.title} ${track.artist} ${track.album}`.toLowerCase();
  
  let score = Math.random() * 0.3; // Base randomness
  for (const kw of keywords) {
    if (searchText.includes(kw)) {
      score += 1;
    }
  }
  return score;
}

export function getTracksForMood(tracks: DriveTrack[], mood: DJMood, count: number = 20): DriveTrack[] {
  const scored = tracks.map((t) => ({ track: t, score: scoreTrackForMood(t, mood) }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, count).map((s) => s.track);
}

export function getDJMessage(mood: DJMood): string {
  const messages = djMessages[mood];
  return messages[Math.floor(Math.random() * messages.length)];
}

export function shouldShowDJMessage(trackIndex: number): boolean {
  // Show DJ message every 3-5 tracks
  return trackIndex > 0 && trackIndex % (3 + Math.floor(Math.random() * 3)) === 0;
}

export function suggestNextTracks(
  allTracks: DriveTrack[],
  currentTrack: DriveTrack | null,
  recentlyPlayed: string[],
  count: number = 5
): DriveTrack[] {
  if (!currentTrack) return allTracks.slice(0, count);
  
  const available = allTracks.filter((t) => !recentlyPlayed.includes(t.id) && t.id !== currentTrack.id);
  
  // Score by similarity (same artist gets boost, similar name patterns get boost)
  const scored = available.map((t) => {
    let score = Math.random() * 0.5;
    if (t.artist === currentTrack.artist) score += 0.5; // Don't repeat same artist too much
    // Slight penalty for same artist to add variety
    if (t.artist === currentTrack.artist && recentlyPlayed.length > 2) score -= 0.3;
    return { track: t, score };
  });
  
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, count).map((s) => s.track);
}

export const moodLabels: Record<DJMood, { label: string; emoji: string; description: string }> = {
  "deep-focus": { label: "Deep Focus", emoji: "🎯", description: "Ambient & minimal for concentration" },
  "late-night": { label: "Late Night Amapiano", emoji: "🌙", description: "Soulful deep house & groove" },
  "gym-energy": { label: "Gym Energy", emoji: "💪", description: "High intensity workout beats" },
  "coding-session": { label: "Coding Session", emoji: "💻", description: "Electronic beats for building" },
  "sunday-chill": { label: "Sunday Chill", emoji: "☀️", description: "Easy listening, no stress" },
  "random-discovery": { label: "Random Discovery", emoji: "🎲", description: "Surprise me with anything" },
};

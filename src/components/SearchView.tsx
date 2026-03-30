import { Search } from "lucide-react";
import { usePlayerStore } from "@/store/playerStore";
import { TrackList } from "./TrackList";
import { Input } from "@/components/ui/input";
import { useMemo } from "react";

export function SearchView() {
  const { tracks, searchQuery, setSearchQuery } = usePlayerStore();

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return tracks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q)
    );
  }, [tracks, searchQuery]);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold text-foreground">Search</h1>

      <div className="relative max-w-lg">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search songs, artists, albums..."
          className="pl-11 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
        />
      </div>

      {searchQuery.trim() ? (
        <TrackList
          tracks={filtered}
          title={`Results for "${searchQuery}"`}
          subtitle={`${filtered.length} tracks found`}
        />
      ) : (
        <div className="text-center py-20 text-muted-foreground">
          <Search className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p>Search your entire library</p>
        </div>
      )}
    </div>
  );
}

import { usePlayerStore } from "@/store/playerStore";
import { TrackList } from "./TrackList";
import { ListMusic } from "lucide-react";

export function QueueView() {
  const { queue, queueIndex, currentTrack } = usePlayerStore();

  const upcoming = queue.slice(queueIndex + 1);

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-bold text-foreground">Queue</h1>

      {currentTrack && (
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Now Playing</h3>
          <TrackList tracks={[currentTrack]} showIndex={false} />
        </div>
      )}

      {upcoming.length > 0 ? (
        <TrackList
          tracks={upcoming}
          title="Next Up"
          subtitle={`${upcoming.length} tracks in queue`}
        />
      ) : (
        <div className="text-center py-16 text-muted-foreground">
          <ListMusic className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p className="text-sm">Queue is empty</p>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect, useCallback } from "react";
import { usePlayerStore } from "@/store/playerStore";
import {
  getClientId, loadGapiScript, loadGisScript,
  initGapi, initTokenClient, requestAccessToken, listAudioFiles,
} from "@/lib/googleDrive";
import { Sidebar } from "@/components/Sidebar";
import { MobileNav } from "@/components/MobileNav";
import { Player } from "@/components/Player";
import { HomeView } from "@/components/HomeView";
import { SearchView } from "@/components/SearchView";
import { TrackList } from "@/components/TrackList";
import { DJView } from "@/components/DJView";
import { QueueView } from "@/components/QueueView";
import { SetupScreen } from "@/components/SetupScreen";
import { LoginScreen } from "@/components/LoginScreen";
import { Loader2 } from "lucide-react";

const Index = () => {
  const {
    isAuthenticated, setAuthenticated,
    tracks, setTracks, isLoadingTracks, setLoadingTracks,
    activeView, likedSongs, recentlyPlayed,
  } = usePlayerStore();

  const [needsSetup, setNeedsSetup] = useState(!getClientId());
  const [loginLoading, setLoginLoading] = useState(false);
  const [apisReady, setApisReady] = useState(false);

  // Load Google APIs on mount
  useEffect(() => {
    if (needsSetup) return;
    let cancelled = false;

    const loadApis = async () => {
      try {
        await Promise.all([loadGapiScript(), loadGisScript()]);
        await initGapi();
        if (!cancelled) setApisReady(true);
      } catch (err) {
        console.error("Failed to load Google APIs:", err);
      }
    };

    loadApis();
    return () => { cancelled = true; };
  }, [needsSetup]);

  // Init token client when APIs are ready
  useEffect(() => {
    if (!apisReady || needsSetup) return;

    initTokenClient(
      async () => {
        setAuthenticated(true);
        setLoginLoading(false);
        await loadTracks();
      },
      (err) => {
        console.error("Auth error:", err);
        setLoginLoading(false);
      }
    );
  }, [apisReady, needsSetup]);

  const loadTracks = useCallback(async () => {
    setLoadingTracks(true);
    try {
      const files = await listAudioFiles();
      setTracks(files);
    } catch (err) {
      console.error("Failed to load tracks:", err);
    }
    setLoadingTracks(false);
  }, []);

  const handleLogin = () => {
    setLoginLoading(true);
    try {
      requestAccessToken();
    } catch {
      setLoginLoading(false);
    }
  };

  // Setup screen
  if (needsSetup) {
    return <SetupScreen onComplete={() => setNeedsSetup(false)} />;
  }

  // Login screen
  if (!isAuthenticated) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        onSetup={() => setNeedsSetup(true)}
        loading={loginLoading}
      />
    );
  }

  // Loading tracks
  if (isLoadingTracks && tracks.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your music library...</p>
        </div>
      </div>
    );
  }

  // Liked songs
  const likedTracks = tracks.filter((t) => likedSongs.includes(t.id));

  const renderView = () => {
    switch (activeView) {
      case "home":
        return <HomeView />;
      case "search":
        return <SearchView />;
      case "library":
        return <TrackList tracks={tracks} title="Your Library" subtitle={`${tracks.length} tracks`} />;
      case "liked":
        return <TrackList tracks={likedTracks} title="Liked Songs" subtitle={`${likedTracks.length} liked tracks`} />;
      case "recent":
        return <TrackList tracks={recentlyPlayed} title="Recently Played" showIndex={false} />;
      case "dj":
        return <DJView />;
      case "queue":
        return <QueueView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <main className="flex-1 overflow-y-auto pb-[140px] md:pb-[100px] scrollbar-thin">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-6 md:py-10">
          {renderView()}
        </div>
      </main>
      <MobileNav />
      <Player />
    </div>
  );
};

export default Index;

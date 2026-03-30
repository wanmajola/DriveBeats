import { useState } from "react";
import { Music2, Key, ExternalLink } from "lucide-react";
import { setClientId } from "@/lib/googleDrive";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

interface SetupScreenProps {
  onComplete: () => void;
}

export function SetupScreen({ onComplete }: SetupScreenProps) {
  const [clientId, setClientIdState] = useState("");

  const handleSubmit = () => {
    if (!clientId.trim()) return;
    setClientId(clientId.trim());
    onComplete();
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full space-y-8"
      >
        {/* Logo */}
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
            <Music2 className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground">DriveBeats</h1>
          <p className="text-muted-foreground mt-2">Your personal music player powered by Google Drive</p>
          <p className="text-xs text-dim mt-1">Developed by WanDev</p>
        </div>

        {/* Setup */}
        <div className="bg-card rounded-2xl p-6 border border-border space-y-5">
          <div className="flex items-center gap-3">
            <Key className="w-5 h-5 text-primary" />
            <h2 className="font-display font-semibold text-foreground">Connect to Google</h2>
          </div>

          <p className="text-sm text-muted-foreground">
            Enter your Google OAuth 2.0 Client ID to access your Drive music library.
          </p>

          <div className="space-y-3">
            <Input
              value={clientId}
              onChange={(e) => setClientIdState(e.target.value)}
              placeholder="your-client-id.apps.googleusercontent.com"
              className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
            />

            <Button
              onClick={handleSubmit}
              disabled={!clientId.trim()}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Continue
            </Button>
          </div>

          <div className="pt-3 border-t border-border">
            <a
              href="https://console.cloud.google.com/apis/credentials"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Get your Client ID from Google Cloud Console
            </a>
            <ul className="mt-3 space-y-1 text-xs text-dim">
              <li>1. Create a project in Google Cloud Console</li>
              <li>2. Enable Google Drive API</li>
              <li>3. Create OAuth 2.0 Client ID (Web application)</li>
              <li>4. Add your app URL as authorized origin & redirect URI</li>
              <li>5. Copy the Client ID and paste above</li>
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

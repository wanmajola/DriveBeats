import { useState } from "react";
import { Music2, LogIn, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface LoginScreenProps {
  onLogin: () => void;
  onSetup: () => void;
  loading?: boolean;
}

export function LoginScreen({ onLogin, onSetup, loading }: LoginScreenProps) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-sm w-full text-center space-y-8"
      >
        <div>
          <motion.div
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="w-24 h-24 rounded-3xl bg-card flex items-center justify-center mx-auto mb-6 glow-primary border border-white/10 overflow-hidden"
          >
            <img src="/logo.png" alt="DriveBeats" className="w-full h-full object-cover" />
          </motion.div>
          <h1 className="font-display text-4xl font-bold text-foreground">DriveBeats</h1>
          <p className="text-muted-foreground mt-2">Stream your Google Drive music library</p>
        </div>

        <Button
          onClick={onLogin}
          disabled={loading}
          size="lg"
          className="w-full bg-foreground text-background hover:bg-foreground/90 font-semibold"
        >
          <LogIn className="w-5 h-5 mr-2" />
          {loading ? "Connecting..." : "Sign in with Google"}
        </Button>

        <button
          onClick={onSetup}
          className="flex items-center gap-2 mx-auto text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <Settings className="w-3 h-3" />
          Change API credentials
        </button>

        <a 
          href="https://wan-dev.vercel.app/" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-[10px] text-dim hover:text-primary transition-colors uppercase tracking-widest"
        >
          Developed by WanDev
        </a>
      </motion.div>
    </div>
  );
}

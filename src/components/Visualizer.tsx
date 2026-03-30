import { motion } from "framer-motion";

export function Visualizer({ isPlaying }: { isPlaying: boolean }) {
  const bars = [0.6, 1, 0.4, 0.8, 0.5];
  
  return (
    <div className="flex items-end gap-[2px] h-4">
      {bars.map((height, i) => (
        <motion.div
          key={i}
          className="w-[3px] rounded-full bg-primary"
          animate={
            isPlaying
              ? {
                  height: [`${height * 4}px`, `${height * 16}px`, `${height * 4}px`],
                }
              : { height: "4px" }
          }
          transition={
            isPlaying
              ? {
                  duration: 0.4 + i * 0.1,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.2 }
          }
        />
      ))}
    </div>
  );
}

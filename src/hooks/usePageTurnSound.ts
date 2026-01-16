import { useRef, useCallback, useEffect } from "react";

const usePageTurnSound = (enabled: boolean = true) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create audio element on mount with multiple sound sources
    // We'll use a paper rustle/page turn sound
    audioRef.current = new Audio("/page-turn.mp3");
    audioRef.current.volume = 0.4;
    audioRef.current.preload = "auto";

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const playPageTurn = useCallback(() => {
    if (!enabled || !audioRef.current) return;

    try {
      // Reset to beginning
      audioRef.current.currentTime = 0;

      // Add slight variation to make it more natural
      const variation = 0.9 + Math.random() * 0.2; // 0.9 to 1.1
      audioRef.current.playbackRate = variation;

      // Play with smooth fade in
      audioRef.current.volume = 0;
      audioRef.current
        .play()
        .then(() => {
          if (!audioRef.current) return;

          // Smooth fade in
          let volume = 0;
          const fadeIn = setInterval(() => {
            if (!audioRef.current) {
              clearInterval(fadeIn);
              return;
            }

            volume += 0.08;
            if (volume >= 0.4) {
              audioRef.current.volume = 0.4;
              clearInterval(fadeIn);
            } else {
              audioRef.current.volume = volume;
            }
          }, 20);
        })
        .catch(() => {
          // Ignore autoplay restrictions
        });
    } catch (error) {
      // Silently fail if audio doesn't work
      console.log("Audio playback failed:", error);
    }
  }, [enabled]);

  return { playPageTurn };
};

export default usePageTurnSound;

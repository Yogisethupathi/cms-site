import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from "react";
import { MUSIC_TRACKS } from "../config/musicTracks.js";

const MusicPlayerContext = createContext(null);

const STORAGE_KEYS = {
  VOLUME: "cms_admin_music_volume",
  TRACK_INDEX: "cms_admin_music_track_idx",
};

export function MusicPlayerProvider({ children }) {
  // Volume from 0.0 to 1.0 (defaults to 0.55 as shown in reference)
  const [volume, setVolumeState] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.VOLUME);
      if (stored !== null) {
        const val = parseFloat(stored);
        if (!isNaN(val) && val >= 0 && val <= 1) return val;
      }
    } catch (e) {}
    return 0.55;
  });

  // Track index (defaults to 0: first available track)
  const [trackIndex, setTrackIndexState] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.TRACK_INDEX);
      if (stored !== null) {
        const val = parseInt(stored, 10);
        if (!isNaN(val) && val >= 0 && val < MUSIC_TRACKS.length) return val;
      }
    } catch (e) {}
    return 0;
  });

  // Autoplay enabled: starts playing automatically when user visits
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  const audioRef = useRef(null);
  const isPlayingRef = useRef(false);
  const isUserPausedRef = useRef(false);

  const currentTrack = MUSIC_TRACKS[trackIndex] || MUSIC_TRACKS[0];

  // Initialize and bind audio element with automatic playback
  useEffect(() => {
    const audio = new Audio();
    audio.preload = "auto";
    audio.loop = true;
    audio.volume = volume;
    audio.src = currentTrack.src;
    audioRef.current = audio;

    const handleWaiting = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);
    const handlePlaying = () => {
      setIsPlaying(true);
      setIsLoading(false);
      setHasError(false);
      isPlayingRef.current = true;
    };
    const handlePause = () => {
      setIsPlaying(false);
      isPlayingRef.current = false;
    };
    const handleError = (e) => {
      console.warn("[MusicPlayer] Audio loading/playback error:", e);
      setIsPlaying(false);
      setIsLoading(false);
      setHasError(true);
      isPlayingRef.current = false;
    };

    audio.addEventListener("waiting", handleWaiting);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("playing", handlePlaying);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("error", handleError);

    // ─────────────────────────────────────────────────────────────
    // AUTOMATIC PLAYBACK (Autoplay with one-time interaction fallback)
    // ─────────────────────────────────────────────────────────────
    const onFirstInteraction = () => {
      if (audioRef.current && !isPlayingRef.current && !isUserPausedRef.current) {
        audioRef.current.play().catch(() => {});
      }
      cleanupInteractionListeners();
    };

    const cleanupInteractionListeners = () => {
      window.removeEventListener("pointerdown", onFirstInteraction);
      window.removeEventListener("click", onFirstInteraction);
      window.removeEventListener("keydown", onFirstInteraction);
      window.removeEventListener("touchstart", onFirstInteraction);
      window.removeEventListener("scroll", onFirstInteraction);
    };

    // Try immediate autoplay
    audio.play().catch((err) => {
      // Browser autoplay policy requires user gesture — listen for first gesture
      window.addEventListener("pointerdown", onFirstInteraction, { once: true, passive: true });
      window.addEventListener("click", onFirstInteraction, { once: true, passive: true });
      window.addEventListener("keydown", onFirstInteraction, { once: true, passive: true });
      window.addEventListener("touchstart", onFirstInteraction, { once: true, passive: true });
      window.addEventListener("scroll", onFirstInteraction, { once: true, passive: true });
    });

    return () => {
      cleanupInteractionListeners();
      audio.removeEventListener("waiting", handleWaiting);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("playing", handlePlaying);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("error", handleError);
      audio.pause();
      audio.src = "";
    };
  }, []);

  // Update volume
  const setVolume = useCallback((newVol) => {
    const clamped = Math.max(0, Math.min(1, newVol));
    setVolumeState(clamped);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
    try {
      localStorage.setItem(STORAGE_KEYS.VOLUME, clamped.toString());
    } catch (e) {}
  }, []);

  // Change Track helper
  const changeTrack = useCallback((index, shouldAutoPlay = null) => {
    if (index < 0 || index >= MUSIC_TRACKS.length) return;
    const targetTrack = MUSIC_TRACKS[index];
    const willPlay = shouldAutoPlay !== null ? shouldAutoPlay : isPlayingRef.current;

    setTrackIndexState(index);
    setHasError(false);
    try {
      localStorage.setItem(STORAGE_KEYS.TRACK_INDEX, index.toString());
    } catch (e) {}

    const audio = audioRef.current;
    if (audio) {
      const wasPlaying = !audio.paused;
      audio.pause();
      audio.src = targetTrack.src;
      audio.currentTime = 0;
      audio.load();

      if (willPlay || wasPlaying) {
        setIsLoading(true);
        audio.play().catch((err) => {
          console.warn("[MusicPlayer] Play after track switch interrupted:", err);
          setIsPlaying(false);
          setIsLoading(false);
        });
      }
    }
  }, []);

  // Play
  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    isUserPausedRef.current = false;
    setIsLoading(true);
    setHasError(false);
    audio.play().catch((err) => {
      console.warn("[MusicPlayer] Play failed:", err);
      setIsPlaying(false);
      setIsLoading(false);
    });
  }, []);

  // Pause ("Turn off")
  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    isUserPausedRef.current = true;
    audio.pause();
    setIsPlaying(false);
  }, []);

  // Toggle play/pause
  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, play, pause]);

  // Next Track
  const nextTrack = useCallback(() => {
    const nextIdx = (trackIndex + 1) % MUSIC_TRACKS.length;
    changeTrack(nextIdx);
  }, [trackIndex, changeTrack]);

  // Previous Track
  const prevTrack = useCallback(() => {
    const prevIdx = (trackIndex - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    changeTrack(prevIdx);
  }, [trackIndex, changeTrack]);

  const value = {
    tracks: MUSIC_TRACKS,
    currentTrack,
    trackIndex,
    isPlaying,
    isLoading,
    hasError,
    volume,
    setVolume,
    play,
    pause,
    togglePlay,
    nextTrack,
    prevTrack,
    selectTrack: changeTrack,
  };

  return (
    <MusicPlayerContext.Provider value={value}>
      {children}
    </MusicPlayerContext.Provider>
  );
}

export function useMusicPlayer() {
  const context = useContext(MusicPlayerContext);
  if (!context) {
    throw new Error("useMusicPlayer must be used within a MusicPlayerProvider");
  }
  return context;
}

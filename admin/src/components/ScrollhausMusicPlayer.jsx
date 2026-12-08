import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Play, Pause, SkipBack, SkipForward, Music } from "lucide-react";
import { useMusicPlayer } from "../context/MusicPlayerContext.jsx";

export default function ScrollhausMusicPlayer() {
  const {
    tracks,
    currentTrack,
    trackIndex,
    isPlaying,
    isLoading,
    hasError,
    volume,
    setVolume,
    togglePlay,
    nextTrack,
    prevTrack,
    selectTrack,
  } = useMusicPlayer();

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handlePointerDown);
      document.addEventListener("touchstart", handlePointerDown);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const volumePercent = Math.round(volume * 100);

  // Dynamic linear-gradient for the volume slider track
  const sliderBackground = `linear-gradient(to right, #0f172a 0%, #334155 ${volumePercent}%, #e2e8f0 ${volumePercent}%, #e2e8f0 100%)`;

  return (
    <div className="relative inline-block text-left" ref={containerRef}>
      {/* ─────────────────────────────────────────────────────────────
          1. TOP NAVIGATION MUSIC CONTROL (Reference Pill)
         ───────────────────────────────────────────────────────────── */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Toggle background music player"
        className={`group flex items-center h-7 px-2.5 rounded-full bg-white border transition-all duration-200 cursor-pointer shadow-xs ${
          isOpen
            ? "border-slate-400 ring-2 ring-slate-900/10"
            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
        }`}
        title={isPlaying ? `Playing: "${currentTrack.title}"` : "Music paused — click to open player"}
      >
        {/* Equalizer Bars */}
        <div className="flex items-end gap-[2.5px] h-3.5 w-4 justify-center" aria-hidden="true">
          <span
            className={`sh-eq-bar sh-bar-1 ${!isPlaying ? "is-paused h-[4px]" : ""}`}
          />
          <span
            className={`sh-eq-bar sh-bar-2 ${!isPlaying ? "is-paused h-[8px]" : ""}`}
          />
          <span
            className={`sh-eq-bar sh-bar-3 ${!isPlaying ? "is-paused h-[12px]" : ""}`}
          />
          <span
            className={`sh-eq-bar sh-bar-4 ${!isPlaying ? "is-paused h-[5px]" : ""}`}
          />
        </div>

        {/* Divider */}
        <div className="w-px h-3 bg-slate-200 mx-1.5" />

        {/* Small Dropdown Arrow */}
        <ChevronDown
          className={`w-3 h-3 text-slate-500 group-hover:text-slate-900 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-slate-900" : ""
          }`}
        />
      </button>

      {/* ─────────────────────────────────────────────────────────────
          2. EXPANDABLE FLOATING DROPDOWN PANEL
         ───────────────────────────────────────────────────────────── */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Music Player Controls"
          className="absolute right-0 top-full mt-2 w-[290px] sm:w-[310px] max-w-[calc(100vw-24px)] p-4 rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-2xl shadow-slate-900/15 z-50 animate-in fade-in zoom-in-95 duration-150"
        >
          {/* Header Row: VOLUME & Percentage */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
              VOLUME
            </span>
            <span className="text-xs font-semibold text-slate-900 font-mono-numbers">
              {volumePercent}%
            </span>
          </div>

          {/* Volume Slider Row */}
          <div className="mb-4">
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              style={{ background: sliderBackground }}
              className="sh-volume-slider"
              aria-label="Volume slider"
            />
          </div>

          {/* Controls & Track Info Row */}
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200">
            {/* Play/Pause Button ("Turn off" / "Turn on" matching screenshot) */}
            <button
              type="button"
              onClick={togglePlay}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150 active:scale-95 cursor-pointer shrink-0 ${
                isPlaying
                  ? "bg-slate-900 hover:bg-slate-800 text-white border-slate-900"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-900 border-slate-300"
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3 h-3 fill-current" />
                  <span>Turn off</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-current" />
                  <span>Turn on</span>
                </>
              )}
            </button>

            {/* Current Track Display */}
            <div className="flex items-center gap-1.5 min-w-0 text-right">
              <span className="text-xs font-medium text-slate-900 truncate max-w-[150px]">
                “{currentTrack.title}” ·{" "}
                <span className="text-slate-500">{currentTrack.artist}</span>
              </span>
            </div>
          </div>

          {/* ───────────────────────────────────────────────────────────
              3. TRACK SELECTION & SWITCHING
             ─────────────────────────────────────────────────────────── */}
          <div className="mt-3 pt-3 border-t border-slate-200 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
              <span className="uppercase tracking-wider">Tracks ({tracks.length} Safe Lo-Fi/Ambient)</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={prevTrack}
                  title="Previous Track"
                  className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <SkipBack className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={nextTrack}
                  title="Next Track"
                  className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <SkipForward className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Track Switcher Pills */}
            <div
              className="grid gap-1.5 mt-0.5"
              style={{ gridTemplateColumns: `repeat(${tracks.length || 1}, minmax(0, 1fr))` }}
            >
              {tracks.map((track, idx) => {
                const isSelected = trackIndex === idx;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => selectTrack(idx, isPlaying)}
                    className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg text-center transition-all cursor-pointer ${
                      isSelected
                        ? "bg-slate-100 border border-slate-900 text-slate-900 shadow-xs"
                        : "bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-900"
                    }`}
                  >
                    <span className="text-[11px] font-semibold leading-tight truncate w-full">
                      {track.title}
                    </span>
                    <span className="text-[9px] text-slate-500 leading-tight truncate w-full mt-0.5">
                      {track.genre}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Loading / Error status notice */}
            {isLoading && (
              <p className="text-[10px] text-slate-500 text-center mt-1">
                Buffering audio...
              </p>
            )}
            {hasError && (
              <p className="text-[10px] text-rose-600 text-center mt-1">
                Unable to load audio file. Check local audio folder.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

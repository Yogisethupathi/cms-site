

const BASE_URL = (typeof import.meta !== "undefined" && import.meta.env?.BASE_URL) || "/";
const AUDIO_BASE = `${BASE_URL.replace(/\/?$/, "/")}audio/`;

export const MUSIC_TRACKS = [
  {
    id: "midnight-debug",
    title: "Midnight Debug",
    artist: "Open Lo-Fi",
    genre: "Soft Lo-Fi",
    src: `${AUDIO_BASE}midnight-lofi.wav`,
    duration: "0:32 (Loop)",
    description: "Warm Rhodes electric piano chords with vintage tape warmth."
  },
  {
    id: "quiet-horizon",
    title: "Quiet Horizon",
    artist: "Celestial Keys",
    genre: "Minimal Piano",
    src: `${AUDIO_BASE}quiet-horizon.wav`,
    duration: "0:32 (Loop)",
    description: "Gentle pentatonic piano resonance and atmospheric air."
  }
];

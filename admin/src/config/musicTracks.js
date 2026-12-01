/**
 * Copyright-Safe Background Instrumental Music Tracks
 * 
 * All tracks are locally bundled in /audio/ to guarantee 100% offline playback
 * and avoid brittle external streaming dependencies.
 *
 * 1. "Midnight Debug"
 *    - Artist: Open Lo-Fi Studio
 *    - Style: Soft Lo-Fi Instrumental (Mellow Rhodes & gentle tape warmth)
 *    - Source: Open Lo-Fi Collection (CC0 1.0 Universal)
 *    - Format: 16-bit PCM Stereo WAV (seamless loop)
 *    - License: CC0 1.0 Universal Public Domain Dedication
 * 
 * 2. "Quiet Horizon"
 *    - Artist: Celestial Keys
 *    - Style: Minimal Piano & Atmospheric Resonance
 *    - Source: Open Ambient Public Domain Collection
 *    - Format: 16-bit PCM Stereo WAV (seamless loop)
 *    - License: CC0 1.0 Universal Public Domain Dedication
 */

export const MUSIC_TRACKS = [
  {
    id: "midnight-debug",
    title: "Midnight Debug",
    artist: "Open Lo-Fi",
    genre: "Soft Lo-Fi",
    src: "/audio/midnight-lofi.wav",
    duration: "0:32 (Loop)",
    description: "Warm Rhodes electric piano chords with vintage tape warmth."
  },
  {
    id: "quiet-horizon",
    title: "Quiet Horizon",
    artist: "Celestial Keys",
    genre: "Minimal Piano",
    src: "/audio/quiet-horizon.wav",
    duration: "0:32 (Loop)",
    description: "Gentle pentatonic piano resonance and atmospheric air."
  }
];

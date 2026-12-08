# Magnet Crowd 3D — Audio Review

**Date:** December 8–9, 2026

## 1. Audio Architecture & Assets Verified

- **Regional Background Music (`public/music/*.ogg`):** Five stereo Vorbis loops synthesized via `scripts/score.mjs`:
  - `harbor.ogg` (Home & World Map, 108 BPM)
  - `garden-opening.ogg` (Levels 1–2 opening benchmark, 104 BPM, 8-chord progression with seamless crossfaded loop tail)
  - `garden.ogg` (Levels 3–7, 105 BPM)
  - `tidepool.ogg` (Levels 8–14, 98 BPM)
  - `orchard.ogg` (Levels 15–20, 91 BPM)
- **Web Audio Event Effects (`src/audio.ts`):** Master/Music/Effects gain buses routed through a `DynamicsCompressorNode` (`threshold -15 dB`, `ratio 5:1`) with a 22-voice polyphony cap:
  - Tap selection (`tap`), magnet lift/dock/pull whoosh (`magnet`), per-figure arrival chime pitched by color and arrival step (`arrival`), chain-reaction arpeggio timed to follow-on handoff (`chain`), pitched ascending coin-arrival chimes synchronized to `CoinFlight` (`coin`), victory fanfare (`win`), deadlock cue (`error`), level reveal (`reveal`), undo/UI cues (`undo`, `ui`).

## 2. Automated Verification Results

- `tests/audio-lifecycle.mjs` **PASSED** against the updated production build (`http://127.0.0.1:4222/`):
  - Audio remains silent until user gesture (`wake()`).
  - Suspends cleanly on page hide / window blur (`sleep()`) and resumes cleanly on focus return (`resume()`).
- `tests/review-pages.mjs` **PASSED**: verified `music/garden-opening.ogg` resolves cleanly under nested GitHub Pages paths without 404s.
- Prior stereo capture (`docs/production-review/production-review-tour.webm`) confirmed Opus stereo output peaking at −12.5 dBFS.

## 3. Disclosed Limitations

- **Subjective human listening review is unavailable to an automated agent:** While synthesis parameters, limiter headroom, event-timing alignment, and browser lifecycle tests are verified, final subjective listening evaluation (mix balance on phone speakers, headphones, and extended 15–30 minute sessions) must be performed by the owner or human testers.
- **Minor browser network note:** Rapidly switching between Home and gameplay can log `net::ERR_ABORTED` in Chromium's network inspector when an unused `<audio>` stream pauses mid-buffer; playback recovers cleanly without user-facing errors.

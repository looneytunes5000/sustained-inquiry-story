import { useCallback, useEffect, useRef, useState } from "react";

/**
 * One HTMLAudioElement per mounted story screen, bound through the returned
 * ref (the screen renders an <audio> into it). `src` changes swap the track
 * and restart playback. `error` is driven only by the media element's own
 * error event — a rejected play() is the autoplay policy, which the Begin
 * gate's gesture already satisfies, so it must not be mistaken for a broken
 * file. `retry` bumps a nonce so the same URL is re-requested.
 */
export function useStoryAudio(src: string) {
  const el = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);
  const [nonce, setNonce] = useState(0); // bump to re-fetch the same file

  useEffect(() => {
    const audio = el.current;
    if (!audio) return;

    const onTime = () => setElapsed(audio.currentTime);
    const onDur = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onErr = () => setError(true);
    const onLoaded = () => setError(false);

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("durationchange", onDur);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("error", onErr);
    audio.addEventListener("loadeddata", onLoaded);

    audio.preload = "auto";
    audio.src = `${src}?v=${nonce}`;

    setElapsed(0);
    setDuration(0);
    setPlaying(false);
    setError(false);

    // Unmount must stop sound: a detached element keeps playing otherwise.
    // The element itself is owned by React's ref, so it is left in place.
    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("durationchange", onDur);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("error", onErr);
      audio.removeEventListener("loadeddata", onLoaded);
    };
  }, [src, nonce]);

  const play = useCallback(async () => {
    const audio = el.current;
    if (!audio) return;
    try {
      const p = audio.play();
      // jsdom's play() returns undefined rather than a promise; only await
      // genuinely thenable results so tests never hang.
      if (p && typeof p.then === "function") await p;
    } catch {
      // Autoplay policy — the Begin gate's gesture normally prevents this.
      // Not a load failure, so it must not raise the error block.
    }
  }, []);

  const pause = useCallback(() => {
    el.current?.pause();
  }, []);

  const replay = useCallback(() => {
    const audio = el.current;
    if (!audio) return;
    audio.currentTime = 0;
    void play();
  }, [play]);

  const toggleMute = useCallback(() => {
    const audio = el.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setMuted(audio.muted);
  }, []);

  const onEnded = useCallback((cb: () => void) => {
    const audio = el.current;
    if (!audio) return () => {};
    const handler = () => cb();
    audio.addEventListener("ended", handler);
    return () => audio.removeEventListener("ended", handler);
  }, []);

  const retry = useCallback(() => {
    setNonce((n) => n + 1);
  }, []);

  return { el, playing, muted, elapsed, duration, error, play, pause, replay, toggleMute, onEnded, retry };
}

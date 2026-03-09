"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import {
  builtInPresets,
  defaultPreset,
  soundCatalog,
  type PresetDefinition,
} from "@/lib/sounds";
import {
  createDefaultSnapshot,
  loadCustomPresets,
  loadMixerSnapshot,
  saveCustomPresets,
  saveMixerSnapshot,
  type MixerSnapshot,
} from "@/lib/storage";

type PlaybackState = "idle" | "ready" | "interaction-required";

type UseAmbientMixerResult = MixerSnapshot & {
  customPresets: PresetDefinition[];
  allPresets: PresetDefinition[];
  playbackState: PlaybackState;
  hydrated: boolean;
  activeCount: number;
  toggleSound: (soundId: string) => void;
  setSoundVolume: (soundId: string, volume: number) => void;
  applyPreset: (preset: PresetDefinition) => void;
  toggleMasterMute: () => void;
  toggleGlobalPlayback: () => void;
  resetMixer: () => void;
  savePreset: (name: string, targetPresetId?: string) => void;
  renamePreset: (presetId: string, nextName: string) => void;
  deletePreset: (presetId: string) => void;
};

const FADE_DURATION_MS = 280;

function clampVolume(value: number) {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(1, Math.max(0, value));
}

function animateVolume(audio: HTMLAudioElement, to: number, onDone?: () => void) {
  const from = clampVolume(audio.volume);
  const target = clampVolume(to);
  const start = performance.now();

  const tick = (now: number) => {
    const progress = Math.min((now - start) / FADE_DURATION_MS, 1);
    audio.volume = clampVolume(from + (target - from) * progress);

    if (progress < 1) {
      requestAnimationFrame(tick);
      return;
    }

    onDone?.();
  };

  requestAnimationFrame(tick);
}

export function useAmbientMixer(): UseAmbientMixerResult {
  const [snapshot, setSnapshot] = useState<MixerSnapshot>(createDefaultSnapshot);
  const [customPresets, setCustomPresets] = useState<PresetDefinition[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [playbackState, setPlaybackState] = useState<PlaybackState>("idle");
  const audioMapRef = useRef<Map<string, HTMLAudioElement>>(new Map());

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setSnapshot(loadMixerSnapshot());
      setCustomPresets(loadCustomPresets());
      setHydrated(true);
      setPlaybackState("ready");
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    saveMixerSnapshot(snapshot);
  }, [hydrated, snapshot]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    saveCustomPresets(customPresets);
  }, [customPresets, hydrated]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    const activeSet = new Set(snapshot.activeSoundIds);

    soundCatalog.forEach((sound) => {
      let audio = audioMapRef.current.get(sound.id);
      if (!audio) {
        audio = new Audio(sound.src);
        audio.loop = true;
        audio.preload = "auto";
        audioMapRef.current.set(sound.id, audio);
      }

      const targetVolume = snapshot.masterMuted
        ? 0
        : clampVolume(snapshot.volumeBySoundId[sound.id] ?? sound.defaultVolume);
      const shouldPlay = activeSet.has(sound.id);

      if (shouldPlay) {
        const sync = async () => {
          try {
            if (audio!.paused) {
              await audio!.play();
            }
            animateVolume(audio!, targetVolume);
          } catch {
            setPlaybackState("interaction-required");
          }
        };

        void sync();
        return;
      }

      if (!audio.paused || audio.volume > 0) {
        animateVolume(audio, 0, () => {
          audio?.pause();
          if (audio) {
            audio.currentTime = 0;
          }
        });
      }
    });
  }, [hydrated, snapshot]);

  useEffect(() => {
    const audioMap = audioMapRef.current;
    return () => {
      audioMap.forEach((audio) => {
        audio.pause();
        audio.src = "";
      });
      audioMap.clear();
    };
  }, []);

  const allPresets = useMemo(
    () => [...builtInPresets, ...customPresets],
    [customPresets],
  );

  const toggleSound = (soundId: string) => {
    setPlaybackState("ready");
    setSnapshot((current) => {
      const activeSet = new Set(current.activeSoundIds);
      if (activeSet.has(soundId)) {
        activeSet.delete(soundId);
      } else {
        activeSet.add(soundId);
      }

      return {
        ...current,
        activeSoundIds: [...activeSet],
        currentPresetId: null,
      };
    });
  };

  const setSoundVolume = (soundId: string, volume: number) => {
    setPlaybackState("ready");
    setSnapshot((current) => ({
      ...current,
      volumeBySoundId: {
        ...current.volumeBySoundId,
        [soundId]: clampVolume(volume),
      },
      currentPresetId: null,
    }));
  };

  const applyPreset = (preset: PresetDefinition) => {
    setPlaybackState("ready");
    setSnapshot((current) => ({
      ...current,
      activeSoundIds: [...preset.soundIds],
      volumeBySoundId: {
        ...current.volumeBySoundId,
        ...Object.fromEntries(
          soundCatalog.map((sound) => [
            sound.id,
            clampVolume(preset.volumeBySoundId[sound.id] ?? sound.defaultVolume),
          ]),
        ),
      },
      masterMuted: false,
      currentPresetId: preset.id,
    }));
  };

  const toggleMasterMute = () => {
    setSnapshot((current) => ({
      ...current,
      masterMuted: !current.masterMuted,
    }));
  };

  const toggleGlobalPlayback = () => {
    setPlaybackState("ready");
    setSnapshot((current) => {
      if (current.activeSoundIds.length > 0) {
        return {
          ...current,
          activeSoundIds: [],
          currentPresetId: null,
        };
      }

      return {
        ...current,
        activeSoundIds: [...defaultPreset.soundIds],
        currentPresetId: defaultPreset.id,
      };
    });
  };

  const resetMixer = () => {
    setPlaybackState("ready");
    setSnapshot(createDefaultSnapshot());
  };

  const savePreset = (name: string, targetPresetId?: string) => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      return;
    }

    const nextPreset: PresetDefinition = {
      id: targetPresetId ?? `custom-${Date.now()}`,
      name: trimmedName,
      type: "custom",
      soundIds: [...snapshot.activeSoundIds],
      volumeBySoundId: Object.fromEntries(
        Object.entries(snapshot.volumeBySoundId).map(([soundId, volume]) => [
          soundId,
          clampVolume(volume),
        ]),
      ),
    };

    setCustomPresets((current) => {
      const existingIndex = current.findIndex((preset) => preset.id === nextPreset.id);
      if (existingIndex >= 0) {
        const cloned = [...current];
        cloned[existingIndex] = nextPreset;
        return cloned;
      }
      return [nextPreset, ...current];
    });

    setSnapshot((current) => ({
      ...current,
      currentPresetId: nextPreset.id,
    }));
  };

  const renamePreset = (presetId: string, nextName: string) => {
    const trimmedName = nextName.trim();
    if (!trimmedName) {
      return;
    }

    setCustomPresets((current) =>
      current.map((preset) =>
        preset.id === presetId ? { ...preset, name: trimmedName } : preset,
      ),
    );
  };

  const deletePreset = (presetId: string) => {
    setCustomPresets((current) => current.filter((preset) => preset.id !== presetId));
    setSnapshot((current) => ({
      ...current,
      currentPresetId: current.currentPresetId === presetId ? null : current.currentPresetId,
    }));
  };

  return {
    ...snapshot,
    customPresets,
    allPresets,
    playbackState,
    hydrated,
    activeCount: snapshot.activeSoundIds.length,
    toggleSound,
    setSoundVolume,
    applyPreset,
    toggleMasterMute,
    toggleGlobalPlayback,
    resetMixer,
    savePreset,
    renamePreset,
    deletePreset,
  };
}

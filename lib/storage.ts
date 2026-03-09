import { defaultPreset, soundCatalog, type PresetDefinition } from "@/lib/sounds";

export type MixerSnapshot = {
  activeSoundIds: string[];
  volumeBySoundId: Record<string, number>;
  masterMuted: boolean;
  currentPresetId: string | null;
};

const customPresetsKey = "noizio-custom-presets";
const mixerStateKey = "noizio-last-session";
const mixerStateVersion = 2;

type PersistedMixerSnapshot = MixerSnapshot & {
  schemaVersion: number;
};

const validSoundIds = new Set(soundCatalog.map((sound) => sound.id));

function clampVolume(value: number) {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(1, Math.max(0, value));
}

export function createDefaultSnapshot(): MixerSnapshot {
  return {
    activeSoundIds: [...defaultPreset.soundIds],
    volumeBySoundId: Object.fromEntries(
      soundCatalog.map((sound) => [
        sound.id,
        defaultPreset.volumeBySoundId[sound.id] ?? sound.defaultVolume,
      ]),
    ),
    masterMuted: false,
    currentPresetId: defaultPreset.id,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function loadCustomPresets(): PresetDefinition[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const parsed = JSON.parse(window.localStorage.getItem(customPresetsKey) ?? "[]");
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter((preset): preset is PresetDefinition => {
        return (
          isRecord(preset) &&
          typeof preset.id === "string" &&
          typeof preset.name === "string" &&
          preset.type === "custom" &&
          Array.isArray(preset.soundIds) &&
          preset.soundIds.every((id) => typeof id === "string" && validSoundIds.has(id)) &&
          isRecord(preset.volumeBySoundId)
        );
      })
      .map((preset) => ({
        ...preset,
        volumeBySoundId: Object.fromEntries(
          soundCatalog.map((sound) => {
            const raw = preset.volumeBySoundId[sound.id];
            const safe = typeof raw === "number" ? clampVolume(raw) : sound.defaultVolume;
            return [sound.id, safe];
          }),
        ),
      }));
  } catch {
    return [];
  }
}

export function saveCustomPresets(presets: PresetDefinition[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(customPresetsKey, JSON.stringify(presets));
}

export function loadMixerSnapshot(): MixerSnapshot {
  if (typeof window === "undefined") {
    return createDefaultSnapshot();
  }

  try {
    const parsed = JSON.parse(window.localStorage.getItem(mixerStateKey) ?? "null");
    if (
      !isRecord(parsed) ||
      parsed.schemaVersion !== mixerStateVersion ||
      !Array.isArray(parsed.activeSoundIds) ||
      !isRecord(parsed.volumeBySoundId)
    ) {
      return createDefaultSnapshot();
    }

    const activeSoundIds = parsed.activeSoundIds.filter(
      (soundId): soundId is string => typeof soundId === "string" && validSoundIds.has(soundId),
    );

    const rawVolumeMap = parsed.volumeBySoundId as Record<string, unknown>;
    const volumeBySoundId = Object.fromEntries(
      soundCatalog.map((sound) => {
        const rawValue = rawVolumeMap[sound.id];
        const safeValue = typeof rawValue === "number" ? clampVolume(rawValue) : sound.defaultVolume;
        return [sound.id, safeValue];
      }),
    );

    return {
      activeSoundIds,
      volumeBySoundId,
      masterMuted: parsed.masterMuted === true,
      currentPresetId: typeof parsed.currentPresetId === "string" ? parsed.currentPresetId : null,
    };
  } catch {
    return createDefaultSnapshot();
  }
}

export function saveMixerSnapshot(snapshot: MixerSnapshot) {
  if (typeof window === "undefined") {
    return;
  }

  const persisted: PersistedMixerSnapshot = {
    ...snapshot,
    schemaVersion: mixerStateVersion,
  };
  window.localStorage.setItem(mixerStateKey, JSON.stringify(persisted));
}

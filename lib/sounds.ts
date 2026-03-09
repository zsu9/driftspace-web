export type SoundCategory = "weather" | "nature" | "interior" | "noise";

export type SoundDefinition = {
  id: string;
  name: string;
  category: SoundCategory;
  src: string;
  icon: string;
  visual: string;
  description: string;
  defaultVolume: number;
};

export type PresetDefinition = {
  id: string;
  name: string;
  soundIds: string[];
  volumeBySoundId: Record<string, number>;
  type: "built-in" | "custom";
};

export const soundCatalog: SoundDefinition[] = [
  {
    id: "rain",
    name: "雨声",
    category: "weather",
    src: "/audio/rain.ogg",
    icon: "雨",
    visual: "mist",
    description: "密集细雨，适合长时间专注。",
    defaultVolume: 0.62,
  },
  {
    id: "waves",
    name: "海浪",
    category: "nature",
    src: "/audio/waves.ogg",
    icon: "潮",
    visual: "foam",
    description: "低频海潮，空间感更开阔。",
    defaultVolume: 0.5,
  },
  {
    id: "wind",
    name: "风声",
    category: "weather",
    src: "/audio/wind.ogg",
    icon: "风",
    visual: "gust",
    description: "轻风穿堂，给混音留出呼吸感。",
    defaultVolume: 0.4,
  },
  {
    id: "forest",
    name: "森林",
    category: "nature",
    src: "/audio/forest.ogg",
    icon: "林",
    visual: "canopy",
    description: "鸟鸣和叶片摩擦，层次更轻。",
    defaultVolume: 0.48,
  },
  {
    id: "fireplace",
    name: "篝火",
    category: "interior",
    src: "/audio/fireplace.ogg",
    icon: "火",
    visual: "ember",
    description: "更厚实的木柴噼啪声，夜间氛围更明显。",
    defaultVolume: 0.44,
  },
  {
    id: "white-noise",
    name: "白噪音",
    category: "noise",
    src: "/audio/white-noise.ogg",
    icon: "白",
    visual: "grain",
    description: "稳定底噪，用来遮罩外界环境。",
    defaultVolume: 0.35,
  },
  {
    id: "cafe",
    name: "咖啡馆",
    category: "interior",
    src: "/audio/cafe.ogg",
    icon: "馆",
    visual: "steam",
    description: "模糊人声与杯碟轻响，像把桌面搬去街角。",
    defaultVolume: 0.52,
  },
  {
    id: "thunder",
    name: "雷声",
    category: "weather",
    src: "/audio/thunder.ogg",
    icon: "雷",
    visual: "flash",
    description: "低沉滚雷，适合制造戏剧性。",
    defaultVolume: 0.28,
  },
];

export const builtInPresets: PresetDefinition[] = [
  {
    id: "deep-focus",
    name: "Deep Focus",
    type: "built-in",
    soundIds: ["rain", "white-noise", "wind"],
    volumeBySoundId: {
      rain: 0.58,
      "white-noise": 0.26,
      wind: 0.22,
    },
  },
  {
    id: "rainy-night",
    name: "Rainy Night",
    type: "built-in",
    soundIds: ["rain", "thunder", "wind"],
    volumeBySoundId: {
      rain: 0.62,
      thunder: 0.22,
      wind: 0.34,
    },
  },
  {
    id: "cafe-work",
    name: "Cafe Work",
    type: "built-in",
    soundIds: ["cafe"],
    volumeBySoundId: {
      cafe: 0.56,
    },
  },
];

export const defaultPreset = builtInPresets.find((preset) => preset.id === "rainy-night") ?? builtInPresets[0];

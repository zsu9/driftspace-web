import type { SoundDefinition } from "@/lib/sounds";

type SoundCardProps = {
  sound: SoundDefinition;
  isActive: boolean;
  volume: number;
  onToggle: () => void;
  onVolumeChange: (volume: number) => void;
};

export function SoundCard({
  sound,
  isActive,
  volume,
  onToggle,
  onVolumeChange,
}: SoundCardProps) {
  return (
    <article className={`sound-card ${isActive ? "active" : ""} visual-${sound.visual}`}>
      <button type="button" className="sound-toggle" onClick={onToggle}>
        <span className="sound-icon">{sound.icon}</span>
        <span className="sound-meta">
          <strong>{sound.name}</strong>
          <small>{sound.description}</small>
        </span>
        <span className="sound-status">{isActive ? "ON" : "OFF"}</span>
      </button>
      <label className="slider-group">
        <span>音量</span>
        <input
          type="range"
          min="0"
          max="100"
          value={Math.round(volume * 100)}
          onChange={(event) => onVolumeChange(Number(event.target.value) / 100)}
        />
      </label>
    </article>
  );
}

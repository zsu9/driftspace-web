"use client";

import { builtInPresets, soundCatalog } from "@/lib/sounds";
import { useAmbientMixer } from "@/hooks/useAmbientMixer";
import { PresetPanel } from "@/components/preset-panel";
import { SoundCard } from "@/components/sound-card";
import { ServiceWorkerRegister } from "@/components/sw-register";

function formatSubtitle(activeCount: number, currentPresetId: string | null) {
  if (currentPresetId) {
    const preset = builtInPresets.find((item) => item.id === currentPresetId);
    if (preset) {
      return `${preset.name} 正在铺开空间感`;
    }
  }

  if (activeCount === 0) {
    return "现在是安静的。点亮几条音轨，开始搭建一个适合你的环境。";
  }

  return `${activeCount} 条音轨正在叠加，适合进入长时专注。`;
}

export function MixerApp() {
  const mixer = useAmbientMixer();

  return (
    <>
      <ServiceWorkerRegister />
      <main className="app-shell">
        <section className="hero panel-surface">
          <div className="hero-copy">
            <p className="eyebrow">Immersive Focus Mixer</p>
            <h1>DriftSpace</h1>
            <p className="hero-text">
              {mixer.hydrated
                ? formatSubtitle(mixer.activeCount, mixer.currentPresetId)
                : "正在恢复上次的声音场景。"}
            </p>
          </div>
          <div className="hero-orb" aria-hidden="true">
            <div className={`orb-core ${mixer.activeCount > 0 ? "alive" : ""}`} />
          </div>
          <div className="hero-actions">
            <button type="button" className="primary-button" onClick={mixer.toggleGlobalPlayback}>
              {mixer.activeCount > 0 ? "暂停全部" : "恢复默认场景"}
            </button>
            <button type="button" className="secondary-button" onClick={mixer.toggleMasterMute}>
              {mixer.masterMuted ? "取消静音" : "全部静音"}
            </button>
            <button type="button" className="ghost-button" onClick={mixer.resetMixer}>
              重置
            </button>
          </div>
          <div className="hero-footer">
            <span className="pill">{mixer.activeCount} active</span>
            <span className="pill">本地保存</span>
            <span className="pill">PWA ready</span>
            {mixer.playbackState === "interaction-required" ? (
              <span className="hero-warning">浏览器拦截了自动播放，请再点一次音轨或主按钮。</span>
            ) : null}
          </div>
        </section>

        <section className="sound-stage">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Sound Grid</p>
              <h2>环境音</h2>
            </div>
            <span className="section-copy">每条环境音都能单独开关和调节强度，循环播放不中断。</span>
          </div>
          <div className="sound-grid">
            {soundCatalog.map((sound) => (
              <SoundCard
                key={sound.id}
                sound={sound}
                isActive={mixer.activeSoundIds.includes(sound.id)}
                volume={mixer.volumeBySoundId[sound.id] ?? sound.defaultVolume}
                onToggle={() => mixer.toggleSound(sound.id)}
                onVolumeChange={(volume) => mixer.setSoundVolume(sound.id, volume)}
              />
            ))}
          </div>
        </section>

        <PresetPanel
          builtInPresets={builtInPresets}
          customPresets={mixer.customPresets}
          currentPresetId={mixer.currentPresetId}
          onApplyPreset={mixer.applyPreset}
          onSavePreset={mixer.savePreset}
          onRenamePreset={mixer.renamePreset}
          onDeletePreset={mixer.deletePreset}
        />
      </main>
    </>
  );
}

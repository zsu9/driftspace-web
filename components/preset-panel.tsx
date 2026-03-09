"use client";

import { useMemo, useState } from "react";

import type { PresetDefinition } from "@/lib/sounds";

type PresetPanelProps = {
  builtInPresets: PresetDefinition[];
  customPresets: PresetDefinition[];
  currentPresetId: string | null;
  onApplyPreset: (preset: PresetDefinition) => void;
  onSavePreset: (name: string, targetPresetId?: string) => void;
  onRenamePreset: (presetId: string, nextName: string) => void;
  onDeletePreset: (presetId: string) => void;
};

export function PresetPanel({
  builtInPresets,
  customPresets,
  currentPresetId,
  onApplyPreset,
  onSavePreset,
  onRenamePreset,
  onDeletePreset,
}: PresetPanelProps) {
  const [draftName, setDraftName] = useState("");

  const selectedCustomPreset = useMemo(
    () => customPresets.find((preset) => preset.id === currentPresetId),
    [currentPresetId, customPresets],
  );

  return (
    <aside className="preset-panel panel-surface">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Scene Library</p>
          <h2>预设</h2>
        </div>
        <span className="pill">{builtInPresets.length + customPresets.length} scenes</span>
      </div>

      <section className="preset-block">
        <div className="block-header">
          <h3>内置场景</h3>
          <p>一键切到稳定混音。</p>
        </div>
        <div className="preset-list">
          {builtInPresets.map((preset) => (
            <button
              type="button"
              key={preset.id}
              className={`preset-chip ${currentPresetId === preset.id ? "selected" : ""}`}
              onClick={() => onApplyPreset(preset)}
            >
              <span>{preset.name}</span>
              <small>{preset.soundIds.length} tracks</small>
            </button>
          ))}
        </div>
      </section>

      <section className="preset-block">
        <div className="block-header">
          <h3>保存当前混音</h3>
          <p>写入浏览器本地，可离线恢复。</p>
        </div>
        <div className="save-row">
          <input
            value={draftName}
            onChange={(event) => setDraftName(event.target.value)}
            placeholder="例如：凌晨写作"
            className="glass-input"
          />
          <button
            type="button"
            className="primary-button"
            onClick={() => {
              onSavePreset(draftName || `My Mix ${customPresets.length + 1}`);
              setDraftName("");
            }}
          >
            保存
          </button>
        </div>
        {selectedCustomPreset ? (
          <button
            type="button"
            className="secondary-button full-width"
            onClick={() => onSavePreset(selectedCustomPreset.name, selectedCustomPreset.id)}
          >
            覆盖当前选中的自定义预设
          </button>
        ) : null}
      </section>

      <section className="preset-block">
        <div className="block-header">
          <h3>我的场景</h3>
          <p>{customPresets.length === 0 ? "还没有保存内容。" : "可重命名、覆盖或删除。"}</p>
        </div>
        <div className="preset-stack">
          {customPresets.length === 0 ? (
            <div className="empty-state">在这里，保存你喜欢的环境音组合</div>
          ) : (
            customPresets.map((preset) => (
              <div
                key={preset.id}
                className={`saved-preset ${currentPresetId === preset.id ? "selected" : ""}`}
              >
                <button type="button" className="saved-preset-main" onClick={() => onApplyPreset(preset)}>
                  <strong>{preset.name}</strong>
                  <span>{preset.soundIds.length} 个音轨正在等你</span>
                </button>
                <div className="saved-preset-actions">
                  <button
                    type="button"
                    onClick={() => {
                      const nextName = window.prompt("输入新的预设名称", preset.name);
                      if (nextName) {
                        onRenamePreset(preset.id, nextName);
                      }
                    }}
                  >
                    重命名
                  </button>
                  <button type="button" onClick={() => onSavePreset(preset.name, preset.id)}>
                    覆盖
                  </button>
                  <button type="button" onClick={() => onDeletePreset(preset.id)}>
                    删除
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </aside>
  );
}

import React, { useState } from 'react';
import { CREATURE_MAP, CREATURES, CUSTOMIZATION_ITEMS, EVOLUTION_STAGES } from '../data/catalog';
import { getEvolutionStage, getLevelFromXP } from '../engine/gameEngine';
import { useEvolveStore } from '../store/useEvolveStore';
import type { EvolutionStage } from '../types/models';
import { playEquip, playTap } from '../utils/sound';
import { CreatureStage } from './CreatureStage';
import { EvolvingSprite } from './EvolvingSprite';
import {
  Award,
  Bell,
  Check,
  Lock,
  Moon,
  RotateCcw,
  Sun,
  Vibrate,
  Volume2,
} from 'lucide-react';

function renderWardrobeSwatch(id: string, swatchHex?: string) {
  if (swatchHex) {
    return (
      <span
        className="h-4 w-4 rounded-full border border-black/10 shrink-0"
        style={{ backgroundColor: swatchHex }}
      />
    );
  }
  switch (id) {
    case 'hat_sprout':
      return (
        <svg viewBox="0 0 20 14" className="w-4 h-3 pixelated shrink-0">
          <rect x="9" y="7" width="2" height="6" fill="#3D7A52" />
          <rect x="3" y="4" width="6" height="4" fill="#6FC28B" />
          <rect x="11" y="3" width="6" height="4" fill="#6FC28B" />
        </svg>
      );
    case 'hat_ribbon':
      return (
        <svg viewBox="0 0 20 12" className="w-4 h-3 pixelated shrink-0">
          <rect x="3" y="2" width="5" height="7" fill="#EBC15A" />
          <rect x="12" y="2" width="5" height="7" fill="#EBC15A" />
          <rect x="8" y="4" width="4" height="4" fill="#B37B16" />
        </svg>
      );
    case 'hat_wizard':
      return (
        <svg viewBox="0 0 20 16" className="w-4 h-3.5 pixelated shrink-0">
          <rect x="2" y="12" width="16" height="3" fill="#493B79" />
          <rect x="5" y="7" width="10" height="5" fill="#61509B" />
          <rect x="8" y="2" width="4" height="5" fill="#61509B" />
          <rect x="5" y="10" width="10" height="2" fill="#EBC15A" />
        </svg>
      );
    case 'hat_crown':
      return (
        <svg viewBox="0 0 20 14" className="w-4 h-3 pixelated shrink-0">
          <rect x="2" y="8" width="16" height="5" fill="#EBC15A" />
          <rect x="2" y="4" width="4" height="4" fill="#EBC15A" />
          <rect x="8" y="2" width="4" height="6" fill="#F5D377" />
          <rect x="14" y="4" width="4" height="4" fill="#EBC15A" />
        </svg>
      );
    case 'acc_scarf':
      return (
        <svg viewBox="0 0 20 12" className="w-4 h-3 pixelated shrink-0">
          <rect x="2" y="2" width="16" height="4" fill="#B84F47" />
          <rect x="12" y="6" width="4" height="5" fill="#EA847A" />
        </svg>
      );
    case 'acc_glasses':
      return (
        <svg viewBox="0 0 22 10" className="w-4 h-2.5 pixelated shrink-0">
          <rect x="1" y="1" width="8" height="7" fill="none" stroke="currentColor" strokeWidth="2" />
          <rect x="13" y="1" width="8" height="7" fill="none" stroke="currentColor" strokeWidth="2" />
          <rect x="9" y="4" width="4" height="2" fill="currentColor" />
        </svg>
      );
    case 'acc_star':
      return (
        <svg viewBox="0 0 14 14" className="w-3.5 h-3.5 pixelated shrink-0">
          <rect x="6" y="1" width="2" height="12" fill="#EBC15A" />
          <rect x="1" y="6" width="12" height="2" fill="#EBC15A" />
          <rect x="4" y="4" width="6" height="6" fill="#F5D377" />
        </svg>
      );
    case 'acc_aura':
      return (
        <span className="h-3.5 w-3.5 rounded-full bg-amber-300/70 ring-2 ring-amber-400/50 shrink-0" />
      );
    default:
      return null;
  }
}

export const ProfileView: React.FC = () => {
  const {
    data,
    updateProfile,
    toggleTheme,
    sendTestNotification,
    markNotificationsRead,
    resetAllData,
  } = useEvolveStore();

  const [section, setSection] = useState<'companion' | 'achievements' | 'settings'>('companion');
  const [confirmReset, setConfirmReset] = useState(false);
  const [equipPulseKey, setEquipPulseKey] = useState(0);
  const [previewStage, setPreviewStage] = useState<EvolutionStage | undefined>(undefined);

  const levelInfo = getLevelFromXP(data.profile.totalXP);
  const currentStage = getEvolutionStage(levelInfo.level);
  const unlockedAchievements = data.achievements.filter((a) => Boolean(a.unlockedAt)).length;
  const unreadNotifs = data.notifications.filter((n) => !n.read).length;

  const hats = CUSTOMIZATION_ITEMS.filter((i) => i.slot === 'hat');
  const accessories = CUSTOMIZATION_ITEMS.filter((i) => i.slot === 'accessory');
  const backgrounds = CUSTOMIZATION_ITEMS.filter((i) => i.slot === 'background');

  const triggerEquip = (patch: Parameters<typeof updateProfile>[0]) => {
    updateProfile(patch);
    playEquip(data.profile.soundEnabled);
    setEquipPulseKey((k) => k + 1);
  };

  const resetOutfit = () => {
    triggerEquip({
      equippedHat: 'hat_none',
      equippedAccessory: 'acc_none',
      equippedBackground: 'bg_meadow',
    });
  };

  const hasCustomOutfit =
    data.profile.equippedHat !== 'hat_none' ||
    data.profile.equippedAccessory !== 'acc_none' ||
    data.profile.equippedBackground !== 'bg_meadow';

  return (
    <div className="space-y-6 animate-panel-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            Profile
          </h1>
          <p className="text-sm text-muted mt-0.5">
            {data.profile.name} · {data.profile.characterName} (Lv {levelInfo.level} {currentStage.label})
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-muted w-fit">
          {([
            ['companion', 'Companion'],
            ['achievements', `Badges (${unlockedAchievements})`],
            ['settings', 'Settings'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => {
                playTap(data.profile.soundEnabled);
                setSection(key);
              }}
              className={`min-h-[38px] px-4 rounded-lg text-xs font-medium transition-all active:scale-[0.96] whitespace-nowrap ${
                section === key ? 'bg-surface text-ink soft-card' : 'text-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Companion & Customization */}
      {section === 'companion' && (
        <div className="space-y-6">
          <section className="rounded-[2rem] bg-surface soft-card p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 flex justify-center">
              <CreatureStage
                creatureId={data.profile.selectedCharacter}
                level={levelInfo.level}
                expression="happy"
                equippedHat={data.profile.equippedHat}
                equippedAccessory={data.profile.equippedAccessory}
                equippedBackground={data.profile.equippedBackground}
                size="lg"
                interactive
                soundEnabled={data.profile.soundEnabled}
                hapticsEnabled={data.profile.hapticsEnabled}
                equipPulseKey={equipPulseKey}
                previewStage={previewStage}
              />
            </div>

            <div className="md:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-muted">Your name</span>
                  <input
                    type="text"
                    value={data.profile.name}
                    onChange={(e) => updateProfile({ name: e.target.value })}
                    onBlur={() => {
                      if (!data.profile.name.trim()) updateProfile({ name: 'Explorer' });
                    }}
                    className="mt-1 w-full min-h-[42px] rounded-xl bg-canvas border border-line px-3.5 text-sm text-ink focus:outline-none focus:border-sage"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-muted">Companion name</span>
                  <input
                    type="text"
                    value={data.profile.characterName}
                    onChange={(e) => updateProfile({ characterName: e.target.value })}
                    onBlur={() => {
                      if (!data.profile.characterName.trim()) {
                        updateProfile({
                          characterName: CREATURE_MAP[data.profile.selectedCharacter].defaultName,
                        });
                      }
                    }}
                    className="mt-1 w-full min-h-[42px] rounded-xl bg-canvas border border-line px-3.5 text-sm text-ink focus:outline-none focus:border-sage"
                  />
                </label>
              </div>

              <div>
                <p className="text-xs font-medium text-muted mb-2">Choose companion species</p>
                <div className="flex flex-wrap gap-2">
                  {CREATURES.map((c) => {
                    const active = data.profile.selectedCharacter === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => triggerEquip({ selectedCharacter: c.id })}
                        className={`flex items-center gap-2 min-h-[44px] pl-1.5 pr-3.5 rounded-xl border text-xs font-medium transition-all active:scale-[0.96] ${
                          active
                            ? 'bg-sage-soft border-sage text-sage font-semibold'
                            : 'bg-canvas border-line text-ink hover:bg-surface-muted'
                        }`}
                      >
                        <span className="w-8 h-8 rounded-lg bg-[#F6F2E9] dark:bg-[#EAE4D5] flex items-center justify-center shrink-0">
                          <EvolvingSprite
                            creatureId={c.id}
                            stage={currentStage.id}
                            expression="happy"
                            className="w-7 h-7"
                          />
                        </span>
                        {c.species}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Wardrobe / Customization */}
          <section className="rounded-[2rem] bg-surface soft-card p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  Wardrobe & backgrounds
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Unlock new outfits and stage colors as your companion levels up.
                </p>
              </div>
              {hasCustomOutfit && (
                <button
                  type="button"
                  onClick={resetOutfit}
                  className="min-h-[36px] px-3 rounded-xl bg-surface-muted text-xs font-medium text-ink hover:opacity-85 active:scale-[0.96] transition-all whitespace-nowrap"
                >
                  Reset look
                </button>
              )}
            </div>

            {([
              [
                'Hats',
                hats,
                data.profile.equippedHat || 'hat_none',
                (id: string) => triggerEquip({ equippedHat: id }),
              ],
              [
                'Accessories',
                accessories,
                data.profile.equippedAccessory || 'acc_none',
                (id: string) => triggerEquip({ equippedAccessory: id }),
              ],
              [
                'Stage backgrounds',
                backgrounds,
                data.profile.equippedBackground || 'bg_meadow',
                (id: string) => triggerEquip({ equippedBackground: id }),
              ],
            ] as const).map(([label, items, current, onPick]) => (
              <div key={label}>
                <p className="text-xs font-medium text-muted mb-2">{label}</p>
                <div className="flex flex-wrap gap-2">
                  {items.map((item) => {
                    const unlocked = levelInfo.level >= item.unlockLevel;
                    const active = current === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onPick(item.id)}
                        className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-medium inline-flex items-center gap-2 transition-all active:scale-[0.96] ${
                          active
                            ? 'bg-sage text-white border-sage'
                            : unlocked
                            ? 'bg-canvas border-line text-ink hover:bg-surface-muted'
                            : 'bg-canvas/40 border-line text-muted opacity-65 cursor-not-allowed'
                        }`}
                      >
                        {!unlocked ? (
                          <Lock className="h-3 w-3 shrink-0" />
                        ) : (
                          renderWardrobeSwatch(item.id, item.swatchHex)
                        )}
                        <span>{item.name}</span>
                        {!unlocked && <span className="font-mono">· {item.unlockLabel}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>

          {/* Evolution Roadmap (clickable to preview each evolving form!) */}
          <section className="rounded-[2rem] bg-surface soft-card p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  Evolution stages
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Tap any stage to preview how {data.profile.characterName} transforms.
                </p>
              </div>
              {previewStage && previewStage !== currentStage.id && (
                <button
                  type="button"
                  onClick={() => {
                    playTap(data.profile.soundEnabled);
                    setPreviewStage(undefined);
                    setEquipPulseKey((k) => k + 1);
                  }}
                  className="min-h-[34px] px-3 rounded-xl bg-surface-muted text-xs font-medium text-ink whitespace-nowrap"
                >
                  Show current
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {EVOLUTION_STAGES.map((st) => {
                const reached = levelInfo.level >= st.minLevel;
                const isSelected = (previewStage || currentStage.id) === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setPreviewStage(st.id);
                      playEquip(data.profile.soundEnabled);
                      setEquipPulseKey((k) => k + 1);
                    }}
                    className={`text-left rounded-2xl p-4 border transition-all active:scale-[0.97] ${
                      isSelected
                        ? 'bg-sage-soft/70 border-sage'
                        : reached
                        ? 'bg-canvas border-line hover:bg-surface-muted/60'
                        : 'bg-canvas/50 border-line hover:bg-surface-muted/60'
                    }`}
                  >
                    <div className="flex justify-center mb-2">
                      <EvolvingSprite
                        creatureId={data.profile.selectedCharacter}
                        stage={st.id}
                        expression={isSelected ? 'happy' : 'neutral'}
                        className="w-16 h-16"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-ink">
                        {st.label}
                      </span>
                      {reached ? (
                        <Check className="h-3.5 w-3.5 text-sage" />
                      ) : (
                        <Lock className="h-3 w-3 text-muted" />
                      )}
                    </div>
                    <p className="text-[11px] font-mono text-muted mt-0.5 tabular-nums">
                      Lv {st.minLevel}{st.maxLevel ? `–${st.maxLevel}` : '+'}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Achievements */}
      {section === 'achievements' && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.achievements.map((ach) => {
            const unlocked = Boolean(ach.unlockedAt);
            const pct = Math.min(100, Math.round((ach.progress / Math.max(1, ach.target)) * 100));
            return (
              <div
                key={ach.id}
                className={`rounded-2xl soft-card bg-surface border p-5 flex flex-col justify-between gap-3 ${
                  unlocked ? 'border-honey/40' : 'border-line opacity-80'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`h-10 w-10 shrink-0 rounded-xl flex items-center justify-center ${
                      unlocked ? 'bg-honey-soft text-honey' : 'bg-surface-muted text-muted'
                    }`}
                  >
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-ink leading-snug">
                      {ach.title}
                    </h3>
                    <p className="text-xs text-muted mt-1 leading-relaxed">
                      {ach.description}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs text-muted mb-1 tabular-nums">
                    <span>{unlocked ? 'Unlocked' : 'Progress'}</span>
                    <span className="font-mono">{ach.progress} / {ach.target}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full ${unlocked ? 'bg-honey' : 'bg-sage/60'}`}
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Settings & Reminders */}
      {section === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <section className="rounded-[2rem] bg-surface soft-card divide-y divide-line">
            <div className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {data.profile.themeMode === 'dark' ? (
                  <Moon className="h-5 w-5 text-lavender" />
                ) : (
                  <Sun className="h-5 w-5 text-honey" />
                )}
                <div>
                  <p className="text-sm font-semibold text-ink">Appearance</p>
                  <p className="text-xs text-muted">
                    Currently using {data.profile.themeMode} mode
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  playTap(data.profile.soundEnabled);
                  toggleTheme();
                }}
                className="min-h-[40px] px-4 rounded-xl border border-line bg-canvas text-xs font-medium text-ink hover:bg-surface-muted active:scale-[0.96] transition-all"
              >
                Switch to {data.profile.themeMode === 'dark' ? 'light' : 'dark'}
              </button>
            </div>

            <div className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Volume2 className="h-5 w-5 text-muted" />
                <div>
                  <p className="text-sm font-semibold text-ink">Chiptune sound effects</p>
                  <p className="text-xs text-muted">Cozy 8-bit chimes, clicks, and fanfares</p>
                </div>
              </div>
              <button
                role="switch"
                aria-checked={data.profile.soundEnabled}
                onClick={() => {
                  const next = !data.profile.soundEnabled;
                  updateProfile({ soundEnabled: next });
                  if (next) playTap(true);
                }}
                className={`relative h-7 w-12 rounded-full transition-colors ${
                  data.profile.soundEnabled ? 'bg-sage' : 'bg-surface-muted border border-line'
                }`}
              >
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    data.profile.soundEnabled ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>

            <div className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Vibrate className="h-5 w-5 text-muted" />
                <div>
                  <p className="text-sm font-semibold text-ink">Haptic feedback</p>
                  <p className="text-xs text-muted">Subtle vibration on supported devices</p>
                </div>
              </div>
              <button
                role="switch"
                aria-checked={data.profile.hapticsEnabled}
                onClick={() => {
                  playTap(data.profile.soundEnabled);
                  updateProfile({ hapticsEnabled: !data.profile.hapticsEnabled });
                }}
                className={`relative h-7 w-12 rounded-full transition-colors ${
                  data.profile.hapticsEnabled ? 'bg-sage' : 'bg-surface-muted border border-line'
                }`}
              >
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    data.profile.hapticsEnabled ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Bell className="h-5 w-5 text-muted" />
                  <div>
                    <p className="text-sm font-semibold text-ink">Local reminders</p>
                    <p className="text-xs text-muted">Quests, milestones, rewards & evolution</p>
                  </div>
                </div>
                <button
                  role="switch"
                  aria-checked={data.profile.notificationsEnabled}
                  onClick={() => {
                    playTap(data.profile.soundEnabled);
                    updateProfile({ notificationsEnabled: !data.profile.notificationsEnabled });
                  }}
                  className={`relative h-7 w-12 rounded-full transition-colors ${
                    data.profile.notificationsEnabled ? 'bg-sage' : 'bg-surface-muted border border-line'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      data.profile.notificationsEnabled ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {data.profile.notificationsEnabled && (
                <div className="grid grid-cols-2 gap-3 pl-8">
                  <label className="block">
                    <span className="text-xs text-muted">Daily reminder</span>
                    <input
                      type="time"
                      value={data.profile.dailyReminderTime}
                      onChange={(e) => updateProfile({ dailyReminderTime: e.target.value })}
                      className="mt-1 w-full min-h-[38px] rounded-xl bg-canvas border border-line px-3 text-xs text-ink tabular-nums"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs text-muted">End-of-day review</span>
                    <input
                      type="time"
                      value={data.profile.endOfDayReminderTime}
                      onChange={(e) => updateProfile({ endOfDayReminderTime: e.target.value })}
                      className="mt-1 w-full min-h-[38px] rounded-xl bg-canvas border border-line px-3 text-xs text-ink tabular-nums"
                    />
                  </label>
                </div>
              )}

              <div className="pl-8">
                <button
                  onClick={sendTestNotification}
                  className="min-h-[38px] px-3.5 rounded-xl border border-line bg-canvas text-xs font-medium text-ink hover:bg-surface-muted active:scale-[0.96] transition-all"
                >
                  Preview reminder
                </button>
              </div>
            </div>

            <div className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <RotateCcw className="h-5 w-5 text-coral" />
                <div>
                  <p className="text-sm font-semibold text-ink">Reset all progress</p>
                  <p className="text-xs text-muted">Start fresh at Level 1 with 0 XP</p>
                </div>
              </div>
              {confirmReset ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      resetAllData();
                      setConfirmReset(false);
                    }}
                    className="min-h-[38px] px-3 rounded-xl bg-coral text-white text-xs font-semibold"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[38px] px-2 text-xs text-muted"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    playTap(data.profile.soundEnabled);
                    setConfirmReset(true);
                  }}
                  className="min-h-[38px] px-3.5 rounded-xl border border-line bg-canvas text-xs font-medium text-coral hover:bg-coral-soft active:scale-[0.96] transition-all"
                >
                  Reset
                </button>
              )}
            </div>
          </section>

          {/* Recent Reminders Feed */}
          <section className="rounded-[2rem] bg-surface soft-card overflow-hidden">
            <div className="px-5 py-4 border-b border-line flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-ink">
                Reminders & milestones
              </h2>
              {unreadNotifs > 0 && (
                <button
                  onClick={() => {
                    playTap(data.profile.soundEnabled);
                    markNotificationsRead();
                  }}
                  className="text-xs font-medium text-sage hover:underline"
                >
                  Mark all read
                </button>
              )}
            </div>
            <ul className="divide-y divide-line max-h-[360px] overflow-y-auto">
              {data.notifications.slice(0, 15).map((n) => (
                <li key={n.id} className="px-5 py-3.5">
                  <p className="text-sm font-medium text-ink">{n.title}</p>
                  <p className="text-xs text-muted mt-0.5 leading-relaxed">{n.message}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
};

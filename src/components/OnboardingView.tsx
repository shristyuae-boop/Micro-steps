import React, { useState } from 'react';
import { CREATURES, INTEREST_OPTIONS } from '../data/catalog';
import { useEvolveStore } from '../store/useEvolveStore';
import type { CreatureId } from '../types/models';
import { playPetCreature, playTap } from '../utils/sound';
import { EvolvingSprite } from './EvolvingSprite';
import { ArrowLeft, ArrowRight, Bell, Check, Moon, Sun } from 'lucide-react';

export const OnboardingView: React.FC = () => {
  const { completeOnboarding, skipOnboarding, updateProfile, data } = useEvolveStore();
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [selectedCreature, setSelectedCreature] = useState<CreatureId>('moss');
  const [userName, setUserName] = useState('');
  const [characterName, setCharacterName] = useState(CREATURES[0].defaultName);
  const [interests, setInterests] = useState<string[]>(['Fitness', 'Reading', 'Personal development']);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [includeStarterChallenge, setIncludeStarterChallenge] = useState(true);
  const themeMode = data.profile.themeMode;

  const toggleInterest = (label: string) => {
    playTap(true);
    setInterests((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleSelectCreature = (id: CreatureId) => {
    playPetCreature(true);
    const prevMeta = CREATURES.find((c) => c.id === selectedCreature);
    const nextMeta = CREATURES.find((c) => c.id === id);
    setSelectedCreature(id);
    if (nextMeta && (!characterName.trim() || characterName === prevMeta?.defaultName)) {
      setCharacterName(nextMeta.defaultName);
    }
  };

  const handleFinish = () => {
    completeOnboarding({
      name: userName.trim() || 'Explorer',
      selectedCharacter: selectedCreature,
      characterName: characterName.trim() || CREATURES.find((c) => c.id === selectedCreature)!.defaultName,
      interests,
      themeMode,
      notificationsEnabled,
      includeStarterChallenge,
    });
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col px-5 py-6 sm:px-8 sm:py-10">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4">
          <span className="font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap">
            Project Evolve
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => updateProfile({ themeMode: themeMode === 'dark' ? 'light' : 'dark' })}
              aria-label="Toggle theme"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-muted hover:text-ink transition-colors"
            >
              {themeMode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={skipOnboarding}
              className="min-h-[40px] px-3 text-sm font-medium text-muted hover:text-ink transition-colors whitespace-nowrap"
            >
              Skip
            </button>
          </div>
        </div>

        {/* Step progress indicator */}
        <div className="mt-8 flex items-center gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i <= step ? 'bg-sage' : 'bg-surface-muted'
              }`}
            />
          ))}
        </div>

        {/* Step 0: Welcome */}
        {step === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-10 animate-panel-in">
            <div className="flex items-end justify-center gap-2 sm:gap-4 mb-8 flex-wrap">
              {CREATURES.map((c, idx) => (
                <div
                  key={c.id}
                  className={`rounded-3xl bg-[#F6F2E9] dark:bg-[#EAE4D6] border border-line flex items-center justify-center shadow-sm ${
                    idx === 2 ? 'w-24 h-24 sm:w-28 sm:h-28' : 'w-16 h-16 sm:w-20 sm:h-20'
                  }`}
                >
                  <EvolvingSprite
                    creatureId={c.id}
                    stage={idx === 2 ? 'growing' : 'baby'}
                    expression={idx === 2 ? 'happy' : 'neutral'}
                    className={
                      idx === 2
                        ? 'w-20 h-20 sm:w-24 sm:h-24 animate-creature-happy'
                        : 'w-14 h-14 sm:w-16 sm:h-16 animate-creature-idle'
                    }
                  />
                </div>
              ))}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-ink text-balance max-w-2xl">
              Welcome to Project Evolve
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted max-w-xl leading-relaxed">
              Build better habits. Keep your promises. Watch yourself evolve.
            </p>
            <p className="mt-2 text-sm text-muted max-w-md">
              Every promise you keep to yourself makes your companion stronger and brings your real-life rewards closer.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center gap-3 w-full max-w-sm">
              <button
                onClick={() => setStep(1)}
                className="w-full min-h-[50px] px-6 rounded-xl bg-sage text-white font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.99] transition-all"
              >
                Get started
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 1: Character Selection & Names */}
        {step === 1 && (
          <div className="flex-1 py-8 animate-panel-in">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              Choose your companion
            </h2>
            <p className="mt-2 text-sm text-muted">
              Each companion begins at Level 1 and grows alongside every daily habit you complete.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CREATURES.map((c) => {
                const active = selectedCreature === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectCreature(c.id)}
                    className={`text-left rounded-3xl p-5 border transition-all flex items-center gap-4 min-h-[112px] ${
                      active
                        ? 'bg-surface border-sage ring-2 ring-sage/20'
                        : 'bg-surface border-line hover:bg-surface-muted/60'
                    }`}
                  >
                    <div className="w-20 h-20 shrink-0 rounded-2xl bg-[#F6F2E9] dark:bg-[#EAE4D6] border border-line flex items-center justify-center">
                      <EvolvingSprite
                        creatureId={c.id}
                        stage="baby"
                        expression={active ? 'excited' : 'happy'}
                        className={`w-16 h-16 ${active ? 'animate-creature-happy' : ''}`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-bold text-ink truncate">
                          {c.species}
                        </span>
                        {active && (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage text-white">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted mt-0.5">
                        {c.element} · Level 1
                      </p>
                      <p className="text-xs text-muted mt-2 leading-relaxed">
                        {c.tagline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-sm font-medium text-ink">Your name</span>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="e.g. Maya"
                  className="mt-1.5 w-full min-h-[48px] rounded-xl bg-surface border border-line px-4 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-sage"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-ink">Name your companion</span>
                <input
                  type="text"
                  value={characterName}
                  onChange={(e) => setCharacterName(e.target.value)}
                  placeholder="e.g. Clover"
                  className="mt-1.5 w-full min-h-[48px] rounded-xl bg-surface border border-line px-4 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-sage"
                />
              </label>
            </div>

            <div className="mt-8 flex items-center justify-between gap-4">
              <button
                onClick={() => setStep(0)}
                className="min-h-[48px] px-5 rounded-xl border border-line bg-surface text-sm font-medium text-ink flex items-center gap-2 hover:bg-surface-muted transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button
                onClick={() => setStep(2)}
                className="min-h-[48px] px-6 rounded-xl bg-sage text-white text-sm font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Personalization */}
        {step === 2 && (
          <div className="flex-1 py-8 animate-panel-in">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              Personalize your space
            </h2>
            <p className="mt-2 text-sm text-muted">
              Choose the areas you care most about right now. You can adjust everything later.
            </p>

            <div className="mt-6">
              <p className="text-sm font-medium text-ink mb-3">Interests</p>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((item) => {
                  const active = interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleInterest(item)}
                      className={`min-h-[42px] px-4 rounded-xl text-sm font-medium border transition-colors ${
                        active
                          ? 'bg-sage text-white border-sage'
                          : 'bg-surface text-ink border-line hover:bg-surface-muted'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-surface border border-line p-5">
                <p className="text-sm font-medium text-ink mb-3">Preferred theme</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateProfile({ themeMode: 'light' })}
                    className={`min-h-[44px] rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                      themeMode === 'light'
                        ? 'bg-surface-muted border-sage text-ink'
                        : 'border-line text-muted hover:text-ink'
                    }`}
                  >
                    <Sun className="h-4 w-4" />
                    Light
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProfile({ themeMode: 'dark' })}
                    className={`min-h-[44px] rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                      themeMode === 'dark'
                        ? 'bg-surface-muted border-sage text-ink'
                        : 'border-line text-muted hover:text-ink'
                    }`}
                  >
                    <Moon className="h-4 w-4" />
                    Dark
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-surface border border-line p-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-ink flex items-center gap-2">
                    <Bell className="h-4 w-4 text-muted" />
                    Daily reminders
                  </p>
                  <p className="text-xs text-muted mt-1">
                    Gentle nudges for quests, milestones, and rewards.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={notificationsEnabled}
                  onClick={() => setNotificationsEnabled((v) => !v)}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                    notificationsEnabled ? 'bg-sage' : 'bg-surface-muted border border-line'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      notificationsEnabled ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            <label className="mt-4 flex items-start gap-3 rounded-2xl bg-surface border border-line p-5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeStarterChallenge}
                onChange={(e) => setIncludeStarterChallenge(e.target.checked)}
                className="mt-0.5 h-5 w-5 accent-[#3D7A52] rounded"
              />
              <div>
                <p className="text-sm font-medium text-ink">
                  Start with the 21-Day Self Improvement template
                </p>
                <p className="text-xs text-muted mt-1">
                  Includes 6 balanced daily habits and 2 promised rewards you can edit anytime. Uncheck to begin with a blank slate at Level 1, 0 XP.
                </p>
              </div>
            </label>

            <div className="mt-8 flex items-center justify-between gap-4">
              <button
                onClick={() => setStep(1)}
                className="min-h-[48px] px-5 rounded-xl border border-line bg-surface text-sm font-medium text-ink flex items-center gap-2 hover:bg-surface-muted transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button
                onClick={handleFinish}
                className="min-h-[48px] px-6 rounded-xl bg-sage text-white text-sm font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity"
              >
                Begin my journey
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

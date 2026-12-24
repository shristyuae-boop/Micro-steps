import React, { useState } from 'react';
import type { ChallengeTemplate } from './data/catalog';
import { EvolveProvider, useEvolveStore } from './store/useEvolveStore';
import type { NavTab } from './types/models';
import { playTap } from './utils/sound';
import { CalendarView } from './components/CalendarView';
import { ChallengesView } from './components/ChallengesView';
import { CreateChallengeModal } from './components/CreateChallengeModal';
import { HomeView } from './components/HomeView';
import { LevelUpModal } from './components/LevelUpModal';
import { OnboardingView } from './components/OnboardingView';
import { ProfileView } from './components/ProfileView';
import { ReportsView } from './components/ReportsView';
import { RewardChestModal } from './components/RewardChestModal';
import { RewardsView } from './components/RewardsView';
import {
  BarChart3,
  Calendar,
  Gift,
  Home,
  Moon,
  Plus,
  Sun,
  Target,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';

const PRIMARY_TABS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'challenges', label: 'Challenges', icon: Target },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'profile', label: 'Profile', icon: User },
];

const AppShell: React.FC = () => {
  const {
    data,
    celebration,
    toast,
    dismissToast,
    clearLevelUp,
    clearRewardCelebration,
    toggleTheme,
    updateProfile,
  } = useEvolveStore();

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createTemplate, setCreateTemplate] = useState<ChallengeTemplate | null>(null);

  if (!data.profile.onboardingComplete) {
    return <OnboardingView />;
  }

  const unlockedRewardCount = data.rewards.filter((r) => r.status === 'unlocked').length;

  const openChallengeDetail = (challengeId: string) => {
    setSelectedChallengeId(challengeId);
    setActiveTab('challenges');
  };

  const openCreateChallenge = (tpl: ChallengeTemplate | null = null) => {
    playTap(data.profile.soundEnabled);
    setCreateTemplate(tpl);
    setCreateOpen(true);
  };

  const handleSelectTab = (tab: NavTab) => {
    if (tab !== activeTab) playTap(data.profile.soundEnabled);
    setActiveTab(tab);
    if (tab !== 'challenges') {
      setSelectedChallengeId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSound = () => {
    const next = !data.profile.soundEnabled;
    updateProfile({ soundEnabled: next });
    if (next) playTap(true);
  };

  const handleToggleTheme = () => {
    playTap(data.profile.soundEnabled);
    toggleTheme();
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col lg:flex-row">
      {/* Calm Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-56 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-surface border-r border-line/70 px-4 py-6 justify-between">
        <div className="space-y-6">
          <div className="px-2">
            <span className="font-display text-xl font-bold tracking-tight text-ink whitespace-nowrap">
              Project Evolve
            </span>
          </div>

          <nav className="space-y-1">
            {PRIMARY_TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => handleSelectTab(id)}
                  className={`w-full min-h-[44px] px-3 rounded-xl text-sm font-medium flex items-center gap-3 transition-all active:scale-[0.97] whitespace-nowrap ${
                    active
                      ? 'bg-sage-soft text-sage font-semibold'
                      : 'text-muted hover:bg-surface-muted/70 hover:text-ink'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}

            <button
              onClick={() => handleSelectTab('rewards')}
              className={`w-full min-h-[44px] px-3 rounded-xl text-sm font-medium flex items-center justify-between gap-3 transition-all active:scale-[0.97] whitespace-nowrap ${
                activeTab === 'rewards'
                  ? 'bg-honey-soft text-honey font-semibold'
                  : 'text-muted hover:bg-surface-muted/70 hover:text-ink'
              }`}
            >
              <span className="flex items-center gap-3">
                <Gift className="h-[18px] w-[18px] shrink-0" />
                Rewards
              </span>
              {unlockedRewardCount > 0 && (
                <span className="font-mono text-xs font-semibold tabular-nums text-honey">
                  {unlockedRewardCount}
                </span>
              )}
            </button>
          </nav>

          <button
            onClick={() => openCreateChallenge(null)}
            className="w-full min-h-[44px] px-4 rounded-xl bg-sage text-white text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.97] transition-all whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            New challenge
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleSound}
            aria-label={data.profile.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="flex-1 min-h-[40px] rounded-xl bg-canvas text-xs font-medium text-muted hover:text-ink flex items-center justify-center gap-1.5 transition-colors active:scale-[0.96]"
          >
            {data.profile.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            {data.profile.soundEnabled ? 'SFX' : 'Muted'}
          </button>
          <button
            onClick={handleToggleTheme}
            aria-label="Toggle theme"
            className="flex-1 min-h-[40px] rounded-xl bg-canvas text-xs font-medium text-muted hover:text-ink flex items-center justify-center gap-1.5 transition-colors active:scale-[0.96]"
          >
            {data.profile.themeMode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {data.profile.themeMode === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </aside>

      {/* Mobile Compact Sticky Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 h-13 bg-surface/90 backdrop-blur-md border-b border-line/70 px-4 flex items-center justify-between gap-2">
        <span className="font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap">
          Project Evolve
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleSelectTab('rewards')}
            aria-label="Open rewards"
            className={`min-h-[38px] px-3 rounded-xl text-xs font-medium flex items-center gap-1.5 whitespace-nowrap active:scale-[0.96] transition-transform ${
              activeTab === 'rewards'
                ? 'bg-honey-soft text-honey'
                : 'bg-canvas text-ink'
            }`}
          >
            <Gift className="h-4 w-4 text-honey" />
            {unlockedRewardCount > 0 ? unlockedRewardCount : 'Rewards'}
          </button>
          <button
            onClick={handleToggleSound}
            aria-label={data.profile.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-canvas text-muted hover:text-ink active:scale-[0.95] transition-transform"
          >
            {data.profile.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            onClick={handleToggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-canvas text-muted hover:text-ink active:scale-[0.95] transition-transform"
          >
            {data.profile.themeMode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 pb-24 lg:pb-12">
        {activeTab === 'home' && (
          <HomeView
            onNavigate={handleSelectTab}
            onOpenChallenge={openChallengeDetail}
            onOpenCreateChallenge={() => openCreateChallenge(null)}
          />
        )}
        {activeTab === 'challenges' && (
          <ChallengesView
            selectedChallengeId={selectedChallengeId}
            onSelectChallenge={setSelectedChallengeId}
            onOpenCreate={openCreateChallenge}
          />
        )}
        {activeTab === 'calendar' && <CalendarView />}
        {activeTab === 'reports' && <ReportsView />}
        {activeTab === 'profile' && <ProfileView />}
        {activeTab === 'rewards' && <RewardsView />}
      </main>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/92 backdrop-blur-md border-t border-line/70 pb-safe">
        <div className="grid grid-cols-5 items-center h-16">
          {PRIMARY_TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => handleSelectTab(id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-all active:scale-[0.92] ${
                  active ? 'text-sage' : 'text-muted'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-medium tracking-tight">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      {createOpen && (
        <CreateChallengeModal
          initialTemplate={createTemplate}
          onClose={() => {
            setCreateOpen(false);
            setCreateTemplate(null);
          }}
        />
      )}

      {celebration.levelUp && (
        <LevelUpModal
          newLevel={celebration.levelUp.newLevel}
          evolvedTo={celebration.levelUp.evolvedTo}
          onClose={clearLevelUp}
        />
      )}

      {!celebration.levelUp && celebration.unlockedReward && (
        <RewardChestModal
          reward={celebration.unlockedReward}
          onClose={clearRewardCelebration}
        />
      )}

      {/* Subtle Toast */}
      {toast && (
        <button
          onClick={dismissToast}
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[90vw] rounded-2xl bg-ink text-canvas px-4 py-2.5 text-sm font-medium shadow-lg animate-panel-in"
        >
          {toast}
        </button>
      )}
    </div>
  );
};

export default function App() {
  return (
    <EvolveProvider>
      <AppShell />
    </EvolveProvider>
  );
}

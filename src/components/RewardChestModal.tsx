import React, { useEffect, useState } from 'react';
import { CHEST_IMAGE_PATH } from '../data/catalog';
import { useEvolveStore } from '../store/useEvolveStore';
import type { Reward } from '../types/models';
import { formatMoney, playChestOpen, playChestRattle } from '../utils/sound';
import { CreatureStage } from './CreatureStage';
import { ParticleBurst } from './ParticleBurst';
import { Gift, X } from 'lucide-react';

interface RewardChestModalProps {
  reward: Reward;
  onClose: () => void;
}

export const RewardChestModal: React.FC<RewardChestModalProps> = ({ reward, onClose }) => {
  const { data, claimReward } = useEvolveStore();
  const [phase, setPhase] = useState<'sealed' | 'revealed' | 'confirm'>('sealed');
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    playChestRattle(data.profile.soundEnabled);
    const t = window.setTimeout(() => {
      setPhase('revealed');
      setBurstKey(1);
      playChestOpen(data.profile.soundEnabled);
    }, 950);
    return () => window.clearTimeout(t);
  }, [data.profile.soundEnabled]);

  const challenge = data.challenges.find((c) => c.id === reward.challengeId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md rounded-[2rem] bg-surface soft-card p-6 sm:p-8 text-center shadow-2xl animate-modal-in overflow-hidden">
        <ParticleBurst
          triggerKey={burstKey}
          count={16}
          spread={120}
          colors={['#EBC15A', '#6FC28B', '#E88791', '#B1A1F0', '#73B0E6']}
        />

        <button
          onClick={onClose}
          aria-label="Close reward modal"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-surface-muted hover:text-ink transition-colors z-10"
        >
          <X className="h-5 w-5" />
        </button>

        {phase === 'sealed' && (
          <div className="py-6 flex flex-col items-center">
            <p className="text-xs font-medium text-honey mb-2">Reward unlocked</p>
            <h2 className="font-display text-2xl font-bold text-ink mb-6">
              Opening your chest…
            </h2>
            <div className="w-44 h-44 rounded-[2rem] bg-[#F6F2E9] soft-card flex items-center justify-center animate-chest-shake">
              <img
                src={CHEST_IMAGE_PATH}
                alt="Opening treasure chest"
                referrerPolicy="no-referrer"
                className="w-36 h-36 object-contain pixelated mix-blend-multiply"
              />
            </div>
            <button
              onClick={() => {
                setPhase('revealed');
                setBurstKey((k) => k + 1);
                playChestOpen(data.profile.soundEnabled);
              }}
              className="mt-6 text-sm font-medium text-muted hover:text-ink underline underline-offset-4"
            >
              Open now
            </button>
          </div>
        )}

        {phase === 'revealed' && (
          <div className="relative z-10 flex flex-col items-center animate-chest-burst">
            <p className="text-xs font-medium text-honey mb-1">Reward unlocked</p>
            <h2 className="font-display text-2xl font-bold text-ink text-balance">
              {reward.name}
            </h2>
            <p className="mt-1 text-xs text-muted">
              {reward.category}
              {reward.estimatedCost ? ` · ${formatMoney(reward.estimatedCost, reward.currency)}` : ''}
              {challenge ? ` · ${challenge.name}` : ''}
            </p>

            <div className="mt-5 flex items-center justify-center gap-4">
              {reward.imageUrl ? (
                <img
                  src={reward.imageUrl}
                  alt={reward.name}
                  referrerPolicy="no-referrer"
                  className="h-28 w-28 rounded-2xl object-cover border border-line"
                />
              ) : (
                <div className="h-28 w-28 rounded-3xl bg-honey-soft flex items-center justify-center animate-gentle-pulse">
                  <Gift className="h-12 w-12 text-honey" />
                </div>
              )}
              <CreatureStage
                creatureId={data.profile.selectedCharacter}
                level={data.profile.level}
                expression="celebrating"
                equippedHat={data.profile.equippedHat}
                equippedAccessory={data.profile.equippedAccessory}
                size="sm"
                showStageBackdrop={false}
              />
            </div>

            {reward.promiseText && (
              <div className="mt-5 w-full rounded-2xl bg-surface-muted p-4 text-left">
                <p className="text-xs text-muted mb-1">Your promise</p>
                <p className="text-sm font-medium text-ink leading-relaxed">
                  “{reward.promiseText}”
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-2 w-full">
              <button
                onClick={() => setPhase('confirm')}
                className="w-full min-h-[48px] rounded-xl bg-sage text-white font-semibold text-sm hover:opacity-90 active:scale-[0.97] transition-all"
              >
                Claim my reward
              </button>
              <button
                onClick={onClose}
                className="w-full min-h-[44px] rounded-xl text-sm font-medium text-muted hover:bg-surface-muted hover:text-ink transition-colors"
              >
                Later
              </button>
            </div>
          </div>
        )}

        {phase === 'confirm' && (
          <div className="relative z-10 py-4 flex flex-col items-center animate-panel-in">
            <div className="h-16 w-16 rounded-2xl bg-honey-soft flex items-center justify-center mb-4">
              <Gift className="h-8 w-8 text-honey" />
            </div>
            <h2 className="font-display text-2xl font-bold text-ink">
              Did you get your reward?
            </h2>
            <p className="mt-2 text-sm text-muted max-w-xs leading-relaxed">
              Mark “{reward.name}” as claimed once you’ve treated yourself.
            </p>
            <div className="mt-6 flex flex-col gap-2 w-full">
              <button
                onClick={() => {
                  claimReward(reward.id);
                  onClose();
                }}
                className="w-full min-h-[48px] rounded-xl bg-sage text-white font-semibold text-sm hover:opacity-90 active:scale-[0.97] transition-all"
              >
                Yes, I claimed it!
              </button>
              <button
                onClick={onClose}
                className="w-full min-h-[44px] rounded-xl bg-surface-muted text-sm font-medium text-ink hover:opacity-85 transition-opacity"
              >
                Not yet
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

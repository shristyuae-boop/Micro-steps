import React, { useEffect, useState } from 'react';
import { getEvolutionStage } from '../engine/gameEngine';
import { useEvolveStore } from '../store/useEvolveStore';
import type { EvolutionStage } from '../types/models';
import { CreatureStage } from './CreatureStage';
import { ParticleBurst } from './ParticleBurst';
import { X } from 'lucide-react';

interface LevelUpModalProps {
  newLevel: number;
  evolvedTo?: EvolutionStage;
  onClose: () => void;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({ newLevel, evolvedTo, onClose }) => {
  const { data } = useEvolveStore();
  const stage = getEvolutionStage(newLevel);
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setBurstKey(1), 120);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-sm rounded-[2rem] bg-surface soft-card p-6 sm:p-8 text-center shadow-2xl animate-modal-in overflow-hidden">
        <ParticleBurst
          triggerKey={burstKey}
          count={16}
          spread={115}
          colors={['#B1A1F0', '#EBC15A', '#6FC28B', '#E88791', '#73B0E6']}
        />
        <button
          onClick={onClose}
          aria-label="Close level up modal"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-surface-muted hover:text-ink transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <p className="text-xs font-medium text-lavender mb-1">
          {evolvedTo ? 'Companion evolved' : 'Level up'}
        </p>
        <h2 className="font-display text-2xl font-bold text-ink">
          {evolvedTo
            ? `${data.profile.characterName} reached ${stage.label}!`
            : `Level ${newLevel} reached!`}
        </h2>

        <div className="my-5 flex justify-center">
          <CreatureStage
            creatureId={data.profile.selectedCharacter}
            level={newLevel}
            expression="celebrating"
            equippedHat={data.profile.equippedHat}
            equippedAccessory={data.profile.equippedAccessory}
            equippedBackground={data.profile.equippedBackground}
            size="md"
          />
        </div>

        <p className="text-sm text-muted leading-relaxed">
          {evolvedTo
            ? `${stage.description} You earned +50 evolution bonus XP.`
            : `Every promise you keep makes ${data.profile.characterName} stronger.`}
        </p>

        <button
          onClick={onClose}
          className="mt-6 w-full min-h-[48px] rounded-xl bg-lavender text-white font-semibold text-sm hover:opacity-90 active:scale-[0.99] transition-all"
        >
          Keep going
        </button>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { CREATURE_MAP, CUSTOMIZATION_ITEMS, EVOLUTION_STAGES } from '../data/catalog';
import { getEvolutionStage } from '../engine/gameEngine';
import type { FloatingXP } from '../store/useEvolveStore';
import type { CreatureId, EvolutionStage, ExpressionType } from '../types/models';
import { playPetCreature, triggerHaptic } from '../utils/sound';
import { EvolvingSprite } from './EvolvingSprite';
import { ParticleBurst } from './ParticleBurst';

interface CreatureStageProps {
  creatureId: CreatureId;
  level: number;
  expression?: ExpressionType;
  equippedHat?: string | null;
  equippedAccessory?: string | null;
  equippedBackground?: string;
  size?: 'sm' | 'md' | 'lg';
  floatingXPs?: FloatingXP[];
  showStageBackdrop?: boolean;
  interactive?: boolean;
  soundEnabled?: boolean;
  hapticsEnabled?: boolean;
  onPet?: () => void;
  equipPulseKey?: number;
  previewStage?: EvolutionStage;
}

const EXPRESSION_LABEL: Record<ExpressionType, string> = {
  very_happy: 'Very happy',
  happy: 'Happy',
  neutral: 'Calm',
  sleepy: 'Sleepy',
  excited: 'Excited',
  celebrating: 'Celebrating',
};

const AMBIENT_COLOR: Record<CreatureId, string> = {
  moss: '#6FC28B',
  ripple: '#73B0E6',
  spark: '#EBC15A',
  luma: '#B1A1F0',
  ember: '#EA847A',
};

export const CreatureStage: React.FC<CreatureStageProps> = ({
  creatureId,
  level,
  expression = 'happy',
  equippedHat = 'hat_none',
  equippedAccessory = 'acc_none',
  equippedBackground = 'bg_meadow',
  size = 'lg',
  floatingXPs = [],
  showStageBackdrop = true,
  interactive = false,
  soundEnabled = true,
  hapticsEnabled = true,
  onPet,
  equipPulseKey = 0,
  previewStage,
}) => {
  const creature = CREATURE_MAP[creatureId];
  const actualStage = getEvolutionStage(level);
  const stage = previewStage
    ? EVOLUTION_STAGES.find((s) => s.id === previewStage) || actualStage
    : actualStage;

  const bgItem =
    CUSTOMIZATION_ITEMS.find((i) => i.id === equippedBackground && i.slot === 'background') ||
    CUSTOMIZATION_ITEMS.find((i) => i.id === 'bg_meadow');

  const [petTick, setPetTick] = useState(0);
  const [isPetting, setIsPetting] = useState(false);

  // Trigger a joyful bounce whenever a user equips an item or previews a stage
  useEffect(() => {
    if (equipPulseKey <= 0) return;
    setIsPetting(true);
    const t = window.setTimeout(() => setIsPetting(false), 580);
    return () => window.clearTimeout(t);
  }, [equipPulseKey]);

  const handlePet = () => {
    if (!interactive) return;
    setPetTick((t) => t + 1);
    setIsPetting(true);
    playPetCreature(soundEnabled);
    triggerHaptic(hapticsEnabled, [10, 20, 10]);
    onPet?.();
    window.setTimeout(() => setIsPetting(false), 620);
  };

  const animClass = isPetting
    ? 'animate-creature-pet'
    : expression === 'celebrating' || expression === 'excited'
    ? 'animate-creature-celebrating'
    : expression === 'very_happy' || expression === 'happy'
    ? 'animate-creature-happy'
    : expression === 'sleepy'
    ? 'animate-creature-sleepy'
    : 'animate-creature-idle';

  const boxSize =
    size === 'sm'
      ? 'w-20 h-20'
      : size === 'md'
      ? 'w-32 h-32'
      : 'w-52 h-52 sm:w-60 sm:h-60';

  const spriteSize =
    size === 'sm'
      ? 'w-16 h-16'
      : size === 'md'
      ? 'w-28 h-28'
      : 'w-44 h-44 sm:w-52 sm:h-52';

  const moteColor = AMBIENT_COLOR[creatureId];
  const StageWrapper = interactive ? 'button' : 'div';

  const bgGradientClasses = `${bgItem?.previewClass || 'from-[#F6F2E9] to-[#EAE3D2]'} ${
    bgItem?.darkPreviewClass || 'dark:from-[#EAE4D5] dark:to-[#DDD5C1]'
  }`;

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Floating XP feedback popups */}
      {floatingXPs.map((item) => (
        <div
          key={item.id}
          className="pointer-events-none absolute -top-4 z-30 animate-xp-float font-mono text-sm font-semibold tabular-nums text-sage bg-surface soft-card rounded-full px-3.5 py-1 border border-line/60"
        >
          +{item.amount} XP{item.label ? ` · ${item.label}` : ''}
        </div>
      ))}

      <StageWrapper
        {...(interactive
          ? {
              type: 'button' as const,
              onClick: handlePet,
              'aria-label': `Tap to pet ${creature.species}`,
            }
          : {})}
        className={`group relative flex items-center justify-center rounded-[2rem] transition-colors duration-300 ${
          interactive
            ? 'cursor-pointer active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-sage/50'
            : ''
        } ${boxSize} ${
          showStageBackdrop ? `bg-gradient-to-b ${bgGradientClasses} soft-card` : ''
        }`}
      >
        {/* Ambient drifting pixel sparkles / petals */}
        {size === 'lg' && showStageBackdrop && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem]">
            <span
              className="absolute left-6 top-8 h-2 w-2 rounded-[2px] animate-ambient-drift"
              style={{ backgroundColor: moteColor }}
            />
            <span
              className="absolute right-7 top-12 h-1.5 w-1.5 rounded-[2px] animate-ambient-drift-alt"
              style={{ backgroundColor: moteColor }}
            />
            <span
              className="absolute left-10 bottom-12 h-1.5 w-1.5 rounded-[2px] animate-ambient-drift-alt"
              style={{ backgroundColor: '#EBC15A', animationDelay: '0.8s' }}
            />
            <span
              className="absolute right-9 bottom-10 h-2 w-2 rounded-[2px] animate-ambient-drift"
              style={{ backgroundColor: moteColor, animationDelay: '1.2s' }}
            />
          </div>
        )}

        {/* Evolution aura for Evolved / Legendary */}
        {(stage.id === 'evolved' || stage.id === 'legendary' || equippedAccessory === 'acc_aura') && (
          <div
            className="pointer-events-none absolute inset-4 rounded-full animate-gentle-pulse"
            style={{
              background:
                stage.id === 'legendary' || equippedAccessory === 'acc_aura'
                  ? 'radial-gradient(circle, rgba(235,193,90,0.48) 0%, rgba(235,193,90,0) 70%)'
                  : 'radial-gradient(circle, rgba(177,161,240,0.36) 0%, rgba(177,161,240,0) 70%)',
            }}
          />
        )}

        {/* Equip / stage preview sparkle burst */}
        {equipPulseKey > 0 && (
          <ParticleBurst
            triggerKey={equipPulseKey}
            count={10}
            spread={64}
            colors={['#EBC15A', '#6FC28B', '#B1A1F0', '#E88791']}
          />
        )}

        {/* Tap heart & sparkle burst */}
        {interactive && petTick > 0 && (
          <>
            <ParticleBurst
              triggerKey={petTick}
              count={8}
              spread={58}
              colors={['#E88791', '#EBC15A', moteColor]}
            />
            <div
              key={`heart-${petTick}`}
              aria-hidden="true"
              className="pointer-events-none absolute top-7 z-30 flex gap-4"
            >
              <svg
                viewBox="0 0 12 10"
                className="w-5 h-4 pixelated animate-heart-float"
                style={{ '--hx': '-14px' } as React.CSSProperties}
              >
                <path
                  d="M2 0h3v1h2V0h3v1h1v1h1v3h-1v1h-1v1H9v1H8v1H7v1H5V9H4V8H3V7H2V6H1V5H0V2h1V1h1V0z"
                  fill="#E88791"
                />
              </svg>
              <svg
                viewBox="0 0 12 10"
                className="w-4 h-3.5 pixelated animate-heart-float"
                style={{ '--hx': '18px', animationDelay: '90ms' } as React.CSSProperties}
              >
                <path
                  d="M2 0h3v1h2V0h3v1h1v1h1v3h-1v1h-1v1H9v1H8v1H7v1H5V9H4V8H3V7H2V6H1V5H0V2h1V1h1V0z"
                  fill="#EBC15A"
                />
              </svg>
            </div>
          </>
        )}

        {/* Soft ground shadow */}
        {size !== 'sm' && (
          <div className="pointer-events-none absolute bottom-5 h-3 w-24 rounded-full bg-[#23262A]/12 blur-[3px]" />
        )}

        {/* Native evolving pixel-art character */}
        <div className={`relative z-10 flex items-center justify-center ${spriteSize} ${animClass}`}>
          <EvolvingSprite
            creatureId={creatureId}
            stage={stage.id}
            expression={expression}
            equippedHat={size === 'sm' ? 'hat_none' : equippedHat}
            equippedAccessory={size === 'sm' ? 'acc_none' : equippedAccessory}
            className="w-full h-full"
          />
        </div>

        {/* Sleepy indicator */}
        {size !== 'sm' && expression === 'sleepy' && (
          <span className="pointer-events-none absolute top-6 right-7 font-display text-sm font-semibold text-[#6C7179] animate-ambient-drift">
            zZz
          </span>
        )}
      </StageWrapper>

      {size === 'lg' && (
        <div className="mt-3.5 flex items-center gap-2 text-xs text-muted">
          <span>
            {previewStage && previewStage !== actualStage.id
              ? `${stage.label} preview`
              : stage.label}
          </span>
          <span aria-hidden="true">·</span>
          <span>{EXPRESSION_LABEL[expression]}</span>
          {interactive && (
            <>
              <span aria-hidden="true">·</span>
              <span>Tap to pet</span>
            </>
          )}
        </div>
      )}
    </div>
  );
};

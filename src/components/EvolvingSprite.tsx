import React, { useEffect, useState } from 'react';
import type { CreatureId, EvolutionStage, ExpressionType } from '../types/models';

interface EvolvingSpriteProps {
  creatureId: CreatureId;
  stage: EvolutionStage;
  expression?: ExpressionType;
  equippedHat?: string | null;
  equippedAccessory?: string | null;
  className?: string;
}

interface Palette {
  outline: string;
  shade: string;
  base: string;
  light: string;
  belly: string;
  accent: string;
  cheek: string;
  eye: string;
  gold: string;
}

const PALETTES: Record<CreatureId, Palette> = {
  moss: {
    outline: '#1F3628',
    shade: '#3C7A52',
    base: '#6DB880',
    light: '#A5E2AE',
    belly: '#EAF5DA',
    accent: '#F49BB2', // blossom
    cheek: '#F28E9C',
    eye: '#1E2822',
    gold: '#F5CB5C',
  },
  ripple: {
    outline: '#1D3347',
    shade: '#3E76A8',
    base: '#73B2E3',
    light: '#B0DCFA',
    belly: '#EEF7FD',
    accent: '#76E2DC', // tide crest / pearl
    cheek: '#F09CA8',
    eye: '#1A2736',
    gold: '#F5CB5C',
  },
  spark: {
    outline: '#4A3114',
    shade: '#C98A1A',
    base: '#F3C743',
    light: '#FDE894',
    belly: '#FFF7DA',
    accent: '#F08860', // solar flare
    cheek: '#EE7F76',
    eye: '#2E2012',
    gold: '#FFF0A8',
  },
  luma: {
    outline: '#2D2047',
    shade: '#6E57AD',
    base: '#A58EE3',
    light: '#D3C5F8',
    belly: '#F4F0FD',
    accent: '#FDE078', // crescent star
    cheek: '#ECA0CA',
    eye: '#251B3A',
    gold: '#FFE27A',
  },
  ember: {
    outline: '#421E1B',
    shade: '#AB4135',
    base: '#E26A56',
    light: '#F89F88',
    belly: '#FDE2A0',
    accent: '#FFC845', // lantern flame
    cheek: '#F79A85',
    eye: '#2C1816',
    gold: '#FFE37A',
  },
};

/** Helper pixel rect generator for crisp retro SVG art */
const Px: React.FC<{ x: number; y: number; w?: number; h?: number; fill: string; opacity?: number }> = ({
  x,
  y,
  w = 1,
  h = 1,
  fill,
  opacity,
}) => (
  <rect x={x} y={y} width={w} height={h} fill={fill} opacity={opacity} />
);

export const EvolvingSprite: React.FC<EvolvingSpriteProps> = ({
  creatureId,
  stage,
  expression = 'happy',
  equippedHat = 'hat_none',
  equippedAccessory = 'acc_none',
  className = '',
}) => {
  const p = PALETTES[creatureId];
  const [blinking, setBlinking] = useState(false);

  // Cozy natural idle blink every ~3.6 seconds
  useEffect(() => {
    const id = window.setInterval(() => {
      setBlinking(true);
      window.setTimeout(() => setBlinking(false), 150);
    }, 3600 + (creatureId.charCodeAt(0) % 5) * 280);
    return () => window.clearInterval(id);
  }, [creatureId]);

  const isBaby = stage === 'baby';
  const isGrowing = stage === 'growing';
  const isEvolved = stage === 'evolved';
  const isLegendary = stage === 'legendary';
  const hasWings = isEvolved || isLegendary;

  // Compute body vertical position inside 28x28 grid so hats & halos always fit cleanly
  const bodyTop = isBaby ? 13 : isGrowing ? 11 : 10;
  const eyeY = isBaby ? 16 : isGrowing ? 14 : 13;
  const headCrownY = bodyTop - 1;
  const neckY = isBaby ? 19 : isGrowing ? 18 : 17;

  const renderEyes = () => {
    if (expression === 'sleepy' || blinking) {
      return (
        <>
          <Px x={10} y={eyeY + 1} w={2} h={1} fill={p.eye} />
          <Px x={16} y={eyeY + 1} w={2} h={1} fill={p.eye} />
          {/* Tiny calm mouth */}
          <Px x={13} y={eyeY + 2} w={2} h={1} fill={p.outline} opacity={0.75} />
        </>
      );
    }

    if (expression === 'celebrating' || expression === 'excited') {
      return (
        <>
          {/* Happy ^ ^ eyes */}
          <Px x={10} y={eyeY + 1} w={1} h={1} fill={p.eye} />
          <Px x={11} y={eyeY} w={1} h={1} fill={p.eye} />
          <Px x={12} y={eyeY + 1} w={1} h={1} fill={p.eye} />
          <Px x={15} y={eyeY + 1} w={1} h={1} fill={p.eye} />
          <Px x={16} y={eyeY} w={1} h={1} fill={p.eye} />
          <Px x={17} y={eyeY + 1} w={1} h={1} fill={p.eye} />
          {/* Open joyful smile */}
          <Px x={13} y={eyeY + 2} w={2} h={1} fill={p.outline} />
          <Px x={13} y={eyeY + 3} w={2} h={1} fill={p.cheek} />
        </>
      );
    }

    // Standard bright sparkly pixel eyes
    return (
      <>
        <Px x={10} y={eyeY} w={2} h={2} fill={p.eye} />
        <Px x={10} y={eyeY} w={1} h={1} fill="#FFFFFF" />
        <Px x={16} y={eyeY} w={2} h={2} fill={p.eye} />
        <Px x={16} y={eyeY} w={1} h={1} fill="#FFFFFF" />
        {/* Warm smile */}
        {expression === 'very_happy' || expression === 'happy' ? (
          <>
            <Px x={12} y={eyeY + 2} w={1} h={1} fill={p.outline} />
            <Px x={13} y={eyeY + 3} w={2} h={1} fill={p.outline} />
            <Px x={15} y={eyeY + 2} w={1} h={1} fill={p.outline} />
          </>
        ) : (
          <Px x={13} y={eyeY + 2} w={2} h={1} fill={p.outline} />
        )}
      </>
    );
  };

  /** Species-specific silhouettes that genuinely grow and transform per stage */
  const renderBackFeatures = () => {
    // Legendary golden floating halo ring behind crown
    const halo = isLegendary && (
      <g className="animate-ambient-drift" style={{ transformOrigin: '14px 6px' }}>
        <Px x={9} y={2} w={10} h={1} fill={p.gold} />
        <Px x={7} y={3} w={2} h={1} fill={p.gold} />
        <Px x={19} y={3} w={2} h={1} fill={p.gold} />
        <Px x={8} y={4} w={12} h={1} fill={p.gold} opacity={0.45} />
        {/* Floating side orbs */}
        <Px x={2} y={11} w={2} h={2} fill={p.gold} />
        <Px x={24} y={11} w={2} h={2} fill={p.gold} />
      </g>
    );

    if (creatureId === 'moss') {
      return (
        <>
          {halo}
          {/* Forest leaf ears / blooming canopy */}
          {isBaby && (
            <>
              <Px x={8} y={10} w={3} h={2} fill={p.light} />
              <Px x={7} y={11} w={2} h={1} fill={p.shade} />
              <Px x={17} y={10} w={3} h={2} fill={p.light} />
              <Px x={19} y={11} w={2} h={1} fill={p.shade} />
            </>
          )}
          {isGrowing && (
            <>
              {/* Larger fern ears + side sprout tail */}
              <Px x={6} y={8} w={4} h={3} fill={p.shade} />
              <Px x={7} y={8} w={3} h={2} fill={p.light} />
              <Px x={18} y={8} w={4} h={3} fill={p.shade} />
              <Px x={18} y={8} w={3} h={2} fill={p.light} />
              <Px x={21} y={18} w={3} h={2} fill={p.base} />
              <Px x={22} y={17} w={2} h={1} fill={p.light} />
            </>
          )}
          {hasWings && (
            <>
              {/* Lush leafy cape-wings */}
              <Px x={3} y={12} w={5} h={5} fill={p.shade} />
              <Px x={4} y={12} w={4} h={3} fill={p.base} />
              <Px x={5} y={11} w={3} h={2} fill={p.light} />
              <Px x={20} y={12} w={5} h={5} fill={p.shade} />
              <Px x={20} y={12} w={4} h={3} fill={p.base} />
              <Px x={20} y={11} w={3} h={2} fill={p.light} />
              {/* Vines / blossoms at shoulders */}
              <Px x={5} y={10} w={2} h={2} fill={p.accent} />
              <Px x={21} y={10} w={2} h={2} fill={p.accent} />
              {isLegendary && (
                <>
                  <Px x={2} y={10} w={2} h={3} fill={p.gold} opacity={0.85} />
                  <Px x={24} y={10} w={2} h={3} fill={p.gold} opacity={0.85} />
                </>
              )}
            </>
          )}
        </>
      );
    }

    if (creatureId === 'ripple') {
      return (
        <>
          {halo}
          {/* Cute water-otter tail + growing hydro fins */}
          <Px x={20} y={isBaby ? 19 : 18} w={3} h={2} fill={p.outline} />
          <Px x={20} y={isBaby ? 19 : 18} w={2} h={2} fill={p.base} />
          <Px x={22} y={isBaby ? 18 : 16} w={2} h={2} fill={p.light} />
          {isGrowing && (
            <>
              {/* Cheek fins & longer curly tail */}
              <Px x={6} y={12} w={2} h={3} fill={p.accent} />
              <Px x={20} y={12} w={2} h={3} fill={p.accent} />
              <Px x={22} y={14} w={2} h={2} fill={p.accent} />
            </>
          )}
          {hasWings && (
            <>
              {/* Flowing wave-wing fins */}
              <Px x={2} y={12} w={5} h={5} fill={p.shade} />
              <Px x={3} y={11} w={4} h={4} fill={p.accent} />
              <Px x={4} y={12} w={2} h={2} fill="#FFFFFF" opacity={0.7} />
              <Px x={21} y={12} w={5} h={5} fill={p.shade} />
              <Px x={21} y={11} w={4} h={4} fill={p.accent} />
              <Px x={22} y={12} w={2} h={2} fill="#FFFFFF" opacity={0.7} />
            </>
          )}
        </>
      );
    }

    if (creatureId === 'spark') {
      return (
        <>
          {halo}
          {/* Golden fluff ears / solar rays */}
          {isGrowing && (
            <>
              <Px x={6} y={11} w={2} h={2} fill={p.accent} />
              <Px x={20} y={11} w={2} h={2} fill={p.accent} />
            </>
          )}
          {hasWings && (
            <>
              {/* Radiant sun-ray wings */}
              <Px x={2} y={11} w={5} h={2} fill={p.accent} />
              <Px x={3} y={14} w={4} h={2} fill={p.base} />
              <Px x={2} y={17} w={5} h={2} fill={p.shade} />
              <Px x={21} y={11} w={5} h={2} fill={p.accent} />
              <Px x={21} y={14} w={4} h={2} fill={p.base} />
              <Px x={21} y={17} w={5} h={2} fill={p.shade} />
              {isLegendary && (
                <>
                  <Px x={4} y={8} w={2} h={2} fill={p.gold} />
                  <Px x={22} y={8} w={2} h={2} fill={p.gold} />
                </>
              )}
            </>
          )}
        </>
      );
    }

    if (creatureId === 'luma') {
      return (
        <>
          {halo}
          {/* Mothluma fluffy tail */}
          <Px x={20} y={isBaby ? 19 : 17} w={3} h={3} fill={p.shade} />
          <Px x={21} y={isBaby ? 19 : 17} w={2} h={2} fill={p.light} />
          {/* Evolving starlight moth wings */}
          {isBaby && (
            <>
              <Px x={6} y={15} w={2} h={3} fill={p.light} />
              <Px x={20} y={15} w={2} h={3} fill={p.light} />
            </>
          )}
          {isGrowing && (
            <>
              <Px x={4} y={12} w={4} h={5} fill={p.shade} />
              <Px x={5} y={13} w={3} h={3} fill={p.light} />
              <Px x={20} y={12} w={4} h={5} fill={p.shade} />
              <Px x={20} y={13} w={3} h={3} fill={p.light} />
              <Px x={5} y={14} w={1} h={1} fill={p.accent} />
              <Px x={22} y={14} w={1} h={1} fill={p.accent} />
            </>
          )}
          {hasWings && (
            <>
              {/* Grand luminous stained-glass moth wings */}
              <Px x={1} y={9} w={6} h={7} fill={p.outline} />
              <Px x={2} y={10} w={5} h={5} fill={p.shade} />
              <Px x={3} y={10} w={4} h={3} fill={p.light} />
              <Px x={3} y={11} w={2} h={2} fill={p.accent} />
              <Px x={3} y={16} w={4} h={4} fill={p.base} />
              <Px x={4} y={17} w={2} h={2} fill={p.light} />

              <Px x={21} y={9} w={6} h={7} fill={p.outline} />
              <Px x={21} y={10} w={5} h={5} fill={p.shade} />
              <Px x={21} y={10} w={4} h={3} fill={p.light} />
              <Px x={23} y={11} w={2} h={2} fill={p.accent} />
              <Px x={21} y={16} w={4} h={4} fill={p.base} />
              <Px x={22} y={17} w={2} h={2} fill={p.light} />
            </>
          )}
        </>
      );
    }

    // Ember (Cinderkin lantern gecko)
    return (
      <>
        {halo}
        {/* Curled lantern tail with growing flame tip */}
        <Px x={20} y={18} w={3} h={3} fill={p.shade} />
        <Px x={21} y={16} w={2} h={3} fill={p.base} />
        <Px x={21} y={14} w={2} h={2} fill={p.accent} />
        {!isBaby && <Px x={21} y={12} w={2} h={2} fill={p.gold} />}
        {hasWings && (
          <>
            {/* Cozy phoenix-lantern wings */}
            <Px x={2} y={11} w={5} h={5} fill={p.shade} />
            <Px x={3} y={12} w={4} h={3} fill={p.base} />
            <Px x={3} y={10} w={3} h={2} fill={p.accent} />
            <Px x={21} y={11} w={5} h={5} fill={p.shade} />
            <Px x={21} y={12} w={4} h={3} fill={p.base} />
            <Px x={22} y={10} w={3} h={2} fill={p.accent} />
          </>
        )}
      </>
    );
  };

  const renderCrownSignature = () => {
    // Hidden if wearing a custom full hat so they never clash
    if (equippedHat && equippedHat !== 'hat_none') return null;

    if (creatureId === 'moss') {
      if (isBaby) {
        return (
          <>
            <Px x={13} y={10} w={2} h={2} fill={p.shade} />
            <Px x={12} y={9} w={2} h={2} fill={p.light} />
            <Px x={14} y={9} w={2} h={1} fill={p.light} />
          </>
        );
      }
      if (isGrowing) {
        return (
          <>
            <Px x={13} y={7} w={2} h={3} fill={p.shade} />
            <Px x={11} y={6} w={3} h={2} fill={p.accent} />
            <Px x={14} y={6} w={3} h={2} fill={p.accent} />
            <Px x={13} y={6} w={2} h={1} fill={p.gold} />
          </>
        );
      }
      return (
        <>
          <Px x={13} y={6} w={2} h={3} fill={p.shade} />
          <Px x={10} y={5} w={8} h={3} fill={p.accent} />
          <Px x={12} y={4} w={4} h={2} fill={p.gold} />
          <Px x={13} y={5} w={2} h={1} fill="#FFFFFF" />
        </>
      );
    }

    if (creatureId === 'ripple') {
      return (
        <>
          <Px x={12} y={headCrownY} w={4} h={1} fill={p.base} />
          <Px x={13} y={headCrownY - 1} w={2} h={1} fill={p.light} />
          {!isBaby && <Px x={13} y={headCrownY - 2} w={2} h={1} fill={p.accent} />}
          {hasWings && <Px x={13} y={headCrownY + 1} w={2} h={2} fill="#FFFFFF" opacity={0.85} />}
        </>
      );
    }

    if (creatureId === 'spark') {
      return (
        <>
          <Px x={12} y={headCrownY} w={2} h={1} fill={p.light} />
          <Px x={14} y={headCrownY - 1} w={2} h={2} fill={p.accent} />
          {!isBaby && (
            <>
              <Px x={10} y={headCrownY} w={2} h={1} fill={p.base} />
              <Px x={16} y={headCrownY} w={2} h={1} fill={p.base} />
            </>
          )}
        </>
      );
    }

    if (creatureId === 'luma') {
      return (
        <>
          {/* Fox-moth ears */}
          <Px x={8} y={headCrownY - 1} w={3} h={2} fill={p.shade} />
          <Px x={9} y={headCrownY - 1} w={1} h={1} fill={p.light} />
          <Px x={17} y={headCrownY - 1} w={3} h={2} fill={p.shade} />
          <Px x={18} y={headCrownY - 1} w={1} h={1} fill={p.light} />
          {/* Star antennae */}
          <Px x={11} y={headCrownY - 2} w={1} h={2} fill={p.outline} />
          <Px x={16} y={headCrownY - 2} w={1} h={2} fill={p.outline} />
          <Px x={10} y={headCrownY - 3} w={2} h={1} fill={p.accent} />
          <Px x={16} y={headCrownY - 3} w={2} h={1} fill={p.accent} />
          {/* Forehead moon gem */}
          <Px x={13} y={bodyTop + 1} w={2} h={1} fill={p.accent} />
        </>
      );
    }

    // Ember horns & crest
    return (
      <>
        <Px x={9} y={headCrownY - 1} w={2} h={2} fill={isLegendary ? p.gold : p.belly} />
        <Px x={17} y={headCrownY - 1} w={2} h={2} fill={isLegendary ? p.gold : p.belly} />
        {!isBaby && <Px x={13} y={headCrownY - 2} w={2} h={2} fill={p.accent} />}
      </>
    );
  };

  /** Pixel-native equippable hats sitting cleanly on the exact grid crown */
  const renderHat = () => {
    if (!equippedHat || equippedHat === 'hat_none') return null;
    const y = headCrownY;

    if (equippedHat === 'hat_sprout') {
      return (
        <>
          <Px x={13} y={y - 2} w={2} h={3} fill="#3D7A52" />
          <Px x={10} y={y - 3} w={3} h={2} fill="#6FC28B" />
          <Px x={15} y={y - 4} w={3} h={2} fill="#6FC28B" />
          <Px x={10} y={y - 2} w={2} h={1} fill="#3D7A52" />
          <Px x={16} y={y - 3} w={2} h={1} fill="#3D7A52" />
        </>
      );
    }
    if (equippedHat === 'hat_ribbon') {
      return (
        <>
          <Px x={10} y={y - 2} w={3} h={3} fill="#EBC15A" />
          <Px x={15} y={y - 2} w={3} h={3} fill="#EBC15A" />
          <Px x={13} y={y - 1} w={2} h={2} fill="#B37B16" />
        </>
      );
    }
    if (equippedHat === 'hat_wizard') {
      return (
        <>
          <Px x={7} y={y} w={14} h={1} fill="#3D3168" />
          <Px x={9} y={y - 2} w={10} h={2} fill="#61509B" />
          <Px x={9} y={y - 1} w={10} h={1} fill="#EBC15A" />
          <Px x={11} y={y - 4} w={6} h={2} fill="#61509B" />
          <Px x={13} y={y - 5} w={3} h={1} fill="#B1A1F0" />
        </>
      );
    }
    if (equippedHat === 'hat_crown') {
      return (
        <>
          <Px x={9} y={y - 2} w={10} h={3} fill="#EBC15A" />
          <Px x={9} y={y - 4} w={2} h={2} fill="#EBC15A" />
          <Px x={13} y={y - 5} w={2} h={3} fill="#FFE27A" />
          <Px x={17} y={y - 4} w={2} h={2} fill="#EBC15A" />
          <Px x={13} y={y - 1} w={2} h={1} fill="#C25850" />
          <Px x={10} y={y - 1} w={1} h={1} fill="#4276A3" />
          <Px x={17} y={y - 1} w={1} h={1} fill="#4276A3" />
        </>
      );
    }
    return null;
  };

  /** Pixel-native equippable accessories on the exact same 28x28 grid */
  const renderAccessory = () => {
    if (!equippedAccessory || equippedAccessory === 'acc_none') return null;

    if (equippedAccessory === 'acc_scarf') {
      return (
        <>
          <Px x={8} y={neckY} w={12} h={2} fill="#B84F47" />
          <Px x={9} y={neckY} w={10} h={1} fill="#EA847A" />
          <Px x={16} y={neckY + 2} w={3} h={3} fill="#B84F47" />
          <Px x={17} y={neckY + 2} w={1} h={2} fill="#EA847A" />
        </>
      );
    }

    if (equippedAccessory === 'acc_glasses') {
      return (
        <>
          <Px x={9} y={eyeY - 1} w={4} h={1} fill="#23262A" />
          <Px x={9} y={eyeY + 2} w={4} h={1} fill="#23262A" />
          <Px x={9} y={eyeY} w={1} h={2} fill="#23262A" />
          <Px x={12} y={eyeY} w={1} h={2} fill="#23262A" />
          <Px x={15} y={eyeY - 1} w={4} h={1} fill="#23262A" />
          <Px x={15} y={eyeY + 2} w={4} h={1} fill="#23262A" />
          <Px x={15} y={eyeY} w={1} h={2} fill="#23262A" />
          <Px x={18} y={eyeY} w={1} h={2} fill="#23262A" />
          <Px x={13} y={eyeY} w={2} h={1} fill="#23262A" />
        </>
      );
    }

    if (equippedAccessory === 'acc_star') {
      return (
        <g className="animate-ambient-drift">
          <Px x={22} y={7} w={1} h={5} fill="#EBC15A" />
          <Px x={20} y={9} w={5} h={1} fill="#EBC15A" />
          <Px x={21} y={8} w={3} h={3} fill="#FFE27A" />
          <Px x={22} y={9} w={1} h={1} fill="#FFFFFF" />
        </g>
      );
    }

    return null;
  };

  const bodyHeight = isBaby ? 9 : isGrowing ? 11 : 12;

  return (
    <svg
      viewBox="0 0 28 28"
      shapeRendering="crispEdges"
      className={`pixelated ${className}`}
      role="img"
      aria-label={`${stage} stage ${creatureId} companion`}
    >
      {/* Back evolution wings, tails, halo */}
      {renderBackFeatures()}

      {/* Main chunky rounded pixel body outline */}
      <Px x={9} y={bodyTop - 1} w={10} h={1} fill={p.outline} />
      <Px x={8} y={bodyTop} w={1} h={bodyHeight - 1} fill={p.outline} />
      <Px x={19} y={bodyTop} w={1} h={bodyHeight - 1} fill={p.outline} />
      <Px x={7} y={bodyTop + 2} w={1} h={bodyHeight - 4} fill={p.outline} />
      <Px x={20} y={bodyTop + 2} w={1} h={bodyHeight - 4} fill={p.outline} />
      <Px x={9} y={bodyTop + bodyHeight - 1} w={10} h={1} fill={p.outline} />

      {/* Body fill */}
      <Px x={9} y={bodyTop} w={10} h={bodyHeight - 1} fill={p.base} />
      <Px x={8} y={bodyTop + 2} w={12} h={bodyHeight - 4} fill={p.base} />

      {/* Top highlight */}
      <Px x={10} y={bodyTop} w={8} h={2} fill={p.light} />
      <Px x={9} y={bodyTop + 1} w={2} h={2} fill={p.light} />

      {/* Bottom shade */}
      <Px x={9} y={bodyTop + bodyHeight - 3} w={10} h={2} fill={p.shade} />
      <Px x={18} y={bodyTop + 3} w={2} h={bodyHeight - 5} fill={p.shade} opacity={0.45} />

      {/* Soft cream belly patch */}
      <Px x={11} y={neckY + 1} w={6} h={isBaby ? 2 : 3} fill={p.belly} />
      <Px x={12} y={neckY} w={4} h={1} fill={p.belly} />

      {/* Cozy little paws / arms */}
      <Px x={6} y={neckY} w={2} h={2} fill={p.base} />
      <Px x={6} y={neckY + 1} w={2} h={1} fill={p.shade} />
      <Px x={20} y={neckY} w={2} h={2} fill={p.base} />
      <Px x={20} y={neckY + 1} w={2} h={1} fill={p.shade} />

      {/* Feet */}
      <Px x={9} y={bodyTop + bodyHeight - 1} w={3} h={2} fill={p.outline} />
      <Px x={10} y={bodyTop + bodyHeight - 1} w={2} h={1} fill={p.shade} />
      <Px x={16} y={bodyTop + bodyHeight - 1} w={3} h={2} fill={p.outline} />
      <Px x={16} y={bodyTop + bodyHeight - 1} w={2} h={1} fill={p.shade} />

      {/* Rosy pixel cheeks */}
      <Px x={9} y={eyeY + 2} w={2} h={1} fill={p.cheek} />
      <Px x={17} y={eyeY + 2} w={2} h={1} fill={p.cheek} />

      {/* Natural crown feature (bud / horn / fin / moon ears) */}
      {renderCrownSignature()}

      {/* Dynamic facial expression (blinks + mood!) */}
      {renderEyes()}

      {/* Equippable pixel-grid Hat & Accessories */}
      {renderHat()}
      {renderAccessory()}
    </svg>
  );
};

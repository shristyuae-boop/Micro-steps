import React from 'react';

interface ParticleBurstProps {
  triggerKey: number;
  count?: number;
  colors?: string[];
  spread?: number;
  className?: string;
}

const DEFAULT_COLORS = ['#6FC28B', '#EBC15A', '#B1A1F0', '#73B0E6', '#EA847A'];

export const ParticleBurst: React.FC<ParticleBurstProps> = ({
  triggerKey,
  count = 10,
  colors = DEFAULT_COLORS,
  spread = 46,
  className = '',
}) => {
  if (triggerKey === 0) return null;

  return (
    <span
      key={triggerKey}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible z-30 ${className}`}
    >
      {Array.from({ length: count }).map((_, i) => {
        const angle = (Math.PI * 2 * i) / count + (i % 2 === 0 ? 0.15 : -0.15);
        const dist = spread * (0.65 + (i % 3) * 0.22);
        const px = Math.round(Math.cos(angle) * dist);
        const py = Math.round(Math.sin(angle) * dist - 10);
        const pr = (i % 2 === 0 ? 1 : -1) * (100 + i * 18);
        const color = colors[i % colors.length];
        const size = i % 3 === 0 ? 7 : 5;

        return (
          <span
            key={i}
            className="absolute rounded-[2px] animate-particle-fly"
            style={
              {
                width: `${size}px`,
                height: `${size}px`,
                backgroundColor: color,
                '--px': `${px}px`,
                '--py': `${py}px`,
                '--pr': `${pr}deg`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </span>
  );
};

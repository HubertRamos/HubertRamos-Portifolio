import type { CSSProperties } from 'react';
import { PROJECTS } from '../lib/portfolioData';

interface DriftTile {
  id: string;
  image: string;
  alt: string;
  cropEdge?: boolean;
}

const BASE_TILES: DriftTile[] = PROJECTS.map((project) => ({
  id: project.id,
  image: project.image,
  alt: project.imageAlt,
  cropEdge: project.cropEdge,
}));

const COLUMNS: {
  id: string;
  direction: 'up' | 'down';
  duration: string;
  tiles: DriftTile[];
}[] = [
  {
    id: 'col-1',
    direction: 'up',
    duration: '44s',
    tiles: [BASE_TILES[0], BASE_TILES[1], BASE_TILES[2], BASE_TILES[0]],
  },
  {
    id: 'col-2',
    direction: 'down',
    duration: '50s',
    tiles: [BASE_TILES[2], BASE_TILES[0], BASE_TILES[1], BASE_TILES[2]],
  },
  {
    id: 'col-3',
    direction: 'up',
    duration: '40s',
    tiles: [BASE_TILES[1], BASE_TILES[2], BASE_TILES[0], BASE_TILES[1]],
  },
  {
    id: 'col-4',
    direction: 'down',
    duration: '46s',
    tiles: [BASE_TILES[0], BASE_TILES[2], BASE_TILES[1], BASE_TILES[0]],
  },
  {
    id: 'col-5',
    direction: 'up',
    duration: '52s',
    tiles: [BASE_TILES[1], BASE_TILES[0], BASE_TILES[2], BASE_TILES[1]],
  },
];

export function DriftWall() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden select-none pointer-events-none"
    >
      <div
        className="absolute -inset-x-24 -inset-y-32 flex items-center justify-center gap-5 sm:gap-6 opacity-45"
        style={{
          transform:
            'perspective(1100px) rotateX(22deg) rotateY(-14deg) rotateZ(-8deg) scale(1.12)',
          transformStyle: 'preserve-3d',
        }}
      >
        {COLUMNS.map((col, colIndex) => {
          const doubled = [...col.tiles, ...col.tiles];
          const style = { '--drift-duration': col.duration } as CSSProperties;
          return (
            <div
              key={col.id}
              className={`w-44 sm:w-56 lg:w-64 shrink-0 ${
                colIndex >= 4 ? 'hidden lg:block' : ''
              }`}
            >
              <div
                style={style}
                className={`flex flex-col gap-5 sm:gap-6 ${
                  col.direction === 'up' ? 'drift-column-up' : 'drift-column-down'
                }`}
              >
                {doubled.map((tile, idx) => (
                  <div
                    key={`${col.id}-${tile.id}-${idx}`}
                    className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#0B0B0B]"
                  >
                    <img
                      src={tile.image}
                      alt=""
                      loading="eager"
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover grayscale contrast-125 brightness-75 ${
                        tile.cropEdge ? 'scale-[1.06]' : ''
                      }`}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Measured monochrome dark scrim ensuring crisp >= 10:1 foreground contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 68% at 50% 50%, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.88) 60%, #000000 100%)',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#000000]/75 via-transparent to-[#000000]" />
    </div>
  );
}

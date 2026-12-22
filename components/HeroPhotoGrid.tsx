import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { projectImage } from '@/lib/content';
import { Media } from './Media';

const desktopHeights = [[58, 42], [39, 61], [65, 35]];
const phoneHeights = [[25, 42, 33], [33, 42, 25]];
const tileImageSizes = '(max-width: 720px) max(50vw, 40vh), max(37vw, 55vh)';

type Tile = { id: number; src: string; height: number; next?: string; loaded?: boolean };
type IncomingTile = Tile & { ready: boolean };
type Column = { tiles: Tile[]; incoming?: IncomingTile };

function HeroPhotoTracks({ photos, phone = false }: { photos: string[]; phone?: boolean }) {
  const [columns, setColumns] = useState<Column[]>(() => {
    const columns = phone ? phoneHeights : desktopHeights;
    const tilesPerColumn = columns[0].length;
    return columns.map((heights, index) => {
      const sources = photos.slice(index * tilesPerColumn, (index + 1) * tilesPerColumn);
      const total = sources.reduce((sum, _, tile) => sum + heights[tile], 0);
      return { tiles: sources.map((src, tile) => ({ id: tile, src, height: heights[tile] * 100 / total })) };
    });
  });
  const [inView, setInView] = useState(false);
  const [allowMotion, setAllowMotion] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const updateMotion = () => {
      setAllowMotion(motion.matches);
      if (!motion.matches) setColumns(current => current.map(({ tiles }) => ({ tiles: tiles.map(({ id, src, height }) => ({ id, src, height })) })));
    };
    updateMotion();
    motion.addEventListener('change', updateMotion);

    const grid = gridRef.current;
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
    });
    if (observer && grid) observer.observe(grid);
    else setInView(true);

    return () => {
      motion.removeEventListener('change', updateMotion);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!allowMotion || !inView || photos.length <= 6) return;
    let timer: number;

    function schedule() {
      timer = window.setTimeout(() => {
        const columnChoice = Math.random();
        const photoChoice = Math.random();
        setColumns(current => {
          const idle = current.filter(column => column.tiles.length && !column.incoming);
          const reserved = new Set(current.flatMap(column => [
            ...column.tiles.flatMap(tile => [tile.src, tile.next]), column.incoming?.src,
          ]));
          const available = photos.filter(src => !reserved.has(src));
          if (!idle.length || !available.length) return current;

          const selected = idle[Math.floor(columnChoice * idle.length)];
          const src = available[Math.floor(photoChoice * available.length)];
          return current.map(column => column === selected
            ? { ...column, incoming: { id: column.tiles.at(-1)!.id + 1, src, height: column.tiles[0].height, ready: false } }
            : column);
        });
        schedule();
      }, 460 + Math.random() * 420);
    }

    schedule();
    return () => window.clearTimeout(timer);
  }, [allowMotion, inView, photos]);

  useEffect(() => {
    if (!allowMotion || !inView || photos.length <= 6) return;
    let cursor = 0;
    const timer = window.setInterval(() => {
      const position = cursor++;
      const choice = Math.random();
      setColumns(current => {
        const tiles = current.flatMap(column => column.tiles);
        const target = tiles[position % tiles.length];
        if (target.next) return current;
        const reserved = new Set([
          ...tiles.flatMap(tile => [tile.src, tile.next]),
          ...current.map(column => column.incoming?.src),
        ]);
        const available = photos.filter(src => !reserved.has(src));
        if (!available.length) return current;
        const next = available[Math.floor(choice * available.length)];
        return current.map(column => ({
          ...column, tiles: column.tiles.map(tile => tile === target ? { ...tile, next } : tile),
        }));
      });
    }, 1300);
    return () => window.clearInterval(timer);
  }, [allowMotion, inView, photos]);

  function updateTile(target: Tile, replacement: Tile) {
    setColumns(current => current.map(column => ({
      ...column, tiles: column.tiles.map(tile => tile === target ? replacement : tile),
    })));
  }

  function updateColumn(index: number, incoming: IncomingTile, update: (column: Column) => Column) {
    setColumns(current => current.map((column, position) => position === index && column.incoming === incoming
      ? update(column)
      : column));
  }

  return <div className={phone ? 'hero-photo-grid hero-photo-grid-phone' : 'hero-photo-grid hero-photo-grid-wide'}
    ref={gridRef} aria-hidden="true">
    {columns.map(({ tiles, incoming }, index) => <div className="hero-photo-column" key={index}>
      <div className="hero-photo-track" data-moving={incoming?.ready || undefined}
        style={{ '--hero-travel': `-${incoming?.height ?? 0}%` } as CSSProperties}
        onAnimationEnd={event => {
          if (event.target !== event.currentTarget) return;
          if (incoming?.ready) updateColumn(index, incoming, column => ({
            tiles: [...column.tiles.slice(1), { id: incoming.id, src: incoming.src, height: incoming.height }],
          }));
        }}>
        {[...tiles, ...(incoming ? [incoming] : [])].map(tile => <div className="hero-photo-tile"
          key={tile.id} style={{ height: `${tile.height}%` }}>
          <Media key={tile.src} src={tile.src} alt="" sizes={tileImageSizes} quality={90} loading={tile === incoming ? 'eager' : 'lazy'}
            onLoad={tile === incoming ? () => updateColumn(index, incoming, column => ({
              tiles: column.tiles, incoming: { ...incoming, ready: true },
            })) : undefined}
            onError={tile === incoming ? () => updateColumn(index, incoming, column => ({ tiles: column.tiles })) : undefined} />
          {tile.next && <Media key={tile.next} src={tile.next} alt="" sizes={tileImageSizes} quality={90} loading="eager"
            data-replacement={tile.loaded ? 'ready' : 'loading'}
            onLoad={() => updateTile(tile, { ...tile, loaded: true })}
            onError={() => updateTile(tile, { id: tile.id, src: tile.src, height: tile.height })}
            onAnimationEnd={() => updateTile(tile, { id: tile.id, src: tile.next!, height: tile.height })} />}
        </div>)}
      </div>
    </div>)}
  </div>;
}

// Keep installation and workshop shots in their own galleries.
const finishedPhotos = [
  'fuyat-banner-restored', 'mesob-courtyard-flags', 'hillside-canopy-lighting',
  'mesob-folded-panels', 'olkai-gold-frontage', 'mesob-screen-from-below',
  'hillside-entrance-evening', 'mesob-cladding-elevation', 'olkai-perforated-corner',
  'mesob-screen-and-sky', 'mesob-entrance-flags', 'mesob-screen-oblique',
].map(projectImage);

export function HeroPhotoGrid() {
  return <>
    <HeroPhotoTracks photos={finishedPhotos} />
    <HeroPhotoTracks photos={finishedPhotos} phone />
  </>;
}

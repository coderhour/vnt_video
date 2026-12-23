// Fun Science short "Where is oxygen made?" (1080x1920, ~39 s, short-only: no long video).
// Guess-first: the hook shows four equal chips with small icons (bank order Rainforests / The ocean / Farm fields /
// Grasslands); `aha` = a leaf with sunlight in and O₂ bubbles out (photosynthesis), then a rainforest on the coast
// puffing O₂ and the camera pans down to the sea, a magnifier zooms into the water (plankton, too small to see), every
// cell gives off a speck of O₂ while an unlabeled slice of an "oxygen made on Earth" pie fills; `reveal` pops the
// "The ocean" chip on the spoken word, the slice locks at about half (≈ ½, scientists estimate), then "algae" and
// "bacteria" tags; `bonus` = a 1 mL spoon and a drop packed with dots (100,000+ cells); `end` = hook layout (loop).
// Drawings are ours (flat SVG). Sources: see brief.md (NOAA Ocean Service, Wikipedia Prochlorococcus).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, mulberry32, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-20-ocean-oxygen';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const LEAF = '#2fb36b';
const LEAF_INK = '#1d8a4e';
const SEA = '#2f7de1';
const SEA_DEEP = '#1f5fb8';
const SEA_LIGHT = '#d8eefb';
const SKY = '#e4f2fd';
const SUN = '#ffc933';
const SUN_RIM = '#f59f0a';
const WHEAT = '#d9a520';
const GRASS = '#7cc04a';
const DIATOM = '#c99a2e';
const O2 = '#5ab8f0';
const HEADLINE = 'Where is oxygen made?';

const lin = (f: number, a: number, b: number, va: number, vb: number) => (f <= a ? va : f >= b ? vb : va + ((vb - va) * (f - a)) / (b - a));

// ---------- icons (flat SVG, ours) ----------
type Kind = 'tree' | 'wave' | 'wheat' | 'grass';

const Icon: React.FC<{ kind: Kind; size: number }> = ({ kind, size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: 'block', flexShrink: 0 }}>
    {kind === 'tree' && (
      <>
        <rect x="44" y="58" width="12" height="36" rx="4" fill="#8a5a2b" />
        <circle cx="50" cy="38" r="28" fill={LEAF} />
        <circle cx="30" cy="52" r="18" fill={LEAF_INK} />
        <circle cx="70" cy="52" r="18" fill={LEAF_INK} />
        <circle cx="50" cy="28" r="16" fill="#46c47f" />
      </>
    )}
    {kind === 'wave' && (
      <>
        <path d="M4 44 Q17 28 30 44 T56 44 T82 44 T100 40 L100 96 L4 96 Z" fill={SEA} />
        <path d="M4 66 Q17 52 30 66 T56 66 T82 66 T100 62 L100 96 L4 96 Z" fill={SEA_DEEP} />
        <path d="M4 44 Q17 28 30 44 T56 44 T82 44" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
      </>
    )}
    {kind === 'wheat' && (
      <>
        {[30, 50, 70].map((x, k) => (
          <g key={x} transform={`rotate(${(k - 1) * 10} ${x} 94)`}>
            <line x1={x} y1="94" x2={x} y2="22" stroke="#b5841a" strokeWidth="4" />
            {[26, 38, 50, 62].map((y) => (
              <g key={y}>
                <ellipse cx={x - 7} cy={y} rx="6" ry="10" fill={WHEAT} transform={`rotate(-25 ${x - 7} ${y})`} />
                <ellipse cx={x + 7} cy={y} rx="6" ry="10" fill={WHEAT} transform={`rotate(25 ${x + 7} ${y})`} />
              </g>
            ))}
            <ellipse cx={x} cy="16" rx="5" ry="9" fill={WHEAT} />
          </g>
        ))}
      </>
    )}
    {kind === 'grass' && (
      <>
        {[12, 24, 36, 48, 60, 72, 84].map((x, k) => (
          <path key={x} d={`M${x - 6} 94 Q${x - 2} ${60 - (k % 3) * 12} ${x + (k % 2 ? 8 : -6)} ${30 - (k % 3) * 8} Q${x + 4} ${64} ${x + 6} 94 Z`} fill={k % 2 ? GRASS : '#5aa53a'} />
        ))}
        <rect x="4" y="90" width="92" height="6" rx="3" fill="#5aa53a" />
      </>
    )}
  </svg>
);

const SunDisc: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <>
    <div style={{ position: 'absolute', left: cx - r * 1.25, top: cy - r * 1.25, width: r * 2.5, height: r * 2.5, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,201,51,0.45) 55%, rgba(255,201,51,0) 72%)' }} />
    <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, boxSizing: 'border-box', borderRadius: '50%', background: `radial-gradient(circle at 38% 35%, #ffe07a, ${SUN} 60%, #ffb21e)`, border: `5px solid ${SUN_RIM}` }} />
  </>
);

/** An "O₂" bubble (screen coords, centre cx/cy, diameter d). */
const Bubble: React.FC<{ cx: number; cy: number; d: number; o?: number; text?: boolean }> = ({ cx, cy, d, o = 1, text = true }) =>
  o > 0.01 ? (
    <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', background: 'rgba(255,255,255,0.85)', border: `5px solid ${O2}`, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.5, fontWeight: 900, color: '#1f7fc0' }}>
      {text ? 'O₂' : null}
    </div>
  ) : null;

const Note: React.FC<{ text: string; x?: number; y: number; o?: number; color?: string }> = ({ text, x = 60, y, o = 1, color = C.muted }) =>
  o > 0.01 ? <div style={{ position: 'absolute', left: x, top: y, fontSize: 32, fontWeight: 800, color, opacity: o, whiteSpace: 'nowrap' }}>{text}</div> : null;

// ---------- the four hook chips (bank order, equal) ----------
const CHIPS: { kind: Kind; label: string }[] = [
  { kind: 'tree', label: 'Rainforests' },
  { kind: 'wave', label: 'The ocean' },
  { kind: 'wheat', label: 'Farm fields' },
  { kind: 'grass', label: 'Grasslands' },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; drawH: number; font: number; check?: boolean; row?: boolean }> = ({ i, x, y, w, h, scale = 1, drawH, font, check, row }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${C.blue}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: row ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: row ? 22 : 14, scale: String(scale) }}>
    <Icon kind={CHIPS[i].kind} size={drawH} />
    <div style={{ fontSize: font, fontWeight: 900, color: C.ink, lineHeight: 1, whiteSpace: 'nowrap' }}>{CHIPS[i].label}</div>
    {check && (
      <div style={{ position: 'absolute', right: -16, top: -16, width: 64, height: 64, borderRadius: 32, background: C.green, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
    )}
  </div>
);

const GX = [100, 520];
const GY = [560, 920];
const CW = 400;
const CH = 320;

const Grid: React.FC<{ pulse?: (i: number) => number }> = ({ pulse = () => 1 }) => (
  <>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={GX[i % 2]} y={GY[Math.floor(i / 2)]} w={CW} h={CH} scale={pulse(i)} drawH={160} font={62} />
    ))}
  </>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const Headline: React.FC = () => <Text x={540} y={385} w={1040} size={90} weight={900} align="center">{HEADLINE}</Text>;

const SETTLE = 4; // frames between the cards settling in
const PUSH_ORIGIN = '900px 1000px'; // keeps the grid's right edge inside x 920 while pushing in

const HookLayout: React.FC<{ push: number | null; pulse: (i: number) => number }> = ({ push, pulse }) => (
  <>
    <FunChip />
    <Headline />
    {push === null ? <Grid pulse={pulse} /> : <PushIn frames={push} origin={PUSH_ORIGIN}><Grid pulse={pulse} /></PushIn>}
  </>
);

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <HookLayout push={30} pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {CHIPS.map((_, i) => <Sfx key={i} at={SETTLE * i} src={SFX.click} volume={0.3} />)}
    </>
  );
};

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <HookLayout push={1} pulse={(i) => choicePulse(f, i)} />
      <CommentBubble text="Comment your guess!" choices={4} y={800} />
    </>
  );
};

// ---------- aha phase A: a leaf (photosynthesis) ----------
const LeafScene: React.FC<{ f: number; photo: number; bubbles: number }> = ({ f, photo, bubbles }) => {
  const LC = [560, 800];
  return (
    <>
      <SunDisc cx={150} cy={420} r={90} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <marker id="oo-sun" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill={SUN_RIM} /></marker>
        </defs>
        {[0, 1, 2].map((k) => {
          const p = Math.max(0, Math.min(1, ease(f, 10 + k * 5, 16)));
          const x0 = 230 + k * 10;
          const y0 = 470 + k * 60;
          const x1 = 420 + k * 30;
          const y1 = 640 + k * 70;
          return p > 0.01 && <line key={k} x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke={SUN_RIM} strokeWidth="11" strokeLinecap="round" markerEnd="url(#oo-sun)" />;
        })}
        <g transform={`translate(${LC[0]} ${LC[1]}) rotate(-30) scale(${0.9 + 0.1 * ease(f, 0, 12)})`}>
          <path d="M-260 0 C-160 -170 120 -190 260 0 C120 190 -160 170 -260 0 Z" fill={LEAF} stroke={LEAF_INK} strokeWidth="8" />
          <line x1="-300" y1="0" x2="240" y2="0" stroke={LEAF_INK} strokeWidth="9" strokeLinecap="round" />
          {[-150, -60, 30, 120].map((x) => (
            <g key={x}>
              <line x1={x} y1="0" x2={x + 70} y2="-90" stroke={LEAF_INK} strokeWidth="6" strokeLinecap="round" />
              <line x1={x} y1="0" x2={x + 70} y2="90" stroke={LEAF_INK} strokeWidth="6" strokeLinecap="round" />
            </g>
          ))}
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 260, top: 380, fontSize: 56, fontWeight: 900, color: '#c56a00', opacity: ease(f, 20, 10) }}>sunlight</div>
      {[0, 1, 2, 3].map((k) => {
        const t0 = bubbles + k * 9;
        if (f < t0) return null;
        const t = f - t0;
        const cx = 660 + k * 110 + 14 * Math.sin((t + k * 20) / 9);
        const cy = 640 - t * 3.2 - (k % 2) * 60;
        return <Bubble key={k} cx={cx} cy={Math.max(330, cy)} d={100} o={pop(f, t0) * (cy < 330 ? 0 : 1)} />;
      })}
      {photo > 0.01 && (
        <div style={{ position: 'absolute', left: 60, width: 960, top: 1120, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${photo})`, background: LEAF, color: '#fff', borderRadius: 26, padding: '0 34px', fontSize: 68, fontWeight: 900, lineHeight: '100px' }}>photosynthesis</div>
        </div>
      )}
    </>
  );
};

// ---------- aha phase B: coast + sea (a world that pans) ----------
const SURFACE = 820; // sea surface in world coords (= screen y before the pan)
const PAN = 420; // pan down: the surface goes up to y 400

const World: React.FC<{ f: number; pan: number; o: number; treesO: number; bubbles0: number }> = ({ f, pan, o, treesO, bubbles0 }) => {
  const r = mulberry32(5);
  const specks = Array.from({ length: 70 }, () => [40 + r() * 1000, SURFACE + 40 + r() * 900] as const);
  const trees = [[90, 690], [190, 650], [300, 640], [410, 680], [150, 740], [260, 730], [370, 750]] as const;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, overflow: 'hidden', clipPath: 'inset(270px 0 0 0 round 0)' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 2600, transform: `translateY(${-pan}px)` }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: SURFACE, background: SKY }} />
        <SunDisc cx={900} cy={420} r={80} />
        <svg width="1080" height="2600" viewBox="0 0 1080 2600" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="oo-sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5fb3ea" />
              <stop offset="1" stopColor={SEA_DEEP} />
            </linearGradient>
          </defs>
          <rect x="0" y={SURFACE} width="1080" height="1500" fill="url(#oo-sea)" />
          <path d={`M0 ${SURFACE} ${Array.from({ length: 19 }, (_, k) => `Q${k * 60 + 30} ${SURFACE - 14} ${k * 60 + 60} ${SURFACE}`).join(' ')}`} fill="none" stroke="#fff" strokeWidth="6" />
          <path d={`M0 ${SURFACE + 20} L0 640 Q120 580 300 590 Q470 600 560 ${SURFACE + 20} Z`} fill="#6bbf5a" />
          {specks.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={2.5} fill="#e6f7ff" opacity={0.7} />)}
        </svg>
        {trees.map(([x, y], k) => (
          <div key={k} style={{ position: 'absolute', left: x - 70, top: y - 120, opacity: treesO, transform: `scale(${0.6 + 0.4 * treesO})`, transformOrigin: '50% 100%' }}><Icon kind="tree" size={140} /></div>
        ))}
        {[0, 1, 2].map((k) => {
          const t0 = bubbles0 + k * 12;
          if (f < t0) return null;
          const t = f - t0;
          return <Bubble key={k} cx={140 + k * 140 + 10 * Math.sin((t + k * 13) / 8)} cy={560 - t * 2.2} d={84} o={pop(f, t0) * fadeTo(f, t0 + 60, 0, 12)} />;
        })}
      </div>
    </div>
  );
};

// ---------- the magnifier: plankton in one drop ----------
const MC = [540, 760] as const;
const MR = 300;
type Cell = { x: number; y: number; kind: 'diatom' | 'round' | 'rod'; rot: number; s: number };
const CELLS: Cell[] = [
  { x: -150, y: -130, kind: 'diatom', rot: -20, s: 1.1 },
  { x: 60, y: -180, kind: 'round', rot: 0, s: 1 },
  { x: 170, y: -40, kind: 'diatom', rot: 30, s: 0.9 },
  { x: -40, y: 10, kind: 'round', rot: 0, s: 1.25 },
  { x: -200, y: 60, kind: 'rod', rot: 40, s: 1 },
  { x: 120, y: 130, kind: 'round', rot: 0, s: 0.85 },
  { x: -90, y: 170, kind: 'diatom', rot: 70, s: 0.85 },
  { x: 210, y: 110, kind: 'rod', rot: -30, s: 0.8 },
  { x: 20, y: -80, kind: 'rod', rot: 10, s: 0.7 },
];
const ALGAE = 0; // the diatom tagged "algae"
const BACT = 3; // the round cell tagged "bacteria"
const cellPos = (c: Cell, k: number, f: number) => [MC[0] + c.x + 10 * Math.sin((f + k * 17) / 23), MC[1] + c.y + 8 * Math.cos((f + k * 11) / 19)] as const;

const CellShape: React.FC<{ c: Cell }> = ({ c }) => (
  <g transform={`rotate(${c.rot}) scale(${c.s})`}>
    {c.kind === 'diatom' && (
      <>
        <rect x="-62" y="-26" width="124" height="52" rx="26" fill={DIATOM} stroke="#8f6a14" strokeWidth="5" />
        {[-36, -18, 0, 18, 36].map((x) => <line key={x} x1={x} y1="-20" x2={x} y2="20" stroke="#8f6a14" strokeWidth="4" />)}
      </>
    )}
    {c.kind === 'round' && (
      <>
        <circle r="34" fill={LEAF} stroke={LEAF_INK} strokeWidth="5" />
        <circle cx="-10" cy="-8" r="9" fill="#9be0b5" />
        <circle cx="12" cy="10" r="6" fill="#9be0b5" />
      </>
    )}
    {c.kind === 'rod' && <rect x="-40" y="-15" width="80" height="30" rx="15" fill="#4fae8a" stroke="#2d7d60" strokeWidth="5" />}
  </g>
);

const Magnifier: React.FC<{ f: number; p: number; specks: number; tags?: number[] }> = ({ f, p, specks, tags = [0, 0] }) => {
  if (p <= 0.01) return null;
  return (
    <>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <clipPath id="oo-lens"><circle cx={MC[0]} cy={MC[1]} r={MR} /></clipPath>
        </defs>
        <g transform={`translate(${MC[0]} ${MC[1]}) scale(${p}) translate(${-MC[0]} ${-MC[1]})`}>
          <circle cx={MC[0]} cy={MC[1]} r={MR + 14} fill="#fff" />
          <circle cx={MC[0]} cy={MC[1]} r={MR} fill={SEA_LIGHT} />
          <g clipPath="url(#oo-lens)">
            {CELLS.map((c, k) => {
              const [x, y] = cellPos(c, k, f);
              return (
                <g key={k}>
                  <g transform={`translate(${x} ${y})`}><CellShape c={c} /></g>
                  {specks > 0 &&
                    [0, 1].map((j) => {
                      const t = (f - specks - k * 3 - j * 22) % 44;
                      if (f - specks - k * 3 - j * 22 < 0) return null;
                      return <circle key={j} cx={x + 18 + 6 * Math.sin(t / 5)} cy={y - 34 - t * 2.4} r={9} fill="#fff" stroke={O2} strokeWidth="4" opacity={1 - t / 44} />;
                    })}
                </g>
              );
            })}
          </g>
          <circle cx={MC[0]} cy={MC[1]} r={MR + 7} fill="none" stroke="#3a4560" strokeWidth="14" />
        </g>
      </svg>
      {tags.map((q, k) => {
        if (q <= 0.01) return null;
        const c = k === 0 ? CELLS[ALGAE] : CELLS[BACT];
        const [x, y] = cellPos(c, k === 0 ? ALGAE : BACT, f);
        const color = k === 0 ? '#8f6a14' : LEAF_INK;
        return (
          <div key={k} style={{ position: 'absolute', left: x - 160, width: 320, top: y + (k === 0 ? -112 : 40), display: 'flex', justifyContent: 'center' }}>
            <div style={{ transform: `scale(${q})`, background: color, color: '#fff', borderRadius: 22, padding: '0 26px', fontSize: 58, fontWeight: 900, lineHeight: '78px', whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(30,40,80,0.2)' }}>{k === 0 ? 'algae' : 'bacteria'}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- pie: oxygen made on Earth ----------
const PC = [230, 1190] as const;
const PR = 120;
const Pie: React.FC<{ frac: number; o: number; locked?: number }> = ({ frac, o, locked = 0 }) => {
  if (o <= 0.01) return null;
  const a = -Math.PI / 2 + frac * Math.PI * 2;
  const large = frac > 0.5 ? 1 : 0;
  const x = PC[0] + PR * Math.cos(a);
  const y = PC[1] + PR * Math.sin(a);
  return (
    <div style={{ opacity: o }}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <circle cx={PC[0]} cy={PC[1]} r={PR} fill="#dfe3ec" stroke="#fff" strokeWidth="6" />
        {frac > 0.005 && <path d={`M${PC[0]} ${PC[1]} L${PC[0]} ${PC[1] - PR} A${PR} ${PR} 0 ${large} 1 ${x.toFixed(1)} ${y.toFixed(1)} Z`} fill={SEA} stroke="#fff" strokeWidth="6" />}
        {locked > 0.01 && <circle cx={PC[0]} cy={PC[1]} r={PR + 10} fill="none" stroke={C.green} strokeWidth={8} opacity={locked} />}
      </svg>
    </div>
  );
};

// ---------- aha ----------
// lines: L0 0 (129) · L1 132 (93) · L2 229 (130) · L3 363 (80); scene 454
const AHA_N = 454;
const HIT = 7; // reveal: "The OCEAN!"
const PIE0 = 380;
/** Pie slice (g = frames since aha start, continues into reveal): unlabeled, grows on L3, locks at ½ on the answer word. */
const sliceAt = (g: number) => (g < AHA_N ? lin(g, PIE0 + 6, AHA_N, 0, 0.36) : 0.36 + 0.14 * ease(g, AHA_N, HIT + 6));

const PieLabel: React.FC<{ o: number }> = ({ o }) =>
  o > 0.01 ? (
    <div style={{ position: 'absolute', left: 400, top: 1112, width: 520, fontSize: 58, fontWeight: 900, color: '#fff', lineHeight: '72px', opacity: o }}>
      Oxygen made<br />on Earth
    </div>
  ) : null;

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const l3 = at(scene, 3);
  const photo = at(scene, 0, 0.3); // ~"use sunlight to make food"
  const give = at(scene, 0, 0.72); // ~"give off oxygen"
  const panAt = at(scene, 1, 0.55); // ~"But look closer at the sea"
  const plank = at(scene, 2, 0.45); // ~"called plankton"
  const specks = l3 + 6; // ~"Each one makes a speck of oxygen"
  const leafO = fadeTo(f, l1 - 2, 0, 8);
  const worldO = ease(f, l1 - 2, 10);
  const pan = PAN * ease(f, panAt, 26);
  const lensP = f >= l2 ? pop(f, l2) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, 0, 8) }}>
      {leafO > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: leafO }}>
          <LeafScene f={f} photo={f >= photo ? pop(f, photo) : 0} bubbles={give} />
          <Note text="simplified drawing" y={1250} />
        </div>
      )}
      {worldO > 0.01 && <World f={f} pan={pan} o={worldO} treesO={ease(f, l1, 14)} bubbles0={l1 + 16} />}
      {f >= l1 && f < panAt + 30 && (
        <div style={{ position: 'absolute', left: 60, top: 290, opacity: ease(f, l1 + 8, 8) * fadeTo(f, panAt, 0, 10), background: LEAF, color: '#fff', borderRadius: 22, padding: '0 26px', fontSize: 58, fontWeight: 900, lineHeight: '80px' }}>rainforest</div>
      )}
      {f >= l2 - 10 && (
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: ease(f, l2 - 10, 8) * (1 - lensP * 0.9) }}>
          <circle cx={MC[0]} cy={MC[1]} r={18} fill="none" stroke="#fff" strokeWidth="6" />
        </svg>
      )}
      <Magnifier f={f} p={lensP} specks={f >= specks ? specks : 0} />
      {f >= plank && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(f, plank)})`, background: C.card, border: `5px solid ${SEA}`, color: SEA_DEEP, borderRadius: 24, padding: '0 28px', fontSize: 58, fontWeight: 900, lineHeight: '84px', whiteSpace: 'nowrap' }}>plankton: too small to see</div>
        </div>
      )}
      <Note text="magnified · simplified drawing" y={1076} x={60} o={lensP * fadeTo(f, PIE0 - 6, 0, 6)} color="#fff" />
      <Pie frac={sliceAt(f)} o={ease(f, PIE0, 10)} />
      <PieLabel o={ease(f, PIE0 + 4, 10)} />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={12} src={SFX.click} volume={0.22} />
      <Sfx at={photo} src={SFX.click} volume={0.28} />
      {[0, 1, 2, 3].map((k) => <Sfx key={k} at={give + k * 9} src={SFX.click} volume={0.2} />)}
      <Sfx at={l1} src={SFX.whoosh} volume={0.25} />
      <Sfx at={l1 + 16} src={SFX.click} volume={0.2} />
      <Sfx at={panAt} src={SFX.whoosh} volume={0.28} />
      <Sfx at={l2} src={SFX.whoosh} volume={0.28} />
      <Sfx at={plank} src={SFX.click} volume={0.28} />
      <Sfx at={specks} src={SFX.click} volume={0.24} />
      <Sfx at={PIE0} src={SFX.click} volume={0.26} />
      {[400, 420].map((g) => <Sfx key={g} at={g} src={SFX.click} volume={0.18} />)}
      <Sfx at={AHA_N + HIT - 31} src={SFX.riser} volume={0.3} />
    </div>
  );
};

// ---------- reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = AHA_N + f;
  const half = at(scene, 0, 0.5); // ~"roughly half"
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1);
  const algae = at(scene, 1, 0.62); // ~"algae"
  const bact = at(scene, 1, 0.8); // ~"and bacteria"
  const halfP = f >= half ? pop(f, half) : 0;
  return (
    <>
      <World f={g} pan={PAN} o={1} treesO={1} bubbles0={-999} />
      <Magnifier f={g} p={1} specks={363 + 6} tags={[f >= algae ? pop(f, algae) : 0, f >= bact ? pop(f, bact) : 0]} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center', opacity: fadeTo(f, HIT - 4, 0, 5) }}>
        <div style={{ background: C.card, border: `5px solid ${SEA}`, color: SEA_DEEP, borderRadius: 24, padding: '0 28px', fontSize: 58, fontWeight: 900, lineHeight: '84px', whiteSpace: 'nowrap' }}>plankton: too small to see</div>
      </div>
      {f >= HIT && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 262, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(f, HIT)})` }}>
            <Chip i={1} x={-250} y={0} w={500} h={130} drawH={90} font={68} check row />
          </div>
        </div>
      )}
      <Pie frac={sliceAt(g)} o={1} locked={ease(f, HIT, 8) * fadeTo(f, l1, 0, 12)} />
      <PieLabel o={fadeTo(f, half - 4, 0, 6)} />
      {halfP > 0.01 && (
        <div style={{ position: 'absolute', left: 400, top: 1080, width: 520, transform: `scale(${halfP})`, transformOrigin: '0% 50%' }}>
          <div style={{ display: 'inline-block', background: C.green, color: '#fff', borderRadius: 24, padding: '0 30px', fontSize: 84, fontWeight: 900, lineHeight: '110px' }}>≈ ½</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: '#fff', lineHeight: '66px', marginTop: 6 }}>roughly half</div>
          <div style={{ fontSize: 40, fontWeight: 800, color: '#e4f2fd' }}>scientists estimate</div>
        </div>
      )}
      <Sfx at={HIT} src={SFX.whoosh} volume={0.25} />
      <Sfx at={HIT} src={SFX.click} volume={0.32} />
      <Sfx at={half} src={SFX.click} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={330} start={chime} seed={29} />
      <Sfx at={algae} src={SFX.click} volume={0.28} />
      <Sfx at={bact} src={SFX.click} volume={0.28} />
    </>
  );
};

// ---------- bonus: one milliliter ----------
const DC = [540, 930] as const;
const DR = 280;
const DOTS = (() => {
  const r = mulberry32(11);
  const out: [number, number][] = [];
  while (out.length < 900) {
    const x = (r() * 2 - 1) * DR;
    const y = (r() * 2 - 1) * DR;
    if (x * x + y * y < (DR - 14) * (DR - 14)) out.push([DC[0] + x, DC[1] + y]);
  }
  return out;
})();

const Spoon: React.FC = () => (
  <svg width="340" height="140" viewBox="0 0 340 140" style={{ position: 'absolute', left: 60, top: 400 }}>
    <rect x="130" y="58" width="200" height="22" rx="11" fill="#b9c0cf" />
    <ellipse cx="80" cy="66" rx="72" ry="46" fill="#d7dbe4" stroke="#9aa3b5" strokeWidth="6" />
    <ellipse cx="80" cy="66" rx="52" ry="28" fill="#8fc9f0" />
  </svg>
);

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const inP = ease(f, 0, 14);
  const ml = at(scene, 0, 0.14); // ~"one milliliter"
  const fill0 = at(scene, 0, 0.28);
  const num = at(scene, 0, 0.48); // ~"a hundred thousand or more"
  const tiny = at(scene, 0, 0.8); // ~"of the tiniest kind"
  const n = Math.round(DOTS.length * ease(f, fill0, num - fill0 + 6));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: inP, transform: `translateX(${(1 - inP) * 160}px)` }}>
        <div style={{ position: 'absolute', left: 60, top: 280, background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
        <Spoon />
        {f >= ml && (
          <div style={{ position: 'absolute', left: 420, top: 424, transform: `scale(${pop(f, ml)})`, transformOrigin: '0% 50%', background: C.ink, color: '#fff', borderRadius: 22, padding: '0 28px', fontSize: 64, fontWeight: 900, lineHeight: '90px' }}>1 mL</div>
        )}
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <path d={`M150 540 L${DC[0] - DR * 0.7} ${DC[1] - DR * 0.72}`} stroke="#9aa3b5" strokeWidth="5" strokeDasharray="12 10" />
          <circle cx={DC[0]} cy={DC[1]} r={DR + 12} fill="#fff" />
          <circle cx={DC[0]} cy={DC[1]} r={DR} fill={SEA_LIGHT} />
          {DOTS.slice(0, n).map(([x, y], k) => <circle key={k} cx={x} cy={y} r={5} fill={k % 7 === 0 ? LEAF_INK : LEAF} />)}
          <circle cx={DC[0]} cy={DC[1]} r={DR + 6} fill="none" stroke="#3a4560" strokeWidth="12" />
        </svg>
        <Note text="magnified · dots not to scale" x={600} y={560} />
      </div>
      {f >= num && (
        <div style={{ position: 'absolute', left: 60, width: 860, top: 1170, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(f, num)})`, background: C.green, color: '#fff', borderRadius: 28, padding: '0 36px', fontSize: 80, fontWeight: 900, lineHeight: '120px', whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(33,196,93,0.3)' }}>100,000+ cells</div>
        </div>
      )}
      {f >= tiny && (
        <div style={{ position: 'absolute', left: 640, top: 640, transform: `scale(${pop(f, tiny)}) rotate(4deg)`, background: C.card, border: `5px solid ${LEAF_INK}`, color: LEAF_INK, borderRadius: 22, padding: '0 24px', fontSize: 56, fontWeight: 900, lineHeight: '76px', whiteSpace: 'nowrap' }}>tiniest kind</div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={ml} src={SFX.click} volume={0.28} />
      {[0, 1, 2, 3].map((k) => <Sfx key={k} at={fill0 + k * 8} src={SFX.click} volume={0.18} />)}
      <Sfx at={num} src={SFX.click} volume={0.32} />
      <Sfx at={tiny} src={SFX.click} volume={0.26} />
    </>
  );
};

// End: back to the hook's layout (fully there from frame 0, no push) so the replay lands on frame 0 (loop);
// the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <HookLayout push={null} pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={800} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Fun Science" captions="words" music={MUSIC} /> : null;

/** Cover (1080x1920): the question and the four chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={385} w={1040} size={104} weight={900} align="center" style={{ lineHeight: 1.05 }}>{HEADLINE}</Text>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[70, 550][i % 2]} y={[620, 1000][Math.floor(i / 2)]} w={460} h={350} drawH={190} font={70} />
    ))}
  </AbsoluteFill>
);

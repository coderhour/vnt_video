// Fun Science short "Top of Everest?" (1080x1920, ~40 s, short-only: no long video).
// Guess-first: the hook shows four equal chips (bank order Volcanic lava rock / Bits of fossil sea creatures / Dinosaur
// bones / Iron from a meteorite, each with a small icon); `aha` zooms from the whole mountain onto its limestone summit
// band, a microscope circle fills with tiny broken fragments (nothing identifiable), a clock rewinds to "440+ million years
// ago" and the same layer is laid down on a sea floor, then India pushes into Asia and the layer folds up, up, up into the
// peak (no altitude shown: not sourced); `reveal` pops chip B on "Fossil" with trilobite / sea lily / ostracod drawings, then
// splits roof of the world vs bottom of the sea (same layer); `bonus` = a timeline (440+ vs ~230 million years ago, first
// dinosaurs); `end` = hook layout (loop). Drawings are ours (flat SVG). Sources: see brief.md (Wikipedia, Mount Everest geology).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, mulberry32, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-20-everest-sea-fossils';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const LIME = '#efe3c2'; // limestone
const LIME_INK = '#a07a2c';
const ROCK = '#8a8f9e';
const ROCK_D = '#6c7180';
const BAND = '#d8b45a'; // the Yellow Band under the summit limestone
const SNOW = '#ffffff';
const SEA_T = '#5fb4ee';
const SEA_B = '#1f6fb8';
const HEADLINE = 'Top of Everest?';

// ---------- helpers ----------
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const kf = (f: number, p: [number, number][]) => {
  if (f <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) {
    if (f <= p[i][0]) {
      const [a, va] = p[i - 1];
      const [b, vb] = p[i];
      return va + (vb - va) * smooth((f - a) / (b - a));
    }
  }
  return p[p.length - 1][1];
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- small icons (flat SVG, ours) ----------
type Icon = 'lava' | 'shell' | 'bone' | 'meteor';
const IconSvg: React.FC<{ kind: Icon; d: number }> = ({ kind, d }) => (
  <svg width={d} height={d} viewBox="-50 -50 100 100" style={{ display: 'block', overflow: 'visible' }}>
    {kind === 'lava' && (
      <>
        <path d="M0 -44 C14 -20 34 0 34 18 C34 38 18 48 0 48 C-18 48 -34 38 -34 18 C-34 0 -14 -20 0 -44 Z" fill="#f0603a" />
        <path d="M-14 16 C-14 4 -6 -6 0 -14" stroke="#ffb35a" strokeWidth="7" fill="none" strokeLinecap="round" />
      </>
    )}
    {kind === 'shell' && (
      <>
        <path d="M0 40 L-44 -6 C-40 -34 -20 -46 0 -46 C20 -46 40 -34 44 -6 Z" fill="#f6c9a8" stroke="#c9774a" strokeWidth="5" strokeLinejoin="round" />
        {[-30, -15, 0, 15, 30].map((x) => <line key={x} x1={0} y1={38} x2={x} y2={-40 + Math.abs(x) * 0.5} stroke="#c9774a" strokeWidth="4" />)}
        <rect x={-12} y={36} width={24} height={10} rx={3} fill="#c9774a" />
      </>
    )}
    {kind === 'bone' && (
      <g transform="rotate(-35)">
        <rect x={-30} y={-9} width={60} height={18} fill="#f3ead8" stroke="#b49a6a" strokeWidth="4" />
        {[-1, 1].map((s) => (
          <g key={s}>
            <circle cx={s * 34} cy={-12} r={13} fill="#f3ead8" stroke="#b49a6a" strokeWidth="4" />
            <circle cx={s * 34} cy={12} r={13} fill="#f3ead8" stroke="#b49a6a" strokeWidth="4" />
          </g>
        ))}
        <rect x={-30} y={-7} width={60} height={14} fill="#f3ead8" />
      </g>
    )}
    {kind === 'meteor' && (
      <>
        {[0, 1, 2].map((k) => <line key={k} x1={-4 - k * 10} y1={-4 + k * 12} x2={-46 - k * 4} y2={-40 + k * 10} stroke={['#ffb020', '#ffd35a', '#f0603a'][k]} strokeWidth="8" strokeLinecap="round" />)}
        <path d="M8 -10 L30 -4 L40 16 L30 36 L6 40 L-8 22 L-6 2 Z" fill="#6c7180" stroke="#4b5568" strokeWidth="4" strokeLinejoin="round" />
        <circle cx={18} cy={14} r={6} fill="#4b5568" />
      </>
    )}
  </svg>
);

const PeakIcon: React.FC<{ d: number }> = ({ d }) => (
  <svg width={d} height={d * 0.8} viewBox="0 0 100 80" style={{ display: 'block' }}>
    <path d="M2 78 L40 14 L52 30 L60 20 L98 78 Z" fill={ROCK} />
    <path d="M40 14 L30 31 L38 28 L44 34 L52 30 Z" fill={SNOW} stroke="#c9cfdd" strokeWidth="1.5" />
    <path d="M52 30 L60 20 L68 34 L62 32 L57 36 Z" fill={SNOW} stroke="#c9cfdd" strokeWidth="1.5" />
  </svg>
);

// ---------- sea animals (reveal) ----------
const Trilobite: React.FC<{ d: number }> = ({ d }) => (
  <svg width={d} height={d} viewBox="-50 -55 100 110" style={{ display: 'block' }}>
    <path d="M-40 -22 C-40 -46 40 -46 40 -22 L30 -16 L-30 -16 Z" fill="#b98c5a" stroke="#7a5530" strokeWidth="4" strokeLinejoin="round" />
    <circle cx={-16} cy={-28} r={5} fill="#7a5530" /><circle cx={16} cy={-28} r={5} fill="#7a5530" />
    {Array.from({ length: 7 }, (_, k) => {
      const w = 30 - k * 3;
      return <rect key={k} x={-w} y={-14 + k * 8} width={w * 2} height={8} rx={4} fill="#c99b68" stroke="#7a5530" strokeWidth="3" />;
    })}
    <path d="M-12 42 C-6 52 6 52 12 42 Z" fill="#c99b68" stroke="#7a5530" strokeWidth="3" />
    <line x1={-8} y1={-16} x2={-8} y2={42} stroke="#7a5530" strokeWidth="3" />
    <line x1={8} y1={-16} x2={8} y2={42} stroke="#7a5530" strokeWidth="3" />
  </svg>
);
const SeaLily: React.FC<{ d: number }> = ({ d }) => (
  <svg width={d} height={d} viewBox="-50 -55 100 110" style={{ display: 'block' }}>
    <path d="M0 52 C-4 30 4 10 0 -6" stroke="#8a5aa8" strokeWidth="7" fill="none" strokeLinecap="round" />
    {Array.from({ length: 7 }, (_, k) => <line key={k} x1={-5} y1={46 - k * 8} x2={5} y2={46 - k * 8} stroke="#6b3f88" strokeWidth="2.5" />)}
    <path d="M-12 -4 L12 -4 L8 -16 L-8 -16 Z" fill="#a877c8" stroke="#6b3f88" strokeWidth="3" />
    {[-60, -36, -12, 12, 36, 60].map((a, k) => {
      const r = (a * Math.PI) / 180;
      const x = Math.sin(r) * 40;
      const y = -16 - Math.cos(r) * 38;
      return (
        <g key={k}>
          <path d={`M0 -16 Q${x * 0.4} ${-30} ${x} ${y}`} stroke="#a877c8" strokeWidth="6" fill="none" strokeLinecap="round" />
          {[0.45, 0.7, 0.92].map((t) => <circle key={t} cx={x * t} cy={-16 + (y + 16) * t} r={3} fill="#6b3f88" />)}
        </g>
      );
    })}
  </svg>
);
const Ostracod: React.FC<{ d: number }> = ({ d }) => (
  <svg width={d} height={d} viewBox="-50 -55 100 110" style={{ display: 'block' }}>
    <line x1={-26} y1={-4} x2={-46} y2={-24} stroke="#3c7a5a" strokeWidth="4" strokeLinecap="round" />
    <line x1={-28} y1={6} x2={-48} y2={2} stroke="#3c7a5a" strokeWidth="4" strokeLinecap="round" />
    <path d="M-34 10 C-34 -22 -6 -30 14 -26 C34 -22 42 -2 38 14 C34 30 12 36 -8 32 C-26 28 -34 22 -34 10 Z" fill="#7cc4a0" stroke="#3c7a5a" strokeWidth="5" />
    <path d="M-30 10 C-10 4 18 4 36 10" stroke="#3c7a5a" strokeWidth="3" fill="none" />
    {[[-10, -12], [8, -14], [20, 18], [-16, 20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="#3c7a5a" />)}
  </svg>
);
const Dino: React.FC<{ d: number }> = ({ d }) => (
  <svg width={d} height={d * 0.7} viewBox="0 0 100 70" style={{ display: 'block' }}>
    <path d="M6 40 C20 36 28 22 40 24 C58 26 70 30 78 18 C82 10 90 8 94 12 C96 16 92 20 86 22 C80 34 74 44 64 46 L64 62 L56 62 L56 48 L38 48 L38 62 L30 62 L30 46 C20 46 12 44 6 40 Z" fill="#5fae6a" />
    <circle cx={90} cy={13} r={1.8} fill="#2e5a34" />
  </svg>
);

// ---------- the four hook chips (bank order, equal) ----------
const CHIPS: { icon: Icon; l1: string; l2: string; color: string }[] = [
  { icon: 'lava', l1: 'Volcanic', l2: 'lava rock', color: '#d9482a' },
  { icon: 'shell', l1: 'Bits of fossil', l2: 'sea creatures', color: C.blue },
  { icon: 'bone', l1: 'Dinosaur', l2: 'bones', color: '#c97a00' },
  { icon: 'meteor', l1: 'Iron from a', l2: 'meteorite', color: C.violet },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font: number; icon: number; check?: boolean; row?: boolean }> = ({ i, x, y, w, h, scale = 1, font, icon, check, row }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: row ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: row ? 20 : 6, scale: String(scale) }}>
      <IconSvg kind={c.icon} d={icon} />
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1.08, textAlign: row ? 'left' : 'center', letterSpacing: -0.5, whiteSpace: 'nowrap' }}>{c.l1}<br />{c.l2}</div>
      {check && (
        <div style={{ position: 'absolute', right: -16, top: -16, width: 62, height: 62, borderRadius: 31, background: C.green, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = [62, 497];
const GY = [540, 860];
const CW = 423;
const CH = 300;

const Grid: React.FC<{ pulse?: (i: number) => number }> = ({ pulse = () => 1 }) => (
  <>
    {CHIPS.map((_, i) => <Chip key={i} i={i} x={GX[i % 2]} y={GY[Math.floor(i / 2)]} w={CW} h={CH} scale={pulse(i)} font={56} icon={96} />)}
  </>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const Headline: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22 }}>
    <PeakIcon d={120} />
    <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{HEADLINE}</div>
  </div>
);

const SETTLE = 4;

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={30} origin="540px 850px">
        <Grid pulse={settle} />
      </PushIn>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {CHIPS.map((_, i) => <Sfx key={i} at={SETTLE * i} src={SFX.click} volume={0.3} />)}
    </>
  );
};

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={1} origin="540px 850px">
        <Grid pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={1172} />
    </>
  );
};

// ---------- the mountain (stage coords, unzoomed) ----------
const MTN = 'M-40 1310 L150 980 L260 1030 L380 760 L460 800 L540 430 L640 640 L720 600 L860 900 L960 860 L1120 1310 Z';
const CAP_Y = 600; // limestone above this line (tilted a little)

const Mountain: React.FC<{ hi?: number; sky?: number }> = ({ hi = 0, sky = 1 }) => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
    <defs><clipPath id="ev-mtn"><path d={MTN} /></clipPath></defs>
    {sky > 0.01 && <rect x={-400} y={-400} width={1880} height={2100} fill="#dcefff" opacity={sky} />}
    <path d={MTN} fill={ROCK} />
    <g clipPath="url(#ev-mtn)">
      <g transform={`rotate(-5 540 ${CAP_Y})`}>
        <rect x={-200} y={300} width={1500} height={CAP_Y - 300} fill={LIME} />
        <rect x={-200} y={CAP_Y} width={1500} height={44} fill={BAND} />
        {[700, 790, 880, 980, 1090, 1200].map((y) => <line key={y} x1={-200} x2={1300} y1={y} y2={y} stroke={ROCK_D} strokeWidth="5" opacity={0.6} />)}
        {[460, 520, 565].map((y) => <line key={y} x1={-200} x2={1300} y1={y} y2={y} stroke="#d9c89a" strokeWidth="3" />)}
      </g>
      {hi > 0.01 && <rect x={-200} y={300} width={1500} height={CAP_Y - 280} fill="#ffd66b" opacity={0.35 * hi} transform={`rotate(-5 540 ${CAP_Y})`} />}
      {/* snow patches */}
      <path d="M540 430 L500 520 L520 512 L512 560 L470 640 L430 700 L452 700 L470 676 L486 690 L508 610 L530 560 Z" fill={SNOW} opacity={0.95} />
      <path d="M640 640 L620 700 L660 690 L700 760 L720 600 L690 640 L670 620 Z" fill={SNOW} opacity={0.9} />
      <path d="M380 760 L340 840 L370 830 L390 860 L410 790 Z" fill={SNOW} opacity={0.9} />
      <path d="M860 900 L830 960 L870 950 L900 990 L960 860 L910 900 Z" fill={SNOW} opacity={0.9} />
    </g>
    <path d={MTN} fill="none" stroke={ROCK_D} strokeWidth="4" />
  </svg>
);

// ---------- microscope view: tiny broken fragments, nothing whole ----------
const FRAGS = (() => {
  const r = mulberry32(11);
  const out: { x: number; y: number; a: number; t: number; s: number; c: string }[] = [];
  while (out.length < 40) {
    const x = (r() * 2 - 1) * 190;
    const y = (r() * 2 - 1) * 190;
    if (x * x + y * y > 185 * 185) continue;
    out.push({ x, y, a: r() * 360, t: Math.floor(r() * 4), s: 0.7 + r() * 0.7, c: ['#b98c5a', '#a877c8', '#7cc4a0', '#c9a36a'][Math.floor(r() * 4)] });
  }
  return out;
})();
const Frag: React.FC<{ t: number; c: string }> = ({ t, c }) => {
  if (t === 0) return <path d="M-16 6 A20 20 0 0 1 14 -10" stroke={c} strokeWidth="7" fill="none" strokeLinecap="round" />; // shell shard
  if (t === 1) return <ellipse rx={9} ry={6} fill="#d9c89a" stroke="#a08a5a" strokeWidth="2.5" />; // pellet
  if (t === 2) return <path d="M-14 -4 L-4 -8 L8 -4 L14 4 L2 8 L-10 6 Z" fill={c} stroke="#6a5a3a" strokeWidth="2" opacity={0.9} />; // plate bit
  return <g stroke={c} strokeWidth="4" strokeLinecap="round"><line x1={-12} y1={0} x2={12} y2={0} />{[-6, 0, 6].map((x) => <line key={x} x1={x} y1={-4} x2={x} y2={4} />)}</g>; // stem bit
};
const MIC = [540, 960, 220] as const;
const FRAG0 = 140; // aha frame the fragments start appearing
const Microscope: React.FC<{ f: number; p: number; o: number }> = ({ f, p, o }) => {
  if (p <= 0.01 || o <= 0.01) return null;
  const [mx, my, mr] = MIC;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: o }}>
      <defs><clipPath id="ev-mic"><circle cx={mx} cy={my} r={mr} /></clipPath></defs>
      <line x1={560} y1={690} x2={mx} y2={my - mr} stroke={C.ink} strokeWidth="6" strokeDasharray="12 10" opacity={Math.min(1, p)} />
      <circle cx={560} cy={690} r={18} fill="none" stroke={C.ink} strokeWidth="6" opacity={Math.min(1, p)} />
      <g transform={`translate(${mx} ${my}) scale(${p}) translate(${-mx} ${-my})`}>
        <circle cx={mx} cy={my} r={mr} fill="#f6eed8" />
        <g clipPath="url(#ev-mic)">
          {FRAGS.map((g, k) => {
            const s = f >= FRAG0 + k * 2 ? pop(f, FRAG0 + k * 2) : 0;
            return s > 0.01 && <g key={k} transform={`translate(${mx + g.x} ${my + g.y}) rotate(${g.a}) scale(${g.s * s * 1.6})`}><Frag t={g.t} c={g.c} /></g>;
          })}
        </g>
        <circle cx={mx} cy={my} r={mr} fill="none" stroke="#4b5568" strokeWidth="14" />
      </g>
    </svg>
  );
};

// ---------- sea + uplift (stage coords) ----------
const FLOOR = 1100; // top of the limestone layer on the sea floor
const LAYER = 70;
const bump = (x: number) => Math.exp(-(((x - 540) / 210) ** 2)) + 0.45 * Math.exp(-(((x - 290) / 110) ** 2)) + 0.4 * Math.exp(-(((x - 800) / 120) ** 2));
const RISE = 650; // peak height in px at full uplift

/** The sea floor layer and the plates; `lay` = how much limestone is laid down (0..1), `h` = uplift (0..1), `push` = India's move. */
const Uplift: React.FC<{ f: number; lay: number; h: number; push: number; water: number; plates: number; snow?: number; sky?: boolean }> = ({ f, lay, h, push, water, plates, snow = 0, sky = true }) => {
  const xs = Array.from({ length: 61 }, (_, k) => -20 + k * 19);
  const top = (x: number) => FLOOR + LAYER * (1 - lay) - h * RISE * bump(x);
  const bot = (x: number) => FLOOR + LAYER - h * RISE * bump(x) * 0.93;
  const topPath = xs.map((x, k) => `${k ? 'L' : 'M'}${x} ${top(x).toFixed(1)}`).join(' ');
  const botRev = [...xs].reverse().map((x) => `L${x} ${bot(x).toFixed(1)}`).join(' ');
  const rockPath = xs.map((x, k) => `${k ? 'L' : 'M'}${x} ${bot(x).toFixed(1)}`).join(' ') + ' L1100 1320 L-20 1320 Z';
  const rnd = mulberry32(5);
  const specks = Array.from({ length: 26 }, () => ({ x: 60 + rnd() * 960, d: rnd() * 60 }));
  const pk = top(540);
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <defs>
        <linearGradient id="ev-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SEA_T} /><stop offset="1" stopColor={SEA_B} /></linearGradient>
      </defs>
      {sky && <rect x={30} y={270} width={1020} height={1040} fill="#dcefff" />}
      {water > 0.01 && (
        <g opacity={water}>
          <rect x={30} y={330} width={1020} height={980} fill="url(#ev-sea)" />
          <path d={`M30 330 ${Array.from({ length: 18 }, (_, k) => `Q${30 + k * 60 + 30} ${330 + (k % 2 ? -12 : 12) * Math.sin(f / 10)} ${30 + (k + 1) * 60} 330`).join(' ')}`} stroke="#ffffff" strokeWidth="6" fill="none" opacity={0.7} />
          {lay > 0.01 && lay < 0.999 && specks.map((s, k) => {
            const y = 380 + (((f * 9 + s.d * 12) % 720));
            return y < FLOOR + LAYER * (1 - lay) ? <circle key={k} cx={s.x} cy={y} r={5} fill={LIME} opacity={0.9} /> : null;
          })}
        </g>
      )}
      <path d={rockPath} fill={ROCK} />
      {lay > 0.01 && <path d={`${topPath} ${botRev} Z`} fill={LIME} stroke={LIME_INK} strokeWidth="3" />}
      {snow > 0.01 && <path d={`M${540 - 70} ${top(470).toFixed(1)} L540 ${pk.toFixed(1)} L${540 + 60} ${top(600).toFixed(1)} L560 ${(pk + 50).toFixed(1)} L520 ${(pk + 40).toFixed(1)} Z`} fill={SNOW} opacity={snow} />}
      {plates > 0.01 && (
        <g opacity={plates}>
          <rect x={30 + push - 30} y={1180} width={500} height={130} fill="#b07a4a" />
          <rect x={560} y={1180} width={490} height={130} fill="#7a8aa8" />
        </g>
      )}
    </svg>
  );
};

const Note: React.FC<{ o: number; text: string; x?: number; y?: number; color?: string }> = ({ o, text, x = 70, y = 1262, color = C.muted }) =>
  o > 0.01 ? <div style={{ position: 'absolute', left: x, top: y, fontSize: 32, fontWeight: 800, color, opacity: o }}>{text}</div> : null;

const Pill: React.FC<{ x: number; y: number; w?: number; p: number; o?: number; bg: string; color?: string; size?: number; border?: string; rot?: number; children: React.ReactNode }> = ({ x, y, w = 900, p, o = 1, bg, color = '#fff', size = 60, border, rot = 0, children }) =>
  p > 0.01 && o > 0.01 ? (
    <div style={{ position: 'absolute', left: x - w / 2, width: w, top: y, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ transform: `scale(${p}) rotate(${rot}deg)`, background: bg, color, border, borderRadius: 24, padding: '4px 28px', fontSize: size, fontWeight: 900, lineHeight: `${Math.round(size * 1.35)}px`, whiteSpace: 'nowrap', textAlign: 'center', boxShadow: bg === 'transparent' ? undefined : '0 8px 22px rgba(30,40,80,0.16)' }}>{children}</div>
    </div>
  ) : null;

const Clock: React.FC<{ d: number; a: number }> = ({ d, a }) => (
  <svg width={d} height={d} viewBox="-50 -50 100 100" style={{ display: 'block' }}>
    <circle r={44} fill="#fff" stroke={C.ink} strokeWidth="7" />
    <line x1={0} y1={0} x2={Math.sin((a * Math.PI) / 180) * 32} y2={-Math.cos((a * Math.PI) / 180) * 32} stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
    <line x1={0} y1={0} x2={Math.sin((a * Math.PI) / 2160) * 22} y2={-Math.cos((a * Math.PI) / 2160) * 22} stroke={C.red} strokeWidth="7" strokeLinecap="round" />
    <path d="M-40 -28 L-46 -46 L-28 -40" stroke={C.ink} strokeWidth="6" fill="none" strokeLinecap="round" />
  </svg>
);

// Aha timings (frames in the scene; lines at 0 / 126 / 250 / 396, scene 536)
const ZOOM0 = 14; // ~"top of Everest"
const ZOOMLEN = 26;
const Z = 2.0;
const SUM = [540, 520] as const; // unzoomed point that ends up at SUM_S
const SUM_S = [540, 660] as const;
const SEA0 = 250;
const COUNT1 = 284; // counter lands on 440 (end of "four hundred forty", waveform)
const LAY0 = 340;
const LAY1 = 380;
const PUSH0 = 408; // ~"India crashed"
const RISE0 = 428;
const RISE1 = 526;
const UPS = [478, 496, 512]; // the three "up"s (from the waveform)
const HIT_R = 4; // reveal frame of "Fossil" (word 0; voice starts ~frame 3)

const upliftH = (f: number) => kf(f, [[RISE0, 0], [UPS[0], 0.38], [UPS[1], 0.68], [RISE1, 1]]);

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zt = ease(f, ZOOM0, ZOOMLEN);
  const z = 1 + (Z - 1) * zt;
  const tx = lerp(0, SUM_S[0] - SUM[0] * Z, zt);
  const ty = lerp(0, SUM_S[1] - SUM[1] * Z, zt);
  const limeL = at(scene, 0, 0.3); // ~"limestone"
  const seaL = at(scene, 0, 0.78); // ~"forms in the sea"
  const micP = f >= 128 ? pop(f, 128) : 0;
  const micL = f >= 134 ? pop(f, 134) : 0;
  const mtnO = fadeTo(f, SEA0, 0, 14);
  const seaO = ease(f, SEA0, 14);
  const n = kf(f, [[SEA0 + 8, 0], [COUNT1, 440]]);
  const cntP = f >= SEA0 + 6 ? pop(f, SEA0 + 6) * (1 + (f >= COUNT1 ? 0.08 * Math.max(0, 1 - (f - COUNT1) / 10) : 0)) : 0;
  const lay = f < LAY0 ? 0.04 : ease(f, LAY0, LAY1 - LAY0) * 0.96 + 0.04;
  const push = 60 * ease(f, PUSH0, 22);
  const h = upliftH(f);
  const water = fadeTo(f, RISE0, 0, 50);
  const plates = ease(f, PUSH0 - 14, 10);
  const shake = f >= PUSH0 + 18 && f < PUSH0 + 34 ? 6 * Math.sin((f - PUSH0) * 2.1) : 0;
  return (
    <>
      {mtnO > 0.01 && (
        <div style={{ position: 'absolute', left: 30, top: 270, width: 1020, height: 1040, borderRadius: 44, overflow: 'hidden', opacity: mtnO * ease(f, 0, 6) }}>
          <div style={{ position: 'absolute', left: -30, top: -270, width: 1080, height: 1920, transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: '0 0' }}>
            <Mountain hi={ease(f, limeL, 10) * fadeTo(f, 126, 0.4, 10)} />
          </div>
        </div>
      )}
      {mtnO > 0.01 && (
        <div style={{ opacity: mtnO }}>
          <Pill x={540} y={300} p={pop(f, 2) * fadeTo(f, ZOOM0 + 6, 0, 8)} bg="#fff" color={C.ink} size={60}>Mount Everest</Pill>
          <Pill x={760} y={330} p={f >= limeL ? pop(f, limeL) : 0} bg="#fff" color={LIME_INK} border={`5px solid ${LIME_INK}`} size={64}>limestone</Pill>
          <Pill x={760} y={440} p={f >= seaL ? pop(f, seaL) : 0} o={fadeTo(f, 128, 0, 8)} bg={SEA_B} size={56}>forms in the sea</Pill>
          <Microscope f={f} p={micP} o={1} />
          <Pill x={540} y={1190} p={micL} bg={C.ink} size={58}>under a microscope</Pill>
          <Note o={1} text="simplified drawing" x={70} y={300} />
        </div>
      )}
      {seaO > 0.01 && (
        <div style={{ position: 'absolute', left: 30, top: 270, width: 1020, height: 1040, borderRadius: 44, overflow: 'hidden', opacity: seaO }}>
          <div style={{ position: 'absolute', left: -30, top: -270 + shake, width: 1080, height: 1920 }}>
            <Uplift f={f} lay={lay} h={h} push={push} water={water} plates={plates} snow={ease(f, RISE1 - 6, 12)} />
            {plates > 0.01 && (
              <>
                <div style={{ position: 'absolute', left: 60 + push, top: 1196, fontSize: 58, fontWeight: 900, color: '#fff', opacity: plates, whiteSpace: 'nowrap' }}>India →</div>
                <div style={{ position: 'absolute', left: 600, top: 1196, fontSize: 58, fontWeight: 900, color: '#fff', opacity: plates }}>← Asia</div>
              </>
            )}
            {UPS.map((u, k) => f >= u && (
              <div key={k} style={{ position: 'absolute', left: [250, 790, 540][k] - 40, top: Math.max(330, FLOOR - upliftH(f) * RISE * bump([250, 790, 540][k]) - 150 - 30 * k), fontSize: 96, fontWeight: 900, color: C.red, transform: `scale(${pop(f, u)})`, opacity: fadeTo(f, u + 40, 0.5, 10) }}>↑</div>
            ))}
          </div>
        </div>
      )}
      {seaO > 0.01 && (
        <div style={{ opacity: seaO }}>
          <div style={{ position: 'absolute', left: 60, width: 960, top: 360, display: 'flex', justifyContent: 'center', opacity: fadeTo(f, PUSH0, 0, 10) }}>
            <div style={{ transform: `scale(${cntP})`, display: 'flex', alignItems: 'center', gap: 18, background: '#fff', borderRadius: 28, padding: '8px 30px', boxShadow: '0 8px 22px rgba(30,40,80,0.16)' }}>
              <Clock d={84} a={-kf(f, [[SEA0, 0], [COUNT1, 1440]])} />
              <div style={{ fontSize: 62, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{f >= COUNT1 ? '440+' : Math.round(n / 10) * 10} million years ago</div>
            </div>
          </div>
          <Pill x={540} y={FLOOR - 120} p={f >= LAY0 ? pop(f, LAY0) : 0} o={fadeTo(f, PUSH0, 0, 10)} bg="#fff" color={LIME_INK} border={`5px solid ${LIME_INK}`} size={60}>limestone</Pill>
          <Note o={1} text="simplified drawing · not to scale" x={70} y={284} />
        </div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={ZOOM0} src={SFX.whoosh} volume={0.28} />
      <Sfx at={limeL} src={SFX.click} volume={0.3} />
      <Sfx at={seaL} src={SFX.click} volume={0.25} />
      <Sfx at={128} src={SFX.whoosh} volume={0.22} />
      {FRAGS.map((_, k) => k % 6 === 0 && <Sfx key={k} at={FRAG0 + k * 2} src={SFX.click} volume={0.2} />)}
      <Sfx at={SEA0} src={SFX.whoosh} volume={0.3} />
      {[100, 200, 300, 400].map((v) => <Sfx key={v} at={SEA0 + 8 + Math.round(((COUNT1 - SEA0 - 8) * v) / 440 * 0.8)} src={SFX.click} volume={0.2} />)}
      <Sfx at={COUNT1} src={SFX.click} volume={0.3} />
      <Sfx at={LAY0} src={SFX.click} volume={0.25} />
      <Sfx at={PUSH0} src={SFX.whoosh} volume={0.3} />
      <Sfx at={PUSH0 + 20} src={SFX.click} volume={0.3} />
      {UPS.map((u) => <Sfx key={u} at={u} src={SFX.click} volume={0.28} />)}
      <Sfx at={scene.frames - 31 + HIT_R} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const ANIMALS: { C: React.FC<{ d: number }>; label: string; t: number }[] = [
  { C: Trilobite, label: 'trilobite', t: 0.37 },
  { C: SeaLily, label: 'sea lily', t: 0.52 },
  { C: Ostracod, label: 'ostracod', t: 0.68 },
];

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = HIT_R;
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1, 0);
  const out = fadeTo(f, l1 - 6, 0, 10);
  const split = ease(f, l1, 12);
  const shrink = ease(f, 0, 16);
  return (
    <>
      {/* the risen layer from aha, shrinking into the lower half */}
      <div style={{ position: 'absolute', left: 30, top: 270, width: 1020, height: 1040, overflow: 'hidden', opacity: out }}>
        <div style={{ position: 'absolute', left: -30, top: -270, width: 1080, height: 1920, transform: `scale(${1 - 0.52 * shrink})`, transformOrigin: '540px 1310px' }}>
          <Uplift f={f} lay={1} h={1} push={60} water={0} plates={1} snow={1} sky={false} />
        </div>
      </div>
      {ANIMALS.map((a, k) => {
        const s = at(scene, 0, a.t);
        const x = 60 + k * 290;
        return f >= s && (
          <div key={k} style={{ position: 'absolute', left: x, top: 480, width: 280, height: 330, boxSizing: 'border-box', background: '#fff', borderRadius: 30, border: `5px solid ${C.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, transform: `scale(${pop(f, s)})`, opacity: out, boxShadow: '0 8px 22px rgba(30,40,80,0.12)' }}>
            <a.C d={200} />
            <div style={{ fontSize: 56, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>{a.label}</div>
          </div>
        );
      })}
      <Note o={out * ease(f, at(scene, 0, 0.37), 10)} text="simplified drawings, not to scale" x={70} y={826} />
      {/* roof of the world vs bottom of the sea: the same layer */}
      {split > 0.01 && (
        <div style={{ opacity: split }}>
          <div style={{ position: 'absolute', left: 60, top: 480, width: 420, height: 600, borderRadius: 32, overflow: 'hidden', background: '#dcefff', transform: `translateX(${(1 - split) * -60}px)` }}>
            <svg width="420" height="600" viewBox="0 0 420 600" style={{ position: 'absolute', inset: 0 }}>
              <path d="M-10 600 L210 150 L430 600 Z" fill={ROCK} />
              <path d="M210 150 L136 300 L284 300 Z" fill={LIME} stroke={LIME_INK} strokeWidth="5" />
              <path d="M210 150 L180 212 L200 206 L214 224 L234 196 Z" fill={SNOW} />
            </svg>
            <div style={{ position: 'absolute', left: 0, width: 420, top: 440, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>roof of<br />the world</div>
          </div>
          <div style={{ position: 'absolute', left: 500, top: 480, width: 420, height: 600, borderRadius: 32, overflow: 'hidden', background: SEA_B, transform: `translateX(${(1 - split) * 60}px)` }}>
            <svg width="420" height="600" viewBox="0 0 420 600" style={{ position: 'absolute', inset: 0 }}>
              <rect width="420" height="600" fill={SEA_T} opacity={0.5} />
              <rect y={330} width={420} height={70} fill={LIME} stroke={LIME_INK} strokeWidth="5" />
              <rect y={400} width={420} height={200} fill={ROCK} />
            </svg>
            <div style={{ position: 'absolute', left: 0, width: 420, top: 440, textAlign: 'center', fontSize: 56, fontWeight: 900, color: '#fff', lineHeight: 1.1 }}>bottom of<br />the sea</div>
          </div>
          <Pill x={490} y={1110} p={f >= l1 + 14 ? pop(f, l1 + 14) : 0} bg="#fff" color={LIME_INK} border={`5px solid ${LIME_INK}`} size={60}>same limestone</Pill>
        </div>
      )}
      {f >= hit && (
        <div style={{ position: 'absolute', left: 60, top: 280, transform: `scale(${pop(f, hit)})`, transformOrigin: '50% 50%' }}>
          <Chip i={1} x={0} y={0} w={620} h={170} font={60} icon={100} check row />
        </div>
      )}
      <Sfx at={hit} src={SFX.whoosh} volume={0.25} />
      {ANIMALS.map((a, k) => <Sfx key={k} at={at(scene, 0, a.t)} src={SFX.click} volume={0.28} />)}
      <Sfx at={l1} src={SFX.whoosh} volume={0.25} />
      <Sfx at={l1 + 14} src={SFX.click} volume={0.28} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={370} y={365} start={chime} seed={29} />
    </>
  );
};

// ---------- bonus: timeline ----------
const TL_X = 90;
const TY = (mya: number) => 470 + ((500 - mya) / 500) * 790; // 500 Mya at y 470, today at y 1260
const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bar = ease(f, 4, 22);
  const sea = at(scene, 0, 0.3); // ~"those sea creatures"
  const dino = at(scene, 0, 0.78); // ~"first dinosaurs"
  const row = (y: number, s: number, icon: React.ReactNode, l1: string, l2: string, color: string) =>
    f >= s && (
      <div style={{ position: 'absolute', left: TL_X + 40, top: y - 70, display: 'flex', alignItems: 'center', gap: 20, transform: `scale(${pop(f, s)})`, transformOrigin: '0% 50%' }}>
        {icon}
        <div>
          <div style={{ fontSize: 56, fontWeight: 900, color, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{l1}</div>
          <div style={{ fontSize: 56, fontWeight: 800, color: C.ink, lineHeight: 1.15, whiteSpace: 'nowrap' }}>{l2}</div>
        </div>
      </div>
    );
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 290, background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900, opacity: ease(f, 0, 8) }}>Bonus fact</div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <line x1={TL_X} x2={TL_X} y1={TY(500)} y2={TY(500) + (TY(0) - TY(500)) * bar} stroke="#c9cfdd" strokeWidth="14" strokeLinecap="round" />
        {f >= sea && <circle cx={TL_X} cy={TY(440)} r={22 * pop(f, sea)} fill={C.blue} stroke="#fff" strokeWidth="6" />}
        {f >= dino && <circle cx={TL_X} cy={TY(230)} r={22 * pop(f, dino)} fill="#3f9a4c" stroke="#fff" strokeWidth="6" />}
        {bar > 0.98 && <circle cx={TL_X} cy={TY(0)} r={16} fill={C.ink} />}
      </svg>
      {row(TY(440), sea, <Trilobite d={110} />, '440+ million years ago', 'sea animals', C.blue)}
      {row(TY(230), dino, <Dino d={110} />, '~230 million years ago', 'first dinosaurs', '#3f9a4c')}
      {bar > 0.98 && <div style={{ position: 'absolute', left: TL_X + 40, top: TY(0) - 40, fontSize: 56, fontWeight: 900, color: C.muted }}>today</div>}
      <Note o={ease(f, 10, 10)} text="timeline to scale" x={TL_X + 40} y={TY(0) + 36} />
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={sea} src={SFX.click} volume={0.3} />
      <Sfx at={dino} src={SFX.click} volume={0.32} />
    </>
  );
};

// End: back to the hook's layout so the replay lands on frame 0 (loop); the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Headline />
      <Grid pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={1172} />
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
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 400, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26 }}>
      <PeakIcon d={170} />
      <div style={{ fontSize: 104, fontWeight: 900, lineHeight: 1.05 }}>Top of<br />Everest?</div>
    </div>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[60, 545][i % 2]} y={[680, 1060][Math.floor(i / 2)]} w={475} h={350} font={62} icon={120} />
    ))}
  </AbsoluteFill>
);

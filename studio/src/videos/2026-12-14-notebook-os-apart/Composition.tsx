import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-notebook-os-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const RT = 'rgba(239, 67, 67, 0.12)';
const DARKG = '#0a9b68';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** `n` evenly spaced frames from a to b (inclusive). */
const lin = (a: number, b: number, n: number) => Array.from({ length: n }, (_, k) => Math.round(a + ((b - a) * k) / Math.max(1, n - 1)));

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.8), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, strike = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', textDecoration: f >= strike ? 'line-through' : 'none', textDecorationThickness: 8 }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, strike = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textDecoration: f >= strike ? 'line-through' : 'none', textDecorationThickness: 8, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const BigBadge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 130, width: 300, height: 260, borderRadius: 130, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 3 ? 110 : 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- letter tiles ----------
const TS = 120; // tile edge at scale 1
type Kind = 'n' | 'o' | 'r';
const TileBox: React.FC<{ ch: string; kind: Kind; size: number; glow?: number; hot?: boolean }> = ({ ch, kind, size, glow = 0, hot = false }) => {
  const col = kind === 'o' ? VIO : kind === 'r' ? RED : C.ink;
  return (
    <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.7), fontWeight: 900,
      background: kind === 'o' ? VT : kind === 'r' ? RT : '#fff', color: col, border: `${size > 80 ? 5 : 4}px solid ${hot ? AMB : kind === 'n' ? '#333' : col}`, boxShadow: glow > 0 ? `0 0 ${glow}px ${RED}` : hot ? `0 0 22px ${AMB}` : '0 3px 10px rgba(30,40,80,0.12)' }}>
      {ch}
    </div>
  );
};

type KF = number[]; // [frame, x, y, scale]
const posAt = (kf: KF[], f: number, arc: number) => {
  let i = 0;
  while (i < kf.length - 1 && f >= kf[i + 1][0]) i++;
  const a = kf[i];
  if (i >= kf.length - 1) return { x: a[1], y: a[2], s: a[3] };
  const b = kf[i + 1];
  const p = ease(f, a[0], Math.max(1, b[0] - a[0]));
  const moved = a[1] !== b[1] || a[2] !== b[2];
  return { x: a[1] + (b[1] - a[1]) * p, y: a[2] + (b[2] - a[2]) * p - (moved ? arc * Math.sin(Math.PI * p) : 0), s: a[3] + (b[3] - a[3]) * p };
};
/** A tile on keyframes [frame, x, y, scale] (x, y = centre). `kinds` switches colour, `hot` pulses amber from each listed frame, `flash` glows red. */
const Tl: React.FC<{ ch: string; kind?: Kind; kf: KF[]; end?: number; arc?: number; kinds?: [number, Kind][]; hot?: number[]; flash?: number[] }> = ({
  ch, kind = 'n', kf, end = INF, arc = 0, kinds, hot = [], flash = [],
}) => {
  const f = useCurrentFrame();
  if (f < kf[0][0] || f >= end) return null;
  const { x, y, s } = posAt(kf, f, arc);
  const k = kinds ? ([...kinds].reverse().find(([t]) => f >= t)?.[1] ?? kind) : kind;
  const h = hot.some((t) => f >= t && f < t + 26);
  const g = flash.some((t) => f >= t && f < t + 24) ? 22 : 0;
  const size = TS * s;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: ease(f, kf[0][0], 6) * (1 - ease(f, end - 7, 7)), transform: h ? 'scale(1.12)' : undefined }}>
      <TileBox ch={ch} kind={k} size={size} glow={g} hot={h} />
    </div>
  );
};

const PITCH = 134; // tile pitch at scale 1 (tile + gap)
const rx = (j: number, s: number, cx = 960) => cx + (j - 3.5) * PITCH * s;
const WORD = 'NOTEBOOK';
const SLOT = [1, 0, 2, 4, 5, 3, 7, 6]; // NOTEBOOK -> O N T O E B K O (no two O's together)
const kd = (ch: string): Kind => (ch === 'O' ? 'o' : 'n');

// ---------- the waiting tray (top right) ----------
const TRAY_X = [1650, 1730, 1810];
const TRAY_Y = 205;
const Tray: React.FC<{ start: number; end?: number; label?: string; q?: number; qEnd?: number }> = ({ start, end = INF, label = "O's wait", q = INF, qEnd = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 1580, top: 150, width: 300, height: 190, boxSizing: 'border-box', border: `5px dashed ${VIO}`, borderRadius: 26, background: 'rgba(123,97,255,0.06)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', fontSize: 48, fontWeight: 800, color: VIO }}>{label}</div>
      {f >= q && f < qEnd && <div style={{ position: 'absolute', left: -30, top: -64, fontSize: 110, fontWeight: 900, color: VIO, transform: `scale(${pop(f, q)})` }}>?</div>}
    </div>
  );
};

// ---------- gap arrows ----------
const GX = [435, 645, 855, 1065, 1275, 1485]; // gap centres for the five-letter row at pitch 210
const AY = 245;
const Arrow: React.FC<{ x: number; top?: number; start: number; end?: number; color?: string; ring?: boolean; alpha?: (f: number) => number; n?: number; numAt?: number; sc?: number; circle?: number; pulse?: number }> = ({
  x, top = AY, start, end = INF, color = GRN, ring = false, alpha, n, numAt = INF, sc = 1, circle = INF, pulse = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const pl = f >= pulse && f < pulse + 40 ? 1 + 0.25 * Math.sin(Math.PI * ((f - pulse) / 40)) : 1;
  const o = ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (alpha ? alpha(f) : 1);
  return (
    <div style={{ position: 'absolute', left: x - 40, top, width: 80, height: 100, opacity: o, transform: `translateY(${(1 - Math.min(1, p)) * -30}px) scale(${sc * pl})`, transformOrigin: '50% 50%' }}>
      <svg width={80} height={100} viewBox="0 0 80 100"><path d="M28 0 H52 V52 H72 L40 98 L8 52 H28 Z" fill={color} /></svg>
      {ring && <div style={{ position: 'absolute', left: -16, top: -14, width: 112, height: 128, borderRadius: 999, border: `5px dashed ${color}`, boxSizing: 'border-box' }} />}
      {f >= circle && <div style={{ position: 'absolute', left: -22, top: -22, width: 124, height: 144, borderRadius: 999, border: `7px solid ${VIO}`, boxSizing: 'border-box', transform: `scale(${pop(f, circle)})` }} />}
      {n !== undefined && f >= numAt && (
        <div style={{ position: 'absolute', left: 8, top: -78, width: 64, height: 64, borderRadius: 32, background: '#fff', border: `4px solid ${color}`, color: C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, numAt)})` }}>{n}</div>
      )}
    </div>
  );
};

// ---------- the eight-spot strip ----------
type SpotSt = Record<number, { bg?: string; g?: string; gc?: string }>;
const SpotStrip: React.FC<{ cy: number; size?: number; pitch?: number; start?: number; end?: number; numsAt?: number; st?: (f: number) => SpotSt }> = ({
  cy, size = 130, pitch = 140, start = 0, end = INF, numsAt = INF, st,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = st ? st(f) : {};
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: 8 }, (_, i) => {
        const x = 960 + (i - 3.5) * pitch;
        const c = s[i] || {};
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x - size / 2, top: cy - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: 18, background: c.bg || '#fff', border: '4px solid #b9bfd0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: c.gc || '#8a91a0' }}>{c.g || ''}</div>
            {f >= numsAt && <div style={{ position: 'absolute', left: x - 40, top: cy + size / 2 + 6, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, numsAt, 10) }}>{i + 1}</div>}
          </div>
        );
      })}
    </div>
  );
};
/** A dot that sits on spot seq[k][1] from frame seq[k][0]; it hops dot to dot (never between spots). */
const Dot: React.FC<{ seq: [number, number][]; cy: number; pitch?: number; color: string; size?: number; end?: number }> = ({ seq, cy, pitch = 140, color, size = 70, end = INF }) => {
  const f = useCurrentFrame();
  if (f < seq[0][0] || f >= end) return null;
  let k = 0;
  while (k < seq.length - 1 && f >= seq[k + 1][0]) k++;
  const t = f - seq[k][0];
  const x = 960 + (seq[k][1] - 3.5) * pitch;
  const dy = k === 0 ? -100 * (1 - ease(f, seq[0][0], 12)) : -34 * Math.sin(Math.PI * Math.min(1, t / 9));
  return <div style={{ position: 'absolute', left: x - size / 2, top: cy - size / 2 + dy, width: size, height: size, borderRadius: size / 2, background: color, opacity: ease(f, seq[0][0], 5) * (1 - ease(f, end - 7, 7)), boxShadow: '0 3px 10px rgba(30,40,80,0.25)' }} />;
};
const GREEN_BG = 'rgba(12,194,129,0.28)';
const GREY_BG = '#dfe2ea';

// ---------- question card + choice chips ----------
const CH = ['1,200', '2,400', '3,600', '4,800', '6,720'];
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many arrangements of the letters in {mk(m1, 'the word NOTEBOOK')} have {mk(m2, "no two O's next to each other")}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, w, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : '#d7dbe6'}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            ({'ABCDE'[i]}) {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const sc = wf(scene, 0, 'scrambles');
  const can = wf(scene, 0, 'up for');
  return (
    <>
      {WORD.split('').map((ch, i) => (
        <Tl key={i} ch={ch} kind={kd(ch)} arc={45} kf={[[0, rx(i, 1), 420, 1], [sc, rx(i, 1), 420, 1], [sc + 32, rx(SLOT[i], 1), 420, 1]]} />
      ))}
      <Chip x={rx(0, 1) - 60} y={225} start={wf(scene, 0, 'elio')} color={GRN} size={56}>Elio</Chip>
      <Chip x={960} y={600} center start={can} color={VIO} size={80}>Up for it?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const wN = wf(scene, 1, 'the word notebook');
  const pulses = [
    wf(scene, 3, 'one thousand'), wf(scene, 3, 'two thousand four'), wf(scene, 3, 'three thousand'),
    wf(scene, 4, 'four thousand'), wf(scene, 4, 'six thousand'),
  ];
  return (
    <>
      {WORD.split('').map((ch, i) => (
        <Tl key={i} ch={ch} kind={kd(ch)} arc={0} hot={[wN + 18]}
          kf={[[0, rx(SLOT[i], 1), 420, 1], [26, rx(SLOT[i], 0.6), 150, 0.6], [wN + 4, rx(SLOT[i], 0.6), 150, 0.6], [wN + 26, rx(i, 0.6), 150, 0.6]]} />
      ))}
      <Chip x={1330} y={112} start={wf(scene, 1, 'eight')} color={VIO} soft size={50}>8 letters</Chip>
      <QCard y={260} w={1800} sz={54} m1={wN} m2={wf(scene, 2, "no two o's")} />
      <ChoiceRow x={60} y={540} w={1800} size={56} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const neu = [0, 2, 3, 4, 7];
  const oh = [1, 5, 6];
  const split = 4;
  const hotN = ['n', 't', 'e', 'b', 'k'].map((l) => wf(scene, 0, l));
  const touch = wf(scene, 1, 'touch');
  const f = useCurrentFrame();
  const pos = (i: number): KF[] => {
    const o = [rx(i, 1), 360, 1];
    const k = neu.indexOf(i);
    const g = k >= 0 ? [520 + (k - 2) * PITCH, 360, 1] : [1400 + (oh.indexOf(i) - 1) * PITCH, 360, 1];
    return [[0, ...o], [split, ...o], [split + 26, ...g], [L2, ...g], [L2 + 24, ...o]];
  };
  return (
    <>
      {WORD.split('').map((ch, i) => (
        <Tl key={i} ch={ch} kind={kd(ch)} arc={60} kf={pos(i)} hot={neu.includes(i) ? [hotN[neu.indexOf(i)]] : []}
          kinds={i === 5 || i === 6 ? [[wf(scene, 1, "its o's"), 'r']] : undefined} />
      ))}
      <Label x={520} y={470} start={wf(scene, 0, 'five')} end={L2} size={56}>5 different letters</Label>
      <Label x={1400} y={470} start={wf(scene, 0, 'three')} end={L2} size={56} color={VIO}>3 O's, all alike</Label>
      {f >= touch && (
        <div style={{ position: 'absolute', left: rx(5.5, 1) - 50, top: 205, width: 100, textAlign: 'center', fontSize: 100, fontWeight: 900, color: RED, transform: `scale(${pop(f, touch)})` }}>✗</div>
      )}
      <Label x={960} y={500} start={wf(scene, 1, 'never')} size={64} color={RED} weight={900}>O's must never touch</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={250} y={430} w={860} size={48} />
    {WORD.split('').map((ch, i) => (
      <Tl key={i} ch={ch} kind={kd(ch)} kf={[[0, rx(i, 0.7, 660), 730, 0.7]]} />
    ))}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: letters first ----------
const sp5 = (k: number) => 960 + (k - 2) * 150;
const Letters: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const up = wf(scene, 0, 'line up');
  const drops = sq(scene, 2, 'five four three two one');
  const hotL = ['n', 't', 'e', 'b', 'k'].map((l) => wf(scene, 1, l));
  const neu = [0, 2, 3, 4, 7];
  const oh = [1, 5, 6];
  const f = useCurrentFrame();
  void f;
  const fac = [T`5`, T`\times 4`, T`\times 3`, T`\times 2`, T`\times 1`];
  return (
    <>
      {neu.map((_, k) => (
        <Win key={k} from={L2} to={INF}>
          <div style={{ position: 'absolute', left: sp5(k) - 60, top: 470 - 60, width: 120, height: 120, boxSizing: 'border-box', borderRadius: 22, border: '5px dashed #b9bfd0' }} />
        </Win>
      ))}
      {neu.map((id, k) => (
        <Tl key={id} ch={WORD[id]} arc={0} hot={[hotL[k]]}
          kf={[[0, rx(id, 1), 420, 1], [up, rx(id, 1), 420, 1], [up + 26, 960 + (k - 2) * PITCH, 420, 1], [L2, 960 + (k - 2) * PITCH, 420, 1], [L2 + 22, sp5(k), 250, 1], [drops[k], sp5(k), 250, 1], [drops[k] + 14, sp5(k), 470, 1]]} />
      ))}
      {oh.map((id, k) => (
        <Tl key={id} ch="O" kind="o" arc={70} kf={[[0, rx(id, 1), 420, 1], [up, rx(id, 1), 420, 1], [up + 28, TRAY_X[k], TRAY_Y, 0.6]]} />
      ))}
      <Tray start={up + 20} label="O's wait" />
      <Chip x={1390} y={440} start={wf(scene, 1, 'five')} color={GRN} soft size={50}>5 spots</Chip>
      <EqSplit x={960} y={610} center size={80} parts={[...fac.map((t, k): Part => [t, drops[k]]), [T`= 120`, wf(scene, 2, 'hundred twenty')] as Part]} lastColor={OK} />
    </>
  );
};

const Gaps: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const XS = [540, 750, 960, 1170, 1380];
  const ltr = ['n', 't', 'e', 'b', 'k'];
  const inner = lin(wf(scene, 1, "that's"), wf(scene, 1, 'four'), 4);
  const gStart = [wf(scene, 1, 'at each'), inner[0], inner[1], inner[2], inner[3], wf(scene, 1, 'end')];
  const drops = [wf(scene, 2, 'each'), wf(scene, 2, 'in'), wf(scene, 2, 'own')];
  const pull = wf(scene, 3, 'pull');
  const ret = wf(scene, 4, "o's");
  const sw = wf(scene, 4, 'order');
  const GO = [GX[0], GX[2], GX[5]];
  const touch = wf(scene, 2, 'touch');
  const lett = wf(scene, 2, 'a letter');
  const stands = wf(scene, 2, 'stands');
  const dimAt = wf(scene, 3, 'each');
  const hotT = [[lett], [lett], [stands], [stands], [stands]];
  const used = [0, 2, 5];
  const f = useCurrentFrame();
  const dimmed = (g: number) => (fr: number) => (used.includes(g) ? 1 : 1 - 0.75 * (ease(fr, dimAt, 10) - ease(fr, L5, 10)));
  const numAt = wf(scene, 4, 'six');
  // even 8-tile row while the O's sit in their gaps (no empty holes), back to the gap layout before they lift out
  const sIn = drops[2] + 34;
  const sOut = Math.max(sIn + 20, pull - 18);
  const EV = (i: number) => 960 + (i - 3.5) * 125;
  const evL = [1, 2, 4, 5, 6];
  const evO = [0, 3, 7];
  const slid = (fr: number) => ease(fr, sIn, 14) - ease(fr, sOut, 14);
  return (
    <>
      {XS.map((x, k) => (
        <Tl key={k} ch={'NTEBK'[k]} hot={hotT[k]} kf={[[wf(scene, 0, ltr[k]), x, 400, 0.8], [sIn, x, 400, 0.8], [sIn + 16, EV(evL[k]), 400, 0.8], [sOut, EV(evL[k]), 400, 0.8], [sOut + 16, x, 400, 0.8]]} end={L6} />
      ))}
      {GO.map((gx, k) => (
        <Tl key={k} ch="O" kind="o" arc={80} end={L6}
          kf={[[0, TRAY_X[k], TRAY_Y, 0.6], [drops[k], TRAY_X[k], TRAY_Y, 0.6], [drops[k] + 18, gx, 400, 0.8], [sIn, gx, 400, 0.8], [sIn + 16, EV(evO[k]), 400, 0.8], [sOut, EV(evO[k]), 400, 0.8], [sOut + 16, gx, 400, 0.8], [pull, gx, 400, 0.8], [pull + 22, TRAY_X[k], TRAY_Y, 0.6], [ret, TRAY_X[k], TRAY_Y, 0.6], [ret + 18, gx, 400, 0.8], [sw, gx, 400, 0.8], [sw + 24, GO[(k + 1) % 3], 400, 0.8]]} />
      ))}
      <Tray start={0} end={L6} q={wf(scene, 0, 'where')} qEnd={L2} />
      {/* gap highlight while "between two neighbors" is said */}
      {f >= wf(scene, 1, 'between') && f < wf(scene, 1, "that's") && (
        <div style={{ position: 'absolute', left: GX[1] - 52, top: 340, width: 104, height: 120, boxSizing: 'border-box', borderRadius: 20, border: `6px dashed ${AMB}`, background: 'rgba(245,159,10,0.12)' }} />
      )}
      {GX.map((gx, g) => (
        <Arrow key={g} x={gx} start={gStart[g]} end={L6} ring={g === 0 || g === 5} color={g === 0 || g === 5 ? DARKG : GRN}
          alpha={(fr: number) => dimmed(g)(fr) * (1 - slid(fr))} n={g + 1} numAt={numAt} circle={used.includes(g) ? wf(scene, 4, 'three') : INF} />
      ))}
      <EqSplit x={960} y={575} center size={76} end={L3}
        parts={[[T`4`, wf(scene, 1, 'four')], [T`+ 2`, wf(scene, 1, 'end')], [T`= 6\text{ gaps}`, wf(scene, 1, 'six')]]} />
      {/* O's that share a gap touch */}
      <Tl ch="O" kind="o" end={wf(scene, 2, 'between')} kinds={[[touch + 16, 'r']]} kf={[[wf(scene, 2, 'can'), 900, 640, 0.8]]} />
      <Tl ch="O" kind="o" end={wf(scene, 2, 'between')} arc={50} kinds={[[touch + 16, 'r']]} kf={[[touch, 1250, 640, 0.8], [touch + 16, 998, 640, 0.8], [lett, 998, 640, 0.8], [lett + 20, 1300, 640, 0.8]]} />
      {f >= touch + 16 && f < wf(scene, 2, 'between') && (
        <>
          <div style={{ position: 'absolute', left: 949 - 50, top: 530, width: 100, textAlign: 'center', fontSize: 100, fontWeight: 900, color: RED, transform: `scale(${pop(f, touch + 16)})` }}>✗</div>
          <Label x={1060} y={615} center={false} start={touch + 16} end={lett + 16} size={52} color={RED}>same gap: they touch</Label>
        </>
      )}
      <Chip x={960} y={575} center start={wf(scene, 3, 'every good')} end={L5} color={GRN} soft size={56}>every good row works this way</Chip>
      <Chip x={960} y={575} center start={wf(scene, 4, 'three')} end={L6} color={VIO} soft size={56}>choose 3 of the 6 gaps</Chip>
      <Chip x={960} y={680} center start={wf(scene, 4, 'matter')} end={L6} color={OK} size={56}>same row</Chip>
      {/* L6 */}
      <EqSplit x={960} y={250} center size={84} end={INF}
        parts={[[T`6`, wf(scene, 5, 'six')], [T`\times 5`, wf(scene, 5, 'five')], [T`\times 4`, wf(scene, 5, 'four')], [T`= 120`, wf(scene, 5, 'hundred twenty')]]} />
      <EqSplit x={960} y={400} center size={84} parts={[[T`120 \div 6 =`, wf(scene, 5, 'over')], [T`20`, wf(scene, 5, 'twenty', 0, 0, 1)]]} lastColor={OK} />
      <Chip x={960} y={560} center start={wf(scene, 5, 'gap', 0, 0, 0)} color={OK} size={72}>20 gap choices</Chip>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 1);
  const n1 = wf(scene, 0, 'hundred twenty');
  const n2 = wf(scene, 0, 'by twenty', 1);
  const a = wf(scene, 1, 'thousand');
  const card = (cx: number, big: string, label: string, label0: number, num0: number, color: string) => (
    <div style={{ position: 'absolute', left: cx - 280, top: 190, width: 560, height: 270, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, label0, 8) }}>
      <div style={{ fontSize: 120, fontWeight: 900, color, height: 140, lineHeight: '150px', opacity: ease(f, num0, 8), transform: `scale(${num0 <= f ? Math.min(1.1, pop(f, num0)) : 1})` }}>{big}</div>
      <div style={{ fontSize: 60, fontWeight: 800, marginTop: 10 }}>{label}</div>
    </div>
  );
  return (
    <>
      {card(540, '120', 'letter rows', wf(scene, 0, 'row'), n1, GRN)}
      {card(1380, '20', 'gap choices', wf(scene, 0, 'gap'), n2, VIO)}
      <Label x={960} y={260} start={n2 - 4} size={120} weight={900}>×</Label>
      <EqSplit x={960} y={510} center size={96} parts={[[T`120 \times 20 =`, a - 4], [T`2{,}400`, a]]} lastColor={OK} />
      <ChoiceRow x={60} y={690} w={1800} size={56} start={wf(scene, 1, "that's")} greenAt={wf(scene, 1, 'choice b', 1)} />
      <Confetti x={1560} y={560} start={end} seed={14} />
      <Chime start={lineEnd(scene, 0)} />
    </>
  );
};

// ---------- solution 2 ----------
const SPY = 360;
const Spots: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const drop = wf(scene, 0, 'three');
  const hop = wf(scene, 0, 'hold');
  const eightAt = wf(scene, 0, 'eight');
  const bad = wf(scene, 2, 'bad');
  return (
    <>
      <SpotStrip cy={SPY} numsAt={eightAt} />
      <Win from={0} to={L3}>
        {[1, 4, 6].map((s, k) => (
          <Dot key={k} cy={SPY} color={VIO} seq={[[drop + k * 8, s], [hop + k * 4, [0, 3, 7][k]]]} />
        ))}
      </Win>
      <Chip x={520} y={150} start={drop} end={L3} color={VIO} soft size={52}>3 O's</Chip>
      <Chip x={1250} y={150} start={eightAt} end={L3} color={GRN} soft size={52}>8 spots</Chip>
      <EqSplit x={960} y={560} center size={72} end={L3} parts={[[T`8`, wf(scene, 1, 'eight')], [T`\times 7`, wf(scene, 1, 'seven')], [T`\times 6`, wf(scene, 1, 'six')], [T`= 336`, wf(scene, 1, 'thirty-six')]]} />
      <EqSplit x={960} y={660} center size={72} end={L3} parts={[[T`336 \div 6 =`, wf(scene, 1, 'over')], [T`56`, wf(scene, 1, 'fifty-six')]]} lastColor={OK} />
      <Chip x={960} y={585} center start={at(scene, 2)} end={bad + 6} color={VIO} soft size={80}>56 sets</Chip>
      <Panel x={260} y={520} w={560} h={230} start={bad} color={RED} />
      <Panel x={1100} y={520} w={560} h={230} start={bad} color={OK} />
      <Label x={540} y={590} start={bad} size={80} color={RED} weight={900}>bad</Label>
      <Label x={1380} y={590} start={bad + 4} size={80} color={OK} weight={900}>good</Label>
      <Chip x={960} y={600} center start={wf(scene, 2, 'two')} color={AMB} size={56}>2 kinds</Chip>
    </>
  );
};

const BY = 230;
const BP = 124;
const Bad: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5] = [1, 2, 3, 4].map((i) => at(scene, i));
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  // L1: a 3-block steps along the strip
  const b0 = w(0, 'all three');
  const steps = lin(w(0, 'spots'), w(0, 'six', 0, 0, 1), 6).slice(1);
  const blockSeq = (d: number): [number, number][] => [[b0, d], ...steps.map((t, k): [number, number] => [t, k + 1 + d])];
  // L3 / L4 pair states
  const pairA: [number, number][] = [[w(2, 'pair'), 0]];
  const third = w(2, 'third');
  const five = w(2, 'five');
  const left = w(2, 'left');
  const ends = w(2, 'ends');
  const stepsIn = lin(w(3, 'five'), w(3, 'twenty', 0, -6), 5);
  const inSeq: [number, number][] = [[w(3, 'pair'), 3], ...stepsIn.map((t, k): [number, number] => [t, k + 1])];
  const stIn = (f: number): SpotSt => {
    let p = 3;
    inSeq.forEach(([t, s]) => { if (f >= t) p = s; });
    const o: SpotSt = {};
    if (f >= w(3, 'blocks')) { o[p - 1] = { bg: GREY_BG, g: '✗', gc: RED }; o[p + 2] = { bg: GREY_BG, g: '✗', gc: RED }; }
    if (f >= w(3, 'four')) for (let i = 0; i < 8; i++) if (!o[i] && i !== p && i !== p + 1) o[i] = { bg: GREEN_BG };
    return o;
  };
  const stEnd = (f: number): SpotSt => {
    const o: SpotSt = {};
    const mirror = f >= ends;
    const blk = mirror ? 5 : 2;
    if (f >= third) o[blk] = { bg: GREY_BG, g: '✗', gc: RED };
    if (f >= five) for (let i = 0; i < 8; i++) if (!o[i] && (mirror ? i <= 4 : i >= 3)) o[i] = { bg: GREEN_BG };
    return o;
  };
  const hopsA = lin(five, left, 5).map((t, k): [number, number] => [t, 3 + k]);
  return (
    <>
      <SpotStrip cy={BY} size={110} pitch={BP} numsAt={0} st={(f) => (f >= L4 && f < L5 ? stIn(f) : f >= L3 && f < L4 ? stEnd(f) : {})} />
      <Panel x={180} y={385} w={1560} h={455} start={0} color={RED} />
      <Label x={215} y={398} center={false} start={0} size={52} color={RED}>bad sets</Label>
      {/* L1 */}
      <Win from={0} to={L2}>
        {[0, 1, 2].map((d) => <Dot key={d} cy={BY} pitch={BP} color={RED} size={64} seq={blockSeq(d)} />)}
        {[b0, ...steps].map((t, k) => (
          <Win key={k} from={t} to={INF}>
            <div style={{ position: 'absolute', left: 960 + (k - 3.5) * BP - 40, top: 480 + k * 40, width: 3 * BP - 20, height: 20, borderRadius: 10, background: RED, opacity: 0.4 }} />
          </Win>
        ))}
        <Label x={1000} y={455} center={false} start={w(0, 'one through')} size={52}>block starts at 1, 2 … 6</Label>
        <Label x={1640} y={610} start={w(0, 'six', 0, 0, 1)} size={120} color={RED} weight={900}>×6</Label>
      </Win>
      {/* L2 */}
      <Win from={L2} to={L3}>
        <Dot cy={BY} pitch={BP} color={RED} size={64} seq={[[w(1, 'exactly'), 2]]} />
        <Dot cy={BY} pitch={BP} color={RED} size={64} seq={[[w(1, 'exactly'), 3]]} />
        <Dot cy={BY} pitch={BP} color={VIO} size={64} seq={[[w(1, 'third'), 6]]} />
        <Label x={215} y={500} center={false} start={w(1, 'two')} size={72} color={RED} weight={900}>Kind 2</Label>
        <Label x={215} y={610} center={false} start={w(1, 'exactly')} size={56}>exactly 2 O's touch</Label>
        <Label x={215} y={700} center={false} start={w(1, 'third')} size={56} color={VIO}>the third O stands apart</Label>
      </Win>
      {/* L3 */}
      <Win from={L3} to={L4}>
        <Dot cy={BY} pitch={BP} color={RED} size={64} end={ends} seq={[[pairA[0][0], 0]]} />
        <Dot cy={BY} pitch={BP} color={RED} size={64} end={ends} seq={[[pairA[0][0], 1]]} />
        <Dot cy={BY} pitch={BP} color={VIO} size={64} end={ends} seq={[[third, 3], ...hopsA.slice(1)]} />
        <Dot cy={BY} pitch={BP} color={RED} size={64} seq={[[ends, 6]]} />
        <Dot cy={BY} pitch={BP} color={RED} size={64} seq={[[ends, 7]]} />
        <Dot cy={BY} pitch={BP} color={VIO} size={64} seq={[[ends, 4]]} />
        <Label x={215} y={500} center={false} start={w(2, 'pair')} size={56}>pair at an end</Label>
        <Label x={215} y={590} center={false} start={five} size={56} color={DARKG}>5 spots left for the third</Label>
        <EqSplit x={960} y={690} center size={84} parts={[[T`2 \times 5 =`, ends], [T`10`, w(2, 'ten')]]} lastColor={RED} />
      </Win>
      {/* L4 */}
      <Win from={L4} to={L5}>
        <Dot cy={BY} pitch={BP} color={RED} size={64} seq={inSeq} />
        <Dot cy={BY} pitch={BP} color={RED} size={64} seq={inSeq.map(([t, s]): [number, number] => [t, s + 1])} />
        <Label x={215} y={500} center={false} start={w(3, 'blocks')} size={56}>blocks a spot on each side</Label>
        <Label x={215} y={590} center={false} start={w(3, 'four')} size={56} color={DARKG}>4 spots left</Label>
        <EqSplit x={960} y={690} center size={84} parts={[[T`5 \times 4 =`, w(3, 'five')], [T`20`, w(3, 'twenty')]]} lastColor={RED} />
      </Win>
      {/* L5 */}
      <Win from={L5} to={INF}>
        <EqSplit x={960} y={480} center size={84} parts={[[T`10 + 20 =`, w(4, 'exactly')], [T`30`, w(4, 'thirty')]]} lastColor={RED} />
        <EqSplit x={960} y={610} center size={84} parts={[[T`6 + 30 =`, w(4, 'six')], [T`36`, w(4, 'thirty-six')]]} lastColor={RED} />
        <Label x={1330} y={625} center={false} start={w(4, 'bad')} size={56} color={RED}>bad sets</Label>
      </Win>
    </>
  );
};

const GSY = 330;
const Good: SceneComponent = ({ scene }) => {
  const [L2, L3, L4] = [1, 2, 3].map((i) => at(scene, i));
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const free = [1, 2, 4, 5, 6];
  const lt = ['n', 't', 'e', 'b', 'k'].map((l) => w(1, l));
  const xi = (i: number) => 960 + (i - 3.5) * 140;
  return (
    <>
      <Win from={0} to={L2}>
        <Panel x={300} y={170} w={1320} h={220} start={0} color={OK} />
        <Label x={340} y={180} center={false} start={w(0, 'good')} size={50} color={OK}>good sets</Label>
        <EqSplit x={960} y={245} center size={92} parts={[[T`56`, w(0, 'fifty-six')], [T`- 36`, w(0, 'minus')], [T`= 20`, w(0, 'twenty')]]} lastColor={OK} />
        <Chip x={960} y={470} center start={w(0, 'same')} color={OK} soft size={56}>◀ same 20 as Solution 1</Chip>
      </Win>
      <Win from={L2} to={L4}>
        <SpotStrip cy={GSY} numsAt={L2} />
        {[0, 3, 7].map((s, k) => (
          <Tl key={s} ch="O" kind="o" kf={[[L2 + k * 6, xi(s), GSY, 0.85]]} />
        ))}
        {free.map((s, k) => (
          <Tl key={s} ch={'NTEBK'[k]} arc={0} kf={[[lt[k], xi(s), GSY - 90, 0.85], [lt[k] + 14, xi(s), GSY, 0.85]]} />
        ))}
        <Chip x={620} y={520} center start={w(1, 'five')} color={GRN} soft size={52}>5 other spots</Chip>
        <Chip x={1330} y={520} center start={w(1, 'hundred twenty')} color={VIO} soft size={56}>× 120 ways</Chip>
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={960} y={640} center size={92} parts={[[T`20`, w(2, 'twenty')], [T`\times 120`, w(2, 'times')], [T`= 2{,}400`, w(2, 'thousand')]]} lastColor={OK} />
      </Win>
      <Win from={L4} to={INF}>
        <Label x={960} y={230} start={w(3, 'when')} size={76} weight={900}>When to pick it</Label>
        <Chip x={960} y={380} center start={w(3, 'bad cases')} color={GRN} soft size={62}>bad cases are easy to sort</Chip>
        <Chip x={960} y={520} center start={w(3, 'check')} color={VIO} soft size={62}>check your answer</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const CARD = { x: 150, y: 150, w: 1620, h: 690 };
const TrapHead: React.FC<{ letter: string; value: string; start: number; end?: number; strike?: number }> = ({ letter, value, start, end = INF, strike }) => (
  <Label x={CARD.x + 60} y={CARD.y + 30} center={false} start={start} end={end} size={104} weight={900} color={RED} strike={strike}>({letter}) {value}</Label>
);
const Traps: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const cx = CARD.x + 60;
  const dstart = w(1, 'chooses');
  const six = w(1, 'six', 0, 0, 0);
  const cp = w(2, 'two', 0, 0, 0);
  return (
    <>
      {/* E */}
      <Win from={0} to={L2}>
        <Panel x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={0} />
        <TrapHead letter="E" value="6,720" start={w(0, 'six')} strike={w(0, 'forgotten')} />
        <Label x={cx} y={CARD.y + 200} center={false} start={w(0, 'every')} size={60}>every arrangement, O rule forgotten</Label>
        {WORD.split('').map((ch, i) => (
          <Tl key={i} ch={ch} kind={kd(ch)} kinds={i === 5 || i === 6 ? [[w(0, 'o rule'), 'r']] : undefined} kf={[[w(0, 'every', 0, 6), rx(i, 0.9), 600, 0.9]]} />
        ))}
      </Win>
      {/* A */}
      <Win from={L2} to={L3}>
        <Panel x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L2} />
        <TrapHead letter="A" value="1,200" start={w(1, 'thousand')} strike={w(1, 'ten')} />
        <EqSplit x={cx} y={CARD.y + 190} size={64} parts={[[W('chooses from only'), dstart], [T`5`, w(1, 'five')], [W('gaps, not'), w(1, 'gaps')], [T`6`, six + 0]]} />
        {Array.from({ length: 6 }, (_, g) => (
          <Arrow key={g} x={585 + g * 150} top={CARD.y + 290} start={w(1, 'gaps')} color={g === 5 || g === 0 ? DARKG : GRN} ring={g === 0 || g === 5}
            alpha={g === 5 ? (f) => 1 - 0.72 * (1 - ease(f, six, 10)) : undefined} />
        ))}
        <Label x={cx} y={CARD.y + 450} center={false} start={w(1, 'ten')} size={56} color={RED} strike={w(1, 'not', 0, 0, 1)}>10 ways</Label>
        <Eq x={cx + 330} y={CARD.y + 430} start={w(1, 'ten')} tex={T`120 \times 10 = 1{,}200`} size={60} />
        <Label x={cx} y={CARD.y + 560} center={false} start={w(1, 'twenty')} size={60} color={OK} weight={900}>really 20 ways</Label>
      </Win>
      {/* C */}
      <Win from={L3} to={L5}>
        <Panel x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L3} />
        <TrapHead letter="C" value="3,600" start={w(2, 'thousand')} strike={w(3, 'times')} />
        <Label x={cx} y={CARD.y + 200} center={false} start={w(2, 'exactly')} size={60}>exactly two O's together</Label>
        <SpotStrip cy={CARD.y + 400} size={100} pitch={112} start={w(2, 'exactly')} />
        <Dot cy={CARD.y + 400} pitch={112} size={60} color={RED} seq={[[w(2, 'two'), 2]]} />
        <Dot cy={CARD.y + 400} pitch={112} size={60} color={RED} seq={[[w(2, 'two'), 3]]} />
        <Dot cy={CARD.y + 400} pitch={112} size={60} color={VIO} seq={[[w(2, "o's"), 6]]} />
        <EqSplit x={960} y={CARD.y + 520} center size={76} parts={[[T`30`, w(3, 'thirty')], [T`\times 120`, w(3, 'times')], [T`= 3{,}600`, w(3, 'hundred twenty')]]} lastColor={RED} />
      </Win>
      {/* D */}
      <Win from={L5} to={INF}>
        <Panel x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L5} />
        <TrapHead letter="D" value="4,800" start={w(4, 'four')} strike={w(4, 'not', 0, 0, 0)} />
        <EqSplit x={cx} y={CARD.y + 190} size={64} parts={[[W('divided by'), w(4, 'divided')], [T`3`, w(4, 'three')], [W(', not by'), w(4, 'not')], [T`6`, w(4, 'six')]]} />
        <EqSplit x={cx} y={CARD.y + 330} size={84} parts={[[T`120 \div 3 =`, w(5, 'hundred')], [T`40`, w(5, 'forty')]]} lastColor={RED} />
        <Label x={cx + 640} y={CARD.y + 345} center={false} start={w(5, 'gap')} size={56}>gap choices</Label>
        <EqSplit x={cx} y={CARD.y + 480} size={84} parts={[[T`${rc('40')} =`, w(5, 'double')], [T`2 \times`, w(5, 'double', 0, 6)], [T`${gc('20')}`, w(5, 'real')]]} />
        <Label x={cx + 720} y={CARD.y + 495} center={false} start={w(5, 'twenty', 0, 0, 1)} size={56} color={OK}>the real 20</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const CA = 'CANADA';
const vx = (j: number, s: number) => 960 + (j - 2.5) * PITCH * s;
const Variant: SceneComponent = ({ scene }) => {
  return (
    <>
      <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
      {CA.split('').map((ch, j) => (
        <Tl key={j} ch={ch} kind={ch === 'A' ? 'o' : 'n'} arc={50} kf={[[wf(scene, 0, 'mix up'), vx(j, 1), 360, 1]]} />
      ))}
      <Chip x={960} y={470} center start={wf(scene, 0, 'six')} color={VIO} soft size={56}>6 letters</Chip>
      <Label x={960} y={580} start={wf(scene, 1, 'how')} size={64} weight={900}>No two A's next to each other.</Label>
      <Label x={960} y={670} start={wf(scene, 1, 'how')} size={64} weight={900} color={GRN}>How many arrangements?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    {CA.split('').map((ch, j) => (
      <Tl key={j} ch={ch} kind={ch === 'A' ? 'o' : 'n'} kf={[[0, vx(j, 0.9) - 320, 330, 0.9]]} />
    ))}
    <Label x={640} y={470} start={0} size={56} weight={900}>No two A's next to each other.</Label>
    <Label x={640} y={550} start={0} size={56} weight={900} color={GRN}>How many arrangements?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const [L2, L3, L4] = [1, 2, 3].map((i) => at(scene, i));
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const up = w(0, 'line up');
  const endF = lineEnd(scene, 3);
  const XC = [750, 960, 1170];
  const GV = [645, 855, 1065, 1275]; // gap centres: end, inner, inner, end
  const isA = [1, 3, 5];
  const cndId = [0, 2, 4];
  const cycle = lin(w(2, 'three'), w(2, "a's"), 5);
  const f = useCurrentFrame();
  const litAlpha = (g: number) => (fr: number) => {
    let dark = -1;
    cycle.slice(0, 4).forEach((t, k) => { if (fr >= t) dark = k; });
    if (fr >= cycle[4]) dark = -1;
    return dark === g ? 0.2 : 1;
  };
  const gstart = [w(1, 'plus two', 1), w(1, 'two'), w(1, 'gaps'), w(1, 'ends')];
  void f;
  return (
    <>
      {cndId.map((id, k) => (
        <Tl key={id} ch={CA[id]} arc={0} end={INF} hot={[w(0, 'c'), w(0, 'n'), w(0, 'd')].slice(k, k + 1)}
          kf={[[0, vx(id, 0.8), 400, 0.8], [up, vx(id, 0.8), 400, 0.8], [up + 26, XC[k], 400, 0.8]]} />
      ))}
      {isA.map((id, k) => (
        <Tl key={id} ch="A" kind="o" arc={70} kf={[[0, vx(id, 0.8), 400, 0.8], [up, vx(id, 0.8), 400, 0.8], [up + 28, TRAY_X[k], TRAY_Y, 0.6]]} />
      ))}
      <Tray start={up + 20} label="A's wait" />
      <EqSplit x={960} y={560} center size={80} end={L2}
        parts={[[T`3`, w(0, 'three')], [T`\times 2`, w(0, 'two')], [T`\times 1`, w(0, 'one')], [T`= 6`, w(0, 'six')]]} lastColor={OK} />
      {/* L2 + L3: gaps */}
      {GV.map((gx, g) => (
        <Arrow key={g} x={gx} start={gstart[g]} ring={g === 0 || g === 3} color={g === 0 || g === 3 ? DARKG : GRN}
          alpha={litAlpha(g)} />
      ))}
      <Chip x={960} y={480} center start={w(1, 'three')} end={L3} color={VIO} soft size={52}>3 letters</Chip>
      <EqSplit x={960} y={575} center size={76} end={L3}
        parts={[[T`2`, w(1, 'two', 0, 0, 0)], [T`+ 2`, w(1, 'plus two', 1)], [T`= 4\text{ gaps}`, w(1, 'four')]]} />
      <Label x={960} y={480} start={w(2, 'four', 0, 0, 1)} end={L4} size={60} color={OK} weight={900}>4 ways</Label>
      <EqSplit x={960} y={610} center size={84} parts={[[T`6 \times 4 =`, w(2, 'six')], [T`24`, L4]]} lastColor={OK} />
      <Confetti x={1500} y={560} start={L4} seed={24} />
      <BigBadge x={1560} y={560} value="24" start={L4} />
      {['A', 'C', 'A', 'N', 'D', 'A'].map((ch, j) => (
        <Tl key={j} ch={ch} kind={ch === 'A' ? 'o' : 'n'} kf={[[L4 + 6, vx(j, 0.6), 790, 0.6]]} />
      ))}
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const XR = [660, 810, 960, 1110, 1260];
  const GR = [585, 735, 885, 1035, 1185, 1335];
  const pulse = w(1, 'two');
  return (
    <>
      <Label x={960} y={170} start={w(0, 'big')} end={INF} size={76} weight={900}>Keep letters apart</Label>
      <Label x={300} y={290} center={false} start={w(0, 'line up')} size={58}>1. Line up the free letters.</Label>
      <Label x={300} y={380} center={false} start={w(0, 'drop')} size={58} color={GRN}>2. Drop the picky ones into the gaps (one per gap).</Label>
      {XR.map((x, k) => (
        <Tl key={k} ch={'NTEBK'[k]} kf={[[w(0, 'line up', 0, 20), x, 760, 0.8]]} />
      ))}
      {GR.map((gx, g) => (
        <Arrow key={g} x={gx} top={595} start={w(0, 'gaps')} sc={0.9} ring={g === 0 || g === 5} color={g === 0 || g === 5 ? DARKG : GRN} pulse={g === 0 || g === 5 ? pulse : INF} />
      ))}
      <Label x={960} y={495} start={w(1, 'never')} size={60} color={RED} weight={900}>Don't forget the ends!</Label>
      <Chip x={1500} y={640} start={pulse} color={AMB} size={52}>2 ends</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Until the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-letters': Letters,
  'sol1-gaps': Gaps,
  'sol1-total': Total,
  'sol2-spots': Spots,
  'sol2-bad': Bad,
  'sol2-good': Good,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the eight tiles, the touching O O pair outlined in red.
export const Thumb: React.FC = () => {
  const tile = (ch: string, k: number, red = false) => (
    <TileBox key={k} ch={ch} kind={ch === 'O' ? 'o' : 'n'} size={146} hot={false} glow={red ? 0 : 0} />
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">No <span style={{ color: VIO }}>OO</span></span>, 'Allowed!']}>
      <div style={{ position: 'relative', width: 640, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 14 }}>{'NOTE'.split('').map((c, k) => tile(c, k))}</div>
        <div style={{ position: 'relative', display: 'flex', gap: 14 }}>
          {'BOOK'.split('').map((c, k) => tile(c, k + 4))}
          <div style={{ position: 'absolute', left: 146 + 14 - 12, top: -14, width: 2 * 146 + 14 + 24, height: 146 + 28, boxSizing: 'border-box', border: `9px solid ${RED}`, borderRadius: 30 }} />
          <div style={{ position: 'absolute', left: 146 + 14 + 146 + 7 - 44, top: 112, width: 88, height: 88, borderRadius: 44, background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, boxShadow: '0 4px 14px rgba(0,0,0,0.25)' }}>✗</div>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };

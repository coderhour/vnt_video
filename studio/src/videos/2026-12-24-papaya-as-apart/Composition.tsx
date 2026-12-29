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

export const SLUG = '2026-12-24-papaya-as-apart';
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
const OP = /^(\+|\\times|=)/; // a part that starts with an operator gets KaTeX's own space around it
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', marginLeft: i === 0 || (typeof t === 'string' && OP.test(t)) ? 0 : 18, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.8), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t.replace(OP, '{}$1')} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
type Kind = 'n' | 'o' | 'r' | 'a' | 'g';
const KCOL: Record<Kind, string> = { n: C.ink, o: VIO, r: RED, a: AMB, g: GRN };
const KBG: Record<Kind, string> = { n: '#fff', o: VT, r: RT, a: 'rgba(245, 159, 10, 0.18)', g: 'rgba(12, 194, 129, 0.18)' };
const TileBox: React.FC<{ ch: string; kind: Kind; size: number; glow?: number; hot?: boolean }> = ({ ch, kind, size, glow = 0, hot = false }) => (
  <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.7), fontWeight: 900,
    background: KBG[kind], color: KCOL[kind], border: `${size > 80 ? 5 : 4}px solid ${hot ? AMB : kind === 'n' ? '#333' : KCOL[kind]}`, boxShadow: glow > 0 ? `0 0 ${glow}px ${RED}` : hot ? `0 0 22px ${AMB}` : '0 3px 10px rgba(30,40,80,0.12)' }}>
    {ch}
  </div>
);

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
const rx = (j: number, s: number, cx = 960) => cx + (j - 2.5) * PITCH * s;
const WORD = 'PAPAYA';
const kd = (ch: string): Kind => (ch === 'A' ? 'o' : 'n');

// ---------- the waiting tray (top right) ----------
const TRAY_X = [1650, 1730, 1810];
const TRAY_Y = 205;
const Tray: React.FC<{ start: number; end?: number; label?: string; q?: number; qEnd?: number }> = ({ start, end = INF, label = "A's wait", q = INF, qEnd = INF }) => {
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

// ---------- the six-spot strip ----------
const NS = 6;
type SpotSt = Record<number, { bg?: string; g?: string; gc?: string; dash?: boolean }>;
const SpotStrip: React.FC<{ cy: number; size?: number; pitch?: number; start?: number; end?: number; numsAt?: number; st?: (f: number) => SpotSt }> = ({
  cy, size = 130, pitch = 140, start = 0, end = INF, numsAt = INF, st,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = st ? st(f) : {};
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: NS }, (_, i) => {
        const x = 960 + (i - (NS - 1) / 2) * pitch;
        const c = s[i] || {};
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x - size / 2, top: cy - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: 18, background: c.bg || '#fff', border: c.dash ? `5px dashed ${AMB}` : '4px solid #b9bfd0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: c.gc || '#8a91a0' }}>{c.g || ''}</div>
            {f >= numsAt && <div style={{ position: 'absolute', left: x - 40, top: cy + size / 2 + 6, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, numsAt, 10) }}>{i + 1}</div>}
          </div>
        );
      })}
    </div>
  );
};
const GREEN_BG = 'rgba(12,194,129,0.28)';
const GREY_BG = '#dfe2ea';

// ---------- question card + choice chips ----------
const CH = ['6', '12', '18', '24', '60'];
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <span style={{ whiteSpace: 'nowrap' }}><Mark on={on}>{children}</Mark></span>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many arrangements of the letters in {mk(m1, 'the word PAPAYA')} have {mk(m2, "no two A's next to each other")}?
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
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : '#d7dbe6'}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.05 * p) * Math.min(1.04, gp)})` }}>
            ({'ABCDE'[i]}) {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const aA = wf(scene, 0, "a's");
  return (
    <>
      {WORD.split('').map((ch, i) => (
        <Tl key={i} ch={ch} kind={kd(ch)} hot={ch === 'A' ? [aA + ((i - 1) / 2) * 12] : []} kf={[[0, rx(i, 1), 370, 1]]} />
      ))}
      <Chip x={960} y={500} center start={wf(scene, 0, "won't")} color={RED} soft size={64}>No two A's touching</Chip>
      <Chip x={960} y={655} center start={wf(scene, 0, 'how')} color={VIO} size={80}>How many ways?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const wP = wf(scene, 1, 'the word papaya');
  const pulses = ['six', 'twelve', 'eighteen', 'twenty-four', 'sixty'].map((w) => wf(scene, 3, w));
  return (
    <>
      {WORD.split('').map((ch, i) => (
        <Tl key={i} ch={ch} kind={kd(ch)} hot={[wP + 18]} kf={[[0, rx(i, 1), 370, 1], [26, rx(i, 0.6), 150, 0.6]]} />
      ))}
      <Chip x={1330} y={112} start={wf(scene, 1, 'six')} color={VIO} soft size={50}>6 letters</Chip>
      <QCard y={260} w={1800} sz={54} m1={wP} m2={wf(scene, 2, "no two a's")} />
      <ChoiceRow x={60} y={540} w={1800} size={56} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const split = wf(scene, 0, 'have');
  const touch = wf(scene, 1, 'touch');
  const f = useCurrentFrame();
  const AYY = 620;
  const grp: Record<number, number> = { 1: 280, 3: 400, 5: 520, 0: 840, 2: 960, 4: 1280 };
  const pos = (i: number): KF[] => {
    const o = [rx(i, 0.9), AYY, 0.9];
    const g = [grp[i], AYY, 0.9];
    return [[0, ...o], [split, ...o], [split + 26, ...g], [L2, ...g], [L2 + 24, ...o]];
  };
  const hots = [wf(scene, 0, "a's"), wf(scene, 0, "p's"), wf(scene, 0, 'y')];
  return (
    <>
      <QCard y={230} w={1800} sz={48} />
      <ChoiceRow x={60} y={435} w={1800} size={48} />
      {WORD.split('').map((ch, i) => (
        <Tl key={i} ch={ch} kind={kd(ch)} arc={60} kf={pos(i)} hot={[ch === 'A' ? hots[0] : ch === 'P' ? hots[1] : hots[2]]} />
      ))}
      <Label x={400} y={690} start={wf(scene, 0, 'three')} end={L2} size={52} color={VIO}>3 A's, all alike</Label>
      <Label x={900} y={690} start={wf(scene, 0, 'two')} end={L2} size={52}>2 P's, all alike</Label>
      <Label x={1280} y={690} start={wf(scene, 0, 'one')} end={L2} size={52}>1 Y</Label>
      {f >= wf(scene, 1, 'works') && <div style={{ position: 'absolute', left: 1370, top: 555, fontSize: 100, fontWeight: 900, color: OK, transform: `scale(${pop(f, wf(scene, 1, 'works'))})` }}>✓</div>}
      {'AAPPYA'.split('').map((ch, i) => (
        <Tl key={'b' + i} ch={ch} kind={kd(ch)} kinds={i < 2 ? [[touch, 'r']] : undefined} kf={[[wf(scene, 1, 'never'), rx(i, 0.9), 742, 0.9]]} />
      ))}
      {f >= touch && <div style={{ position: 'absolute', left: 1370, top: 677, fontSize: 100, fontWeight: 900, color: RED, transform: `scale(${pop(f, touch)})` }}>✗</div>}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={430} w={1240} size={48} />
    {WORD.split('').map((ch, i) => (
      <Tl key={i} ch={ch} kind={kd(ch)} kf={[[0, rx(i, 0.7, 660), 730, 0.7]]} />
    ))}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: letters first ----------
const Letters: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const up = wf(scene, 0, 'line up');
  const look = wf(scene, 1, 'look');
  const X3 = [826, 960, 1094];
  const main = [0, 2, 4];
  const hotL = [wf(scene, 1, 'p'), wf(scene, 1, 'p', 0, 0, 1), wf(scene, 1, 'y')];
  const rows = ['YPP', 'PYP', 'PPY'];
  const rt = [wf(scene, 2, 'first'), wf(scene, 2, 'second'), wf(scene, 2, 'third')];
  const RY = [380, 500, 620];
  return (
    <>
      {main.map((id, k) => {
        const kf: KF[] = [[0, rx(id, 1), 420, 1], [up, rx(id, 1), 420, 1], [up + 26, X3[k], 420, 1]];
        if (k < 2) kf.push([look, X3[k], 420, 1], [look + 22, X3[1 - k], 420, 1]);
        return <Tl key={id} ch={WORD[id]} arc={k < 2 ? 50 : 0} hot={[hotL[k]]} end={L3} kf={kf} />;
      })}
      {[1, 3, 5].map((id, k) => (
        <Tl key={id} ch="A" kind="o" arc={70} kf={[[0, rx(id, 1), 420, 1], [up, rx(id, 1), 420, 1], [up + 28, TRAY_X[k], TRAY_Y, 0.6]]} />
      ))}
      <Tray start={up + 20} />
      <Chip x={1230} y={395} start={wf(scene, 1, 'same')} end={L3} color={OK} size={52}>same row</Chip>
      {rows.map((r, k) => (
        <div key={k}>
          {r.split('').map((ch, c) => <Tl key={c} ch={ch} kf={[[rt[k], 960 + (c - 1) * 110, RY[k], 0.8]]} />)}
          <Label x={600} y={RY[k] - 32} start={rt[k]} size={52}>{`Y ${['first', 'second', 'third'][k]}`}</Label>
        </div>
      ))}
      <Chip x={1450} y={470} start={wf(scene, 2, 'three')} color={GRN} size={72}>3 rows</Chip>
    </>
  );
};

const GV = [645, 855, 1065, 1275];
const Gaps: SceneComponent = ({ scene }) => {
  const [L2, L5] = [1, 4].map((i) => at(scene, i));
  const XC = [750, 960, 1170];
  const lt = [wf(scene, 0, 'p'), wf(scene, 0, 'p', 0, 0, 1), wf(scene, 0, 'y')];
  const gStart = [wf(scene, 1, 'plus'), wf(scene, 1, 'gaps'), wf(scene, 1, 'between'), wf(scene, 1, 'ends')];
  const drops = [wf(scene, 2, 'each'), wf(scene, 2, 'in'), wf(scene, 2, 'own')];
  const pull = wf(scene, 3, 'pull');
  const clash = wf(scene, 2, 'two') + 16; // the second A lands in the first one's gap
  const lett = wf(scene, 2, 'a letter');
  const stands = wf(scene, 2, 'stands');
  const hotT = [[lett], [stands], [stands]];
  const AG = [1, 2, 3]; // the A's go into gaps 1, 2, 3: P A P A Y A
  const f = useCurrentFrame();
  const sIn = drops[2] + 34;
  const sOut = Math.max(sIn + 20, pull - 18);
  const EV = (i: number) => 960 + (i - 2.5) * 125;
  const evL = [0, 2, 4];
  const evA = [1, 3, 5];
  const slid = (fr: number) => ease(fr, sIn, 14) - ease(fr, sOut, 14);
  const emptyAt = wf(scene, 4, 'empty');
  const steps = lin(emptyAt, wf(scene, 4, 'four', 0, 0, 1), 4);
  const dark = (fr: number) => (fr < emptyAt ? -1 : steps.reduce((d, t, k) => (fr >= t ? k : d), 0));
  const cnt = steps.filter((t) => f >= t).length;
  return (
    <>
      {XC.map((x, k) => (
        <Tl key={k} ch={'PPY'[k]} hot={hotT[k]} kf={[[lt[k], x, 400, 0.8], [sIn, x, 400, 0.8], [sIn + 16, EV(evL[k]), 400, 0.8], [sOut, EV(evL[k]), 400, 0.8], [sOut + 16, x, 400, 0.8]]} />
      ))}
      {AG.map((g, k) => (
        <Tl key={k} ch="A" kind="o" arc={80}
          kf={[[0, TRAY_X[k], TRAY_Y, 0.6], [drops[k], TRAY_X[k], TRAY_Y, 0.6], [drops[k] + 18, GV[g], 400, 0.8], [sIn, GV[g], 400, 0.8], [sIn + 16, EV(evA[k]), 400, 0.8], [sOut, EV(evA[k]), 400, 0.8], [sOut + 16, GV[g], 400, 0.8], [pull, GV[g], 400, 0.8], [pull + 22, TRAY_X[k], TRAY_Y, 0.6]]} />
      ))}
      <Tray start={0} q={wf(scene, 0, 'where')} qEnd={L2} />
      {GV.map((gx, g) => (
        <Arrow key={g} x={gx} start={gStart[g]} ring={g === 0 || g === 3} color={g === 0 || g === 3 ? DARKG : GRN}
          alpha={(fr: number) => (dark(fr) === g ? 0.2 : 1) * (1 - slid(fr))} />
      ))}
      <Chip x={960} y={480} center start={wf(scene, 1, 'three')} end={wf(scene, 2, 'in')} color={VIO} soft size={52}>3 letters</Chip>
      <EqSplit x={960} y={575} center size={76} end={wf(scene, 2, 'in')}
        parts={[[T`2`, wf(scene, 1, 'two')], [T`+ 2`, wf(scene, 1, 'two', 0, 0, 1)], [T`= 4\text{ gaps}`, wf(scene, 1, 'four')]]} />
      {/* two A's in one gap touch */}
      <Tl ch="A" kind="o" end={wf(scene, 2, 'them')} kinds={[[clash, 'r']]} kf={[[wf(scene, 2, 'no'), 900, 640, 0.8]]} />
      <Tl ch="A" kind="o" end={wf(scene, 2, 'them')} arc={50} kinds={[[clash, 'r']]} kf={[[clash - 16, 1250, 640, 0.8], [clash, 998, 640, 0.8]]} />
      {f >= clash && f < wf(scene, 2, 'them') && (
        <>
          <div style={{ position: 'absolute', left: 949 - 50, top: 482, width: 100, textAlign: 'center', fontSize: 100, fontWeight: 900, color: RED, transform: `scale(${pop(f, clash)})` }}>✗</div>
          <Label x={1060} y={615} center={false} start={clash} end={wf(scene, 2, 'them')} size={52} color={RED}>same gap: they touch</Label>
        </>
      )}
      <Chip x={960} y={575} center start={wf(scene, 3, 'every good')} end={L5} color={GRN} soft size={56}>every good row works this way</Chip>
      <Chip x={960} y={575} center start={wf(scene, 4, 'three')} color={VIO} soft size={56}>choose 3 of the 4 gaps</Chip>
      {cnt > 0 && (
        <Label x={960} y={690} start={steps[0]} size={84} color={OK} weight={900}>{`${cnt} ${cnt === 1 ? 'way' : 'ways'}`}</Label>
      )}
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 1);
  const n1 = wf(scene, 0, 'three');
  const n2 = wf(scene, 0, 'four');
  const a = wf(scene, 1, 'twelve');
  const card = (cx: number, big: string, label: string, label0: number, num0: number, color: string) => (
    <div style={{ position: 'absolute', left: cx - 280, top: 190, width: 560, height: 270, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, label0, 8) }}>
      <div style={{ fontSize: 120, fontWeight: 900, color, height: 140, lineHeight: '150px', opacity: ease(f, num0, 8), transform: `scale(${num0 <= f ? Math.min(1.1, pop(f, num0)) : 1})` }}>{big}</div>
      <div style={{ fontSize: 60, fontWeight: 800, marginTop: 10 }}>{label}</div>
    </div>
  );
  return (
    <>
      {card(540, '3', 'letter rows', wf(scene, 0, 'row'), n1, GRN)}
      {card(1380, '4', 'gap choices', wf(scene, 0, 'gap'), n2, VIO)}
      <Label x={960} y={260} start={n2 - 4} size={120} weight={900}>×</Label>
      <EqSplit x={960} y={510} center size={96} parts={[[T`3 \times 4 =`, a - 4], [T`12`, a]]} lastColor={OK} />
      <ChoiceRow x={60} y={690} w={1800} size={56} start={wf(scene, 1, "that's")} greenAt={wf(scene, 1, 'choice b', 1)} />
      <Confetti x={1560} y={560} start={end} seed={14} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: list the A spots ----------
const SETS = ['A?A?AS', 'SA?A?A', 'AS?A?A', 'A?AS?A']; // A = an A, ? = a letter that must stand between, S = the spare spot
const SPY = 230;
const MiniStrip: React.FC<{ cx: number; cy: number; set: string; start: number; end?: number; green?: number }> = ({ cx, cy, set, start, end = INF, green = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {set.split('').map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: cx + (i - 2.5) * 80 - 35, top: cy - 35, width: 70, height: 70, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: VIO,
          background: c === 'A' ? VT : f >= green ? GREEN_BG : '#fff', border: c === 'S' ? `4px dashed ${AMB}` : `4px solid ${c === 'A' ? VIO : '#b9bfd0'}` }}>{c === 'A' ? 'A' : ''}</div>
      ))}
    </div>
  );
};
const Spots: SceneComponent = ({ scene }) => {
  const [A2, A5] = [2, 5].map((i) => at(scene, i));
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const A6 = w(6, 'when', 0, 0, 1); // the finished picture stays up through "When would you pick this one?"
  const t3 = w(1, 'three'), tL = w(1, 'letter'), tS = w(1, 'spare');
  const tF = w(2, 'first'), tS3 = w(3, 'one', 0, 0, 1), tS4 = w(3, 'one', 0, 0, 2);
  const tY = lin(w(5, 'takes'), w(5, 'four'), 3);
  const st = (f: number): SpotSt => {
    if (f < t3) return {};
    const o: SpotSt = {};
    if (f >= A6) return o;
    if (f >= A5 + 1) {
      [...SETS[0]].forEach((c, i) => { o[i] = c === 'A' ? { bg: VT, g: 'A', gc: VIO } : { bg: GREEN_BG }; });
      const k = tY.filter((t) => f >= t).length;
      if (k > 0) [1, 3, 5].forEach((i, j) => { o[i] = j === k - 1 ? { bg: GRN, g: 'Y', gc: '#fff' } : { bg: GREEN_BG, g: 'P', gc: C.ink }; });
      return o;
    }
    const k = f >= tS4 ? 3 : f >= tS3 ? 2 : f >= tF ? 1 : 0;
    [...SETS[k]].forEach((c, i) => {
      if (c === 'A') o[i] = { bg: VT, g: 'A', gc: VIO };
      else if (c === '?' && (k > 0 || f >= tL)) o[i] = { bg: GREY_BG, g: '?', gc: C.muted };
      else if (c === 'S' && (k > 0 || f >= tS)) o[i] = { dash: true };
    });
    return o;
  };
  const rowY = [470, 560, 650, 740];
  const starts = [w(2, 'five'), w(2, 'six'), w(3, 'six', 0, 0, 0), w(3, 'six', 0, 0, 1)];
  const names = ['1, 3, 5', '2, 4, 6', '1, 4, 6', '1, 3, 6'];
  return (
    <>
      <SpotStrip cy={SPY} numsAt={w(0, 'one')} start={0} end={A6} st={st} />
      <Chip x={1420} y={175} start={w(0, 'six')} end={w(1, 'five')} color={GRN} soft size={52}>6 spots</Chip>
      <Chip x={1420} y={175} start={w(1, 'five')} end={A2} color={GRN} soft size={52}>5 spots</Chip>
      <Chip x={1420} y={290} start={tS} end={A2} color={AMB} soft size={52}>1 spare</Chip>
      {SETS.map((s, k) => (
        <div key={k}>
          <MiniStrip cx={420} cy={rowY[k]} set={s} start={starts[k]} end={A6} green={A5} />
          <Label x={710} y={rowY[k] - 30} center={false} start={starts[k]} end={A6} size={52}>{`A's at ${names[k]}`}</Label>
        </div>
      ))}
      <Chip x={1640} y={450} center start={w(4, 'four')} end={A6} color={VIO} size={72}>4 sets</Chip>
      <Chip x={1640} y={330} center start={w(5, 'three')} end={A6} color={GRN} soft size={56}>3 open spots</Chip>
      <EqSplit x={1640} y={580} center size={80} end={A6} parts={[[T`4`, w(5, 'four')], [T`\times 3`, w(5, 'three', 0, 0, 1)], [T`= 12`, w(5, 'twelve')]]} lastColor={OK} />
      <Label x={1640} y={720} start={w(5, 'again')} end={A6} size={56} color={OK} weight={900}>✓ same 12</Label>
      <Label x={960} y={230} start={A6} size={76} weight={900}>When to pick it</Label>
      <Chip x={960} y={380} center start={w(6, 'short')} color={GRN} soft size={62}>short row? list every case</Chip>
    </>
  );
};

// ---------- traps ----------
const CARD = { x: 150, y: 150, w: 1620, h: 660 };
const TrapHead: React.FC<{ letter: string; value: string; start: number; end?: number; strike?: number }> = ({ letter, value, start, end = INF, strike }) => (
  <Label x={CARD.x + 60} y={CARD.y + 30} center={false} start={start} end={end} size={104} weight={900} color={RED} strike={strike}>({letter}) {value}</Label>
);
const Traps: SceneComponent = ({ scene }) => {
  const [L2, L4] = [1, 3].map((i) => at(scene, i));
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const cx = CARD.x + 60;
  const L3 = w(2, 'c'); // the D card stays until "C" is said
  const diff = w(1, 'different');
  const tw = w(1, 'twice');
  const cArrow = [660, 860, 1060, 1260];
  const rule = w(0, 'rule');
  return (
    <>
      {/* E */}
      <Win from={0} to={L2}>
        <Panel x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={0} />
        <TrapHead letter="E" value="60" start={w(0, 'sixty')} strike={w(0, 'forgotten')} />
        <Label x={cx} y={CARD.y + 200} center={false} start={w(0, 'every')} size={60}>every arrangement, A rule forgotten</Label>
        {'AAPPYA'.split('').map((ch, i) => (
          <Tl key={i} ch={ch} kind={kd(ch)} kinds={i < 2 ? [[rule, 'r']] : undefined} kf={[[w(0, 'every', 0, 6), rx(i, 0.9), 600, 0.9]]} />
        ))}
      </Win>
      {/* D */}
      <Win from={L2} to={L3}>
        <Panel x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L2} />
        <TrapHead letter="D" value="24" start={w(1, 'twenty-four')} strike={tw} />
        {/* one row, PAPAYA, listed twice: only the paint on its two P's is swapped */}
        {[0, 1].map((row) => WORD.split('').map((ch, i) => {
          const paint: Kind = (i === 0) === (row === 0) ? 'g' : 'a';
          return <Tl key={`${row}${i}`} ch={ch} kind={kd(ch)} kinds={ch === 'P' ? [[diff, paint]] : undefined} kf={[[row === 0 ? w(1, "p's") : w(1, 'that'), rx(i, 0.9, 630), 390 + row * 130, 0.9]]} />;
        }))}
        <Label x={1040} y={360} center={false} start={diff} size={56}>two different P's?</Label>
        <Label x={960} y={650} start={w(1, 'that')} size={64} color={RED} weight={900}>Same row, counted twice!</Label>
      </Win>
      {/* C */}
      <Win from={L3} to={L4}>
        <Panel x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L3} />
        <TrapHead letter="C" value="18" start={w(2, 'eighteen')} strike={w(2, 'but')} />
        <Label x={cx} y={CARD.y + 200} center={false} start={w(2, 'only')} size={60}>only 2 of the 4 gaps</Label>
        {cArrow.map((x, g) => (
          <Arrow key={g} x={x} top={CARD.y + 290} start={g < 2 ? w(2, 'two') : w(2, 'four')} color={GRN} alpha={g < 2 ? undefined : () => 0.25} />
        ))}
        <EqSplit x={960} y={CARD.y + 450} center size={72} parts={[[T`6\text{ ways}`, w(2, 'six')], [T`\times 3\text{ rows}`, w(2, 'three')], [T`= 18`, w(2, 'rows')]]} lastColor={RED} />
        <Label x={960} y={CARD.y + 560} start={w(2, 'but')} size={56} color={RED} weight={900}>3 A's need 3 gaps!</Label>
      </Win>
      {/* A */}
      <Win from={L4} to={INF}>
        <Panel x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L4} />
        <TrapHead letter="A" value="6" start={w(3, 'six')} strike={w(4, 'but')} />
        <MiniStrip cx={620} cy={400} set="A.A.A." start={w(3, 'five')} />
        <Label x={930} y={370} center={false} start={w(3, 'five')} size={52}>A's at 1, 3, 5</Label>
        <MiniStrip cx={620} cy={490} set=".A.A.A" start={w(3, 'six', 0, 0, 1)} />
        <Label x={930} y={460} center={false} start={w(3, 'six', 0, 0, 1)} size={52}>A's at 2, 4, 6</Label>
        <EqSplit x={1480} y={380} center size={76} parts={[[T`2`, w(4, 'two')], [T`\times 3`, w(4, 'three')], [T`= 6`, w(4, 'three', 0, 8)]]} lastColor={RED} />
        <MiniStrip cx={620} cy={620} set="A..A.A" start={w(4, 'also')} />
        <Label x={930} y={590} center={false} start={w(4, 'also')} size={52} color={DARKG}>A's at 1, 4, 6: also good!</Label>
        <Label x={930} y={680} center={false} start={w(4, 'letters')} size={52} color={AMB}>2 letters between</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const BA = 'BANDANA';
const vx = (j: number, s: number) => 960 + (j - 3) * PITCH * s;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    {BA.split('').map((ch, j) => (
      <Tl key={j} ch={ch} kind={ch === 'A' ? 'o' : 'n'} arc={50} kf={[[wf(scene, 0, 'mix up'), vx(j, 1), 360, 1]]} />
    ))}
    <Chip x={960} y={450} center start={wf(scene, 0, 'seven')} color={VIO} soft size={56}>7 letters</Chip>
    <Label x={960} y={580} start={wf(scene, 1, 'how')} size={64} weight={900}>No two A's next to each other.</Label>
    <Label x={960} y={670} start={wf(scene, 1, 'how')} size={64} weight={900} color={GRN}>How many arrangements?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    {BA.split('').map((ch, j) => (
      <Tl key={j} ch={ch} kind={ch === 'A' ? 'o' : 'n'} kf={[[0, vx(j, 0.9) - 320, 330, 0.9]]} />
    ))}
    <Label x={640} y={470} start={0} size={56} weight={900}>No two A's next to each other.</Label>
    <Label x={640} y={550} start={0} size={56} weight={900} color={GRN}>How many arrangements?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const S = (n: number) => at(scene, n);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const up = w(0, 'line up');
  const f = useCurrentFrame();
  const XC = [645, 855, 1065, 1275];
  const GG = [540, 750, 960, 1170, 1380];
  const ids = [0, 2, 3, 5]; // B N D N
  const same = w(1, 'same');
  const gstart = [w(2, 'plus'), w(2, 'three'), w(2, 'gaps'), w(2, 'between'), w(2, 'ends')];
  const dk = (g: number) => (fr: number) => (fr >= w(3, 'stay') && fr < S(5) && (g === 1 || g === 3) ? 0.2 : 1);
  const hotV = [w(0, 'b'), w(0, 'n'), w(0, 'd'), w(0, 'n', 0, 0, 1)];
  const bub = (n: number, g: number) => (
    <div style={{ position: 'absolute', left: GG[g] - 32, top: 167, width: 64, height: 64, borderRadius: 32, background: '#fff', border: `4px solid ${VIO}`, color: C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
  );
  return (
    <>
      {ids.map((id, k) => (
        <Tl key={id} ch={BA[id]} kind="n" kinds={k === 1 ? [[0, 'g'], [same, 'n']] : k === 3 ? [[0, 'a'], [same, 'n']] : undefined} hot={[hotV[k]]}
          kf={[[0, vx(id, 0.8), 400, 0.8], [up, vx(id, 0.8), 400, 0.8], [up + 26, XC[k], 400, 0.8]]} />
      ))}
      {[1, 4, 6].map((id, k) => (
        <Tl key={id} ch="A" kind="o" arc={70} kf={[[0, vx(id, 0.8), 400, 0.8], [up, vx(id, 0.8), 400, 0.8], [up + 28, TRAY_X[k], TRAY_Y, 0.6]]} />
      ))}
      <Tray start={up + 20} />
      <EqSplit x={960} y={520} center size={80} end={w(2, 'three')}
        parts={[[T`4`, w(0, 'four')], [T`\times 3`, w(0, 'three')], [T`\times 2`, w(0, 'two')], [T`\times 1`, w(0, 'one')], [T`= 24`, w(0, 'twenty-four')]]} />
      <EqSplit x={960} y={640} center size={84} end={w(2, 'three')} parts={[[T`24 \div 2 =`, w(1, 'half')], [T`12`, w(1, 'twelve')]]} lastColor={OK} />
      <Chip x={100} y={565} start={w(1, 'twelve')} color={GRN} soft size={56}>12 rows</Chip>
      <Chip x={100} y={685} start={w(4, 'ten')} color={VIO} soft size={56}>10 choices</Chip>
      {GG.map((gx, g) => (
        <Arrow key={g} x={gx} start={gstart[g]} ring={g === 0 || g === 4} color={g === 0 || g === 4 ? DARKG : GRN} alpha={dk(g)} />
      ))}
      <Chip x={960} y={480} center start={w(2, 'three')} end={w(3, 'stay')} color={VIO} soft size={52}>4 letters</Chip>
      <EqSplit x={960} y={575} center size={76} end={w(3, 'stay')}
        parts={[[T`3`, w(2, 'three')], [T`+ 2`, w(2, 'two')], [T`= 5\text{ gaps}`, w(2, 'five')]]} />
      <Chip x={960} y={480} center start={w(3, 'stay')} end={S(4)} color={VIO} soft size={52}>2 stay empty</Chip>
      <EqSplit x={960} y={610} center size={84} end={w(4, 'halve')} parts={[[T`5`, w(3, 'five')], [T`\times 4`, w(3, 'four')], [T`= 20`, w(3, 'twenty')]]} />
      {f >= w(4, 'order') && f < S(5) && (
        <>
          {bub(f >= w(4, 'matter') ? 2 : 1, 1)}
          {bub(f >= w(4, 'matter') ? 1 : 2, 3)}
        </>
      )}
      <Chip x={960} y={480} center start={w(4, 'matter')} end={S(5)} color={OK} size={52}>same pair</Chip>
      <EqSplit x={960} y={610} center size={84} end={S(5)} parts={[[T`20 \div 2 =`, w(4, 'halve')], [T`10`, w(4, 'ten')]]} lastColor={OK} />
      <EqSplit x={960} y={575} center size={96} end={S(6)} parts={[[T`12`, w(5, 'twelve')], [T`\times 10`, w(5, 'ten')], [T`= {?}`, w(5, 'gap')]]} />
      <EqSplit x={960} y={575} center size={96} parts={[[T`12 \times 10 =`, w(6, 'one')], [T`120`, w(6, 'twenty')]]} lastColor={OK} />
      <Confetti x={1500} y={560} start={w(6, 'twenty')} seed={24} />
      <BigBadge x={1560} y={560} value="120" start={w(6, 'twenty')} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const XR = [810, 960, 1110];
  const GR = [735, 885, 1035, 1185];
  const pulse = w(1, 'two');
  return (
    <>
      <Label x={960} y={170} start={w(0, 'big')} size={76} weight={900}>Keep letters apart</Label>
      <Label x={300} y={290} center={false} start={w(0, 'line up')} size={58}>1. Line up the other letters.</Label>
      <Label x={300} y={380} center={false} start={w(0, 'drop')} size={58} color={GRN}>2. Drop the A's into the gaps, one each.</Label>
      {XR.map((x, k) => (
        <Tl key={k} ch={'PPY'[k]} kf={[[w(0, 'line up', 0, 20), x, 760, 0.8]]} />
      ))}
      {GR.map((gx, g) => (
        <Arrow key={g} x={gx} top={595} start={w(0, 'gaps')} sc={0.9} ring={g === 0 || g === 3} color={g === 0 || g === 3 ? DARKG : GRN} pulse={g === 0 || g === 3 ? pulse : INF} />
      ))}
      <Label x={960} y={495} start={w(1, 'never')} size={60} color={RED} weight={900}>Don't forget the ends!</Label>
      <Chip x={1450} y={640} start={pulse} color={AMB} size={52}>2 ends</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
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
  sol2: Spots,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the six tiles, the touching A A pair outlined in red.
export const Thumb: React.FC = () => {
  const tile = (ch: string, k: number) => <TileBox key={k} ch={ch} kind={ch === 'A' ? 'o' : 'n'} size={170} />;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">No <span style={{ color: VIO }}>AA</span></span>, <span key="b" style={{ color: RED }}>Allowed?</span>]}>
      <div style={{ position: 'relative', width: 560, display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
        <div style={{ position: 'relative', display: 'flex', gap: 24 }}>
          {'AAP'.split('').map((c, k) => tile(c, k))}
          <div style={{ position: 'absolute', left: -12, top: -14, width: 2 * 170 + 24 + 24, height: 170 + 28, boxSizing: 'border-box', border: `9px solid ${RED}`, borderRadius: 30 }} />
          <div style={{ position: 'absolute', left: 170 + 12 - 44, top: 170 - 30, width: 88, height: 88, borderRadius: 44, background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, boxShadow: '0 4px 14px rgba(0,0,0,0.25)' }}>✗</div>
        </div>
        <div style={{ display: 'flex', gap: 24 }}>{'PYA'.split('').map((c, k) => tile(c, k + 3))}</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };

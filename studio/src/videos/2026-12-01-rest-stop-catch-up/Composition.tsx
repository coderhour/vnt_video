import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-rest-stop-catch-up';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // Ali
const VIO = C.violet; // Bea
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';
const BAR = '#d5d9e4';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of `word` in line i (words.json token, e.g. "forty-five"). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const BOX = T`\boxed{\phantom{000}}`;
const MS = T`\,\text{m/s}`;
const M = T`\,\text{m}`;
const SEC = T`\,\text{s}`;

// ---------- building blocks ----------
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; dim?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: dim * (1 - ease(f, end - 7, 7)) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the path figure (pre-pause: off-scale on purpose) ----------
type FigT = { ali?: number; bea?: number; br?: number; aliTag?: number; beaTag?: number; flag?: number; flagLab?: number; rest?: number; arrow?: number; wig?: number };
const PathFig: React.FC<{
  y: number; mini?: boolean; x0?: number; x1?: number; ax?: number; fx?: number; bx?: number;
  flagLab: string; brLab: string; aliTag?: string; beaTag?: string; restTag?: string;
  t?: FigT; aliX?: number; beaX?: number; brEnd?: number; noTags?: boolean;
}> = ({ y, mini = false, x0 = 200, x1 = 1660, ax = 260, fx = 420, bx = 620, flagLab, brLab, aliTag, beaTag, restTag, t = {}, aliX, beaX, brEnd = INF, noTags = false }) => {
  const f = useCurrentFrame();
  const v = (s = 0) => ease(f, s, 10);
  const A = aliX ?? ax;
  const B = beaX ?? bx;
  const wig = t.wig !== undefined && f >= t.wig ? Math.sin((f - t.wig) / 2.2) * 16 * (1 - ease(f, t.wig, 40)) : 0;
  const poleH = mini ? 50 : 90;
  const bry = mini ? y - 65 : y - 210;
  const tagY = y + 36;
  return (
    <>
      <div style={{ position: 'absolute', left: x0, top: y - 9, width: x1 - x0, height: 18, borderRadius: 9, background: BAR }} />
      <svg style={{ position: 'absolute', left: x1 - 14, top: y - 34, opacity: v(t.arrow) }} width={64} height={68} viewBox="0 0 64 68">
        <path d="M6 6 L52 34 L6 62" fill="none" stroke={BAR} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {/* rest flag */}
      <div style={{ position: 'absolute', left: fx, top: y - poleH, width: 0, height: 0, opacity: v(t.flag), transformOrigin: `0px ${poleH}px`, transform: `rotate(${wig}deg)` }}>
        <div style={{ position: 'absolute', left: -3, top: 0, width: 6, height: poleH, background: '#6b7280', borderRadius: 3 }} />
        <svg style={{ position: 'absolute', left: 3, top: 0 }} width={66} height={44} viewBox="0 0 66 44"><path d="M0 0 L62 20 L0 42 Z" fill={AMB} /></svg>
      </div>
      <Label x={fx} y={mini ? tagY : y - poleH - 62} start={t.flagLab ?? 0} size={48} weight={900} color={C.ink}>{flagLab}</Label>
      {!mini && restTag && <Label x={fx} y={tagY} start={t.rest ?? 0} size={48} weight={800} color={C.muted}>{restTag}</Label>}
      {/* bracket Ali -> Bea */}
      {f < brEnd && (
        <div style={{ position: 'absolute', inset: 0, opacity: v(t.br) * (1 - ease(f, brEnd - 7, 7)) }}>
          <div style={{ position: 'absolute', left: ax, top: bry, width: bx - ax, height: 8, borderRadius: 4, background: MET }} />
          <div style={{ position: 'absolute', left: ax - 4, top: bry, width: 8, height: 30, borderRadius: 4, background: MET }} />
          <div style={{ position: 'absolute', left: bx - 4, top: bry, width: 8, height: 30, borderRadius: 4, background: MET }} />
          <div style={{ position: 'absolute', left: (ax + bx) / 2, top: bry - 68, transform: 'translateX(-50%)', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>{brLab}</div>
        </div>
      )}
      {/* runners */}
      <div style={{ position: 'absolute', left: A - 30, top: y - 30, width: 60, height: 60, borderRadius: '50%', background: GRN, border: '5px solid #fff', boxSizing: 'border-box', boxShadow: '0 4px 12px rgba(30,40,80,0.25)', opacity: v(t.ali), transform: `scale(${t.ali !== undefined ? Math.min(1, pop(f, t.ali)) : 1})` }} />
      <div style={{ position: 'absolute', left: B - 30, top: y - 30, width: 60, height: 60, borderRadius: '50%', background: VIO, border: '5px solid #fff', boxSizing: 'border-box', boxShadow: '0 4px 12px rgba(30,40,80,0.25)', opacity: v(t.bea), transform: `scale(${t.bea !== undefined ? Math.min(1, pop(f, t.bea)) : 1})` }} />
      <Label x={A} y={tagY} start={t.ali ?? 0} size={48} weight={900} color={GRN}>Ali</Label>
      <Label x={B} y={tagY} start={t.bea ?? 0} size={48} weight={900} color={VIO}>Bea</Label>
      {!mini && !noTags && aliTag && <Label x={ax} y={tagY + 64} start={t.aliTag ?? 0} size={52} weight={900} color={GRN}>{aliTag}</Label>}
      {!mini && !noTags && beaTag && <Label x={bx} y={tagY + 64} start={t.beaTag ?? 0} size={52} weight={900} color={VIO}>{beaTag}</Label>}
    </>
  );
};

// ---------- question card + choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[]; pad?: number }> = ({ x = 60, y = 150, w, sz = 48, m = [], pad = 40 }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: `14px ${pad}px`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Bea is {mk(g(0), '90 meters ahead')} of Ali on a straight path. They start at the {mk(g(1), 'same time, going the same way')}. Bea walks at a steady {mk(g(2), '2 meters per second')}. Ali runs at {mk(g(3), '6 meters per second')}, but {mk(g(4), 'after every 60 meters he stops to rest for 10 seconds')}. {mk(g(5), 'How many meters has Ali run when he catches Bea?')}
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz?: number }> = ({ x = 60, y = 150, w, sz = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Bea starts 80 meters ahead and walks 1 meter per second. Ali runs 5 meters per second and rests 10 seconds after every 50 meters. How many meters has Ali run when he catches her?
    </div>
  );
};
const CHOICES = ['180', '210', '225', '240', '270'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[] }> = ({ x, y, size = 54, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- to-scale number line 0-270 (x 160 -> 1060), two runners ----------
const NX0 = 160;
const NPX = 900 / 270;
const nx = (m: number) => NX0 + m * NPX;
type K = { f: number; m: number; lab?: number | null };
const posAt = (ks: K[], f: number) => {
  let m = ks[0].m;
  for (let i = 1; i < ks.length; i++) m += (ks[i].m - ks[i - 1].m) * ease(f, ks[i].f, 26);
  return m;
};
const Runners: React.FC<{ y: number; a: K[]; b: K[]; end?: number; showBar?: number }> = ({ y, a, b, end = INF, showBar = 0 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const labels = (ks: K[], above: boolean, color: string) =>
    ks.map((k, j) => {
      if (k.lab === null) return null;
      const lab = k.lab ?? (j === 0 ? k.f + 10 : k.f + 22);
      const next = ks[j + 1] ? ks[j + 1].f : INF;
      if (f < lab || f >= next + 6) return null;
      const o = ease(f, lab, 8) * (1 - ease(f, next - 2, 6));
      return (
        <div key={j} style={{ position: 'absolute', left: nx(k.m), top: above ? y - 100 : y + 40, transform: 'translateX(-50%)', fontSize: 56, fontWeight: 900, color, opacity: o }}>{k.m}</div>
      );
    });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, showBar, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: NX0 - 10, top: y - 9, width: 920, height: 18, borderRadius: 9, background: BAR }} />
      <div style={{ position: 'absolute', left: NX0 - 4, top: y - 24, width: 8, height: 48, borderRadius: 4, background: MET }} />
      <div style={{ position: 'absolute', left: NX0 + 900 - 4, top: y - 24, width: 8, height: 48, borderRadius: 4, background: MET }} />
      <div style={{ position: 'absolute', left: nx(posAt(a, f)) - 30, top: y - 30, width: 60, height: 60, borderRadius: '50%', background: GRN, border: '5px solid #fff', boxSizing: 'border-box', boxShadow: '0 4px 12px rgba(30,40,80,0.25)', transform: `scale(${Math.min(1, pop(f, a[0].f))})` }} />
      <div style={{ position: 'absolute', left: nx(posAt(b, f)) - 21, top: y - 21, width: 42, height: 42, borderRadius: '50%', background: VIO, border: '4px solid #fff', boxSizing: 'border-box', boxShadow: '0 4px 12px rgba(30,40,80,0.25)', transform: `scale(${Math.min(1, pop(f, b[0].f))})` }} />
      {labels(a, true, GRN)}
      {labels(b, false, VIO)}
    </div>
  );
};
const Legend: React.FC<{ y?: number }> = ({ y = 120 }) => (
  <div style={{ position: 'absolute', left: 100, top: y, display: 'flex', gap: 40, fontSize: 48, fontWeight: 900 }}>
    <span style={{ color: GRN }}>● Ali</span>
    <span style={{ color: VIO }}>● Bea</span>
  </div>
);

// ---------- the table ----------
const TX = [1140, 1360, 1650];
const TY = (k: number) => 200 + k * 72;
const THead: React.FC<{ start?: number; dim?: number }> = ({ start = 0, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ opacity: ease(f, start, 10) * dim }}>
      <div style={{ position: 'absolute', left: 1110, top: 100, width: 750, height: 620, borderRadius: 28, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: TX[0], top: 126, fontSize: 48, fontWeight: 900 }}>time (s)</div>
      <div style={{ position: 'absolute', left: TX[1], top: 126, fontSize: 48, fontWeight: 900, color: GRN }}>Ali (m)</div>
      <div style={{ position: 'absolute', left: TX[2], top: 126, fontSize: 48, fontWeight: 900, color: VIO }}>Bea (m)</div>
      <div style={{ position: 'absolute', left: 1130, top: 186, width: 710, height: 4, background: C.line }} />
    </div>
  );
};
const TRow: React.FC<{ k: number; cells: [string, number][]; rest?: boolean; dim?: number }> = ({ k, cells, rest = false, dim = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {cells.map(([t, s], i) => {
        if (f < s) return null;
        const p = ease(f, s, 10);
        const grey = i === 1 && rest;
        return (
          <div key={i} style={{ position: 'absolute', left: TX[i], top: TY(k), fontSize: 54, fontWeight: 900, opacity: p * dim, transform: `translateY(${(1 - p) * 12}px)`, color: i === 0 ? C.ink : grey ? C.muted : i === 1 ? GRN : VIO, whiteSpace: 'nowrap' }}>
            {t}
            {grey && <span style={{ fontSize: 48, fontWeight: 800, marginLeft: 16, color: C.muted }}>rest</span>}
          </div>
        );
      })}
    </>
  );
};
const SOL_ROWS: { cells: [number, number, number]; rest?: boolean }[] = [
  { cells: [0, 0, 90] },
  { cells: [10, 60, 110] },
  { cells: [20, 60, 130], rest: true },
  { cells: [30, 120, 150] },
  { cells: [40, 120, 170], rest: true },
  { cells: [50, 180, 190] },
  { cells: [60, 180, 210], rest: true },
];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wd(scene, 0, 'where');
  const qp = f >= q ? 1 + 0.12 * Math.sin((f - q) / 4) : 1;
  return (
    <>
      <PathFig y={500} flagLab="60 m" brLab="90 m" aliTag="6 m/s" beaTag="2 m/s" restTag="rest 10 s" t={{ wig: wd(scene, 0, 'resting') }} />
      <Chip x={1180} y={270} start={wd(scene, 0, 'times')} color={GRN} soft size={56}>6 = 3 × 2</Chip>
      {f >= q && <div style={{ position: 'absolute', left: 735, top: 345, fontSize: 120, fontWeight: 900, color: AMB, transform: `scale(${Math.min(1, pop(f, q)) * qp})`, transformOrigin: '50% 50%' }}>?</div>}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const pulses = ['one', 'two', 'two', 'two', 'two'].map((_, i) => {
    const frames = [7, 70, 119, 169, 200];
    return scene.lines[5].from + frames[i];
  });
  return (
    <>
      <PathFig y={250} mini flagLab="60 m" brLab="90 m" />
      <QCard y={372} w={1800} m={[wd(scene, 1, 'ninety'), wd(scene, 2, 'same'), wd(scene, 2, 'two'), wd(scene, 3, 'six'), wd(scene, 3, 'after'), wd(scene, 4, 'how')]} />
      <ChoiceRow x={60} y={730} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const meet = wd(scene, 0, 'level');
  const m = ease(f, meet, 40);
  const L2 = at(scene, 1);
  const MX = 800;
  return (
    <>
      <PathFig y={250} mini flagLab="60 m" brLab="90 m" aliX={260 + (MX - 45 - 260) * m} beaX={620 + (MX + 45 - 620) * m} brEnd={meet} />
      {f >= meet + 30 && <div style={{ position: 'absolute', left: MX - 24, top: 130, fontSize: 96, fontWeight: 900, color: AMB, transform: `scale(${Math.min(1, pop(f, meet + 30))})` }}>?</div>}
      <Label x={100} y={430} center={false} start={wd(scene, 0, 'so')} size={56} weight={900}>
        <span style={{ color: VIO }}>Goal:</span> where Ali draws level with Bea → his distance then
      </Label>
      <Chip x={100} y={600} start={wd(scene, 1, 'sixty-meter')} color={GRN} soft size={56}>run 60 m</Chip>
      <Label x={450} y={606} center={false} start={wd(scene, 1, 'ten-second') - 4} size={56} color={MET}>→</Label>
      <Chip x={530} y={600} start={wd(scene, 1, 'ten-second')} color={C.muted} soft size={56}>rest 10 s</Chip>
      <Label x={900} y={606} center={false} start={wd(scene, 1, 'another') - 4} size={56} color={MET}>→</Label>
      <Chip x={980} y={600} start={wd(scene, 1, 'another')} color={GRN} soft size={56}>run 60 m</Chip>
      <Label x={1340} y={606} center={false} start={wd(scene, 1, 'and')} size={56} color={MET}>→ …</Label>
      <span style={{ display: 'none' }}>{L2}</span>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <PathFig y={230} mini flagLab="60 m" brLab="90 m" />
    <QCard y={345} w={1340} pad={28} />
    <ChoiceRow x={60} y={765} size={48} />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (k: number, i: number) => wd(scene, 1, k === 0 ? 'ten' : 'ten', i);
  const blocks: [string, number, string][] = [
    ['run 10 s', wd(scene, 1, 'ten', 0), GRN],
    ['rest 10 s', wd(scene, 1, 'ten', 1), C.muted],
    ['run 10 s', wd(scene, 1, 'repeats'), GRN],
    ['rest 10 s', wd(scene, 1, 'repeats', 0, 8), C.muted],
  ];
  void s;
  return (
    <>
      <EqSplit x={100} y={210} parts={[[T`60`, wd(scene, 0, 'sixty', 1)], [T`\div`, wd(scene, 0, 'over')], [T`6 =`, wd(scene, 0, 'six', 1)], [T`10${SEC}`, wd(scene, 0, 'ten')]]} size={64} />
      <Chip x={620} y={214} start={wd(scene, 0, 'ten', 0, 6)} color={GRN} soft size={48}>one run</Chip>
      {blocks.map(([t, s0, col], i) => {
        if (f < s0) return null;
        const p = pop(f, s0);
        return (
          <div key={i} style={{ position: 'absolute', left: 100 + i * 240, top: 400, width: 226, height: 90, borderRadius: 18, background: col === GRN ? GRN : '#e3e6ee', color: col === GRN ? '#fff' : C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${Math.min(1, p)})`, opacity: ease(f, s0, 6) }}>{t}</div>
        );
      })}
      <Label x={1052} y={410} center={false} start={wd(scene, 1, 'repeats', 0, 14)} size={72} weight={900} color={C.muted}>…</Label>
      <THead start={wd(scene, 1, 'positions')} />
    </>
  );
};

const Table: SceneComponent = ({ scene }) => {
  const L = (i: number) => scene.lines[i].from;
  // rows: [line, [timeWord, aliWord, beaWord]] frames (scene-relative)
  const rowT: [number, number, number][] = [
    [wd(scene, 0, 'start'), wd(scene, 0, 'zero'), wd(scene, 0, 'ninety')],
    [wd(scene, 1, 'ten'), wd(scene, 1, 'sixty'), wd(scene, 1, 'one')],
    [wd(scene, 1, 'twenty'), wd(scene, 1, 'sixty', 1), wd(scene, 1, 'one', 1)],
    [wd(scene, 2, 'thirty'), wd(scene, 2, 'one'), wd(scene, 2, 'one', 1)],
    [wd(scene, 2, 'forty'), wd(scene, 2, 'rests'), wd(scene, 2, 'one', 2)],
    [wd(scene, 3, 'fifty'), wd(scene, 3, 'one'), wd(scene, 3, 'one', 1)],
    [wd(scene, 4, 'sixty'), wd(scene, 4, 'one'), wd(scene, 4, 'two')],
  ];
  const aKeys: K[] = [
    { f: wd(scene, 0, 'ali'), m: 0, lab: wd(scene, 0, 'zero') },
    { f: rowT[1][1], m: 60 },
    { f: rowT[3][1], m: 120 },
    { f: rowT[5][1], m: 180 },
  ];
  const bKeys: K[] = [
    { f: wd(scene, 0, 'bea'), m: 90, lab: wd(scene, 0, 'ninety') },
    { f: rowT[1][2], m: 110 },
    { f: rowT[2][2], m: 130 },
    { f: rowT[3][2], m: 150 },
    { f: rowT[4][2], m: 170 },
    { f: rowT[5][2], m: 190 },
    { f: rowT[6][2], m: 210 },
  ];
  return (
    <>
      <Legend />
      <Runners y={330} a={aKeys} b={bKeys} />
      <THead />
      {SOL_ROWS.map((r, k) => (
        <TRow key={k} k={k} rest={r.rest} cells={[[`${r.cells[0]}`, rowT[k][0]], [`${r.cells[1]}`, rowT[k][1]], [`${r.cells[2]}`, rowT[k][2]]]} />
      ))}
      <Label x={1840} y={730} center={false} start={wd(scene, 0, 'twenty')} size={48} color={VIO} weight={900}>
        <span style={{ position: 'absolute', right: 0, whiteSpace: 'nowrap' }}>+20 m every 10 s</span>
      </Label>
      <Chip x={800} y={560} start={wd(scene, 3, 'so')} color={AMB} size={48}>So close!</Chip>
      <span style={{ display: 'none' }}>{L(0)}</span>
    </>
  );
};

const Catch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L5 = L(5);
  const end4 = lineEnd(scene, 4);
  const meetX = nx(225);
  const aKeys: K[] = [
    { f: 0, m: 180, lab: null },
    { f: wd(scene, 3, 'ali'), m: 225, lab: null },
  ];
  const bKeys: K[] = [
    { f: 0, m: 210, lab: null },
    { f: wd(scene, 3, 'ali'), m: 225, lab: null },
  ];
  const bx0 = nx(180), bx1 = nx(210);
  const brT = wd(scene, 0, 'thirty');
  const RX = 100;
  return (
    <>
      <Legend />
      <Runners y={300} a={aKeys} b={bKeys} />
      {/* L1: gap bracket */}
      {f >= brT && f < wd(scene, 3, 'ali') && (
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, brT, 10) }}>
          <div style={{ position: 'absolute', left: bx0, top: 352, width: bx1 - bx0, height: 8, borderRadius: 4, background: MET }} />
          <div style={{ position: 'absolute', left: bx0 - 4, top: 336, width: 8, height: 24, borderRadius: 4, background: MET }} />
          <div style={{ position: 'absolute', left: bx1 - 4, top: 336, width: 8, height: 24, borderRadius: 4, background: MET }} />
          <div style={{ position: 'absolute', left: (bx0 + bx1) / 2, top: 366, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900 }}>30 m</div>
        </div>
      )}
      <Label x={100} y={366} center={false} start={wd(scene, 0, 'resting')} end={wd(scene, 3, 'ali')} size={48} color={C.muted}>resting: gap grows</Label>
      {/* table, dimmed except the last row */}
      <THead dim={0.4} />
      {SOL_ROWS.map((r, k) => (
        <TRow key={k} k={k} rest={r.rest} dim={k === 6 ? 1 : 0.4} cells={[[`${r.cells[0]}`, 0], [`${r.cells[1]}`, 0], [`${r.cells[2]}`, 0]]} />
      ))}
      {/* L2-L4 rows */}
      <Win from={L(1)} to={L5}>
        <EqSplit x={RX} y={430} parts={[[T`6`, wd(scene, 1, 'six')], [T`- 2 =`, wd(scene, 1, 'minus')], [T`4${MS}`, wd(scene, 1, 'four')]]} lastColor={OK} />
        <EqSplit x={RX} y={510} parts={[[T`30`, wd(scene, 1, 'thirty')], [T`\div 4 =`, wd(scene, 1, 'over')], [T`7.5${SEC}`, wd(scene, 1, 'seven')]]} />
      </Win>
      <Win from={L(2)} to={L5}>
        <EqSplit x={RX} y={590} parts={[[T`7.5 <`, wd(scene, 2, 'inside')], [T`10`, wd(scene, 2, 'ten-second')]]} />
        <Chip x={430} y={594} start={wd(scene, 2, 'run')} color={OK} soft size={48}>still in the run</Chip>
        <EqSplit x={RX} y={670} parts={[[T`6`, wd(scene, 2, 'six')], [T`\times 7.5 =`, wd(scene, 2, 'seven')], [T`45${M}`, wd(scene, 2, 'forty-five')]]} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={RX} y={760} parts={[[T`180 +`, wd(scene, 3, 'one')], [T`45 =`, wd(scene, 3, 'forty-five')], [BOX, wd(scene, 3, 'so')]]} size={64} />
      </Win>
      <Win from={L(4)} to={L5}>
        <EqSplit x={RX} y={760} parts={[[T`180 + 45 =`, L(4)], [T`225`, L(4) + 2]]} size={64} lastColor={OK} />
      </Win>
      {/* meeting label + choice chip */}
      {f >= L(4) && (
        <div style={{ position: 'absolute', left: meetX, top: 190, transform: `translateX(-50%) scale(${Math.min(1, pop(f, L(4)))})`, background: OK, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(33,196,93,0.35)' }}>225 m</div>
      )}
      <Chip x={1150} y={745} start={wd(scene, 4, 'choice')} color={OK} size={56}>C  225 ✓</Chip>
      <Confetti x={meetX} y={300} start={wd(scene, 4, 'meters')} seed={5} />
      <Chime start={end4} />
      {/* L6: check */}
      <Win from={L5} to={INF}>
        <EqSplit x={RX} y={440} parts={[[T`60 +`, wd(scene, 5, 'sixty')], [T`7.5 =`, wd(scene, 5, 'seven')], [T`67.5${SEC}`, wd(scene, 5, 'sixty-seven')]]} />
        <EqSplit x={RX} y={540} parts={[[T`2 \times 67.5 =`, wd(scene, 6, 'two')], [T`135`, wd(scene, 6, 'thirty-five')]]} />
        <EqSplit x={RX} y={640} parts={[[T`90 +`, wd(scene, 6, 'plus')], [T`135 =`, wd(scene, 6, 'ninety-meter')], [T`225`, wd(scene, 6, 'two', 1)]]} lastColor={OK} />
        <Label x={RX + 640} y={640} center={false} start={wd(scene, 6, 'too')} size={64} color={OK}>✓</Label>
      </Win>
    </>
  );
};

// ---------- solution 2: her lead ----------
const BAR_X = (k: number) => 1100 + k * 210;
const SC = 5.6;
const BASE = 800;
const LBar: React.FC<{ x: number; v: number; start: number; color?: string; w?: number; sc?: number }> = ({ x, v, start, color = VIO, w = 110, sc = SC }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const h = v * sc * Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: BASE - h, width: w, height: h, background: color, borderRadius: '14px 14px 0 0', color: '#fff', fontSize: 56, fontWeight: 900, textAlign: 'center', paddingTop: 8, boxSizing: 'border-box', opacity: ease(f, start, 6) }}>
      {v}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => (
  <Chip x={x} y={y} center start={start} color={color} size={48}>{children}</Chip>
);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bars = [90, 70, 50, 30];
  const bT = [wd(scene, 3, 'ninety'), wd(scene, 3, 'seventy'), wd(scene, 3, 'fifty'), wd(scene, 3, 'thirty')];
  const lineT = wd(scene, 4, 'forty');
  const fit = wd(scene, 4, 'fits');
  const LY = BASE - 40 * SC;
  return (
    <>
      <Label x={1000} y={130} center={false} start={wd(scene, 0, 'only')} size={48} weight={900}>Bea's lead when Ali starts a run</Label>
      <EqSplit x={100} y={220} parts={[[T`\text{run: }`, wd(scene, 1, 'run')], [T`4${MS} \times 10${SEC} =`, wd(scene, 1, 'four')], [T`40${M}\text{ closer}`, wd(scene, 1, 'forty')]]} color={GRN} size={56} />
      <EqSplit x={100} y={330} parts={[[T`\text{rest: }`, wd(scene, 2, 'rest')], [T`2${MS} \times 10${SEC} =`, wd(scene, 2, 'two')], [T`20${M}\text{ back}`, wd(scene, 2, 'twenty')]]} color={VIO} size={56} />
      <div style={{ position: 'absolute', left: 1110, top: BASE, width: 800, height: 6, background: MET, borderRadius: 3, opacity: ease(f, bT[0], 10) }} />
      {f >= lineT && (
        <div style={{ position: 'absolute', left: 640, top: LY - 3, width: 1240 * ease(f, lineT, 14), height: 0, borderTop: `6px dashed ${OK}` }} />
      )}
      {bars.map((v, k) => (
        <LBar key={k} x={BAR_X(k)} v={v} start={bT[k]} color={k === 3 && f >= fit ? OK : VIO} w={96} />
      ))}
      {[0, 1, 2].map((k) => (
        <Label key={k} x={BAR_X(k) + 96 + 57} y={BASE - bars[k + 1] * SC + 92} start={bT[k + 1]} size={48} color={RED} weight={900}>−20</Label>
      ))}
      <Label x={640} y={LY - 62} center={false} start={lineT + 6} size={48} color={OK} weight={900}>one run: 40 m</Label>
      {[0, 1, 2].map((k) => (
        <Tag key={k} x={BAR_X(k) + 48} y={BASE - bars[k] * SC - 70} start={wd(scene, 4, 'first')} color={RED}>too far</Tag>
      ))}
      <Tag x={BAR_X(3) + 48} y={BASE - 30 * SC - 70} start={wd(scene, 4, 'four')} color={OK}>run 4</Tag>
      <Chip x={100} y={560} start={wd(scene, 5, 'when', 0)} color={VIO} size={48}>When to use it</Chip>
      <Chip x={100} y={660} start={wd(scene, 5, 'many')} color={VIO} soft size={48}>many rounds → a table gets long</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ k: number; letter: string; value: string; from: number; to: number; strikeAt: number }> = ({ k, letter, value, from, to, strikeAt }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const active = f < to;
  const o = active ? 1 : 0.4;
  return (
    <div style={{ position: 'absolute', left: 60, top: 150 + k * 170, width: 560, height: 130, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 28, paddingLeft: 36, fontSize: 70, fontWeight: 900, color: RED, opacity: o * ease(f, from, 8), transform: `scale(${Math.min(1, pop(f, from))})` }}>
      <span style={{ fontSize: 56, color: C.muted }}>{letter}</span>
      <span style={{ position: 'relative' }}>
        {value}
        <Strike x={-10} y={36} w={130} start={strikeAt} />
      </span>
    </div>
  );
};
const MX0 = 760, MX1 = 1820;
const mx = (m: number) => MX0 + (m / 270) * (MX1 - MX0 - 60);
const MiniDot: React.FC<{ x: number; y: number; color: string; r?: number; start?: number }> = ({ x, y, color, r = 28, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, border: '5px solid #fff', boxSizing: 'border-box', boxShadow: '0 4px 12px rgba(30,40,80,0.25)', transform: `scale(${Math.min(1, pop(f, start))})` }} />;
};
const Bar: React.FC<{ x0?: number; x1?: number; y: number; start?: number }> = ({ x0 = MX0 - 10, x1 = MX1 - 20, y, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x0, top: y - 9, width: x1 - x0, height: 18, borderRadius: 9, background: BAR, opacity: ease(f, start, 8) }} />;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const slide = (a: number, b: number, s: number, d = 40) => a + (b - a) * ease(f, s, d);
  // A
  const yA = 470;
  // B
  const yB = 560;
  const bSlide = wd(scene, 2, 'while');
  // D
  const yD = 520;
  // E
  const flagX = [60, 120, 180, 240].map(mx);
  const gx0 = 780, gy0 = 800, gw = 1000, gh = 560;
  const gp = (t: number, p: number) => `${gx0 + (t / 100) * gw},${gy0 - (p / 280) * gh}`;
  const zig: [number, number][] = [[0, 0], [10, 60], [20, 60], [30, 120], [40, 120], [50, 180], [60, 180], [67.5, 225]];
  const zigPts = zig.map(([t, p]) => gp(t, p)).join(' ');
  const zigLen = 1900;
  const eLine = wd(scene, 7, 'catches');
  const avgT = wd(scene, 7, 'average');
  const E1 = L(5), E2 = L(6), E3 = L(7);
  return (
    <>
      <TrapChip k={0} letter="A" value="180" from={0} to={L(1)} strikeAt={lineEnd(scene, 0) - 20} />
      <TrapChip k={1} letter="B" value="210" from={L(1)} to={L(3)} strikeAt={lineEnd(scene, 2) - 20} />
      <TrapChip k={2} letter="D" value="240" from={L(3)} to={L(5)} strikeAt={lineEnd(scene, 4) - 20} />
      <TrapChip k={3} letter="E" value="270" from={L(5)} to={INF} strikeAt={lineEnd(scene, 7) - 20} />

      {/* A */}
      <Win from={0} to={L(1)}>
        <Bar y={yA} />
        <MiniDot x={mx(180)} y={yA} color={GRN} start={wd(scene, 0, 'eighty')} />
        <MiniDot x={mx(210)} y={yA} color={VIO} r={21} start={wd(scene, 0, 'eighty') + 6} />
        <Label x={mx(180)} y={yA + 40} start={wd(scene, 0, 'eighty')} size={56} color={GRN} weight={900}>180</Label>
        <Chip x={780} y={250} start={wd(scene, 0, 'sixty')} color={C.muted} soft size={48}>at 60 s</Chip>
        {(() => {
          const s0 = wd(scene, 0, 'thirty');
          const b0 = mx(180), b1 = mx(210);
          return f >= s0 ? (
            <div style={{ position: 'absolute', inset: 0, opacity: ease(f, s0, 10) }}>
              <div style={{ position: 'absolute', left: b0, top: yA - 80, width: b1 - b0, height: 8, borderRadius: 4, background: MET }} />
              <div style={{ position: 'absolute', left: b0 - 4, top: yA - 80, width: 8, height: 30, borderRadius: 4, background: MET }} />
              <div style={{ position: 'absolute', left: b1 - 4, top: yA - 80, width: 8, height: 30, borderRadius: 4, background: MET }} />
              <div style={{ position: 'absolute', left: (b0 + b1) / 2, top: yA - 150, transform: 'translateX(-50%)', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', color: RED }}>30 m ahead</div>
            </div>
          ) : null;
        })()}
      </Win>

      {/* B */}
      <Win from={L(1)} to={L(3)}>
        <EqSplit x={780} y={220} parts={[[T`180 +`, wd(scene, 1, 'two')], [T`30 =`, wd(scene, 1, 'thirty-meter')], [T`210`, wd(scene, 1, 'two')]]} color={RED} size={64} />
        <Bar y={yB} start={L(2)} />
        <MiniDot x={slide(mx(180), mx(210), bSlide, 36)} y={yB} color={GRN} start={L(2)} />
        <div style={{ position: 'absolute', left: mx(210) - 3, top: yB - 40, width: 6, height: 80, background: MET, borderRadius: 3, opacity: ease(f, L(2), 8) }} />
        <MiniDot x={slide(mx(210), mx(220), bSlide, 36)} y={yB} color={VIO} r={21} start={L(2)} />
        <Label x={(mx(180) + mx(210)) / 2} y={yB + 44} start={wd(scene, 2, 'thirty')} size={52} color={C.muted} weight={900}>30 m</Label>
        <Chip x={1000} y={680} start={wd(scene, 2, 'meters')} color={VIO} soft size={56}>she keeps walking</Chip>
      </Win>

      {/* D */}
      <Win from={L(3)} to={L(5)}>
        <Bar y={yD} start={L(3)} />
        <Label x={780} y={250} center={false} start={wd(scene, 3, 'only')} size={48} weight={900}>checked only at the stops</Label>
        {flagX.map((x, i) => {
          const s0 = wd(scene, 3, 'sixty-meter') + i * 8;
          return (
            <div key={i} style={{ opacity: ease(f, s0, 8) }}>
              <div style={{ position: 'absolute', left: x - 3, top: yD - 80, width: 6, height: 80, background: '#6b7280', borderRadius: 3 }} />
              <svg style={{ position: 'absolute', left: x + 3, top: yD - 80 }} width={50} height={36} viewBox="0 0 50 36"><path d="M0 0 L46 16 L0 34 Z" fill={AMB} /></svg>
              <div style={{ position: 'absolute', left: x - 30, top: yD + 14, width: 60, textAlign: 'center', fontSize: 56, fontWeight: 900, color: i < 3 ? C.muted : OK }}>{i < 3 ? '✗' : '✓'}</div>
            </div>
          );
        })}
        <Label x={flagX[0]} y={yD + 80} start={wd(scene, 3, 'sixty-meter')} size={48} weight={900}>60</Label>
        <Label x={flagX[3]} y={yD + 80} start={L(4)} size={48} weight={900}>240</Label>
        <MiniDot x={flagX[3]} y={yD} color={GRN} start={L(4)} />
        <MiniDot x={flagX[3] - 60} y={yD} color={VIO} r={21} start={wd(scene, 4, 'ahead')} />
        <div style={{ opacity: ease(f, wd(scene, 4, 'passed'), 10) }}>
          <div style={{ position: 'absolute', left: flagX[3] - 114, top: yD - 40, width: 8, height: 80, background: OK, borderRadius: 4 }} />
          <div style={{ position: 'absolute', left: flagX[3] - 110, top: yD + 150, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color: OK, whiteSpace: 'nowrap' }}>already passed</div>
        </div>
      </Win>

      {/* E */}
      <Win from={E1} to={E3}>
        <EqSplit x={740} y={190} parts={[[T`\text{average: }`, wd(scene, 5, 'average')], [T`60${M}`, wd(scene, 5, 'sixty')], [T`\text{per } 20${SEC}`, wd(scene, 5, 'twenty')]]} size={56} />
      </Win>
      <Win from={E2} to={E3}>
        <EqSplit x={740} y={290} parts={[[T`\text{average } 3${MS}`, wd(scene, 6, 'three')]]} size={56} />
        <EqSplit x={740} y={390} parts={[[T`3 - 2 =`, wd(scene, 6, 'gaining')], [T`1${MS}`, wd(scene, 6, 'one')]]} size={56} />
        <EqSplit x={740} y={490} parts={[[T`90 \div 1 =`, wd(scene, 6, 'ninety')], [T`90${SEC}`, wd(scene, 6, 'ninety', 0, 8)]]} size={56} />
        <EqSplit x={740} y={590} parts={[[T`90 \times 3 =`, wd(scene, 6, 'times')], [T`270`, wd(scene, 6, 'two', 0)]]} size={56} color={RED} />
      </Win>
      <Win from={E3} to={INF}>
        <svg style={{ position: 'absolute', inset: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <line x1={gx0} y1={gy0} x2={gx0 + gw} y2={gy0} stroke={MET} strokeWidth={6} strokeLinecap="round" />
          <line x1={gx0} y1={gy0} x2={gx0} y2={gy0 - gh - 20} stroke={MET} strokeWidth={6} strokeLinecap="round" />
          {/* Bea: straight line from 90 */}
          <line x1={gx0} y1={gy0 - (90 / 280) * gh} x2={gx0 + 0.95 * gw} y2={gy0 - gh} stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={ease(f, E3, 10)} />
          {/* Ali zigzag */}
          <polyline points={zigPts} fill="none" stroke={GRN} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={zigLen} strokeDashoffset={zigLen * (1 - ease(f, eLine, 80))} />
          {/* average line */}
          <line x1={gx0} y1={gy0} x2={gx0 + (90 / 100) * gw} y2={gy0 - (270 / 280) * gh} stroke={MET} strokeWidth={8} strokeDasharray="22 16" strokeLinecap="round" opacity={ease(f, avgT, 14)} />
          {f >= eLine + 70 && <circle cx={gx0 + (67.5 / 100) * gw} cy={gy0 - (225 / 280) * gh} r={20} fill={OK} stroke="#fff" strokeWidth={5} />}
          {f >= eLine + 70 && <circle cx={gx0 + 0.9 * gw} cy={gy0 - (270 / 280) * gh} r={20} fill={C.muted} stroke="#fff" strokeWidth={5} />}
        </svg>
        <Label x={gx0 + 20} y={220} center={false} start={E3} size={48} color={VIO} weight={900}>Bea</Label>
        <Label x={gx0 + 20} y={290} center={false} start={eLine} size={48} color={GRN} weight={900}>Ali: runs and rests</Label>
        <Label x={gx0 + 20} y={360} center={false} start={avgT} size={48} color={C.muted} weight={900}>his average</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  return (
    <>
      <PathFig y={470} ax={260} fx={440} bx={700} flagLab="50 m" brLab="80 m" aliTag="5 m/s" beaTag="1 m/s" restTag="rest 10 s"
        t={{ ali: 0, bea: wd(scene, 0, 'bea'), br: wd(scene, 0, 'eighty'), beaTag: wd(scene, 0, 'one'), aliTag: wd(scene, 1, 'five'), flag: wd(scene, 1, 'rests'), rest: wd(scene, 1, 'ten'), flagLab: wd(scene, 1, 'fifty') }} />
      <Label x={960} y={740} start={L3} size={56} weight={900} color={C.ink}>
        <span style={{ background: '#fff', borderRadius: 24, padding: '10px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: `5px solid ${VIO}` }}>How many meters?</span>
      </Label>
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={110} start={0} color={GRN} size={48}>Your turn!</Chip>
    <PathFig y={300} mini ax={260} fx={440} bx={700} x1={1300} flagLab="50 m" brLab="80 m" />
    <VCard y={410} w={1330} />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4);
  const L = (i: number) => at(scene, i);
  const RX = 100;
  const VS = 5.6;
  const bx = (k: number) => 1100 + k * 220;
  const bT = [wd(scene, 1, 'eighty'), wd(scene, 1, 'fifty'), wd(scene, 1, 'twenty')];
  const LY = BASE - 40 * VS;
  const lineT = wd(scene, 2, 'twenty');
  return (
    <>
      <EqSplit x={RX} y={190} parts={[[T`50 \div 5 =`, wd(scene, 0, 'fifty')], [T`10${SEC}`, wd(scene, 0, 'ten')]]} size={56} />
      <EqSplit x={RX} y={270} parts={[[T`5 - 1 =`, wd(scene, 0, 'five', 1)], [T`4${MS}`, wd(scene, 0, 'four')]]} size={56} lastColor={OK} />
      <EqSplit x={RX} y={350} parts={[[T`\text{run: }`, wd(scene, 1, 'run')], [T`40${M}\text{ closer}`, wd(scene, 1, 'forty')]]} color={GRN} size={56} />
      <EqSplit x={RX} y={430} parts={[[T`\text{rest: }`, wd(scene, 1, 'rest')], [T`10${M}\text{ back}`, wd(scene, 1, 'ten')]]} color={VIO} size={56} />
      <div style={{ position: 'absolute', left: 1080, top: BASE, width: 660, height: 6, background: MET, borderRadius: 3, opacity: ease(f, bT[0], 10) }} />
      {f >= lineT && <div style={{ position: 'absolute', left: 680, top: LY - 3, width: 1040 * ease(f, lineT, 14), height: 0, borderTop: `6px dashed ${OK}` }} />}
      {[80, 50, 20].map((v, k) => (
        <LBar key={k} x={bx(k)} v={v} start={bT[k]} sc={VS} color={k === 2 && f >= lineT + 14 ? OK : VIO} />
      ))}
      <Label x={680} y={LY - 62} center={false} start={lineT + 6} size={48} color={OK} weight={900}>one run: 40 m</Label>
      <EqSplit x={RX} y={510} parts={[[T`20 \div 4 =`, wd(scene, 2, 'over')], [T`5${SEC}`, wd(scene, 2, 'five')]]} size={56} />
      <EqSplit x={RX} y={590} parts={[[T`5 \times 5 =`, wd(scene, 2, 'times')], [T`25${M}`, wd(scene, 2, 'twenty-five')]]} size={56} />
      <EqSplit x={RX} y={670} parts={[[T`2 \times 50 =`, wd(scene, 3, 'two')], [T`100`, wd(scene, 3, 'hundred')]]} size={56} />
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={RX} y={750} parts={[[T`100 +`, wd(scene, 3, 'plus')], [T`25 =`, wd(scene, 3, 'twenty-five')], [BOX, wd(scene, 3, 'ali')]]} size={64} />
      </Win>
      <Win from={L(4)} to={INF}>
        <EqSplit x={RX} y={750} parts={[[T`100 + 25 =`, L(4)], [T`125`, L(4) + 2]]} size={64} lastColor={OK} />
      </Win>
      <Confetti x={1720} y={330} start={end} seed={7} />
      <Badge x={1720} y={330} value="125 m" start={end} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={230} start={wd(scene, 0, 'check')} end={L2} size={72} weight={900}>Check her lead each time</Label>
      <Label x={960} y={320} start={wd(scene, 0, 'check')} end={L2} size={72} weight={900} color={GRN}>Ali starts a run</Label>
      <Label x={960} y={470} start={wd(scene, 0, 'then')} end={L2} size={72} weight={800} color={C.muted}>↓</Label>
      <Chip x={960} y={540} center start={wd(scene, 0, 'solve')} end={L2} color={VIO} size={60}>solve just the last stretch</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Keep moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-setup': Setup,
  'sol1-table': Table,
  'sol1-catch': Catch,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale chase. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['3× Faster.', <span key="u" style={{ color: RED }}>Still Behind?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <div style={{ position: 'absolute', left: 10, top: 340, width: 560, height: 20, borderRadius: 10, background: BAR }} />
      <svg style={{ position: 'absolute', left: 540, top: 312, }} width={70} height={76} viewBox="0 0 64 68"><path d="M6 6 L52 34 L6 62" fill="none" stroke={BAR} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" /></svg>
      <div style={{ position: 'absolute', left: 70, top: 160, width: 270, height: 10, borderRadius: 5, background: MET }} />
      <div style={{ position: 'absolute', left: 66, top: 160, width: 10, height: 40, borderRadius: 5, background: MET }} />
      <div style={{ position: 'absolute', left: 336, top: 160, width: 10, height: 40, borderRadius: 5, background: MET }} />
      <div style={{ position: 'absolute', left: 205, top: 70, transform: 'translateX(-50%)', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>90 m</div>
      <div style={{ position: 'absolute', left: 198, top: 240, width: 8, height: 100, background: '#6b7280', borderRadius: 4 }} />
      <svg style={{ position: 'absolute', left: 206, top: 240 }} width={80} height={50} viewBox="0 0 66 44"><path d="M0 0 L62 20 L0 42 Z" fill={AMB} /></svg>
      <div style={{ position: 'absolute', left: 92, top: 236, fontSize: 56, fontWeight: 900, color: C.muted }}>zzz</div>
      <div style={{ position: 'absolute', left: 70 - 44, top: 350 - 44, width: 88, height: 88, borderRadius: '50%', background: GRN, border: '7px solid #fff', boxSizing: 'border-box', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }} />
      <div style={{ position: 'absolute', left: 340 - 36, top: 350 - 36, width: 72, height: 72, borderRadius: '50%', background: VIO, border: '7px solid #fff', boxSizing: 'border-box', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }} />
      <div style={{ position: 'absolute', left: 70, top: 410, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>6 m/s</div>
      <div style={{ position: 'absolute', left: 340, top: 410, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>2 m/s</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void gc;
void vc;

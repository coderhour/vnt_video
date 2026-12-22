import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-twelve-digit-block';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MUTE = '#8d9ab3';
const NEU = '#e8eaf1';

/** Frame (scene-relative) near where `phrase` is spoken in line i (position in the text, scaled to the line). */
const cue = (s: Scene, i: number, phrase: string, nth = 0) => {
  const t = s.lines[i].caption.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = t.indexOf(phrase.toLowerCase(), idx + 1);
    if (idx < 0) throw new Error(`"${phrase}" #${nth} not in ${s.id}:${i}`);
  }
  return at(s, i, Math.min(0.9, (idx / t.length) * 0.9 + 0.02));
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

/** The decimal digits of 1/n (long division). */
const dig = (n: number, len: number) => {
  let r = 1 % n;
  let s = '';
  for (let i = 0; i < len; i++) {
    r *= 10;
    s += Math.floor(r / n);
    r %= n;
  }
  return s;
};
const lenColor = (len: number) => (len === 4 || len === 12 || len === 10 ? VIO : len === 3 || len === 6 || len === 5 ? AMB : MUTE);

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 3 ? 70 : 100, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- decimal strips ----------
type Blk = { s: number; len: number; color: string; at: number; label?: string };
const CELL = 56;
const Strip: React.FC<{
  x: number; y: number; prefix: string; pw: number; digits: string; start: number; blocks?: Blk[];
  delay?: { at: number }; ghost?: { s: number; len: number; at: number }; cell?: number; end?: number; dots?: boolean;
}> = ({ x, y, prefix, pw, digits, start, blocks = [], delay, ghost, cell = CELL, end = INF, dots = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const x0 = x + pw;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y + 2, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: '68px' }}>{prefix}</div>
      {digits.split('').map((d, i) => {
        const b = blocks.find((k) => i >= k.s && i < k.s + k.len && f >= k.at);
        const dl = delay && i === 0 && f >= delay.at;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * cell, top: y, width: cell - 4, height: 68, boxSizing: 'border-box', borderRadius: 12, border: `4px solid ${b ? b.color : dl ? '#c3c8d6' : '#d5d9e6'}`, background: b ? `${b.color}24` : dl ? '#eceef3' : '#fff', color: dl ? '#aab0c0' : C.ink, fontSize: 50, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
        );
      })}
      {dots && <div style={{ position: 'absolute', left: x0 + digits.length * cell + 4, top: y + 2, fontSize: 52, fontWeight: 900, lineHeight: '68px' }}>…</div>}
      {ghost && f >= ghost.at && (
        <div style={{ position: 'absolute', left: x0 + ghost.s * cell - 6, top: y - 8, width: ghost.len * cell + 4, height: 84, boxSizing: 'border-box', borderRadius: 16, border: `5px dashed ${RED}` }}>
          <div style={{ position: 'absolute', left: -8, right: -8, top: 36, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', width: `${100 * ease(f, ghost.at + 8, 12)}%` }} />
        </div>
      )}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {blocks.map((b, k) => {
          const p = ease(f, b.at + 4, 12);
          if (p <= 0) return null;
          const xa = x0 + b.s * cell;
          const xb = x0 + (b.s + b.len) * cell - 4;
          const yy = y + 80;
          return <path key={k} d={`M ${xa} ${yy} v 12 H ${xb} v -12 M ${(xa + xb) / 2} ${yy + 12} v 10`} stroke={b.color} strokeWidth={6} fill="none" strokeLinecap="round" opacity={p} />;
        })}
      </svg>
      {blocks.map((b, k) =>
        b.label ? (
          <div key={k} style={{ position: 'absolute', left: x0 + (b.s + b.len / 2) * cell - 2, top: y + 100, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color: b.color, whiteSpace: 'nowrap', opacity: ease(f, b.at + 8, 10) }}>{b.label}</div>
        ) : null,
      )}
      {delay && f >= delay.at && (
        <div style={{ position: 'absolute', left: x0 - 4, top: y - 62, fontSize: 48, fontWeight: 900, color: MUTE, whiteSpace: 'nowrap', opacity: ease(f, delay.at, 10) }}>delay</div>
      )}
    </div>
  );
};

// ---------- the block-length table (left panel) ----------
type Row = { n: number; len: number; at: number; color?: string };
const TBL_X = 50;
const TBL_Y = 215;
const PITCH = 66;
const BlockTable: React.FC<{ rows: Row[]; x?: number; y?: number; ring?: Record<number, { at: number; color: string }>; tag?: { n: number; at: number; text: string } }> = ({ rows, x = TBL_X, y = TBL_Y, ring = {}, tag }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((r, i) => {
        if (f < r.at) return null;
        const col = r.color ?? lenColor(r.len);
        const rg = ring[r.n] && f >= ring[r.n].at ? ring[r.n] : undefined;
        const p = Math.min(1, pop(f, r.at));
        return (
          <div key={r.n} style={{ position: 'absolute', left: x, top: y + i * PITCH, width: 270, height: 58, boxSizing: 'border-box', borderRadius: 16, background: `${col}22`, border: `${rg ? 7 : 4}px solid ${rg ? rg.color : col}`, color: col, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: ease(f, r.at, 6), transform: `scale(${p * (rg ? 1.05 : 1)})`, boxShadow: rg ? `0 0 22px ${rg.color}88` : undefined }}>
            {r.n} → {r.len}
          </div>
        );
      })}
      {tag && f >= tag.at && (() => {
        const i = rows.findIndex((r) => r.n === tag.n);
        return <div style={{ position: 'absolute', left: x + 285, top: y + i * PITCH + 2, fontSize: 48, fontWeight: 900, color: RED, whiteSpace: 'nowrap', opacity: ease(f, tag.at, 8) }}>{tag.text}</div>;
      })()}
    </>
  );
};

// table rows in the order they are introduced
const R7 = [7, 13, 27, 37, 11, 3, 9, 101, 9901];
const LENS: Record<number, number> = { 7: 6, 13: 6, 27: 3, 37: 3, 11: 2, 3: 1, 9: 1, 101: 4, 9901: 12 };
const fullRows = (): Row[] => R7.map((n) => ({ n, len: LENS[n], at: 0 }));

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; asked?: boolean }> = ({ x = 60, y = 150, w, sz = 56, m1 = INF, m2 = INF, asked = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      What is the smallest positive whole number <Tex tex="n" size={sz} /> for which <Tex tex={T`\dfrac{1}{n}`} size={sz} /> has a repeating block of {mk(m2, 'exactly 12')} digits?
      {asked && <div style={{ fontSize: sz - 6, color: C.muted, marginTop: 4 }}>The block is the {mk(m1, 'shortest')} string of digits that repeats.</div>}
    </div>
  );
};
const OPTS: [string, string][] = [['A', '707'], ['B', '1313'], ['C', '2727'], ['D', '3737'], ['E', '9901']];
const Choice: React.FC<{ x: number; y: number; l: string; v: string; start: number; size?: number; greenAt?: number }> = ({ x, y, l, v, start, size = 60, greenAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const green = f >= greenAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${green ? Math.min(1.1, pop(f, greenAt)) : 1})`, ...(green ? {} : fadeUp(f, start, 8)) }}>
      {l} {v}{green ? ' ✓' : ''}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; gap?: number; starts?: number[]; greenAt?: number }> = ({ x, y, size = 60, gap = 340, starts = [0, 0, 0, 0, 0], greenAt = INF }) => (
  <>
    {OPTS.map(([l, v], i) => <Choice key={l} x={x + i * gap} y={y} l={l} v={v} start={starts[i]} size={size} greenAt={i === 0 ? greenAt : INF} />)}
  </>
);

// ---------- intro ----------
const BIG = '000100999899000100999899';
const Intro: SceneComponent = ({ scene }) => {
  const s1 = at(scene, 0, 0.4);
  const s2 = at(scene, 0, 0.68);
  const L1 = at(scene, 1);
  return (
    <>
      <Strip x={50} y={230} prefix="1/9901 = 0." pw={370} digits={BIG} start={0} cell={50}
        blocks={[{ s: 0, len: 12, color: GRN, at: s1, label: '12 digits' }, { s: 12, len: 12, color: VIO, at: s2 }]} />
      <Chip x={960} y={420} start={L1} color={C.ink} size={64} center>9901</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <ArrowDown x={960} y1={500} y2={600} start={L1 + 14} />
      </svg>
      <Label x={1010} y={525} start={L1 + 20} size={60} weight={900} color={VIO}>much smaller</Label>
      <NCard x={960} y={610} start={L1 + 26} />
    </>
  );
};
const ArrowDown: React.FC<{ x: number; y1: number; y2: number; start: number }> = ({ x, y1, y2, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <g opacity={p} stroke={VIO} fill={VIO}>
      <line x1={x} y1={y1} x2={x} y2={y1 + (y2 - y1 - 18) * p} strokeWidth={12} strokeLinecap="round" />
      <polygon points={`${x},${y2} ${x - 26},${y2 - 36} ${x + 26},${y2 - 36}`} />
    </g>
  );
};
const NCard: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 330, top: y, width: 660, height: 230, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, fontSize: 80, fontWeight: 900, transform: `scale(${Math.min(1.05, pop(f, start))})` }}>
      <Tex tex={T`\dfrac{1}{n}`} size={84} />
      <span>, n = ?</span>
    </div>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} />
    <ChoiceRow x={100} y={560} starts={[at(scene, 2, 0.1), at(scene, 2, 0.55), at(scene, 3, 0.05), at(scene, 4, 0.05), at(scene, 4, 0.6)]} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={52} asked m1={cue(scene, 0, 'shortest')} m2={cue(scene, 2, 'twelve')} />
    <Strip x={110} y={520} prefix="1/11 = 0." pw={320} digits="0909090909" start={at(scene, 1)} cell={56}
      blocks={[{ s: 0, len: 2, color: GRN, at: cue(scene, 1, 'two digits'), label: '2' }]}
      ghost={{ s: 0, len: 4, at: at(scene, 1, 0.75) }} />
    <Chip x={110} y={730} start={at(scene, 2)} color={GRN} size={56}>smallest n · shortest block = 12</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={50} />
    <ChoiceRow x={60} y={600} size={50} gap={252} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- sol1-strip ----------
const SolStrip: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Card x={160} y={160} w={1600} h={130} start={0} color={GRN} />
      <Label x={960} y={190} start={4} size={64} weight={900} color={GRN} center>2s and 5s only delay the start</Label>
      <Strip x={110} y={400} prefix="1/7 = 0." pw={320} digits="142857142857" start={L1} blocks={[{ s: 0, len: 6, color: GRN, at: at(scene, 1, 0.2), label: '6' }, { s: 6, len: 6, color: VIO, at: at(scene, 1, 0.3) }]} />
      <Strip x={110} y={620} prefix="1/14 = 0." pw={350} digits="0714285714285" start={at(scene, 1, 0.45)} delay={{ at: at(scene, 1, 0.6) }}
        blocks={[{ s: 1, len: 6, color: GRN, at: at(scene, 1, 0.75), label: '6' }, { s: 7, len: 6, color: VIO, at: at(scene, 1, 0.8) }]} />
      <Chip x={1100} y={745} start={at(scene, 2, 0.35)} color={VIO} soft size={56}>no 2s or 5s</Chip>
    </>
  );
};

// ---------- sol1-nines ----------
const B = T`\textcolor{#0cc281}{B}`;
const NINES = T`999\,999\,999\,999`;
const SolNines: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const L3 = at(scene, 3);
  const L4 = at(scene, 4);
  return (
    <>
      <Win from={0} to={L2}>
        <Eq x={100} y={150} start={0} tex={T`0.\overline{${B}} = \dfrac{${B}}{${NINES}}`} size={78} />
        <Label x={100} y={375} start={cue(scene, 0, 'block over')} size={48} color={C.muted}>B = the 12 digits that repeat</Label>
        <Eq x={100} y={455} start={at(scene, 1)} tex={T`\dfrac{1}{n} = \dfrac{${B}}{${NINES}}`} size={78} />
        <Eq x={100} y={715} start={at(scene, 1, 0.3)} tex={T`n \times ${B} = ${NINES}`} size={78} />
        <Chip x={1180} y={730} start={at(scene, 1, 0.62)} color={GRN} size={56}>n divides twelve nines</Chip>
      </Win>
      <Eq x={960} y={160} start={L2} tex={T`${NINES} = \textcolor{#f59f0a}{999\,999} \times \textcolor{#7b61ff}{1\,000\,001}`} size={76} center />
      <Eq x={150} y={380} start={L3} tex={T`\textcolor{#f59f0a}{999\,999} = 27 \times 37 \times 7 \times 11 \times 13`} size={68} />
      <Eq x={150} y={560} start={L4} tex={T`\textcolor{#7b61ff}{1\,000\,001} = 101 \times 9901`} size={68} />
    </>
  );
};
// ---------- sol1-table ----------
const FLY: [number, number][] = [[7, 0], [13, 1], [27, 2], [37, 3], [11, 4], [101, 7], [9901, 8]];
const Fly: React.FC<{ n: number; x0: number; start: number; row: number }> = ({ n, x0, start, row }) => {
  const f = useCurrentFrame();
  if (f < start - 40 || f >= start + 16) return null;
  const p = ease(f, start, 16);
  const y1 = TBL_Y + row * PITCH;
  return (
    <div style={{ position: 'absolute', left: x0 + (TBL_X + 60 - x0) * p, top: 120 + (y1 - 120) * p, fontSize: 56, fontWeight: 900, background: '#fff', border: `4px solid ${C.ink}`, borderRadius: 16, padding: '0 18px', opacity: ease(f, start - 40, 10) * (1 - ease(f, start + 8, 8)), whiteSpace: 'nowrap' }}>{n}</div>
  );
};
const SolTable: SceneComponent = ({ scene }) => {
  const a = (i: number, p: string) => cue(scene, i, p);
  const st: Record<number, number> = {
    7: at(scene, 0, 0.55), 13: a(1, 'thirteen'), 27: a(1, 'twenty-seven'), 37: a(1, 'thirty-seven'), 11: a(1, 'eleven'),
    3: a(2, 'three'), 9: a(2, 'nine'), 101: at(scene, 2, 0.55), 9901: at(scene, 3, 0.1),
  };
  const rows: Row[] = R7.map((n) => ({ n, len: LENS[n], at: st[n] }));
  const xs = [500, 640, 780, 920, 1060, 1230, 1400];
  const mini = (n: number, y: number, len: number, count: number, startF: number, bl: number) => (
    <Strip key={n} x={470} y={y} prefix={`1/${n} = 0.`} pw={350} digits={dig(n, count)} start={startF} cell={52}
      blocks={[{ s: 0, len: bl, color: lenColor(len), at: startF + 12 }]} />
  );
  return (
    <>
      {FLY.map(([n, row], i) => (
        <Fly key={n} n={n} x0={xs[i]} start={st[n]} row={row} />
      ))}
      {FLY.map(([n], i) => (
        <FactorTag key={n} n={n} x={xs[i]} start={0} end={st[n] - 40} />
      ))}
      <BlockTable rows={rows} />
      {mini(7, 205, 6, 12, at(scene, 0, 0.25), 6)}
      {mini(13, 303, 6, 12, at(scene, 1, 0.15), 6)}
      {mini(27, 401, 3, 9, at(scene, 1, 0.38), 3)}
      {mini(37, 499, 3, 9, at(scene, 1, 0.55), 3)}
      {mini(11, 597, 2, 8, at(scene, 1, 0.8), 2)}
      <Strip x={470} y={695} prefix="1/101 = 0." pw={350} digits={dig(101, 8)} start={at(scene, 2, 0.4)} cell={52}
        blocks={[{ s: 0, len: 4, color: VIO, at: at(scene, 2, 0.6), label: '4' }, { s: 4, len: 4, color: GRN, at: at(scene, 2, 0.68) }]} />
    </>
  );
};
const FactorTag: React.FC<{ n: number; x: number; start: number; end: number }> = ({ n, x, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 40) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 120, fontSize: 56, fontWeight: 900, background: '#fff', border: `4px solid ${C.ink}`, borderRadius: 16, padding: '0 18px', whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end, 10)) }}>{n}</div>
  );
};

// ---------- sol1-lights (the aha beat) ----------
const KX = (k: number) => 560 + (k - 1) * 104;
const Lamp: React.FC<{ x: number; y: number; on: boolean; color: string; label: string }> = ({ x, y, on, color, label }) => (
  <>
    <div style={{ position: 'absolute', left: x - 55, top: y - 55, width: 110, height: 110, borderRadius: '50%', background: on ? color : '#e3e6ee', boxShadow: on ? `0 0 50px ${color}` : 'none', border: '6px solid #fff' }} />
    <div style={{ position: 'absolute', left: x + 80, top: y - 32, fontSize: 52, fontWeight: 900, color: on ? color : MUTE, whiteSpace: 'nowrap' }}>{label}</div>
  </>
);
const SolLights: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1); // ticks
  const L2 = at(scene, 2); // lamps
  const L3 = at(scene, 3); // rule card

  const a = (i: number, p: string, n = 0) => cue(scene, i, p, n);
  const lit7: [number, number][] = [[6, a(1, 'six')], [12, a(1, 'twelve')]];
  const lit101: [number, number][] = [[4, a(1, 'four')], [8, a(1, 'eight', 1)], [12, a(1, 'twelve', 1)]];
  const lampDur = scene.lines[2].frames * 0.82;
  const k = Math.max(0, Math.min(12, Math.floor(((f - L2) / lampDur) * 12) + 1));
  const lampsOn = f >= L2 && f < L3 - 4;
  const on6 = lampsOn && k % 6 === 0 && k > 0;
  const on4 = lampsOn && k % 4 === 0 && k > 0;
  const endL3 = lineEnd(scene, 2);
  const flash = f >= endL3 - 20 && f < L3 ? pop(f, endL3 - 20) : 0;
  return (
    <>
      <BlockTable rows={fullRows()} />
      <Eq x={1200} y={165} start={0} tex={T`7 \times 101`} size={110} center />
      <Eq x={1200} y={330} start={cue(scene, 0, 'it divides')} end={L3} tex={T`\text{divides } k \text{ nines} \iff 7 \text{ and } 101 \text{ both do}`} size={54} center />
      <Win from={L1 - 2} to={L3}>
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: KX(i + 1) - 30, top: 430, width: 60, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{i + 1}</div>
        ))}
        <TickRow y={520} label="7" color={GRN} lit={lit7} />
        <TickRow y={630} label="101" color={VIO} lit={lit101} />
        <Label x={KX(12) + 44} y={494} start={a(1, 'eighteen')} size={48} color={GRN}>18…</Label>
      </Win>
      <Win from={L2} to={L3}>
        <div style={{ position: 'absolute', left: 460, top: 700, fontSize: 56, fontWeight: 900 }}>k = {k}</div>
        <Lamp x={760} y={755} on={on6} color={GRN} label="every 6" />
        <Lamp x={1260} y={755} on={on4} color={VIO} label="every 4" />
        {flash > 0 && (
          <div style={{ position: 'absolute', left: 1640, top: 640, fontSize: 150, fontWeight: 900, color: OK, transform: `translate(-50%, 0) scale(${Math.min(1.15, flash)})`, textShadow: '0 0 30px rgba(33,196,93,0.5)' }}>12</div>
        )}
      </Win>
      <Chime start={endL3} />
      <Card x={470} y={440} w={1400} h={260} start={L3} color={GRN} />
      <Eq x={1170} y={475} start={L3} tex={T`\text{block}(a \times b) = \operatorname{lcm}(\text{block } a,\ \text{block } b)`} size={56} center />
      <Label x={1170} y={595} start={L3 + 40} size={52} color={C.muted} center>a, b share no factor</Label>
    </>
  );
};
const TickRow: React.FC<{ y: number; label: string; color: string; lit: [number, number][] }> = ({ y, label, color, lit }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 410, top: y - 30, width: 100, textAlign: 'right', fontSize: 56, fontWeight: 900, color }}>{label}</div>
      <div style={{ position: 'absolute', left: KX(1) - 30, top: y - 3, width: KX(12) - KX(1) + 60, height: 6, borderRadius: 3, background: '#d5d9e6' }} />
      {Array.from({ length: 12 }, (_, i) => {
        const l = lit.find(([kk]) => kk === i + 1);
        const on = l && f >= l[1];
        return <div key={i} style={{ position: 'absolute', left: KX(i + 1) - (on ? 26 : 12), top: y - (on ? 26 : 12), width: on ? 52 : 24, height: on ? 52 : 24, borderRadius: '50%', background: on ? color : '#b9bfcf', boxShadow: on ? `0 0 24px ${color}` : 'none', transform: `scale(${on ? Math.min(1.1, pop(f, l![1])) : 1})` }} />;
      })}
    </>
  );
};

// ---------- sol1-pick ----------
const SolPick: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const ring = { 101: { at: L(0), color: VIO }, 9901: { at: L(0), color: VIO }, 7: { at: L(1), color: AMB }, 13: { at: L(1), color: AMB }, 27: { at: L(1), color: AMB }, 37: { at: L(1), color: AMB } };
  const f = useCurrentFrame();
  const names = ['seven', 'thirteen', 'twenty-seven', 'thirty-seven'];
  const partner = (n: number, i: number) => {
    const st = cue(scene, 1, names[i]);
    const sm = n === 7 && f >= L(2);
    return f < st ? null : (
      <div key={n} style={{ position: 'absolute', left: 470 + i * 200, top: 365, width: 170, height: 88, boxSizing: 'border-box', borderRadius: 999, background: '#fff', border: `${sm ? 8 : 4}px solid ${AMB}`, color: AMB, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.08, pop(f, st)) * (sm ? 1.08 : 1)})`, boxShadow: sm ? `0 0 34px ${AMB}` : '0 4px 14px rgba(30,40,80,0.10)' }}>{n}</div>
    );
  };
  return (
    <>
      <BlockTable rows={fullRows()} ring={ring} />
      <Chip x={470} y={190} start={L(0) + 6} color={VIO} size={56}>brings a 4</Chip>
      <Label x={470} y={275} start={L(1) + 4} size={56} weight={900} color={AMB}>brings a 3</Label>
      {[7, 13, 27, 37].map(partner)}
      <Label x={470} y={455} start={L(2)} size={52} color={AMB}>smallest ↑</Label>
      <Eq x={470} y={525} start={cue(scene, 2, 'one hundred one times')} tex={T`101 \times 7 = 707`} size={90} />
      <Eq x={470} y={630} start={L(3)} tex={T`\operatorname{lcm}(4, 6) = 12`} size={76} />
      <ChoiceRowA y={760} greenAt={end} scene={scene} />
      <Confetti x={1600} y={330} start={end} seed={21} />
      <Badge x={1600} y={330} value="707 A" start={end} />
      <Chime start={end} />
    </>
  );
};
const ChoiceRowA: React.FC<{ y: number; greenAt: number; scene: Scene }> = ({ y, greenAt }) => <ChoiceRow x={470} y={y} size={52} gap={290} greenAt={greenAt} />;

// ---------- sol2: the ladder ----------
const RUNG0 = 740;
const RP = 78;
const rungY = (k: number) => RUNG0 - (k - 1) * RP;
const Rung: React.FC<{ k: number; start: number; tex: string; color: string; fill?: boolean }> = ({ k, start, tex, color, fill }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: 430, top: rungY(k), width: 1000, height: 66, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${color}`, background: fill ? `${color}22` : '#fff', display: 'flex', alignItems: 'center', paddingLeft: 24, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={52} color={color === MUTE ? '#6c7690' : C.ink} />
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, p: string, n = 0) => cue(scene, i, p, n);
  const L2 = at(scene, 2);
  const L7 = at(scene, 7);
  return (
    <>
      <Label x={960} y={150} start={at(scene, 1)} size={56} weight={900} color={VIO} center>n &lt; 9901, so the 4 comes from 101</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g opacity={ease(f, L2, 14)} stroke="#b9bfcf" strokeWidth={10} strokeLinecap="round">
          <line x1={400} y1={rungY(7) - 14} x2={400} y2={rungY(1) + 80} />
          <line x1={1460} y1={rungY(7) - 14} x2={1460} y2={rungY(1) + 80} />
        </g>
      </svg>
      {[1, 2, 3, 4, 5, 6, 7].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 430, top: rungY(k), width: 1000, height: 66, boxSizing: 'border-box', borderRadius: 18, border: '4px dashed #d5d9e6', opacity: ease(f, L2 + k * 3, 8) }} />
      ))}
      <Rung k={1} start={a(3, 'one hundred one')} tex={T`101 \to 4`} color={VIO} />
      <Rung k={2} start={a(3, 'two hundred two')} tex={T`202 = 2 \times 101 \to 4`} color={VIO} />
      <Rung k={3} start={a(4, 'three hundred three')} tex={T`303 = 3 \times 101 \to \operatorname{lcm}(4, 1) = 4`} color={VIO} />
      <Rung k={4} start={a(5, 'four hundred four')} tex={T`404 = 4 \times 101 \to 4`} color={MUTE} />
      <Rung k={5} start={a(5, 'five hundred five')} tex={T`505 = 5 \times 101 \to 4`} color={MUTE} />
      <Rung k={6} start={a(5, 'six hundred six')} tex={T`606 = 6 \times 101 \to 4`} color={MUTE} />
      <Rung k={7} start={a(6, 'seven hundred seven')} tex={T`707 = 7 \times 101 \to \operatorname{lcm}(4, 6) = 12`} color={OK} fill />
      <Chip x={1480} y={rungY(7) - 12} start={L7 + 10} color={OK} size={48}>first rung<br />that works</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; end?: number; head: string; line: string; tagAt: number; tag2: string; work?: boolean }> = ({ x, y, start, end = INF, head, line, tagAt, tag2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 270, boxSizing: 'border-box', background: '#fff', borderRadius: 30, border: `6px solid ${NEU}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <div style={{ position: 'absolute', left: 30, top: 14 }}><Tex tex={head} size={54} /></div>
      <div style={{ position: 'absolute', left: 30, top: 100 }}><Tex tex={line} size={54} /></div>
      <div style={{ position: 'absolute', left: 30, top: 188, display: 'flex', gap: 18 }}>
        <span style={{ background: OK, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 48, fontWeight: 900, opacity: ease(f, tagAt, 8), whiteSpace: 'nowrap' }}>12, works</span>
        <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 48, fontWeight: 900, opacity: ease(f, tagAt + 24, 8), whiteSpace: 'nowrap' }}>{tag2}</span>
      </div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 5);
  const a = (i: number, p: string, n = 0) => cue(scene, i, p, n);
  const L1 = at(scene, 1), L2 = at(scene, 2), L4 = at(scene, 4);
  return (
    <>
      <Label x={960} y={400} start={4} end={L1} size={72} weight={900} color={VIO} center>every choice → a 12-digit block</Label>
      <TrapCard x={50} y={150} start={L1} end={L5} head={T`\text{B: } 1313 = 101 \times 13`} line={T`\operatorname{lcm}(4, 6) = 12`} tagAt={a(1, 'it works')} tag2="but bigger" />
      <TrapCard x={980} y={150} start={L2} end={L5} head={T`\text{C: } 2727 = 101 \times 27`} line={T`\operatorname{lcm}(4, 3) = 12`} tagAt={a(2, 'four and three')} tag2="but bigger" />
      <TrapCard x={980} y={440} start={L2 + 40} end={L5} head={T`\text{D: } 3737 = 101 \times 37`} line={T`\operatorname{lcm}(4, 3) = 12`} tagAt={a(2, 'four and three') + 20} tag2="but bigger" />
      <Chip x={980} y={730} start={at(scene, 3)} end={L5} color={RED} soft size={52}>both &gt; 707</Chip>
      <TrapCard x={50} y={440} start={L4} end={L5} head={T`\text{E: } 9901 \to 12 \text{ on its own}`} line={T`\text{no 101 needed}`} tagAt={a(4, 'it works')} tag2="biggest" />
      <Win from={L5} to={INF}>
        <Card x={160} y={150} w={1600} h={150} start={L5} color={RED} />
        <Eq x={960} y={185} start={L5} tex={T`101 \times 3 = 303\ ?`} size={84} center />
        <Strip x={200} y={420} prefix="1/3 = 0." pw={300} digits="33333" start={at(scene, 6, 0.05)} cell={56}
          blocks={[{ s: 0, len: 1, color: AMB, at: at(scene, 6, 0.1), label: '1' }]} />
        <Eq x={960} y={600} start={at(scene, 6, 0.4)} tex={T`\operatorname{lcm}(4, 1) = 4`} size={80} center />
        <Chip x={960} y={730} start={at(scene, 6, 0.7)} color={RED} size={56} center>303: only a 4-digit block ✗</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <VarQ scene={scene} />
);
const VarQ: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const t1 = pause ? 0 : at(scene, 1);
  const t2 = pause ? 0 : at(scene, 2);
  const t3 = pause ? 0 : at(scene, 3);
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 60, top: 260, width: 1440, whiteSpace: 'nowrap', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 600, lineHeight: 1.45 }}>
        Smallest <Tex tex="n" size={56} /> where <Tex tex={T`\dfrac{1}{n}`} size={56} /> has a block of exactly 10 digits?
      </div>
      <Eq x={100} y={430} start={t1} tex={T`9\,999\,999\,999 = 99\,999 \times 100\,001`} size={60} />
      <Eq x={100} y={540} start={t2} tex={T`99\,999 = 9 \times 41 \times 271`} size={60} />
      <Eq x={100} y={650} start={t3} tex={T`100\,001 = 11 \times 9091`} size={60} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarQ scene={scene} pause />
    <Countdown scene={scene} seconds={5} x={1620} y={640} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const a = (i: number, p: string, n = 0) => cue(scene, i, p, n);
  const rows: Row[] = [
    { n: 41, len: 5, at: a(0, 'forty-one') },
    { n: 271, len: 5, at: a(0, 'two hundred seventy-one') },
    { n: 11, len: 2, at: a(0, 'eleven') },
    { n: 9091, len: 10, at: at(scene, 3, 0.02) },
  ];
  return (
    <>
      <BlockTable rows={rows} x={50} y={170} tag={{ n: 9091, at: at(scene, 3, 0.1), text: 'bigger' }} />
      <Strip x={650} y={170} prefix="1/41 = 0." pw={350} digits={dig(41, 10)} start={rows[0].at} cell={52} blocks={[{ s: 0, len: 5, color: AMB, at: rows[0].at + 10, label: '5' }, { s: 5, len: 5, color: GRN, at: rows[0].at + 16 }]} />
      <Strip x={650} y={320} prefix="1/271 = 0." pw={350} digits={dig(271, 10)} start={rows[1].at} cell={52} blocks={[{ s: 0, len: 5, color: AMB, at: rows[1].at + 10, label: '5' }, { s: 5, len: 5, color: GRN, at: rows[1].at + 16 }]} />
      <Strip x={650} y={470} prefix="1/11 = 0." pw={350} digits={dig(11, 10)} start={rows[2].at} cell={52} blocks={[{ s: 0, len: 2, color: MUTE, at: rows[2].at + 10, label: '2' }]} />
      <Eq x={470} y={640} start={at(scene, 1)} tex={T`10 = \operatorname{lcm}(5, 2)`} size={72} />
      <Chip x={1100} y={650} start={a(1, 'the cheapest five')} color={AMB} soft size={52}>5 → 41</Chip>
      <Chip x={1400} y={650} start={a(1, 'the cheapest two')} color={MUTE} soft size={52}>2 → 11</Chip>
      <Eq x={470} y={745} start={at(scene, 2)} tex={T`41 \times 11 = 451`} size={72} />
      <Confetti x={1620} y={360} start={end} seed={9} />
      <Badge x={1620} y={360} value="451" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <Card x={160} y={150} w={1600} h={330} start={0} color={GRN} />
        <Label x={960} y={185} start={6} size={64} weight={900} color={GRN} center>strip the 2s and 5s</Label>
        <Label x={960} y={290} start={at(scene, 0, 0.4)} size={58} center>block = the fewest nines the rest of n divides</Label>
        <Card x={160} y={530} w={1600} h={260} start={L1} color={VIO} />
        <Eq x={960} y={565} start={L1} tex={T`\text{block}(a \times b) = \operatorname{lcm}(\text{block } a,\ \text{block } b)`} size={58} center />
        <Label x={960} y={690} start={L1 + 30} size={52} color={C.muted} center>when a, b share no factor</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-strip': SolStrip,
  'sol1-nines': SolNines,
  'sol1-table': SolTable,
  'sol1-lights': SolLights,
  'sol1-pick': SolPick,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 1/9901 strip with two 12-digit blocks and a small 1/n card. No 707, no choices.
export const Thumb: React.FC = () => {
  const cell = 52;
  const row = (s: string, color: string) => (
    <div style={{ display: 'flex' }}>
      {s.split('').map((d, i) => (
        <div key={i} style={{ width: cell - 4, height: 64, boxSizing: 'border-box', marginRight: 4, borderRadius: 10, border: `4px solid ${color}`, background: `${color}26`, fontSize: 42, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
      ))}
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: VIO }}>Beat</span>, <span key="b" style={{ color: VIO }}>9901?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
        <div style={{ fontSize: 60, fontWeight: 900 }}>1/9901 = 0.</div>
        {row('000100999899', VIO)}
        <svg width={cell * 12} height={34}><path d={`M 4 4 v 14 H ${cell * 12 - 8} v -14 M ${cell * 6} 18 v 12`} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" /></svg>
        {row('000100999899', GRN)}
        <div style={{ alignSelf: 'center', display: 'flex', alignItems: 'center', gap: 30, marginTop: 14 }}>
          <svg width={50} height={90}><line x1={25} y1={4} x2={25} y2={60} stroke={VIO} strokeWidth={12} strokeLinecap="round" /><polygon points="25,88 2,56 48,56" fill={VIO} /></svg>
          <div style={{ background: '#fff', border: `6px solid ${VIO}`, borderRadius: 26, padding: '6px 30px', fontSize: 64, fontWeight: 900, boxShadow: '0 8px 26px rgba(30,40,80,0.18)' }}>1/n, n = ?</div>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };

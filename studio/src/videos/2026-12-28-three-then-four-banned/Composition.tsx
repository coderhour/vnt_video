import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-then-four-banned';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const GRN = C.primary;
const NEU = '#e8eaf1';
const EDGE = '#cfd4e2';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken occurrence of word `tok` in line i (words.json, whisper-aligned). */
const wd = (s: Scene, i: number, tok: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === tok && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------- building blocks ----------
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `5px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

type Part = [string, number];
/** Maths parts on one baseline, each fading in at its own frame (a result shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF, gap = 4,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

// ---------- tiles (flat rounded number squares) ----------
const S = 104; // tile size in the solution scenes
const G = 16; // gap
type Sty = 'n' | 'v' | 'r' | 'g';
const STY: Record<Sty, { bg: string; bd: string; fg: string }> = {
  n: { bg: NEU, bd: EDGE, fg: C.ink },
  v: { bg: VT, bd: VIO, fg: VIO },
  r: { bg: '#fff', bd: RED, fg: RED },
  g: { bg: 'rgba(33,196,93,0.16)', bd: OK, fg: OK },
};
const Tile: React.FC<{ x: number; y: number; label: string; w?: number; h?: number; fs?: number; sty?: Sty; start?: number; end?: number; op?: number; dashed?: boolean }> = ({
  x, y, label, w = S, h = S, fs = 60, sty = 'n', start = 0, end = INF, op = 1, dashed = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const st = STY[sty];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: st.bg, border: `6px ${dashed ? 'dashed' : 'solid'} ${st.bd}`, color: st.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap', wordSpacing: '-0.08em', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * op, boxShadow: '0 4px 12px rgba(30,40,80,0.08)' }}>
      {label.split('').join(' ')}
    </div>
  );
};

/** Red underline joining a banned link, with a small cross. */
const Under: React.FC<{ x: number; w: number; y: number; start: number; end?: number }> = ({ x, w, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ height: 10, width: w * ease(f, start, 10), borderRadius: 5, background: RED }} />
      <div style={{ textAlign: 'center', color: RED, fontSize: 52, fontWeight: 900, lineHeight: 1, marginTop: 4, opacity: ease(f, start + 6, 8) }}>✗</div>
    </div>
  );
};

/** Counter chip ("5 tiles"). */
const Count: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => (
  <Chip x={x} y={y} start={start} end={end} color={VIO} soft size={52} center>{children}</Chip>
);

// ---------- the question card and the choices ----------
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; fa?: number; m1?: number; m2?: number }> = ({ x = 60, y, w, sz, fa = 0, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, fa, 10) }}>
      {mk(m1, <>The numbers <Tex tex="1, 2, 3, 4, 5, 6" size={sz} /> are arranged in a row</>)}. In how many arrangements is{' '}
      {mk(m2, <>no number immediately followed by the number that is <Tex tex="1" size={sz} /> larger</>)} (for example, <Tex tex="3" size={sz} /> directly followed by <Tex tex="4" size={sz} />)?
    </div>
  );
};
const CH = ['120', '265', '309', '310', '360'];
const OKI = 2; // C = 309
const LET = ['A', 'B', 'C', 'D', 'E'];
const Choices: React.FC<{ x: number; y: number; sz: number; start?: number; pulses?: number[]; okAt?: number; gap?: number }> = ({ x, y, sz, start = 0, pulses = [], okAt = INF, gap = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const ok = i === OKI && f >= okAt;
        const gp = ok ? Math.min(1.12, pop(f, okAt)) : 1;
        return (
          <div key={i} style={{ background: ok ? OK : C.card, color: ok ? '#fff' : C.ink, border: `4px solid ${ok ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: sz, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: ok ? '#fff' : VIO }}>{LET[i]}</span> {c}{ok ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// the five links, as chips
const LINKS = ['1→2', '2→3', '3→4', '4→5', '5→6'];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const IS = 150, IG = 22;
  const x0 = 960 - (6 * IS + 5 * IG) / 2;
  const stepAt = wd(scene, 0, 'right');
  return (
    <>
      {['4', '1', '6', '3', '5', '2'].map((l, i) => (
        <Tile key={i} x={x0 + i * (IS + IG)} y={430} w={IS} h={IS} fs={88} label={l} start={i * 3} />
      ))}
      <Tile x={960 - 112} y={270} label="3" sty="r" dashed start={stepAt} />
      <Tile x={960 + 8} y={270} label="4" sty="r" dashed start={stepAt + 4} />
      <Label x={960 + 190} y={268} start={stepAt + 12} size={96} color={RED} weight={900}>✗</Label>
      <Chip x={960} y={680} center start={wd(scene, 1, 'rows')} color={VIO} soft size={64}>rows that pass: ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const TS = 84, TG = 14;
  const x0 = 960 - (6 * TS + 5 * TG) / 2;
  const EX = 110, EG = 16;
  const ex0 = 960 - (2 * EX + EG) / 2;
  const exAt = wd(scene, 3, 'three');
  const pulses = [wd(scene, 4, 'one'), wd(scene, 4, 'sixty-five'), wd(scene, 4, 'nine'), wd(scene, 4, 'ten'), wd(scene, 4, 'sixty')];
  return (
    <>
      {['4', '1', '6', '3', '5', '2'].map((l, i) => (
        <Tile key={i} x={x0 + i * (TS + TG)} y={110} w={TS} h={TS} fs={52} label={l} />
      ))}
      <QCard y={222} w={1800} sz={52} fa={8} m1={wd(scene, 1, 'numbers')} m2={wd(scene, 2, 'no')} />
      <Choices x={335} y={540} sz={58} start={14} pulses={pulses} />
      {['3', '4'].map((l, i) => (
        <Tile key={l} x={ex0 + i * (EX + EG)} y={690} w={EX} h={EX} fs={64} label={l} start={exAt + i * 3} sty="r" />
      ))}
      <Under x={ex0} w={2 * EX + EG} y={690 + EX + 6} start={wd(scene, 3, 'four')} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const starts = [wd(scene, 0, 'one'), wd(scene, 0, 'two', 1), wd(scene, 0, 'so'), wd(scene, 0, 'up'), wd(scene, 0, 'five')];
  return (
    <>
      <QCard y={125} w={1800} sz={48} />
      {LINKS.map((l, i) => (
        <Chip key={i} x={960 + (i - 2) * 290} y={390} center start={starts[i]} color={RED} soft size={60}>{l}</Chip>
      ))}
      <Label x={960} y={492} start={starts[0] + 10} size={52} color={RED}>forbidden: a number followed by the next one</Label>
      <Chip x={660} y={580} center start={wd(scene, 1, 'five')} color={RED} size={60}>5 links to avoid</Chip>
      <Chip x={1260} y={580} center start={wd(scene, 1, 'going')} color={OK} size={60}>4→3 is fine ✓</Chip>
      <Choices x={373} y={715} sz={54} />
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} w={1280} sz={48} />
    <Choices x={60} y={600} sz={48} gap={14} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarCard: React.FC<{ y: number; w: number; sz: number; start?: number }> = ({ y, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, start, 10) }}>
      Arrangements of <Tex tex="1, 2, 3, 4, 5, 6" size={sz} /> where no <span style={{ color: VIO }}>odd</span> number is immediately followed by the number <Tex tex="1" size={sz} /> larger
    </div>
  );
};
const VLINKS = ['1→2', '3→4', '5→6'];

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard y={170} w={1280} sz={52} />
    {VLINKS.map((l, i) => (
      <Chip key={i} x={80 + i * 300} y={500} start={0} color={RED} soft size={52}>{l}</Chip>
    ))}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: glue ----------
const GlueScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const TY = 170;
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const x0 = 960 - (6 * S + 5 * G) / 2;
  const gl = ease(f, wd(scene, 1, 'glue', 0, 4), 24); // 3 and 4 slide together
  const merged = f >= wd(scene, 1, 'glue', 0, 4) + 26;
  // after the merge: items 1, 2, g, 5, 6 (widths S, S, 2S, S, S)
  type It = { id: string; label: string; w: number };
  const items: It[] = [{ id: 'a', label: '1', w: S }, { id: 'b', label: '2', w: S }, { id: 'g', label: '34', w: 2 * S }, { id: 'c', label: '5', w: S }, { id: 'd', label: '6', w: S }];
  const orders = [['a', 'b', 'g', 'c', 'd'], ['a', 'b', 'c', 'g', 'd'], ['b', 'a', 'c', 'g', 'd'], ['b', 'a', 'c', 'd', 'g']];
  const xs = orders.map((o) => {
    let x = x0;
    const m: Record<string, number> = {};
    o.forEach((id) => {
      m[id] = x;
      x += items.find((t) => t.id === id)!.w + G;
    });
    return m;
  });
  const sw = [wd(scene, 2, 'arrange', 0, 4), wd(scene, 2, 'arrange', 0, 34), wd(scene, 2, 'arrange', 0, 64)];
  const posOf = (id: string): [number, number] => {
    let k = 0;
    for (let i = 0; i < 3; i++) if (f >= sw[i]) k = i + 1;
    if (k === 0) return [xs[0][id], TY];
    const pp = ease(f, sw[k - 1], 22);
    const a = xs[k - 1][id], b = xs[k][id];
    const lift = a === b ? 0 : (b > a ? -1 : 1) * 66 * Math.sin(Math.PI * pp);
    return [lerp(a, b, pp), TY + lift];
  };
  const six = [wd(scene, 0, 'six'), wd(scene, 0, 'seven')];
  const linkStarts = [wd(scene, 3, 'every'), 0, 0, 0, 0].map((s, i) => s + i * 8);
  const CW = 230, CG = 36;
  const cx0 = 960 - (5 * CW + 4 * CG) / 2;
  return (
    <>
      {f < L1 + 1 && [1, 2, 3, 4, 5, 6].map((n, i) => <Tile key={n} x={x0 + i * (S + G)} y={TY} label={String(n)} start={i * 2} />)}
      {f >= L1 + 1 && f < L2 && !merged && (
        <>
          {[1, 2].map((n, i) => <Tile key={n} x={x0 + i * (S + G)} y={TY} label={String(n)} />)}
          <Tile x={x0 + 2 * (S + G)} y={TY} label="3" sty={gl > 0.3 ? 'v' : 'n'} />
          <Tile x={lerp(x0 + 3 * (S + G), x0 + 3 * S + 2 * G, gl)} y={TY} label="4" sty={gl > 0.3 ? 'v' : 'n'} />
          <Tile x={lerp(x0 + 4 * (S + G), x0 + 4 * (S + G) - G, gl)} y={TY} label="5" />
          <Tile x={lerp(x0 + 5 * (S + G), x0 + 5 * (S + G) - G, gl)} y={TY} label="6" />
        </>
      )}
      {f >= L2 && f < INF && (
        <>
          {items.map((it) => {
            const [x, y] = posOf(it.id);
            return <Tile key={it.id} x={x} y={y} w={it.w} label={it.label} sty={it.id === 'g' ? 'v' : 'n'} />;
          })}
        </>
      )}
      {f >= L1 + 1 && f < L2 && merged && (
        <>
          <Tile x={x0} y={TY} label="1" /><Tile x={x0 + S + G} y={TY} label="2" />
          <Tile x={x0 + 2 * (S + G)} y={TY} w={2 * S} label="34" sty="v" />
          <Tile x={x0 + 4 * S + 3 * G} y={TY} label="5" /><Tile x={x0 + 5 * S + 4 * G} y={TY} label="6" />
        </>
      )}
      <Count x={1500} y={TY + 20} start={wd(scene, 2, 'five')} end={INF}>5 tiles</Count>

      <Win from={0} to={L2}>
        <EqSplit x={960} y={330} center size={84} parts={[[T`6! =\;`, six[0]], [T`720`, six[1]]]} />
        <Chip x={960} y={500} center start={wd(scene, 0, 'subtract')} color={RED} size={56}>− bad ones</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={960} y={330} center size={84} parts={[[T`5! =\;`, wd(scene, 2, 'five', 1)], [T`120`, wd(scene, 2, 'one')]]} />
      </Win>
      <Win from={L3}>
        {LINKS.map((l, i) => (
          <Chip key={i} x={cx0 + i * (CW + CG) + CW / 2} y={360} center start={linkStarts[i]} color={RED} soft size={52}>{l}</Chip>
        ))}
        {LINKS.map((l, i) => (
          <Label key={l} x={cx0 + i * (CW + CG) + CW / 2} y={455} start={wd(scene, 3, 'one') + i * 6} size={60} weight={900}>120</Label>
        ))}
        <EqSplit x={960} y={590} center size={84} parts={[[T`5 \;\times\;`, wd(scene, 3, 'five')], [T`120`, wd(scene, 3, 'one')], [T`{}= 600`, wd(scene, 3, 'six')]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: overlaps ----------
const Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const row = ['6', '2', '1', '3', '4', '5'];
  const x0 = 960 - (6 * S + 5 * G) / 2;
  const TY = 160;
  const pairs: [number, number][] = [];
  for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) pairs.push([a, b]);
  const gs = wd(scene, 1, 'every');
  const stepE = (wd(scene, 1, 'ten') - gs) / 10;
  const ex = (cx: number, labels: [string, number, 'v' | 'n'][], start: number, title: string, fourAt: number) => {
    const total = labels.reduce((s, [, w]) => s + w + G, -G);
    let x = cx - total / 2;
    return (
      <>
        <Label x={cx} y={300} start={start} size={52} weight={900}>{title}</Label>
        {labels.map(([l, w, st], i) => {
          const el = <Tile key={i} x={x} y={400} w={w} label={l} sty={st} start={start + 4 + i * 4} />;
          x += w + G;
          return el;
        })}
        <Count x={cx} y={560} start={fourAt}>4 tiles</Count>
      </>
    );
  };
  return (
    <>
      <Win from={0} to={L3}>
        {row.map((l, i) => <Tile key={i} x={x0 + i * (S + G)} y={TY} label={l} start={i * 2} sty={f >= wd(scene, 0, 'three') && ['3', '4', '5'].includes(l) ? 'r' : 'n'} />)}
        <Under x={x0 + 3 * (S + G)} w={2 * S + G} y={TY + S + 6} start={wd(scene, 0, 'four')} end={gs} />
        <Under x={x0 + 4 * (S + G)} w={2 * S + G} y={TY + S + 6} start={wd(scene, 0, 'five')} end={gs} />
        <Chip x={1450} y={TY + 14} start={wd(scene, 0, 'twice')} color={RED} size={60}>×2</Chip>
      </Win>

      <Win from={L1 - 2} to={L2}>
        {pairs.map(([a, b], k) => (
          <Chip key={k} x={150 + Math.floor(k / 5) * 760} y={290 + (k % 5) * 102} start={Math.round(gs + k * stepE)} color={VIO} soft size={48}>
            {LINKS[a]} + {LINKS[b]}
          </Chip>
        ))}
        <Label x={1620} y={430} start={wd(scene, 1, 'ten')} size={80} weight={900} color={VIO}>10 ways</Label>
        <Label x={1620} y={540} start={wd(scene, 1, 'choose')} size={52} weight={800} color={C.muted}>choose 2 of 5</Label>
      </Win>

      <Win from={L2} to={L3}>
        {ex(480, [['345', 3 * S + 2 * G, 'v'], ['1', S, 'n'], ['2', S, 'n'], ['6', S, 'n']], wd(scene, 2, 'each'), '3→4 + 4→5', wd(scene, 2, 'four'))}
        {ex(1440, [['12', 2 * S + G, 'v'], ['45', 2 * S + G, 'v'], ['3', S, 'n'], ['6', S, 'n']], wd(scene, 2, 'that'), '1→2 + 4→5', wd(scene, 2, 'four') + 6)}
      </Win>

      <Win from={L3}>
        <EqSplit x={960} y={230} center size={84} parts={[[T`4! =\;`, wd(scene, 3, 'four')], [T`24`, wd(scene, 3, 'twenty-four')]]} />
        <EqSplit x={960} y={400} center size={84} parts={[[T`10 \;\times\;`, wd(scene, 3, 'ten')], [T`24`, wd(scene, 3, 'twenty-four', 1)], [T`{}= 240`, wd(scene, 3, 'two')]]} lastColor={OK} />
        <Chip x={960} y={580} center start={wd(scene, 3, 'add')} color={OK} size={64}>+ add back</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: the pattern table ----------
const More: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const cols = [260, 620, 880, 1190, 1510, 1740];
  const heads = ['links forced', 'choices', 'tiles', 'orders each', 'total', 'sign'];
  const RY = (r: number) => 250 + r * 82;
  const rows: { cells: string[]; at: number[]; neg: boolean }[] = [
    { cells: ['1', '5', '5', '120', '600', '−'], at: [L2 + 6, L2 + 6, L2 + 6, L2 + 6, L2 + 6, L2 + 6], neg: true },
    { cells: ['2', '10', '4', '24', '240', '+'], at: [L2 + 10, L2 + 10, L2 + 10, L2 + 10, L2 + 10, L2 + 10], neg: false },
    { cells: ['3', '10', '3', '6', '60', '−'], at: [wd(scene, 2, 'three'), wd(scene, 2, 'ten'), wd(scene, 2, 'three', 1), wd(scene, 2, 'six'), wd(scene, 2, 'sixty'), wd(scene, 2, 'subtract')], neg: true },
    { cells: ['4', '5', '2', '2', '10', '+'], at: [wd(scene, 3, 'four'), wd(scene, 3, 'five'), wd(scene, 3, 'two'), wd(scene, 3, 'two', 1), wd(scene, 3, 'ten'), wd(scene, 3, 'add')], neg: false },
    { cells: ['5', '1', '1', '1', '1', '−'], at: [wd(scene, 4, 'five'), wd(scene, 4, 'everything'), wd(scene, 4, 'one'), wd(scene, 4, 'one', 1), wd(scene, 4, 'one', 2), wd(scene, 4, 'subtract')], neg: true },
  ];
  const cur = f >= L4 ? 4 : f >= L3 ? 3 : f >= L2 ? 2 : -1;
  const RS = 104, RG = 16, rx0 = 960 - (6 * RS + 5 * RG) / 2;
  const row = ['6', '2', '3', '4', '5', '1'];
  const lk = [wd(scene, 0, 'links'), wd(scene, 0, 'links') + 8, wd(scene, 0, 'links') + 16];
  const tally = ['2→3', '3→4', '4→5'];
  const pairs = ['2→3 + 3→4', '2→3 + 4→5', '3→4 + 4→5'];
  return (
    <>
      <Win from={0} to={L2}>
        {row.map((l, i) => <Tile key={i} x={rx0 + i * (RS + RG)} y={130} label={l} start={i * 2} sty={i >= 1 && i <= 4 && f >= lk[0] ? 'r' : 'n'} />)}
        {[0, 1, 2].map((i) => <Under key={i} x={rx0 + (i + 1) * (RS + RG)} w={2 * RS + RG} y={130 + RS + 6 + i * 70} start={lk[i]} />)}
        {tally.map((l, i) => <Chip key={l} x={150 + i * 600} y={486} start={wd(scene, 0, 'subtracted') + i * 12} color={RED} size={52}>−1 · {l}</Chip>)}
        {pairs.map((l, i) => <Chip key={l} x={150 + i * 600} y={590} start={wd(scene, 0, 'added') + i * 12} color={OK} size={52}>+1 · {l}</Chip>)}
        <EqSplit x={150} y={690} size={84} parts={[[T`1 - 3 + 3 = 1`, wd(scene, 1, 'so')]]} />
        <Chip x={800} y={710} start={wd(scene, 1, 'still')} color={VIO} soft size={52}>still counted</Chip>
        <Chip x={1240} y={710} start={wd(scene, 1, 'subtract')} color={RED} size={60}>− again</Chip>
      </Win>
      <Win from={L2}>
      {heads.map((h, i) => (
        <Label key={h} x={cols[i]} y={150} start={L2} size={50} weight={900} color={C.muted}>{h}</Label>
      ))}
      <div style={{ position: 'absolute', left: 90, top: 232, width: 1740, height: 5, borderRadius: 3, background: EDGE }} />
      {cur >= 0 && <div style={{ position: 'absolute', left: 90, top: RY(cur) - 8, width: 1740, height: 82, borderRadius: 24, background: VT, border: `4px solid ${VIO}` }} />}
      {rows.map((r, ri) =>
        r.cells.map((c, ci) => {
          if (f < r.at[ci]) return null;
          const color = ci === 5 ? (r.neg ? RED : OK) : C.ink;
          return (
            <div key={`${ri}-${ci}`} style={{ position: 'absolute', left: cols[ci] - 150, width: 300, top: RY(ri), textAlign: 'center', fontSize: ci === 5 ? 68 : 56, fontWeight: 900, color, lineHeight: 1.1, opacity: ease(f, r.at[ci], 8) * (ri < 2 ? 0.55 : 1) }}>
              {c}
            </div>
          );
        }),
      )}
      <Tile x={960 - 190} y={720} w={380} h={98} fs={62} label="123456" sty="v" start={wd(scene, 4, 'one')} />
      </Win>
    </>
  );
};

// ---------- solution 1: the total ----------
const Total: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const nine = wd(scene, 2, 'three');
  return (
    <>
      <EqSplit x={960} y={170} center size={84} parts={[
        [T`720`, wd(scene, 0, 'seven')], [T`{}- 600`, wd(scene, 0, 'minus')], [T`{}+ 240`, wd(scene, 0, 'plus')],
        [T`{}- 60`, wd(scene, 0, 'minus', 1)], [T`{}+ 10`, wd(scene, 0, 'plus', 1)], [T`{}- 1`, wd(scene, 0, 'minus', 2)],
      ]} />
      <EqSplit x={960} y={340} center size={104} parts={[[T`{}=\;?`, wd(scene, 1, 'orderings')]]} end={nine - 2} />
      <EqSplit x={960} y={340} center size={104} parts={[[T`{}= 309`, nine]]} lastColor={OK} />
      <Choices x={310} y={600} sz={64} okAt={wd(scene, 2, 'choice')} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L1 + L2}</div>
    </>
  );
};

// ---------- solution 2: erase the six ----------
const Erase: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const TY = 300;
  const x6 = (i: number) => 960 - (6 * S + 5 * G) / 2 + i * (S + G);
  const x5 = (i: number) => 960 - (5 * S + 4 * G) / 2 + i * (S + G);
  // example 3 6 4 1 5 2 (slots 0..5) -> without the 6: 3 4 1 5 2
  const ex: [string, number, number][] = [['3', 0, 0], ['4', 2, 1], ['1', 3, 2], ['5', 4, 3], ['2', 5, 4]];
  const p1 = ease(f, wd(scene, 1, 'erase'), 26); // the 6 leaves, the others close up
  const q = ease(f, wd(scene, 4, 'six'), 26); // the 6 drops back into 3 _ 4
  const x04 = (a: number, b: number, p: number) => lerp(x6(a), x5(b), p);
  // case one row 2 5 1 4 3 and its slots
  const c0 = 960 - (5 * S + 4 * G) / 2;
  const CY = 330;
  const slotX = (k: number) => c0 + k * (S + G) - G / 2;
  const sixAt = wd(scene, 2, 'six', 1);
  // glued row 34 1 5 2 (slots after the merge)
  const g = ease(f, wd(scene, 5, 'glue', 0, 4), 24);
  const w4 = 5 * S + 3 * G;
  const y0 = 960 - w4 / 2;
  const gx = [y0, y0 + 2 * S + G, y0 + 3 * S + 2 * G, y0 + 4 * S + 3 * G]; // 34, 1, 5, 2 after the glue
  return (
    <>
      {/* L0 + L1: the good row, the 6 leaves, 3 and 4 meet */}
      <Win from={0} to={L2}>
        <Label x={960} y={130} start={4} end={L1} size={54} weight={900}>a good ordering of 1 to 6</Label>
        {ex.map(([l, a, b]) => (
          <Tile key={l} x={x04(a, b, p1)} y={TY} label={l} sty={f >= L1 && (l === '3' || l === '4') && p1 > 0.9 ? 'r' : 'n'} />
        ))}
        <Tile x={x6(1)} y={TY - 110 * p1} label="6" sty="v" op={1 - 0.6 * p1} dashed={p1 > 0.5} />
        <Chip x={960} y={520} center start={wd(scene, 0, 'any')} color={OK} soft size={52} end={L1}>no banned link ✓</Chip>
        <Under x={x5(0)} w={2 * S + G} y={TY + S + 6} start={wd(scene, 1, 'meet')} />
        <Chip x={960} y={640} center start={wd(scene, 1, 'at')} color={RED} size={60}>at most 1 banned link</Chip>
      </Win>

      {/* L2 + L3: case one */}
      <Win from={L2} to={L4}>
        <Chip x={60} y={140} start={wd(scene, 2, 'case')} color={VIO} size={60}>Case one</Chip>
        {['2', '5', '1', '4', '3'].map((l, i) => <Tile key={l} x={c0 + i * (S + G)} y={CY} label={l} start={wd(scene, 2, 'nothing')} />)}
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const st = sixAt + k * 5;
          const bad = k === 2 && f >= wd(scene, 2, 'except');
          return (
            <div key={k}>
              <div style={{ position: 'absolute', left: slotX(k) - 18, top: CY + S + 36, width: 36, height: 36, borderRadius: '50%', background: bad ? RED : VIO, opacity: f >= st ? 1 : 0, transform: `scale(${f >= st ? pop(f, st) : 0})` }} />
              {bad && <div style={{ position: 'absolute', left: slotX(k) - 30, top: CY + S + 82, width: 60, textAlign: 'center', color: RED, fontSize: 56, fontWeight: 900, opacity: ease(f, wd(scene, 2, 'except'), 8) }}>✗</div>}
            </div>
          );
        })}
        <Count x={1500} y={CY + 10} start={sixAt}>6 spots</Count>
        <EqSplit x={960} y={600} center size={60} parts={[[T`\text{each good row of } 1\text{–}5`, wd(scene, 3, 'each')], [T`\;\to\; 5 \text{ good rows of } 1\text{–}6`, wd(scene, 3, 'gives')]]} />
      </Win>

      {/* L4 + L5: case two */}
      <Win from={L4} to={INF}>
        <Chip x={60} y={140} start={wd(scene, 4, 'case')} color={VIO} size={60}>Case two</Chip>
        {f < L5 && (
          <>
            {ex.map(([l, a, b]) => (
              <Tile key={l} x={x04(a, b, 1 - q)} y={TY} label={l} sty={(l === '3' || l === '4') && q < 0.5 ? 'r' : 'n'} />
            ))}
            <Tile x={x6(1)} y={TY - 110 * (1 - q)} label="6" sty="v" op={0.4 + 0.6 * q} />
            <Under x={x5(0)} w={2 * S + G} y={TY + S + 6} start={L4 + 2} end={wd(scene, 4, 'six') + 20} />
            <Chip x={960} y={500} center start={wd(scene, 4, 'splitting')} color={VIO} soft size={52}>the 6 splits the link 3→4</Chip>
          </>
        )}
        {f >= L5 && (
          <>
            <Tile x={lerp(x5(0), gx[0], g)} y={TY} w={g > 0.98 ? 2 * S : S} label={g > 0.98 ? '34' : '3'} sty={g > 0.3 ? 'v' : 'n'} />
            {g <= 0.98 && <Tile x={lerp(x5(1), gx[0] + S, g)} y={TY} label="4" sty={g > 0.3 ? 'v' : 'n'} />}
            <Tile x={lerp(x5(2), gx[1], g)} y={TY} label="1" />
            <Tile x={lerp(x5(3), gx[2], g)} y={TY} label="5" />
            <Tile x={lerp(x5(4), gx[3], g)} y={TY} label="2" />
            <Label x={960} y={440} start={wd(scene, 5, 'ordering')} size={52} weight={900} color={VIO}>a good row of 4 tiles</Label>
            {LINKS.slice(0, 4).map((l, i) => (
              <Chip key={l} x={960 + (i - 1.5) * 420} y={530} center start={wd(scene, 5, 'four', 1) + i * 4} color={VIO} soft size={56}>{l}</Chip>
            ))}
            <Label x={960} y={680} start={wd(scene, 5, 'pairs')} size={64} weight={900}>4 pairs to choose</Label>
          </>
        )}
      </Win>
    </>
  );
};

// ---------- solution 2: build up ----------
const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const ry = [190, 370, 480, 590, 700];
  const lad: [string, string, number][] = [
    ['G(2) =', '1', wd(scene, 1, 'one')],
    ['G(3) =', '3', wd(scene, 1, 'three', 1)],
    ['G(4) =', '11', wd(scene, 2, 'eleven')],
    ['G(5) =', '53', wd(scene, 3, 'fifty-three')],
    ['G(6) =', '309', wd(scene, 5, 'three')],
  ];
  const miniS = 72;
  const mini = (labels: string[], x: number, y: number, st: number) =>
    labels.map((l, i) => <Tile key={i} x={x + i * (miniS + 8)} y={y} w={miniS} h={miniS} fs={48} label={l} start={st + i * 2} />);
  return (
    <>
      <Label x={960} y={118} start={0} size={48} weight={800} color={C.muted} center={false}>G(n) = good orderings of 1…n</Label>
      <EqSplit x={60} y={ry[0]} size={60} parts={[[T`G(6) =\;`, wd(scene, 0, 'good')], [T`5 \times G(5)`, wd(scene, 0, 'five')], [T`{}+ 4 \times G(4)`, wd(scene, 0, 'plus')]]} />
      <Label x={270} y={266} start={wd(scene, 0, 'five')} size={48} weight={800} color={C.muted} center={false}>spots</Label>
      <Label x={630} y={266} start={wd(scene, 0, 'plus')} size={48} weight={800} color={C.muted} center={false}>pairs</Label>
      <Win from={wd(scene, 1, 'two')} to={L2}>
        <Label x={60} y={330} start={wd(scene, 1, 'two')} size={52} weight={900} color={VIO} center={false}>same rule at every size</Label>
        <Label x={60} y={420} start={wd(scene, 1, 'two')} size={52} center={false}>G(2):</Label>
        {mini(['2', '1'], 280, 412, wd(scene, 1, 'two') + 6)}
        <Label x={60} y={530} start={wd(scene, 1, 'three')} size={52} center={false}>G(3):</Label>
        {mini(['1', '3', '2'], 280, 522, wd(scene, 1, 'three'))}
        {mini(['2', '1', '3'], 570, 522, wd(scene, 1, 'three') + 8)}
        {mini(['3', '2', '1'], 860, 522, wd(scene, 1, 'three') + 16)}
      </Win>
      <EqSplit x={60} y={ry[1]} size={60} parts={[[T`G(4) =\; 3 \times 3`, wd(scene, 2, 'three')], [T`{}+ 2 \times 1`, wd(scene, 2, 'two')], [T`{}= 11`, wd(scene, 2, 'eleven')]]} lastColor={VIO} />
      <EqSplit x={60} y={ry[2]} size={60} parts={[[T`G(5) =\; 4 \times 11`, wd(scene, 3, 'four')], [T`{}+ 3 \times 3`, wd(scene, 3, 'three')], [T`{}= 53`, wd(scene, 3, 'fifty-three')]]} lastColor={VIO} />
      <EqSplit x={60} y={ry[3]} size={60} parts={[[T`G(6) =\; 5 \times 53`, wd(scene, 4, 'five')], [T`{}+ 4 \times 11`, wd(scene, 4, 'four')]]} />
      <EqSplit x={60} y={ry[4]} size={60} parts={[[T`G(6) =\; 265`, wd(scene, 4, 'two')], [T`{}+ 44`, wd(scene, 4, 'forty-four')], [T`{}= 309`, wd(scene, 5, 'three')]]} lastColor={OK} />
      {lad.map(([a, b, st], i) => (
        <div key={a} style={{ position: 'absolute', left: 1280, top: 220 + i * 90, display: 'flex', gap: 18, alignItems: 'center', opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 14}px)` }}>
          <Tex tex={a} size={64} />
          <Tex tex={b} size={i === 4 ? 76 : 64} color={i === 4 ? OK : VIO} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 1150, top: 690, width: 680, boxSizing: 'border-box', textAlign: 'center', border: `5px solid ${VIO}`, borderRadius: 40, background: '#fff', color: VIO, padding: '8px 24px', fontSize: 48, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, wd(scene, 6, 'pick'), 10) }}>
        Numbers grow?<br />One quick step per size
      </div>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; h: number; start: number; letter: string; value: string; vAt: number; dim: number; children: React.ReactNode }> = ({ x, y, h, start, letter, value, vAt, dim, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim, transform: `scale(${0.92 + 0.08 * pop(f, start)})` }}>
      <div style={{ position: 'absolute', left: 28, top: 20, display: 'flex', alignItems: 'center', gap: 18, fontSize: 64, fontWeight: 900, opacity: ease(f, vAt, 6) }}>
        <span style={{ color: VIO }}>{letter}</span>
        <span style={{ position: 'relative', color: RED }}>
          {value}
          <span style={{ position: 'absolute', left: -8, right: -8, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-6deg)' }} />
        </span>
        <span style={{ color: RED }}>✗</span>
      </div>
      <div style={{ position: 'absolute', left: 28, top: 100, right: 20, bottom: 0 }}>{children}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const txt = (s: string, st: number, y: number, end = INF) => (
    <div style={{ position: 'absolute', left: 0, top: y, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, st, 8) * (1 - ease(f, end - 6, 6)) }}>{s}</div>
  );
  const tex = (tx: string, sz: number, st: number, y: number, end = INF, color?: string) => (
    <EqSplit x={0} y={y} size={sz} parts={[[tx, st]]} end={end} lastColor={color} />
  );
  const PS = 66, PG = 10, p0 = 0;
  const own = ['2', '3', '4', '5', '6', '1'];
  const a4 = wd(scene, 4, 'where');
  return (
    <>
      <TrapCard x={50} y={120} h={330} start={wd(scene, 0, 'choice')} letter="A" value="120" vAt={wd(scene, 0, 'one')} dim={f >= L(2) ? 0.6 : 1}>
        <EqSplit x={0} y={0} size={64} parts={[[T`720`, wd(scene, 0, 'seven')], [T`{}- 600`, wd(scene, 0, 'minus')], [T`{}= 120`, wd(scene, 0, 'hundred', 2)]]} />
        {txt('stops after step 1', wd(scene, 1, 'stops'), 76)}
        {txt('overlaps never fixed', wd(scene, 1, 'overlaps'), 136)}
      </TrapCard>
      <TrapCard x={990} y={120} h={330} start={wd(scene, 2, 'choice')} letter="D" value="310" vAt={wd(scene, 2, 'three')} dim={f >= L(3) ? 0.6 : 1}>
        {txt('forgot the last − 1', wd(scene, 2, 'forgets'), 0)}
        <EqSplit x={0} y={62} size={60} parts={[[T`720 - \cdots + 10 = 310`, wd(scene, 2, 'forgets', 0, 10)]]} />
        <Tile x={0} y={140} w={320} h={64} fs={48} label="123456" sty="v" start={wd(scene, 2, 'one')} />
      </TrapCard>
      <TrapCard x={50} y={460} h={360} start={wd(scene, 3, 'choice')} letter="B" value="265" vAt={wd(scene, 3, 'two')} dim={f >= L(5) ? 0.6 : 1}>
        {txt('case one only', wd(scene, 3, 'case'), 0, L(4))}
        {tex(T`5 \times 53 = 265`, 64, wd(scene, 3, 'alone'), 68, L(4))}
        {txt('+ 44 missing', wd(scene, 3, 'second'), 150, L(4))}
        {txt('no number in its own place', a4, 0)}
        <div style={{ position: 'absolute', left: 0, top: 70, opacity: ease(f, a4 + 6, 8) }}>
          {own.map((_, i) => <div key={i} style={{ position: 'absolute', left: i * (PS + PG), width: PS, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{i + 1}</div>)}
        </div>
        {own.map((l, i) => <Tile key={i} x={p0 + i * (PS + PG)} y={135} w={PS} h={PS} fs={48} label={l} sty={i < 5 ? 'r' : 'n'} start={a4 + 6} />)}
        <Chip x={400} y={-84} start={wd(scene, 4, "that's")} color={VIO} soft size={48}>a different rule</Chip>
      </TrapCard>
      <TrapCard x={990} y={460} h={360} start={wd(scene, 5, 'choice')} letter="E" value="360" vAt={wd(scene, 5, 'three')} dim={1}>
        {txt('half of all the rows', wd(scene, 5, 'half'), -6)}
        {tex(T`720 \div 2 = 360`, 60, wd(scene, 5, 'half', 0, 8), 54)}
        <div style={{ position: 'absolute', left: 0, top: 137, width: 690, height: 24, display: 'flex', opacity: ease(f, wd(scene, 5, 'half', 0, 18), 8) }}>
          <div style={{ flex: 1, background: 'rgba(33,196,93,0.45)', borderRadius: '15px 0 0 15px', borderRight: '3px solid #fff' }} />
          <div style={{ flex: 1, background: 'rgba(239,67,67,0.45)', borderRadius: '0 15px 15px 0' }} />
        </div>
        <div style={{ position: 'absolute', left: 712, top: 104, fontSize: 56, lineHeight: 1.4, fontWeight: 900, color: RED, opacity: ease(f, wd(scene, 5, 'nothing'), 8) }}>?</div>
        {tex(T`720 - 600 + 240 = 360`, 56, wd(scene, 6, 'stopping'), 160)}
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const starts = [wd(scene, 1, 'one'), wd(scene, 1, 'three'), wd(scene, 1, 'five')];
  const x0 = 960 - (6 * S + 5 * G) / 2;
  const odd = wd(scene, 0, 'odd');
  return (
    <>
      <VarCard y={150} w={1800} sz={50} start={wd(scene, 0, 'your')} />
      {[1, 2, 3, 4, 5, 6].map((n, i) => (
        <Tile key={n} x={x0 + i * (S + G)} y={390} label={String(n)} start={i * 2} sty={n % 2 === 1 ? 'v' : 'n'} />
      ))}
      {VLINKS.map((l, i) => (
        <Chip key={l} x={960 + (i - 1) * 460} y={540} center start={starts[i]} color={RED} soft size={64}>{l}</Chip>
      ))}
      <Label x={960} y={700} start={wd(scene, 1, 'how')} size={64} weight={900}>How many orderings avoid all 3?</Label>
      <div style={{ display: 'none' }}>{odd}</div>
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const base = (i: number) => 960 - (6 * S + 5 * G) / 2 + i * (S + G);
  const gx = (k: number) => 960 - (6 * S + 2 * G) / 2 + k * (2 * S + G);
  const gAt = wd(scene, 0, 'gluing', 0, 4);
  const g = ease(f, gAt, 24);
  const glued = g > 0.98;
  const rowOf = (labels: [string, number, 'v' | 'n'][], y: number, start: number) => {
    const total = labels.reduce((s, [, w]) => s + w + G, -G);
    let x = 960 - total / 2 - 200;
    return labels.map(([l, w, st], i) => {
      const el = <Tile key={i} x={x} y={y} w={w} label={l} sty={st} start={start + i * 3} />;
      x += w + G;
      return el;
    });
  };
  const end = lineEnd(scene, 4);
  const Z = 2 * S + G;
  return (
    <>
      <Win from={0} to={L1}>
        {[0, 1, 2].map((k) => (
          <Chip key={k} x={[736, 960, 1184][k]} y={330} center start={wd(scene, 0, 'three') + k * 8} color={RED} soft size={52}>{VLINKS[k]}</Chip>
        ))}
        {[0, 1, 2].map((k) => {
          const a = String(2 * k + 1), b = String(2 * k + 2);
          if (glued) return <Tile key={k} x={gx(k)} y={150} w={2 * S} label={a + b} sty="v" />;
          return (
            <span key={k}>
              <Tile x={lerp(base(2 * k), gx(k), g)} y={150} label={a} sty={g > 0.3 ? 'v' : 'n'} />
              <Tile x={lerp(base(2 * k + 1), gx(k) + S, g)} y={150} label={b} sty={g > 0.3 ? 'v' : 'n'} />
            </span>
          );
        })}
      </Win>
      <Win from={L1} to={L2}>
        {rowOf([['12', Z, 'v'], ['34', Z, 'v'], ['5', S, 'n'], ['6', S, 'n']], 200, wd(scene, 1, 'two'))}
        <Count x={1500} y={225} start={wd(scene, 1, 'three')}>3 ways · 4 tiles</Count>
        {rowOf([['12', Z, 'v'], ['34', Z, 'v'], ['56', Z, 'v']], 400, wd(scene, 1, 'all'))}
        <Count x={1500} y={425} start={wd(scene, 1, 'one')}>1 way · 3 tiles</Count>
      </Win>
      <EqSplit x={960} y={200} center size={72} parts={[
        [T`720`, wd(scene, 2, 'seven')],
        [T`{}- 3 \;\times\;`, wd(scene, 2, 'minus')], [T`120`, wd(scene, 2, 'one')],
        [T`{}+ 3 \;\times\;`, wd(scene, 2, 'plus')], [T`24`, wd(scene, 2, 'twenty-four')],
        [T`{}- 6`, wd(scene, 2, 'minus', 1)],
      ]} />
      <EqSplit x={1460} y={300} center size={56} parts={[[T`3! = 6`, wd(scene, 2, 'six')]]} color={C.muted} />
      <EqSplit x={960} y={420} center size={72} parts={[
        [T`720`, wd(scene, 3, 'seven')], [T`{}- 360`, wd(scene, 3, 'minus')], [T`{}+ 72`, wd(scene, 3, 'plus')], [T`{}- 6`, wd(scene, 3, 'minus', 1)],
      ]} />
      <EqSplit x={960} y={580} center size={104} parts={[[T`{}=\;?`, wd(scene, 3, 'six')]]} end={wd(scene, 4, 'four') - 2} />
      <EqSplit x={960} y={580} center size={104} parts={[[T`{}= 426`, wd(scene, 4, 'four')]]} lastColor={OK} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L3 + L4}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const gAt = wd(scene, 0, 'glue');
  const gl = ease(f, gAt, 22);
  const cx = 708;
  const done = gl >= 1;
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 140, width: 1680, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 58, fontWeight: 800, lineHeight: 1.4, ...fadeUp(f, 4, 10) }}>
        Ban forced neighbors: <span style={{ color: VIO }}>glue each pair into a tile</span>, then <span style={{ color: RED }}>subtract</span> and <span style={{ color: OK }}>add back</span>.
      </div>
      {!done && (
        <>
          <Tile x={cx} y={470} label="3" sty={gl > 0.4 ? 'v' : 'n'} start={wd(scene, 0, 'ban')} />
          <Tile x={lerp(cx + S + 2 * G + 20, cx + S, gl)} y={470} label="4" sty={gl > 0.4 ? 'v' : 'n'} start={wd(scene, 0, 'ban')} />
        </>
      )}
      {done && <Tile x={cx} y={470} w={2 * S} label="34" sty="v" />}
      <Label x={cx + 2 * S + 80} y={485} start={gAt + 10} size={64} weight={900} color={VIO} center={false}>= 1 tile</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Keep that pencil moving!" />
      <div style={{ display: 'none' }}>{L1}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-glue': GlueScene,
  'sol1-overlap': Overlap,
  'sol1-more': More,
  'sol1-total': Total,
  'sol2-erase': Erase,
  'sol2-build': Build,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): six number tiles with a crossed-out pair "3 4". No answer, no choices.
export const Thumb: React.FC = () => {
  const TS2 = 100, TG2 = 12;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Spot a', 'Safe', <span key="u" style={{ color: RED }}>Order</span>]}>
      <div style={{ position: 'relative', width: 680, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {['3', '4'].map((t) => (
            <div key={t} style={{ width: 120, height: 120, boxSizing: 'border-box', borderRadius: 24, border: `8px dashed ${RED}`, color: RED, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900 }}>{t}</div>
          ))}
          <div style={{ color: RED, fontSize: 130, fontWeight: 900, lineHeight: 1, marginLeft: 8 }}>✗</div>
        </div>
        <div style={{ display: 'flex', gap: TG2 }}>
          {['4', '1', '6', '3', '5', '2'].map((t, i) => (
            <div key={i} style={{ width: TS2, height: TS2 + 20, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${EDGE}`, background: NEU, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900 }}>{t}</div>
          ))}
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };

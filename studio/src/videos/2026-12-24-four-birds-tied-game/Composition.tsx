import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-four-birds-tied-game';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const AMB = '#f5a524';
const RED = C.red;
const GREY = '#b4bac6';

const TEAMS: Record<string, { n: string; c: string }> = {
  H: { n: 'Hawks', c: '#0cc281' },
  O: { n: 'Owls', c: '#7b61ff' },
  J: { n: 'Jays', c: '#2b9fd9' },
  C: { n: 'Crows', c: '#f5a524' },
  F: { n: 'Foxes', c: '#e8743b' },
  B: { n: 'Bears', c: '#8d6e63' },
  W: { n: 'Wolves', c: '#607d8b' },
  L: { n: 'Lions', c: '#c99a06' },
};
const SCORES: [string, string][] = [['H', '7'], ['O', '6'], ['J', '3'], ['C', '1']];
const SCORES2: [string, string][] = [['F', '4'], ['B', '3'], ['W', '9'], ['L', '1']];

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, w, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; soft?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, soft = false, size = 52, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** KaTeX row that fades in at `start`. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; color?: string; size?: number }> = ({ x, y, tex, start, end = INF, color = C.ink, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: p * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - p) * 14}px)`, fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED }} />;
};

const Mk: React.FC<{ x: number; y: number; start: number; ok: boolean; size?: number; end?: number }> = ({ x, y, start, ok, size = 64, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, lineHeight: 1, color: ok ? C.green : RED, transform: `scale(${pop(f, start)})` }}>{ok ? '✓' : '✗'}</div>;
};

/** Team badge: a coloured pill with the team's name. */
const Badge: React.FC<{ id: string; style?: React.CSSProperties; size?: number }> = ({ id, style, size = 48 }) => (
  <div style={{ background: TEAMS[id].c, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'inline-block', ...style }}>{TEAMS[id].n}</div>
);

const RH = 96;
type Mark = { id: string; at: number; ok: boolean; end?: number };
/** Score table: badge + points per row, optional ✓/✗ marks and amber outlines. Row i appears at start + 4i (or rowStart[i]). */
const Table: React.FC<{ x: number; y: number; rows: [string, string][]; start?: number; rowStart?: number[]; marks?: Mark[]; hi?: [string, number, number?][]; scale?: number }> = ({
  x, y, rows, start = 0, rowStart, marks = [], hi = [], scale = 1,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
      {rows.map(([id, pts], i) => {
        const s = rowStart ? rowStart[i] : start + i * 4;
        const h = hi.find((q) => q[0] === id && f >= q[1] && f < (q[2] ?? INF));
        return (
          <div key={id} style={{ position: 'absolute', left: 0, top: i * RH, width: 400, height: RH - 12, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, s, 10), transform: `translateX(${(1 - ease(f, s, 12)) * -30}px)`, borderRadius: 40, outline: h ? `6px solid ${AMB}` : 'none', outlineOffset: 8 }}>
            <Badge id={id} style={{ width: 190, textAlign: 'center', padding: '4px 0' }} />
            <div style={{ fontSize: 68, fontWeight: 900, width: 80, textAlign: 'center' }}>{pts}</div>
          </div>
        );
      })}
      {marks.map((m) => (
        <Mk key={m.id + m.at} end={m.end} x={340} y={rows.findIndex((r) => r[0] === m.id) * RH + 4} start={m.at} ok={m.ok} />
      ))}
    </div>
  );
};

type LineState = { a: string; b: string; start: number; color?: string; text?: string; to?: string };
/** The six games between four teams drawn as a square (corners in order TL, TR, BR, BL); the latest state of a pair wins. */
const Games: React.FC<{ cx: number; cy: number; w: number; h: number; ids: string[]; start: number; states?: LineState[]; badgeStart?: number }> = ({ cx, cy, w, h, ids, start, states = [], badgeStart }) => {
  const f = useCurrentFrame();
  const pos = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  const P = (id: string) => { const q = pos[ids.indexOf(id)]; return [cx + q[0], cy + q[1]]; };
  const pairs: [string, string][] = [];
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) pairs.push([ids[i], ids[j]]);
  const bs = badgeStart ?? start;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }}>
        {pairs.map(([a, b]) => {
          const st = states.filter((s) => s.start <= f && ((s.a === a && s.b === b) || (s.a === b && s.b === a))).pop();
          const [x1, y1] = P(a), [x2, y2] = P(b);
          const col = st?.color ?? GREY;
          let ar = null;
          if (st?.to) {
            const [tx, ty] = P(st.to), [sx, sy] = P(st.to === a ? b : a);
            const side = Math.abs(ids.indexOf(a) - ids.indexOf(b)) % 2 === 1 || Math.abs(ids.indexOf(a) - ids.indexOf(b)) === 3;
            const k = side ? 0.72 : 0.6;
            const mx = sx + (tx - sx) * k, my = sy + (ty - sy) * k;
            const ang = Math.atan2(ty - sy, tx - sx);
            const hp = (r: number) => `${mx - Math.cos(ang + r) * 34},${my - Math.sin(ang + r) * 34}`;
            ar = <polyline points={`${hp(0.5)} ${mx},${my} ${hp(-0.5)}`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />;
          }
          return (
            <g key={a + b}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeWidth={st ? 12 : 7} strokeLinecap="round" />
              {ar}
            </g>
          );
        })}
      </svg>
      {pairs.map(([a, b]) => {
        const st = states.filter((s) => s.start <= f && ((s.a === a && s.b === b) || (s.a === b && s.b === a))).pop();
        if (!st?.text) return null;
        const adjacent = Math.abs(ids.indexOf(a) - ids.indexOf(b)) % 2 === 1 || Math.abs(ids.indexOf(a) - ids.indexOf(b)) === 3;
        const t = adjacent ? 0.5 : 0.27;
        const [x1, y1] = P(a), [x2, y2] = P(b);
        const winRight = st.to && P(st.to)[0] > P(st.to === a ? b : a)[0];
        const txt = winRight ? st.text.split(' – ').reverse().join(' – ') : st.text;
        return (
          <div key={a + b} style={{ position: 'absolute', left: x1 + (x2 - x1) * t, top: y1 + (y2 - y1) * t, transform: `translate(-50%,-50%) scale(${pop(f, st.start)})`, background: C.bg, border: `4px solid ${st.color ?? GREY}`, borderRadius: 18, padding: '0 14px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', color: st.color ?? C.ink }}>
            {txt}
          </div>
        );
      })}
      {ids.map((id, i) => (
        <div key={id} style={{ position: 'absolute', left: cx + pos[i][0], top: cy + pos[i][1], transform: `translate(-50%,-50%) scale(${pop(f, bs + i * 3)})` }}>
          <Badge id={id} />
        </div>
      ))}
    </>
  );
};

/** A round number chip (the list 0, 3, 6, 9). */
const Num: React.FC<{ x: number; y: number; n: string; start: number; hl?: number; hlColor?: string; bad?: number }> = ({ x, y, n, start, hl = INF, hlColor = C.green, bad = INF }) => {
  const f = useCurrentFrame();
  const on = f >= hl, no = f >= bad;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 110, height: 110, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, background: on ? hlColor : '#fff', color: on ? '#fff' : no ? RED : C.ink, border: `6px solid ${on ? hlColor : no ? RED : GREY}`, opacity: ease(f, start, 8), transform: `scale(${pop(f, start)})` }}>
      {n}
    </div>
  );
};
const LIST = ['0', '3', '6', '9'];

const Wins: React.FC<{ x: number; y: number; start: number; hl?: Record<string, number>; end?: number }> = ({ x, y, start, hl = {}, end = INF }) => (
  <Win from={start} to={end}>
    {LIST.map((n, k) => <Num key={n} x={x + k * 150} y={y} n={n} start={start + k * 5} hl={hl[n]} />)}
  </Win>
);

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Table x={200} y={230} rows={SCORES} start={0} scale={1.25} />
    <Label x={900} y={330} w={900} size={92} start={at(scene, 0, 0.35)}>Which game ended without a winner?</Label>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const CH: [string, string, string][] = [['A', 'H', 'O'], ['B', 'H', 'J'], ['C', 'H', 'C'], ['D', 'O', 'J'], ['E', 'J', 'C']];
  const cs = [at(scene, 5, 0.05), at(scene, 5, 0.38), at(scene, 5, 0.7), at(scene, 6, 0.05), at(scene, 6, 0.5)];
  const f = useCurrentFrame();
  return (
    <>
      <Table x={80} y={450} rows={SCORES} start={0} />
      <Games cx={1500} cy={480} w={480} h={340} ids={['H', 'O', 'J', 'C']} start={0} badgeStart={at(scene, 1, 0.2)} />
      <Chip x={80} y={160} start={at(scene, 2, 0.2)} color={GRN}>win = 3</Chip>
      <Chip x={80} y={245} start={at(scene, 2, 0.45)} color={AMB}>tie = 1 each</Chip>
      <Chip x={80} y={330} start={at(scene, 2, 0.75)} color={GREY}>loss = 0</Chip>
      <Label x={560} y={160} start={0}>Which game was tied?</Label>
      {CH.map(([l, a, b], i) => (
        <div key={l} style={{ position: 'absolute', left: 560, top: 250 + i * 100, display: 'flex', alignItems: 'center', gap: 18, opacity: ease(f, cs[i], 8), transform: `translateX(${(1 - ease(f, cs[i], 12)) * 30}px)` }}>
          <div style={{ width: 76, height: 76, borderRadius: '50%', background: '#fff', border: `5px solid ${VIO}`, color: VIO, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{l}</div>
          <Badge id={a} />
          <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>&amp;</span>
          <Badge id={b} />
        </div>
      ))}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = (i: number): LineState[] => [['H', 'O'], ['H', 'J'], ['H', 'C'], ['O', 'J'], ['O', 'C'], ['J', 'C']].map(([a, b], k) => ({ a, b, start: at(scene, 0, 0.25 + k * 0.08), text: '?' }));
  const s1 = at(scene, 1, 0.1);
  return (
    <>
      <Table x={80} y={170} rows={SCORES} start={0} />
      <Games cx={1150} cy={400} w={640} h={360} ids={['H', 'O', 'J', 'C']} start={0} states={q(0)} />
      <Label x={700} y={700} start={s1} size={48} color={C.muted}>the tied game:</Label>
      {[0, 1].map((k) => (
        <div key={k} style={{ position: 'absolute', left: k ? 1060 : 790, top: 760, width: 220, height: 76, borderRadius: 999, border: `6px dashed ${AMB}`, opacity: ease(f, s1 + k * 6, 10) }} />
      ))}
      <Label x={1035} y={758} start={s1 + 4} size={64} center>=</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Table x={80} y={200} rows={SCORES} start={0} />
    <Label x={620} y={200} w={1100} size={72} start={4}>Which game ended in a tie?</Label>
    <Label x={620} y={330} w={560} size={52} start={10} color={C.muted}>Three points for a win, one each for a tie.</Label>
    <Countdown scene={scene} seconds={5} x={1500} y={590} tick={TICK} />
  </>
);

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fly = SCORES.map(([, p], i) => {
    const s = L(0, 0.35 + i * 0.12);
    const e = ease(f, s, 22);
    return { p, i, e, s };
  });
  const tileStart = (k: number) => L(3, 0.1 + k * 0.07);
  return (
    <>
      <Table x={80} y={170} rows={SCORES} start={0} />
      <Win from={L(0, 0.2)} to={L(1)}>
        <div style={{ position: 'absolute', left: 700, top: 170, width: 520, height: 120, borderRadius: 30, border: `6px solid ${VIO}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, color: VIO }}>all the points</div>
      </Win>
      {fly.map(({ p, i, e, s }) => f >= s && f < L(1) ? (
        <div key={i} style={{ position: 'absolute', left: 300 + (850 + i * 20 - 300) * e, top: 190 + i * RH + (205 - 190 - i * RH) * e, opacity: 1 - ease(f, s + 20, 6), fontSize: 64, fontWeight: 900, color: TEAMS[SCORES[i][0]].c }}>{p}</div>
      ) : null)}
      <Eq x={700} y={170} tex={T`4 \times 3 = 12`} start={L(1, 0.2)} end={L(3)} />
      <Eq x={700} y={260} tex={T`12 \div 2 = 6\ \text{games}`} start={L(1, 0.6)} end={L(3)} />
      <Win from={L(2, 0.2)} to={L(3)}>
        <div style={{ position: 'absolute', left: 700, top: 480, width: 300, height: 110, borderRadius: 24, background: GRN, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>win: 3</div>
        <div style={{ position: 'absolute', left: 1060, top: 480, width: 520, height: 110, borderRadius: 24, background: AMB, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(2, 0.6), 8) }}>tie: 1 + 1 = 2</div>
      </Win>
      {[0, 1, 2, 3, 4, 5].map((k) => f >= tileStart(k) ? (
        <div key={k} style={{ position: 'absolute', left: 700 + k * 130, top: 480, width: 110, height: 110, borderRadius: 22, background: GRN, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, tileStart(k))})` }}>3</div>
      ) : null)}
      <Eq x={700} y={170} tex={T`6 \times 3 = 18`} start={L(3, 0.5)} />
      <Chip x={700} y={620} start={L(3, 0.75)} color={AMB}>each tie: −1</Chip>
      <Eq x={700} y={260} tex={T`7 + 6 + 3 + 1 = 17`} start={L(4, 0.35)} />
      <Eq x={700} y={350} tex={T`18 - 17 = 1`} start={L(4, 0.7)} color={AMB} />
      <Chip x={1300} y={355} start={L(5, 0.35)} color={RED}>exactly 1 tie</Chip>
    </>
  );
};

const Teams: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const marks: Mark[] = [
    { id: 'O', at: L(1, 0.12), ok: true }, { id: 'J', at: L(1, 0.25), ok: true },
    { id: 'H', at: L(1, 0.5), ok: false }, { id: 'C', at: L(1, 0.75), ok: false },
  ];
  const d = ease(f, L(3, 0.2), 30);
  const dy = [190, 190 + 3 * RH];
  return (
    <>
      <Table x={80} y={170} rows={SCORES} start={0} marks={marks} hi={[['H', L(4, 0.45)], ['C', L(4, 0.45)]]} />
      <Label x={700} y={160} start={L(0, 0.1)}>A team with no tie scores:</Label>
      <Win from={L(0, 0.3)}>
        {LIST.map((n, k) => (
          <Num key={n} x={700 + k * 150} y={240} n={n} start={L(0, 0.3 + k * 0.12)} hl={n === '6' ? L(1, 0.12) : n === '3' ? L(1, 0.25) : INF} />
        ))}
      </Win>
      <Eq x={700} y={420} tex={T`7 = 3 + 3 + \color{#f59f0a}{1}`} start={L(2, 0.15)} end={L(3)} />
      <Eq x={700} y={510} tex={T`1 = \color{#f59f0a}{1}`} start={L(2, 0.6)} end={L(3)} />
      {[0, 1].map((k) => f >= L(3, 0.05) && f < L(4) ? (
        <div key={k} style={{ position: 'absolute', left: 520 + (1000 + k * 100 - 520) * d, top: dy[k] + (400 - dy[k]) * d, width: 84, height: 84, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(3, 0.05), 8) }}>1</div>
      ) : null)}
      <Chip x={700} y={540} start={L(3, 0.4)} end={L(4)} color={AMB}>only 1 tied game</Chip>
      <Win from={L(4, 0.45)}>
        <div style={{ position: 'absolute', left: 700, top: 600, display: 'flex', alignItems: 'center', gap: 20 }}>
          <Badge id="H" /><span style={{ fontSize: 64, fontWeight: 900 }}>=</span><Badge id="C" />
        </div>
      </Win>
      <Answer x={1500} y={520} value="C" start={L(4, 1)} chime={CHIME} />
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (a: string, b: string, s: number, win = true): LineState => ({ a, b, start: s, color: win ? TEAMS[a].c : AMB, text: win ? '3 – 0' : '1 – 1', to: win ? b : undefined });
  const states = [w('H', 'O', L(0, 0.2)), w('H', 'J', L(0, 0.4)), w('H', 'C', L(0, 0.62), false), w('O', 'J', L(1, 0.12)), w('O', 'C', L(1, 0.28)), w('J', 'C', L(1, 0.5))];
  const marks: Mark[] = [
    { id: 'H', at: L(0, 0.93), ok: true }, { id: 'O', at: L(1, 0.3), ok: true },
    { id: 'J', at: L(1, 0.58), ok: true }, { id: 'C', at: L(1, 0.85), ok: true },
  ];
  return (
    <>
      <Table x={80} y={170} rows={SCORES} start={0} marks={marks} />
      <Games cx={1250} cy={450} w={620} h={380} ids={['H', 'O', 'J', 'C']} start={0} states={states} />
    </>
  );
};

const WTL: React.FC<{ rows: { id: string; pts: string; v?: [string, string, string]; at?: number }[]; hi?: number }> = ({ rows, hi = INF }) => {
  const f = useCurrentFrame();
  const X = [500, 630, 760];
  return (
    <>
      {['W', 'T', 'L'].map((h, k) => (
        <div key={h} style={{ position: 'absolute', left: X[k], top: 165, width: 100, textAlign: 'center', fontSize: 56, fontWeight: 900, color: [GRN, AMB, RED][k] }}>{h}</div>
      ))}
      {rows.map((r, i) => (
        <div key={r.id} style={{ position: 'absolute', left: 80, top: 250 + i * RH, width: 800, height: RH - 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, height: '100%', borderRadius: 40, outline: f >= hi && (r.id === 'H' || r.id === 'C') ? `6px solid ${AMB}` : 'none', outlineOffset: 8, width: 400 }}>
            <Badge id={r.id} style={{ width: 190, textAlign: 'center', padding: '4px 0' }} />
            <div style={{ fontSize: 68, fontWeight: 900, width: 80, textAlign: 'center' }}>{r.pts}</div>
          </div>
          {r.v && r.v.map((n, k) => (
            <div key={k} style={{ position: 'absolute', left: X[k] - 80, top: 0, width: 100, textAlign: 'center', fontSize: 68, fontWeight: 900, lineHeight: `${RH - 12}px`, opacity: ease(f, r.at ?? 0, 8), transform: `scale(${pop(f, (r.at ?? 0) + k * 3)})`, color: [GRN, AMB, RED][k] }}>{n}</div>
          ))}
        </div>
      ))}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows = [
    { id: 'H', pts: '7', v: ['2', '1', '0'] as [string, string, string], at: L(1, 0.7) },
    { id: 'O', pts: '6', v: ['2', '0', '1'] as [string, string, string], at: L(2, 0.8) },
    { id: 'J', pts: '3', v: ['1', '0', '2'] as [string, string, string], at: L(3, 0.88) },
    { id: 'C', pts: '1', v: ['0', '1', '2'] as [string, string, string], at: L(4, 0.25) },
  ];
  const RX = 1000;
  return (
    <>
      <WTL rows={rows} hi={L(4, 0.7)} />
      <Label x={RX} y={170} w={800} start={L(0, 0.55)} color={C.muted}>one team at a time</Label>
      <Eq x={RX} y={250} tex={T`3 + 1 + 1 = 5`} start={L(1, 0.15)} end={L(2)} />
      <Mk x={RX + 480} y={262} start={L(1, 0.45)} end={L(2)} ok={false} />
      <Eq x={RX} y={350} tex={T`3 + 3 + 1 = 7`} start={L(1, 0.62)} end={L(2)} color={C.green} />
      <Label x={RX} y={250} start={L(2, 0.05)} end={L(3)} w={800}>Who tied the Hawks?</Label>
      <Eq x={RX} y={350} tex={T`3 + 3 + 0 = 6`} start={L(2, 0.5)} end={L(3)} />
      <Eq x={RX} y={250} tex={T`3 + 0 + 0 = 3`} start={L(3, 0.1)} end={L(4)} />
      <Eq x={RX} y={350} tex={T`1 + 1 + 1 = 3`} start={L(3, 0.4)} end={L(4)} />
      <Strike x={RX} y={392} w={470} start={L(3, 0.75)} end={L(4)} />
      <Win from={L(4, 0.7)} to={L(5)}>
        <div style={{ position: 'absolute', left: RX, top: 280, display: 'flex', alignItems: 'center', gap: 20 }}>
          <Badge id="H" /><span style={{ fontSize: 64, fontWeight: 900 }}>=</span><Badge id="C" />
        </div>
      </Win>
      <Chip x={RX} y={270} start={L(5, 0.35)} color={GRN} soft>few games each?</Chip>
      <Label x={RX} y={370} start={L(5, 0.6)} w={800}>Read each team.</Label>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = scene.frames + 400;
  const cards: { l: string; a: string; b: string; from: number; to: number }[] = [
    { l: 'A', a: 'H', b: 'O', from: L(0), to: L(2) },
    { l: 'B', a: 'H', b: 'J', from: L(2), to: L(3) },
    { l: 'D', a: 'O', b: 'J', from: L(3), to: L(4) },
    { l: 'E', a: 'J', b: 'C', from: L(4), to: end },
  ];
  const X = 420;
  return (
    <>
      {cards.map((c) => (
        <Win key={c.l} from={c.from} to={c.to}>
          <div style={{ position: 'absolute', left: 360, top: 150, width: 1200, height: 640, borderRadius: 36, background: '#fff', border: `6px solid ${RED}`, boxShadow: '0 8px 30px rgba(239,67,67,0.12)' }} />
          <div style={{ position: 'absolute', left: X, top: 180, display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 84, height: 84, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.l}</div>
            <Badge id={c.a} /><span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>&amp;</span><Badge id={c.b} />
            <span style={{ fontSize: 64, fontWeight: 900, color: RED }}>✗</span>
          </div>
        </Win>
      ))}
      {/* A */}
      <Label x={X} y={330} start={L(0, 0.3)} end={L(1)} w={1050} size={56}>paired the top two: 7 and 6</Label>
      <Eq x={X} y={330} tex={T`6 - 1 = 5\ \text{more, from 2 games}`} start={L(1, 0.1)} end={L(2)} size={60} />
      <Eq x={X} y={430} tex={T`3 + 3 = 6`} start={L(1, 0.4)} end={L(2)} />
      <Mk x={X + 360} y={440} start={L(1, 0.5)} end={L(2)} ok={false} />
      <Eq x={X} y={540} tex={T`3 + 1 = 4`} start={L(1, 0.7)} end={L(2)} />
      <Mk x={X + 360} y={550} start={L(1, 0.8)} end={L(2)} ok={false} />
      {/* B */}
      <Label x={X} y={330} start={L(2, 0.1)} end={L(3)} w={1050} size={56}>the Jays' 3 points as 3 ties:</Label>
      <Eq x={X} y={430} tex={T`1 + 1 + 1 = 3`} start={L(2, 0.35)} end={L(3)} />
      <Chip x={X} y={560} start={L(2, 0.65)} end={L(3)} color={RED}>only 1 tie in the league</Chip>
      {/* D */}
      <Label x={X} y={320} start={L(3, 0.15)} end={L(4)} w={1050} size={56}>scores wins alone can make:</Label>
      <Win from={L(3, 0.3)} to={L(4)}>
        {LIST.map((n, k) => <Num key={n} x={X + k * 150} y={410} n={n} start={L(3, 0.3 + k * 0.05)} hl={n === '6' || n === '3' ? L(3, 0.55) : INF} />)}
      </Win>
      <Chip x={X} y={580} start={L(3, 0.75)} end={L(4)} color={AMB}>they need no tie</Chip>
      {/* E */}
      <Label x={X} y={320} start={L(4, 0.15)} w={1050} size={56}>the Hawks' 7 is not on the list:</Label>
      <Win from={L(4, 0.3)}>
        {LIST.map((n, k) => <Num key={n} x={X + k * 150} y={410} n={n} start={L(4, 0.3 + k * 0.04)} />)}
        <div style={{ position: 'absolute', left: X + 700, top: 410, width: 110, height: 110, borderRadius: '50%', background: '#fff', border: `6px solid ${RED}`, color: RED, fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', }}>7</div>
      </Win>
      <Chip x={X} y={580} start={L(4, 0.6)} color={RED}>no tie for the Hawks</Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Table x={80} y={200} rows={SCORES2} rowStart={[L(0, 0.55), L(0, 0.85), L(1, 0.1), L(1, 0.25)]} />
      <Chip x={700} y={210} start={L(0, 0.1)} color={VIO} soft>Same rules, four new teams</Chip>
      <Label x={700} y={380} w={1100} size={72} start={L(1, 0.55)}>Which game ended in a tie?</Label>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Table x={80} y={200} rows={SCORES2} start={0} />
    <Label x={620} y={200} w={1100} size={72} start={4}>Which game ended in a tie?</Label>
    <Label x={620} y={330} w={560} size={52} start={10} color={C.muted}>Same rules: win 3, tie 1 each, loss 0.</Label>
    <Countdown scene={scene} seconds={5} x={1500} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const marks: Mark[] = [
    { id: 'B', at: L(1, 0.25), ok: true }, { id: 'W', at: L(1, 0.45), ok: true },
    { id: 'F', at: L(1, 0.7), ok: false, end: L(4) }, { id: 'L', at: L(1, 0.9), ok: false, end: L(4) },
    { id: 'F', at: L(4, 0.3), ok: true }, { id: 'L', at: L(4, 0.4), ok: true },
  ];
  const g = (a: string, b: string, s: number, to?: string): LineState => ({ a, b, start: s, color: to ? TEAMS[to === a ? b : a].c : AMB, text: to ? '3 – 0' : '1 – 1', to });
  const states = [g('F', 'L', L(4, 0.05)), g('W', 'F', L(4, 0.2), 'F'), g('W', 'B', L(4, 0.35), 'B'), g('W', 'L', L(4, 0.5), 'L'), g('F', 'B', L(4, 0.65), 'B'), g('B', 'L', L(4, 0.8), 'L')];
  return (
    <>
      <Table x={80} y={170} rows={SCORES2} start={0} marks={marks} hi={[['F', L(3, 0.4), L(4)], ['L', L(3, 0.4), L(4)]]} />
      <Win to={L(4)}>
        <Eq x={700} y={170} tex={T`4 + 3 + 9 + 1 = 17`} start={L(0, 0.2)} />
        <Eq x={700} y={260} tex={T`18 - 17 = 1`} start={L(0, 0.6)} color={AMB} />
        <Label x={700} y={370} start={L(1, 0.05)} w={1000}>wins alone can make:</Label>
        <Wins x={700} y={450} start={L(1, 0.15)} hl={{ '3': L(1, 0.45), '9': L(1, 0.45) }} />
        <div style={{ position: 'absolute', left: 700, top: 620, width: 220, height: 76, borderRadius: 999, border: `6px dashed ${AMB}`, opacity: ease(f, L(2, 0.5), 10) * (1 - ease(f, L(3, 0.35), 6)) }} />
        <div style={{ position: 'absolute', left: 1040, top: 620, width: 220, height: 76, borderRadius: 999, border: `6px dashed ${AMB}`, opacity: ease(f, L(2, 0.6), 10) * (1 - ease(f, L(3, 0.35), 6)) }} />
        <Label x={965} y={616} start={L(2, 0.55)} end={L(3, 0.35)} size={64} center>=</Label>
        <Win from={L(3, 0.4)}>
          <div style={{ position: 'absolute', left: 700, top: 610, display: 'flex', alignItems: 'center', gap: 20 }}>
            <Badge id="F" /><span style={{ fontSize: 64, fontWeight: 900 }}>=</span><Badge id="L" />
          </div>
        </Win>
      </Win>
      <Games cx={1330} cy={470} w={540} h={360} ids={['W', 'F', 'B', 'L']} start={L(4, 0.0)} states={states} />
      <Chime start={L(3, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip x={160} y={220} start={L(0, 0.2)} end={L(2)} color={GRN} size={64}>3 per game</Chip>
      <Label x={640} y={220} start={L(0, 0.45)} end={L(2)} size={72}>−</Label>
      <Chip x={720} y={220} start={L(0, 0.45)} end={L(2)} color={VIO} size={64}>real total</Chip>
      <Label x={1130} y={220} start={L(0, 0.7)} end={L(2)} size={72}>=</Label>
      <Chip x={1220} y={220} start={L(0, 0.7)} end={L(2)} color={AMB} size={64}>ties</Chip>
      <Label x={300} y={440} start={L(1, 0.1)} end={L(2)} size={56}>scores wins alone can make:</Label>
      <Win from={L(1, 0.3)} to={L(2)}>
        {LIST.map((n, k) => <Num key={n} x={300 + k * 150} y={540} n={n} start={L(1, 0.3 + k * 0.08)} />)}
      </Win>
      <Chip x={1000} y={565} start={L(1, 0.7)} end={L(2)} color={AMB} soft>no tie needed</Chip>
      <SignOff start={L(2, 0.1)} text="Happy detective work!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': Total,
  'sol1-teams': Teams,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the score table, no pair joined, no totals.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Find the', <span key="d" style={{ color: RED }}>Draw</span>]}>
    <div style={{ position: 'relative', width: 600, height: 640 }}>
      <Table x={20} y={20} rows={SCORES} start={-30} scale={1.45} />
    </div>
  </ThumbFrame>
);

export type { Scene };

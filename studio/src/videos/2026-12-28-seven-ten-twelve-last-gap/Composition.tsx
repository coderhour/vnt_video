import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS_JSON from './words.json';

export const SLUG = '2026-12-28-seven-ten-twelve-last-gap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;
const T = String.raw;

// ---------- word timing (words.json) ----------
const WORDS: Record<string, (string | number)[][]> = WORDS_JSON;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS[`${s.id}:${i}`] ?? []).flatMap(([w, f]) => String(w).split('-').map((p): [string, number] => [p, Number(f)]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (throws when it is not there). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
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
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) { cur = k + t.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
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

// ---------- colours ----------
const VIO = C.violet;
const GRN = C.primary;
const AMB = C.amber;
const RED = C.red;
const OK = C.green;
const BLOCK: Record<number, string> = { 7: VIO, 10: GRN, 12: AMB, 5: C.blue, 8: VIO, 9: AMB };
const tc = (col: string, v: string | number) => T`\textcolor{${col}}{${v}}`;
const t7 = tc(VIO, 7);
const t10 = tc(GRN, 10);
const t12 = tc(AMB, 12);
const tick = T`\ \textcolor{${OK}}{\checkmark}`;

// ---------- the table ----------
type Kind = 'none' | 'green' | 'grey' | 'start';
const STY: Record<Kind, { bg: string; border: string; bw: number; color: string }> = {
  none: { bg: C.card, border: C.line, bw: 3, color: C.ink },
  green: { bg: 'rgba(33,196,93,0.22)', border: '#7fd9a0', bw: 3, color: C.ink },
  grey: { bg: '#dcdfe8', border: '#bcc2d1', bw: 3, color: '#7a8190' },
  start: { bg: 'rgba(33,196,93,0.34)', border: C.primary, bw: 9, color: C.ink },
};
type Grid = { x0: number; y0: number; cell: number; cols: number; n: number };
const G7: Grid = { x0: 150, y0: 250, cell: 96, cols: 7, n: 35 };
const G5: Grid = { x0: 150, y0: 270, cell: 110, cols: 5, n: 20 };
const ctr = (g: Grid, k: number): [number, number] => [g.x0 + ((k - 1) % g.cols) * g.cell + g.cell / 2, g.y0 + Math.floor((k - 1) / g.cols) * g.cell + g.cell / 2];

/** [cells, kind, frame]: from that frame on the cells have that kind (later entries win). */
type Ev = [number | number[], Kind, number];
const kindOf = (list: Ev[], f: number, k: number): { kind: Kind; t: number } => {
  let kind: Kind = 'none';
  let t = -999;
  for (const [ks, kd, tt] of list) {
    if (tt <= f && (Array.isArray(ks) ? ks.includes(k) : ks === k)) { kind = kd; t = tt; }
  }
  return { kind, t };
};

const Table: React.FC<{ g: Grid; list?: Ev[]; appear?: (k: number) => number; heads?: number; headTitle?: boolean }> = ({ g, list = [], appear, heads, headTitle = true }) => {
  const f = useCurrentFrame();
  const w = g.cell - 8;
  return (
    <Stage>
      {heads !== undefined && (
        <g opacity={ease(f, heads, 12)}>
          {headTitle && (
            <text x={g.x0 + (g.cols * g.cell) / 2} y={g.y0 - 76} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted}>column under</text>
          )}
          {range(g.cols).map((c) => (
            <text key={c} x={g.x0 + c * g.cell + g.cell / 2} y={g.y0 - 24} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={VIO}>{c + 1}</text>
          ))}
        </g>
      )}
      {range(g.n).map((i) => {
        const k = i + 1;
        const [cx, cy] = ctr(g, k);
        const { kind, t } = kindOf(list, f, k);
        const s = STY[kind];
        const op = appear ? ease(f, appear(k), 8) : 1;
        const sc = 1 + 0.1 * (1 - ease(f, t, 9)) * (kind === 'none' ? 0 : 1);
        return (
          <g key={k} opacity={op} transform={`translate(${cx} ${cy}) scale(${sc})`}>
            <rect x={-w / 2} y={-w / 2} width={w} height={w} rx={16} fill={s.bg} stroke={s.border} strokeWidth={s.bw} />
            <text y={2} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={kind === 'start' ? 900 : 800} fontSize={50} fill={s.color}>{k}</text>
          </g>
        );
      })}
    </Stage>
  );
};

/** A coloured ring around one cell. */
const CellRing: React.FC<{ g: Grid; k: number; color: string; start: number; end?: number }> = ({ g, k, color, start, end = INF }) => {
  const f = useCurrentFrame();
  const [cx, cy] = ctr(g, k);
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  if (o <= 0) return null;
  const s = g.cell - 2;
  return <Stage><rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={18} fill="none" stroke={color} strokeWidth={8} opacity={o} /></Stage>;
};

// ---------- small pieces ----------
/** An equation whose result keeps its place but stays hidden until it is spoken. */
const sum = (left: string, result: string, shown: boolean) => `${left} = ${shown ? result : `\\phantom{${result}}`}`;

const Tile: React.FC<{ x: number; y: number; n: number; size?: number; start: number; op?: number; sub?: string }> = ({ x, y, n, size = 170, start, op = 1, sub }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: 28, background: BLOCK[n], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', lineHeight: 1, fontSize: size * 0.55, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.14)', ...s, opacity: (s.opacity as number) * op }}>
      {n}
      {sub && <div style={{ fontSize: 48, marginTop: -size * 0.06 }}>{sub}</div>}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 60, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = C.line }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 28, background: C.card, border: `5px solid ${color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...fadeUp(f, start) }} />;
};

const Letter: React.FC<{ x: number; y: number; ch: string; start: number }> = ({ x, y, ch, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 72, height: 72, borderRadius: '50%', background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start) }}>{ch}</div>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 64, fontWeight: 900, color: RED, lineHeight: 1, ...fadeUp(f, start) }}>✗</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Answer choices as chips, text 52 px. */
const CHOICES = ['18', '23', '25', '29', '53'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const Q = T`7a + 10b + 12c`;
const QV = T`5a + 8b + 9c`;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 0, 'biggest one');
  return (
    <>
      <Table g={G7} appear={(k) => 2 + k * 0.5} />
      <Tile x={900} y={230} n={7} start={2} />
      <Tile x={1150} y={230} n={10} start={4} />
      <Tile x={1400} y={230} n={12} start={6} />
      <Text x={900} y={450} w={900} size={48} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 0, 'sevens'))}>Add them up, any mix you like.</Text>
      <div style={{ position: 'absolute', left: 900, top: 560, width: 300, height: 190, borderRadius: 40, background: RED, color: '#fff', fontSize: 150, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, q)})`, opacity: ease(f, q, 6) }}>?</div>
      <Label x={1240} y={620} start={q + 6} size={54} color={RED} weight={900}>the biggest miss</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1130, background: C.card, borderRadius: 32, padding: '40px 52px', fontSize: 48, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        What is the largest positive integer that <Mark on={wf(scene, 2, "can't be written")}>cannot be written as</Mark> <Tex tex={Q} size={56} />,<br />
        with{' '}
        <Mark on={wf(scene, 3, 'whole numbers')}>a, b, c nonnegative integers</Mark>?
      </div>
      <ChoiceRow x={100} y={690} start={(i) => 8 + i * 3} />
      <Tile x={1400} y={180} n={7} size={150} start={wf(scene, 1, 'building')} sub="×a" />
      <Tile x={1400} y={370} n={10} size={150} start={wf(scene, 1, 'building', 0, 4)} sub="×b" />
      <Tile x={1400} y={560} n={12} size={150} start={wf(scene, 1, 'building', 0, 8)} sub="×c" />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tile x={120} y={180} n={7} size={170} start={wf(scene, 0, 'sevens')} />
      <Tile x={340} y={180} n={10} size={170} start={wf(scene, 0, 'tens')} />
      <Tile x={560} y={180} n={12} size={170} start={wf(scene, 0, 'twelves')} />
      <Label x={800} y={195} start={wf(scene, 0, 'three kinds')} color={C.muted} size={50}>three kinds of blocks</Label>
      <Label x={800} y={270} start={wf(scene, 1, 'as many')} color={VIO} size={50}>0, 1, 2, … of each</Label>
      <Check x={120} y={390} start={wf(scene, 2, 'seven plus ten')}><Tex tex={sum('7 + 10', '17', f >= wf(scene, 2, 'seventeen'))} size={60} /></Check>
      <Check x={120} y={490} start={wf(scene, 2, 'twelve plus twelve')}><Tex tex={sum('12 + 12', '24', f >= wf(scene, 2, 'twenty four'))} size={60} /></Check>
      <Eq x={800} y={390} tex={T`11`} start={wf(scene, 3, 'eleven')} size={72} color={RED} />
      <Cross x={900} y={402} start={wf(scene, 3, 'eleven', 0, 6)} />
      <Text x={120} y={610} w={1500} size={50} weight={800} style={fadeUp(f, wf(scene, 3, 'we want'))}>
        We want the <Mark on={wf(scene, 3, 'largest')}>largest</Mark> number like that.
      </Text>
      <ChoiceRow x={120} y={730} start={() => 4} />
    </>
  );
};

const makePause = (expr: string, prompt: string, ns: [number, number][], choices: boolean, hint?: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={120} y={190} w={1350} size={48} weight={800} color={C.muted} style={fadeUp(f, 4)}>{prompt}</Text>
      <div style={{ position: 'absolute', left: 120, top: 290, ...fadeUp(f, 8) }}>
        <Tex tex={expr} size={96} />
      </div>
      {ns.map(([n, x]) => <Tile key={n} x={x} y={470} n={n} size={150} start={10} />)}
      {hint && <Label x={120} y={680} start={12} size={48} color={VIO}>{hint}</Label>}
      {choices && <ChoiceRow x={120} y={690} start={() => 12} />}
      <Countdown scene={scene} seconds={5} x={1450} y={480} tick={TICK} />
    </>
  );
};

const SolTens: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chips: (number | string)[] = [0, 10, 12, 20, 22, 24, 30, 32, '…'];
  const [z, a, b, c, d, e, g, h, i] = sq(scene, 1, 'zero ten twelve twenty two four thirty two so');
  const when = [z, a, b, c, d, e, g, h, i];
  const cx = (k: number) => 120 + k * 172;
  return (
    <>
      <Tile x={120} y={180} n={7} size={150} start={2} op={fadeTo(f, wf(scene, 0, 'only'), 0.18)} />
      <Tile x={310} y={180} n={10} size={150} start={wf(scene, 0, 'tens')} />
      <Tile x={500} y={180} n={12} size={150} start={wf(scene, 0, 'twelves')} />
      <Label x={720} y={215} start={wf(scene, 0, 'only')} color={C.muted} size={48}>only tens and twelves</Label>
      <div style={{ position: 'absolute', left: 0, top: 400 }}>
        {chips.map((c2, k) => (
          <div key={k} style={{ position: 'absolute', left: cx(k), top: 0, ...fadeUp(f, when[k], 10), width: 150, height: 110, borderRadius: 22, background: C.card, border: `5px solid ${(k === 4 || k === 7) && f >= wf(scene, 2, 'twenty two') ? AMB : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900 }}>
            {c2}
          </div>
        ))}
      </div>
      <Eq x={cx(4) - 60} y={540} tex={T`10 + 12`} start={wf(scene, 2, 'ten plus twelve')} size={64} color={AMB} />
      <Eq x={cx(7) - 150} y={540} tex={T`10 + 10 + 12`} start={wf(scene, 2, 'two tens')} size={64} color={AMB} />
    </>
  );
};

const SolGrid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cas: Ev[] = [17, 24, 31].map((k, i): Ev => [k, 'green', L(2, 0.35 + i * 0.15)]);
  const list: Ev[] = [[10, 'start', L(2, 0.1)], ...cas];
  return (
    <>
      <Table g={G7} list={list} heads={L(0, 0.1)} appear={(k) => L(0, 0.05 + (0.85 * (k - 1)) / 34)} />
      <CellRing g={G7} k={10} color={AMB} start={wf(scene, 1, 'adding a seven')} end={L(2)} />
      <CellRing g={G7} k={17} color={AMB} start={wf(scene, 1, 'one row down')} end={L(2)} />
      <Label x={900} y={230} start={wf(scene, 1, 'adding a seven')} size={54} weight={900} color={AMB}>+7 = one row down</Label>
      <Eq x={900} y={400} tex={T`10 \to 17 \to 24 \to 31`} start={L(2, 0.35)} size={64} color={GRN} />
      <Label x={900} y={500} start={wf(scene, 2, 'below it')} size={48} color={C.muted}>one buildable number: all below it work</Label>
      <Eq x={900} y={640} tex={T`27 = 7 + 20`} start={wf(scene, 3, 'sevens plus')} size={72} color={VIO} />
      <CellRing g={G7} k={27} color={VIO} start={wf(scene, 3, 'sevens plus')} />
      <CellRing g={G7} k={20} color={VIO} start={wf(scene, 3, 'sevens plus', 0, 8)} />
      <Label x={900} y={760} start={wf(scene, 3, 'own column')} size={48} color={C.muted}>same column = same remainder by 7</Label>
    </>
  );
};

const FILL_ROWS: { under: number; from: number; gaps: number[] }[] = [
  { under: 7, from: 7, gaps: [] },
  { under: 3, from: 10, gaps: [3] },
  { under: 5, from: 12, gaps: [5] },
  { under: 6, from: 20, gaps: [6, 13] },
  { under: 1, from: 22, gaps: [1, 8, 15] },
  { under: 3, from: 24, gaps: [] },
  { under: 2, from: 30, gaps: [2, 9, 16, 23] },
  { under: 4, from: 32, gaps: [4, 11, 18, 25] },
];

const SolFill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t32 = wf(scene, 7, 'thirty two');
  const list: Ev[] = [
    [7, 'start', L(0, 0.3)],
    [[14, 21, 28, 35], 'green', L(0, 0.55)],
    [10, 'start', L(1, 0.15)],
    [[17, 24, 31], 'green', L(1, 0.4)],
    [3, 'grey', L(1, 0.75)],
    [12, 'start', L(2, 0.15)],
    [[19, 26, 33], 'green', L(2, 0.4)],
    [5, 'grey', L(2, 0.75)],
    [20, 'start', L(3, 0.15)],
    [[27, 34], 'green', L(3, 0.4)],
    [6, 'grey', L(3, 0.65)],
    [13, 'grey', L(3, 0.85)],
    [22, 'start', L(4, 0.15)],
    [29, 'green', L(4, 0.35)],
    [1, 'grey', L(4, 0.55)],
    [8, 'grey', L(4, 0.7)],
    [15, 'grey', L(4, 0.85)],
    [30, 'start', L(6, 0.15)],
    [2, 'grey', L(6, 0.4)],
    [9, 'grey', L(6, 0.55)],
    [16, 'grey', L(6, 0.7)],
    [23, 'grey', L(6, 0.85)],
    [32, 'start', t32],
    [[4, 11, 18, 25], 'grey', t32 + 10],
  ];
  // L5: 24 pulses (it is already green). L7: a ring slides down the column under four.
  const pulse = ease(f, L(5, 0.25), 8) * (1 - ease(f, L(5, 0.25) + 10, 14));
  const [px, py] = ctr(G7, 24);
  const col4 = [4, 11, 18, 25, 32];
  const p = (f - L(7, 0.15)) / (t32 - L(7, 0.15));
  const idx = Math.max(0, Math.min(4, Math.floor(p * 4.99)));
  const ringOn = f >= L(7, 0.15) && f < t32 + 10;
  const [rx, ry] = ctr(G7, col4[idx]);
  const rowY = (i: number) => 230 + i * 78;
  return (
    <>
      <Table g={G7} list={list} heads={0} />
      {pulse > 0.01 && (
        <Stage>
          <rect x={px - 52} y={py - 52} width={104} height={104} rx={20} fill="none" stroke={AMB} strokeWidth={9} opacity={pulse} />
        </Stage>
      )}
      {ringOn && (
        <Stage>
          <rect x={rx - 47} y={ry - 47} width={94} height={94} rx={18} fill="none" stroke={AMB} strokeWidth={8} />
        </Stage>
      )}
      {FILL_ROWS.map((r, i) => (
        <div key={i}>
          {i !== 5 && <Eq x={880} y={rowY(i)} tex={T`\text{under } ${r.under} \to ${r.from}`} start={i === 7 ? t32 : L(i, 0.1)} size={56} color={GRN} />}
          {r.gaps.length > 0 && <Eq x={1290} y={rowY(i)} tex={T`\text{gaps } ${r.gaps.join(', ')}`} start={i === 7 ? t32 + 10 : L(i, 0.55)} size={56} color={C.muted} />}
        </div>
      ))}
      <Eq x={880} y={rowY(5)} tex={T`24 \to \text{under } 3`} start={L(5, 0.1)} size={56} color={C.muted} />
      <Label x={1290} y={rowY(5) + 12} start={L(5, 0.3)} size={48} color={C.muted}>already started</Label>
      <Label x={880} y={160} start={2} size={48} color={C.muted}>first buildable number in each column</Label>
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ups: [number, number][] = [[10, 3], [12, 5], [20, 13], [22, 15], [30, 23], [32, 25]];
  const list: Ev[] = [];
  const GAPS = [1, 2, 3, 4, 5, 6, 8, 9, 11, 13, 15, 16, 18, 23, 25];
  range(35).forEach((i) => list.push([i + 1, GAPS.includes(i + 1) ? 'grey' : 'green', -20]));
  list.push([[7, 10, 12, 20, 22, 30, 32], 'start', -20]);
  const a0 = wf(scene, 0, 'one step');
  const done = lineEnd(scene, 2);
  const s32 = wf(scene, 2, 'thirty two');
  const t25 = wf(scene, 2, 'twenty five', 1);
  return (
    <>
      <Table g={G7} list={list} heads={0} headTitle={false} />
      <Stage>
        {ups.map(([from, to], i) => {
          const [cx, cy] = ctr(G7, from);
          const [, cy2] = ctr(G7, to);
          const o = ease(f, from === 32 ? t25 : a0 + i * 4, 8);
          const ax = cx + 36;
          return (
            <g key={from} opacity={o}>
              <line x1={ax} y1={cy - 14} x2={ax} y2={cy2 + 22} stroke={AMB} strokeWidth={8} strokeLinecap="round" />
              <path d={`M ${ax - 14} ${cy2 + 36} L ${ax} ${cy2 + 18} L ${ax + 14} ${cy2 + 36}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })}
      </Stage>
      <Label x={900} y={230} start={a0} size={54} weight={900} color={AMB} w={720}>one step up (−7) from the first number</Label>
      <CellRing g={G7} k={32} color={AMB} start={wf(scene, 1, 'thirty two')} />
      <Eq x={900} y={470} tex={sum('32 - 7', '25', f >= t25 - 4)} start={s32} size={84} color={GRN} />
      <CellRing g={G7} k={25} color={OK} start={t25} />
      <Answer x={1560} y={650} value="C" start={done} chime={CHIME} />
      <Label x={1720} y={620} start={done} size={80} weight={900} color={OK}>25</Label>
      <Confetti x={1600} y={650} start={done} seed={7} />
    </>
  );
};

const SolRun: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const SW = 112;
  const sx = (k: number) => 120 + k * (SW + 12);
  const rowsY = [230, 400, 570];
  const eqs: [number, string, number][] = [
    [26, `${t7} + ${t7} + ${t12}`, wf(scene, 4, 'twenty six')],
    [27, `${t7} + ${t10} + ${t10}`, wf(scene, 4, 'twenty seven')],
    [28, `${t7} + ${t7} + ${t7} + ${t7}`, wf(scene, 5, 'twenty eight')],
    [29, `${t7} + ${t10} + ${t12}`, wf(scene, 5, 'twenty nine')],
    [30, `${t10} + ${t10} + ${t10}`, wf(scene, 6, 'thirty')],
    [31, `${t7} + ${t12} + ${t12}`, wf(scene, 6, 'thirty one')],
    [32, `${t10} + ${t10} + ${t12}`, wf(scene, 7, 'thirty two')],
  ];
  const all = wf(scene, 7, 'seven in a row');
  const strip = (r: number, vis: number) =>
    range(7).map((k) => {
      const e = eqs[k];
      const num = r === 0 && f >= e[2];
      const lit = r === 0 && f >= all;
      return (
        <div key={`${r}-${k}`} style={{ position: 'absolute', left: sx(k), top: rowsY[r], width: SW, height: 100, boxSizing: 'border-box', borderRadius: 18, background: lit ? 'rgba(33,196,93,0.22)' : C.card, border: `5px solid ${lit ? OK : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, vis + k * 2, 8) }}>
          {num ? e[0] : ''}
        </div>
      );
    });
  const arrow = (y: number, start: number) => (
    <Label x={sx(0)} y={y} start={start} size={52} weight={900} color={AMB}>↓ +7</Label>
  );
  return (
    <>
      {strip(0, wf(scene, 0, 'seven buildable'))}
      {strip(1, wf(scene, 1, 'add one seven'))}
      {strip(2, wf(scene, 1, 'again'))}
      {arrow(342, wf(scene, 1, 'add one seven'))}
      {arrow(512, wf(scene, 1, 'again'))}
      <Label x={sx(0)} y={700} start={L(2, 0.4)} size={52} weight={900} color={GRN} w={800}>7 in a row → every bigger number works</Label>
      <Label x={1100} y={190} start={wf(scene, 3, 'after twenty five')} end={eqs[0][2]} size={52} color={C.muted}>just after 25</Label>
      {eqs.map(([n, tex, s], i) => (
        <Eq key={n} x={1060} y={200 + i * 82} tex={`${n} = ${tex}${tick}`} start={s} size={60} />
      ))}
    </>
  );
};

const SolTest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const colX = [620, 790, 960];
  const rowY = [400, 520, 640];
  const [v25, , v15, v5] = sq(scene, 1, 'twenty five fifteen five', 'leaves');
  const [v13, v3] = sq(scene, 2, 'thirteen three');
  const [v1] = sq(scene, 2, 'one', 'two twelves');
  const rows: { lab: string; t: number; vals: [number | null, number][] }[] = [
    { lab: 'no twelves', t: wf(scene, 1, 'no twelves'), vals: [[25, v25], [15, v15], [5, v5]] },
    { lab: 'one twelve', t: wf(scene, 2, 'one twelve'), vals: [[13, v13], [3, v3]] },
    { lab: 'two twelves', t: wf(scene, 2, 'two twelves'), vals: [[1, v1]] },
  ];
  const cross = wf(scene, 3, 'none of these');
  const done = lineEnd(scene, 4);
  return (
    <>
      <Eq x={120} y={190} tex={T`26,\ 27,\ 28,\ \dots${tick}`} start={wf(scene, 0, 'twenty six')} size={64} color={GRN} />
      <Eq x={1000} y={190} tex={T`25\ ?`} start={wf(scene, 0, 'test twenty five', 1)} size={72} color={AMB} />
      <Label x={120} y={334} start={v25 - 6} size={48} color={C.muted}>left after:</Label>
      {['0 tens', '1 ten', '2 tens'].map((h, i) => (
        <Label key={h} x={colX[i] - 5} y={334} start={v25 - 6} size={48} color={C.muted}>{h}</Label>
      ))}
      {rows.map((r, ri) => (
        <div key={r.lab}>
          <Label x={120} y={rowY[ri] + 16} start={r.t} size={52} color={AMB} weight={900}>{r.lab}</Label>
          {r.vals.map(([v, s], ci) => (
            <div key={ci} style={{ position: 'absolute', left: colX[ci], top: rowY[ri], width: 130, height: 100, boxSizing: 'border-box', borderRadius: 20, background: C.card, border: `5px solid ${f >= cross ? RED : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, ...fadeUp(f, s, 10) }}>
              {v}
            </div>
          ))}
        </div>
      ))}
      <Label x={1150} y={470} start={wf(scene, 3, 'sevens')} size={54} color={VIO} weight={900}>7, 14, 21, …</Label>
      <Label x={1150} y={560} start={cross} size={54} color={RED} weight={900}>none match</Label>
      <Answer x={1700} y={440} value="C" start={done} chime={CHIME} />
      <Label x={1640} y={590} start={done} size={80} weight={900} color={OK}>25</Label>
      <Label x={1150} y={720} start={wf(scene, 5, 'choose this way')} size={48} color={GRN} weight={900} w={480}>choices to test? use this way</Label>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const GAPS = [1, 2, 3, 4, 5, 6, 8, 9, 11, 13, 15, 16, 18, 23, 25];
  const list: Ev[] = [];
  range(35).forEach((i) => list.push([i + 1, GAPS.includes(i + 1) ? 'grey' : 'green', -20]));
  const b = wf(scene, 0, 'twenty three');
  const bm = wf(scene, 0, 'miss');
  const a = wf(scene, 1, 'eighteen');
  const a2 = wf(scene, 1, 'thirty two');
  const d = wf(scene, 2, 'twenty nine');
  const d2 = wf(scene, 2, 'one of each');
  const d3 = wf(scene, 2, 'can be built');
  const e = wf(scene, 3, 'fifty three');
  const e2 = wf(scene, 4, 'three sevens');
  const e3 = wf(scene, 4, 'fifty three');
  return (
    <>
      <Table g={G7} list={list} heads={0} headTitle={false} />
      <CellRing g={G7} k={23} color={RED} start={b} end={L(1)} />
      <CellRing g={G7} k={25} color={RED} start={bm} end={L(1)} />
      <CellRing g={G7} k={18} color={RED} start={a} end={L(2)} />
      <CellRing g={G7} k={29} color={OK} start={d3} end={L(3)} />
      <Card x={850} y={160} w={1000} h={115} start={L(0, 0.05)} color={RED} />
      <Letter x={873} y={182} ch="B" start={L(0, 0.1)} />
      <Eq x={962} y={184} tex={T`23 \text{ is a gap, but } 25 > 23`} start={b} size={56} />
      <Cross x={1765} y={180} start={bm + 8} />
      <Card x={850} y={290} w={1000} h={115} start={L(1, 0.05)} color={RED} />
      <Letter x={873} y={312} ch="A" start={L(1, 0.1)} />
      <Eq x={962} y={314} tex={T`32 - 7 - 7 = 18`} start={a2} size={56} />
      <Cross x={1765} y={310} start={a2 + 12} />
      <Card x={850} y={420} w={1000} h={115} start={L(2, 0.05)} color={RED} />
      <Letter x={873} y={442} ch="D" start={L(2, 0.1)} />
      <Eq x={962} y={444} tex={T`7 + 10 + 12 = 29`} start={d2} size={56} />
      <Label x={1488} y={446} start={d3} size={48} color={OK} weight={900}>✓ can be built</Label>
      <Card x={850} y={550} w={1000} h={225} start={L(3, 0.05)} color={RED} />
      <Letter x={873} y={572} ch="E" start={L(3, 0.1)} />
      <Eq x={962} y={574} tex={T`7a + 10b \text{ only} \to 53`} start={e} size={56} />
      <Eq x={962} y={668} tex={T`7 \cdot 3 + 10 \cdot 2 + 12 = 53${tick}`} start={e2} size={56} />
      <Cross x={1765} y={572} start={e3 + 6} />
    </>
  );
};

const VBlock: React.FC<{ x: number; y: number; n: number; start: number }> = ({ x, y, n, start }) => <Tile x={x} y={y} n={n} size={150} start={start} />;

const VariantScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={120} y={170} color={VIO} style={fadeUp(f, at(scene, 0, 0.05))}>Your turn!</Pill>
      <div style={{ position: 'absolute', left: 120, top: 250, width: 1500, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 52px', fontSize: 52, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }}>
        What is the largest positive integer that <Mark on={wf(scene, 0, 'can not')}>cannot be written as</Mark>
        <div style={{ textAlign: 'center' }}><Tex tex={`${QV}`} size={72} /><span style={{ fontSize: 68 }}>?</span></div>
        <div style={{ fontSize: 48, marginTop: 8, ...fadeUp(f, wf(scene, 1, 'whole numbers')) }}>Again a, b, c are nonnegative integers.</div>
      </div>
      <VBlock x={120} y={665} n={5} start={wf(scene, 0, 'five a')} />
      <VBlock x={310} y={665} n={8} start={wf(scene, 0, 'eight b')} />
      <VBlock x={500} y={665} n={9} start={wf(scene, 0, 'nine c')} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const [c0, c8, c9, c16, c17] = sq(scene, 0, 'zero eight nine sixteen seventeen');
  const list: Ev[] = [
    [5, 'start', L(1, 0.1)],
    [[10, 15, 20], 'green', L(1, 0.2)],
    [8, 'start', L(1, 0.3)],
    [[13, 18], 'green', L(1, 0.4)],
    [9, 'start', L(1, 0.5)],
    [[14, 19], 'green', L(1, 0.6)],
    [16, 'start', L(1, 0.7)],
    [17, 'start', L(1, 0.85)],
    [[1, 6, 11], 'grey', L(2, 0.2)],
    [[2, 7, 12], 'grey', L(2, 0.5)],
    [3, 'grey', L(2, 0.7)],
    [4, 'grey', L(2, 0.85)],
  ];
  const chips: [number | string, number][] = [[0, c0], [8, c8], [9, c9], [16, c16], [17, c17], ['…', c17 + 6]];
  const rows: [string, number][] = [
    [T`0 \to \text{under } 5`, L(1, 0.1)],
    [T`8 \to \text{under } 3`, L(1, 0.3)],
    [T`9 \to \text{under } 4`, L(1, 0.5)],
    [T`16 \to \text{under } 1`, L(1, 0.7)],
    [T`17 \to \text{under } 2`, L(1, 0.85)],
  ];
  const done = lineEnd(scene, 3);
  const t12v = wf(scene, 3, 'is twelve', 1);
  return (
    <>
      <Table g={G5} list={list} heads={0} />
      <CellRing g={G5} k={17} color={AMB} start={wf(scene, 2, 'seventeen')} />
      <CellRing g={G5} k={12} color={OK} start={t12v} />
      <div style={{ position: 'absolute', left: 800, top: 190, display: 'flex', gap: 20 }}>
        {chips.map(([c, s], i) => (
          <div key={i} style={{ ...fadeUp(f, s, 10), width: 130, height: 100, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `5px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900 }}>{c}</div>
        ))}
      </div>
      {rows.map(([tex, t], i) => <Eq key={i} x={800} y={330 + i * 76} tex={tex} start={t} size={56} color={GRN} />)}
      <Eq x={1300} y={420} tex={sum('17 - 5', '12', f >= t12v)} start={wf(scene, 3, 'seventeen minus')} size={76} color={OK} />
      <Answer x={1620} y={680} value="12" start={done} chime={CHIME} />
      <Confetti x={1620} y={680} start={done} seed={11} />
    </>
  );
};

const STARTERS = [7, 10, 12, 20, 22, 30, 32];
const FIRST: Record<number, number> = { 0: 7, 3: 10, 5: 12, 6: 20, 1: 22, 2: 30, 4: 32 };
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2, 0));
  const steps: [string, string, number][] = [
    ['1', 'Sort the numbers into columns by remainder.', wf(scene, 0, 'sort')],
    ['2', 'Find where each column starts working.', wf(scene, 0, 'find')],
    ['3', 'Last column to start, one step back: the largest gap.', wf(scene, 1, 'take')],
  ];
  const sw = (col: number) => at(scene, 0, 0.45 + 0.07 * STARTERS.indexOf(FIRST[col]));
  const x32 = 3 * 60 + 30;
  const y32 = 4 * 60 + 30;
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 170, width: 1640, height: 640, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * out }}>
        <div style={{ position: 'absolute', left: 60, top: 40, fontSize: 48, fontWeight: 900, color: GRN, ...fadeUp(f, 4) }}>The big idea</div>
        {steps.map(([n, t, s], i) => (
          <div key={n} style={{ position: 'absolute', left: 60, top: 140 + i * 150, width: 880, display: 'flex', gap: 24, alignItems: 'center', fontSize: 50, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, s) }}>
            <div style={{ flex: 'none', width: 70, height: 70, borderRadius: '50%', background: [VIO, GRN, AMB][i], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
            <div>{t}</div>
          </div>
        ))}
        <svg viewBox="0 0 440 340" style={{ position: 'absolute', left: 1050, top: 110, width: 440 * 1.2, height: 340 * 1.2, opacity: ease(f, at(scene, 0, 0.1), 14) }}>
          {range(35).map((i) => {
            const k = i + 1;
            const col = i % 7;
            const lit = k >= FIRST[(k % 7)] && f >= sw(k % 7);
            const st = STARTERS.includes(k) && lit;
            const s = lit ? (st ? STY.start : STY.green) : STY.none;
            return <rect key={k} x={col * 60 + 4} y={Math.floor(i / 7) * 60 + 4} width={52} height={52} rx={10} fill={s.bg} stroke={s.border} strokeWidth={st ? 6 : 3} />;
          })}
          <g opacity={ease(f, at(scene, 1, 0.5), 10)}>
            <rect x={x32 - 31} y={y32 - 31} width={62} height={62} rx={12} fill="none" stroke={AMB} strokeWidth={6} />
            <line x1={x32} y1={y32} x2={x32} y2={y32 - 64} stroke={AMB} strokeWidth={7} strokeLinecap="round" />
            <path d={`M ${x32 - 12} ${y32 - 52} L ${x32} ${y32 - 68} L ${x32 + 12} ${y32 - 52}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(Q, 'The largest number we can NOT make?', [[7, 120], [10, 310], [12, 500]], true),
  'sol1-tens': SolTens,
  'sol1-grid': SolGrid,
  'sol1-fill': SolFill,
  'sol1-answer': SolAnswer,
  'sol2-run': SolRun,
  'sol2-test': SolTest,
  traps: Traps,
  variant: VariantScene,
  try2: makePause(QV, 'The largest number we can NOT make?', [[5, 120], [8, 310], [9, 500]], false, 'Make your table in rows of five!'),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 7-wide table with the three blocks and a few "?" cells; no gap pattern, no answer.
export const Thumb: React.FC = () => {
  const cell = 66;
  const qs = [3, 8, 16, 19, 30];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Find the', 'Last', <span key="g" style={{ color: RED }}>Gap</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        {range(35).map((i) => {
          const k = i + 1;
          const q = qs.includes(k);
          return (
            <g key={k}>
              <rect x={(i % 7) * cell + 4} y={Math.floor(i / 7) * cell + 150} width={cell - 8} height={cell - 8} rx={12} fill={q ? C.violetSoft : C.card} stroke={q ? VIO : C.line} strokeWidth={q ? 5 : 3} />
              <text x={(i % 7) * cell + cell / 2} y={Math.floor(i / 7) * cell + 150 + cell / 2} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={q ? 42 : 30} fill={q ? VIO : C.ink}>{q ? '?' : k}</text>
            </g>
          );
        })}
        {[7, 10, 12].map((n, i) => (
          <g key={n}>
            <rect x={500} y={30 + i * 200} width={180} height={170} rx={28} fill={BLOCK[n]} />
            <text x={590} y={30 + i * 200 + 87} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={100} fill="#fff">{n}</text>
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};

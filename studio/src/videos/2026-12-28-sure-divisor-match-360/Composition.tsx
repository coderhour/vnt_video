import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-sure-divisor-match-360';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
const AMB_SOFT = 'rgba(245, 159, 10, 0.2)';
const RED_SOFT = 'rgba(239, 67, 67, 0.14)';
const GREEN_SOFT = 'rgba(33, 196, 93, 0.2)';
const win = (f: number, a: number, b: number, d = 8) => ease(f, a, d) * (1 - ease(f, b - d, d));

// ---------- the doubling grid (Figure A) ----------
const COLS = [1, 3, 5, 9, 15, 45];
const MUL = [1, 2, 4, 8]; // row r (0 = bottom)
type GP = { gx: number; gy: number; cw: number; ch: number; cols: number[]; size?: number; rows?: number };
const GA: GP = { gx: 330, gy: 190, cw: 130, ch: 110, cols: COLS, size: 52 };
const GC: GP = { gx: 330, gy: 250, cw: 130, ch: 110, cols: [1, 3, 5, 15], size: 52, rows: 3 };
const cxy = (g: GP, c: number, r: number): Pt => [g.gx + c * g.cw + g.cw / 2, g.gy + ((g.rows ?? 4) - 1 - r) * g.ch + g.ch / 2];
const val = (g: GP, c: number, r: number) => g.cols[c] * MUL[r];

type CS = { o?: number; fill?: string; stroke?: string; ink?: string; sw?: number };
const Cell: React.FC<{ g: GP; c: number; r: number } & CS> = ({ g, c, r, o = 1, fill = C.card, stroke = C.line, ink, sw = 3 }) => {
  if (o <= 0) return null;
  const [x, y] = cxy(g, c, r);
  const col = ink ?? (r === 0 ? C.violet : C.ink);
  return (
    <g opacity={o}>
      <rect x={x - g.cw / 2 + 5} y={y - g.ch / 2 + 5} width={g.cw - 10} height={g.ch - 10} rx={14} fill={fill} stroke={stroke} strokeWidth={sw} />
      <text x={x} y={y + 2} fill={col} fontFamily={NUNITO} fontWeight={r === 0 ? 900 : 800} fontSize={g.size ?? 52} textAnchor="middle" dominantBaseline="central">
        {val(g, c, r)}
      </text>
    </g>
  );
};

const GridView: React.FC<{ g: GP; cell: (c: number, r: number) => CS; slot?: number; labels?: (r: number) => number }> = ({ g, cell, slot = 0, labels }) => (
  <g>
    {range(g.cols.length).map((c) =>
      range(g.rows ?? 4).map((r) => {
        const [x, y] = cxy(g, c, r);
        return slot > 0 ? <rect key={`s${c}-${r}`} x={x - g.cw / 2 + 5} y={y - g.ch / 2 + 5} width={g.cw - 10} height={g.ch - 10} rx={14} fill="none" stroke={C.line} strokeWidth={3} opacity={slot} /> : null;
      }),
    )}
    {range(g.cols.length).map((c) => range(g.rows ?? 4).map((r) => <Cell key={`${c}-${r}`} g={g} c={c} r={r} {...cell(c, r)} />))}
    {labels &&
      range(g.rows ?? 4).map((r) => {
        const [, y] = cxy(g, 0, r);
        const o = labels(r);
        return o > 0 ? (
          <text key={r} x={g.gx - 48} y={y} fill={C.muted} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">
            {'×'}
            {MUL[r]}
          </text>
        ) : null;
      })}
  </g>
);

const Ring: React.FC<{ g: GP; c: number; r: number; color: string; o: number }> = ({ g, c, r, color, o }) => {
  if (o <= 0) return null;
  const [x, y] = cxy(g, c, r);
  return <rect x={x - g.cw / 2 + 2} y={y - g.ch / 2 + 2} width={g.cw - 4} height={g.ch - 4} rx={18} fill="none" stroke={color} strokeWidth={9} opacity={o} />;
};

// ---------- small drawing helpers ----------
const Arr: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; head?: number }> = ({ a, b, color, w = 9, o = 1, head = 24 }) => {
  if (o <= 0) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const bx = b[0] - ux * head * 0.8;
  const by = b[1] - uy * head * 0.8;
  const p1: Pt = [b[0] - ux * head + -uy * head * 0.55, b[1] - uy * head + ux * head * 0.55];
  const p2: Pt = [b[0] - ux * head + uy * head * 0.55, b[1] - uy * head - ux * head * 0.55];
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${b[0]},${b[1]} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={color} />
    </g>
  );
};
const Tk: React.FC<{ x: number; y: number; s?: number; o?: number; color?: string }> = ({ x, y, s = 54, o = 1, color = C.green }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${x - s / 2},${y - s / 2}) scale(${s / 54})`}>
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
const Xx: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 54, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${x - s / 2},${y - s / 2}) scale(${s / 54})`}>
      <circle cx={27} cy={27} r={27} fill={C.red} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
const IconTk: React.FC<{ s?: number; bad?: boolean }> = ({ s = 54, bad }) => (
  <svg width={s} height={s} style={{ flex: 'none' }}>{bad ? <Xx x={s / 2} y={s / 2} s={s} /> : <Tk x={s / 2} y={s / 2} s={s} />}</svg>
);

const Box: React.FC<{ x: number; y: number; w?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, border = C.line, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `5px solid ${border}`, borderRadius: 24, padding: '14px 30px', fontSize: 48, fontWeight: 800, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', ...style }}>
    {children}
  </div>
);

const ChipBox: React.FC<{ x: number; y: number; w?: number; h?: number; size?: number; fill?: string; border?: string; ink?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 110, h = 74, size = 50, fill = C.card, border = C.line, ink = C.ink, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: fill, border: `4px solid ${border}`, borderRadius: 18, fontSize: size, fontWeight: 900, color: ink, ...style }}>
    {children}
  </div>
);

const CHOICES = ['5', '6', '7', '12', '13'];
const AnsChips: React.FC<{ x: number; y: number; size?: number; lit?: (i: number) => number; green?: number; o?: number }> = ({ x, y, size = 48, lit, green = 0, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: o }}>
    {CHOICES.map((c, i) => {
      const l = lit ? lit(i) : 0;
      const isC = i === 2;
      const g = isC && green > 0;
      return (
        <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 10, background: g ? GREEN_SOFT : l > 0 ? C.violetSoft : C.card, border: `4px solid ${g ? C.green : l > 0 ? C.violet : 'transparent'}`, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.1 * l})` }}>
          <span style={{ color: C.muted, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>
          {c}
          {g && <IconTk s={44} />}
        </div>
      );
    })}
  </div>
);

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when it is not there. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    const k = ws.findIndex((_, k0) => t.every((w, j) => ws[k0 + j]?.[0] === w));
    if (k < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
    cur = k + t.length;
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

// ---------- scenes ----------
const Slots: React.FC<{ o: number; hit?: number; pick?: (c: number) => number }> = ({ o, hit = 0, pick }) => (
  <>
    {range(6).map((c) => {
      const [x] = cxy(GA, c, 0);
      const bad = c === 5 && hit > 0;
      const p = pick ? pick(c) : 0;
      return (
        <g key={c} opacity={o}>
          <rect x={x - 40} y={124} width={80} height={58} rx={14} fill={bad ? RED_SOFT : C.card} stroke={bad ? C.red : C.violet} strokeWidth={4} strokeDasharray="10 8" />
          {p > 0 && <text x={x} y={155} fill={C.violet} opacity={p} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">{val(GA, c, PICKS[c][1])}</text>}
        </g>
      );
    })}
  </>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: GP = { ...GA, gx: 570, gy: 250 };
  return (
    <>
      <Text x={960} y={118} w={1750} size={68} weight={900} align="center" style={fadeUp(f, 0)}>
        Divisors of 360: when MUST one divide another?
      </Text>
      <Stage>
        <g opacity={0.3 * ease(f, 0, 10)}>
          <GridView g={g} cell={() => ({})} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 380, top: 735, display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, wf(scene, 0, 'how soon')) }}>
        {range(9).map((i) => (
          <div key={i} style={{ width: 110, height: 84, boxSizing: 'border-box', border: `4px dashed ${C.violet}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.violet }}>?</div>
        ))}
        <div style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>{'…'}</div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = sq(scene, 3, 'five six seven twelve thirteen');
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 150, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '36px 50px', fontSize: 54, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        What is the <Mark on={wf(scene, 2, 'fewest')}>fewest</Mark> positive <Mark on={wf(scene, 1, 'divisors')}>divisors of <Tex tex="360" size={58} /></Mark> you must choose{' '}
        <Mark on={wf(scene, 2, 'to be sure')}>to be sure</Mark> that one chosen divisor divides another chosen divisor?
      </div>
      <AnsChips x={552} y={560} size={64} o={ease(f, 10, 10)} lit={(i) => win(f, lit[i], lit[i] + 26, 6)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [a8, a45] = [wf(scene, 0, 'eight'), wf(scene, 0, 'forty five')];
  const a4 = wf(scene, 1, 'four');
  const a12 = wf(scene, 1, 'twelve');
  return (
    <>
      <ChipBox x={230} y={190} w={170} h={110} size={72} border={C.violet} style={fadeUp(f, a8)}>8</ChipBox>
      <ChipBox x={470} y={190} w={170} h={110} size={72} border={C.violet} style={fadeUp(f, a45)}>45</ChipBox>
      <div style={{ position: 'absolute', left: 230, top: 330, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 800, ...fadeUp(f, a45 + 20) }}>
        both go into 360 <IconTk />
      </div>
      <div style={{ position: 'absolute', left: 230, top: 420, ...fadeUp(f, a45 + 40) }}>
        <Tex tex="8 \times 45 = 360" size={68} />
      </div>
      <ChipBox x={1060} y={190} w={170} h={110} size={72} border={C.red} style={fadeUp(f, a4)}>4</ChipBox>
      <ChipBox x={1480} y={190} w={170} h={110} size={72} border={C.red} style={fadeUp(f, a12)}>12</ChipBox>
      <Stage>
        <Arr a={[1245, 245]} b={[1465, 245]} color={C.red} o={ease(f, a12 + 14, 12)} />
      </Stage>
      <Text x={1060} y={330} w={700} size={52} color={C.red} style={fadeUp(f, a12 + 30)}>4 divides 12</Text>
      <Text x={1060} y={405} w={700} size={64} weight={900} color={C.red} style={fadeUp(f, a12 + 46)}>a match!</Text>
      <Pill x={330} y={625} color={C.violet} style={{ ...fadeUp(f, wf(scene, 2, 'two picks')), fontSize: 48 }}>
        2 picks: lucky
      </Pill>
      <Pill x={330} y={735} color={C.red} style={{ ...fadeUp(f, wf(scene, 2, 'to be sure')), fontSize: 48 }}>
        to be sure: plan for the unluckiest
      </Pill>
    </>
  );
};

const makePause = (prompt: string, withChips: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={540} y={230} w={900} size={56} weight={800} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      {withChips && <AnsChips x={120} y={470} size={52} o={ease(f, 12, 10)} />}
      <Countdown scene={scene} seconds={5} x={1500} y={470} tick={TICK} />
    </>
  );
};

const PICKS: [number, number][] = [[0, 3], [1, 2], [2, 2], [3, 1], [4, 1], [5, 0]];

const Sol1Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bot = sq(scene, 3, 'one three five nine fifteen forty', 'divisors');
  const rowF = sq(scene, 4, 'two four eight', 'times');
  const botO = (c: number) => ease(f, bot[c], 8);
  const rowO = (r: number, c: number) => ease(f, rowF[r - 1] + c * 3, 8);
  const px = 1180;
  return (
    <>
      <Stage>
        <GridView
          g={GA}
          slot={ease(f, wf(scene, 0, 'grid'), 14)}
          cell={(c, r) => ({ o: r === 0 ? botO(c) : rowO(r, c) })}
          labels={(r) => (r === 0 ? botO(0) : ease(f, rowF[r - 1], 8))}
        />
      </Stage>
      <Pill x={GA.gx + 100} y={655} color={C.violet} style={{ ...fadeUp(f, wf(scene, 3, 'become')), fontSize: 48 }}>odd divisors of 45</Pill>
      <div style={{ position: 'absolute', left: px, top: 190, ...fadeUp(f, wf(scene, 1, 'three hundred sixty')) }}><Tex tex="360 = 8 \times 45" size={58} /></div>
      <div style={{ position: 'absolute', left: px, top: 270, ...fadeUp(f, wf(scene, 1, 'three twos')) }}><Tex tex="8 = 2\times2\times2" size={56} /></div>
      <Text x={px} y={350} w={680} size={48} weight={800} color={C.violet} style={fadeUp(f, wf(scene, 1, 'odd'))}>45 is odd</Text>
      <Box x={px} y={430} w={690} border={C.violet} style={{ padding: '12px 26px', ...fadeUp(f, wf(scene, 2, 'every')) }}>
        <div style={{ lineHeight: 1.45 }}>
          <div>divisor =</div>
          <div style={{ color: C.violet }}>(odd divisor of 45)</div>
          <div style={{ color: C.amber }}>{'×'} (some twos)</div>
        </div>
      </Box>
      <div style={{ position: 'absolute', left: px, top: 675, ...fadeUp(f, wf(scene, 5, 'twenty four')) }}><Tex tex="6 \times 4 = 24" size={62} /></div>
      <div style={{ position: 'absolute', left: px, top: 760, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 800, ...fadeUp(f, wf(scene, 5, 'each')) }}>
        each divisor once <IconTk s={46} />
      </div>
    </>
  );
};

const Sol1Bound: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const col = 1;
  const colOn = wf(scene, 0, 'column');
  const focus = win(f, colOn, at(scene, 2, 0), 10); // dims the other columns
  const up = sq(scene, 1, 'going each multiple');
  const same = wf(scene, 2, 'same column');
  const t0 = wf(scene, 3, 'numbers') + 4;
  const slotsO = ease(f, t0 - 6, 10);
  const slotX = (c: number) => cxy(GA, c, 0)[0];
  const tokenFrom = (i: number): Pt => [1230 + i * 80, 153];
  const tokenTo = (i: number): Pt => (i < 6 ? [slotX(i), 153] : [slotX(5) + 26, 153]);
  const clash = ease(f, wf(scene, 3, 'share'), 6);
  const px = 1180;
  return (
    <>
      <Stage>
        <GridView
          g={GA}
          cell={(c) =>
            c === col
              ? { fill: AMB_SOFT, stroke: C.amber, sw: 5 * ease(f, colOn, 10) + 3, o: 1 }
              : { o: 1 - 0.65 * focus }
          }
          labels={() => 1}
        />
        {[0, 1, 2].map((r) => {
          const [x, y] = cxy(GA, col, r);
          const o = win(f, up[r], same, 8);
          return (
            <g key={r} opacity={o}>
              <rect x={x - 46} y={y - 55 - 24} width={92} height={48} rx={24} fill={C.amber} />
              <text x={x} y={y - 55} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">{'\u00d7'}2</text>
            </g>
          );
        })}
        {[0, 2].map((r) => <Ring key={r} g={GA} c={col} r={r} color={C.violet} o={win(f, same, at(scene, 3, 0), 8)} />)}
        <Slots o={slotsO} hit={clash} />
        {range(7).map((i) => {
          const s = t0 + i * 11;
          const p = ease(f, s, 14);
          const a = tokenFrom(i);
          const b = tokenTo(i);
          const x = a[0] + (b[0] - a[0]) * p;
          const bad = i >= 5 && clash > 0;
          return (
            <circle key={i} cx={x} cy={153} r={26} fill={bad ? C.red : C.violet} opacity={ease(f, s - 10, 8)} stroke="#fff" strokeWidth={4} />
          );
        })}
        <Xx x={slotX(5) + 84} y={153} s={50} o={clash} />
      </Stage>
      <Text x={px} y={225} w={700} size={48} color={C.amber} style={fadeUp(f, colOn)}>one column: 3, 6, 12, 24</Text>
      <Text x={px} y={300} w={700} size={48} color={C.amber} style={fadeUp(f, wf(scene, 1, 'smaller'))}>smaller divides bigger</Text>
      <Text x={px} y={375} w={700} size={48} weight={800} color={C.violet} style={fadeUp(f, same)}>same column {'→'} match</Text>
      <Text x={px} y={450} w={700} size={48} color={C.violet} style={fadeUp(f, wf(scene, 3, 'seven'))}>7 picks, 6 columns</Text>
      <Text x={px} y={525} w={700} size={48} color={C.red} style={fadeUp(f, wf(scene, 3, 'share'))}>two share a column</Text>
      <Text x={px} y={610} w={700} size={56} weight={900} style={fadeUp(f, wf(scene, 4, 'always'))}>7 picks: always a match</Text>
      <Text x={px} y={690} w={700} size={60} weight={900} color={C.amber} style={fadeUp(f, wf(scene, 4, 'fewer'))}>fewer?</Text>
    </>
  );
};

const Sol1Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const px = 1180;
  const done = wf(scene, 7, 'seven');
  const l3 = sq(scene, 3, 'eight twelve twenty', 'twos');
  const l4 = [wf(scene, 4, 'eighteen'), wf(scene, 4, 'thirty'), wf(scene, 4, 'forty five')];
  const pickT = [...l3, ...l4];
  const pickO = (i: number) => ease(f, pickT[i], 8);
  const green = ease(f, done, 8);
  const [x1] = cxy(GA, 1, 0);
  const [x3] = cxy(GA, 3, 0);
  const arcT = wf(scene, 1, 'three');
  const arcO = win(f, arcT, at(scene, 2, 0), 10);
  const ruleT = wf(scene, 2, 'smaller');
  const chkT = wf(scene, 5, 'twelve');
  const chk = win(f, chkT, at(scene, 6, 0) + 6, 8);
  const showChips = ease(f, wf(scene, 6, 'six'), 12);
  const gone = at(scene, 5, 0);
  return (
    <>
      <Stage>
        <GridView
          g={GA}
          cell={(c, r) => {
            const col1 = (c === 1 || c === 3) && arcO > 0 ? { fill: C.violetSoft, stroke: C.violet } : {};
            const pair = chk > 0 && ((c === 1 && r === 2) || (c === 4 && r === 1)) ? { fill: AMB_SOFT, stroke: C.amber, sw: 6 } : {};
            return { ...col1, ...pair };
          }}
          labels={() => 1}
        />
        <Slots o={ease(f, wf(scene, 0, 'six'), 12)} pick={pickO} />
        <path d={`M ${x1} 640 Q ${(x1 + x3) / 2} 745 ${x3 - 18} 652`} stroke={C.violet} strokeWidth={8} fill="none" opacity={arcO} strokeLinecap="round" />
        <polygon points={`${x3 + 2},636 ${x3 - 10},665 ${x3 - 29},642`} fill={C.violet} opacity={arcO} />
        {PICKS.map(([c, r], i) => <Ring key={i} g={GA} c={c} r={r} color={green > 0.5 ? C.green : C.violet} o={pickO(i)} />)}
      </Stage>
      <Text x={(x1 + x3) / 2} y={730} w={400} size={48} weight={900} color={C.violet} align="center" style={{ opacity: arcO }}>3 divides 9</Text>
      <Box x={px} y={190} w={690} border={C.violet} style={{ padding: '10px 24px', opacity: win(f, ruleT, gone), fontSize: 48 }}>
        <div>smaller odd number</div>
        <div style={{ color: C.violet }}>{'→'} MORE twos</div>
      </Box>
      <Text x={px} y={360} w={700} size={48} color={C.violet} style={{ opacity: win(f, l3[0], gone) }}>1: three twos</Text>
      <Text x={px} y={425} w={700} size={48} color={C.violet} style={{ opacity: win(f, l3[1], gone) }}>3, 5: two twos</Text>
      <Text x={px} y={490} w={700} size={48} color={C.violet} style={{ opacity: win(f, l4[0], gone) }}>9, 15: one two</Text>
      <Text x={px} y={555} w={700} size={48} color={C.violet} style={{ opacity: win(f, l4[2] + 20, gone) }}>45: no twos</Text>
      <div style={{ position: 'absolute', left: px, top: 200, opacity: chk }}>
        <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.5 }}>
          <div style={{ opacity: ease(f, chkT, 8) }}><Tex tex="12 = 2\cdot2\cdot3" size={52} /> <span style={{ color: C.amber }}>two twos</span></div>
          <div style={{ opacity: ease(f, wf(scene, 5, 'thirty'), 8) }}><Tex tex="30 = 2\cdot3\cdot5" size={52} /> <span style={{ color: C.amber }}>one two</span></div>
          <div style={{ color: C.red, opacity: ease(f, wf(scene, 5, "can't"), 8) }}>12 can't divide 30</div>
        </div>
      </div>
      <Text x={px} y={250} w={700} size={60} weight={900} style={{ opacity: ease(f, wf(scene, 6, 'six'), 8) }}>6 picks: no match</Text>
      <div style={{ position: 'absolute', left: px, top: 335, opacity: ease(f, wf(scene, 6, 'next'), 8) * (1 - green) }}><Tex tex="6 + 1 = {?}" size={72} /></div>
      <div style={{ position: 'absolute', left: px, top: 335, opacity: green }}><Tex tex="6 + 1 = 7" size={72} /></div>
      <AnsChips x={330} y={730} size={52} o={showChips} green={green} />
      <Answer x={1650} y={650} value="7" start={lineEnd(scene, 7)} chime={CHIME} />
    </>
  );
};

const PrimeChips: React.FC<{ x: number; y: number; items: number[]; w?: number; size?: number; o?: (i: number) => number; hl?: number; hlFrom?: number }> = ({ x, y, items, w = 100, size = 56, o, hl, hlFrom = 99 }) => (
  <>
    {items.map((p, i) => (
      <ChipBox key={i} x={x + i * (w + 14)} y={y} w={w} h={78} size={size} border={hl && i >= hlFrom ? C.amber : p === 2 ? C.blue : p === 3 ? C.violet : C.primary} fill={hl && i >= hlFrom ? AMB_SOFT : C.card} style={{ opacity: o ? o(i) : 1 }}>
        {p}
      </ChipBox>
    ))}
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = [2, 2, 2, 3, 3, 5];
  const pT = sq(scene, 1, 'two two two three three five');
  const t12 = wf(scene, 2, 'twelve');
  const t36 = wf(scene, 2, 'thirty six');
  const t18 = wf(scene, 3, 'eighteen');
  const r12 = ease(f, t12, 8);
  const r36 = win(f, t36, t18 - 6, 8);
  const r18 = ease(f, t18, 8);
  return (
    <>
      <Text x={240} y={215} w={330} size={72} weight={900} style={fadeUp(f, wf(scene, 0, 'three hundred sixty'))}>360 =</Text>
      <PrimeChips x={540} y={215} items={P} w={110} size={60} o={(i) => ease(f, pT[i], 8)} />
      <Pill x={620} y={325} color={C.violet} style={{ ...fadeUp(f, wf(scene, 1, 'six prime')), fontSize: 48 }}>6 prime factors</Pill>
      <div style={{ opacity: r12 }}>
        <Text x={170} y={455} w={250} size={54} weight={900}>12 =</Text>
        <PrimeChips x={400} y={450} items={[2, 2, 3]} w={96} size={52} />
      </div>
      <div style={{ opacity: r36 }}>
        <Text x={170} y={555} w={250} size={54} weight={900}>36 =</Text>
        <PrimeChips x={400} y={550} items={[2, 2, 3, 3]} w={96} size={52} hl={1} hlFrom={3} />
        <Text x={960} y={470} w={700} size={48} weight={800} color={C.violet} style={fadeUp(f, wf(scene, 2, 'bigger'))}>all of 12's factors are inside 36, plus one more 3</Text>
      </div>
      <div style={{ opacity: r18 }}>
        <Text x={170} y={555} w={250} size={54} weight={900}>18 =</Text>
        <PrimeChips x={400} y={550} items={[2, 3, 3]} w={96} size={52} />
        <div style={{ position: 'absolute', left: 960, top: 455, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 800, color: C.red }}>12 doesn't divide 18 <IconTk bad s={46} /></div>
        <div style={{ position: 'absolute', left: 960, top: 555, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 800, color: C.red, opacity: ease(f, wf(scene, 3, 'never'), 8) }}>18 doesn't divide 12 <IconTk bad s={46} /></div>
      </div>
      <Pill x={470} y={690} color={C.primary} style={{ ...fadeUp(f, wf(scene, 3, 'never', 20)), fontSize: 48 }}>same count {'→'} no match</Pill>
    </>
  );
};

const LAYERS: number[][] = [[1], [2, 3, 5], [4, 6, 9, 10, 15], [8, 12, 18, 20, 30, 45], [24, 36, 40, 60, 90], [72, 120, 180], [360]];
const LY = (k: number) => 150 + k * 95;
const CW = 126; // chip pitch
const LX = (k: number, i: number) => 960 - (LAYERS[k].length * CW - 16) / 2 + i * CW;
const STAIR: Record<number, [number, number]> = { 8: [0, 3], 12: [1, 2], 20: [2, 2], 18: [3, 1], 30: [4, 1], 45: [5, 0] };

const Sol2Layers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const GS: GP = { ...GA, gx: 570, gy: 190 };
  const start = [
    wf(scene, 1, 'layer zero'),
    wf(scene, 1, 'layer one'),
    wf(scene, 2, 'layer two'),
    wf(scene, 3, 'layer three'),
    ...sq(scene, 4, 'five three one', 'smaller'),
  ];
  const mid = wf(scene, 4, 'middle');
  const tagsT = (k: number) => mid + k * 3;
  const glow = ease(f, mid + 6, 12);
  const same = wf(scene, 5, 'same');
  const fly = ease(f, same, 36);
  const others = 1 - ease(f, same - 6, 12);
  const seven = wf(scene, 5, 'seven');
  return (
    <>
      <Text x={1290} y={130} w={590} size={48} color={C.muted} style={{ opacity: (fadeUp(f, 0).opacity as number) * others }}>layer number =<br />how many prime factors</Text>
      <Stage>
        <g opacity={ease(f, same - 6, 12)}>
          <GridView g={GS} cell={() => ({ o: 0.25 })} labels={() => 1} />
        </g>
      </Stage>
      {LAYERS.map((row, k) => {
        const o = ease(f, start[k], 10) * (k === 3 ? 1 : others);
        const isG = k === 3 && glow > 0;
        const sizeTag = ease(f, tagsT(k), 8) * (k === 3 ? 1 : others);
        return (
          <div key={k}>
            <Text x={190} y={LY(k) + 8} w={260} size={48} weight={800} color={C.muted} align="left" style={{ opacity: o * (k === 3 ? others : 1) }}>layer {k}</Text>
            {row.map((v, i) => {
              const tgt = STAIR[v];
              const [tx, ty] = tgt ? cxy(GS, tgt[0], tgt[1]) : [0, 0];
              const sx = LX(k, i);
              const x = k === 3 && tgt ? sx + (tx - 55 - sx) * fly : sx;
              const y = k === 3 && tgt ? LY(k) + (ty - 37 - LY(k)) * fly : LY(k);
              const gg = k === 3;
              return (
                <ChipBox key={v} x={x} y={y} w={110} h={74} size={48} border={gg && glow > 0 ? C.green : C.violet} fill={gg && glow > 0 ? GREEN_SOFT : C.card} style={{ opacity: o, boxShadow: isG ? `0 0 ${24 * glow}px rgba(33,196,93,${0.7 * glow})` : undefined, zIndex: 3 }}>
                  {v}
                </ChipBox>
              );
            })}
            <div style={{ position: 'absolute', left: LX(k, row.length - 1) + 110 + 40, top: LY(k) + 2, width: 70, height: 70, borderRadius: '50%', background: k === 3 ? C.green : C.violetSoft, color: k === 3 ? '#fff' : C.violet, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: sizeTag * (k === 3 ? others : 1) }}>
              {row.length}
            </div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 1400, top: 300, opacity: ease(f, seven, 10) }}><Tex tex="6 + 1 = 7" size={72} /></div>
      <Pill x={330} y={645} color={C.primary} style={{ ...fadeUp(f, wf(scene, 6, 'finds')), fontSize: 48 }}>layers: find the dodge fast</Pill>
      <Pill x={330} y={745} color={C.violet} style={{ ...fadeUp(f, wf(scene, 6, 'grid')), fontSize: 48 }}>grid: nobody dodges longer</Pill>
    </>
  );
};

const RedCard: React.FC<{ x: number; y: number; letter: string; v: string }> = ({ x, y, letter, v }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, padding: '10px 36px', boxShadow: '0 8px 30px rgba(239,67,67,0.18)' }}>
    <span style={{ fontSize: 54, fontWeight: 800, color: C.muted }}>{letter}</span>
    <span style={{ fontSize: 96, fontWeight: 900, color: C.red }}>{v}</span>
  </div>
);

const REST = [1, 2, 3, 4, 6, 10, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72, 90, 120, 180, 360];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = win(f, 0, at(scene, 2, 0) + 6);
  const B = win(f, at(scene, 2, 0), at(scene, 3, 0) + 6);
  const D = win(f, at(scene, 3, 0), at(scene, 4, 0) + 6);
  const E = win(f, at(scene, 4, 0), at(scene, 5, 0) + 6);
  const L = ease(f, at(scene, 3, 0), 10);
  const merge = ease(f, wf(scene, 5, 'whole'), 24);
  const pickT = sq(scene, 0, 'eight nine five twelve', 'picking');
  const stuck = wf(scene, 1, 'stuck');
  const four = wf(scene, 1, 'four');
  const five = wf(scene, 1, 'five');
  const notT = wf(scene, 1, 'not');
  const sixT = wf(scene, 2, 'six');
  const cut = wf(scene, 3, 'cutting');
  const [gx, gy, cw] = [GA.gx, GA.gy, GA.cw];
  return (
    <>
      {/* A */}
      <div style={{ opacity: A }}>
        <RedCard x={110} y={135} letter="A" v="5" />
        {[8, 9, 5, 12].map((v, i) => (
          <ChipBox key={v} x={140 + i * 150} y={345} w={130} h={90} size={60} border={C.violet} style={{ opacity: ease(f, pickT[i], 8) }}>{v}</ChipBox>
        ))}
        <div style={{ opacity: ease(f, stuck, 10) }}>
          {REST.map((v, i) => (
            <ChipBox key={v} x={780 + (i % 8) * 134} y={170 + Math.floor(i / 8) * 80} w={120} h={64} size={48} border={C.line} ink={C.muted} style={{ background: '#eceff5' }}>{v}</ChipBox>
          ))}
          <Text x={780} y={420} w={1000} size={48} weight={800} color={C.muted}>any other divisor would match</Text>
        </div>
        <div style={{ position: 'absolute', left: 140, top: 465, opacity: ease(f, four, 8) * (1 - ease(f, five, 4)) }}><Tex tex="4 + 1 = {?}" size={66} /></div>
        <div style={{ position: 'absolute', left: 140, top: 465, opacity: ease(f, five, 8) }}><Tex tex="4 + 1 = 5" size={66} /></div>
        <Text x={110} y={605} w={200} size={48} weight={800} color={C.muted} style={{ opacity: ease(f, notT, 8) }}>layer 2</Text>
        {LAYERS[2].map((v, i) => (
          <ChipBox key={v} x={330 + i * 126} y={595} w={110} h={74} size={48} border={C.violet} style={{ opacity: ease(f, notT + i * 6, 8) }}>{v}</ChipBox>
        ))}
        <Text x={1000} y={605} w={880} size={48} weight={900} color={C.violet} style={fadeUp(f, notT + 36)}>5 picks, still no match</Text>
        <div style={{ position: 'absolute', left: 330, top: 710, transform: 'rotate(-3deg)', border: `7px solid ${C.red}`, borderRadius: 20, padding: '6px 34px', fontSize: 62, fontWeight: 900, color: C.red, ...fadeUp(f, wf(scene, 1, 'longest')) }}>stuck ≠ longest</div>
      </div>
      {/* B */}
      <div style={{ opacity: B }}>
        <RedCard x={110} y={170} letter="B" v="6" />
        {[8, 12, 20, 18, 30, 45].map((v, i) => (
          <ChipBox key={v} x={330 + i * 126} y={360} w={110} h={74} size={48} border={C.violet} style={{ opacity: ease(f, sixT + i * 8, 8) }}>{v}</ChipBox>
        ))}
        <Text x={330} y={470} w={900} size={60} weight={900} color={C.red} style={fadeUp(f, wf(scene, 2, 'still'))}>6 picks: still no match</Text>
        <Pill x={330} y={580} color={C.amber} style={{ ...fadeUp(f, wf(scene, 2, 'forgetting')), fontSize: 56 }}>+1 forgotten</Pill>
      </div>
      {/* the grid, cut into pairs (D, E) and then whole columns */}
      <div style={{ opacity: L }}>
        <Stage>
          <GridView g={GA} cell={() => ({})} labels={() => 1} />
          {range(6).map((c) =>
            [0, 1].map((h) => {
              const o = ease(f, cut + 8 + c * 12, 8) * (1 - merge);
              return o > 0 ? <rect key={`${c}-${h}`} x={gx + c * cw + 6} y={gy + h * 220 + 8} width={cw - 12} height={204} rx={20} fill="none" stroke={C.red} strokeWidth={6} opacity={o} /> : null;
            }),
          )}
          {range(6).map((c) => (
            <rect key={c} x={gx + c * cw + 4} y={gy + 4} width={cw - 8} height={432} rx={22} fill="none" stroke={C.violet} strokeWidth={7} opacity={merge} />
          ))}
        </Stage>
      </div>
      {/* D */}
      <div style={{ opacity: D }}>
        <RedCard x={1200} y={170} letter="D" v="12" />
        <Text x={1200} y={440} w={680} size={48} weight={800} color={C.red} style={fadeUp(f, wf(scene, 3, 'matching'))}>1, 2 match · 4, 8 match</Text>
      </div>
      <div style={{ position: 'absolute', left: 1200, top: 350, opacity: win(f, wf(scene, 3, 'twelve', 0, 1), at(scene, 5, 0) + 6) }}><Tex tex="6 \times 2 = 12 \text{ pairs}" size={62} /></div>
      {/* E */}
      <div style={{ opacity: E }}>
        <RedCard x={1200} y={170} letter="E" v="13" />
        <div style={{ position: 'absolute', left: 1200, top: 440, ...fadeUp(f, wf(scene, 4, 'adds')) }}><Tex tex="12 + 1 = 13" size={66} /></div>
        <Text x={1200} y={540} w={680} size={52} weight={900} color={C.red} style={fadeUp(f, wf(scene, 4, 'sure'))}>sure, but not the fewest</Text>
      </div>
      <Text x={1200} y={200} w={680} size={60} weight={900} color={C.violet} style={fadeUp(f, wf(scene, 5, 'whole'))}>whole columns</Text>
      <div style={{ position: 'absolute', left: 1200, top: 300, ...fadeUp(f, wf(scene, 5, 'seven')) }}><Tex tex="6 + 1 = 7" size={80} /></div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 190, top: 230, width: 1540, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '40px 56px', fontSize: 58, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Same question, new number: <Mark on={wf(scene, 0, 'sixty')}><Tex tex="60" size={62} /></Mark>. What is the{' '}
      <Mark on={wf(scene, 1, 'fewest')}>fewest divisors</Mark> of <Tex tex="60" size={62} /> you must choose to be sure that one divides another?
    </div>
  );
};

const VPICKS: [number, number][] = [[0, 2], [1, 1], [2, 1], [3, 0]]; // 4, 6, 10, 15

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const px = 980;
  const bT = sq(scene, 1, 'one three five fifteen', 'divisors');
  const gridT = wf(scene, 1, 'grid');
  const bot = (c: number) => ease(f, bT[c], 8);
  const up = (r: number) => ease(f, gridT + (r - 1) * 14, 10) * 0.45;
  const pT = sq(scene, 3, 'four six ten fifteen', 'holds');
  const pickO = (i: number) => ease(f, pT[i], 8);
  const end = lineEnd(scene, 4);
  const done = ease(f, end, 8);
  const pickAt = (c: number, r: number) => {
    const i = VPICKS.findIndex((p) => p[0] === c && p[1] === r);
    return i < 0 ? 0 : pickO(i);
  };
  return (
    <>
      <Stage>
        <GridView
          g={GC}
          slot={ease(f, 0, 10)}
          cell={(c, r) => ({ o: r === 0 ? bot(c) : Math.max(up(r), pickAt(c, r)) })}
          labels={(r) => (r === 0 ? bot(0) : up(r) * 2)}
        />
        {VPICKS.map(([c, r], i) => <Ring key={i} g={GC} c={c} r={r} color={done > 0.5 ? C.green : C.violet} o={pickO(i)} />)}
      </Stage>
      <div style={{ position: 'absolute', left: px, top: 178, ...fadeUp(f, wf(scene, 0, 'sixty')) }}><Tex tex="60 = 4 \times 15" size={62} /></div>
      <Text x={px} y={270} w={700} size={48} weight={800} color={C.violet} style={fadeUp(f, wf(scene, 0, 'odd'))}>15 is odd</Text>
      <Text x={px} y={345} w={700} size={48} weight={800} color={C.violet} style={fadeUp(f, wf(scene, 1, 'four columns'))}>4 columns</Text>
      <div style={{ position: 'absolute', left: px, top: 430, ...fadeUp(f, wf(scene, 2, 'sixty')) }}><Tex tex="60 = 2\cdot2\cdot3\cdot5" size={56} /></div>
      <Text x={px} y={510} w={700} size={48} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 2, 'four prime'))}>4 prime factors</Text>
      <Text x={px} y={580} w={700} size={48} weight={800} color={C.primary} style={fadeUp(f, wf(scene, 2, 'layer two'))}>middle: layer 2</Text>
      <Text x={px} y={650} w={700} size={48} weight={800} color={C.violet} style={fadeUp(f, wf(scene, 3, 'that\'s'))}>4 picks: no match</Text>
      <div style={{ position: 'absolute', left: px, top: 725, opacity: ease(f, wf(scene, 4, 'one more'), 8) * (1 - done) }}><Tex tex="4 + 1 = {?}" size={72} /></div>
      <div style={{ position: 'absolute', left: px, top: 725, opacity: done }}><Tex tex="4 + 1 = 5" size={72} /></div>
      <Answer x={1700} y={700} value="5" start={end} chime={CHIME} />
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}><Tk x={1815} y={590} s={80} o={done} /></svg>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: GP = { gx: 950, gy: 330, cw: 150, ch: 100, cols: COLS, size: 48 };
  const two = wf(scene, 2, 'biggest');
  const glow = ease(f, two + 10, 12);
  const colsT = wf(scene, 2, 'columns');
  return (
    <>
      <Box x={330} y={160} w={1260} border={C.green} style={{ ...fadeUp(f, 0), textAlign: 'center', fontSize: 64, fontWeight: 900, whiteSpace: 'normal' }}>
        To be sure: <span style={{ opacity: ease(f, wf(scene, 1, 'longest'), 10) }}>longest dodge + 1</span>
      </Box>
      <div style={{ opacity: ease(f, two, 10) }}>
        {[2, 3, 4].map((k, j) => (
          <div key={k}>
            <Text x={50} y={340 + j * 110 + 4} w={190} size={48} weight={800} color={C.muted}>layer {k}</Text>
            {LAYERS[k].map((v, i) => {
              const sx = 250 + i * 110;
              const gl = k === 3 && glow > 0;
              return (
                <ChipBox key={v} x={sx} y={340 + j * 110} w={98} h={74} size={48} border={gl ? C.green : C.line} fill={gl ? GREEN_SOFT : C.card} ink={k === 3 ? C.ink : C.muted} style={{ boxShadow: gl ? `0 0 ${24 * glow}px rgba(33,196,93,${0.7 * glow})` : undefined }}>
                  {v}
                </ChipBox>
              );
            })}
          </div>
        ))}
      </div>
      <div style={{ opacity: ease(f, colsT, 10) }}>
        <Stage>
          <GridView g={g} cell={() => ({})} />
          {range(6).map((c) => (
            <rect key={c} x={g.gx + c * g.cw + 3} y={g.gy + 2} width={g.cw - 6} height={4 * g.ch - 4} rx={18} fill="none" stroke={C.violet} strokeWidth={6} />
          ))}
        </Stage>
      </div>
      <SignOff start={at(scene, 3, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Fewest divisors of 360 to be sure one divides another?', true),
  'sol1-grid': Sol1Grid,
  'sol1-bound': Sol1Bound,
  'sol1-build': Sol1Build,
  sol2: Sol2,
  'sol2-layers': Sol2Layers,
  traps: Traps,
  variant: Variant,
  try2: makePause('Fewest divisors of 60 to be sure one divides another?', false),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: four divisors, one red arrow 4 -> 24 and an open "+ ?" chip. No grid, no answer.
const TChip: React.FC<{ x: number; y: number; v: string; stroke?: string; dash?: boolean }> = ({ x, y, v, stroke = C.violet, dash }) => (
  <g>
    <rect x={x} y={y} width={150} height={110} rx={24} fill={C.card} stroke={stroke} strokeWidth={7} strokeDasharray={dash ? '14 10' : undefined} />
    <text x={x + 75} y={y + 57} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={72} textAnchor="middle" dominantBaseline="central">{v}</text>
  </g>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Sure', <span key="y" style={{ color: C.red }}>Yet?</span>]}>
    <svg viewBox="0 0 660 560" style={{ width: '100%', height: '100%' }}>
      <TChip x={30} y={40} v="4" stroke={C.red} />
      <TChip x={470} y={90} v="24" stroke={C.red} />
      <Arr a={[200, 95]} b={[455, 140]} color={C.red} w={12} head={26} />
      <TChip x={70} y={250} v="9" />
      <TChip x={400} y={290} v="10" />
      <TChip x={230} y={440} v="+ ?" dash />
    </svg>
  </ThumbFrame>
);

export type { Scene };

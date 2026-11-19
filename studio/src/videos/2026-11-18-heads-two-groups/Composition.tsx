import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-heads-two-groups';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const GREY = '#aab0bd';
const INF = 1e9;

// ---------- timing: a frame that lands on a spoken word ----------
const strip = (s: string) => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
/** Frame (scene-relative) near where `word` is spoken in line i (estimated from its place in the text). */
const W = (scene: Scene, i: number, word: string, off = 0.03) => {
  const l = scene.lines[i];
  const t = strip(l.text).toLowerCase();
  const k = t.indexOf(word.toLowerCase());
  const frac = k < 0 ? 0.5 : k / t.length;
  return l.from + Math.round(l.frames * Math.min(0.96, Math.max(0, frac + off)));
};

// ---------- coin row ----------
type Geo = { x0: number; y: number; pitch: number; r: number };
type FaceState = [number, string];
const mx = (g: Geo, k: number) => g.x0 + g.pitch * k; // x of mark k (0 = before coin 1)
const cx = (g: Geo, i: number) => g.x0 + g.pitch * (i + 0.5); // x of coin i

/** Face of every coin at frame f, from a list of [frame, row] states (' ' = blank coin). A coin flips (squash) when its face changes. */
const facesAt = (f: number, states: FaceState[], stagger = 2) => {
  const n = states[0][1].length;
  return Array.from({ length: n }, (_, i) => {
    let ch = states[0][1][i];
    let t0 = -1000;
    for (const [fr, s] of states.slice(1)) {
      if (s[i] === ch) continue;
      const t = fr + i * stagger;
      if (f < t) break;
      ch = s[i];
      t0 = t;
    }
    return { ch, t0 };
  });
};

const Coin: React.FC<{ x: number; y: number; r: number; ch: string; t0: number; ring?: [string, number]; o?: number }> = ({ x, y, r, ch, t0, ring, o = 1 }) => {
  const f = useCurrentFrame();
  const p = Math.min(1, Math.max(0, (f - t0 + 5) / 10));
  const sx = Math.max(0.04, Math.abs(Math.cos(Math.PI * p)));
  const isH = ch === 'H';
  const blank = ch === ' ';
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} 1)`} opacity={o}>
      <circle r={r} fill={isH ? C.primary : blank ? '#eef0f6' : '#fff'} stroke={isH ? C.primary : blank ? C.line : GREY} strokeWidth={blank ? 5 : 6} />
      {!blank && (
        <text y={2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(56, r * 1.25)} fill={isH ? '#fff' : '#8a91a0'}>
          {ch}
        </text>
      )}
      {ring && f >= ring[1] && <circle r={r + 9} fill="none" stroke={ring[0]} strokeWidth={9} opacity={ease(f, ring[1], 6)} />}
    </g>
  );
};

const CoinRow: React.FC<{ g: Geo; states: FaceState[]; rings?: Record<number, [string, number]>; o?: number; dim?: number[] }> = ({ g, states, rings = {}, o = 1, dim = [] }) => {
  const f = useCurrentFrame();
  const fs = facesAt(f, states);
  return (
    <g>
      {fs.map((c, i) => (
        <Coin key={i} x={cx(g, i)} y={g.y} r={g.r} ch={c.ch} t0={c.t0} ring={rings[i]} o={o * (dim.includes(i) ? 0.35 : 1)} />
      ))}
    </g>
  );
};

/** Purple bracket under coins from..to-1 (a group of heads). */
const Bracket: React.FC<{ g: Geo; from: number; to: number; start: number; end?: number; color?: string }> = ({ g, from, to, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (1 - ease(f, end, 8));
  if (p <= 0) return null;
  const a = mx(g, from) + 12;
  const b = mx(g, to) - 12;
  const y = g.y + g.r + 20;
  return <path d={`M ${a} ${y - 16} L ${a} ${y} L ${b} ${y} L ${b} ${y - 16}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={Math.min(1, p * 3)} />;
};

/** A grey tick mark between coins. */
const Tick: React.FC<{ g: Geo; k: number; start: number; end?: number; o?: number }> = ({ g, k, start, end = INF, o = 1 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (1 - ease(f, end, 8));
  if (p <= 0.01) return null;
  const h = (g.r + 16) * Math.min(1, p);
  return <line x1={mx(g, k)} y1={g.y - h} x2={mx(g, k)} y2={g.y + h} stroke="#b4bac8" strokeWidth={7} strokeLinecap="round" opacity={o} />;
};

/** A purple flag on a mark: tall pole, optional "start" / "end" label. */
const Flag: React.FC<{ g: Geo; k: number; kind?: 'start' | 'end'; start: number; end?: number; label?: boolean }> = ({ g, k, kind, start, end = INF, label = true }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (1 - ease(f, end, 8));
  if (p <= 0.01) return null;
  const x = mx(g, k);
  const top = g.y - g.r - 64;
  const bot = g.y + g.r + 14;
  const t = bot - (bot - top) * Math.min(1, p);
  return (
    <g opacity={Math.min(1, p * 2)}>
      <line x1={x} y1={bot} x2={x} y2={t} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
      <circle cx={x} cy={t} r={13} fill={VIO} />
      {label && kind && (
        <text x={x} y={top - 26} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={40} fill={VIO}>
          {kind}
        </text>
      )}
    </g>
  );
};

/** A ring under a mark ("leave out", "glow"). */
const Ring: React.FC<{ g: Geo; k: number; start: number; end?: number; color?: string; rad?: number }> = ({ g, k, start, end = INF, color = C.amber, rad }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (1 - ease(f, end, 8));
  if (p <= 0.01) return null;
  return <circle cx={mx(g, k)} cy={g.y} r={(rad ?? g.r + 34) * Math.min(1, p)} fill="none" stroke={color} strokeWidth={8} strokeDasharray="14 10" opacity={Math.min(1, p)} />;
};

const Lock: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (1 - ease(f, end, 8));
  if (p <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <path d="M -14 -6 L -14 -18 A 14 14 0 0 1 14 -18 L 14 -6" fill="none" stroke={C.red} strokeWidth={8} strokeLinecap="round" />
      <rect x={-24} y={-8} width={48} height={36} rx={9} fill={C.red} />
    </g>
  );
};

// ---------- small layout helpers ----------

/** Show children from frame a to frame b (fade in / out), full-screen overlay. */
const Win: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b = INF, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, a, 10) * (1 - ease(f, b - 7, 7)), transform: `translateY(${(1 - ease(f, a, 12)) * 18}px)` }}>{children}</div>;
};

/** A maths line whose pieces appear one after another. Pieces are KaTeX strings (or nodes). */
const EqSeq: React.FC<{ x: number; y: number; parts: [React.ReactNode, number][]; size?: number; color?: string; gap?: number; center?: boolean }> = ({ x, y, parts, size = 64, color = C.ink, gap = 18, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      {parts.map(([p, s], i) => (
        <div key={i} style={fadeUp(f, s, 10)}>
          {typeof p === 'string' ? <Tex tex={p} size={size} color={color} /> : p}
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode; size?: number }> = ({ x, y, start, color = C.ink, children, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: C.card, border: `4px solid ${color}`, borderRadius: 22, padding: '8px 28px', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start, 12) }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Dfrac = (a: string, b: string) => `\\dfrac{${a}}{${b}}`;
const CH_TEX = [Dfrac('7', '32'), Dfrac('35', '128'), Dfrac('15', '32'), Dfrac('35', '64'), Dfrac('5', '8')];
const chItems = () => CH_TEX.map((t, i) => <Tex key={i} tex={t} size={52} />);

const PROMPT7 = 'A fair coin is flipped 7 times. What is the probability that the heads form exactly 2 separate groups?';
const PAREN = '(A group is one or more heads in a row, with tails on both sides or at the ends.)';

// shared geometry
const G7: Geo = { x0: 505, y: 480, pitch: 130, r: 48 }; // 7 coins, centred
const BLANK7 = ' '.repeat(7);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gl: Geo = { x0: 100, y: 540, pitch: 100, r: 42 };
  const gr: Geo = { x0: 1020, y: 540, pitch: 100, r: 42 };
  const eqAt = W(scene, 0, 'Exactly', 0.0);
  const one = [0, 'THHHHTT'] as FaceState;
  const three = [0, 'HTHHTTH'] as FaceState;
  return (
    <>
      <Stage>
        <CoinRow g={gl} states={[one]} />
        <CoinRow g={gr} states={[three]} />
        <Bracket g={gl} from={1} to={5} start={at(scene, 0, 0.3)} />
        <Bracket g={gr} from={0} to={1} start={at(scene, 0, 0.4)} />
        <Bracket g={gr} from={2} to={4} start={at(scene, 0, 0.47)} />
        <Bracket g={gr} from={6} to={7} start={at(scene, 0, 0.54)} />
      </Stage>
      <Chip x={790} y={170} start={0} color={VIO}>7 flips</Chip>
      <Label x={450} y={330} start={0} size={72}>1 group</Label>
      <Label x={1370} y={330} start={0} size={72}>3 groups</Label>
      <Label x={910} y={650} start={eqAt + 20} size={40} color={C.green}>equally likely</Label>
      <div style={{ position: 'absolute', left: 910 - 90, top: 540 - 100, width: 180, textAlign: 'center', fontSize: 170, fontWeight: 900, color: C.green, transform: `scale(${pop(f, eqAt + 20)})`, opacity: f >= eqAt + 20 ? 1 : 0 }}>=</div>
    </>
  );
};

const PromptCard: React.FC<{ y?: number; marks?: [number, number] }> = ({ y = 160, marks }) => {
  return (
    <div style={{ position: 'absolute', left: 80, top: y, width: 1760, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.3 }}>
        A fair coin is flipped 7 times. What is the probability that the heads form{' '}
        {marks ? <Mark on={marks[0]}>exactly 2 separate groups</Mark> : 'exactly 2 separate groups'}?
      </div>
      <div style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.3, marginTop: 10, color: '#555' }}>
        {marks ? (
          <>
            (A group is one or more heads in a row, with tails on both sides <Mark on={marks[1]}>or at the ends</Mark>.)
          </>
        ) : (
          PAREN
        )}
      </div>
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Geo = { ...G7, y: 500 };
  const pulse = 1 + 0.05 * Math.sin(Math.min(1, Math.max(0, (f - at(scene, 3, 0)) / 24)) * Math.PI);
  return (
    <>
      <div style={fadeUp(f, 0, 12)}>
        <PromptCard marks={[at(scene, 1, 0.45), W(scene, 2, 'or at the ends', 0)]} />
      </div>
      <Stage>
        <CoinRow g={g} states={[[0, BLANK7], [at(scene, 0, 0.4), 'HTTHHTT']]} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '960px 700px', transform: `scale(${pulse})`, ...fadeUp(f, 4, 12) }}>
        <Choices x={440} y={600} start={() => 4} items={chItems()} />
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Geo = { ...G7, y: 410 };
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 150, width: 1760, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '14px 30px', fontSize: 38, fontWeight: 700, lineHeight: 1.3, color: '#555', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 8) }}>
        {PROMPT7}
      </div>
      <Win a={at(scene, 1, 0)} b={INF}>
        <Stage>
          <CoinRow g={g} states={[[0, 'THHTHHH']]} />
          <Bracket g={g} from={1} to={3} start={at(scene, 1, 0.4)} />
          <Bracket g={g} from={4} to={7} start={at(scene, 1, 0.55)} />
          {f >= at(scene, 1, 0.75) && <circle cx={cx(g, 3)} cy={g.y} r={g.r + 12} fill="none" stroke={C.amber} strokeWidth={9} opacity={ease(f, at(scene, 1, 0.75), 8)} />}
        </Stage>
      </Win>
      <EqSeq x={960} y={500} center size={60} gap={14} parts={[[<Text key="a" x={0} y={0} w={0} size={1}> </Text>, INF], ['2\\times2\\times\\cdots\\times2', at(scene, 2, 0.35)], ['=\\,2^7', at(scene, 2, 0.58)], ['=\\,128', at(scene, 2, 0.75)]]} />
      <Label x={960} y={590} start={at(scene, 2, 0.8)} size={44} color={C.muted}>equally likely rows</Label>
      <Win a={at(scene, 3, 0.1)}>
        <EqSeq x={960} y={690} center size={46} parts={[['\\dfrac{\\text{rows with exactly 2 groups}}{128}', at(scene, 3, 0.35)]]} />
      </Win>
    </>
  );
};

const makePause = (prompt: string, n: number, hasParen: boolean, choices: boolean, y0: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const g: Geo = { x0: 80, y: 600, pitch: n === 7 ? 130 : 120, r: 46 };
  return (
    <>
      <Text x={80} y={170} w={1130} size={50} style={fadeUp(f, 4)}>
        {prompt}
      </Text>
      {hasParen && (
        <Text x={80} y={y0} w={1130} size={40} weight={600} color="#555" style={fadeUp(f, 8)}>
          {PAREN}
        </Text>
      )}
      {choices && <Choices x={80} y={y0 + 150} start={() => 10} items={chItems()} />}
      {!choices && (
        <Stage>
          <CoinRow g={{ ...g, y: 520 }} states={[[0, ' '.repeat(n)]]} />
        </Stage>
      )}
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

// ---------- Solution 1 ----------
const S1: number[][] = [
  [2, 5, 6, 15, 1, 15],
  [3, 4, 5, 10, 2, 20],
  [4, 3, 4, 6, 3, 18],
  [5, 2, 3, 3, 4, 12],
  [6, 1, 2, 1, 5, 5],
];
const S1_COLS: [string, number][] = [['heads', 120], ['tails', 120], ['gaps', 120], ['pairs of gaps', 180], ['cut spots', 160], ['rows', 150]];
const TX = 1030;
const TY = 150;
const HDR = 84;
const RH = 90;

/** The Solution 1 table. starts[r][c] = frame a cell appears (INF = not yet). */
const S1Table: React.FC<{ starts: number[][]; totalAt: number; hl?: number; rowAt?: number }> = ({ starts, totalAt, hl = -1, rowAt = 0 }) => {
  const f = useCurrentFrame();
  const W_ = S1_COLS.reduce((a, c) => a + c[1], 0);
  const xs = S1_COLS.reduce<number[]>((acc, c, i) => [...acc, acc[i] + c[1]], [0]);
  return (
    <>
      <div style={{ position: 'absolute', left: TX, top: TY, width: W_, height: HDR, display: 'flex', ...fadeUp(f, rowAt, 12) }}>
        {S1_COLS.map(([t, w], i) => (
          <div key={i} style={{ width: w, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 34, fontWeight: 800, lineHeight: 1.1, color: C.muted }}>
            {t}
          </div>
        ))}
      </div>
      {S1.map((row, r) => {
        const rs = Math.min(...starts[r]);
        return (
          <div key={r} style={{ position: 'absolute', left: TX, top: TY + HDR + r * RH, width: W_, height: RH - 10, background: hl === r ? C.violetSoft : C.card, borderRadius: 18, boxShadow: '0 3px 10px rgba(30,40,80,0.06)', opacity: ease(f, rs, 8) }}>
            {row.map((v, c) => (
              <div key={c} style={{ position: 'absolute', left: xs[c], top: 0, width: S1_COLS[c][1], height: RH - 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: c === 5 ? C.green : c === 0 ? VIO : C.ink, ...fadeUp(f, starts[r][c], 10), opacity: ease(f, starts[r][c], 10) }}>
                {v}
              </div>
            ))}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: TX, top: TY + HDR + 5 * RH + 10, width: W_, height: RH - 10, display: 'flex', alignItems: 'center', opacity: ease(f, rowAt + 8, 10) }}>
        <div style={{ width: xs[5], textAlign: 'right', paddingRight: 24, boxSizing: 'border-box', fontSize: 44, fontWeight: 800, color: C.muted }}>total</div>
        <div style={{ width: 150, height: RH - 10, background: C.card, border: `4px solid ${totalAt < INF && f >= totalAt ? C.green : C.line}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: f >= totalAt ? C.green : C.muted }}>
          {f >= totalAt ? '70' : '?'}
        </div>
      </div>
    </>
  );
};

const noStarts = () => S1.map((r) => r.map(() => INF));

const Sol1Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = noStarts();
  const h0 = at(scene, 0, 0.72);
  S1.forEach((_, r) => (st[r][0] = h0));
  st[1][0] = h0;
  st[1][1] = W(scene, 1, 'four tails', 0.0);
  st[1][2] = at(scene, 2, 0.3);
  st[1][3] = W(scene, 3, 'Ten pairs', 0.0);
  st[1][4] = W(scene, 4, 'two spots', 0.02);
  st[1][5] = W(scene, 4, 'twenty rows', 0.0);

  const gt: Geo = { x0: 50, y: 345, pitch: 100, r: 40 }; // 9 slots: gap T gap T gap T gap T gap
  const slotX = (j: number) => gt.x0 + gt.pitch * (j + 0.5);
  const tAt = (i: number) => W(scene, 1, 'Lay the tails', 0.0) + i * 6;
  const gapAt = (i: number) => at(scene, 2, 0.12 + i * 0.09);
  const lit1 = at(scene, 3, 0.08);
  const lit2 = at(scene, 3, 0.2);

  const gh: Geo = { x0: 60, y: 590, pitch: 100, r: 40 };
  const cut1 = W(scene, 4, 'There are', 0.0);
  const cut2 = W(scene, 4, 'two spots', 0.0);
  const r1 = at(scene, 4, 0.5);
  const r2 = at(scene, 4, 0.63);
  const cutK = f < cut2 ? 1 : 2; // which space the cut sits in
  const cutX = f < cut1 ? mx(gh, 1) : f < cut2 ? mx(gh, 1) : mx(gh, 2);
  const gg: Geo = { x0: 60, y: 765, pitch: 100, r: 40 };

  return (
    <>
      <S1Table starts={st} totalAt={INF} hl={f >= at(scene, 1, 0.4) ? 1 : -1} rowAt={h0 - 6} />
      {/* L0 chips */}
      <Win a={0} b={at(scene, 1, 0)}>
        <Chip x={80} y={200} start={at(scene, 0, 0.12)} color={C.red} size={64}>1 head ✗</Chip>
        <Chip x={80} y={360} start={at(scene, 0, 0.3)} color={C.red} size={64}>7 heads ✗</Chip>
        <Chip x={80} y={520} start={at(scene, 0, 0.62)} color={C.primary} size={64}>2 to 6 heads</Chip>
      </Win>
      <Label x={500} y={190} start={at(scene, 1, 0.1)} size={56} color={VIO}>3 heads · 4 tails</Label>
      <Stage>
        {f >= at(scene, 1, 0) && [1, 3, 5, 7].map((j, i) => (
          <CoinRow key={j} g={{ x0: slotX(j) - gt.pitch / 2, y: gt.y, pitch: gt.pitch, r: gt.r }} states={[[tAt(i) - 8, ' '], [tAt(i), 'T']]} o={ease(f, tAt(i) - 8, 6)} />
        ))}
        {[0, 2, 4, 6, 8].map((j, i) => {
          const s = at(scene, 2, 0.12 + i * 0.09);
          const p = pop(f, s);
          const lit = (j === 0 && f >= lit1) || (j === 2 && f >= lit2);
          if (p <= 0.01 || f < at(scene, 2, 0)) return null;
          return (
            <rect key={j} x={slotX(j) - 36} y={gt.y - 50} width={72} height={100} rx={16} fill={lit ? 'rgba(123,97,255,0.2)' : 'none'} stroke={lit ? VIO : GREY} strokeWidth={lit ? 8 : 5} strokeDasharray="12 9" opacity={Math.min(1, p)} transform={`scale(${Math.min(1, p)})`} style={{ transformOrigin: `${slotX(j)}px ${gt.y}px` }} />
          );
        })}
      </Stage>
      <Label x={500} y={415} start={at(scene, 2, 0.45)} size={48} color={C.muted}>5 gaps</Label>
      <Win a={at(scene, 3, 0.25)} b={at(scene, 4, 0)}>
        <EqSeq x={90} y={500} size={66} parts={[['\\dfrac{5\\times4}{2}', W(scene, 3, 'five times four', 0.02)], ['=\\,10', W(scene, 3, 'Ten pairs', 0.0)]]} />
        <Label x={680} y={520} start={W(scene, 3, 'Ten pairs', 0.0)} size={46} color={C.muted} center={false}>pairs</Label>
      </Win>
      {/* L4: cut the heads */}
      <Win a={at(scene, 4, 0)}>
        <Stage>
          <CoinRow g={gh} states={[[0, 'HHH']]} />
          {f >= cut1 && <line x1={cutX} y1={gh.y - 70} x2={cutX} y2={gh.y + 70} stroke={VIO} strokeWidth={10} strokeLinecap="round" />}
          <CoinRow g={gg} states={[[r1 - 4, '       '], [r1, 'HTHHTTT'], [r2, 'HHTHTTT']]} o={ease(f, r1 - 4, 8)} />
          <Bracket g={gg} from={0} to={1} start={r1 + 4} end={r2} />
          <Bracket g={gg} from={2} to={4} start={r1 + 8} end={r2} />
          <Bracket g={gg} from={0} to={2} start={r2 + 4} />
          <Bracket g={gg} from={3} to={4} start={r2 + 8} />
        </Stage>
        <Label x={420} y={520} start={cut2 + 8} size={48} color={VIO} center={false}>2 cut spots</Label>
        <EqSeq x={420} y={600} size={62} parts={[['10\\times2', at(scene, 4, 0.7)], ['=\\,20', W(scene, 4, 'twenty rows', 0.0)]]} />
      </Win>
      {cutK > 5 && null}
    </>
  );
};

const Sol1Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = S1.map((row, r) => row.map((_, c) => {
    if (r === 1) return 0;
    const li = r === 0 ? 0 : r - 1; // rows 2,4,5,6 heads = lines 0..3
    if (c === 0) return 0;
    return at(scene, li, [0, 0.14, 0.28, 0.42, 0.62, 0.86][c]);
  }));
  const hlRow = f < at(scene, 1, 0) ? 0 : f < at(scene, 2, 0) ? 2 : f < at(scene, 3, 0) ? 3 : f < at(scene, 4, 0) ? 4 : -1;
  const totAt = W(scene, 4, 'seventy rows', 0.0);

  type Spec = { lbl: string; pairs: string; rows: string; p: number; rr: number };
  const specs: Spec[] = [
    { lbl: '2 heads · 5 tails · 6 gaps', pairs: '\\dfrac{6\\times5}{2}', rows: '15\\times1', p: 15, rr: 15 },
    { lbl: '4 heads · 3 tails · 4 gaps', pairs: '\\dfrac{4\\times3}{2}', rows: '6\\times3', p: 6, rr: 18 },
    { lbl: '5 heads · 2 tails · 3 gaps', pairs: '\\dfrac{3\\times2}{2}', rows: '3\\times4', p: 3, rr: 12 },
    { lbl: '6 heads · 1 tail · 2 gaps', pairs: '\\dfrac{2\\times1}{2}', rows: '1\\times5', p: 1, rr: 5 },
  ];
  return (
    <>
      <Win a={at(scene, 5, 0.0) - 1} b={at(scene, 5, 0.0)}><div /></Win>
      <S1Table starts={st} totalAt={totAt} hl={hlRow} />
      {specs.map((s, i) => (
        <Win key={i} a={at(scene, i, 0)} b={at(scene, i + 1, 0)}>
          <Label x={60} y={185} start={at(scene, i, 0.02)} size={52} color={VIO} center={false}>{s.lbl}</Label>
          <EqSeq x={90} y={300} size={66} parts={[[s.pairs, at(scene, i, 0.3)], [`=\\,${s.p}`, at(scene, i, 0.45)]]} />
          <Label x={620} y={320} start={at(scene, i, 0.45)} size={46} color={C.muted} center={false}>{i === 3 ? 'one pair' : 'pairs'}</Label>
          <EqSeq x={90} y={520} size={66} parts={[[s.rows, at(scene, i, 0.6)], [`=\\,${s.rr}`, at(scene, i, 0.82)]]} />
        </Win>
      ))}
      <Win a={at(scene, 4, 0)} b={at(scene, 5, 0)}>
        <EqSeq x={60} y={380} size={60} gap={12} parts={[['15', W(scene, 4, 'fifteen', 0)], ['+\\,20', W(scene, 4, 'twenty', 0)], ['+\\,18', W(scene, 4, 'eighteen', 0)], ['+\\,12', W(scene, 4, 'twelve', 0)], ['+\\,5', W(scene, 4, 'five make', 0)], ['=\\,70', totAt]]} />
      </Win>
      <Confetti x={500} y={600} start={W(scene, 5, 'Choice D', 0.0)} seed={5} />
      <Win a={at(scene, 5, 0)}>
        <EqSeq x={60} y={310} size={64} gap={14} parts={[['\\dfrac{70}{128}', at(scene, 5, 0.05)], [`=\\,${Dfrac('70\\div2', '128\\div2')}`, W(scene, 5, 'Divide both', 0.0)], [<span key="r" style={{ color: C.green }}><Tex tex={`=\\,${Dfrac('35', '64')}`} size={64} color={C.green} /></span>, W(scene, 5, 'thirty-five', 0.0)]]} />
      </Win>
      <Answer x={480} y={700} value="D" start={W(scene, 5, 'Choice D', 0.0)} chime={CHIME} />
    </>
  );
};

// ---------- Solution 2 ----------
const G7b: Geo = { ...G7, y: 470 };

const Sol2Marks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G7b;
  const reset = at(scene, 4, 0);
  const fa = (i: number, t: number) => at(scene, i, t);
  const flags1: [number, 'start' | 'end', number][] = [[1, 'start', fa(1, 0.15)], [3, 'end', fa(1, 0.3)], [4, 'start', fa(1, 0.6)], [7, 'end', fa(1, 0.75)]];
  const flags2: [number, 'start' | 'end', number][] = [[0, 'start', fa(4, 0.2)], [1, 'end', fa(4, 0.3)], [6, 'start', fa(4, 0.4)], [7, 'end', fa(4, 0.5)]];
  const flip1 = fa(2, 0.62);
  const flip2 = fa(4, 0.62);
  return (
    <>
      <Stage>
        <CoinRow g={g} states={[[0, BLANK7], [flip1, 'THHTHHH'], [reset, BLANK7], [flip2, 'HTTTTTH']]} rings={f >= at(scene, 3, 0.1) && f < reset ? { 3: [C.amber, at(scene, 3, 0.1)] } : {}} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
          <Tick key={k} g={g} k={k} start={W(scene, 0, 'before', 0.0) + k * 9} />
        ))}
        {flags1.map(([k, kind, s]) => (
          <Flag key={`a${k}`} g={g} k={k} kind={kind} start={s} end={reset} />
        ))}
        {flags2.map(([k, kind, s]) => (
          <Flag key={`b${k}`} g={g} k={k} kind={kind} start={s} />
        ))}
        <Bracket g={g} from={1} to={3} start={fa(2, 0.76)} end={reset} />
        <Bracket g={g} from={4} to={7} start={fa(2, 0.82)} end={reset} />
        <Bracket g={g} from={0} to={1} start={flip2 + 14} />
        <Bracket g={g} from={6} to={7} start={flip2 + 18} />
        <Ring g={g} k={0} start={fa(4, 0.2)} />
        <Ring g={g} k={7} start={fa(4, 0.5)} />
      </Stage>
      <Label x={960} y={660} start={W(scene, 0, "That's eight", 0.0)} end={at(scene, 1, 0)} size={60} color={C.muted}>8 marks</Label>
      <Label x={960} y={660} start={at(scene, 1, 0.5)} end={at(scene, 2, 0)} size={54}>2 groups → 4 marks:</Label>
      <Label x={960} y={735} start={at(scene, 1, 0.68)} end={at(scene, 2, 0)} size={50} color={VIO}>start, end, start, end</Label>
      <Label x={960} y={660} start={at(scene, 3, 0.5)} end={at(scene, 4, 0)} size={54}>at least one tail between</Label>
      <Label x={960} y={660} start={at(scene, 4, 0.25)} end={at(scene, 5, 0)} size={54}>the end marks count too</Label>
      <Win a={at(scene, 5, 0.3)}>
        <div style={{ position: 'absolute', left: 960, top: 640, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 34, fontSize: 54, fontWeight: 900 }}>
          <span style={{ color: VIO }}>4 marks of 8</span>
          <span style={{ color: C.green, fontSize: 76 }}>⇄</span>
          <span style={{ color: C.primary }}>one two-group row</span>
        </div>
      </Win>
    </>
  );
};

const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Geo = { ...G7, y: 460 };
  const nums = ['8', '7', '6', '5'];
  const disc = [C.primary, VIO, C.blue, C.amber];
  const orders = [[0, 1, 2, 3], [2, 0, 3, 1], [3, 2, 1, 0]];
  const l1 = at(scene, 1, 0);
  const sevAt = W(scene, 1, 'seventy', 0.0);
  const gl: Geo = { x0: 505, y: 430, pitch: 130, r: 48 };
  const g3: Geo = { x0: 505, y: 440, pitch: 130, r: 48 };
  return (
    <>
      {/* L0 */}
      <Win a={0} b={l1}>
        {nums.map((n, i) => {
          const s = at(scene, 0, 0.3 + i * 0.12);
          return (
            <div key={i} style={{ position: 'absolute', left: 560 + i * 220, top: 250, width: 160, height: 160, borderRadius: 24, border: `5px dashed ${GREY}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: VIO, background: f >= s ? C.card : 'transparent', opacity: 1 }}>
              <span style={{ transform: `scale(${pop(f, s)})` }}>{f >= s ? n : ''}</span>
            </div>
          );
        })}
        <EqSeq x={960} y={500} center size={96} parts={[['8\\times7\\times6\\times5', at(scene, 0, 0.78)]]} />
      </Win>
      {/* L1 */}
      <Win a={l1} b={at(scene, 2, 0)}>
        {orders.map((o, k) => (
          <div key={k} style={{ position: 'absolute', left: 340 + k * 480, top: 190, display: 'flex', gap: 14, ...fadeUp(f, at(scene, 1, 0.1 + k * 0.08), 10) }}>
            {o.map((d, i) => (
              <div key={i} style={{ width: 64, height: 64, borderRadius: '50%', background: disc[d] }} />
            ))}
          </div>
        ))}
        <EqSeq x={960} y={310} center size={72} parts={[['4\\times3\\times2\\times1', at(scene, 1, 0.42)]]} />
        <EqSeq x={960} y={480} center size={84} parts={[['\\dfrac{8\\times7\\times6\\times5}{4\\times3\\times2\\times1}', at(scene, 1, 0.6)], ['=\\,70', sevAt]]} />
        <Check x={640} y={740} start={sevAt + 8}>same as Solution 1</Check>
      </Win>
      {/* L2 */}
      <Win a={at(scene, 2, 0)} b={at(scene, 3, 0)}>
        <Stage>
          <CoinRow g={{ x0: 610, y: 600, pitch: 100, r: 42 }} states={[[0, 'HHTTHHH']]} />
          <Bracket g={{ x0: 610, y: 600, pitch: 100, r: 42 }} from={0} to={2} start={at(scene, 2, 0.5)} />
          <Bracket g={{ x0: 610, y: 600, pitch: 100, r: 42 }} from={4} to={7} start={at(scene, 2, 0.6)} />
        </Stage>
        <Label x={960} y={290} start={at(scene, 2, 0.1)} size={70} color={VIO}>groups or runs in a row</Label>
      </Win>
      {/* L3 + L4 */}
      <Win a={at(scene, 3, 0)}>
        <Stage>
          <CoinRow g={g3} states={[[0, 'THHHTTT'], [at(scene, 4, 0.0), 'HTHHTHH']]} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
            <Tick key={k} g={g3} k={k} start={at(scene, 3, 0.0) + k * 3} />
          ))}
          {[[1, 'start', 0.3], [4, 'end', 0.45]].map(([k, kind, t]) => (
            <Flag key={`a${k}`} g={g3} k={k as number} kind={kind as 'start' | 'end'} start={at(scene, 3, t as number)} end={at(scene, 4, 0)} />
          ))}
          {[[0, 'start'], [1, 'end'], [2, 'start'], [4, 'end'], [5, 'start'], [7, 'end']].map(([k, kind], i) => (
            <Flag key={`b${k}`} g={g3} k={k as number} kind={kind as 'start' | 'end'} start={at(scene, 4, 0.05 + i * 0.05)} label={false} />
          ))}
          <Bracket g={g3} from={1} to={4} start={at(scene, 3, 0.55)} end={at(scene, 4, 0)} />
          <Bracket g={g3} from={0} to={1} start={at(scene, 4, 0.36)} />
          <Bracket g={g3} from={2} to={4} start={at(scene, 4, 0.4)} />
          <Bracket g={g3} from={5} to={7} start={at(scene, 4, 0.44)} />
          <Ring g={g3} k={3} start={at(scene, 4, 0.55)} rad={34} />
          <Ring g={g3} k={6} start={at(scene, 4, 0.6)} rad={34} />
        </Stage>
        <Label x={960} y={150} start={at(scene, 3, 0)} end={at(scene, 4, 0)} size={64} color={VIO}>1 group</Label>
        <Label x={960} y={150} start={at(scene, 4, 0)} size={64} color={VIO}>3 groups</Label>
        <Win a={at(scene, 3, 0.5)} b={at(scene, 4, 0)}>
          <EqSeq x={960} y={600} center size={80} parts={[['\\dfrac{8\\times7}{2}', at(scene, 3, 0.5)], ['=\\,28', W(scene, 3, 'twenty-eight', 0.0)]]} />
        </Win>
        <Label x={960} y={590} start={at(scene, 4, 0.5)} size={54} color={VIO}>choose 6 = leave out 2</Label>
        <div style={{ position: 'absolute', left: 960, top: 705, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 4, 0.55), 10) }}>
          <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>1 group</span>
          <Tex tex="28" size={76} />
          <span style={{ fontSize: 120, fontWeight: 900, color: C.green, display: 'inline-block', width: 100, textAlign: 'center', lineHeight: 1, transform: `scale(${pop(f, W(scene, 4, 'twenty-eight again', 0.0))})`, opacity: f >= W(scene, 4, 'twenty-eight again', 0.0) ? 1 : 0 }}>=</span>
          <Tex tex="28" size={76} />
          <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>3 groups</span>
        </div>
      </Win>
      {gl.x0 < 0 && null}
    </>
  );
};

// ---------- Traps ----------
const TrapCard: React.FC<{ a: number; b?: number; x?: number; y?: number; w?: number; h?: number; letter: string; children?: React.ReactNode }> = ({ a, b = INF, x = 80, y = 200, w = 1760, h = 540, letter, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const o = ease(f, a, 10) * (1 - ease(f, b - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 30, boxShadow: '0 8px 28px rgba(239,67,67,0.12)' }} />
      <div style={{ position: 'absolute', left: x + 30, top: y + h / 2 - 50, width: 100, height: 100, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, a)})` }}>{letter}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const gB1: Geo = { x0: 290, y: 360, pitch: 100, r: 40 };
  const gB2: Geo = { x0: 290, y: 580, pitch: 100, r: 40 };
  const gC: Geo = { x0: 310, y: 440, pitch: 100, r: 40 };
  const gM: Geo = { x0: 1060, y: 0, pitch: 0, r: 0 };
  const tbl: [string, string, string, number, boolean][] = [];
  void gM;
  void tbl;
  // E card position + table
  const TXx = 260;
  const rowsT: { v: [string, string, string]; s: number; col: string }[] = [
    { v: ['0', '0', '1'], s: L(7, 0.38), col: C.red },
    { v: ['2', '1', '28'], s: L(7, 0.72), col: C.red },
    { v: ['6', '3', '28'], s: L(8, 0.1), col: C.red },
    { v: ['8', '4', '1'], s: L(8, 0.3), col: C.red },
    { v: ['4', '2', '70'], s: W(scene, 8, 'leaving', 0.0), col: C.green },
  ];
  const strike = L(8, 0.94);
  return (
    <>
      {/* A */}
      <TrapCard a={0} b={L(1, 0)} letter="A">
        <EqSeq x={270} y={380} size={92} parts={[[Dfrac('7', '32'), L(0, 0.08)], [`=\\,${Dfrac('28', '128')}`, W(scene, 0, 'twenty-eight', 0.0)]]} />
        <Label x={1500} y={430} start={W(scene, 0, 'ONE', 0.0)} size={58} color={C.red}>exactly ONE group</Label>
      </TrapCard>
      {/* B: rows, then the product */}
      <TrapCard a={L(1, 0)} b={L(3, 0)} letter="B">
        <Win a={L(1, 0)} b={L(2, 0)}>
          <Stage>
            <CoinRow g={gB1} states={[[0, BLANK7]]} rings={{ 0: [C.red, L(1, 0.25)], 2: [C.red, L(1, 0.32)], 4: [C.red, L(1, 0.39)], 6: [C.red, L(1, 0.46)] }} />
            <CoinRow g={gB2} states={[[0, BLANK7]]} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
              <Tick key={k} g={gB2} k={k} start={L(1, 0.5) + k * 2} />
            ))}
            {[1, 3, 4, 7].map((k, i) => (
              <Flag key={k} g={gB2} k={k} start={L(1, 0.7 + i * 0.05)} label={false} />
            ))}
          </Stage>
          <Label x={1280} y={335} start={L(1, 0.25)} size={52} color={C.red} center={false}>4 of 7 flips</Label>
          <Label x={1280} y={555} start={L(1, 0.7)} size={52} color={VIO} center={false}>4 of 8 marks</Label>
        </Win>
        <EqSeq x={280} y={400} size={80} parts={[['\\dfrac{7\\times6\\times5\\times4}{4\\times3\\times2\\times1}', L(2, 0.05)], ['=\\,35', W(scene, 2, 'thirty-five', 0.0)], [`\\to\\,${Dfrac('35', '128')}`, W(scene, 2, 'thirty-five', 0.06)]]} />
      </TrapCard>
      {/* C */}
      <TrapCard a={L(3, 0)} b={L(6, 0)} letter="C">
        <Label x={310} y={235} start={L(3, 0.35)} size={50} color={C.red} center={false}>first and last must be tails?</Label>
        <Stage>
          <CoinRow g={gC} states={[[0, BLANK7], [L(3, 0.4), 'T     T'], [L(5, 0.64), 'HHTTTHH']]} dim={f < L(5, 0.64) && f >= L(4, 0) ? [] : []} />
          <Lock x={cx(gC, 0)} y={gC.y - 80} start={L(3, 0.5)} end={L(5, 0.6)} />
          <Lock x={cx(gC, 6)} y={gC.y - 80} start={L(3, 0.58)} end={L(5, 0.6)} />
          <Bracket g={gC} from={1} to={6} start={L(4, 0.12)} end={L(5, 0)} color={C.green} />
          {[1, 2, 3, 4, 5, 6].map((k) => (
            <Tick key={k} g={gC} k={k} start={L(5, 0.05) + k * 2} end={L(5, 0.6)} />
          ))}
          {[1, 2, 4, 6].map((k, i) => (
            <Flag key={`f${k}`} g={gC} k={k} start={L(5, 0.12 + i * 0.05)} end={L(5, 0.6)} label={false} />
          ))}
          <Ring g={gC} k={3} start={L(5, 0.3)} end={L(5, 0.6)} rad={34} />
          <Ring g={gC} k={5} start={L(5, 0.34)} end={L(5, 0.6)} rad={34} />
          <Bracket g={gC} from={0} to={2} start={L(5, 0.74)} />
          <Bracket g={gC} from={5} to={7} start={L(5, 0.78)} />
        </Stage>
        <EqSeq x={1180} y={545} size={56} parts={[[Dfrac('15', '32'), L(3, 0.06)]]} />
        <EqSeq x={1180} y={232} size={54} parts={[['2^5\\,=\\,32', W(scene, 4, 'two to the fifth', 0.0)]]} />
        <EqSeq x={1180} y={360} size={52} parts={[[`${Dfrac('6\\times5', '2')}\\,=\\,15`, L(5, 0.12)]]} />
        <Label x={1500} y={650} start={L(5, 0.34)} end={L(5, 0.6)} size={46} color={C.muted}>leave out 2</Label>
        <Check x={310} y={600} start={L(5, 0.78)}>
          tails on both sides, <Mark on={L(5, 0.8)}>or at the ends</Mark>
        </Check>
      </TrapCard>
      {/* E card (small, left) + table */}
      <TrapCard a={L(6, 0)} x={80} y={170} w={1760} h={170} letter="E">
        <div style={{ position: 'absolute', left: 300, top: 245, opacity: 1 }}>
          <div style={{ position: 'relative', display: 'inline-block', opacity: 1 - 0.45 * ease(f, strike, 8) }}>
            <EqSeq x={0} y={-60} size={52} parts={[[Dfrac('5', '8'), L(6, 0.15)], [`=\\,${Dfrac('80', '128')}`, W(scene, 6, 'eighty', 0.0)]]} />
            <div style={{ position: 'absolute', left: -20, top: 2, width: ease(f, strike, 10) * 290, height: 9, borderRadius: 5, background: C.red }} />
          </div>
        </div>
      </TrapCard>
      <Win a={L(7, 0)}>
        <div style={{ position: 'absolute', left: TXx, top: 355, width: 1400, display: 'flex' }}>
          {['marks', 'groups', 'rows'].map((t) => (
            <div key={t} style={{ width: 466, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted }}>
              {t}
            </div>
          ))}
        </div>
        {rowsT.map((r, i) => (
          <div key={i} style={{ position: 'absolute', left: TXx, top: 410 + i * 62, width: 1400, height: 54, display: 'flex', background: C.card, borderRadius: 16, boxShadow: '0 3px 10px rgba(30,40,80,0.06)', opacity: ease(f, r.s, 10), transform: `translateY(${(1 - ease(f, r.s, 10)) * 14}px)` }}>
            {r.v.map((v, c) => (
              <div key={c} style={{ width: 466, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: c === 2 ? r.col : C.ink }}>
                {v}
              </div>
            ))}
          </div>
        ))}
        <EqSeq x={TXx + 20} y={715} size={56} gap={12} parts={[['1+28+28+1\\,=\\,58', W(scene, 8, 'fifty-eight', -0.03)]]} />
        <EqSeq x={TXx + 700} y={715} size={56} gap={12} parts={[['128-58\\,=\\,70', W(scene, 8, 'leaving', 0.0)]]} />
      </Win>
    </>
  );
};

// ---------- Variant ----------
const G8: Geo = { x0: 480, y: 480, pitch: 120, r: 46 };
const BLANK8 = ' '.repeat(8);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 190, width: 1680, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '28px 44px', fontSize: 58, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 4, 12) }}>
        A fair coin is flipped 8 times. What is the probability that the heads form exactly 3 groups?
      </div>
      <Stage>
        <CoinRow g={{ ...G8, y: 560 }} states={[[0, BLANK8], [at(scene, 0, 0.6), 'HHTHHTHH']]} />
      </Stage>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Geo = { ...G8, y: 330 };
  const L = (i: number, t = 0) => at(scene, i, t);
  const flags: [number, 'start' | 'end'][] = [[0, 'start'], [2, 'end'], [3, 'start'], [5, 'end'], [6, 'start'], [8, 'end']];
  const ds = L(3, 0.1);
  return (
    <>
      <Confetti x={1560} y={700} start={W(scene, 3, 'twenty-one', 0.0)} seed={9} />
      <Stage>
        <CoinRow g={g} states={[[0, BLANK8], [L(0, 0.55), 'HHTHHTHH']]} />
        {range9.map((k) => (
          <Tick key={k} g={g} k={k} start={L(0, 0.04) + k * 5} />
        ))}
        {flags.map(([k, kind], i) => (
          <Flag key={k} g={g} k={k} kind={kind} start={L(0, 0.38 + i * 0.05)} label={false} />
        ))}
        {[1, 4, 7].map((k, i) => (
          <Ring key={k} g={g} k={k} start={L(1, 0.12 + i * 0.07)} rad={34} />
        ))}
        <Bracket g={g} from={0} to={2} start={L(0, 0.7)} />
        <Bracket g={g} from={3} to={5} start={L(0, 0.76)} />
        <Bracket g={g} from={6} to={8} start={L(0, 0.82)} />
      </Stage>
      <Label x={960} y={520} start={L(0, 0.2)} end={L(1, 0)} size={54} color={C.muted}>9 marks</Label>
      <Label x={1000} y={520} start={L(1, 0.14)} end={L(2, 0)} size={50} color={C.amber}>leave out 3</Label>
      <EqSeq x={120} y={430} size={62} parts={[[`${Dfrac('9\\times8\\times7', '3\\times2\\times1')}`, L(1, 0.3)], ['=\\,84', W(scene, 1, 'Eighty-four', 0.0)]]} />
      <EqSeq x={1180} y={455} size={62} parts={[['2^8\\,=\\,256', W(scene, 2, 'two hundred', -0.03)]]} />
      <Win a={L(3, 0)}>
        <EqSeq x={90} y={655} size={62} gap={14} parts={[[Dfrac('84', '256'), L(3, 0.0)], [`=\\,${Dfrac('84\\div4', '256\\div4')}`, L(3, 0.2)], [<span key="a"><Tex tex={`=\\,${Dfrac('21', '64')}`} size={62} color={C.green} /></span>, W(scene, 3, 'twenty-one', 0.0)]]} />
      </Win>
      <Badge x={1560} y={700} text="21/64" start={W(scene, 3, 'twenty-one', 0.2)} />
      {ds < 0 && null}
    </>
  );
};
/** Green answer pill (for values too wide for the round Answer badge). */
const Badge: React.FC<{ x: number; y: number; text: string; start: number }> = ({ x, y, text, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 190, top: y - 85, width: 380, height: 170, borderRadius: 85, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {text}
        </div>
      )}
    </>
  );
};
const range9 = [0, 1, 2, 3, 4, 5, 6, 7, 8];

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Geo = { ...G7, y: 560 };
  const m1: Geo = { x0: 120, y: 330, pitch: 90, r: 38 };
  const m2: Geo = { x0: 120, y: 640, pitch: 90, r: 38 };
  const l1 = at(scene, 1, 0);
  return (
    <>
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={3} />
      <Win a={0} b={l1}>
        <div style={{ position: 'absolute', left: 160, top: 190, width: 1600, textAlign: 'center', fontSize: 66, fontWeight: 900, lineHeight: 1.25, color: VIO }}>
          Mark the spots where groups start or end, then choose the marks.
        </div>
        <Stage>
          <CoinRow g={g} states={[[0, 'THHTHHH']]} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
            <Tick key={k} g={g} k={k} start={at(scene, 0, 0.15) + k * 4} />
          ))}
        </Stage>
      </Win>
      <Win a={l1} b={at(scene, 2, 0)}>
        <Stage>
          <CoinRow g={m1} states={[[0, 'THHHTTT']]} />
          <CoinRow g={m2} states={[[0, 'HTHHTHH']]} />
          {[0, 1, 2, 3, 4, 5, 6, 7].flatMap((k) => [
            <Tick key={`a${k}`} g={m1} k={k} start={l1} />,
            <Tick key={`b${k}`} g={m2} k={k} start={l1} />,
          ])}
          {[1, 4].map((k, i) => (
            <Flag key={`a${k}`} g={m1} k={k} start={at(scene, 1, 0.15 + i * 0.05)} label={false} />
          ))}
          {[0, 1, 2, 4, 5, 7].map((k, i) => (
            <Flag key={`b${k}`} g={m2} k={k} start={at(scene, 1, 0.5 + i * 0.05)} label={false} />
          ))}
        </Stage>
        <Label x={1130} y={240} start={at(scene, 1, 0.3)} size={58} color={VIO} center={false}>1 group → 2 marks</Label>
        <Label x={1130} y={550} start={at(scene, 1, 0.75)} size={58} color={VIO} center={false}>3 groups → 6 marks</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Flip a coin and count your groups!" />
      {f < 0 && null}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(PROMPT7, 7, true, true, 400),
  'sol1-setup': Sol1Setup,
  'sol1-rows': Sol1Rows,
  'sol2-marks': Sol2Marks,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: makePause('A fair coin is flipped 8 times. What is the probability that the heads form exactly 3 groups?', 8, false, false, 0),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the intro's two-group row with its marks and flags, no answer.
export const Thumb: React.FC = () => {
  const g: Geo = { x0: 6, y: 280, pitch: 94, r: 40 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Two', 'Groups', 'of Heads?']}>
      <svg viewBox="0 150 670 200" style={{ width: '100%', height: '100%' }}>
        <CoinRow g={g} states={[[0, 'THHTHHH']]} />
        <Bracket g={g} from={1} to={3} start={-90} />
        <Bracket g={g} from={4} to={7} start={-90} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
          <Tick key={k} g={g} k={k} start={-90} />
        ))}
        {[[1, 'start'], [3, 'end'], [4, 'start'], [7, 'end']].map(([k, kind]) => (
          <Flag key={k as number} g={g} k={k as number} kind={kind as 'start' | 'end'} start={-90} label={false} />
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;

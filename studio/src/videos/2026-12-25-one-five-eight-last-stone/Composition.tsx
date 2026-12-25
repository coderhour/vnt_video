import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-one-five-eight-last-stone';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = C.red; // player to move loses
const GREEN = C.green; // player to move can win
const THEY = '#f59e0b'; // first player
const YOU = C.violet; // second player
const ARROW = '#333333';
const GREYB = '#b8bfcc';
const CHOICES = ['28', '29', '30', '31', '32'];

// ---------- game, recomputed here (same as verify.py) ----------
const lose = (moves: number[], N: number) => {
  const L: boolean[] = [true];
  for (let n = 1; n <= N; n++) L[n] = !moves.some((m) => n >= m && L[n - m]);
  return L;
};
const LA = lose([1, 5, 8], 100);
const LB = lose([1, 3, 4], 30);

// ---------- helpers ----------
type GridSpec = { cols: number; x0: number; y0: number; px: number; py: number; w: number; h: number; fs: number };
const pos = (g: GridSpec, k: number) => ({ cx: g.x0 + (k % g.cols) * g.px, cy: g.y0 + Math.floor(k / g.cols) * g.py, w: g.w, h: g.h, fs: g.fs });
const COUNT: GridSpec = { cols: 13, x0: 150, y0: 190, px: 92, py: 76, w: 78, h: 66, fs: 34 };
const TRAPG: GridSpec = { cols: 13, x0: 130, y0: 250, px: 80, py: 62, w: 70, h: 56, fs: 30 };
const SMALLG: GridSpec = { cols: 13, x0: 504, y0: 330, px: 76, py: 60, w: 64, h: 52, fs: 28 };
const VARG: GridSpec = { cols: 7, x0: 170, y0: 210, px: 140, py: 120, w: 120, h: 100, fs: 52 };
const ROW13 = (k: number) => 192 + 128 * k; // 13 tiles of 110 across the screen

type TileProps = { n: number | string; cx: number; cy: number; w?: number; h?: number; fs?: number; show?: number; paint?: number; unpaint?: number; isRed?: boolean; pale?: boolean; dashed?: boolean; ring?: string; ringOn?: number; ringOff?: number; opacity?: number; pulse?: number; strike?: number; letter?: boolean };
const Tile: React.FC<TileProps> = ({ n, cx, cy, w = 130, h, fs, show = 0, paint, unpaint = Infinity, isRed = false, pale, dashed, ring, ringOn = Infinity, ringOff = Infinity, opacity = 1, pulse, strike, letter = true }) => {
  const f = useCurrentFrame();
  const hh = h ?? w;
  const p = ease(f, show, 10) * opacity;
  if (p <= 0) return null;
  const painted = paint !== undefined && f >= paint && f < unpaint;
  const col = painted ? (isRed ? RED : GREEN) : null;
  const bump = painted ? Math.max(0, 1 - Math.abs(f - (paint as number) - 4) / 6) * 0.14 : 0;
  const pl = pulse !== undefined && f >= pulse && f < pulse + 24 ? 0.22 * Math.sin(((f - pulse) / 24) * Math.PI) : 0;
  const ringOpen = ring && f >= ringOn && f < ringOff;
  const two = String(n).length > 1;
  const size = fs ?? Math.min(w, hh) * (two ? 0.44 : 0.56);
  const bg = col ? (pale && !isRed ? 'rgba(33,196,93,0.38)' : col) : '#fff';
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - hh / 2, width: w, height: hh, borderRadius: Math.min(w, hh) * 0.2, boxSizing: 'border-box', background: bg, border: `${w > 100 ? 5 : 3}px ${dashed && !col ? 'dashed' : 'solid'} ${col ?? GREYB}`, color: col && !(pale && !isRed) ? '#fff' : C.ink, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `scale(${0.85 + 0.15 * p + bump + pl})`, boxShadow: ringOpen ? `0 0 0 8px ${ring}` : '0 3px 10px rgba(30,40,80,0.08)' }}>
      {dashed && <div style={{ position: 'absolute', inset: -7, border: `3px dashed ${C.ink}`, borderRadius: Math.min(w, hh) * 0.28 }} />}
      {n}
      {col && letter && w >= 60 && <span style={{ position: 'absolute', right: w * 0.07, bottom: hh * 0.01, fontSize: Math.min(w, hh) * 0.24, fontWeight: 900 }}>{isRed ? 'L' : 'W'}</span>}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -4, right: -4, top: '50%', height: 7, background: RED, transform: 'rotate(-18deg)', borderRadius: 4 }} />}
    </div>
  );
};

/** Tile k of game A at grid g, painted at `paint` (undefined = white). */
const GT: React.FC<{ g: GridSpec; k: number; show?: number; paint?: number; unpaint?: number; pale?: boolean; ring?: string; ringOn?: number; ringOff?: number; pulse?: number; opacity?: number; L?: boolean[]; letter?: boolean; strike?: number }> = ({ g, k, L = LA, ...rest }) => (
  <Tile n={k} {...pos(g, k)} isRed={L[k]} dashed={k === 0} {...rest} />
);

const Mini: React.FC<{ color: 'red' | 'green'; size?: number }> = ({ color, size = 64 }) => (
  <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: color === 'red' ? RED : GREEN, color: '#fff', fontSize: size * 0.5, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
    {color === 'red' ? 'L' : 'W'}
  </div>
);

const Legend: React.FC<{ x: number; y: number; start: number; opacity?: number; size?: number; col?: boolean }> = ({ x, y, start, opacity = 1, size = 40, col }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: col ? 'column' : 'row', gap: col ? 6 : 50, opacity: opacity * ease(f, start, 12) }}>
      {[['red', 'loses', RED], ['green', 'can win', GREEN]].map(([c, t, k]) => (
        <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Mini color={c as 'red' | 'green'} size={size * 1.3} />
          <span style={{ fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>player to move <span style={{ color: k }}>{t}</span></span>
        </div>
      ))}
    </div>
  );
};

const Stone: React.FC<{ x: number; y: number; r?: number; fill?: string; glow?: boolean; show?: number; opacity?: number; ring?: string; dashed?: boolean }> = ({ x, y, r = 50, fill = '#a3abb9', glow, show = 0, opacity = 1, ring, dashed }) => {
  const f = useCurrentFrame();
  const p = ease(f, show, 10) * opacity;
  if (p <= 0) return null;
  const g = glow ? 0.5 + 0.5 * Math.sin(f / 7) : 0;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r * 0.8, width: r * 2, height: r * 1.6, borderRadius: '50%', background: dashed ? 'transparent' : `radial-gradient(circle at 35% 30%, #d3d8e2, ${fill})`, border: dashed ? `4px dashed ${GREYB}` : ring ? `6px solid ${ring}` : '3px solid #8991a1', boxSizing: 'border-box', opacity: p, transform: `scale(${0.8 + 0.2 * p})`, boxShadow: glow ? `0 0 ${30 + 30 * g}px ${12 + 12 * g}px rgba(250,204,21,0.8)` : ring ? `0 0 0 4px ${ring}55` : '0 4px 8px rgba(30,40,80,0.15)' }} />
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; center?: boolean; size?: number; fill?: boolean; opacity?: number }> = ({ x, y, start, color, children, center = false, size = 44, fill = false, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? `translateX(-50%) ${s.transform}` : s.transform, opacity: (s.opacity as number) * opacity, background: fill ? color : C.card, color: fill ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode; size?: number; opacity?: number; weight?: number }> = ({ x, y, start, end, color = C.ink, children, size = 48, opacity = 1, weight = 800 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) ${s.transform}`, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', opacity: (s.opacity as number) * opacity * (end === undefined ? 1 : fadeTo(f, end, 0, 10)) }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, end, size = 64, color, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * opacity * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) ${s.transform}`, opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color ?? C.ink} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode; fill?: string }> = ({ x, y, w, start, end, color = C.violet, size = 52, children, fill }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', transform: s.transform, opacity: o, background: fill ?? C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '14px 26px', fontSize: size, fontWeight: 900, textAlign: 'center', lineHeight: 1.2, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

/** Straight arrow with optional label. */
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; width?: number; label?: React.ReactNode; labelSize?: number; labelDx?: number; labelDy?: number }> = ({ x1, y1, x2, y2, start, end, color = ARROW, width = 8, label, labelSize = 48, labelDx = 0, labelDy = -40 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = end === undefined ? 1 : fadeTo(f, end, 0, 10);
  if (p <= 0.01 || o <= 0.01) return null;
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const hl = width * 2.6;
  const L = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / L;
  const uy = (y2 - y1) / L;
  return (
    <>
      <Stage>
        <g opacity={o}>
          <line x1={x1} y1={y1} x2={x1 + (x2 - x1 - ux * hl * 0.6) * p} y2={y1 + (y2 - y1 - uy * hl * 0.6) * p} stroke={color} strokeWidth={width} strokeLinecap="round" />
          <polygon points={`0,0 ${-hl},${-hl * 0.5} ${-hl},${hl * 0.5}`} fill={color} transform={`translate(${x2} ${y2}) rotate(${ang})`} opacity={Math.max(0, (p - 0.8) / 0.2)} />
        </g>
      </Stage>
      {label !== undefined && (
        <div style={{ position: 'absolute', left: (x1 + x2) / 2 + labelDx, top: (y1 + y2) / 2 + labelDy, transform: 'translate(-50%, -50%)', fontSize: labelSize, fontWeight: 900, color, opacity: o * p, whiteSpace: 'nowrap' }}>{label}</div>
      )}
    </>
  );
};

/** Move arc under a row of tiles, from tile a to tile b (x from xf). */
const Move: React.FC<{ xf: (k: number) => number; y0: number; a: number; b: number; start: number; end?: number; label: string; bold?: boolean; dx?: number; color?: string }> = ({ xf, y0, a, b, start, end, label, bold, dx = 0, color = ARROW }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = end === undefined ? 1 : fadeTo(f, end, 0, 10);
  if (p <= 0.01 || o <= 0.01) return null;
  const xa = xf(a);
  const xb = xf(b);
  const dist = Math.abs(xa - xb);
  const cy = y0 + 0.4 * dist;
  const mx = (xa + xb) / 2;
  const ang = (Math.atan2(y0 - cy, xb - mx) * 180) / Math.PI;
  const w = bold ? 10 : 7;
  return (
    <>
      <Stage>
        <g opacity={o}>
          <path d={`M ${xa} ${y0} Q ${mx} ${cy} ${xb} ${y0 + 4}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
          <polygon points="4,0 -26,-14 -26,14" fill={color} transform={`translate(${xb} ${y0 + 4}) rotate(${ang})`} opacity={Math.max(0, (p - 0.85) / 0.15)} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: mx + dx, top: y0 + 0.2 * dist + 38, transform: 'translate(-50%,-50%)', fontSize: 48, fontWeight: 900, color, opacity: o * p, whiteSpace: 'nowrap' }}>{label}</div>
    </>
  );
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; down?: boolean; pulse?: number }> = ({ x1, x2, y, start, end, color = C.violet, down, pulse }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const o = end === undefined ? 1 : fadeTo(f, end, 0, 10);
  if (p <= 0.01 || o <= 0.01) return null;
  const d = down ? -22 : 22;
  const w = 8 + (pulse !== undefined && f >= pulse && f < pulse + 40 ? 6 * Math.sin(((f - pulse) / 40) * Math.PI) : 0);
  return (
    <Stage>
      <path d={`M ${x1} ${y + d} L ${x1} ${y} L ${x1 + (x2 - x1) * p} ${y}${p >= 0.99 ? ` M ${x2} ${y} L ${x2} ${y + d}` : ''}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
    </Stage>
  );
};

const VBracket: React.FC<{ x: number; y1: number; y2: number; start: number; color?: string }> = ({ x, y1, y2, start, color = C.violet }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0.01) return null;
  return (
    <Stage>
      <path d={`M ${x - 22} ${y1} L ${x} ${y1} L ${x} ${y1 + (y2 - y1) * p}${p >= 0.99 ? ` M ${x} ${y2} L ${x - 22} ${y2}` : ''}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </Stage>
  );
};

const Rect: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; dashed?: boolean }> = ({ x1, y1, x2, y2, start, end, color = C.violet, dashed = true }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x1, top: y1, width: x2 - x1, height: y2 - y1, boxSizing: 'border-box', border: `7px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 24, opacity: o }} />;
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; hiAt?: number; size?: number; bad?: number; gap?: number }> = ({ x, y, start, hi, hiAt = Infinity, size = 46, bad, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const on = hi === i && f >= hiAt;
        const isBad = bad === i;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? GREEN : C.card, color: on ? '#fff' : C.ink, border: isBad ? `5px solid ${RED}` : '5px solid transparent', borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Pile: React.FC<{ n: number; cx: number; cy: number; show: number; r?: number; opacity?: number }> = ({ n, cx, cy, show, r = 46, opacity = 1 }) => (
  <>
    {n === 0 && <Stone x={cx} y={cy} r={r} dashed show={show} opacity={opacity} />}
    {range(n).map((i) => <Stone key={i} x={cx + (i - (n - 1) / 2) * (r * 2.3)} y={cy} r={r} show={show + i * 3} opacity={opacity} />)}
  </>
);

const Group: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 8) * (to === undefined ? 1 : fadeTo(f, to, 0, 10));
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- scenes ----------

const HEAP: [number, number][] = [
  ...range(5).map((i): [number, number] => [(i - 2) * 112, 80]),
  ...range(4).map((i): [number, number] => [(i - 1.5) * 112, 0]),
  ...range(2).map((i): [number, number] => [(i - 0.5) * 112, -80]),
  [0, -160],
];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {HEAP.map(([dx, dy], i) => <Stone key={i} x={960 + dx} y={560 + dy} r={52} show={i === 11 ? 0 : 0} glow={i === 11} />)}
      <Chip x={380} y={480 - 38} start={0} color={THEY} fill center size={56}>1st</Chip>
      <Chip x={1540} y={480 - 38} start={4} color={YOU} fill center size={56}>2nd</Chip>
      <Tag x={960} y={250} start={T(0, 0.55)} color={C.ink} size={64} weight={900}>last stone wins</Tag>
      <Arrow x1={960} y1={330} x2={960} y2={350} start={T(0, 0.6)} color={C.ink} width={8} />
      {void f}
    </>
  );
};

const QCard: React.FC<{ m1?: number; m2?: number; m3?: number; m4?: number; start: number; size?: number }> = ({ m1, m2, m3, m4, start, size = 50 }) => {
  const f = useCurrentFrame();
  const n = <Tex tex="n" size={size - 4} />;
  return (
    <div style={{ position: 'absolute', left: 100, top: 130, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      A pile has {n} stones. Two players take turns, and on each turn a player removes <Mark on={m1 ?? Infinity}>1, 5, or 8</Mark> stones. The player who takes the last stone wins. For how many values of {n} from <Mark on={m3 ?? Infinity}>1 to 100</Mark> does the <Mark on={m4 ?? Infinity}>second player win</Mark> when both <Mark on={m2 ?? Infinity}>play perfectly</Mark>?
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard start={0} m1={T(0, 0.55)} m2={T(1, 0.1)} m3={T(1, 0.5)} m4={T(1, 0.78)} />
      <ChoiceRow x={190} y={610} start={(i) => T(2, 0.3 + i * 0.09)} size={62} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {range(6).map((i) => <Stone key={i} x={760 + i * 80} y={300} r={34} />)}
      <Chip x={380} y={265} start={4} color={THEY} fill center size={50}>1st player</Chip>
      <Chip x={1540} y={265} start={8} color={YOU} fill center size={50}>2nd player</Chip>
      <Card x={310} y={470} w={1300} start={T(1, 0.3)} color={THEY} size={58}>
        <span style={{ color: THEY }}>1st player</span> loses, whatever they take
      </Card>
      <Tag x={960} y={640} start={T(1, 0.7)} color={YOU} size={62} weight={900}>= <span style={{ color: YOU }}>2nd player</span> wins</Tag>
      {void f}
    </>
  );
};

const makePause = (seconds: number, card: React.ReactNode, withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1050, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 44px', fontSize: 46, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        {card}
      </div>
      {withChoices && <ChoiceRow x={100} y={640} start={() => 10} size={48} />}
      <Countdown scene={scene} seconds={seconds} x={1500} y={500} tick={TICK} />
    </>
  );
};

// table scene: row of tiles 0..8
const rx = (k: number) => 320 + 160 * k;
const RY = 300;
const rxB = ROW13;

const RuleCards: React.FC<{ start: number; big?: boolean; y?: number }> = ({ start, big, y = 640 }) => {
  const sz = big ? 44 : 36;
  const w = big ? 830 : 760;
  return (
    <>
      <Card x={big ? 100 : 120} y={y} w={w} start={start} color={GREEN} size={sz}><span style={{ color: GREEN }}>GREEN:</span> SOME move leaves a red</Card>
      <Card x={big ? 980 : 1000} y={y} w={w} start={start + 6} color={RED} size={sz}><span style={{ color: RED }}>RED:</span> EVERY move leaves a green</Card>
    </>
  );
};

const Table: SceneComponent = ({ scene }) => {
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {range(9).map((k) => (
        <Tile key={k} n={k} cx={rx(k)} cy={RY} show={T(0, 0.45) + k * 3} paint={k === 0 ? T(1, 0.5) : k === 1 ? T(2, 0.6) : k === 2 ? T(3, 0.85) : undefined} isRed={LA[k]} dashed={k === 0} />
      ))}
      <Legend x={400} y={470} start={4} size={44} />
      {/* L1: empty pile */}
      <Group from={T(1, 0.15)} to={T(2, 0)}>
        <Pile n={0} cx={960} cy={680} show={T(1, 0.2)} />
        <Tag x={960} y={740} start={T(1, 0.3)} color={C.muted} size={44}>empty pile</Tag>
      </Group>
      {/* L2: one stone */}
      <Group from={T(2, 0.1)} to={T(3, 0)}>
        <Pile n={1} cx={700} cy={680} show={T(2, 0.1)} />
        <Arrow x1={800} y1={680} x2={1080} y2={680} start={T(2, 0.3)} label={'\u22121'} />
        <Pile n={0} cx={1200} cy={680} show={T(2, 0.4)} />
      </Group>
      {/* L3: two stones */}
      <Group from={T(3, 0.1)} to={T(4, 0)}>
        <Pile n={2} cx={640} cy={680} show={T(3, 0.1)} />
        <Arrow x1={800} y1={680} x2={1080} y2={680} start={T(3, 0.3)} label={<>{'\u22121'} <span style={{ fontSize: 40 }}>only move</span></>} labelSize={52} />
        <Pile n={1} cx={1200} cy={680} show={T(3, 0.45)} />
        <div style={{ position: 'absolute', left: 1330, top: 645, opacity: ease(0, 0) }} />
      </Group>
      <RuleCards start={T(4, 0.15)} big />
    </>
  );
};

const TableSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const sw = ease(f, T(3, 0), 16);
  const lerp = (a: number, b: number) => a + (b - a) * sw;
  const paints: Record<number, number | undefined> = { 3: T(0, 0.45), 4: T(0, 0.92), 5: T(1, 0.35), 6: T(1, 0.92), 7: T(2, 0.25), 8: T(2, 0.55), 9: T(3, 0.55), 11: T(3, 0.75), 10: T(4, 0.55), 12: T(4, 0.75) };
  const early = (k: number) => k <= 2 ? 0 : undefined;
  const xf = (k: number) => rx(k);
  return (
    <>
      <Legend x={470} y={122} start={0} size={36} />
      {range(13).map((k) => (
        <Tile key={k} n={k} cx={k <= 8 ? lerp(rx(k), rxB(k)) : rxB(k)} cy={RY} w={lerp(130, 110)} show={k <= 8 ? 0 : T(3, 0.05)} paint={early(k) ?? paints[k]} isRed={LA[k]} dashed={k === 0} />
      ))}
      <Group to={T(3, 0)}>
        <Move xf={xf} y0={378} a={3} b={2} start={T(0, 0.1)} end={T(1, 0)} label={'\u22121'} bold />
        <Move xf={xf} y0={378} a={4} b={3} start={T(0, 0.6)} end={T(1, 0)} label={'\u22121 only move'} dx={120} />
        <Move xf={xf} y0={378} a={5} b={0} start={T(1, 0.1)} end={T(2, 0)} label={'\u22125'} bold />
        <Move xf={xf} y0={378} a={6} b={5} start={T(1, 0.5)} end={T(2, 0)} label={'\u22121'} dx={110} />
        <Move xf={xf} y0={378} a={6} b={1} start={T(1, 0.6)} end={T(2, 0)} label={'\u22125'} />
        <Move xf={xf} y0={378} a={7} b={6} start={T(2, 0.1)} end={T(3, 0)} label={'\u22121'} />
        <Move xf={xf} y0={378} a={8} b={0} start={T(2, 0.4)} end={T(3, 0)} label={'\u22128'} bold />
        <Tag x={800} y={470} start={T(2, 0.55)} color={C.ink} size={60} end={T(3, 0)}>
          <span style={{ position: 'relative' }}>even = red?{f >= T(2, 0.8) && <span style={{ position: 'absolute', left: -8, right: -8, top: '52%', height: 8, background: RED, borderRadius: 4, transform: 'rotate(-4deg)' }} />}</span>
        </Tag>
      </Group>
      <Group from={T(3, 0)}>
        <Move xf={rxB} y0={361} a={9} b={4} start={T(3, 0.15)} end={T(4, 0)} label={'9 \u2212 5 = 4'} />
        <Move xf={rxB} y0={361} a={11} b={6} start={T(3, 0.3)} end={T(4, 0)} label={'11 \u2212 5 = 6'} />
        <Move xf={rxB} y0={361} a={10} b={2} start={T(4, 0.15)} label={'10 \u2212 8 = 2'} />
        <Move xf={rxB} y0={361} a={12} b={4} start={T(4, 0.3)} label={'12 \u2212 8 = 4'} />
      </Group>
      <RuleCards start={0} y={745} />
    </>
  );
};

const TableRepeat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const y0 = 260;
  const y1 = 400;
  const col = (k: number) => (k < 13 ? ROW13(k) : ROW13(k - 13));
  const row = (k: number) => (k < 13 ? y0 : y1);
  const paintAt: Record<number, number> = { 13: T(0, 0.8), 14: T(1, 0.12), 15: T(1, 0.3), 16: T(1, 0.45), 17: T(1, 0.6), 18: T(1, 0.72), 19: T(1, 0.85), 20: T(1, 0.95), 21: T(4, 0.3), 22: T(4, 0.5), 23: T(4, 0.55), 24: T(4, 0.6), 25: T(4, 0.65) };
  const showAt = (k: number) => (k === 13 ? T(0, 0.05) : k <= 20 ? T(1, 0.02) : T(4, 0.2));
  const Wk: React.FC<{ y: number; tex: string; start: number; color?: string; x?: number }> = ({ y, tex, start, color, x = 480 }) => <Eq x={x} y={y} tex={tex} start={start} size={52} color={color} />;
  return (
    <>
      <Legend x={470} y={122} start={0} size={36} />
      {range(26).map((k) => (
        <Tile key={k} n={k} cx={col(k)} cy={row(k)} w={110} show={k < 13 ? 0 : showAt(k)} paint={k < 13 ? 0 : paintAt[k]} isRed={LA[k]} dashed={k === 0}
          ring={k === 12 || k === 8 || k === 5 ? YOU : undefined} ringOn={T(0, 0.3)} ringOff={T(1, 0)} pulse={k === 21 ? undefined : undefined} />
      ))}
      <Eq x={560} y={500} tex={String.raw`13 \to 12,\ 8,\ 5`} start={T(0, 0.3)} end={T(1, 0)} size={64} />
      <Group from={T(1, 0.1)} to={T(2, 0)}>
        <Wk y={490} tex={String.raw`15 \to 14,\ 10,\ 7`} start={T(1, 0.28)} x={420} />
        <Wk y={560} tex={String.raw`17 \to 16,\ 12,\ 9`} start={T(1, 0.58)} x={420} />
        <Wk y={630} tex={String.raw`19 \to 18,\ 14,\ 11`} start={T(1, 0.83)} x={420} />
        <Wk y={490} tex={String.raw`14 \to 13`} start={T(1, 0.1)} x={1130} color={GREEN} />
        <Wk y={545} tex={String.raw`16 \to 15`} start={T(1, 0.43)} x={1130} color={GREEN} />
        <Wk y={600} tex={String.raw`18 \to 17`} start={T(1, 0.7)} x={1130} color={GREEN} />
        <Wk y={655} tex={String.raw`20 \to 19`} start={T(1, 0.93)} x={1130} color={GREEN} />
        <Tag x={1560} y={560} start={T(1, 0.2)} color={GREEN} size={46}>{'\u22121'} each</Tag>
      </Group>
      {/* L2: matching brackets */}
      <Bracket x1={ROW13(0) - 55} x2={ROW13(7) + 55} y={y0 - 68} start={T(2, 0.1)} end={T(3, 0)} pulse={T(2, 0.55)} />
      <Bracket x1={ROW13(0) - 55} x2={ROW13(7) + 55} y={y1 + 80} start={T(2, 0.1)} down end={T(3, 0)} pulse={T(2, 0.55)} />
      <Tag x={960} y={500} start={T(2, 0.5)} end={T(3, 0)} color={YOU} size={60} weight={900}>8 in a row match</Tag>
      {/* L3 window on 13-20 → 21 ; L4 window on 0-7 → 8 */}
      <Rect x1={ROW13(0) - 62} y1={y1 - 62} x2={ROW13(7) + 62} y2={y1 + 62} start={T(3, 0.1)} color={YOU} />
      <Rect x1={ROW13(8) - 62} y1={y1 - 62} x2={ROW13(8) + 62} y2={y1 + 62} start={T(3, 0.3)} end={T(4, 0)} color={C.violet} dashed={false} />
      <Eq x={760} y={540} tex={String.raw`21 \to 20,\ 16,\ 13`} start={T(3, 0.4)} end={T(4, 0)} size={60} />
      <Rect x1={ROW13(0) - 62} y1={y0 - 62} x2={ROW13(7) + 62} y2={y0 + 62} start={T(4, 0.05)} color={YOU} />
      <Rect x1={ROW13(8) - 62} y1={y0 - 62} x2={ROW13(8) + 62} y2={y0 + 62} start={T(4, 0.15)} color={C.violet} dashed={false} />
      <Chip x={960} y={590} start={T(4, 0.72)} color={YOU} fill center size={64}>repeats every 13</Chip>
      <RuleCards start={0} y={745} />
      {void f}
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g = COUNT;
  const rowShow = (k: number) => (k < 26 ? 0 : T(0, 0.08 + (Math.floor(k / 13) - 2) * 0.1));
  const done = T(5, 0.97);
  const last = [91, 93, 95, 97];
  return (
    <>
      {range(101).map((k) => (
        <GT key={k} g={g} k={k} show={rowShow(k)} paint={rowShow(k)} pale={k >= 26 && !LA[k]} unpaint={k === 0 ? T(4, 0.3) : undefined} pulse={last.includes(k) ? T(3, 0.55) : undefined} ring={k === 0 ? RED : undefined} ringOn={Infinity} />
      ))}
      <Legend x={100} y={780} start={0} size={34} />
      <ChoiceRow x={1050} y={772} start={() => 0} hi={3} hiAt={T(5, 0.8)} size={38} gap={12} />
      {/* L1 */}
      <VBracket x={1318} y1={190 - 36} y2={190 + 6 * 76 + 36} start={T(1, 0.2)} />
      <Tag x={1620} y={170} start={T(1, 0.2)} color={YOU} size={56} weight={900}>0 to 90</Tag>
      <Eq x={1620} y={250} tex={String.raw`7 \times 4 = 28`} start={T(1, 0.6)} size={72} />
      {/* L2: cut after 100 */}
      <Group from={T(2, 0.25)}>
        <div style={{ position: 'absolute', left: 1040, top: 190 + 7 * 76 - 52, width: 0, height: 104, borderLeft: `7px dashed ${C.ink}` }} />
        <div style={{ position: 'absolute', left: 1062, top: 190 + 7 * 76 - 28, fontSize: 40, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>cut after 100</div>
      </Group>
      <Eq x={1620} y={380} tex={String.raw`28 + 4 = 32`} start={T(3, 0.8)} size={72} />
      <Eq x={1620} y={510} tex={String.raw`32 - 1`} start={T(4, 0.5)} size={72} />
      <Eq x={1620} y={640} tex={String.raw`= 31`} start={T(5, 0.4)} size={110} color={GREEN} />
      <Confetti x={1620} y={680} start={T(5, 0.45)} seed={11} />
      <Chime at={done} />
      {void f}
    </>
  );
};

const Plan: SceneComponent = ({ scene }) => {
  const T = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={960} y={f < T(1, 0) ? 300 : 150} tex={String.raw`5 + 8 = 13`} start={T(0, 0.35)} size={f < T(1, 0) ? 130 : 84} />
      <Card x={310} y={300} w={1300} start={T(1, 0.15)} end={T(2, 0)} color={YOU} size={54}>red pile {'\u00f7'} 13 {'\u2192'} remainder 0, 2, 4 or 6</Card>
      <Eq x={960} y={450} tex={String.raw`32 = 2 \times 13 + 6`} start={T(1, 0.6)} end={T(2, 0)} size={84} />
      <Card x={300} y={330} w={500} start={T(2, 0.3)} end={T(3, 0)} color={THEY} size={56}><span style={{ color: THEY }}>they take 5</span></Card>
      <Arrow x1={820} y1={375} x2={1090} y2={375} start={T(2, 0.4)} end={T(3, 0)} width={9} />
      <Card x={1120} y={330} w={500} start={T(2, 0.45)} end={T(3, 0)} color={YOU} size={56}><span style={{ color: YOU }}>you take 8</span></Card>
      <Card x={300} y={500} w={500} start={T(2, 0.65)} end={T(3, 0)} color={THEY} size={56}><span style={{ color: THEY }}>they take 8</span></Card>
      <Arrow x1={820} y1={545} x2={1090} y2={545} start={T(2, 0.72)} end={T(3, 0)} width={9} />
      <Card x={1120} y={500} w={500} start={T(2, 0.75)} end={T(3, 0)} color={YOU} size={56}><span style={{ color: YOU }}>you take 5</span></Card>
      {/* L3: pile of 32 */}
      <Group from={T(3, 0.05)}>
        <Tile n={32} cx={400} cy={380} w={170} show={T(3, 0.05)} paint={T(3, 0.05)} isRed />
        <Arrow x1={510} y1={380} x2={750} y2={380} start={T(3, 0.15)} color={THEY} label={'\u22125'} width={9} />
        <Tile n={27} cx={860} cy={380} w={170} show={T(3, 0.2)} paint={T(3, 0.25)} isRed={false} />
        <Arrow x1={970} y1={380} x2={1210} y2={380} start={T(3, 0.3)} color={YOU} label={'\u22128'} width={9} />
        <Tile n={19} cx={1320} cy={380} w={170} show={T(3, 0.35)} paint={T(3, 0.4)} isRed />
        <Eq x={760} y={545} tex={String.raw`32 - 13 = 19`} start={T(3, 0.5)} size={68} />
        <Eq x={760} y={645} tex={String.raw`19 = 13 + 6`} start={T(3, 0.65)} size={68} />
        <Tag x={400} y={480} start={T(3, 0.55)} color={YOU} size={44}>remainder 6</Tag>
        <Tag x={1320} y={480} start={T(3, 0.7)} color={YOU} size={44}>remainder 6</Tag>
        <Legend x={100} y={780} start={T(3, 0.05)} size={34} />
      </Group>
    </>
  );
};

const PlanOnes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const reply = (a: string, b: string, note: string) => (
    <>
      <span style={{ color: THEY }}>{a}</span> {'\u2192'} <span style={{ color: YOU }}>{b}</span> <span style={{ fontSize: 40, color: C.ink }}>({note})</span>
    </>
  );
  return (
    <>
      <Card x={400} y={140} w={1120} start={T(0, 0.1)} end={T(1, 0)} size={62}>{reply('1', '1', 'remainder 2, 4, 6')}</Card>
      <Eq x={960} y={300} tex={String.raw`30\,(r\,4) \to 29 \to 28\,(r\,2)`} start={T(0, 0.45)} end={T(1, 0)} size={68} />
      <Group from={T(0, 0.7)} to={T(1, 0)}>
        {[6, 4, 2, 0].map((n, i) => <Tile key={n} n={n} cx={600 + i * 240} cy={520} w={110} show={T(0, 0.7) + i * 5} paint={T(0, 0.72) + i * 5} isRed dashed={n === 0} />)}
        {[0, 1, 2].map((i) => <Arrow key={i} x1={600 + i * 240 + 70} y1={520} x2={600 + (i + 1) * 240 - 70} y2={520} start={T(0, 0.75) + i * 5} width={7} />)}
      </Group>
      <Card x={400} y={140} w={1120} start={T(1, 0.1)} end={T(2, 0)} size={62}>{reply('1', '8', 'remainder 0')}</Card>
      <Eq x={960} y={300} tex={String.raw`26\,(r\,0) \to 25 \to 17\,(r\,4)`} start={T(1, 0.4)} end={T(2, 0)} size={68} />
      <Eq x={700} y={450} tex={String.raw`1 + 8 = 9`} start={T(1, 0.6)} end={T(2, 0)} size={72} />
      <Eq x={1250} y={450} tex={String.raw`13 - 9 = 4`} start={T(1, 0.78)} end={T(2, 0)} size={72} />
      <Group from={T(2, 0.05)} to={T(3, 0)}>
        {range(6).map((i) => (
          <Stone key={i} x={560 + i * 160} y={360} r={55} show={T(2, 0.05) + i * 3} opacity={i < 5 ? fadeTo(f, T(2, 0.5), 0.25, 10) : 1} ring={i < 5 && f >= T(2, 0.25) ? THEY : i === 5 && f >= T(2, 0.62) ? YOU : undefined} />
        ))}
        <Tag x={960} y={450} start={T(2, 0.25)} color={THEY} size={56} weight={900}>they take 5</Tag>
        <Tag x={1360} y={520} start={T(2, 0.62)} color={YOU} size={56} weight={900}>you take the last 1</Tag>
        <Tag x={960} y={640} start={T(2, 0.8)} color={C.muted} size={48}>2 or 4 left: only 1s are possible</Tag>
      </Group>
      <Group from={T(3, 0.05)}>
        {[32, 19, 6, 0].map((n, i) => <Tile key={n} n={n} cx={330 + i * 420} cy={330} w={140} show={T(3, 0.05) + i * 12} paint={T(3, 0.1) + i * 12} isRed dashed={n === 0} />)}
        {[0, 1, 2].map((i) => <Arrow key={i} x1={330 + i * 420 + 90} y1={330} x2={330 + (i + 1) * 420 - 90} y2={330} start={T(3, 0.15) + i * 12} width={8} label={i < 2 ? '\u221213' : '\u22126'} labelSize={46} />)}
        <Tag x={960} y={470} start={T(3, 0.5)} color={YOU} size={52} weight={900}>you hand back a red each time</Tag>
        <Tag x={960} y={600} start={T(3, 0.8)} color={YOU} size={84} weight={900}>you win!</Tag>
        <Legend x={100} y={780} start={T(3, 0.05)} size={34} />
      </Group>
    </>
  );
};

const PlanCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g = COUNT;
  const cols: [number, number][] = [[0, T(1, 0.35)], [2, T(2, 0.1)], [4, T(2, 0.45)], [6, T(2, 0.7)]];
  const lit = (k: number) => cols.find(([c]) => c === k % 13)?.[1];
  const tags: [number, string, number][] = [[0, 'r 0: 13 \u2026 91 \u2192 7', T(1, 0.4)], [1, 'r 2: 2 \u2026 93 \u2192 8', T(2, 0.15)], [2, 'r 4 \u2192 8', T(2, 0.5)], [3, 'r 6 \u2192 8', T(2, 0.75)]];
  return (
    <>
      <Group to={T(1, 0)}>
        <Tag x={560} y={120} start={T(0, 0.1)} color={C.muted} size={44}>green pile, remainder:</Tag>
        <Eq x={560} y={210} tex={String.raw`1,\ 3,\ 5,\ 7:\ \text{take } 1`} start={T(0, 0.2)} size={62} />
        <Eq x={560} y={350} tex={String.raw`9,\ 11:\ \text{take } 5`} start={T(0, 0.45)} size={62} />
        <Eq x={560} y={490} tex={String.raw`8,\ 10,\ 12:\ \text{take } 8`} start={T(0, 0.65)} size={62} />
        <Eq x={1380} y={210} tex={String.raw`\to 0,\ 2,\ 4,\ 6`} start={T(0, 0.3)} size={62} color={RED} />
        <Eq x={1380} y={350} tex={String.raw`\to 4,\ 6`} start={T(0, 0.55)} size={62} color={RED} />
        <Eq x={1380} y={490} tex={String.raw`\to 0,\ 2,\ 4`} start={T(0, 0.75)} size={62} color={RED} />
        <Tag x={960} y={650} start={T(0, 0.8)} color={C.muted} size={44}>remainders after the 1st player’s move</Tag>
      </Group>
      <Group from={T(1, 0)}>
        {range(101).map((k) => <GT key={k} g={g} k={k} show={T(1, 0.02)} paint={lit(k % 13) !== undefined && k > 0 ? lit(k % 13) : undefined} />)}
        <GT g={g} k={0} show={T(1, 0.02)} paint={T(1, 0.35)} />
      </Group>
      <Tag x={1620} y={120} start={T(1, 0.3)} color={C.muted} size={44}>{'remainder \u2192 piles'}</Tag>
      {tags.map(([c, t, s]) => <Tag key={c} x={1620} y={190 + c * 70} start={s} color={RED} size={48} weight={900}>{t}</Tag>)}
      <Legend x={100} y={790} start={T(1, 0.02)} size={34} />
      <Eq x={1620} y={500} tex={String.raw`7 + 8 + 8 + 8 = 31`} start={T(3, 0.55)} size={48} color={GREEN} />
      <Chip x={1620} y={620} start={T(4, 0.2)} color={C.violet} center size={44}>Table: discover</Chip>
      <Chip x={1620} y={710} start={T(4, 0.65)} color={YOU} fill center size={44}>Plan: prove and play</Chip>
      {void f}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g = TRAPG;
  const row7 = (k: number) => k >= 91;
  const grey = f >= T(0, 0.35) && f < T(1, 0);
  const drop = (k: number) => f >= T(1, 0.55) && f < T(2, 0) && (k === 95 || k === 97);
  return (
    <>
      <ChoiceRow x={440} y={116} start={() => 0} hi={3} hiAt={0} size={36} gap={12} bad={f < T(1, 0) ? 0 : f < T(2, 0) ? 1 : f < T(3, 0) ? 2 : f >= T(4, 0) ? 4 : undefined} />
      {range(101).map((k) => (
        <GT key={k} g={g} k={k} show={0} paint={0} opacity={(grey && row7(k)) || drop(k) ? 0.18 : 1} pale={k >= 26 && !LA[k]} unpaint={k === 0 ? T(4, 0.55) : undefined} ring={k === 0 ? RED : undefined} ringOn={T(4, 0.2)} />
      ))}
      <Legend x={100} y={790} start={0} size={34} />
      <Card x={1170} y={190} w={700} start={T(0, 0.2)} end={T(1, 0)} color={RED} size={50}><span style={{ color: RED }}>A 28</span></Card>
      <Eq x={1520} y={310} tex={String.raw`7 \times 4`} start={T(0, 0.4)} end={T(1, 0)} size={80} />
      <Tag x={1520} y={420} start={T(0, 0.6)} end={T(1, 0)} color={C.muted} size={42}>last row left out</Tag>
      <Card x={1170} y={190} w={700} start={T(1, 0.2)} end={T(2, 0)} color={RED} size={50}><span style={{ color: RED }}>B 29</span></Card>
      <Eq x={1520} y={310} tex={String.raw`\ldots,\ 91,\ 93`} start={T(1, 0.4)} end={T(2, 0)} size={72} />
      <Tag x={1520} y={420} start={T(1, 0.6)} end={T(2, 0)} color={RED} size={42}>95 and 97 dropped</Tag>
      <Card x={1170} y={190} w={700} start={T(2, 0.2)} end={T(3, 0)} color={RED} size={50}><span style={{ color: RED }}>C 30</span></Card>
      <Eq x={1520} y={330} tex={String.raw`\dfrac{4}{13} \times 100 \approx 30.8`} start={T(2, 0.5)} end={T(3, 0)} size={62} />
      <Eq x={1520} y={450} tex={String.raw`\to 30`} start={T(2, 0.85)} end={T(3, 0)} size={72} color={RED} />
      <Card x={1170} y={190} w={700} start={T(3, 0.1)} color={GREEN} size={46}>reds in the last row</Card>
      <Rect x1={130 - 40} y1={250 + 7 * 62 - 36} x2={130 + 6 * 80 + 40} y2={250 + 7 * 62 + 36} start={T(3, 0.3)} end={T(4, 0)} color={GREEN} dashed={false} />
      <Tag x={1520} y={310} start={T(3, 0.45)} end={T(4, 0)} color={GREEN} size={46}>all left of the cut</Tag>
      <Tag x={1520} y={380} start={T(3, 0.65)} end={T(4, 0)} color={GREEN} size={46}>after 100</Tag>
      <Card x={1170} y={190} w={700} start={T(4, 0.1)} color={RED} size={50}><span style={{ color: RED }}>E 32</span></Card>
      <Tag x={1520} y={320} start={T(4, 0.4)} color={RED} size={46}>counts the empty pile</Tag>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <div style={{ position: 'absolute', left: 100, top: 160, width: 1500, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 44px', fontSize: 60, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
      Take <Mark on={T(0, 0.55)}>1, 3 or 4</Mark> stones. The last stone still wins.
      <div style={{ marginTop: 8 }}><Tex tex="n" size={58} /> from <Mark on={T(1, 0.3)}>1 to 30</Mark>: how many wins for the <span style={{ color: YOU }}>2nd player</span>?</div>
    </div>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g = VARG;
  const P = (k: number): number | undefined => {
    const m: Record<number, number> = { 0: T(0, 0.3), 1: T(0, 0.55), 2: T(0, 0.9), 3: T(1, 0.2), 4: T(1, 0.35), 5: T(1, 0.7), 6: T(1, 0.9), 7: T(2, 0.85), 8: T(3, 0.2), 9: T(3, 0.4), 10: T(3, 0.6) };
    if (k in m) return m[k];
    return k >= 11 ? T(3, 0.88) + (k - 11) * 2 : undefined;
  };
  const S = (k: number) => (k <= 2 ? 0 : k <= 4 ? T(0, 0.95) : k <= 6 ? T(1, 0) : k <= 10 ? T(2, 0.1) : T(3, 0.85) + (k - 11) * 2);
  const gx = (k: number) => g.x0 + (k % 7) * g.px;
  const gy = (k: number) => g.y0 + Math.floor(k / 7) * g.py;
  const reds = range(31).filter((k) => LB[k]);
  void reds;
  return (
    <>
      <Legend x={100} y={800} start={0} size={34} />
      {range(31).map((k) => (
        <Tile key={k} n={k} cx={gx(k)} cy={gy(k)} w={g.w} h={g.h} fs={g.fs} show={S(k)} paint={P(k)} unpaint={k === 0 ? T(5, 0.72) : undefined} isRed={LB[k]} dashed={k === 0}
          ring={k === 6 || k === 4 || k === 3 ? GREEN : undefined} ringOn={T(2, 0.4)} ringOff={T(3, 0)} pulse={k === 28 || k === 30 ? T(5, 0.15) : undefined} />
      ))}
      {/* panel */}
      <Group from={T(1, 0.1)} to={T(2, 0)}>
        <Eq x={1520} y={200} tex={String.raw`3 \to 0`} start={T(1, 0.12)} size={64} />
        <Eq x={1520} y={290} tex={String.raw`4 \to 0`} start={T(1, 0.28)} size={64} />
        <Eq x={1520} y={400} tex={String.raw`5 - 3 = 2`} start={T(1, 0.55)} size={64} />
        <Eq x={1520} y={490} tex={String.raw`6 - 4 = 2`} start={T(1, 0.8)} size={64} />
      </Group>
      <Eq x={1520} y={250} tex={String.raw`7 \to 6,\ 4,\ 3`} start={T(2, 0.2)} end={T(3, 0)} size={72} />
      <Group from={T(3, 0.1)} to={T(4, 0)}>
        <Eq x={1520} y={170} tex={String.raw`8 \to 7`} start={T(3, 0.12)} size={60} />
        <Eq x={1520} y={250} tex={String.raw`9 \to 8,\ 6,\ 5`} start={T(3, 0.32)} size={60} />
        <Eq x={1520} y={330} tex={String.raw`10 \to 9`} start={T(3, 0.52)} size={60} />
        <Tag x={1520} y={470} start={T(3, 0.72)} color={YOU} size={42} weight={900}>4 in a row match</Tag>
        <Tag x={1520} y={530} start={T(3, 0.76)} color={YOU} size={42} weight={900}>biggest move 4</Tag>
      </Group>
      <Rect x1={gx(0) - 70} y1={gy(0) - 58} x2={gx(3) + 70} y2={gy(0) + 58} start={T(3, 0.72)} color={YOU} />
      <Rect x1={gx(7) - 70} y1={gy(7) - 58} x2={gx(10) + 70} y2={gy(7) + 58} start={T(3, 0.72)} color={YOU} />
      <VBracket x={1090} y1={gy(0) - 55} y2={gy(21) + 55} start={T(4, 0.3)} />
      <Tag x={1520} y={170} start={T(4, 0.3)} color={YOU} size={52} weight={900}>0 to 27</Tag>
      <Eq x={1520} y={290} tex={String.raw`4 \times 2 = 8`} start={T(4, 0.55)} size={76} />
      <Eq x={1520} y={420} tex={String.raw`8 + 2 = 10`} start={T(5, 0.42)} size={76} />
      <Eq x={1520} y={540} tex={String.raw`10 - 1`} start={T(5, 0.78)} size={76} />
      <Eq x={1520} y={660} tex={String.raw`= 9`} start={T(6, 0.15)} size={120} color={GREEN} />
      <Confetti x={1520} y={700} start={T(6, 0.2)} seed={5} />
      <Chime at={T(6, 0.92)} />
      {void f}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const out = fadeTo(f, T(2, 0), 0, 12);
  return (
    <>
      <div style={{ opacity: out }}>
        {range(101).map((k) => <GT key={k} g={SMALLG} k={k} show={2 + (k % 13) * 1} paint={2 + (k % 13)} pale={false} />)}
        <Legend x={100} y={800} start={0} size={34} />
        <Tag x={960} y={160} start={T(0, 0.2)} end={T(1, 0)} color={C.violet} size={64} weight={900}>Color small piles until it repeats</Tag>
        <Tag x={960} y={160} start={T(1, 0.15)} color={C.violet} size={64} weight={900}>Full rows, then check the last row</Tag>
        <Rect x1={SMALLG.x0 - 44} y1={SMALLG.y0 + 7 * 60 - 40} x2={SMALLG.x0 + 9 * 76 + 44} y2={SMALLG.y0 + 7 * 60 + 40} start={T(1, 0.5)} color={YOU} dashed={false} />
      </div>
      <SignOff start={T(2, 0.1)} text="Keep that pencil moving!" />
      <Confetti x={960} y={380} start={T(2, 0.2)} seed={7} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(
    5,
    <>
      Take <b>1, 5 or 8</b> stones per turn. The last stone wins.
      <div style={{ marginTop: 8, color: C.violet, fontWeight: 900 }}>For how many <Tex tex="n" size={44} /> from 1 to 100 does the 2nd player win?</div>
    </>,
    true,
  ),
  table: Table,
  'table-small': TableSmall,
  'table-repeat': TableRepeat,
  count: Count,
  plan: Plan,
  'plan-ones': PlanOnes,
  'plan-count': PlanCount,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, <>Take <b>1, 3 or 4</b> stones. The last stone wins.<div style={{ marginTop: 8, color: C.violet, fontWeight: 900 }}><Tex tex="n" size={44} /> from 1 to 30: how many wins for the 2nd player?</div></>, false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-25-one-five-eight-last-stone-thumb`): a heap, one glowing stone, three grabs. No tiles, no 13, no answer.
export const Thumb: React.FC = () => {
  const stones: [number, number][] = [
    ...range(5).map((i): [number, number] => [330 + (i - 2) * 118, 470]),
    ...range(4).map((i): [number, number] => [330 + (i - 1.5) * 118, 380]),
    ...range(3).map((i): [number, number] => [330 + (i - 1) * 118, 290]),
    ...range(2).map((i): [number, number] => [330 + (i - 0.5) * 118, 200]),
    [330, 110],
  ];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Grab the', <span style={{ color: C.red }}>last!</span>]}>
      <div style={{ position: 'relative', width: 660, height: 620 }}>
        {stones.map(([x, y], i) => (
          <div key={i} style={{ position: 'absolute', left: x - 62, top: y - 50, width: 124, height: 100, borderRadius: '50%', background: i === stones.length - 1 ? 'radial-gradient(circle at 35% 30%, #fff7c2, #facc15)' : 'radial-gradient(circle at 35% 30%, #d3d8e2, #a3abb9)', border: '4px solid #8991a1', boxSizing: 'border-box', boxShadow: i === stones.length - 1 ? '0 0 50px 24px rgba(250,204,21,0.8)' : '0 6px 12px rgba(30,40,80,0.15)' }} />
        ))}
        {['\u22121', '\u22125', '\u22128'].map((t, i) => (
          <div key={t} style={{ position: 'absolute', left: 40 + i * 205, top: 535, width: 170, height: 84, borderRadius: 999, background: [THEY, YOU, C.blue][i], color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>{t}</div>
        ))}
      </div>
    </ThumbFrame>
  );
};

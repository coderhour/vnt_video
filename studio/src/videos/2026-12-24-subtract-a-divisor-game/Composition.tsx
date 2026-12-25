import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-subtract-a-divisor-game';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = C.red; // player to move loses
const GREEN = C.green; // player to move can win
const YOU = C.violet; // first player / you
const OPP = '#f59e0b'; // second player / opponent
const EVEN = C.blue;
const ODD = '#e0559c';
const ARROW = '#333333';
const GREYB = '#b8bfcc';
const CHOICES = ['10', '14', '15', '16', '29'];

// ---------- helpers ----------

type TileProps = { n: number | string; cx: number; cy: number; size?: number; show?: number; red?: number; green?: number; dashed?: boolean; ring?: string; border?: string; faded?: number; struck?: boolean; letter?: boolean };
const Tile: React.FC<TileProps> = ({ n, cx, cy, size = 140, show = 0, red = Infinity, green = Infinity, dashed, ring, border, faded = 1, struck, letter = true }) => {
  const two = typeof n === 'number' && n >= 10;
  const f = useCurrentFrame();
  const p = ease(f, show, 10) * faded;
  if (p <= 0) return null;
  const col = f >= red ? RED : f >= green ? GREEN : null;
  const t0 = f >= red ? red : green;
  const bump = col ? Math.max(0, 1 - Math.abs(f - t0 - 4) / 6) * 0.14 : 0;
  return (
    <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, borderRadius: size * 0.2, boxSizing: 'border-box', background: col ?? '#fff', border: `${size > 100 ? 5 : 4}px ${dashed ? 'dashed' : 'solid'} ${col ?? border ?? GREYB}`, color: col ? '#fff' : C.ink, fontSize: size * (two ? 0.44 : 0.56), paddingRight: two ? size * 0.1 : 0, paddingBottom: two ? size * 0.12 : 0, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `scale(${0.85 + 0.15 * p + bump})`, boxShadow: ring ? `0 0 0 8px ${ring}` : '0 3px 10px rgba(30,40,80,0.08)' }}>
      {dashed && <div style={{ position: 'absolute', inset: -9, border: `4px dashed ${C.ink}`, borderRadius: size * 0.28 }} />}
      {n}
      {col && letter && <span style={{ position: 'absolute', right: size * 0.07, bottom: size * 0.02, fontSize: size * 0.24, fontWeight: 900 }}>{col === RED ? 'L' : 'W'}</span>}
      {struck && <div style={{ position: 'absolute', left: -4, right: -4, top: '50%', height: 8, background: RED, transform: 'rotate(-18deg)', borderRadius: 4 }} />}
    </div>
  );
};

const Mini: React.FC<{ n?: string; color: 'red' | 'green'; size?: number }> = ({ n = '', color, size = 64 }) => {
  const bg = color === 'red' ? RED : GREEN;
  return (
    <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: bg, color: '#fff', fontSize: size * 0.5, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
      {n || (color === 'red' ? 'L' : 'W')}
    </div>
  );
};

const Board: React.FC<{ n: number | string; cx: number; cy: number; size?: number; show?: number; opacity?: number }> = ({ n, cx, cy, size = 220, show = 0, opacity = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, show, 12) * opacity;
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, borderRadius: size * 0.16, background: '#263238', border: '10px solid #8d6e63', boxSizing: 'border-box', color: '#fff', fontSize: size * 0.6, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `scale(${0.9 + 0.1 * p})`, boxShadow: '0 10px 28px rgba(30,40,80,0.2)' }}>
      {n}
    </div>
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

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode; size?: number; opacity?: number; weight?: number }> = ({ x, y, start, color = C.ink, children, size = 48, opacity = 1, weight = 800 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) ${s.transform}`, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', opacity: (s.opacity as number) * opacity }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 64, color, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) ${s.transform}`, opacity: (s.opacity as number) * opacity, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color ?? C.ink} />
    </div>
  );
};

/** Straight arrow with optional label. */
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; width?: number; label?: React.ReactNode; labelSize?: number; labelDx?: number; labelDy?: number; opacity?: number }> = ({
  x1, y1, x2, y2, start, end, color = ARROW, width = 8, label, labelSize = 44, labelDx = 0, labelDy = -34, opacity = 1,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = opacity * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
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

// row of tiles 1..9 (table scenes)
const rx = (k: number) => 320 + 160 * (k - 1);
const RY = 300;

/** Move arc under the row, from number a to number b. */
const Move: React.FC<{ a: number; b: number; start: number; end?: number; faint?: boolean; label?: string; dx?: number }> = ({ a, b, start, end, faint, label, dx = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = (faint ? 0.38 : 1) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (p <= 0.01 || o <= 0.01) return null;
  const xa = rx(a);
  const xb = rx(b);
  const y0 = 378;
  const dist = Math.abs(xa - xb);
  const cy = y0 + 0.55 * dist;
  const mx = (xa + xb) / 2;
  const ang = (Math.atan2(y0 - cy, xb - mx) * 180) / Math.PI;
  const w = faint ? 5 : 9;
  return (
    <>
      <Stage>
        <g opacity={o}>
          <path d={`M ${xa} ${y0} Q ${mx} ${cy} ${xb} ${y0 + 4}`} fill="none" stroke={ARROW} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
          <polygon points="4,0 -26,-14 -26,14" fill={ARROW} transform={`translate(${xb} ${y0 + 4}) rotate(${ang})`} opacity={Math.max(0, (p - 0.85) / 0.15)} />
        </g>
      </Stage>
      {label && <div style={{ position: 'absolute', left: mx + dx, top: y0 + 0.275 * dist + 40, transform: 'translate(-50%,-50%)', fontSize: 48, fontWeight: 900, color: ARROW, opacity: o * p, whiteSpace: 'nowrap' }}>{label}</div>}
    </>
  );
};

const Legend: React.FC<{ x: number; y: number; start: number; opacity?: number; row?: boolean }> = ({ x, y, start, opacity = 1, row }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: row ? 'row' : 'column', gap: row ? 60 : 4, opacity: opacity * ease(f, start, 12) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, height: 70 }}>
        <Mini color="red" size={56} />
        <span style={{ fontSize: 42, fontWeight: 800 }}>player to move <span style={{ color: RED }}>loses</span></span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, height: 70 }}>
        <Mini color="green" size={56} />
        <span style={{ fontSize: 42, fontWeight: 800 }}>player to move <span style={{ color: GREEN }}>can win</span></span>
      </div>
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; hiAt?: number; size?: number }> = ({ x, y, start, hi, hiAt = Infinity, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const on = hi === i && f >= hiAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? GREEN : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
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

/** EVEN / ODD loop diagram. */
const Loop: React.FC<{ cy: number; start: number; top?: number; bottom?: number; topLabel?: string; bottomLabel?: string; opacity?: number }> = ({ cy, start, top, bottom, topLabel = 'subtract 1: your choice', bottomLabel = 'every move', opacity = 1 }) => {
  const f = useCurrentFrame();
  const boxStyle = (c: string): React.CSSProperties => ({ position: 'absolute', top: cy - 70, width: 300, height: 140, borderRadius: 32, background: c, color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.15)' });
  return (
    <div style={{ opacity }}>
      <div style={{ ...boxStyle(EVEN), left: 560 - 150, ...fadeUp(f, start) }}>EVEN</div>
      <div style={{ ...boxStyle(ODD), left: 1360 - 150, ...fadeUp(f, start + 4) }}>ODD</div>
      <Arrow x1={730} y1={cy - 30} x2={1190} y2={cy - 30} start={top ?? start + 10} color={GREEN} width={10} label={topLabel} labelDy={-48} labelSize={44} />
      <Arrow x1={1190} y1={cy + 30} x2={730} y2={cy + 30} start={bottom ?? start + 20} color={ARROW} width={10} label={bottomLabel} labelDy={48} labelSize={44} />
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  void T;
  return (
    <>
      <Board n={6} cx={960} cy={420} size={230} show={0} />
      <Chip x={420} y={420 - 38} start={4} color={YOU} fill center size={50}>1st player</Chip>
      <Chip x={1500} y={420 - 38} start={8} color={OPP} fill center size={50}>2nd player</Chip>
      <div style={{ position: 'absolute', left: 690 - 40, top: 420 - 60, width: 80, textAlign: 'center', fontSize: 100, fontWeight: 900, color: C.muted, ...fadeUp(f, 12) }}>?</div>
      <div style={{ position: 'absolute', left: 1230 - 40, top: 420 - 60, width: 80, textAlign: 'center', fontSize: 100, fontWeight: 900, color: C.muted, ...fadeUp(f, 14) }}>?</div>
      <Text x={960} y={620} w={1500} size={72} weight={900} align="center" style={fadeUp(f, 10)}>
        Who wins from <span style={{ color: C.violet }}>MORE</span> starts?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 48px', fontSize: 54, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div>A number <Tex tex="n" size={46} /> is on the board. Two players take turns.</div>
        <div style={{ marginTop: 6 }}>
          On a turn, the number <Tex tex="m" size={46} /> becomes <Tex tex="m-d" size={46} />, where <Mark on={T(1, 0.35)}>
            <Tex tex="d" size={46} /> is a divisor of <Tex tex="m" size={46} />, <Tex tex="d<m" size={46} />
          </Mark>.
        </div>
        <div style={{ marginTop: 6 }}>
          A player <Mark on={T(2, 0.1)}>facing 1 can&rsquo;t move and loses</Mark>.
        </div>
        <div style={{ marginTop: 6 }}>
          For how many <Mark on={T(3, 0.55)}><Tex tex="n" size={46} /> from 2 to 30</Mark> can the <Mark on={T(3, 0.7)}>first player always win</Mark>?
        </div>
      </div>
      <ChoiceRow x={260} y={640} start={(i) => T(4, 0.35 + i * 0.07)} size={62} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const tiles: [number, number, string][] = [[5, 560, '\u22121'], [4, 960, '\u22122'], [3, 1360, '\u22123']];
  return (
    <>
      <Board n={6} cx={960} cy={250} size={170} show={T(0, 0.2)} />
      <Tile n={6} cx={1560} cy={250} size={110} show={T(1, 0.3)} faded={0.55} struck />
      <Tag x={1560} y={316} start={T(1, 0.45)} color={C.muted} size={36}>not allowed</Tag>
      {tiles.map(([n, x, lab], i) => (
        <div key={n}>
          <Arrow x1={960 + (x - 960) * 0.18} y1={345} x2={x} y2={492} start={T(1, 0.2 + i * 0.12)} width={9} label={lab} labelDx={x === 960 ? 50 : x < 960 ? -115 : 115} labelDy={x === 960 ? 0 : -22} />
          <Tile n={n} cx={x} cy={575} size={140} show={T(1, 0.3 + i * 0.12)} letter={false} />
        </div>
      ))}
      <Tag x={960} y={670} start={T(1, 0.6)} color={C.ink} size={44}>divisors of 6 below 6: 1, 2, 3</Tag>
      <Chip x={960} y={735} start={T(2, 0.45)} color={YOU} center size={42}>can always win = has a plan that beats EVERY reply</Chip>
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

const N = (s: string) => <Tex tex={s} size={44} />;

const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {range(9).map((i) => {
        const k = i + 1;
        const red = k === 1 ? T(1, 0.45) : k === 3 ? T(3, 0.9) : undefined;
        const green = k === 2 ? T(2, 0.75) : undefined;
        return <Tile key={k} n={k} cx={rx(k)} cy={RY} show={4 + i * 3} red={red} green={green} />;
      })}
      <Legend x={150} y={600} start={T(0, 0.45)} />
      <Tag x={rx(1)} y={170} start={T(1, 0.5)} color={RED} size={40}>no move</Tag>
      <Move a={2} b={1} start={T(2, 0.2)} end={T(3, 0)} label={'\u22121'} />
      <Move a={3} b={2} start={T(3, 0.3)} label={'\u22121 · only move'} />
    </>
  );
};

const COL1 = [1, 3, 5, 7]; // red numbers known before count scene
const rowTiles = (rest: Record<number, { red?: number; green?: number }>) =>
  range(9).map((i) => {
    const k = i + 1;
    const known = k <= 3 ? { red: k % 2 ? 0 : undefined, green: k % 2 ? undefined : 0 } : {};
    return <Tile key={k} n={k} cx={rx(k)} cy={RY} show={0} {...known} {...(rest[k] ?? {})} />;
  });
void COL1;

const Card: React.FC<{ x: number; y: number; w: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, w, start, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 24, padding: '12px 30px', fontSize: 46, fontWeight: 800, boxShadow: '0 6px 18px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {rowTiles({ 4: { green: T(2, 0.85) }, 5: { red: T(3, 0.85) }, 6: { green: T(4, 0.3) }, 7: { red: T(4, 0.92) } })}
      <Card x={150} y={620} w={1300} start={T(0, 0.3)} color={GREEN}><span style={{ color: GREEN }}>GREEN</span>: SOME move lands on <span style={{ color: RED }}>red</span></Card>
      <Card x={150} y={725} w={1300} start={T(1, 0.2)} color={RED}><span style={{ color: RED }}>RED</span>: EVERY move lands on <span style={{ color: GREEN }}>green</span></Card>
      <Move a={4} b={3} start={T(2, 0.3)} end={T(3, 0)} label={'\u22121'} dx={70} />
      <Move a={4} b={2} start={T(2, 0.4)} end={T(3, 0)} faint label={'\u22122'} />
      <Move a={5} b={4} start={T(3, 0.3)} end={T(4, 0)} label={'\u22121'} dx={70} />
      <Move a={6} b={5} start={T(4, 0.05)} end={T(4, 0.5)} label={'\u22121'} dx={70} />
      <Move a={6} b={4} start={T(4, 0.12)} end={T(4, 0.5)} faint />
      <Move a={6} b={3} start={T(4, 0.18)} end={T(4, 0.5)} faint />
      <Move a={7} b={6} start={T(4, 0.6)} label={'\u22121'} />
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g = ease(f, T(2, 0.0), 26);
  const gx = (k: number) => 375 + 130 * ((k - 1) % 10);
  const gy = (k: number) => 260 + 130 * Math.floor((k - 1) / 10);
  const lerp = (a: number, b: number) => a + (b - a) * g;
  const step = (T(2, 0.88) - T(2, 0.18)) / 20;
  const when = (k: number) => T(2, 0.18) + (k - 10) * step;
  const pulse = 1 + 0.06 * Math.sin(Math.max(0, f - T(0, 0.8)) / 4) * ease(f, T(0, 0.8), 6) * fadeTo(f, T(1, 0), 0, 6);
  void pulse;
  const tiles = range(30).map((i) => {
    const k = i + 1;
    const inRow = k <= 9;
    const cx = inRow ? lerp(rx(k), gx(k)) : gx(k);
    const cy = inRow ? lerp(RY, gy(k)) : gy(k);
    const size = inRow ? lerp(140, 110) : 110;
    let red: number | undefined;
    let green: number | undefined;
    if (k <= 7) {
      if (k % 2) red = 0;
      else green = 0;
    } else if (k === 8) green = T(0, 0.38);
    else if (k === 9) red = T(1, 0.92);
    else if (k % 2) red = when(k);
    else green = when(k);
    const ring = (k === 8 || k === 6) && f >= T(1, 0.35) && f < T(2, 0) ? GREEN : k === 9 && f >= T(0, 0.8) && f < T(1, 0) ? C.violet : undefined;
    return <Tile key={k} n={k} cx={cx} cy={cy} size={size} show={k <= 9 ? 0 : when(k) - 6} red={red} green={green} dashed={k === 1 && f >= T(2, 0.4)} ring={ring} />;
  });
  return (
    <>
      {tiles}
      <Move a={8} b={7} start={T(0, 0.1)} end={T(1, 0)} label={'\u22121'} dx={70} />
      <Move a={8} b={6} start={T(0, 0.17)} end={T(1, 0)} faint />
      <Move a={8} b={4} start={T(0, 0.24)} end={T(1, 0)} faint />
      <Move a={9} b={8} start={T(1, 0.15)} end={T(2, 0)} label={'\u22121'} dx={70} />
      <Move a={9} b={6} start={T(1, 0.25)} end={T(2, 0)} label={'\u22123'} />
      <Tag x={375} y={598} start={T(2, 0.45)} color={C.muted} size={36}>not a start</Tag>
      <Legend x={560} y={625} start={T(2, 0.5)} opacity={fadeTo(f, T(3, 0), 0, 10)} row />
      <Eq x={760} y={625} tex={String.raw`30 \div 2 = 15`} start={T(3, 0.45)} size={72} />
      <Chip x={1150} y={635} start={T(3, 1)} color={GREEN} fill size={56}>C · 15</Chip>
      <ChoiceRow x={190} y={735} start={() => T(3, 0.5)} hi={2} hiAt={T(3, 1)} size={48} />
      <Chime at={T(3, 1)} />
    </>
  );
};

const SolParity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g1 = fadeTo(f, T(3, 0), 0, 10);
  const g2 = fadeTo(f, T(4, 0), 0, 10);
  const chipD = (n: number, start: number, struck = false) => (
    <div style={{ ...fadeUp(f, start), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <div style={{ position: 'relative', width: 92, height: 92, boxSizing: 'border-box', border: `4px solid ${struck ? GREYB : ODD}`, borderRadius: 18, background: struck ? '#eceef4' : '#fff', color: struck ? C.muted : C.ink, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {n}
        {struck && <div style={{ position: 'absolute', left: -4, right: -4, top: '50%', height: 7, background: RED, transform: 'rotate(-18deg)', borderRadius: 4 }} />}
      </div>
      <div style={{ fontSize: 34, fontWeight: 800, color: struck ? C.muted : ODD }}>{struck ? 'not allowed' : 'odd'}</div>
    </div>
  );
  return (
    <>
      <Text x={960} y={70} w={1500} size={80} weight={900} align="center" style={fadeUp(f, 4)}>
        <span style={{ color: ODD }}>Odd</span> or <span style={{ color: EVEN }}>even</span>?
      </Text>
      <div style={{ position: 'absolute', inset: 0, opacity: g1 }}>
        <div>
          <Card x={100} y={220} w={960} start={T(1, 0.15)} color={ODD}>
            <div style={{ color: ODD, fontSize: 52, fontWeight: 900 }}>ODD number, say 9</div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 30, marginTop: 10 }}>
              <div style={{ fontSize: 40, paddingBottom: 38 }}>divisors:</div>
              {chipD(1, T(1, 0.35))}
              {chipD(3, T(1, 0.5))}
              {chipD(9, T(1, 0.65), true)}
            </div>
            <div style={{ fontSize: 40, marginTop: 8, ...fadeUp(f, T(1, 0.75)) }}>an even divisor ✗ <span style={{ color: C.muted }}>makes it even</span></div>
          </Card>
          <Eq x={1450} y={230} tex={String.raw`\text{odd}-\text{odd}=\text{even}`} start={T(2, 0.2)} size={56} />
          <Eq x={1450} y={330} tex={String.raw`9-1=8`} start={T(2, 0.45)} size={64} />
          <Eq x={1450} y={420} tex={String.raw`9-3=6`} start={T(2, 0.6)} size={64} />
          <div style={{ position: 'absolute', left: 150, top: 640, display: 'flex', gap: 0, alignItems: 'center', ...fadeUp(f, T(2, 0.7)) }}>
            <div style={{ background: ODD, color: '#fff', borderRadius: 24, padding: '8px 36px', fontSize: 64, fontWeight: 900 }}>ODD</div>
          </div>
          <Arrow x1={470} y1={690} x2={900} y2={690} start={T(2, 0.75)} width={10} label="every move" labelDy={-44} />
          <div style={{ position: 'absolute', left: 930, top: 640, background: EVEN, color: '#fff', borderRadius: 24, padding: '8px 36px', fontSize: 64, fontWeight: 900, ...fadeUp(f, T(2, 0.8)) }}>EVEN</div>
        </div>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: g2 }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Card x={100} y={220} w={960} start={T(3, 0.1)} color={EVEN}>
            <div style={{ color: EVEN, fontSize: 52, fontWeight: 900 }}>EVEN number, say 8</div>
            <div style={{ fontSize: 46, marginTop: 8, ...fadeUp(f, T(3, 0.3)) }}>1 divides every number</div>
          </Card>
          <Eq x={1450} y={250} tex={String.raw`8-1=7`} start={T(3, 0.6)} size={72} />
          <div style={{ position: 'absolute', left: 150, top: 540, ...fadeUp(f, T(3, 0.8)) }}>
            <div style={{ background: EVEN, color: '#fff', borderRadius: 24, padding: '8px 36px', fontSize: 64, fontWeight: 900, display: 'inline-block' }}>EVEN</div>
          </div>
          <Arrow x1={470} y1={590} x2={900} y2={590} start={T(3, 0.85)} width={10} label="subtract 1" labelDy={-44} />
          <div style={{ position: 'absolute', left: 930, top: 540, background: ODD, color: '#fff', borderRadius: 24, padding: '8px 36px', fontSize: 64, fontWeight: 900, ...fadeUp(f, T(3, 0.9)) }}>ODD</div>
        </div>
      </div>
      <Loop cy={470} start={T(4, 0.15)} top={T(4, 0.4)} bottom={T(4, 0.6)} />
    </>
  );
};

const SolPlan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const chain = [12, 11, 10, 9, 6, 5, 4, 3, 2, 1];
  const sh = [T(1, 0.18), T(1, 0.4), T(1, 0.62), T(1, 0.82), T(2, 0.1), T(2, 0.35), T(2, 0.55), T(2, 0.78), T(3, 0.15), T(3, 0.45)];
  const x = (i: number) => 150 + 180 * i;
  const you = (n: number) => n % 2 === 0;
  const stuck = T(3, 0.55);
  return (
    <>
      <Chip x={960} y={95} start={T(0, 0.3)} color={C.ink} center size={56}>Even? Subtract 1.</Chip>
      <Chip x={90} y={125} start={T(0, 0.5)} color={YOU} fill size={40}>You</Chip>
      <Chip x={1570} y={125} start={T(0, 0.55)} color={OPP} fill size={40}>Opponent</Chip>
      {chain.map((n, i) => (
        <Tile key={n} n={n} cx={x(i)} cy={330} size={120} show={sh[i]} border={you(n) ? YOU : OPP} letter={false} ring={n === 1 && f >= T(4, 0.7) ? 'rgba(239,67,67,0.45)' : undefined} />
      ))}
      {chain.slice(0, 9).map((n, i) => {
        const d = n - chain[i + 1];
        return <Arrow key={n} x1={x(i) + 66} y1={330} x2={x(i + 1) - 66} y2={330} start={sh[i + 1] - 4} color={you(n) ? YOU : OPP} width={8} label={`\u2212${d}`} labelDy={-62} labelSize={48} />;
      })}
      <Chip x={x(9)} y={430} start={stuck} color={OPP} fill center size={40}>stuck!</Chip>
      <Tag x={960} y={445} start={stuck + 6} color={YOU} size={60} opacity={fadeTo(f, T(4, 0), 0, 10)}>You win</Tag>
      <div style={{ position: 'absolute', left: 100, top: 520, fontSize: 52, fontWeight: 800, color: YOU, ...fadeUp(f, T(4, 0.15)) }}>
        you face: 12, 10, 6, 4, 2 <span style={{ color: EVEN }}>(even)</span>
      </div>
      <div style={{ position: 'absolute', left: 100, top: 610, fontSize: 52, fontWeight: 800, color: OPP, ...fadeUp(f, T(4, 0.4)) }}>
        opponent faces: 11, 9, 5, 3, <span style={{ border: `5px solid ${RED}`, borderRadius: 999, padding: '0 16px' }}>1</span> <span style={{ color: ODD }}>(odd)</span>
      </div>
    </>
  );
};

const SolCount2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const out = fadeTo(f, T(1, 0), 0, 10);
  const strip = (y: number, start: number, nums: string, count: string, who: string, color: string) => (
    <div style={{ position: 'absolute', left: 120, top: y, display: 'flex', alignItems: 'center', gap: 36, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 360, fontSize: 40, fontWeight: 900, color }}>{who}</div>
      <Tex tex={nums} size={60} color={color} />
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 64, fontWeight: 900 }}>{count}</div>
    </div>
  );
  return (
    <>
      <div style={{ opacity: out }}>
        <Chip x={270} y={200} start={T(0, 0.1)} color={ODD} fill center size={56}>ODD start</Chip>
        <Arrow x1={450} y1={235} x2={720} y2={235} start={T(0, 0.3)} width={9} label="first player moves" labelDy={-50} labelSize={36} />
        <Chip x={850} y={200} start={T(0, 0.4)} color={EVEN} fill center size={56}>EVEN</Chip>
        <Arrow x1={990} y1={235} x2={1250} y2={235} start={T(0, 0.6)} width={9} color={OPP} />
        <Chip x={1530} y={200} start={T(0, 0.65)} color={OPP} center size={40}>2nd player uses the plan</Chip>
      </div>
      {strip(170, T(1, 0.3), String.raw`2,\,4,\,6,\,\dots,\,30`, '15', 'first player', GREEN)}
      {strip(310, T(2, 0.2), String.raw`3,\,5,\,7,\,\dots,\,29`, '14', 'second player', RED)}
      <Tag x={960} y={450} start={T(2, 0.75)} size={90} weight={900}><span style={{ color: GREEN }}>15</span> vs <span style={{ color: RED }}>14</span></Tag>
      <Chip x={960} y={640} start={T(3, 0.2)} color={C.violet} center size={44}>Table: discover the pattern</Chip>
      <Chip x={960} y={730} start={T(3, 0.55)} color={C.primary} center size={44}>Odd &amp; even: prove it, or go big</Chip>
    </>
  );
};

const Trap: React.FC<{ start: number; end?: number; head: string; children: React.ReactNode }> = ({ start, end, head, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 160, top: 130, width: 1600, height: 560, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 32, background: C.card, opacity: o, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ position: 'absolute', left: 36, top: 22, background: RED, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 50, fontWeight: 900 }}>{head}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const num: React.CSSProperties = { position: 'absolute', whiteSpace: 'nowrap', fontWeight: 800, fontSize: 60 };
  return (
    <>
      <Trap start={T(0, 0)} end={T(1, 0)} head="E · 29">
        <Eq x={800} y={130} tex={String.raw`2,\,3,\,\dots,\,30 \;\to\; 30-1=29`} start={T(0, 0.15)} size={64} />
        <Eq x={500} y={300} tex={String.raw`3\to2\to1`} start={T(0, 0.5)} size={80} />
        <div style={{ ...num, left: 800, top: 310, color: RED, fontSize: 52, ...fadeUp(f, T(0, 0.75)) }}>first player stuck on 1</div>
      </Trap>
      <Trap start={T(1, 0)} end={T(2, 0)} head="B · 14">
        <Eq x={800} y={130} tex={String.raw`2,\,4,\,\dots,\,28 \;\to\; 14`} start={T(1, 0.15)} size={64} />
        <Eq x={800} y={290} tex={String.raw`+\;30 \;\to\; 14+1=15`} start={T(1, 0.5)} size={72} />
      </Trap>
      <Trap start={T(2, 0)} end={T(3, 0)} head="D · 16">
        <div style={{ ...num, left: 150, top: 130, ...fadeUp(f, T(2, 0.15)) }}>
          <span style={{ color: RED, textDecoration: 'line-through', textDecorationThickness: 8 }}>0</span>, 2, 4, …, 30 <span style={{ color: C.muted }}>{'→'}</span> 16
        </div>
        <div style={{ ...num, left: 150, top: 290, color: C.muted, ...fadeUp(f, T(2, 0.6)) }}>
          n starts at 2
        </div>
      </Trap>
      <Trap start={T(3, 0)} end={T(4, 0)} head="A · 10">
        <div style={{ ...num, left: 70, top: 130, fontSize: 56, ...fadeUp(f, T(3, 0.15)) }}>
          2, <span style={{ border: `5px solid ${RED}`, borderRadius: 999, padding: '0 14px' }}>3</span>, 5, 7, 11, 13, 17, 19, 23, 29
        </div>
        <div style={{ ...num, left: 70, top: 260, color: C.muted, ...fadeUp(f, T(3, 0.4)) }}>10 primes up to 30</div>
        <div style={{ ...num, left: 70, top: 360, color: RED, ...fadeUp(f, T(3, 0.7)) }}>3: prime, but loses</div>
      </Trap>
      <div style={{ opacity: ease(f, T(4, 0), 10) }}>
        <Board n={4} cx={960} cy={190} size={150} show={T(4, 0.05)} />
        <Arrow x1={900} y1={270} x2={560} y2={400} start={T(4, 0.45)} color={RED} width={9} />
        <Arrow x1={1020} y1={270} x2={1360} y2={400} start={T(5, 0.4)} color={GREEN} width={9} />
        <Eq x={500} y={430} tex={String.raw`4-2=2`} start={T(4, 0.5)} size={80} color={RED} />
        <Tag x={500} y={520} start={T(4, 0.6)} color={RED} size={60}>{'✗'}</Tag>
        <Eq x={500} y={595} tex={String.raw`2\to1`} start={T(5, 0.15)} size={64} color={OPP} />
        <Tag x={500} y={675} start={T(5, 0.3)} color={OPP} size={44}>opponent moves, you&rsquo;re stuck</Tag>
        <Eq x={1420} y={430} tex={String.raw`4-1=3`} start={T(5, 0.45)} size={80} color={GREEN} />
        <Tag x={1420} y={520} start={T(5, 0.5)} color={GREEN} size={60}>{'✓'}</Tag>
        <Tag x={1420} y={620} start={T(5, 0.65)} color={GREEN} size={46}>hand back odd</Tag>
      </div>
      <div style={{ opacity: ease(f, T(0, 0.2), 10) * fadeTo(f, T(4, 0), 0.55, 10) }}>
        <ChoiceRow x={190} y={735} start={() => 4} hi={2} hiAt={0} size={48} />
      </div>
    </>
  );
};

const VCard: React.FC<{ s2?: number; s99?: number; start: number }> = ({ s2, s99, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 150, width: 1500, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 44px', fontSize: 60, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Same game. <Tex tex="n" size={58} /> from 2 to <Mark on={s99 ?? Infinity}>99</Mark>.
      <div style={{ marginTop: 8 }}>For how many <Tex tex="n" size={58} /> can the <Mark on={s2 ?? Infinity}><span style={{ color: OPP }}>SECOND</span> player</Mark> always win?</div>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VCard start={6} s99={T(0, 0.65)} s2={T(1, 0.45)} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const done = T(3, 1);
  return (
    <>
      <Eq x={960} y={150} tex={String.raw`\text{second player wins} \iff n \text{ is odd}`} start={T(0, 0.3)} size={64} />
      <div style={{ position: 'absolute', left: 200, top: 300, display: 'flex', alignItems: 'center', fontSize: 72, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, T(1, 0.2)) }}>
        <span style={{ position: 'relative', color: f >= T(2, 0.3) ? RED : C.ink }}>
          1
          {f >= T(2, 0.3) && <div style={{ position: 'absolute', left: -6, right: -6, top: '52%', height: 8, background: RED, borderRadius: 4, transform: 'rotate(-18deg)' }} />}
        </span>
        <span>, 3, 5, …, 99</span>
      </div>
      <Eq x={760} y={420} tex={String.raw`100 \div 2 = 50`} start={T(1, 0.65)} size={72} />
      <Tag x={960} y={545} start={T(2, 0.5)} color={C.muted} size={52}>n starts at 2</Tag>
      <Eq x={760} y={630} tex={String.raw`50 - 1 = 49`} start={T(3, 0.3)} size={80} />
      <Answer x={1560} y={590} value="49" chime={CHIME} start={done} />
      <Confetti x={1560} y={590} start={done} seed={4} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const out = fadeTo(f, T(1, 0), 0, 12);
  return (
    <>
      <div style={{ opacity: out }}>
        {range(9).map((i) => {
          const k = i + 1;
          return <Tile key={k} n={k} cx={960 + (k - 5) * 170} cy={250} size={130} show={T(0, 0.1) + i * 3} red={k % 2 ? 0 : undefined} green={k % 2 ? undefined : 0} />;
        })}
        <Tag x={960} y={360} start={T(0, 0.55)} color={C.violet} size={62}>Test small numbers. Color who wins.</Tag>
        <Legend x={600} y={470} start={T(0, 0.7)} />
      </div>
      <Loop cy={330} start={T(1, 0.1)} top={T(1, 0.25)} bottom={T(1, 0.4)} opacity={fadeTo(f, T(2, 0), 0, 10)} />
      <Tag x={960} y={520} start={T(1, 0.5)} color={C.ink} size={66} opacity={fadeTo(f, T(2, 0), 0, 10)}>Hand back an odd number</Tag>
      <SignOff start={T(2, 0.1)} text="You have got this!" />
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
      On a turn, <Tex tex="m" size={44} /> becomes <Tex tex="m-d" size={44} />, <Tex tex="d" size={44} /> a divisor of <Tex tex="m" size={44} />, <Tex tex="d<m" size={44} />. Facing 1, you lose.
      <div style={{ marginTop: 8, color: C.violet, fontWeight: 900 }}>For how many <Tex tex="n" size={44} /> from 2 to 30 can the first player always win?</div>
    </>,
    true,
  ),
  'sol1-table': SolTable,
  'sol1-rule': SolRule,
  'sol1-count': SolCount,
  'sol2-parity': SolParity,
  'sol2-plan': SolPlan,
  'sol2-count': SolCount2,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, <>Same game. <Tex tex="n" size={44} /> from 2 to 99.<div style={{ marginTop: 8, color: C.violet, fontWeight: 900 }}>For how many <Tex tex="n" size={44} /> can the SECOND player always win?</div></>, false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-subtract-a-divisor-game-thumb`): the board and its three moves, no answer.
export const Thumb: React.FC = () => {
  const tiles: [number, number, string][] = [[5, 110, '\u22121'], [4, 330, '\u22122'], [3, 550, '\u22123']];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Go', <span style={{ color: C.red }}>first?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 620 }}>
        <div style={{ position: 'absolute', left: 330 - 105, top: 0, width: 210, height: 210, borderRadius: 34, background: '#263238', border: '12px solid #8d6e63', boxSizing: 'border-box', color: '#fff', fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 28px rgba(30,40,80,0.2)' }}>6</div>
        <svg viewBox="0 0 660 620" style={{ position: 'absolute', inset: 0 }}>
          {tiles.map(([n, x]) => {
            const x1 = 330 + (x - 330) * 0.25;
            const ang = Math.atan2(410 - 215, x - x1);
            const ex = x - Math.cos(ang) * 6;
            const ey = 410 - Math.sin(ang) * 6;
            return (
              <g key={n}>
                <line x1={x1} y1={220} x2={ex - Math.cos(ang) * 30} y2={ey - Math.sin(ang) * 30} stroke={ARROW} strokeWidth={16} strokeLinecap="round" />
                <polygon points="0,0 -42,-22 -42,22" fill={ARROW} transform={`translate(${ex} ${ey}) rotate(${(ang * 180) / Math.PI})`} />
              </g>
            );
          })}
        </svg>
        {tiles.map(([n, x, lab]) => (
          <div key={n}>
            <div style={{ position: 'absolute', left: x - 80, top: 440, width: 160, height: 160, borderRadius: 32, background: '#fff', border: `7px solid ${GREYB}`, boxSizing: 'border-box', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
            <div style={{ position: 'absolute', left: x - 70 + (x - 330) * 0.28 - 30 + (x === 330 ? -40 : 0), top: x === 330 ? 300 : 270, width: 140, textAlign: 'center', fontSize: x === 330 ? 52 : 64, fontWeight: 900, color: ARROW }}>{lab}</div>
          </div>
        ))}
      </div>
    </ThumbFrame>
  );
};

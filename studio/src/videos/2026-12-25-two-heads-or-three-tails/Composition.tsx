import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';

export const SLUG = '2026-12-25-two-heads-or-three-tails';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const V = -99; // already visible
const GOLD = '#f59e0b';
const GOLD_D = '#a86a00';
const PUR = '#7b61ff';
const PUR_D = '#5a3fe0';
const GREY = '#94a3b8';
const RED = '#ef4343';
const OK = C.green;

const fr = (n: string | number, d: string | number) => T`\dfrac{${n}}{${d}}`;
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; toY?: number; moveAt?: number }> = ({
  x, y, start, end = INF, tex, size = 52, color = C.ink, center = false, toY, moveAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const top = toY === undefined ? y : y + (toY - y) * ease(f, moveAt, 24);
  return (
    <div style={{ position: 'absolute', left: x, top, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Several parts on one baseline, each fading in at its own frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({ x, y, parts, size = 52, center = false, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = true, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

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

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- coins (one shared component) ----------
const KC = { H: { bg: '#fde9b5', bd: GOLD, fg: GOLD_D }, T: { bg: '#e3dcff', bd: PUR, fg: PUR_D } } as const;
type K = 'H' | 'T';
const CoinI: React.FC<{ k: K; r?: number; ring?: string; ring2?: string; style?: React.CSSProperties }> = ({ k, r = 65, ring, ring2, style }) => {
  const c = KC[k];
  return (
    <div style={{ position: 'relative', width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', background: c.bg, border: `${Math.max(4, r / 12)}px solid ${c.bd}`, color: c.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, r * 1.15), fontWeight: 900, lineHeight: 1,
      boxShadow: `${ring ? `0 0 0 6px #fff, 0 0 0 12px ${ring}` : '0 3px 8px rgba(30,40,80,0.18)'}${ring2 ? `, 0 0 0 18px #fff, 0 0 0 24px ${ring2}` : ''}`, ...style }}>
      {k}
    </div>
  );
};
const Coin: React.FC<{ x: number; y: number; k: K; r?: number; start?: number; end?: number; dimAt?: number; ring?: string; ringAt?: number; ring2?: string; ring2At?: number; slot?: boolean }> = ({
  x, y, k, r = 65, start = V, end = INF, dimAt = INF, ring, ringAt = V, ring2, ring2At = INF, slot = false,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const shown = f >= start - 1;
  if (!shown && !slot) return null;
  const dim = 1 - 0.7 * ease(f, dimAt, 10);
  const o = (shown ? ease(f, start, 5) : 0) * dim * (1 - ease(f, end - 6, 6));
  return (
    <>
      {slot && !shown && <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', border: `5px dashed #cfd4e2` }} />}
      {shown && (
        <div style={{ position: 'absolute', left: x - r, top: y - r + (1 - Math.min(1, ease(f, start, 8))) * -60, opacity: o, transform: `scale(${Math.min(1.1, pop(f, start))})` }}>
          <CoinI k={k} r={r} ring={ring && f >= ringAt ? ring : undefined} ring2={ring2 && f >= ring2At ? ring2 : undefined} />
        </div>
      )}
    </>
  );
};

// ---------- food icons ----------
const Pancakes: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <svg style={{ position: 'absolute', left: x - 150, top: y - 120, opacity: o }} width={300} height={240} viewBox="0 0 300 240">
    <ellipse cx={150} cy={205} rx={140} ry={26} fill="#e8ebf3" stroke="#c9cfdf" strokeWidth={4} />
    {[170, 136, 102].map((cy, i) => (
      <g key={i}>
        <path d={`M 40 ${cy} L 40 ${cy - 30} A 110 26 0 0 1 260 ${cy - 30} L 260 ${cy} A 110 26 0 0 1 40 ${cy} Z`} fill="#e3a14a" stroke="#b9772a" strokeWidth={4} />
        <ellipse cx={150} cy={cy - 30} rx={110} ry={26} fill="#f2bd6b" stroke="#b9772a" strokeWidth={4} />
      </g>
    ))}
    <path d="M 70 72 C 70 128 110 70 130 100 C 150 130 190 70 235 78 L 235 72 A 82 20 0 0 0 70 72 Z" fill="#a8531b" opacity={0.9} />
    <rect x={118} y={44} width={64} height={34} rx={7} fill="#ffe27a" stroke="#d9ae27" strokeWidth={4} />
  </svg>
);
const Bowl: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <svg style={{ position: 'absolute', left: x - 150, top: y - 120, opacity: o }} width={300} height={240} viewBox="0 0 300 240">
    <path d="M 70 70 C 60 40 90 30 80 5" stroke="#cbd2e3" strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M 150 62 C 140 32 170 22 160 -3" stroke="#cbd2e3" strokeWidth={9} fill="none" strokeLinecap="round" transform="translate(0 10)" />
    <path d="M 228 70 C 218 40 248 30 238 5" stroke="#cbd2e3" strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M 20 100 L 280 100 C 280 190 220 232 150 232 C 80 232 20 190 20 100 Z" fill={PUR} stroke={PUR_D} strokeWidth={5} />
    <ellipse cx={150} cy={100} rx={130} ry={24} fill="#d9b98a" stroke="#a98652" strokeWidth={5} />
    {[[90, 98], [140, 106], [190, 96], [225, 104], [115, 92], [170, 112]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={8} fill="#b8935f" />)}
  </svg>
);

// ---------- breakfast pair (intro / recap / thumb-like) ----------
const PX = 480;
const BX = 1440;
const Pair: React.FC<{ lightL?: number; lightR?: number; hs?: number[]; ts?: number[]; q?: number; tagL?: React.ReactNode; tagLAt?: number; labels?: number }> = ({
  lightL = V, lightR = V, hs = [V, V], ts = [V, V, V], q = INF, tagL, tagLAt = INF, labels = V,
}) => {
  const f = useCurrentFrame();
  const oL = 0.35 + 0.65 * ease(f, lightL, 12);
  const oR = 0.35 + 0.65 * ease(f, lightR, 12);
  const sL = 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lightL) / 20)));
  const sR = 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lightR) / 20)));
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: `scale(${sL})`, transformOrigin: `${PX}px 380px` }}>
        <Pancakes x={PX} y={380} o={oL} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: `scale(${sR})`, transformOrigin: `${BX}px 380px` }}>
        <Bowl x={BX} y={380} o={oR} />
      </div>
      {[0, 1].map((i) => <Coin key={i} x={PX - 75 + i * 150} y={640} k="H" start={hs[i]} slot />)}
      {[0, 1, 2].map((i) => <Coin key={i} x={BX - 150 + i * 150} y={640} k="T" start={ts[i]} slot />)}
      <Label x={PX} y={728} start={labels} size={56} weight={900} color={GOLD_D}>Pancakes</Label>
      <Label x={BX} y={728} start={labels} size={56} weight={900} color={PUR_D}>Oatmeal</Label>
      <Label x={960} y={330} start={q} size={170} weight={900} color={C.ink}>?</Label>
      {tagL && <Chip x={PX} y={130} start={tagLAt} color={GOLD} size={56}>{tagL}</Chip>}
    </>
  );
};

// ---------- the question card ----------
const Hl: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}38, ${color}38)`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 700 }}>
      {children}
    </span>
  );
};
const QBox: React.FC<{ x: number; y: number; w: number; sz: number; children: React.ReactNode }> = ({ x, y, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const CH: [string, string][] = [['3', '5'], ['2', '3'], ['7', '10'], ['3', '4'], ['4', '5']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; gap?: number; center?: boolean }> = ({ x, y, size, gap = 24, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? x - 960 : x, width: center ? 1920 : undefined, justifyContent: 'center', top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CH.map(([n, d], i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: C.card, borderRadius: 18, padding: '26px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <span style={{ fontSize: 48, fontWeight: 900, color: PUR }}>{'ABCDE'[i]}</span>
          <Tex tex={fr(n, d)} size={size} />
        </div>
      ))}
    </div>
  );
};
const Targets: React.FC<{ y: number; hAt?: number; tAt?: number; nT?: number; r?: number; lx?: number; rx?: number }> = ({ y, hAt = V, tAt = V, nT = 3, r = 60, lx = 560, rx = 1160 }) => (
  <>
    {[0, 1].map((i) => <Coin key={i} x={lx + i * 140} y={y} k="H" r={r} start={hAt + i * 6} />)}
    {Array.from({ length: nT }, (_, i) => <Coin key={i} x={rx + i * 140} y={y} k="T" r={r} start={tAt + i * 6} />)}
  </>
);

// ---------- the spot map (Solution 1) ----------
type BoxId = 'h' | 't' | 'tt';
const BX_: Record<BoxId, { x: number; y: number; label: string; col: string }> = {
  h: { x: 260, y: 320, label: '1 heads', col: GOLD },
  t: { x: 260, y: 555, label: '1 tails', col: PUR },
  tt: { x: 680, y: 640, label: '2 tails', col: PUR },
};
const Box: React.FC<{ x: number; y: number; label: string; col: string; start?: number; lit?: [number, number][]; tags?: [string, number][]; tagPos?: 'top' | 'bottom'; end?: number; w?: number; h?: number; size?: number }> = ({
  x, y, label, col, start = V, lit = [], tags = [], tagPos = 'top', end = INF, w = 240, h = 120, size = 46,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const p = start === V ? 1 : Math.min(1.08, pop(f, start));
  const on = lit.some(([a, b]) => f >= a && f < b);
  const tag0 = [...tags].filter(([, s]) => f >= s).pop();
  const tag = tag0 && tag0[0] !== '' ? tag0 : undefined;
  return (
    <>
      <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, background: on ? `${col}30` : '#fff', border: `6px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', transform: `scale(${p * (on ? 1.06 : 1)})`, boxShadow: on ? `0 0 0 8px ${col}33` : '0 4px 14px rgba(30,40,80,0.10)', opacity: start === V ? 1 : ease(f, start, 6) }}>
        {label}
      </div>
      {tag && (
        <div style={{ position: 'absolute', left: x, top: tagPos === 'top' ? y - h / 2 + 6 : y + h / 2 - 10, transform: `translate(-50%, ${tagPos === 'top' ? '-100%' : '0'}) scale(${Math.min(1.1, pop(f, tag[1]))})`, background: '#fff', border: `4px solid ${col}`, borderRadius: 40, padding: '10px 22px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
          <Tex tex={tag[0]} size={46} />
        </div>
      )}
    </>
  );
};

type Arrow = { d: string; k: K; lab: [number, number] };
const ARROWS: Arrow[] = [
  { d: 'M 384 300 L 596 215', k: 'H', lab: [548, 312] }, // 0 1 heads -> WIN
  { d: 'M 220 384 L 220 486', k: 'T', lab: [88, 437] }, // 1 1 heads -> 1 tails
  { d: 'M 300 490 L 300 388', k: 'H', lab: [388, 437] }, // 2 1 tails -> 1 heads
  { d: 'M 384 562 L 550 625', k: 'T', lab: [514, 515] }, // 3 1 tails -> 2 tails
  { d: 'M 804 640 L 888 640', k: 'T', lab: [848, 550] }, // 4 2 tails -> LOSE
  { d: 'M 700 576 Q 720 410 392 350', k: 'H', lab: [752, 425] }, // 5 2 tails -> 1 heads
];
const ArrowDraw: React.FC<{ a: Arrow; start: number; d?: string; lab?: [number, number]; k?: K; label?: boolean }> = ({ a, start, d, lab, k, label = true }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = start === V ? 1 : ease(f, start, 14);
  const kk = k ?? a.k;
  const col = KC[kk].bd;
  const L = lab ?? a.lab;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <defs>
          <marker id={`ah${kk}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 Z" fill={col} />
          </marker>
        </defs>
        <path d={d ?? a.d} pathLength={1} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - p} markerEnd={p > 0.97 ? `url(#ah${kk})` : undefined} />
      </svg>
      {label && (
        <div style={{ position: 'absolute', left: L[0], top: L[1], transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, start + 6))})`, opacity: ease(f, start + 6, 6), display: 'flex', alignItems: 'center', gap: 6, background: '#ffffffd9', borderRadius: 40, padding: '0 4px' }}>
          <CoinI k={kk} r={30} style={{ fontSize: 48 }} />
          <Tex tex={fr(1, 2)} size={50} />
        </div>
      )}
    </>
  );
};
const Badge: React.FC<{ x: number; y: number; win: boolean; start: number }> = ({ x, y, win, start }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const col = win ? GOLD : PUR;
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 52, width: 220, height: 104, borderRadius: 52, background: win ? '#fff4d6' : '#ece8ff', border: `6px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 48, fontWeight: 900, color: win ? GOLD_D : PUR_D, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) }}>
      <svg width={62} height={50} style={{ flexShrink: 0 }} viewBox="0 0 300 240">{win ? <g transform="translate(0 0)"><PancakeG /></g> : <g><BowlG /></g>}</svg>
      {win ? 'WIN' : 'LOSE'}
    </div>
  );
};
const PancakeG: React.FC = () => (
  <>
    {[170, 120, 70].map((cy, i) => (
      <g key={i}>
        <path d={`M 30 ${cy} L 30 ${cy - 30} A 120 30 0 0 1 270 ${cy - 30} L 270 ${cy} A 120 30 0 0 1 30 ${cy} Z`} fill="#e3a14a" stroke="#b9772a" strokeWidth={8} />
        <ellipse cx={150} cy={cy - 30} rx={120} ry={30} fill="#f2bd6b" stroke="#b9772a" strokeWidth={8} />
      </g>
    ))}
  </>
);
const BowlG: React.FC = () => (
  <>
    <path d="M 20 70 L 280 70 C 280 170 220 225 150 225 C 80 225 20 170 20 70 Z" fill={PUR} stroke={PUR_D} strokeWidth={8} />
    <ellipse cx={150} cy={70} rx={130} ry={30} fill="#d9b98a" stroke="#a98652" strokeWidth={8} />
  </>
);

type MapState = {
  boxes?: [number, number, number];
  arrows?: number[];
  win?: number;
  lose?: number;
  tags?: Partial<Record<BoxId, [string, number][]>>;
  lit?: Partial<Record<BoxId, [number, number][]>>;
};
const SpotMap: React.FC<MapState> = ({ boxes = [V, V, V], arrows = [V, V, V, V, V, V], win = V, lose = V, tags = {}, lit = {} }) => {
  const ids: BoxId[] = ['h', 't', 'tt'];
  return (
    <>
      {ARROWS.map((a, i) => <ArrowDraw key={i} a={a} start={arrows[i]} />)}
      <Badge x={720} y={196} win start={win} />
      <Badge x={1005} y={640} win={false} start={lose} />
      {ids.map((id, i) => (
        <Box key={id} {...BX_[id]} start={boxes[i]} lit={lit[id]} tags={tags[id]} tagPos={id === 'h' ? 'top' : 'bottom'} />
      ))}
    </>
  );
};
const Tags: React.FC<{ h: number; t: number }> = ({ h, t }) => (
  <>
    <Label x={1130} y={100} start={h} center={false} size={40} weight={800} color={C.muted}>
      <i style={{ color: GOLD_D }}>h</i> = win chance after 1 heads
    </Label>
    <Label x={1130} y={146} start={t} center={false} size={40} weight={800} color={C.muted}>
      <i style={{ color: PUR_D }}>t</i> = win chance after 1 tails
    </Label>
  </>
);
/** A panel row: a coin, an arrow, then the value. */
const PRow: React.FC<{ y: number; k: K; tex: string; start: number; end?: number; x?: number }> = ({ y, k, tex, start, end = INF, x = 1130 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y - 4, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <CoinI k={k} r={36} />
      <span style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>→</span>
      <Tex tex={tex} size={52} />
    </div>
  );
};
const ROW0 = 205;
const PIT = 108;

// ---------- the tree of flips ----------
type TN = { k: K; x: number; y: number; p: number; lv: number; stop?: 'w' | 'l'; name?: string };
const TREE: TN[] = [
  { k: 'H', x: 480, y: 198, p: -1, lv: 1 }, { k: 'T', x: 480, y: 615, p: -1, lv: 1 },
  { k: 'H', x: 760, y: 110, p: 0, lv: 2, stop: 'w', name: 'HH' }, { k: 'T', x: 760, y: 285, p: 0, lv: 2 },
  { k: 'H', x: 760, y: 505, p: 1, lv: 2 }, { k: 'T', x: 760, y: 725, p: 1, lv: 2 },
  { k: 'H', x: 1040, y: 230, p: 3, lv: 3 }, { k: 'T', x: 1040, y: 340, p: 3, lv: 3 },
  { k: 'H', x: 1040, y: 450, p: 4, lv: 3, stop: 'w', name: 'HH' }, { k: 'T', x: 1040, y: 560, p: 4, lv: 3 },
  { k: 'H', x: 1040, y: 670, p: 5, lv: 3 }, { k: 'T', x: 1040, y: 780, p: 5, lv: 3, stop: 'l', name: 'TTT' },
];
const ROOT: [number, number] = [220, 405];
const Tree: React.FC<{ lv: [number, number, number]; stopAt: number; scale?: number; ox?: number; oy?: number }> = ({ lv, stopAt, scale = 1, ox = 0, oy = 0 }) => {
  const f = useCurrentFrame();
  const pos = (n: TN): [number, number] => [n.x, n.y];
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `translate(${ox}px, ${oy}px) scale(${scale})`, transformOrigin: '0 0' }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {TREE.map((n, i) => {
          const [px, py] = n.p < 0 ? ROOT : pos(TREE[n.p]);
          const p = ease(f, lv[n.lv - 1], 12);
          return <line key={i} x1={px} y1={py} x2={px + (n.x - px) * p} y2={py + (n.y - py) * p} stroke="#b9c0d3" strokeWidth={6} strokeLinecap="round" />;
        })}
      </svg>
      <div style={{ position: 'absolute', left: ROOT[0] - 14, top: ROOT[1] - 14, width: 28, height: 28, borderRadius: '50%', background: GREY, opacity: ease(f, lv[0] - 8, 8) }} />
      {TREE.map((n, i) => (
        <div key={i}>
          <Coin x={n.x} y={n.y} k={n.k} r={36} start={lv[n.lv - 1] + 4} ring={n.stop ? (n.stop === 'w' ? GOLD : PUR) : undefined} ringAt={stopAt} />
          {n.name && <Label x={n.x + 62} y={n.y - 30} start={stopAt} center={false} size={48} weight={900} color={n.stop === 'w' ? GOLD_D : PUR_D}>{n.name === 'TTT' ? 'TTT' : 'HH'} {n.stop === 'w' ? 'win' : 'lose'}</Label>}
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const th = Math.PI * 2 * ease(f, 6, 34);
  const flat = Math.cos(th);
  return (
    <>
      <Pair lightL={L(0, 0.12)} lightR={L(1, 0.0)} hs={[L(0, 0.5), L(0, 0.75)]} ts={[L(1, 0.22), L(1, 0.4), L(1, 0.58)]} q={L(1, 0.7)} labels={L(0, 0.3)} />
      <div style={{ position: 'absolute', left: 960 - 70, top: 420 - 70, transform: `scaleX(${Math.abs(flat)}) translateY(${-Math.sin(Math.PI * ease(f, 6, 34)) * 60}px)`, opacity: 1 - ease(f, L(1, 0.4), 12) }}>
        <CoinI k={flat >= 0 ? 'H' : 'T'} r={70} />
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QBox x={190} y={140} w={1540} sz={54}>
        A fair coin is flipped until either <Hl on={L(0, 0.5)} color={GOLD}>two heads in a row</Hl> or <Hl on={L(0, 0.8)} color={PUR}>three tails in a row</Hl> appear.{' '}
        <Hl on={L(1, 0.02)} color={C.primary}>What is the probability that two heads in a row come first?</Hl>
      </QBox>
      <ChoiceRow x={960} y={540} size={64} gap={40} center />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const seq: K[] = ['T', 'H', 'T', 'T', 'H', 'H'];
  const times = [0.08, 0.24, 0.4, 0.56, 0.72, 0.86];
  return (
    <>
      <Win from={L(1, 0)} to={L(2, 0)}>
        {seq.map((k, i) => <Coin key={i} x={635 + i * 130} y={480} k={k} r={55} start={L(1, times[i])} ring={i >= 4 ? GOLD : undefined} ringAt={L(1, 0.9)} />)}
        <Chip x={1200} y={610} start={L(1, 0.92)} color={GOLD} size={48}>HH first: stop</Chip>
      </Win>
      <Win from={L(2, 0)}>
        <Targets y={470} hAt={L(2, 0.05)} tAt={L(2, 0.25)} r={60} lx={470} rx={1050} />
        <Chip x={960} y={640} start={L(2, 0.7)} color={PUR} soft size={56}>more than half?</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QBox x={100} y={130} w={1180} sz={50}>
      A fair coin is flipped until either two heads in a row or three tails in a row appear. What is the probability that two heads in a row come first?
    </QBox>
    <ChoiceRow x={100} y={560} size={56} gap={16} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const Spots: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(1, 0)}>
        <Tree lv={[L(0, 0.1), L(0, 0.35), L(0, 0.6)]} stopAt={L(0, 0.78)} />
      </Win>
      <Win from={L(1, 0)} to={L(2, 0) + 8}>
        <Panel x={1030} y={340} w={160} h={160} start={L(1, 0.78)} color={GOLD} />
        {(['T', 'T', 'H'] as K[]).map((k, i) => (
          <Coin key={i} x={810 + i * 150} y={420} k={k} r={65} start={L(1, 0.12 + i * 0.12)} dimAt={i < 2 ? L(1, 0.55) : INF} />
        ))}
        <Label x={960} y={245} start={L(1, 0.55)} size={52} color={PUR_D}>the tails streak ends</Label>
        <Label x={1110} y={530} start={L(1, 0.78)} size={48} color={GOLD_D}>1 heads</Label>
      </Win>
      <SpotMap
        boxes={[L(2, 0.42), L(2, 0.6), L(2, 0.84)]}
        arrows={[INF, INF, INF, INF, INF, INF]}
        win={INF}
        lose={INF}
        tags={{ h: [['h', L(3, 0.55)]], t: [['t', L(4, 0.1)]] }}
      />
      <Tags h={L(3, 0.4)} t={L(4, 0.05)} />
    </>
  );
};

const Tails: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const bx = [1250, 1400];
  const base = 500;
  const BH = 200;
  const f = useCurrentFrame();
  return (
    <>
      <SpotMap
        arrows={[INF, INF, L(3, 0.22), L(3, 0.48), L(1, 0.3), L(0, 0.32)]}
        win={INF}
        lose={L(1, 0.3)}
        tags={{ h: [['h', V]], t: [['t', V], [T`t = ${fr(3, 4)} h`, L(4, 0.92)]], tt: [[T`${fr(1, 2)} h`, L(2, 0.72)]] }}
        lit={{ tt: [[0, L(3, 0)]], t: [[L(3, 0), INF]] }}
      />
      <Tags h={V} t={V} />
      <PRow y={ROW0} k="H" tex="h" start={L(0, 0.5)} end={L(4, 0)} />
      <PRow y={ROW0 + PIT} k="T" tex="0" start={L(1, 0.5)} end={L(3, 0)} />
      <EqSplit x={1130} y={ROW0 + 2 * PIT} end={L(3, 0)} parts={[[T`\dfrac{h + 0}{2} =`, L(2, 0.2)], [T`\dfrac12 h`, L(2, 0.7)]]} />
      <PRow y={ROW0 + PIT} k="T" tex={T`${fr(1, 2)} h`} start={L(3, 0.5)} end={L(4, 0)} />
      <Win from={L(4, 0)}>
        {[1, 0.5].map((v, i) => (
          <div key={i} style={{ position: 'absolute', left: bx[i] - 50, top: base - BH * v, width: 100, height: BH * v, borderRadius: '14px 14px 0 0', background: i === 0 ? C.primary : `${C.primary}99`, opacity: ease(f, L(4, 0.12 + i * 0.15), 10) }} />
        ))}
        <Label x={bx[0]} y={base + 6} start={L(4, 0.12)} size={56}><i>h</i></Label>
        <Label x={bx[1]} y={base + 6} start={L(4, 0.27)} size={56}><Tex tex={T`\dfrac12 h`} size={52} /></Label>
        <Label x={1625} y={base - BH * 0.75 - 27} start={L(4, 0.5)} center={false} size={46} color={C.muted}>average</Label>
        <div style={{ position: 'absolute', left: 1180, top: base - BH * 0.75 - 3, width: 430, height: 0, borderTop: `6px dashed ${GOLD_D}`, opacity: ease(f, L(4, 0.5), 10) }} />
      </Win>
      <EqSplit x={1160} y={660} size={50} parts={[[T`t = \dfrac12\left(h + \dfrac12 h\right)`, L(4, 0.55)], [T`= \dfrac34 h`, L(4, 0.88)]]} />
    </>
  );
};

const Heads: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <SpotMap
        arrows={[L(0, 0.35), L(1, 0.3), V, V, V, V]}
        win={L(0, 0.35)}
        tags={{
          h: [['h', V], [T`h = ${fr(4, 5)}`, L(5, 0.72)]],
          t: [[T`t = ${fr(3, 4)} h`, V], [T`t = ${fr(3, 5)}`, L(6, 0.78)]],
          tt: [[T`${fr(1, 2)} h`, V]],
        }}
        lit={{ h: [[0, L(1, 0)]], t: [[L(1, 0), L(2, 0)]] }}
      />
      <Tags h={V} t={V} />
      <Eq x={1130} y={200} start={V} end={L(4, 0)} tex={T`t = ${fr(3, 4)} h`} />
      <PRow y={336} k="H" tex="1" start={L(0, 0.5)} end={L(4, 0)} />
      <PRow y={336} x={1500} k="T" tex="t" start={L(1, 0.5)} end={L(4, 0)} />
      <EqSplit x={1130} y={418} end={L(4, 0)} parts={[[T`h =`, L(2, 0.25)], [fr(1, 2), L(2, 0.5)], [T`{}+ \dfrac12 t`, L(2, 0.8)]]} />
      <EqSplit x={1130} y={562} end={L(4, 0)} parts={[[T`\dfrac12 t`, L(3, 0.28)], [T`= \dfrac12 \times \dfrac34 h`, L(3, 0.5)], [T`= \dfrac38 h`, L(3, 0.78)]]} size={48} />
      <Eq x={1130} y={706} start={L(3, 0.9)} tex={T`h = \dfrac12 + \dfrac38 h`} toY={200} moveAt={L(4, 0.02)} />
      <Chip x={1640} y={226} start={L(4, 0.05)} end={L(4, 0.6)} color={PUR} center={false}>× 8</Chip>
      <EqSplit x={1130} y={345} parts={[[T`8h`, L(4, 0.35)], [T`= 4 + 3h`, L(4, 0.62)]]} />
      <Eq x={1130} y={435} start={L(5, 0.3)} tex={T`5h = 4`} />
      <Eq x={1130} y={525} start={L(5, 0.7)} tex={T`h = ${fr(4, 5)}`} />
      <EqSplit x={1130} y={670} size={48} parts={[[T`t = \dfrac34 \times \dfrac45`, L(6, 0.15)], [T`= \dfrac{12}{20}`, L(6, 0.45)], [T`= \dfrac35`, L(6, 0.72)]]} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 2);
  const nx0 = 1170;
  const nx1 = 1750;
  const mid = (nx0 + nx1) / 2;
  const ny = 540;
  const f = useCurrentFrame();
  const reveal = L(2, 0.82);
  return (
    <>
      <Tags h={V} t={V} />
      <Box x={300} y={455} label="start" col={C.primary} start={L(0, 0.2)} size={46} />
      <Box x={800} y={270} label="1 heads" col={GOLD} start={L(0, 0.55)} tags={[[fr(4, 5), L(0, 0.55)]]} tagPos="top" />
      <Box x={800} y={640} label="1 tails" col={PUR} start={L(0, 0.55)} tags={[[fr(3, 5), L(0, 0.55)]]} tagPos="bottom" />
      <ArrowDraw a={ARROWS[0]} start={L(1, 0.2)} d="M 424 425 L 672 295" k="H" lab={[500, 290]} />
      <ArrowDraw a={ARROWS[0]} start={L(1, 0.4)} d="M 424 485 L 672 615" k="T" lab={[500, 630]} />
      <Label x={1460} y={210} start={L(1, 0.65)} end={L(2, 0)} size={52} color={C.ink} w={700}>average of <i>h</i> and <i>t</i></Label>
      <Win from={L(2, 0)}>
        <div style={{ position: 'absolute', left: nx0, top: ny - 4, width: nx1 - nx0, height: 8, borderRadius: 4, background: '#b9c0d3', transform: 'scaleX(1)', transformOrigin: '0 50%', opacity: ease(f, L(2, 0.03), 10) }} />
        {[nx0, nx1].map((x) => <div key={x} style={{ position: 'absolute', left: x - 4, top: ny - 28, width: 8, height: 56, borderRadius: 4, background: C.ink }} />)}
        <Label x={nx0} y={ny + 40} start={L(2, 0.1)} size={50}><Tex tex={T`${fr(3, 5)} = ${fr(6, 10)}`} size={50} /></Label>
        <Label x={nx1} y={ny + 40} start={L(2, 0.2)} size={50}><Tex tex={T`${fr(4, 5)} = ${fr(8, 10)}`} size={50} /></Label>
        <div style={{ position: 'absolute', left: mid - 5, top: ny - 22, width: 10, height: 44, borderRadius: 5, background: GREY, opacity: ease(f, L(2, 0.35), 8) }} />
        <Label x={mid} y={ny - 180} start={L(2, 0.35)} end={reveal} size={110} weight={900} color={GREY}>?</Label>
        <Label x={mid} y={ny - 300} start={reveal} size={100} weight={900} color={OK}><Tex tex={fr(7, 10)} size={100} color={OK} /></Label>
      </Win>
      <Answer x={mid} y={730} value="C" start={end} chime={CHIME} />
      <Confetti x={mid} y={730} start={end} seed={7} />
    </>
  );
};

// eight cards (Solution 2)
const CARD_X = [290, 737, 1183, 1630];
const CARD_Y = [270, 570];
const CARDS = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT'];
const Ring: React.FC<{ x: number; y: number; w: number; h: number; col: string; start: number }> = ({ x, y, w, h, col, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${col}`, borderRadius: 26, opacity: ease(f, start, 8) }} />;
};
const Cards: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const slide = 1 - ease(f, L(5, 0.15), 20);
  return (
    <>
      <Coin x={850} y={70} k="H" r={40} start={L(0, 0.12)} />
      <Label x={910} y={34} start={L(0, 0.12)} center={false} size={46} weight={800} color={GOLD_D}>we're here</Label>
      <Win from={0} to={L(1, 0.2)}>
        {[0, 1, 2].map((i) => <Coin key={i} x={865 + i * 95} y={300} k="H" r={40} start={INF} slot />)}
      </Win>
      <EqSplit x={960} y={730} center end={L(2, 0.0)} parts={[[T`2 \times 2 \times 2 = 8`, L(1, 0.2)]]} />
      {CARDS.map((s, n) => {
        const cx = CARD_X[n % 4];
        const cy = CARD_Y[Math.floor(n / 4)];
        const win = n < 4;
        const first = s.indexOf('H');
        const lose = s === 'TTT';
        const st = L(1, 0.25 + n * 0.06);
        const cf = ease(f, st, 10);
        const label = win ? ['WIN', L(2, 0.78), GOLD_D] : lose ? ['LOSE', L(4, 0.6), PUR_D] : f >= L(4, 0.1) ? ['do-over', L(4, 0.1), '#64748b'] : ['back to 1 heads', L(3, 0.8), RED];
        return (
          <div key={n} style={{ opacity: cf, transform: `translateY(${(1 - cf) * -30}px)` }}>
            <Panel x={cx - 206} y={cy - 135} w={412} h={270} start={-1} color={win && f >= L(2, 0.78) ? GOLD : lose && f >= L(4, 0.6) ? PUR : f >= L(4, 0.1) && !lose && !win ? GREY : '#cfd4e2'} />
            <Coin x={cx - 148} y={cy - 35} k="H" r={32} />
            <div style={{ position: 'absolute', left: cx - 100, top: cy - 80, width: 4, height: 90, borderRadius: 2, background: '#b9c0d3' }} />
            {n === 0 && <Label x={cx - 148} y={cy - 128} start={-1} size={34} color={C.muted}>have</Label>}
            {n === 0 && <Label x={cx + 48} y={cy - 128} start={-1} size={34} color={C.muted}>next 3 flips</Label>}
            {win && <Ring x={cx - 190} y={cy - 35 - 46} w={196} h={92} col={GOLD} start={L(2, 0.5)} />}
            {!win && !lose && <Ring x={cx - 40 + first * 88 - 46} y={cy - 35 - 46} w={92} h={92} col={RED} start={L(3, 0.35)} />}
            {s.split('').map((ch, j) => {
              const afterStop = win ? j >= 1 : first >= 0 && !lose && j > first;
              const dimAt = afterStop ? (win ? L(2, 0.8) : L(3, 0.6)) : INF;
              return <Coin key={j} x={cx - 40 + j * 88} y={cy - 35} k={ch as K} r={40} dimAt={dimAt} />;
            })}
            <Label x={cx} y={cy + 52} start={label[1] as number} size={42} weight={900} color={label[2] as string}>{label[0] as string}</Label>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 76 - slide * 1420, top: CARD_Y[1] - 135, width: 1322, height: 270, borderRadius: 30, background: '#e8ebf3', border: `6px solid ${GREY}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: '#64748b', boxSizing: 'border-box', opacity: slide >= 1 ? 0 : 1 }}>
        <span style={{ opacity: ease(f, L(5, 0.35), 8) }}>do-overs: covered</span>
      </div>
      <Label x={960} y={730} start={L(5, 0.6)} end={L(6, 0)} size={60} weight={900}>4 wins, 1 loss</Label>
      <EqSplit x={960} y={725} center parts={[[T`\dfrac{4}{4 + 1}`, L(6, 0.35)], [T`= \dfrac45`, L(6, 0.6)]]} />
    </>
  );
};

const MiniCards: React.FC<{ x: number; y: number; items: [string, K[]][]; start: number; sw?: number }> = ({ x, y, items, start, sw = 280 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map(([name, ks], i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * (sw + 30) - sw / 2, top: y - 90, width: sw, height: 180, boxSizing: 'border-box', background: '#fff', border: '5px solid #cfd4e2', borderRadius: 24, opacity: ease(f, start + i * 6, 10) }}>
          {ks.map((k, j) => <div key={j} style={{ position: 'absolute', left: sw / 2 - ks.length * 45 + j * 90 + 5, top: 22 }}><CoinI k={k} r={40} /></div>)}
          <div style={{ position: 'absolute', bottom: 8, width: '100%', textAlign: 'center', fontSize: 40, fontWeight: 900, color: '#64748b' }}>{name}</div>
        </div>
      ))}
    </>
  );
};

const Start2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sq = (i: number) => 960 + (i % 5) * 150;
  const fates = (n: number) => (n === 4 ? 'l' : 'w'); // top row: 4 of 5 win
  const bottom = (n: number) => (n >= 3 ? 'l' : 'w'); // bottom row: 3 of 5 win
  const pulse = 1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(4, 0.45)) / 24)));
  return (
    <>
      <Win from={0} to={L(3, 0) + 6}>
        <Coin x={250} y={420} k="T" r={65} start={L(0, 0.05)} />
        <Label x={250} y={510} start={L(0, 0.05)} size={44} color={PUR_D}>first flip</Label>
        <MiniCards x={560} y={420} start={L(0, 0.25)} items={[['HH', ['H', 'H']], ['HT', ['H', 'T']], ['TH', ['T', 'H']], ['TT', ['T', 'T']]]} />
        <Win from={L(0, 0.0)} to={INF}>
          <Label x={1450} y={525} start={L(0, 0.62)} size={44} color={PUR_D}>TTT: lose</Label>
          <Label x={1620} y={528} start={L(0, 0.78)} size={60} weight={900}><Tex tex={fr(1, 4)} size={52} /></Label>
        </Win>
        <Win from={L(1, 0.2)} to={INF}>
          {[[515, 392], [825, 392], [1225, 392]].map(([x, y], i) => <div key={i} style={{ position: 'absolute', left: x - 52, top: y - 52, width: 104, height: 104, borderRadius: '50%', border: `6px solid ${RED}`, boxSizing: 'border-box' }} />)}
          <Label x={700} y={580} start={L(1, 0.55)} size={60} weight={900}><Tex tex={fr(3, 4)} size={64} /></Label>
        </Win>
                <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L(1, 0.5), 10) }} width={1920} height={1080}>
          {[[560, 900], [870, 960], [1180, 1020]].map(([x, tx], i) => <path key={i} d={`M ${x} 520 L ${tx} 580`} stroke={GOLD} strokeWidth={7} strokeLinecap="round" fill="none" />)}
        </svg>
        <Box x={960} y={650} label="1 heads" col={GOLD} start={L(1, 0.6)} lit={[[L(1, 0.6), INF]]} tags={[[fr(4, 5), L(2, 0.4)]]} tagPos="bottom" />
        <EqSplit x={1200} y={660} size={56} parts={[[T`${fr(3, 4)} \times ${fr(4, 5)}`, L(2, 0.1)], [T`= ${fr(3, 5)}`, L(2, 0.82)]]} />
      </Win>
      <Win from={L(3, 0) - 2}>
        <Label x={690} y={330} start={L(3, 0.1)} center={false} size={44} color={GOLD_D}>first flip H</Label>
        <Label x={690} y={550} start={L(4, 0.05)} center={false} size={44} color={PUR_D}>first flip T</Label>
        {Array.from({ length: 5 }, (_, i) => {
          const win = fates(i) === 'w';
          const at_ = L(3, 0.3 + i * 0.12);
          return (
            <div key={i}>
              <GameSq x={sq(i)} y={300} start={L(3, 0.05 + i * 0.03)} k="H" fate={win ? 'w' : 'l'} fateAt={at_} pulse={win ? pulse : 1} pulseAt={L(4, 0.45)} />
            </div>
          );
        })}
        {Array.from({ length: 5 }, (_, i) => {
          const win = bottom(i) === 'w';
          return <GameSq key={i} x={sq(i)} y={520} start={L(4, 0.05 + i * 0.03)} k="T" fate={win ? 'w' : 'l'} fateAt={L(4, 0.15 + i * 0.1)} pulse={win ? pulse : 1} pulseAt={L(4, 0.45)} />;
        })}
        <EqSplit x={1260} y={715} center parts={[[T`4 + 3 = 7`, L(4, 0.5)]]} size={60} />
        <Label x={400} y={200} start={L(4, 0.78)} size={120} weight={900} color={OK}><Tex tex={fr(7, 10)} size={130} color={OK} /></Label>
        <Chip x={400} y={565} start={L(4, 0.6)} color={PUR} soft size={44}>on average</Chip>
      </Win>
      <Chime start={lineEnd(scene, 4)} />
      <Win from={L(5, 0)}>
        <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
        <MiniGrid x={620} y={330} start={L(5, 0.35)} />
        <Label x={620} y={480} start={L(5, 0.35)} size={56} weight={900}>cards</Label>
        <Label x={620} y={550} start={L(5, 0.35)} size={44} color={C.muted}>do-overs, one spot</Label>
        <Label x={1300} y={300} start={L(5, 0.65)} size={44}><Tex tex={T`h = \dfrac12 + \dfrac12 t`} size={52} /></Label>
        <Label x={1300} y={480} start={L(5, 0.65)} size={56} weight={900}>equations</Label>
        <Label x={1300} y={550} start={L(5, 0.65)} size={44} color={C.muted}>do-overs, different spots</Label>
      </Win>
    </>
  );
};
const MiniGrid: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 80, width: 300, display: 'flex', flexWrap: 'wrap', gap: 14, opacity: ease(f, start, 10) }}>
      {Array.from({ length: 8 }, (_, i) => <div key={i} style={{ width: 62, height: 70, borderRadius: 12, background: '#fff', border: `4px solid ${i < 4 ? GOLD : i === 7 ? PUR : GREY}` }} />)}
    </div>
  );
};
const GameSq: React.FC<{ x: number; y: number; start: number; k: K; fate: 'w' | 'l'; fateAt: number; pulse: number; pulseAt: number }> = ({ x, y, start, k, fate, fateAt, pulse }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const done = f >= fateAt;
  const col = done ? (fate === 'w' ? GOLD : PUR) : KC[k].bd;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 130, height: 130, boxSizing: 'border-box', borderRadius: 24, background: done ? (fate === 'w' ? '#fff4d6' : '#ece8ff') : '#fff', border: `6px solid ${col}`, opacity: ease(f, start, 8), transform: `scale(${done && fate === 'w' ? pulse : 1})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {done ? (
        <svg width={96} height={78} viewBox="0 0 300 240">{fate === 'w' ? <PancakeG /> : <BowlG />}</svg>
      ) : (
        <CoinI k={k} r={36} />
      )}
    </div>
  );
};

// ---------- traps ----------
const TrapMap: React.FC<{ start: number; litStart?: [number, number][]; litHeads?: [number, number][]; litTails?: [number, number][]; pins: Partial<Record<'s' | 'h' | 't', [string, number][]>> }> = ({ start, litStart, litHeads, litTails, pins }) => (
  <Win from={start}>
    <Box x={260} y={190} label="start" col={C.primary} lit={litStart} tags={pins.s} w={240} h={100} size={44} />
    <Box x={260} y={450} label="1 heads" col={GOLD} lit={litHeads} tags={pins.h} w={240} h={100} size={44} />
    <Box x={260} y={640} label="1 tails" col={PUR} lit={litTails} tags={pins.t} tagPos="bottom" w={240} h={100} size={44} />
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 640;
  return (
    <>
      <TrapMap start={0} litStart={[[L(0, 0.3), L(2, 0)]]} litTails={[[L(4, 0.2), L(5, 0)]]}
        pins={{ h: [[fr(4, 5), L(0, 0.15)], ['', L(1, 0)]], t: [[fr(3, 5), L(1, 0.15)], ['', L(2, 0)], [fr(3, 4), L(4, 0.55)]] }} />
      {/* E */}
      <Panel x={X} y={130} w={1220} h={660} start={0} end={L(1, 0)} />
      <Chip x={X + 70} y={160} start={L(0, 0.05)} end={L(1, 0)} color={RED} center={false} size={56}>E</Chip>
      <Label x={X + 170} y={166} start={L(0, 0.15)} end={L(1, 0)} center={false} size={60}><Tex tex={fr(4, 5)} size={84} /></Label>
      <Label x={X + 70} y={420} start={L(0, 0.6)} end={L(1, 0)} center={false} size={56} color={RED}>first flip could be</Label>
      <Coin x={X + 720} y={448} k="T" r={50} start={L(0, 0.7)} end={L(1, 0)} />
      {/* A */}
      <Panel x={X} y={130} w={1220} h={660} start={L(1, 0)} end={L(2, 0)} />
      <Chip x={X + 70} y={160} start={L(1, 0.05)} end={L(2, 0)} color={RED} center={false} size={56}>A</Chip>
      <Label x={X + 170} y={166} start={L(1, 0.15)} end={L(2, 0)} center={false} size={60}><Tex tex={fr(3, 5)} size={84} /></Label>
      <Label x={X + 70} y={420} start={L(1, 0.6)} end={L(2, 0)} center={false} size={56} color={RED}>first flip could be</Label>
      <Coin x={X + 720} y={448} k="H" r={50} start={L(1, 0.7)} end={L(2, 0)} />
      {/* B (+ the first-T circles) */}
      <Panel x={X} y={130} w={1220} h={660} start={L(2, 0)} end={L(4, 0)} />
      <Chip x={X + 70} y={150} start={L(2, 0.03)} end={L(4, 0)} color={RED} center={false} size={56}>B</Chip>
      <EqSplit x={X + 210} y={160} end={L(4, 0)} size={50} parts={[[T`\text{HH: } \dfrac14`, L(2, 0.5)], [T`\qquad \text{TTT: } \dfrac18`, L(2, 0.75)]]} />
      <EqSplit x={X + 210} y={310} end={L(4, 0)} size={48} parts={[[T`\dfrac14 : \dfrac18 = 2 : 1`, L(2, 0.8)], [T`\to \dfrac23`, L(2, 0.87)], ['?', L(2, 0.92)]]} />
      <Strike x={X + 200} y={382} w={500} start={L(3, 0.75)} />
      {([['H', 0], ['T', 1], ['T', 2]] as [K, number][]).map(([k, i]) => (
        <Coin key={i} x={X + 330 + i * 130} y={610} k={k} r={50} start={L(3, 0.1 + i * 0.12)} end={L(4, 0)} ring={i === 1 ? GOLD : undefined} ringAt={L(3, 0.4)} ring2={i === 1 ? PUR : undefined} ring2At={L(3, 0.55)} />
      ))}
      <Label x={X + 460} y={470} start={L(3, 0.4)} end={L(4, 0)} size={44} color={GOLD_D}>ends the H streak</Label>
      <Label x={X + 460} y={695} start={L(3, 0.55)} end={L(4, 0)} size={44} color={PUR_D}>starts a T streak</Label>
      {/* D */}
      <Panel x={X} y={130} w={1220} h={660} start={L(4, 0)} />
      <Chip x={X + 70} y={160} start={L(4, 0.03)} color={RED} center={false} size={56}>D</Chip>
      <Coin x={X + 320} y={205} k="T" r={50} start={L(4, 0.15)} />
      <EqSplit x={X + 70} y={270} size={56} parts={[[T`1 - \dfrac12 \times \dfrac12 = \dfrac34`, L(4, 0.35)]]} />
      <Label x={X + 70} y={420} start={L(4, 0.7)} center={false} size={50} color={RED}>a heads comes in time</Label>
      <Coin x={X + 330} y={600} k="T" r={50} start={L(5, 0.15)} />
      <Coin x={X + 460} y={600} k="H" r={50} start={L(5, 0.3)} />
      <Win from={L(5, 0.45)}>
        <Coin x={X + 590} y={600} k="H" r={50} slot start={INF} />
      </Win>
      <Label x={X + 460} y={680} start={L(5, 0.55)} size={46} color={RED}>1 heads, not HH yet</Label>
    </>
  );
};

const VariantCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => (
  <QBox x={x} y={y} w={w} sz={sz}>
    A fair coin is flipped until either two heads in a row or <b style={{ color: PUR_D }}>FOUR</b> tails in a row appear. What is the probability that two heads in a row come first?
  </QBox>
);
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VariantCard x={190} y={130} w={1540} sz={54} />
      <Targets y={640} hAt={L(0, 0.55)} tAt={L(0, 0.8)} nT={4} lx={520} rx={1010} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard x={100} y={110} w={1180} sz={48} />
    <Box x={400} y={640} label="1 heads" col={GOLD} lit={[[0, INF]]} />
    <Label x={400} y={490} start={0} size={44} color={C.muted}>hint: start here</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VA_ROWS = ['HHHH', 'HHHT', 'HHTH', 'HHTT', 'HTHH', 'HTHT', 'HTTH', 'HTTT', 'THHH', 'THHT', 'THTH', 'THTT', 'TTHH', 'TTHT', 'TTTH', 'TTTT'];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const slide = 1 - ease(f, L(2, 0.1), 20);
  const end = lineEnd(scene, 4);
  const mid = 960;
  const ny = 440;
  return (
    <>
      <Win from={0} to={L(3, 0)}>
        <Coin x={760} y={64} k="H" r={36} start={L(0, 0.05)} />
        <Label x={820} y={30} start={L(0, 0.05)} center={false} size={44} color={GOLD_D}>we're here</Label>
        {VA_ROWS.map((s, n) => {
          const cx = 130 + (n % 8) * 237;
          const cy = n < 8 ? 250 : 450;
          const win = n < 8;
          const lose = n === 15;
          const st = L(0, 0.3 + n * 0.035);
          const o = ease(f, st, 8);
          const col = f >= L(1, 0.2) ? (win ? GOLD : lose ? PUR : GREY) : '#cfd4e2';
          return (
            <div key={n} style={{ position: 'absolute', left: cx - 108, top: cy - 85, width: 216, height: 170, boxSizing: 'border-box', background: '#fff', border: `6px solid ${col}`, borderRadius: 22, opacity: o * (f >= L(1, 0.5) && !win && !lose ? 0.6 : 1), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, fontSize: 40, fontWeight: 900 }}>
              {s.split('').map((c, j) => <span key={j} style={{ color: c === 'H' ? GOLD_D : PUR_D, opacity: win && j >= 1 && f >= L(1, 0.2) ? 0.4 : 1 }}>{c}</span>)}
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 20 - slide * 1900, top: 450 - 85 - 8, width: 1655, height: 186, borderRadius: 26, background: '#e8ebf3', border: `6px solid ${GREY}`, boxSizing: 'border-box', opacity: slide >= 1 ? 0 : 1 }} />
        <Label x={480} y={600} start={L(1, 0.2)} size={52} weight={900} color={GOLD_D}>win 8</Label>
        <Label x={1000} y={600} start={L(1, 0.5)} end={L(2, 0.3)} size={52} weight={900} color="#64748b">do-over 7</Label>
        <Label x={1730} y={600} start={L(1, 0.35)} size={52} weight={900} color={PUR_D}>lose 1</Label>
        <EqSplit x={960} y={680} center parts={[[T`2 \times 2 \times 2 \times 2 = 16`, L(0, 0.55)]]} end={L(1, 0.8)} />
        <EqSplit x={960} y={680} center parts={[[T`\dfrac{8}{8 + 1} = \dfrac89`, L(2, 0.6)]]} />
      </Win>
      <Win from={L(3, 0) - 2} to={L(4, 0)}>
        <Coin x={300} y={200} k="T" r={50} start={L(3, 0.05)} />
        <EqSplit x={420} y={160} size={56} parts={[[T`1 - \dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac78`, L(3, 0.45)]]} />
        <EqSplit x={420} y={340} size={60} parts={[[T`\dfrac78 \times \dfrac89`, L(3, 0.62)], [T`= \dfrac79`, L(3, 0.88)]]} />
        <Box x={300} y={600} label="1 heads" col={GOLD} tags={[[fr(8, 9), V]]} tagPos="bottom" />
      </Win>
      <Win from={L(4, 0)}>
        <div style={{ position: 'absolute', left: 360, top: ny - 4, width: 1200, height: 8, borderRadius: 4, background: '#b9c0d3', opacity: ease(f, L(4, 0.05), 10) }} />
        {[360, 1560].map((x) => <div key={x} style={{ position: 'absolute', left: x - 4, top: ny - 28, width: 8, height: 56, borderRadius: 4, background: C.ink }} />)}
        <Label x={360} y={ny + 40} start={L(4, 0.1)} size={50}><Tex tex={T`${fr(7, 9)} = ${fr(14, 18)}`} size={50} /></Label>
        <Label x={1560} y={ny + 40} start={L(4, 0.2)} size={50}><Tex tex={T`${fr(8, 9)} = ${fr(16, 18)}`} size={50} /></Label>
        <div style={{ position: 'absolute', left: mid - 5, top: ny - 22, width: 10, height: 44, borderRadius: 5, background: GREY, opacity: ease(f, L(4, 0.35), 8) }} />
        <Label x={mid} y={ny - 170} start={L(4, 0.35)} end={L(4, 0.8)} size={110} weight={900} color={GREY}>?</Label>
        <Label x={mid} y={ny - 270} start={L(4, 0.8)} size={90} weight={900} color={OK}><Tex tex={T`${fr(15, 18)} = ${fr(5, 6)}`} size={90} color={OK} /></Label>
        <Check start={L(4, 0.88)} />
      </Win>
      <Chime start={end} />
      <Confetti x={mid} y={640} start={end} seed={11} />
    </>
  );
};
const Check: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: 960 - 80, top: 600, transform: `scale(${p})`, transformOrigin: '50% 50%' }} width={160} height={160} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(2, 0) + 8}>
        <Win from={0} to={L(0, 0.55)}>
          <Tree lv={[L(0, 0.0), L(0, 0.15), L(0, 0.3)]} stopAt={L(0, 0.35)} />
        </Win>
        <Win from={L(0, 0.55)}>
          <SpotMap />
          <Tags h={V} t={V} />
        </Win>
      </Win>
      <Label x={1130} y={250} start={L(1, 0.15)} end={L(2, 0) + 8} center={false} size={56} weight={900}><i>spot</i> = average of</Label>
      <Label x={1130} y={325} start={L(1, 0.3)} end={L(2, 0) + 8} center={false} size={56} weight={900}>the next two spots</Label>
      <Chip x={1130} y={430} start={L(1, 0.55)} end={L(2, 0) + 8} center={false} color={PUR} soft size={52}>fair coin</Chip>
      <Win from={L(2, 0) - 4} to={L(3, 0.1)}>
        <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
        <Pair labels={V} tagL="7 out of 10" tagLAt={L(2, 0.5)} />
      </Win>
      <SignOff start={L(3, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-spots': Spots,
  'sol1-tails': Tails,
  'sol1-heads': Heads,
  'sol1-answer': Answer1,
  'sol2-cards': Cards,
  'sol2-start': Start2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a pancake stack over H H, a bowl over T T T, same size. No fractions, no map, no hint who leads.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Pancakes', 'or', <span key="o" style={{ color: RED }}>Oatmeal?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.82)', transformOrigin: '150px 240px' }}><Pancakes x={150} y={240} /></div>
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.82)', transformOrigin: '510px 240px' }}><Bowl x={510} y={240} /></div>
      {[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: 65 + i * 90, top: 420 }}><CoinI k="H" r={40} /></div>)}
      {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 380 + i * 90, top: 420 }}><CoinI k="T" r={40} /></div>)}
      <div style={{ position: 'absolute', left: 330 - 26, top: 190, fontSize: 64, fontWeight: 900, color: C.muted }}>or</div>
    </div>
  </ThumbFrame>
);

export type { Scene };

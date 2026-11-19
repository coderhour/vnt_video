import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-18-cupcake-price';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // earns each (profit on one)
const PU = C.violet; // number sold
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const MUT = C.muted;
const AMB = C.amber;
const BLUE = C.blue;
const T = String.raw;

const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
const pulse = (f: number, t: number) => 1 + 0.2 * Math.max(0, 1 - Math.abs(f - t - 8) / 10);
/** fraction of the way through line i where `w` starts (by character position). */
const wp = (s: Scene, i: number, w: string, off = 0) => {
  const t = s.lines[i].text;
  return Math.min(0.97, Math.max(0, t.indexOf(w)) / Math.max(1, t.length) + off);
};

// ---------- html pieces ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: vis(f, start, end), ...style }}>
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = PU, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 48, color = INK, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: 800, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>;
};
const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 60, color = INK, box }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 20, padding: '2px 22px', background: C.card } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Up / down arrow icon. */
const Arrow: React.FC<{ x: number; y: number; up?: boolean; size?: number; color: string; start: number; end?: number }> = ({ x, y, up = true, size = 50, color, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      <path d={up ? 'M20 35 V8 M7 21 L20 8 L33 21' : 'M20 5 V32 M7 19 L20 32 L33 19'} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Coin: React.FC<{ x: number; y: number; size?: number; label: string; start: number; end?: number; dashed?: boolean; color?: string }> = ({ x, y, size = 90, label, start, end, dashed, color = '#b9c0cf' }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: dashed ? 'transparent' : `radial-gradient(circle at 35% 30%, #fff, ${color})`, border: `${dashed ? 5 : 6}px ${dashed ? 'dashed' : 'solid'} ${dashed ? G : '#8f98ab'}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.4, fontWeight: 900, color: dashed ? G : '#4b5365', opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      {label}
    </div>
  );
};

/** Cupcake icon (svg group, centred on x, y). */
const Cup: React.FC<{ x: number; y: number; s: number; o?: number; cross?: boolean; frost?: string }> = ({ x, y, s, o = 1, cross, frost = '#ff9fb5' }) =>
  o <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s / 100})`} opacity={o}>
      <path d="M-34 0 L34 0 L26 46 L-26 46 Z" fill="#e8b27a" stroke="#c98d4f" strokeWidth={4} strokeLinejoin="round" />
      <path d="M-14 4 L-10 44 M0 4 V44 M14 4 L10 44" stroke="#c98d4f" strokeWidth={3} />
      <path d="M-42 2 C-48 -22 -26 -30 -18 -34 C-16 -54 16 -54 18 -34 C26 -30 48 -22 42 2 Z" fill={frost} stroke="#e57a98" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={0} cy={-58} r={10} fill={RED} />
      {cross && <path d="M-40 -50 L40 40 M40 -50 L-40 40" stroke={RED} strokeWidth={10} strokeLinecap="round" />}
    </g>
  );

/** Answer badge with optional chime (place after Confetti). */
const Badge: React.FC<{ x: number; y: number; w?: number; text: React.ReactNode; start: number; chime?: boolean }> = ({ x, y, w = 420, text, start, chime = true }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      {chime && (
        <Sequence from={start} durationInFrames={60} layout="none">
          <Audio src={CHIME} volume={0.3} />
        </Sequence>
      )}
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - w / 2, top: y - 90, width: w, height: 180, borderRadius: 90, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, fontSize: 96, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {text}
        </div>
      )}
    </>
  );
};

// ---------- the price table ----------
type Col = 'raise' | 'price' | 'earns' | 'sold' | 'profit';
const CX: Record<Col, [number, number]> = { raise: [40, 110], price: [150, 250], earns: [400, 300], sold: [700, 190], profit: [890, 230] };
const HEAD: Record<Col, [string, string]> = { raise: ['raises', MUT], price: ['price', MUT], earns: ['earns each', G], sold: ['sold', PU], profit: ['profit', INK] };
const PROFITS = [75, 84, 91, 96, 99, 100, 99];
const rv = (k: number): Record<Col, string> => ({ raise: String(k), price: `$${(2 + 0.25 * k).toFixed(2)}`, earns: `$${(1.25 + 0.25 * k).toFixed(2)}`, sold: String(60 - 4 * k), profit: `$${PROFITS[k]}` });
const ROW_Y = (k: number) => 236 + k * 84;
type CellFx = { o?: number; color?: string; node?: React.ReactNode; bg?: string };
const PriceTable: React.FC<{
  rows: number;
  t?: (k: number, c: Col) => number;
  headStart?: number;
  rowO?: (k: number) => number;
  cell?: (k: number, c: Col) => CellFx | undefined;
  ring?: (k: number) => { color: string; o: number } | undefined;
  extra?: (k: number) => React.ReactNode;
}> = ({ rows, t = () => -999, headStart = -999, rowO = () => 1, cell = () => undefined, ring = () => undefined, extra }) => {
  const f = useCurrentFrame();
  const cols = Object.keys(CX) as Col[];
  return (
    <>
      <div style={{ opacity: vis(f, headStart) }}>
        {cols.map((c) => (
          <div key={c} style={{ position: 'absolute', left: CX[c][0], top: 160, width: CX[c][1], textAlign: 'center', fontSize: 38, fontWeight: 800, color: HEAD[c][1] }}>{HEAD[c][0]}</div>
        ))}
        <div style={{ position: 'absolute', left: 685, top: 160, width: 30, textAlign: 'center', fontSize: 38, fontWeight: 800, color: MUT }}>×</div>
        <div style={{ position: 'absolute', left: 875, top: 160, width: 30, textAlign: 'center', fontSize: 38, fontWeight: 800, color: MUT }}>=</div>
      </div>
      {range(rows).map((k) => {
        const ro = rowO(k);
        const first = Math.min(...cols.map((c) => t(k, c)));
        const rg = ring(k);
        return (
          <div key={k} style={{ opacity: ro }}>
            <div style={{ position: 'absolute', left: 30, top: ROW_Y(k) - 4, width: 1100, height: 76, borderRadius: 20, background: C.card, boxShadow: '0 3px 12px rgba(30,40,80,0.06)', opacity: vis(f, first), border: rg ? `6px solid ${rg.color}` : '6px solid transparent', boxSizing: 'border-box' }} />
            {cols.map((c) => {
              const fx = cell(k, c) ?? {};
              const o = vis(f, t(k, c)) * (fx.o ?? 1);
              const base = { raise: { size: 44, color: MUT, weight: 800 }, price: { size: 42, color: MUT, weight: 700 }, earns: { size: 50, color: G, weight: 800 }, sold: { size: 50, color: PU, weight: 800 }, profit: { size: 50, color: INK, weight: 900 } }[c];
              return (
                <div key={c} style={{ position: 'absolute', left: CX[c][0], top: ROW_Y(k), width: CX[c][1], height: 68, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: base.size, fontWeight: base.weight, color: fx.color ?? base.color, opacity: o, transform: `translateY(${(1 - Math.min(1, vis(f, t(k, c)))) * 12}px)`, whiteSpace: 'nowrap', background: fx.bg, borderRadius: 14 }}>
                  {fx.node ?? rv(k)[c]}
                </div>
              );
            })}
            {extra?.(k)}
          </div>
        );
      })}
    </>
  );
};

const smallChip = (color: string, text: string): React.ReactNode => (
  <span style={{ position: 'absolute', right: -52, top: -30, background: color, color: '#fff', borderRadius: 999, padding: '0 14px', fontSize: 32, fontWeight: 800 }}>{text}</span>
);

// ---------- question card (question / try1) ----------
const QCard: React.FC<{ scene: Scene; x: number; y: number; w: number; size: number; marks?: boolean }> = ({ scene, x, y, w, size, marks = true }) => {
  const M = (i: number, word: string, text: string, off = 0) => (marks ? <Mark on={at(scene, i, wp(scene, i, word, off))}>{text}</Mark> : <>{text}</>);
  return (
    <Card x={x} y={y} w={w} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.32, padding: '16px 30px 22px' }}>
      <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 32, fontWeight: 800, marginBottom: 8 }}>AMC 8-style</div>
      <div>
        A club sells cupcakes. At {M(0, 'two dollars', '$2 each')}, it {M(0, 'it sells sixty', 'sells 60', 0.1)}. For every {M(1, 'twenty-five', '25 cents')} it raises the price, it {M(1, 'four fewer', 'sells 4 fewer')}. Each cupcake costs {M(2, 'seventy-five', '75 cents')} to make, and the club makes {M(2, 'only the ones', 'only the cupcakes it sells')}. What is the {M(3, 'greatest', 'greatest profit')} the club can make, in dollars?
      </div>
    </Card>
  );
};
const CH = ['75', '90', '96', '99', '100'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start: number; pulseAt?: (i: number) => number }> = ({ x, y, size, start, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const s = pulseAt ? pulse(f, pulseAt(i)) : 1;
        const fu = fadeUp(f, start + i * 2, 10);
        return (
          <div key={i} style={{ ...fu, background: C.card, borderRadius: 18, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 12, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${fu.transform} scale(${s})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tUp = a(0, wp(scene, 0, 'Raise the price', 0.03)), tFew = a(0, wp(scene, 0, 'sell fewer')), tMore = a(0, wp(scene, 0, 'MORE'));
  const swap = ease(f, tUp + 6, 8);
  return (
    <Bg>
      <Stage>
        <Cup x={300} y={540} s={300} />
        {range(8).map((i) => (
          <Cup key={i} x={800 + i * 105} y={470} s={85} o={i < 5 ? ease(f, 0, 12) : 1 - 0.85 * ease(f, tFew + (i - 5) * 8, 10)} />
        ))}
        {range(8).map((i) => {
          const o = i < 2 ? 1 : ease(f, tMore + (i - 2) * 8, 8);
          return o > 0.01 ? <ellipse key={i} cx={1480} cy={780 - i * 24 - (1 - o) * 20} rx={95} ry={30} fill="#f7c948" stroke="#c9961a" strokeWidth={6} opacity={o} /> : null;
        })}
      </Stage>
      <div style={{ position: 'absolute', left: 470, top: 330, width: 230, height: 110, borderRadius: 24, background: C.card, border: `6px solid ${INK}`, boxShadow: '0 6px 20px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, transform: `scale(${1 + 0.12 * Math.max(0, 1 - Math.abs(f - tUp - 8) / 8)})` }}>
        <span style={{ position: 'absolute', opacity: 1 - swap }}>$2</span>
        <span style={{ position: 'absolute', opacity: swap }}>$2.25</span>
      </div>
      <Arrow x={720} y={355} size={64} color={OK} start={tUp} />
      <Tag x={740} y={150} start={tUp} color={G}>Price <span style={{ fontSize: 40 }}>▲</span></Tag>
      <Tag x={1070} y={150} start={tFew} color={PU}>Sold <span style={{ fontSize: 40 }}>▼</span></Tag>
      <Tag x={1400} y={150} start={tMore} color={AMB}>Profit <span style={{ fontSize: 40 }}>▲</span> ?</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <QCard scene={scene} x={60} y={150} w={1800} size={46} />
      <ChoiceRow x={60} y={560} size={58} start={0} pulseAt={(i) => a(4, wp(scene, 4, ['seventy-five', 'ninety,', 'ninety-six', 'ninety-nine', 'one hundred'][i]))} />
      <Tag x={60} y={705} start={a(0, 0.55)} color={BLUE}>$2 each, sells 60</Tag>
      <Tag x={500} y={705} start={a(1, 0.45)} color={G}>25¢ up, 4 fewer</Tag>
      <Tag x={950} y={705} start={a(2, 0.4)} color={AMB}>costs 75¢ each</Tag>
      <Tag x={1370} y={705} start={a(3, 0.3)} color={PU}>greatest profit?</Tag>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center', gap: 28, alignItems: 'center', fontSize: 74, fontWeight: 900, whiteSpace: 'nowrap', opacity: vis(f, a(0, 0.05), a(1, 0)), transform: `translateY(${(1 - ease(f, a(0, 0.05), 12)) * 20}px)` }}>
        <span>profit</span><span style={{ color: MUT }}>=</span><span style={{ color: BLUE }}>money in</span><span style={{ color: MUT }}>−</span><span style={{ color: RED }}>cost</span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center', gap: 24, alignItems: 'center', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', opacity: vis(f, a(1, 0.05)), transform: `translateY(${(1 - ease(f, a(1, 0.05), 12)) * 20}px)` }}>
        <span>profit</span><span style={{ color: MUT }}>=</span>
        <span style={{ color: G, border: `6px solid ${G}`, borderRadius: 20, padding: '4px 20px' }}>profit on one</span>
        <span style={{ color: MUT }}>×</span>
        <span style={{ color: PU, border: `6px solid ${PU}`, borderRadius: 20, padding: '4px 20px' }}>number sold</span>
      </div>
      <Tag x={560} y={520} start={a(1, 0.6)} color={OK} size={54}>make it as big as possible</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard scene={scene} x={60} y={150} w={1120} size={40} marks={false} />
    <ChoiceRow x={60} y={700} size={44} start={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- sol1 ----------
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tm = (k: number, c: Col): number => {
    if (k === 0) return { raise: a(0, 0.05), price: a(0, 0.3), earns: a(0, 0.5), sold: a(1, 0.4), profit: a(1, 0.65) }[c];
    return { raise: a(2, 0.05), price: a(2, 0.2), earns: a(2, 0.65), sold: a(3, 0.1), profit: a(3, 0.55) }[c];
  };
  return (
    <Bg>
      <PriceTable
        rows={2}
        headStart={a(0, 0.02)}
        t={tm}
        cell={(k, c) => {
          if (k === 0 && c === 'earns') return { node: <><span style={{ position: 'absolute', opacity: 1 - ease(f, a(1, 0.15), 8) }}>$2 − $0.75</span><span style={{ opacity: ease(f, a(1, 0.15), 8) }}>$1.25</span></> };
          if (k === 1 && c === 'price') return { node: <>$2.25{smallChip(G, '+25¢')}</> };
          if (k === 1 && c === 'sold') return { node: <>56{f >= a(3, 0.1) ? smallChip(PU, '−4') : null}</> };
          return undefined;
        }}
        extra={(k) => (k === 1 ? <Arrow x={1140} y={ROW_Y(1) + 4} size={60} color={OK} start={a(3, 0.62)} /> : null)}
      />
      <Tag x={1240} y={300} start={a(4, 0.1)} color={G} size={48}>earns +$0.25</Tag>
      <Tag x={1240} y={420} start={a(4, 0.45)} color={PU} size={48}>sold −4</Tag>
    </Bg>
  );
};

// ---------- sol1-table ----------
const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tm = (k: number, c: Col): number => {
    if (k <= 1) return -999;
    const j = k - 2;
    return { raise: a(j, 0.03), price: a(j, 0.08), earns: a(j, 0.3), sold: a(j, 0.52), profit: a(j, k === 5 ? 0.76 : 0.8) }[c];
  };
  const arrowSize = [0, 0, 46, 38, 30, 0, 46];
  return (
    <Bg>
      <PriceTable
        rows={7}
        t={tm}
        cell={(k, c) => {
          if (k === 5 && c === 'profit') return { color: OK };
          if (k === 6 && c === 'profit') return { color: RED };
          return undefined;
        }}
        ring={(k) => (k === 5 && f >= a(3, 0.76) ? { color: OK, o: 1 } : undefined)}
        extra={(k) => {
          if (k < 2 || k === 5) return k === 1 ? <Arrow x={1140} y={ROW_Y(1) + 4} size={60} color={OK} start={-999} /> : null;
          const j = k - 2;
          return <Arrow x={1140} y={ROW_Y(k) + 8} size={arrowSize[k]} up={k !== 6} color={k === 6 ? RED : OK} start={a(j, 0.82)} />;
        }}
      />
      <Tag x={1240} y={300} start={-999} color={G} size={48}>earns +$0.25</Tag>
      <Tag x={1240} y={420} start={-999} color={PU} size={48}>sold −4</Tag>
      <Sequence from={a(3, 0.9)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1560} y={640} start={a(5, 0.72)} seed={11} />
      <Badge x={1560} y={640} w={440} start={a(5, 0.72)} chime={false} text={<><span>E</span><span>100</span></>} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <TexAt x={60} y={150} tex={T`n = \text{number of raises}`} start={a(0, 0.12)} end={a(4, 0)} size={58} />
      <Coin x={900} y={140} label="25¢" start={a(0, 0.5)} end={a(4, 0)} />
      <TexAt x={60} y={290} tex={T`\$1.25 =`} start={a(1, 0.02)} end={a(4, 0)} size={60} />
      {range(5).map((i) => (
        <Coin key={i} x={310 + i * 98} y={288} size={84} label="25¢" start={a(1, 0.1 + i * 0.05)} end={a(4, 0)} />
      ))}
      <Coin x={310 + 5 * 98} y={288} size={84} label="+1" dashed start={a(1, 0.4)} end={a(4, 0)} />
      <TexAt x={1000} y={280} tex={T`\color{${G}}{5 + n}`} start={a(1, 0.72)} end={a(4, 0)} size={64} box={G} />
      <Txt x={1255} y={296} start={a(1, 0.78)} end={a(4, 0)} size={42} color={G} w={440}>quarters each</Txt>
      <TexAt x={60} y={450} tex={T`60 = 4 \times 15`} start={a(2, 0.05)} end={a(4, 0)} size={60} />
      <TexAt x={650} y={440} tex={T`\color{${PU}}{4 \times (15 - n)}`} start={a(2, 0.55)} end={a(4, 0)} size={64} box={PU} />
      <Txt x={1130} y={456} start={a(2, 0.62)} end={a(4, 0)} size={42} color={PU} w={300}>sold</Txt>
      <TexAt x={60} y={590} tex={T`\color{${G}}{(5+n)}\ \text{quarters} \times \color{${PU}}{4\,(15-n)}`} start={a(3, 0.12)} end={a(4, 0)} size={58} />
      <TexAt x={1060} y={590} tex={T`4\ \text{quarters} = \$1`} start={a(3, 0.45)} end={a(4, 0)} size={58} />
      <TexAt x={60} y={720} tex={T`\text{profit} = \color{${G}}{(5+n)}\color{${PU}}{(15-n)}\ \text{dollars}`} start={a(3, 0.75)} size={58} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center' }}>
        <TexAt x={330} y={0} tex={T`\color{${G}}{(5+n)} + \color{${PU}}{(15-n)} = 20`} start={a(4, 0.3)} size={96} />
      </div>
    </Bg>
  );
};

// ---------- sol2-square ----------
const CELL = 50;
const GX = 100, GY = 190;
const Sol2Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const mv = ease(f, a(0, 0.6), 36);
  const sx = 350 + (625 - 350) * mv, sy = 215 + (440 - 215) * mv;
  const dim = 1 - 0.6 * ease(f, a(2, 0.05), 12);
  const left = ease(f, a(1, 0.3), 10);
  return (
    <Bg>
      <Stage>
        <g opacity={dim}>
          {range(9).flatMap((r) => range(10).map((c) => <rect key={`${r}-${c}`} x={GX + c * CELL} y={GY + (r + 1) * CELL} width={CELL} height={CELL} fill={C.violetSoft} stroke={PU} strokeWidth={2.5} />))}
          <g transform={`translate(${sx} ${sy}) rotate(${90 * mv})`}>
            {range(10).map((c) => (
              <rect key={c} x={-250 + c * CELL} y={-25} width={CELL} height={CELL} fill={c === 0 && left > 0.01 ? `rgba(239,67,67,${0.15 + 0.3 * left})` : C.primarySoft} stroke={c === 0 && left > 0.01 ? RED : G} strokeWidth={c === 0 && left > 0.01 ? 5 : 2.5} />
            ))}
          </g>
        </g>
      </Stage>
      <TexAt x={150} y={715} tex={T`1 \times 10`} start={a(0, 0.5)} end={a(1, 0.2)} size={52} color={G} />
      <Txt x={680} y={200} start={a(1, 0.4)} end={a(2, 0)} size={44} color={RED} w={300}>left over</Txt>
      <TexAt x={1000} y={190} tex={T`10 \times 10 = 100`} start={a(0, 0.5)} end={a(4, 0)} size={72} />
      <TexAt x={1000} y={310} tex={T`9 \times 11 = 99`} start={a(1, 0.6)} end={a(4, 0)} size={72} />
      <TexAt x={1000} y={430} tex={T`8 \times 12 = 96`} start={a(2, 0.2)} end={a(4, 0)} size={72} />
      <Card x={970} y={175} w={780} start={a(2, 0.72)} end={a(4, 0)} color={OK} style={{ height: 120, padding: 0, background: 'transparent', boxShadow: 'none' }} />
      <Tag x={1580} y={190} start={a(2, 0.72)} end={a(4, 0)} color={OK}>wins</Tag>
      <TexAt x={960} y={580} tex={T`5 + n = 10 \;\Rightarrow\; n = 5`} start={a(3, 0.1)} end={a(4, 0)} size={60} />
      <TexAt x={960} y={690} tex={T`(5+5)(15-5) = 10 \times 10 = \$100`} start={a(3, 0.5)} end={a(4, 0)} size={48} color={OK} />
      <Card x={960} y={230} w={900} start={a(4, 0.1)} color={PU} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3 }}>
        <div style={{ color: PU, marginBottom: 8 }}>When to use it</div>
        One factor goes up, the other goes down, at the same speed.
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; letter: string; num: string; start: number; end: number; note: string; children?: React.ReactNode }> = ({ x, y, w, h, letter, num, start, end, note, children }) => (
  <Card x={x} y={y} w={w} start={start} end={end} color={RED} style={{ height: h }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ fontSize: 96, fontWeight: 900, color: RED }}>{num}</div>
      <div style={{ fontSize: 46, fontWeight: 800, color: INK }}>{note}</div>
    </div>
    {children}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const E = a(3, 0);
  const lit = (k: number) => (f < a(5, 0) ? (k === 3 || k === 4 ? 1 : 0.18) : k === 5 || k === 6 ? 1 : 0.18);
  const profitOn = ease(f, a(4, 0.62), 10);
  return (
    <Bg>
      <TrapCard x={60} y={170} w={880} h={150} letter="A" num="75" note="no raise" start={a(0, 0.05)} end={E} />
      <TrapCard x={980} y={170} w={880} h={340} letter="B" num="90" note="" start={a(1, 0.05)} end={E}>
        <div style={{ position: 'relative', marginTop: 4, whiteSpace: 'nowrap' }}>
          <div style={{ opacity: vis(f, a(1, 0.5)) }}>
            <Tex tex={T`\$1.50 \times 60 = \$90`} size={60} />
          </div>
          <div style={{ position: 'absolute', left: 0, top: 0, opacity: vis(f, a(1, 0.72)) }}>
            <Tex tex={T`\$1.50 \times \color{${RED}}{\cancel{60}} = \$90`} size={60} />
          </div>
        </div>
        <div style={{ fontSize: 44, fontWeight: 800, color: RED, opacity: vis(f, a(1, 0.72)), marginTop: 6 }}>sales drop!</div>
      </TrapCard>
      <TrapCard x={60} y={550} w={880} h={150} letter="C" num="96" note="" start={a(2, 0.02)} end={E} />
      <TrapCard x={980} y={550} w={880} h={150} letter="D" num="99" note="" start={a(2, 0.12)} end={E} />
      <Tag x={430} y={730} start={a(2, 0.45)} end={E} color={RED} size={48}>picked by money IN, not profit</Tag>
      <PriceTable
        rows={7}
        headStart={E}
        t={(k) => E + k * 2}
        rowO={(k) => lit(k) * ease(f, E, 14)}
        cell={(k, c) => {
          if (f < a(5, 0)) {
            if (k === 3 || k === 4) {
              const focus = c === 'price' || c === 'sold';
              if (c === 'profit' && f >= a(4, 0.62)) return { color: RED, o: profitOn };
              if (!focus) return { o: 0.25 };
              return { bg: C.primarySoft, color: c === 'price' ? INK : PU };
            }
          } else if (k === 6 && c === 'profit') return { color: RED };
          else if (k === 5 && c === 'profit') return { color: OK };
          return undefined;
        }}
        ring={(k) => (f >= a(5, 0) && k === 5 ? { color: OK, o: 1 } : f >= a(5, 0) && k === 6 ? { color: RED, o: 1 } : undefined)}
      />
      <TexAt x={1180} y={220} tex={T`3\text{ raises: } \$2.75 \times 48`} start={a(3, 0.15)} end={a(5, 0)} size={52} />
      <TexAt x={1180} y={285} tex={T`= \$132`} start={a(4, 0.1)} end={a(5, 0)} size={52} color={MUT} />
      <TexAt x={1180} y={375} tex={T`4\text{ raises: } \$3.00 \times 44`} start={a(3, 0.6)} end={a(5, 0)} size={52} />
      <TexAt x={1180} y={440} tex={T`= \$132`} start={a(4, 0.1)} end={a(5, 0)} size={52} color={MUT} />
      <TexAt x={1180} y={560} tex={T`\text{profit } \$96`} start={a(4, 0.62)} end={a(5, 0)} size={56} color={RED} />
      <TexAt x={1180} y={630} tex={T`\text{profit } \$99`} start={a(4, 0.74)} end={a(5, 0)} size={56} color={RED} />
      <Txt x={1220} y={330} start={a(5, 0.45)} size={48} color={RED} w={640}>one raise too many</Txt>
      <TexAt x={1260} y={410} tex={T`-\$1`} start={a(5, 0.5)} size={130} color={RED} />
    </Bg>
  );
};

// ---------- variant / try2 ----------
const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Card x={60} y={170} w={1200} start={0} color={PU} style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.32, padding: '20px 36px' }}>
        <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 34, fontWeight: 800, marginBottom: 10 }}>Your turn</div>
        <div style={{ opacity: vis(useCurrentFrame(), a(0, 0.05)) }}>A bake sale sells muffins at $3 each, and it sells 40.</div>
        <div style={{ opacity: vis(useCurrentFrame(), a(1, 0.05)) }}>For every 50 cents it raises the price, it sells 2 fewer muffins.</div>
        <div style={{ opacity: vis(useCurrentFrame(), a(2, 0.05)) }}>Each muffin costs $1 to make. What is the greatest profit?</div>
      </Card>
      <Stage>
        <Cup x={1560} y={470} s={300} frost="#b9a8ff" />
      </Stage>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={60} y={170} w={1100} start={0} color={PU} style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.32, padding: '20px 36px' }}>
      A bake sale sells muffins at $3 each, and it sells 40. For every 50 cents it raises the price, it sells 2 fewer muffins. Each muffin costs $1 to make. What is the greatest profit?
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const tEnd = a(4, 0.64);
  return (
    <Bg>
      <TexAt x={60} y={150} tex={T`\$3 - \$1 = \$2 = 4\ \text{halves}`} start={a(0, 0.35)} size={58} />
      <Coin x={1000} y={142} label="50¢" start={a(0, 0.15)} />
      <TexAt x={1130} y={142} tex={T`\color{${G}}{4 + n}`} start={a(0, 0.72)} size={64} box={G} />
      <TexAt x={60} y={290} tex={T`40 = 2 \times 20`} start={a(1, 0.1)} size={58} />
      <TexAt x={640} y={282} tex={T`\color{${PU}}{2 \times (20 - n)}`} start={a(1, 0.4)} size={62} box={PU} />
      <TexAt x={1190} y={290} tex={T`2\ \text{halves} = \$1`} start={a(1, 0.7)} size={52} />
      <TexAt x={60} y={430} tex={T`\text{profit} = \color{${G}}{(4+n)}\color{${PU}}{(20-n)}`} start={a(2, 0.15)} size={58} />
      <TexAt x={1000} y={430} tex={T`\color{${G}}{(4+n)} + \color{${PU}}{(20-n)} = 24`} start={a(2, 0.62)} size={58} />
      <TexAt x={60} y={570} tex={T`24 = 12 + 12`} start={a(3, 0.1)} size={58} />
      <TexAt x={660} y={570} tex={T`4 + n = 12 \;\Rightarrow\; n = 8`} start={a(3, 0.5)} size={58} />
      <TexAt x={60} y={710} tex={T`12 \times 12 =`} start={a(4, 0.1)} size={64} />
      <Confetti x={800} y={760} start={tEnd} seed={23} />
      <TexAt x={560} y={702} tex={T`\color{#21c45d}{\$144}`} start={tEnd} size={72} box={OK} />
      <Sequence from={a(4, 0.88)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const e = a(3, 0.1);
  return (
    <Bg>
      <Card x={160} y={160} w={1600} start={a(0, 0.1)} end={e} color={G} style={{ fontSize: 54, fontWeight: 800 }}>
        <span>profit</span> = <span style={{ color: G }}>profit on one</span> × <span style={{ color: PU }}>number sold</span>
      </Card>
      <Card x={160} y={360} w={1600} start={a(1, 0.1)} end={e} color={AMB} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        Raise one step at a time. Once profit starts to drop, it keeps dropping.
      </Card>
      <Card x={160} y={590} w={1600} start={a(2, 0.1)} end={e} color={PU} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, paddingRight: 260 }}>
        Two factors with a fixed sum: the product is biggest when they are as close as possible.
      </Card>
      <svg width={140} height={140} viewBox="0 0 10 10" style={{ position: 'absolute', left: 1570, top: 610, opacity: vis(useCurrentFrame(), a(2, 0.3), e) }}>
        {range(10).flatMap((r) => range(10).map((c) => <rect key={`${r}${c}`} x={c} y={r} width={1} height={1} fill={C.violetSoft} stroke={PU} strokeWidth={0.08} />))}
      </svg>
      <SignOff start={e} text="Set a smart price!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-table': Sol1Table,
  sol2: Sol2,
  'sol2-square': Sol2Square,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: "Charge more, earn more?" ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Charge', <span key="a"><span style={{ color: G }}>more</span>,</span>, <span key="b">earn <span style={{ color: G }}>more</span>?</span>]}>
    <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
      <Cup x={210} y={250} s={330} />
      <rect x={390} y={40} width={190} height={96} rx={22} fill="#fff" stroke={INK} strokeWidth={6} />
      <text x={485} y={106} fontSize={68} fontWeight={900} fill={INK} textAnchor="middle" fontFamily="Nunito, sans-serif">$2</text>
      <path d="M635 120 V50 M605 80 L635 50 L665 80" stroke={OK} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {range(5).map((i) => (
        <Cup key={i} x={70 + i * 100} y={540} s={80} o={i < 3 ? 1 : 0.35} cross={i >= 3} />
      ))}
      {range(5).map((i) => (
        <ellipse key={i} cx={560} cy={400 - i * 24} rx={85} ry={28} fill="#f7c948" stroke="#c9961a" strokeWidth={6} />
      ))}
      <text x={560} y={300} fontSize={110} fontWeight={900} fill={INK} textAnchor="middle" fontFamily="Nunito, sans-serif" stroke="#fff" strokeWidth={14} paintOrder="stroke">?</text>
    </svg>
  </ThumbFrame>
);

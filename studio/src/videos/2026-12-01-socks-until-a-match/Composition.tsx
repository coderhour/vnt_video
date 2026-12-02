import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-socks-until-a-match';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const SAFE = C.green;
const BAD = C.red;
const AMB = C.amber;
const VIO = C.violet;

// ---------- socks ----------
const COLS = ['#3b82f6', '#f5b800', '#7b61ff', '#ec4899', '#14b8a6']; // blue, yellow, purple, pink, teal
type Lay = { cols: number; w: number; h: number; colors: number[]; rowY: number[] };
const TEN: Lay = { cols: 5, w: 680, h: 400, colors: [0, 3, 1, 4, 2, 1, 2, 0, 3, 4], rowY: [120, 280] };
const EIGHT: Lay = { cols: 4, w: 560, h: 400, colors: [0, 3, 1, 2, 1, 2, 0, 3], rowY: [120, 280] };
const localPos = (lay: Lay, id: number): [number, number] => [70 + (id % lay.cols) * 135, lay.rowY[Math.floor(id / lay.cols)]];

const SOCK_D = 'M0 0 H40 V62 Q40 72 52 76 Q70 82 70 98 Q70 110 56 110 H16 Q0 110 0 94 Z';
const Sock: React.FC<{ x: number; y: number; s?: number; color: string; o?: number; rot?: number }> = ({ x, y, s = 1, color, o = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(-35 -55)`} opacity={o}>
    <path d={SOCK_D} fill={color} stroke="#333" strokeWidth={3 / s} strokeLinejoin="round" />
    <rect x={0} y={0} width={40} height={20} fill="#fff" opacity={0.55} stroke="#333" strokeWidth={3 / s} />
  </g>
);
const Ghost: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) translate(-35 -55)`}>
    <path d={SOCK_D} fill="none" stroke="#c9a36b" strokeWidth={3 / s} strokeDasharray="8 7" opacity={0.8} />
  </g>
);

type Pull = { id: number; t: number; slot: number; back?: number; grow?: number };
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

type BoardProps = {
  f: number;
  lay: Lay;
  ox: number;
  oy: number;
  s: number;
  pulls: Pull[];
  slotX: (k: number) => number;
  slotY: number;
  slotsShown?: number;
  slotsO?: number;
  slotLabels?: boolean;
  ring?: (id: number) => string | undefined;
  opacity?: (id: number) => number;
  woodO?: number;
};

const Board: React.FC<BoardProps> = ({ f, lay, ox, oy, s, pulls, slotX, slotY, slotsShown = 6, slotsO = 1, slotLabels = true, ring, opacity = () => 1, woodO = 1 }) => {
  const ids = range(lay.colors.length);
  const dpos = (id: number): [number, number] => {
    const [lx, ly] = localPos(lay, id);
    return [ox + lx * s, oy + ly * s];
  };
  const inDrawerGone = (p: Pull) => f >= p.t && !(p.back !== undefined && f >= p.back + 10);
  return (
    <Stage>
      <g opacity={woodO}>
        <rect x={ox} y={oy} width={lay.w * s} height={lay.h * s} rx={36 * s} fill="#f3e3c7" stroke="#c9a36b" strokeWidth={6} />
        <rect x={ox + 24 * s} y={oy + 24 * s} width={(lay.w - 48) * s} height={(lay.h - 48) * s} rx={20 * s} fill="#ecd5ac" opacity={0.55} />
      </g>
      {range(slotsShown).map((k) => (
        <g key={k} opacity={slotsO}>
          <rect x={slotX(k) - 70} y={slotY - 75} width={140} height={150} rx={20} fill="#fff" opacity={0.7} stroke={C.line} strokeWidth={5} strokeDasharray="12 8" />
          {slotLabels && (
            <text x={slotX(k)} y={slotY + 128} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" fill={C.muted}>
              {k + 1}
            </text>
          )}
        </g>
      ))}
      {ids.map((id) => {
        const p = pulls.find((q) => q.id === id);
        if (p && inDrawerGone(p)) {
          const [x, y] = dpos(id);
          return <Ghost key={`g${id}`} x={x} y={y} s={s} />;
        }
        return null;
      })}
      {ids.map((id) => {
        const p = pulls.find((q) => q.id === id);
        const [dx, dy] = dpos(id);
        const col = COLS[lay.colors[id]];
        if (!p || f < p.t) {
          const rg = ring?.(id);
          return (
            <g key={id}>
              {rg && <rect x={dx - 50 * s} y={dy - 72 * s} width={100 * s} height={144 * s} rx={22 * s} fill={rg} opacity={0.18} stroke={rg} strokeWidth={8} />}
              <Sock x={dx} y={dy} s={s} color={col} o={opacity(id)} />
            </g>
          );
        }
        const sx = slotX(p.slot);
        const goBack = p.back !== undefined && f >= p.back;
        const pr = goBack ? 1 - ease(f, p.back!, 10) : ease(f, p.t, 10);
        if (goBack && pr <= 0) return <Sock key={id} x={dx} y={dy} s={s} color={col} />;
        const x = lerp(dx, sx, pr);
        const y = lerp(dy, slotY, pr) - Math.sin(pr * Math.PI) * 70;
        const g = p.grow !== undefined && !goBack ? ease(f, p.grow, 12) * 0.4 : 0;
        return <Sock key={id} x={x} y={y} s={lerp(s, 1 + g, pr)} color={col} />;
      })}
    </Stage>
  );
};

// ---------- small helpers ----------
const slotX10 = (k: number) => 940 + 160 * k;
const SLOT_Y = 300;
const fu = (f: number, start: number, mult = 1): React.CSSProperties => {
  const o = fadeUp(f, start);
  return { ...o, opacity: (o.opacity as number) * mult };
};
const win = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 8));

const TX: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; style?: React.CSSProperties; left?: boolean }> = ({ x, y, tex, size = 56, color = C.ink, style, left }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: left ? undefined : 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ whiteSpace: 'nowrap', ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </div>
);
const TT: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; style?: React.CSSProperties; left?: boolean; right?: boolean; children: React.ReactNode }> = ({ x, y, size = 48, color = C.ink, weight = 800, style, left, right, children }) => (
  <div style={{ position: 'absolute', left: right ? undefined : x, right: right ? 1920 - x : undefined, top: y, width: left || right ? undefined : 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, ...style }}>{children}</div>
  </div>
);
const Terms: React.FC<{ y: number; size?: number; items: { tex: string; start: number; color?: string }[]; f: number; x?: number }> = ({ y, size = 60, items, f, x }) => (
  <div style={{ position: 'absolute', left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, display: 'flex', justifyContent: x === undefined ? 'center' : 'flex-start', alignItems: 'center', whiteSpace: 'nowrap' }}>
    {items.map((it, i) => (
      <div key={i} style={{ ...fadeUp(f, it.start, 12), margin: '0 5px' }}>
        <Tex tex={it.tex} size={size} color={it.color ?? C.ink} />
      </div>
    ))}
  </div>
);

const G = (t: string) => T`\textcolor{#21c45d}{${t}}`;
const R = (t: string) => T`\textcolor{#ef4343}{${t}}`;

const CHOICES = [T`\dfrac{193}{63}`, T`\dfrac{2194}{625}`, T`\dfrac{256}{63}`, T`\dfrac{319}{63}`, T`\dfrac{382}{63}`];

const ChoiceRow: React.FC<{ f: number; x: number; y: number; start: (i: number) => number; hot?: number; hotB?: number }> = ({ f, x, y, start, hot, hotB }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
    {CHOICES.map((c, i) => {
      const h63 = hot !== undefined && i !== 1 ? ease(f, hot, 10) : 0;
      const hb = hotB !== undefined && i === 1 ? ease(f, hotB, 10) : 0;
      const tex = i === 1 ? T`\dfrac{2194}{\textcolor{${hb > 0.5 ? '#7b61ff' : '#333333'}}{625}}` : T`\dfrac{${['193', '', '256', '319', '382'][i]}}{\textcolor{${h63 > 0.5 ? '#f59f0a' : '#333333'}}{63}}`;
      return (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: 44, fontWeight: 800, boxShadow: `0 4px 14px rgba(30,40,80,0.07)${h63 > 0 ? `, 0 0 0 ${6 * h63}px rgba(245,159,10,${0.55 * h63})` : ''}${hb > 0 ? `, 0 0 0 ${6 * hb}px rgba(123,97,255,${0.55 * hb})` : ''}` }}>
          <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
          <Tex tex={tex} size={52} />
        </div>
      );
    })}
  </div>
);

const PROMPT = (f: number, marks: number[]) => (
  <>
    A drawer holds <Mark on={marks[0]}>5 pairs</Mark> of socks, <Mark on={marks[1]}>each pair a different color</Mark>. Socks are taken out one at a time, at random, <Mark on={marks[2]}>until two of the same color are out</Mark>. What is the{' '}
    <Mark on={marks[3]}>expected number</Mark> of socks taken out?
  </>
);

// ---------- range bar (2 ... 6) ----------
const RangeBar: React.FC<{ f: number; y: number; start: number; x0: number; unit: number }> = ({ f, y, start, x0, unit }) => {
  const rx = (v: number) => x0 + (v - 2) * unit;
  const p = ease(f, start, 24);
  return (
    <g opacity={ease(f, start, 8)}>
      <line x1={rx(2)} y1={y} x2={lerp(rx(2), rx(6), p)} y2={y} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
      {[2, 3, 4, 5, 6].map((v) => (
        <g key={v} opacity={p >= (v - 2) / 4 ? 1 : 0}>
          <line x1={rx(v)} y1={y - 22} x2={rx(v)} y2={y + 22} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <text x={rx(v)} y={y + 78} fontFamily={NUNITO} fontWeight={900} fontSize={56} textAnchor="middle" fill={C.ink}>{v}</text>
        </g>
      ))}
    </g>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulls: Pull[] = [
    { id: 0, t: 22, slot: 0, grow: L(0, 0.4) },
    { id: 8, t: L(0, 0.32), slot: 1, back: L(0, 0.7) + 2 },
  ];
  const dimming = ease(f, L(0, 0.72), 14);
  const partner = ease(f, L(0, 0.8), 12);
  return (
    <>
      <Board
        f={f}
        lay={TEN}
        ox={80}
        oy={200}
        s={1}
        pulls={pulls}
        slotX={slotX10}
        slotY={SLOT_Y}
        slotsShown={2}
        slotLabels={false}
        ring={(id) => (id === 7 && partner > 0.3 ? AMB : undefined)}
        opacity={(id) => (f >= L(0, 0.72) && id !== 7 && id !== 8 ? 1 - 0.55 * dimming : 1)}
      />
      <TT x={1100} y={410} color={C.muted} size={48} style={{ opacity: win(f, L(0, 0.52), L(0, 0.7)) }}>no match</TT>
      <div style={{ position: 'absolute', left: 1310, top: 215, width: 480, textAlign: 'center', ...fu(f, L(0, 0.62)) }}>
        <div style={{ background: C.card, borderRadius: 30, padding: '16px 24px 22px', boxShadow: '0 8px 28px rgba(30,40,80,0.1)' }}>
          <div style={{ fontSize: 48, fontWeight: 900, color: VIO }}>two socks match</div>
          <Tex tex={T`\dfrac{1}{9}`} size={140} color={C.ink} />
        </div>
      </div>
      <TT x={420} y={612} color="#b8780a" size={52} weight={900} style={{ opacity: partner }}>partner</TT>
      <Pill x={90} y={700} color={VIO} style={{ opacity: ease(f, L(0, 0.74), 10), fontSize: 44 }}>9 left</Pill>
      <TT x={1100} y={480} size={48} color={C.ink} style={{ opacity: ease(f, L(0, 0.88), 12) }}>only 1 of the 9 is its partner</TT>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 140, width: 1760, background: C.card, borderRadius: 28, padding: '26px 40px', fontSize: 48, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fu(f, 6) }}>
        {PROMPT(f, [L(0, 0.55), L(0, 0.8), L(1, 0.35), L(2, 0.3)])}
      </div>
      <Board f={f} lay={TEN} ox={80} oy={420} s={0.5} pulls={[]} slotX={slotX10} slotY={SLOT_Y} slotsShown={0} />
      <TT x={520} y={470} left size={52} color={C.ink} style={fu(f, 40)}>10 socks, 5 colors</TT>
      <ChoiceRow f={f} x={330} y={690} start={(i) => 120 + i * 10} hot={L(3, 0.2)} hotB={L(3, 0.62)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulls: Pull[] = [
    { id: 0, t: L(1, 0.15), slot: 0, back: L(3, 0.0) },
    { id: 2, t: L(1, 0.35), slot: 1, back: L(3, 0.0) },
    { id: 7, t: L(1, 0.58), slot: 2, back: L(3, 0.0) },
    { id: 0, t: -1, slot: 0 },
  ].slice(0, 3);
  // second round (line 4): blue, yellow, purple, pink, teal, then a repeat
  const six = [0, 2, 4, 8, 3, 6];
  const pulls2: Pull[] = six.map((id, k) => ({ id, t: L(4, 0.06 + k * 0.1), slot: k }));
  const round2 = f >= L(3, 0.4);
  const use = round2 ? pulls2 : pulls;
  const m = ease(f, L(1, 0.78), 14);
  const bar = f >= L(3, 0.0) && f < L(4, 0.0);
  const r1 = 1 - ease(f, L(3, 0), 8);
  const a2 = ease(f, L(4, 0.7), 14);
  return (
    <>
      <Board f={f} lay={TEN} ox={80} oy={200} s={1} pulls={use} slotX={slotX10} slotY={SLOT_Y} slotsO={bar ? 0 : 1} ring={(id) => (round2 && f >= L(4, 0.7) && id === 5 ? undefined : undefined)} />
      <Stage>
        <g opacity={m * r1}>
          <path d={`M ${slotX10(0)} ${SLOT_Y - 85} Q ${slotX10(1)} ${SLOT_Y - 190} ${slotX10(2)} ${SLOT_Y - 85}`} fill="none" stroke={SAFE} strokeWidth={9} strokeLinecap="round" />
        </g>
        {bar && <RangeBar f={f} y={330} start={L(3, 0.2)} x0={940} unit={200} />}
        <g opacity={ease(f, L(4, 0.72), 12)}>
          <path d={`M ${slotX10(2)} ${SLOT_Y - 85} Q ${slotX10(3.5)} ${SLOT_Y - 215} ${slotX10(5)} ${SLOT_Y - 85}`} fill="none" stroke={SAFE} strokeWidth={9} strokeLinecap="round" />
        </g>
      </Stage>
      <TT x={slotX10(1)} y={SLOT_Y - 225} size={52} color={SAFE} weight={900} style={{ opacity: m * r1 }}>match!</TT>
      <Pill x={1450} y={450} color={BAD} style={{ opacity: ease(f, L(1, 0.85), 10) * r1, fontSize: 52 }}>STOP</Pill>
      <TT x={1150} y={450} left size={52} color={C.ink} style={{ opacity: ease(f, L(1, 0.85), 10) * r1 }}>3 socks</TT>
      <TT x={1340} y={560} size={52} color={C.ink} style={{ opacity: win(f, L(2, 0.25), L(3, 0)) }}>expected = average over many tries</TT>
      {bar && (
        <>
          <TT x={940} y={235} size={52} color={C.ink} style={{ opacity: ease(f, L(3, 0.35), 10) }}>fewest 2</TT>
          <TT x={1740} y={235} size={52} color={C.ink} style={{ opacity: ease(f, L(3, 0.7), 10) }}>most 6</TT>
        </>
      )}
      <TT x={1340} y={530} size={52} color={VIO} weight={900} style={{ opacity: a2 }}>6 socks, 5 colors</TT>
      <TT x={slotX10(3.5)} y={450} size={52} color={SAFE} weight={900} style={{ opacity: a2 }}>forced pair</TT>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Board f={f} lay={TEN} ox={80} oy={190} s={0.62} pulls={[]} slotX={slotX10} slotY={SLOT_Y} slotsShown={0} />
      <Countdown scene={scene} seconds={5} x={1220} y={395} tick={TICK} />
      <ChoiceRow f={f} x={330} y={690} start={(i) => 10 + i * 6} />
    </>
  );
};

const SOCK_ORDER = [0, 2, 4, 8, 3, 7];
const SolSafe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ts = [L(1, 0.45), L(2, 0.8), L(3, 0.85), L(4, 0.85), L(5, 0.85), L(6, 0.62)];
  const pulls: Pull[] = SOCK_ORDER.map((id, k) => ({ id, t: ts[k], slot: k }));
  const gone = pulls.filter((p) => f >= p.t).map((p) => p.id);
  const n = gone.length;
  const goneColors = gone.map((id) => TEN.colors[id]);
  const ringOn = f >= L(2, 0.2) && n < 6;
  const info = [
    null,
    null,
    T`9 left · 1 partner`,
    T`8 left · 2 partners → 6 safe`,
    T`7 left · 3 partners → 4 safe`,
    T`6 left · 4 partners → 2 safe`,
    T`5 left · all 5 partners`,
  ];
  const infoTxt = ['', '', '9 left · 1 partner', '8 left · 2 partners → 6 safe', '7 left · 3 partners → 4 safe', '6 left · 4 partners → 2 safe', '5 left · all 5 partners'];
  void info;
  const ch: { k: number; tex?: string; txt?: string; color: string; at: number }[] = [
    { k: 0, txt: 'safe', color: SAFE, at: L(1, 0.5) },
    { k: 1, tex: T`\dfrac{8}{9}`, color: SAFE, at: L(2, 0.6) },
    { k: 2, tex: T`\dfrac{6}{8}`, color: SAFE, at: L(3, 0.6) },
    { k: 3, tex: T`\dfrac{4}{7}`, color: SAFE, at: L(4, 0.6) },
    { k: 4, tex: T`\dfrac{2}{6}`, color: SAFE, at: L(5, 0.6) },
    { k: 5, txt: 'match!', color: BAD, at: L(6, 0.7) },
  ];
  const lineIdx = [6, 5, 4, 3, 2].find((i) => f >= L(i, 0)) ?? 0;
  const stop = ease(f, L(6, 0.85), 12);
  return (
    <>
      <Board
        f={f}
        lay={TEN}
        ox={80}
        oy={200}
        s={1}
        pulls={pulls}
        slotX={slotX10}
        slotY={SLOT_Y}
        ring={(id) => (ringOn ? (goneColors.includes(TEN.colors[id]) ? BAD : SAFE) : undefined)}
      />
      <Stage>
        <g opacity={stop}>
          <path d={`M ${slotX10(SOCK_ORDER.length - 1)} ${SLOT_Y - 85} Q ${slotX10(2.5)} ${SLOT_Y - 215} ${slotX10(0)} ${SLOT_Y - 85}`} fill="none" stroke={BAD} strokeWidth={9} strokeLinecap="round" />
        </g>
      </Stage>
      <TT x={1340} y={132} size={50} color={C.ink} style={{ opacity: ease(f, 12, 12) * (1 - ease(f, L(2, 0.0), 10)) }}>Safe = no match yet</TT>
      {ch.map((c) => (
        <div key={c.k} style={{ position: 'absolute', left: slotX10(c.k) - 80, top: 440, width: 160, textAlign: 'center', ...fadeUp(f, c.at, 10) }}>
          {c.tex ? <Tex tex={c.tex} size={62} color={c.color} /> : <span style={{ fontSize: 50, fontWeight: 900, color: c.color }}>{c.txt}</span>}
        </div>
      ))}
      <TT x={1340} y={650} size={50} color={C.ink} style={{ opacity: f >= L(2, 0.1) && n < 6 ? ease(f, L(lineIdx, 0.1), 10) : 0 }}>
        {infoTxt[lineIdx]}
      </TT>
      <TT x={1340} y={650} size={50} color={BAD} style={{ opacity: ease(f, L(6, 0.8), 10) }}> </TT>
      <div style={{ position: 'absolute', left: 90, top: 650, display: 'flex', gap: 30, fontSize: 44, fontWeight: 800, opacity: ease(f, L(0, 0.6), 12) }}>
        <span><span style={{ color: SAFE }}>●</span> safe</span>
        <span><span style={{ color: BAD }}>●</span> partner = match</span>
      </div>
      <Pill x={1230} y={650} color={BAD} style={{ opacity: stop, fontSize: 48 }}>STOP</Pill>
    </>
  );
};

const SolStop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows = [
    { y: 175, lab: 'sock 2', tex: R(T`\dfrac{1}{9}`), s: L(1, 0.35), res: T`\dfrac{7}{63}` },
    { y: 305, lab: 'sock 3', tex: T`${G(T`\dfrac{8}{9}`)}\times${R(T`\dfrac{2}{8}`)}=\dfrac{2}{9}`, s: L(2, 0.2), res: T`\dfrac{14}{63}` },
    { y: 435, lab: 'sock 4', tex: T`${G(T`\dfrac{8}{9}`)}\times${G(T`\dfrac{6}{8}`)}\times${R(T`\dfrac{3}{7}`)}=\dfrac{2}{7}`, s: L(3, 0.2), res: T`\dfrac{18}{63}` },
    { y: 565, lab: 'sock 5', tex: T`${G(T`\dfrac{8}{9}`)}\times${G(T`\dfrac{6}{8}`)}\times${G(T`\dfrac{4}{7}`)}\times${R(T`\dfrac{4}{6}`)}=\dfrac{16}{63}`, s: L(4, 0.1), res: T`\dfrac{16}{63}` },
    { y: 695, lab: 'sock 6', tex: T`${G(T`\dfrac{8}{9}`)}\times${G(T`\dfrac{6}{8}`)}\times${G(T`\dfrac{4}{7}`)}\times${G(T`\dfrac{2}{6}`)}\times${R('1')}=\dfrac{8}{63}`, s: L(4, 0.55), res: T`\dfrac{8}{63}` },
  ];
  return (
    <>
      <TT x={110} y={92} left size={50} color={C.ink} style={{ opacity: ease(f, 8, 12) }}>
        stop = <span style={{ color: SAFE }}>stay safe</span>, then <span style={{ color: BAD }}>pull a partner</span>
      </TT>
      {rows.map((r, i) => (
        <div key={i}>
          <TT x={110} y={r.y + 40} left size={50} color={C.ink} style={{ opacity: ease(f, r.s, 10) }}>{r.lab}</TT>
          <TX x={330} y={r.y} left tex={r.tex} size={48} style={fadeUp(f, r.s, 12)} />
          <TX x={1250} y={r.y} left tex={T`\to\ ${r.res}`} size={48} color={C.violet} style={{ ...fadeUp(f, L(5, 0.12 + i * 0.1), 12) }} />
        </div>
      ))}
            <Check x={1000} y={84} start={L(5, 0.72)}>
        <Tex tex={T`7+14+18+16+8=63`} size={48} />
      </Check>
    </>
  );
};

const SolAvg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cell = (txt: string, i: number, y: number, bold = false) => (
    <div key={`${y}${i}`} style={{ position: 'absolute', left: 560 + i * 150, top: y, width: 150, textAlign: 'center', fontSize: 62, fontWeight: bold ? 900 : 800, color: bold ? VIO : C.ink }}>{txt}</div>
  );
  return (
    <>
      <div style={{ opacity: ease(f, 6, 14) }}>
        <TT x={110} y={150} left size={52} color={C.muted}>socks</TT>
        <TT x={110} y={245} left size={52} color={C.muted}>out of 63</TT>
        {['2', '3', '4', '5', '6'].map((v, i) => cell(v, i, 142))}
        {['7', '14', '18', '16', '8'].map((v, i) => cell(v, i, 237, true))}
        <div style={{ position: 'absolute', left: 90, top: 225, width: 1230, height: 5, background: C.line }} />
      </div>
      <Terms
        f={f}
        y={380}
        items={[
          { tex: T`2\times7`, start: L(1, 0.05) },
          { tex: T`{}+3\times14`, start: L(1, 0.4) },
          { tex: T`{}+4\times18`, start: L(1, 0.7) },
          { tex: T`{}+5\times16`, start: L(2, 0.1) },
          { tex: T`{}+6\times8`, start: L(2, 0.5) },
        ]}
      />
      <Terms
        f={f}
        y={510}
        items={[
          { tex: T`14`, start: L(3, 0.05) },
          { tex: T`{}+42`, start: L(3, 0.22) },
          { tex: T`{}+72`, start: L(3, 0.38) },
          { tex: T`{}+80`, start: L(3, 0.52) },
          { tex: T`{}+48`, start: L(3, 0.64) },
          { tex: T`{}=256`, start: L(3, 0.8), color: VIO },
        ]}
      />
      <TX x={820} y={650} tex={T`\text{average}=\dfrac{256}{63}`} size={66} style={fadeUp(f, L(4, 0.1), 14)} />
      <TT x={1600} y={760} size={44} color={C.muted} style={{ opacity: ease(f, L(4, 0.55), 12) }}>just over 4</TT>
      <Answer x={1600} y={620} value="C" start={L(4, 0.96)} chime={CHIME} />
    </>
  );
};

const SolIdea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const vals = [63, 63, 56, 42, 24, 8];
  const bx = (k: number) => 780 + k * 175;
  const barStart = (k: number) => L(2, 0.04 + k * 0.13);
  const reached = vals.reduce((acc, v, k) => (f >= barStart(k) ? v : acc), 0);
  const unit = 270 / 63;
  const BASE = 590;
  return (
    <>
      <Pill x={130} y={130} color={VIO} style={{ opacity: ease(f, 6, 12), fontSize: 46 }}>no extra steps</Pill>
      <div style={{ opacity: ease(f, L(1, 0.1), 14) }}>
        <TT x={355} y={220} size={56} color={C.ink}>63 tries</TT>
        <Stage>
          {range(63).map((i) => (
            <circle key={i} cx={150 + (i % 9) * 50} cy={330 + Math.floor(i / 9) * 50} r={17} fill={i < reached ? SAFE : '#d5d9e4'} opacity={i < reached ? 1 : 0.8} />
          ))}
        </Stage>
      </div>
      <TT x={1250} y={150} size={46} color={C.ink} style={{ opacity: ease(f, L(2, 0.0), 12) }}>tries that reach each sock</TT>
      <Stage>
        {vals.map((v, k) => {
          const p = ease(f, barStart(k), 14);
          return <rect key={k} x={bx(k)} y={BASE - v * unit * p} width={120} height={v * unit * p} rx={12} fill={k === 5 ? VIO : SAFE} opacity={0.9} />;
        })}
        <line x1={720} y1={BASE} x2={1790} y2={BASE} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <g opacity={ease(f, L(2, 0.82), 12) * (1 - ease(f, L(3, 0), 8))}>
          <path d={`M ${bx(0)} 690 Q ${bx(0)} 715 ${bx(0) + 40} 715 L ${bx(5) + 80} 715 Q ${bx(5) + 120} 715 ${bx(5) + 120} 690`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        </g>
      </Stage>
      {vals.map((v, k) => (
        <div key={k}>
          <TT x={bx(k) + 60} y={BASE - v * unit - 66} size={54} color={C.ink} style={{ opacity: ease(f, barStart(k) + 8, 10) }}>{v}</TT>
          <TT x={bx(k) + 60} y={BASE + 14} size={46} color={C.muted} style={{ opacity: ease(f, barStart(k), 10) }}>sock {k + 1}</TT>
        </div>
      ))}
      <TT x={1250} y={730} size={48} color={C.ink} style={{ opacity: ease(f, L(2, 0.84), 12) * (1 - ease(f, L(3, 0), 8)) }}>together = every sock pulled</TT>
      <TX x={1000} y={730} tex={T`\text{average}=P(\text{sock 1 out})+P(\text{sock 2 out})+\dots+P(\text{sock 6 out})`} size={48} style={fadeUp(f, L(3, 0.25), 14)} />
    </>
  );
};

const SolAdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const safe = [T`1`, T`\dfrac{8}{9}`, T`\dfrac{6}{8}`, T`\dfrac{4}{7}`, T`\dfrac{2}{6}`];
  const cx = (k: number) => 560 + k * 200;
  const ringAt = (k: number): number => {
    const w = [
      [],
      [[1, L(1, 0.35)]],
      [[1, L(2, 0.35)], [2, L(2, 0.5)]],
      [[3, L(3, 0.1)], [4, L(3, 0.55)]],
    ];
    let best = 0;
    [[1, L(1, 0.1), L(2, 0)], [1, L(2, 0.35), L(3, 0)], [2, L(2, 0.5), L(3, 0)], [3, L(3, 0.1), L(4, 0)], [4, L(3, 0.55), L(4, 0)]].forEach(([kk, a, b]) => {
      if (kk === k) best = Math.max(best, ease(f, a, 8) * (1 - ease(f, b, 8)));
    });
    void w;
    return best;
  };
  const fl = ease(f, L(4, 0.45), 8) * (1 - ease(f, L(4, 0.45) + 14, 10));
  return (
    <>
      <TT x={110} y={165} left size={46} color={C.muted}>safe chances</TT>
      <div style={{ opacity: ease(f, 6, 12) }}>
        {safe.map((t, k) => (
          <div key={k}>
            <div style={{ position: 'absolute', left: cx(k) - 80, top: 122, width: 160, height: 130, borderRadius: 26, border: `6px solid ${AMB}`, opacity: ringAt(k), boxSizing: 'border-box' }} />
            <TX x={cx(k)} y={115} tex={t} size={52} color={SAFE} />
          </div>
        ))}
      </div>
      <Terms
        f={f}
        y={270}
        size={52}
        items={[
          { tex: T`1+1`, start: L(0, 0.35) },
          { tex: T`{}+\dfrac{8}{9}`, start: L(1, 0.4) },
          { tex: T`{}+\dfrac{2}{3}`, start: L(2, 0.7) },
          { tex: T`{}+\dfrac{8}{21}`, start: L(3, 0.3) },
          { tex: T`{}+\dfrac{8}{63}`, start: L(3, 0.8) },
        ]}
      />
      <div style={{ opacity: 1 - ease(f, L(4, 0), 8) }}>
        <TX x={560} y={440} tex={T`\dfrac{8}{9}\times\dfrac{6}{8}=\dfrac{2}{3}`} size={52} style={fadeUp(f, L(2, 0.35), 12)} />
        <TX x={1400} y={440} tex={T`\dfrac{2}{3}\times\dfrac{4}{7}=\dfrac{8}{21}`} size={52} style={fadeUp(f, L(3, 0.0), 12)} />
        <TX x={960} y={600} tex={T`\dfrac{8}{21}\times\dfrac{2}{6}=\dfrac{8}{63}`} size={52} style={fadeUp(f, L(3, 0.55), 12)} />
      </div>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${1 + 0.06 * fl})` }}>
        <Terms
          f={f}
          y={470}
          size={52}
          items={[
            { tex: T`\dfrac{63}{63}`, start: L(4, 0.1) },
            { tex: T`{}+\dfrac{63}{63}`, start: L(4, 0.2) },
            { tex: T`{}+\dfrac{56}{63}`, start: L(4, 0.3) },
            { tex: T`{}+\dfrac{42}{63}`, start: L(4, 0.45) },
            { tex: T`{}+\dfrac{24}{63}`, start: L(4, 0.6) },
            { tex: T`{}+\dfrac{8}{63}`, start: L(4, 0.78) },
            { tex: T`{}=\dfrac{256}{63}`, start: L(5, 0.15), color: SAFE },
          ]}
        />
      </div>
      <Check x={500} y={650} start={L(5, 0.5)}>Same answer: choice C!</Check>
      <Sequence from={L(5, 0.92)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.22} />
      </Sequence>
      <div style={{ position: 'absolute', left: 300, top: 760, background: VIO, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 44, fontWeight: 900, opacity: ease(f, L(6, 0.35), 12) }}>
        messy stops? add the chances of keeping going
      </div>
    </>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; letter: string; f: number; start: number; children?: React.ReactNode }> = ({ x, y, w, h, letter, f, start, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `5px solid ${BAD}`, borderRadius: 26, boxShadow: '0 6px 20px rgba(239,67,67,0.12)', ...fadeUp(f, start, 12) }}>
    <div style={{ position: 'absolute', left: 22, top: 22, width: 72, height: 72, borderRadius: '50%', background: BAD, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    {children}
  </div>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const e = ease(f, L(1, 0.4), 12);
  const dX = ease(f, L(3, 0.35), 12);
  const lastTwo = ease(f, L(6, 0.0), 14); // line 6 swaps card B content
  const BY = 230;
  const rx = (v: number) => 300 + (v - 2) * 300;
  const px = 1730;
  const py = 700;
  const pent = range(5).map((i): [number, number] => [px + 80 * Math.cos(((-90 + 72 * i) * Math.PI) / 180), py + 80 * Math.sin(((-90 + 72 * i) * Math.PI) / 180)]);
  return (
    <>
      <Stage>
        <RangeBar f={f} y={BY} start={4} x0={300} unit={300} />
        <rect x={rx(6) + 16} y={BY - 52} width={1880 - rx(6) - 16} height={104} rx={14} fill={BAD} opacity={0.14 * e} />
        <circle cx={rx(4.06)} cy={BY} r={18} fill={SAFE} opacity={ease(f, L(0, 0.55), 10)} />
        <circle cx={rx(6.06)} cy={BY} r={18} fill={BAD} opacity={e} />
        <g opacity={e} stroke={BAD} strokeWidth={9} strokeLinecap="round">
          <line x1={rx(6.06) + 36} y1={BY - 28} x2={rx(6.06) + 76} y2={BY + 12} />
          <line x1={rx(6.06) + 76} y1={BY - 28} x2={rx(6.06) + 36} y2={BY + 12} />
        </g>
      </Stage>
      <TX x={rx(4.06) + 60} y={84} tex={T`C:\ \dfrac{256}{63}`} size={48} color={SAFE} style={{ opacity: ease(f, L(0, 0.55), 10) }} />
      <TX x={1655} y={BY - 32} left tex={T`382/63`} size={48} color={BAD} style={{ opacity: e }} />
      <TT x={1700} y={BY + 58} size={44} color={BAD} style={{ opacity: e }}>more than 6!</TT>

      <Card x={90} y={350} w={840} h={190} letter="E" f={f} start={L(1, 0.15)}>
        <TX x={120} y={0} left tex={T`\dfrac{382}{63}=\dfrac{256}{63}+2`} size={48} />
        <TT x={120} y={138} left size={44} color={BAD}>impossible: more than 6</TT>
      </Card>
      <Card x={990} y={350} w={840} h={190} letter="D" f={f} start={L(2, 0.15)}>
        <TX x={120} y={0} left tex={T`\dfrac{319}{63}=\dfrac{256}{63}+1`} size={48} />
        <TT x={120} y={138} left size={44} color={BAD} style={{ opacity: ease(f, L(3, 0.1), 10) }}>matching sock: already counted</TT>
      </Card>
      <Stage>
        <g opacity={dX}>
          <Sock x={1700} y={395} s={0.62} color={COLS[0]} />
          <Sock x={1760} y={410} s={0.62} color={COLS[0]} o={0.35} />
          <g stroke={BAD} strokeWidth={8} strokeLinecap="round"><line x1={1735} y1={375} x2={1785} y2={435} /><line x1={1785} y1={375} x2={1735} y2={435} /></g>
        </g>
      </Stage>
      <Card x={70} y={555} w={880} h={290} letter="A" f={f} start={L(4, 0.1)}>
        <TX x={120} y={0} left tex={T`\dfrac{193}{63}=\dfrac{256}{63}-1`} size={48} />
        <TX x={20} y={146} left tex={T`\cancel{1}+1+\dfrac{8}{9}+\dfrac{2}{3}+\dfrac{8}{21}+\dfrac{8}{63}`} size={48} style={{ opacity: ease(f, L(4, 0.5), 12) }} />
      </Card>
      <Card x={990} y={555} w={840} h={290} letter="B" f={f} start={L(5, 0.1)}>
        <div style={{ opacity: 1 - lastTwo }}>
          <TX x={120} y={4} left tex={T`\dfrac{2194}{625}`} size={54} />
          <TT x={120} y={190} left size={48} color={BAD}>a die with 5 sides</TT>
        </div>
        <div style={{ opacity: lastTwo }}>
          <TT x={120} y={50} left size={48} color={BAD} weight={900}>die: sock 2 safe</TT>
          <TX x={560} y={0} left tex={T`\dfrac{4}{5}`} size={48} color={BAD} />
          <TT x={120} y={192} left size={48} color={SAFE} weight={900}>real: sock 2 safe</TT>
          <TX x={560} y={146} left tex={T`\dfrac{8}{9}`} size={48} color={SAFE} />
        </div>
      </Card>
      <Stage>
        <g opacity={ease(f, L(5, 0.25), 12) * (1 - lastTwo)}>
          <polygon points={pent.map((p) => p.join(',')).join(' ')} fill="#fff" stroke="#333" strokeWidth={6} strokeLinejoin="round" />
          {pent.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={19} fill={COLS[i]} stroke="#333" strokeWidth={3} />)}
        </g>
        <g opacity={lastTwo}>
          <Sock x={1690} y={700} s={0.7} color={COLS[0]} />
          <path d="M 1660 630 Q 1730 565 1790 630" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          <path d="M 1780 605 L 1792 633 L 1762 637" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          <g stroke={BAD} strokeWidth={9} strokeLinecap="round"><line x1={1710} y1={655} x2={1780} y2={725} /><line x1={1780} y1={655} x2={1710} y2={725} /></g>
        </g>
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 140, width: 1720, background: C.card, borderRadius: 28, padding: '24px 40px', fontSize: 52, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fu(f, 6) }}>
        <Mark on={L(0, 0.55)}>4 pairs</Mark> of socks, each pair a different color. What is the <Mark on={L(1, 0.35)}>expected number</Mark> of socks taken out until two match?
      </div>
      <Board f={f} lay={EIGHT} ox={100} oy={360} s={0.85} pulls={[]} slotX={(k) => 900 + 160 * k} slotY={470} slotsShown={5} />
      <TT x={1300} y={640} size={52} color={C.ink} style={{ opacity: ease(f, L(0, 0.8), 12) }}>8 socks, 4 colors</TT>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 140, width: 1720, background: C.card, borderRadius: 28, padding: '24px 40px', fontSize: 52, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <Mark on={4}>4 pairs</Mark> of socks, each pair a different color. Expected number of socks until two match?
      </div>
      <Board f={f} lay={EIGHT} ox={100} oy={400} s={0.7} pulls={[]} slotX={slotX10} slotY={SLOT_Y} slotsShown={0} />
      <Countdown scene={scene} seconds={5} x={1300} y={640} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sx = (k: number) => 960 + 160 * k;
  const SY = 250;
  const order = [0, 2, 3]; // blue, yellow, purple
  const pulls: Pull[] = order.map((id, k) => ({ id, t: L(0, 0.1 + 0.2 * k), slot: k }));
  const ts = [L(0, 0.5), L(0, 0.7), L(0, 0.9)];
  const fr = [T`\dfrac{6}{7}`, T`\dfrac{4}{6}`, T`\dfrac{2}{5}`];
  const rowsO = 1 - ease(f, L(2, 0.0), 8);
  return (
    <>
      <Board f={f} lay={EIGHT} ox={100} oy={190} s={0.6} pulls={pulls} slotX={sx} slotY={SY} slotsShown={5} />
      {fr.map((t, k) => (
        <div key={k} style={{ position: 'absolute', left: sx(k + 1) - 80, top: 405, width: 160, textAlign: 'center', ...fadeUp(f, ts[k], 10) }}>
          <Tex tex={t} size={52} color={SAFE} />
        </div>
      ))}
      <div style={{ opacity: rowsO }}>
        <Terms
          f={f}
          y={590}
          size={50}
          items={[
            { tex: T`\dfrac{6}{7}`, start: L(1, 0.1) },
            { tex: T`\quad\dfrac{6}{7}\times\dfrac{4}{6}=\dfrac{4}{7}`, start: L(1, 0.4) },
            { tex: T`\quad\dfrac{4}{7}\times\dfrac{2}{5}=\dfrac{8}{35}`, start: L(1, 0.7) },
          ]}
        />
      </div>
      <TX x={960} y={555} tex={T`1+1+\dfrac{6}{7}+\dfrac{4}{7}+\dfrac{8}{35}=\dfrac{128}{35}`} size={50} style={fadeUp(f, L(2, 0.15), 12)} />
      <TX x={960} y={705} tex={T`\dfrac{35}{35}+\dfrac{35}{35}+\dfrac{30}{35}+\dfrac{20}{35}+\dfrac{8}{35}`} size={48} color={C.muted} style={fadeUp(f, L(2, 0.35), 12)} />
      <div style={{ position: 'absolute', left: 110, top: 520, background: SAFE, color: '#fff', borderRadius: 28, padding: '12px 44px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', ...fadeUp(f, L(2, 0.7), 12) }}>
        <Tex tex={T`\dfrac{128}{35}`} size={60} color="#fff" />
      </div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TT x={960} y={150} size={56} color={VIO} weight={900} style={{ opacity: ease(f, 6, 12) }}>The big idea</TT>
      <div style={{ position: 'absolute', left: 200, top: 260, width: 1520, background: C.card, borderRadius: 36, padding: '36px 50px', textAlign: 'center', fontSize: 70, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 10px 36px rgba(30,40,80,0.1)', ...fu(f, L(1, 0.1)) }}>
        average count = <span style={{ color: SAFE }}>sum of the chances</span> each step happens
      </div>
      <TT x={960} y={560} size={50} color={C.muted} style={{ opacity: ease(f, L(2, 0.1), 12) }}>multiply as you go</TT>
      <TX x={960} y={660} tex={T`\dfrac{8}{9}\to\dfrac{6}{8}\to\dfrac{4}{7}\to\dfrac{2}{6}`} size={72} color={SAFE} style={fadeUp(f, L(2, 0.25), 14)} />
      <SignOff start={at(scene, 3, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-safe': SolSafe,
  'sol1-stop': SolStop,
  'sol1-avg': SolAvg,
  'sol2-idea': SolIdea,
  'sol2-add': SolAdd,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook + the open drawer, two socks flying out with a "?" between them. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['5 Pairs,', <span key="b" style={{ color: VIO }}>Grab Blind</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <path d="M 150 190 Q 340 20 530 190" fill="none" stroke={C.muted} strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round" />
      <Sock x={150} y={170} s={1.1} color={COLS[0]} rot={-18} />
      <Sock x={530} y={170} s={1.1} color={COLS[3]} rot={18} />
      <circle cx={340} cy={105} r={52} fill="#fff" stroke={AMB} strokeWidth={9} />
      <text x={340} y={108} fontFamily={NUNITO} fontWeight={900} fontSize={80} textAnchor="middle" dominantBaseline="central" fill={AMB}>?</text>
      <g transform="translate(0 250) scale(1)">
        <rect x={8} y={0} width={664} height={380} rx={36} fill="#f3e3c7" stroke="#c9a36b" strokeWidth={8} />
        {range(10).map((id) => {
          const gx = 8 + 70 + (id % 5) * 130;
          const gy = 105 + Math.floor(id / 5) * 160;
          // ids 0 (blue) and 1 (pink) are the two drawn socks: their drawer spots are dashed ghosts
          return id === 0 || id === 1 ? <Ghost key={id} x={gx} y={gy} s={1.05} /> : <Sock key={id} x={gx} y={gy} s={1.05} color={COLS[TEN.colors[id]]} />;
        })}
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;

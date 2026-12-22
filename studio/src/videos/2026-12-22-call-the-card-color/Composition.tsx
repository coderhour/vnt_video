import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Mark, Text, Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-call-the-card-color';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = '#c62828';
const BLK = '#333333';
const GREEN_T = '#119c47';
const VIO_T = '#5b3fe0';
const GREY = '#b5bac6';

// ---------- cards ----------
type Face = 'R' | 'B' | 'D';

const Suit: React.FC<{ f: 'R' | 'B'; size: number }> = ({ f, size }) =>
  f === 'R' ? (
    <svg width={size} height={size * 0.9} viewBox="0 0 100 90">
      <path d="M50 90 C10 60 0 35 0 22 C0 8 12 0 25 0 C37 0 46 7 50 16 C54 7 63 0 75 0 C88 0 100 8 100 22 C100 35 90 60 50 90Z" fill={RED} />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <path d="M50 0 C90 30 100 55 100 68 C100 82 88 90 75 90 C63 90 54 83 50 74 C52 85 56 95 66 100 L34 100 C44 95 48 85 50 74 C46 83 37 90 25 90 C12 90 0 82 0 68 C0 55 10 30 50 0Z" fill={BLK} />
    </svg>
  );

const FaceView: React.FC<{ f: Face; w: number; h: number }> = ({ f, w, h }) => {
  const r = w * 0.107;
  if (f === 'D') {
    const p = w * 0.05;
    return (
      <div
        style={{
          width: w, height: h, borderRadius: r, boxSizing: 'border-box', border: `${Math.max(2, w * 0.04)}px solid #fff`,
          background: `repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0 ${p}px, transparent ${p}px ${p * 2}px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.22) 0 ${p}px, transparent ${p}px ${p * 2}px), ${C.violet}`,
          boxShadow: '0 0 0 2px #5a43d6, 0 4px 12px rgba(30,40,80,0.18)',
        }}
      />
    );
  }
  return (
    <div style={{ position: 'relative', width: w, height: h, borderRadius: r, boxSizing: 'border-box', background: '#fff', border: `${Math.max(2, w * 0.016)}px solid #333`, boxShadow: '0 4px 12px rgba(30,40,80,0.14)' }}>
      <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', lineHeight: 0 }}>
        <Suit f={f} size={w * 0.52} />
      </div>
      {w >= 100 && (
        <div style={{ position: 'absolute', left: w * 0.09, top: h * 0.06, lineHeight: 0 }}>
          <Suit f={f} size={w * 0.17} />
        </div>
      )}
    </div>
  );
};

/** `face` = the card's real face. `pre` = what shows before `flipAt` (default: the face). `backAt`: flips back face-down. */
type CS = { face: Face; pre?: Face; flipAt?: number; backAt?: number; show?: number; dim?: number; glow?: string };
const Card: React.FC<CS & { x: number; y: number; w?: number; h?: number }> = ({ x, y, w = 150, h = 210, face, pre, flipAt, backAt, show, dim, glow }) => {
  const f = useCurrentFrame();
  const p = flipAt === undefined ? 1 : ease(f, flipAt, 10);
  const p2 = backAt === undefined ? 0 : ease(f, backAt, 10);
  const sx = (flipAt === undefined ? 1 : Math.abs(1 - 2 * p)) * (backAt === undefined ? 1 : Math.abs(1 - 2 * p2));
  let shown: Face = flipAt === undefined || p >= 0.5 ? face : pre ?? face;
  if (backAt !== undefined && p2 >= 0.5) shown = 'D';
  const o = (show === undefined ? 1 : ease(f, show, 10)) * (dim === undefined ? 1 : dim);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `scaleX(${sx})`, filter: glow ? `drop-shadow(0 0 14px ${glow})` : undefined }}>
      <FaceView f={shown} w={w} h={h} />
    </div>
  );
};
const CardRow: React.FC<{ cards: CS[]; x: number; y: number; w?: number; h?: number; gap?: number }> = ({ cards, x, y, w = 150, h = 210, gap = 30 }) => (
  <>
    {cards.map((c, i) => (
      <Card key={i} x={x + i * (w + gap)} y={y} w={w} h={h} {...c} />
    ))}
  </>
);
const downs = (n: number): CS[] => range(n).map(() => ({ face: 'D' as Face }));
const F2 = (s: string): Face[] => s.split('').map((c) => c as Face);

/** Mini card chips from "RBD…" (R heart, B spade, D face-down). */
const Mini: React.FC<{ s: string; x?: number; y?: number; w?: number; h?: number; gap?: number; start?: (i: number) => number; glow?: string }> = ({ s, x, y, w = 44, h = 60, gap = 8, start, glow }) => {
  const n = s.length;
  const abs = x !== undefined;
  return (
    <div style={{ position: abs ? 'absolute' : 'relative', display: abs ? 'block' : 'inline-block', left: x, top: y, width: n * (w + gap) - gap, height: h, verticalAlign: 'middle', flexShrink: 0 }}>
      {F2(s).map((c, i) => (
        <Card key={i} x={i * (w + gap)} y={0} w={w} h={h} face={c} show={start ? start(i) : undefined} glow={glow} />
      ))}
    </div>
  );
};

// ---------- small UI pieces ----------
const TX: React.FC<{ x: number; y: number; at: number; tex: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x, y, at: a, tex, size = 56, color, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, a, 12), ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const LB: React.FC<{ x: number; y: number; at: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, at: a, size = 38, color = C.muted, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  return <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ whiteSpace: 'nowrap', ...fadeUp(f, a, 12) }}>{children}</Text>;
};
const Chip: React.FC<{ x: number; y: number; w: number; h?: number; at: number; bg?: string; color?: string; border?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, at: a, bg = C.violet, color = '#fff', border, size = 40, children, style }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center', background: bg, color, borderRadius: h ? 28 : 999, padding: h ? 0 : '6px 0', fontSize: size, fontWeight: 900, border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', transform: `scale(${Math.min(1.08, s)})`, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h: number; at: number; border?: string; bg?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, at: a, border = C.line, bg = C.card, children, style }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: bg, border: `6px solid ${border}`, borderRadius: 24, boxSizing: 'border-box', transform: `scale(${Math.min(1.05, s)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Arrow: React.FC<{ d: string; head: [number, number, number]; at: number; color?: string; w?: number }> = ({ d, head, at: a, color = C.ink, w = 8 }) => {
  const f = useCurrentFrame();
  const [hx, hy, ang] = head;
  return (
    <Stage>
      <g opacity={ease(f, a, 12)}>
        <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
        <polygon points="0,0 -30,-15 -30,15" fill={color} transform={`translate(${hx} ${hy}) rotate(${ang})`} />
      </g>
    </Stage>
  );
};
const CheckMark: React.FC<{ x: number; y: number; at: number; size?: number }> = ({ x, y, at: a, size = 70 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, opacity: ease(f, a, 8) }}>
      <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
};

const Coin: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <circle cx={32} cy={32} r={30} fill="#f5b83d" stroke="#c9891a" strokeWidth={4} />
    <circle cx={32} cy={32} r={21} fill="none" stroke="#c9891a" strokeWidth={2.5} strokeDasharray="4 4" />
    <text x={32} y={34} fontSize={34} fontWeight={900} fill="#8a5a00" textAnchor="middle" dominantBaseline="central" fontFamily="Nunito">½</text>
  </svg>
);

/** "Cards left" piles: ♥ r and ♠ b; the bigger pile is outlined green (Ann's guess); on a tie a coin sits between. */
const Piles: React.FC<{ x: number; y: number; r: number; b: number; at?: number; sc?: number; guess?: boolean }> = ({ x, y, r, b, at: a = 0, sc = 1, guess = true }) => {
  const f = useCurrentFrame();
  const w = 190 * sc;
  const h = 120 * sc;
  const gapx = 70 * sc;
  const one = (n: number, suit: 'R' | 'B', left: number) => {
    const big = guess && n > (suit === 'R' ? b : r);
    return (
      <div style={{ position: 'absolute', left, top: 0, width: w, height: h, background: C.card, borderRadius: 24 * sc, boxSizing: 'border-box', border: `${big ? 8 : 5}px solid ${big ? C.green : C.line}`, boxShadow: big ? '0 0 0 6px rgba(33,196,93,0.18)' : '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 * sc }}>
        <Suit f={suit} size={62 * sc} />
        <span style={{ fontSize: Math.max(48, 68 * sc), fontWeight: 900, color: C.ink, lineHeight: 1 }}>{n}</span>
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 2 * w + gapx, height: h, ...fadeUp(f, a, 10) }}>
      {one(r, 'R', 0)}
      {one(b, 'B', w + gapx)}
      {guess && r === b && (
        <div style={{ position: 'absolute', left: w + gapx / 2 - 30 * sc, top: h / 2 - 30 * sc, lineHeight: 0 }}>
          <Coin size={60 * sc} />
        </div>
      )}
    </div>
  );
};

/** Speech bubble centred on `cx`, pointer down. */
const Bubble: React.FC<{ cx: number; y: number; at: number; w?: number; h?: number; size?: number; children?: React.ReactNode }> = ({ cx, y, at: a, w = 300, h = 96, size = 46, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: h, transform: `scale(${Math.min(1.06, s)})`, transformOrigin: '50% 100%' }}>
      <div style={{ width: w, height: h, background: '#fff', border: `5px solid ${C.violet}`, borderRadius: 30, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: size, fontWeight: 900, color: C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.1)' }}>
        {children ?? (
          <>
            <Suit f="R" size={size} /> or <Suit f="B" size={size} /> ?
          </>
        )}
      </div>
      <div style={{ position: 'absolute', left: w / 2 - 15, top: h - 16, width: 30, height: 30, background: '#fff', borderRight: `5px solid ${C.violet}`, borderBottom: `5px solid ${C.violet}`, transform: 'rotate(45deg)' }} />
    </div>
  );
};

const CHOICES = ['\\dfrac72', '\\dfrac{19}{5}', '\\dfrac{41}{10}', '\\dfrac92', '\\dfrac{26}{5}'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlAt?: number }> = ({ x, y, start, hl, hlAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const on = hl === i && f >= hlAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', gap: 10, background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '6px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 34, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- gap graph ----------
const GX = (k: number) => 1060 + 120 * k;
const GY = (g: number) => 720 - 120 * g;
const PUR = C.violet;
const GRN = C.green;
const REDS = C.red;
const GAME_PATH = [0, 1, 2, 1, 0, 1, 0];
const GAME_COL = [PUR, REDS, GRN, GRN, PUR, GRN]; // step i = card i+1: tie up, wrong up, right down, right down, tie up, right down

const Gap: React.FC<{ gmax: number; axesAt: number; g0: number; g1: number; dotsAt?: number; segs?: { path: number[]; draw: number[]; colors: string[] }; hiAt?: number; ticks?: boolean; labels?: boolean }> = ({ gmax, axesAt, g0, g1, dotsAt, segs, hiAt, ticks = true, labels = true }) => {
  const f = useCurrentFrame();
  const ax = ease(f, axesAt, 14);
  return (
    <Stage>
      <g opacity={ax} fontFamily="Nunito">
        {range(gmax + 1).map((g) => (
          <g key={g}>
            <line x1={GX(0) - 20} x2={GX(6) + 20} y1={GY(g)} y2={GY(g)} stroke={g === 0 ? C.ink : C.line} strokeWidth={g === 0 ? 5 : 3} />
            <text x={GX(0) - 40} y={GY(g) + 17} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="end">{g}</text>
          </g>
        ))}
        {ticks && range(7).map((k) => (
          <text key={k} x={GX(k)} y={GY(0) + 62} fontSize={44} fontWeight={800} fill={C.muted} textAnchor="middle">{k}</text>
        ))}
        {labels && <text x={GX(3)} y={GY(0) + 112} fontSize={36} fontWeight={800} fill={C.muted} textAnchor="middle">cards flipped</text>}
        {labels && <text x={GX(0) - 40} y={GY(gmax) - 52} fontSize={40} fontWeight={900} fill={C.ink} textAnchor="end">gap</text>}
      </g>
      {segs && segs.path.slice(0, -1).map((g, i) => {
        const p = ease(f, segs.draw[i] ?? 1e9, 12);
        if (p <= 0) return null;
        const x1 = GX(i), y1 = GY(g), x2 = GX(i + 1), y2 = GY(segs.path[i + 1]);
        const hi = hiAt !== undefined && f >= hiAt && segs.colors[i] === GRN;
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={segs.colors[i]} strokeWidth={hi ? 22 : 14} strokeLinecap="round" />
            <circle cx={x1 + (x2 - x1) * p} cy={y1 + (y2 - y1) * p} r={13} fill={segs.colors[i]} />
          </g>
        );
      })}
      {dotsAt !== undefined && (
        <g opacity={ease(f, dotsAt, 10)} fontFamily="Nunito">
          <circle cx={GX(0)} cy={GY(g0)} r={17} fill={C.ink} />
          <circle cx={GX(6)} cy={GY(g1)} r={17} fill={C.ink} />
          {/* labels sit right under their dot (under the tick row when the dot is on the axis) */}
          <text x={GX(0)} y={GY(g0) + (g0 === 0 ? 112 : 62)} fontSize={38} fontWeight={900} fill={C.ink} textAnchor="middle">start</text>
          <text x={GX(6)} y={GY(g1) + (g1 === 0 ? 112 : 62)} fontSize={38} fontWeight={900} fill={C.ink} textAnchor="middle">end</text>
        </g>
      )}
    </Stage>
  );
};

// ---------- strip of six chances (solution 1) ----------
const SLOT_TEX = ['\\dfrac12', '\\dfrac35', '\\dfrac35', '\\dfrac{7}{10}', '\\dfrac{7}{10}', '1'];
const TENTHS = ['\\dfrac{5}{10}', '\\dfrac{6}{10}', '\\dfrac{6}{10}', '\\dfrac{7}{10}', '\\dfrac{7}{10}', '\\dfrac{10}{10}'];
const SX = (i: number) => 435 + 180 * i;
const SY = 690;
const Strip: React.FC<{ fill?: (number | null)[]; glow?: (number | null)[]; tenths?: (number | null)[]; plusAt?: number | null; totalAt?: number | null; labelsAt?: number }> = ({ fill = [], glow = [], tenths = [], plusAt = null, totalAt = null, labelsAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(6).map((i) => {
        const fa = fill[i] ?? null;
        const on = fa !== null && f >= fa;
        const g = glow[i] ?? null;
        const glowOn = g !== null && f >= g;
        const t = tenths[i] ?? null;
        const tp = t === null ? 0 : ease(f, t, 12);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: SX(i), top: SY - 44, width: 150, textAlign: 'center', fontSize: 32, fontWeight: 800, color: C.muted, opacity: ease(f, labelsAt, 10) }}>card {i + 1}</div>
            <div style={{ position: 'absolute', left: SX(i), top: SY, width: 150, height: 150, boxSizing: 'border-box', borderRadius: 24, background: on ? C.card : 'transparent', border: `${glowOn ? 8 : 5}px ${on ? 'solid' : 'dashed'} ${glowOn ? C.green : on ? C.violet : GREY}`, boxShadow: glowOn ? '0 0 0 6px rgba(33,196,93,0.2)' : on ? '0 4px 14px rgba(30,40,80,0.08)' : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: on ? `scale(${Math.min(1.06, pop(f, fa as number))})` : undefined, opacity: ease(f, labelsAt, 10) }}>
              {!on && <span style={{ fontSize: 56, fontWeight: 900, color: GREY }}>?</span>}
              {on && (
                <>
                  <div style={{ position: 'absolute', opacity: 1 - tp }}><Tex tex={SLOT_TEX[i]} size={46} /></div>
                  <div style={{ position: 'absolute', opacity: tp }}><Tex tex={TENTHS[i]} size={44} /></div>
                </>
              )}
            </div>
          </div>
        );
      })}
      {plusAt !== null && range(5).map((i) => (
        <div key={i} style={{ position: 'absolute', left: SX(i) + 150, top: SY + 45, width: 30, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.ink, ...fadeUp(f, plusAt + i * 3, 8) }}>+</div>
      ))}
      {totalAt !== null && (
        <div style={{ position: 'absolute', left: SX(5) + 170, top: SY + 30, fontSize: 40, fontWeight: 900, color: C.violet, lineHeight: 1.1, whiteSpace: 'nowrap', ...fadeUp(f, totalAt, 12) }}>= expected<br />total</div>
      )}
    </>
  );
};
const at85 = (s: Scene, i: number) => at(s, i, 0.85);
/** Moves a block of absolutely placed pieces down by `dy` (keeps the case panels clear of the chapter pill). */
const Shift: React.FC<{ dy: number; children: React.ReactNode }> = ({ dy, children }) => (
  <div style={{ position: 'absolute', left: 0, top: dy, width: 0, height: 0 }}>{children}</div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const seq = F2('RBBRBR');
  const fl = seq.map((_, i) => L(0, 0.08 + i * 0.1));
  const back = L(1, 0.0);
  const cards: CS[] = seq.map((c, i) => ({ face: c, pre: 'D', flipAt: fl[i], backAt: back }));
  let r = 3, b = 3;
  if (f < back) seq.forEach((c, i) => { if (f >= fl[i] + 5) { if (c === 'R') r--; else b--; } });
  return (
    <>
      <CardRow cards={cards} x={435} y={200} />
      <Piles x={735} y={500} r={r} b={b} guess={false} />
      <div style={{ position: 'absolute', left: 435, top: 640, width: 1050, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, 4) }}>cards left</div>
      <Bubble cx={510} y={78} at={L(1, 0.15)} />
      <Chip x={1530} y={112} w={330} h={84} at={L(1, 0.45)} bg={C.violetSoft} color={VIO_T} border={C.violet}>? right</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  // The full prompt is on screen from the scene's first frame; the sentence being read gets a soft violet highlight.
  const P: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
    const on = ease(f, L(from, 0), 8) * (1 - ease(f, L(to + 1, 0), 8));
    return <div style={{ margin: '0 -16px', padding: '4px 16px', borderRadius: 16, background: `rgba(123,97,255,${0.13 * on})`, boxShadow: `inset 6px 0 0 rgba(123,97,255,${on})` }}>{children}</div>;
  };
  const tie = f >= L(4, 0.1);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 1000, height: 520, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '24px 40px', display: 'flex', flexDirection: 'column', gap: 18, fontSize: 42, fontWeight: 700, lineHeight: 1.28 }}>
        <P from={1} to={1}>Six cards, 3 red and 3 black, are shuffled and turned over one at a time.</P>
        <P from={2} to={2}>Before each card, Ann guesses its color.</P>
        <P from={3} to={4}>She guesses the color with <Mark on={L(3, 0.4)}>more cards left</Mark>; on a tie she guesses at random.</P>
        <P from={5} to={5}>What is the <Mark on={L(5, 0.4)}>expected number</Mark> of correct guesses?</P>
      </div>
      <CardRow cards={downs(6)} x={1100} y={240} w={110} h={155} gap={20} />
      <Bubble cx={1155} y={116} at={L(2, 0.5)} w={260} h={92} size={42} />
      <div style={{ opacity: f >= L(4, 0) ? 0 : 1 }}>{f >= L(3, 0.1) && <Piles x={1100} y={440} r={2} b={3} sc={0.95} />}</div>
      {f >= L(4, 0) && <Piles x={1100} y={440} r={2} b={2} sc={0.95} at={L(4, 0.02)} />}
      <LB x={1100} y={590} at={L(3, 0.5)} size={36} color={C.muted} w={760}>{tie ? 'tie: coin flip' : 'more left: she picks that color'}</LB>
      <Chip x={1100} y={640} w={720} h={84} at={L(5, 0.3)} bg={C.violetSoft} color={VIO_T} border={C.violet}>expected # correct = ?</Chip>
      <ChoiceRow x={90} y={670} start={(i) => L(6, 0.4 + i * 0.1)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const games = ['RBBRBR', 'BRRBBR', 'BBRRBR'];
  return (
    <>
      {games.map((g, i) => (
        <div key={i} style={{ position: 'absolute', left: 100 + i * 50, top: 170 + i * 120, width: 520, height: 140, background: C.card, borderRadius: 24, border: `5px solid ${C.line}`, boxShadow: '0 6px 18px rgba(30,40,80,0.09)', opacity: 0.55 * ease(f, L(0, 0.05 + i * 0.1), 12), transform: `translateY(${(1 - ease(f, L(0, 0.05 + i * 0.1), 12)) * 24}px)` }}>
          <div style={{ position: 'absolute', left: 20, top: 6, fontSize: 30, fontWeight: 900, color: C.muted }}>shuffle {i + 1}</div>
          <Mini s={g} x={20} y={56} w={56} h={76} gap={14} />
        </div>
      ))}
      <LB x={100} y={560} at={L(0, 0.55)} color={C.violet} size={46} w={800} weight={900}>average over many shuffles</LB>
      <LB x={100} y={625} at={L(0, 0.65)} color={C.ink} size={46} w={800} weight={900}>= expected</LB>
      <Chip x={1020} y={190} w={800} h={130} at={L(1, 0.3)} bg={C.green} size={46}>more left → guess it</Chip>
      <Chip x={1020} y={370} w={800} h={180} at={L(1, 0.65)} bg={C.card} color={C.ink} border={GREY} size={46}>
        <Coin size={72} /> tie → coin flip <Tex tex="\dfrac12" size={56} />
      </Chip>
    </>
  );
};

const makePause = (prompt: string[], choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt.map((p, i) => (
        <Text key={i} x={120} y={150 + i * 80} w={1200} size={54} weight={800} style={fadeUp(f, 6 + i * 8)}>{p}</Text>
      ))}
      <CardRow cards={downs(6)} x={120} y={440} w={110} h={155} gap={20} />
      {choices && <ChoiceRow x={90} y={680} start={() => 24} />}
      <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
    </>
  );
};

// ---- solution 1 ----
const Sol1Idea: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <CardRow cards={downs(6)} x={435} y={200} />
      <LB x={435} y={440} at={L(0, 0.4)} size={46} color={C.ink} w={1050} align="center" weight={900}>chance each guess is right</LB>
      <LB x={435} y={510} at={L(1, 0.3)} size={46} color={GREEN_T} w={1050} align="center" weight={900}>each right guess counts 1</LB>
      <Strip labelsAt={L(0, 0.3)} plusAt={L(1, 0.2)} totalAt={L(1, 0.6)} />
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

const Sol1Early: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const out = 1 - ease(f, L(2, 0), 10);
  const r1 = f < L(1, 0.12) ? 3 : 2;
  const rowPiles = (y: number, mini: string, p: string, r: number, b: number, res: string, a: number, n: number) => (
    <>
      <Mini s={mini} x={100} y={y + 20} w={62} h={86} gap={12} start={() => a} />
      <TX x={400} y={y} at={a + 6} tex={p} size={52} />
      <Piles x={620} y={y + 18} r={r} b={b} sc={0.75} at={a + 14} />
      <TX x={1040} y={y} at={a + 24} tex={res} size={52} color={GREEN_T} />
      <LB x={100} y={y + 112} at={a} size={32} w={290}>{n === 0 ? 'first two differ' : 'first two match'}</LB>
    </>
  );
  return (
    <>
      <Shift dy={70}>
      <div style={{ opacity: out }}>
        <CardRow cards={[{ face: 'R', pre: 'D', flipAt: L(1, 0.05) }, ...downs(5)]} x={100} y={115} w={70} h={98} gap={14} />
        <Piles x={100} y={270} r={r1} b={3} />
        <div style={{ opacity: 1 - ease(f, L(1, 0), 8) }}>
          <LB x={640} y={270} at={L(0, 0.3)} size={44} color={C.ink} w={600} weight={900}>a tie: coin flip</LB>
          <TX x={640} y={335} at={L(0, 0.55)} tex="\dfrac12" size={56} color={GREEN_T} />
        </div>
        <div style={fadeUp(f, L(1, 0.4))}>
          <LB x={640} y={270} at={L(1, 0.4)} size={44} color={C.ink} w={600} weight={900}>3 of 5 cards left</LB>
          <TX x={640} y={335} at={L(1, 0.65)} tex="\dfrac35" size={56} color={GREEN_T} />
        </div>
      </div>
      {f >= L(2, 0) && (
        <>
          {rowPiles(110, 'RB', '\\dfrac35', 2, 2, '\\dfrac12', L(2, 0.1), 0)}
          {f >= L(3, 0) && rowPiles(270, 'RR', '\\dfrac25', 1, 3, '\\dfrac34', L(3, 0.05), 1)}
          <TX x={1230} y={130} at={L(4, 0.15)} tex="\dfrac35\cdot\dfrac12+\dfrac25\cdot\dfrac34" size={52} />
          <TX x={1230} y={300} at={L(5, 0.1)} tex="=\dfrac3{10}+\dfrac3{10}=\dfrac35" size={52} />
        </>
      )}
      </Shift>
      <Strip labelsAt={0} plusAt={0} totalAt={0} fill={[at85(s, 0), at85(s, 1), at85(s, 5), null, null, null]} />
    </>
  );
};

const Sol1Late: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const g1 = 1 - ease(f, L(5, 0), 10);
  return (
    <>
      <Shift dy={60}>
      <div style={{ opacity: g1 }}>
        <Mini s="DDD" x={100} y={110} w={70} h={98} gap={14} start={() => 4} />
        <LB x={350} y={135} at={L(0, 0.35)} size={44} color={C.ink} w={900} weight={900}>3 left: odd, so no tie</LB>
        <Mini s="RRR" x={100} y={270} w={62} h={86} gap={12} start={() => L(1, 0.05)} />
        <TX x={340} y={245} at={L(1, 0.4)} tex="\dfrac25\cdot\dfrac14=\dfrac1{10}" size={52} />
        <Piles x={1030} y={268} r={0} b={3} sc={0.75} at={L(2, 0.1)} />
        <LB x={1400} y={288} at={L(2, 0.5)} size={46} color={GREEN_T} w={420} weight={900}>sure: 1</LB>
        <Piles x={100} y={425} r={2} b={1} sc={0.75} at={L(3, 0.15)} />
        <LB x={470} y={445} at={L(3, 0.3)} size={40} color={C.ink} w={500} weight={900}>2 against 1</LB>
        <TX x={780} y={400} at={L(3, 0.65)} tex="\dfrac23" size={52} color={GREEN_T} />
        <TX x={1030} y={420} at={L(4, 0.2)} tex="\dfrac1{10}+\dfrac9{10}\cdot\dfrac23=\dfrac7{10}" size={52} />
      </div>
      {f >= L(5, 0) && (
        <>
          <Mini s="RB" x={100} y={135} w={70} h={98} gap={14} start={() => L(5, 0.1)} />
          <TX x={300} y={110} at={L(5, 0.2)} tex="\dfrac35" size={52} />
          <div style={{ position: 'absolute', left: 470, top: 145, lineHeight: 0, ...fadeUp(f, L(5, 0.35)) }}><Coin size={80} /></div>
          <LB x={570} y={160} at={L(5, 0.35)} size={44} color={C.ink} w={500} weight={900}>coin flip</LB>
          <Mini s="BB" x={100} y={295} w={70} h={98} gap={14} start={() => L(5, 0.55)} />
          <TX x={300} y={270} at={L(5, 0.65)} tex="\dfrac25" size={52} />
          <LB x={470} y={315} at={L(5, 0.8)} size={44} color={GREEN_T} w={500} weight={900}>sure: 1</LB>
          <TX x={1030} y={200} at={L(6, 0.15)} tex="\dfrac35\cdot\dfrac12+\dfrac25\cdot1=\dfrac7{10}" size={52} />
          <Mini s="D" x={100} y={470} w={70} h={98} gap={14} start={() => L(7, 0.05)} />
          <LB x={230} y={490} at={L(7, 0.3)} size={48} color={GREEN_T} w={500} weight={900}>sure: 1</LB>
        </>
      )}
      </Shift>
      <Strip labelsAt={0} plusAt={0} totalAt={0} fill={[0, 0, 0, at85(s, 4), at85(s, 6), at85(s, 7)]} />
    </>
  );
};

const Sol1Sum: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const chimeAt = Math.max(0, at(s, 2, 1) - 6);
  const glow = [0.12, 0.24, 0.36, 0.5, 0.64, 0.8].map((t) => L(0, t));
  const tenths = [0.05, 0.14, 0.23, 0.32, 0.41, 0.5].map((t) => L(1, t));
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 120, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, L(1, 0.55)) }}>
        <Tex tex="5+6+6+7+7+10" size={76} />
        <div style={fadeUp(f, L(1, 0.78))}><Tex tex="=41\text{ tenths}" size={76} color={VIO_T} /></div>
      </div>
      {f >= L(2, 0) && (
        <>
          <ChoiceRow x={90} y={470} start={(i) => L(2, 0.0 + i * 0.05)} hl={2} hlAt={at(s, 2, 0.8)} />
          <div style={{ position: 'absolute', left: 100, top: 235, width: 460, height: 210, borderRadius: 36, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', transform: `scale(${Math.min(1.06, pop(f, at(s, 2, 0.75)))})`, opacity: ease(f, at(s, 2, 0.75), 4) }}>
            <Tex tex="\dfrac{41}{10}" size={72} color="#fff" />
          </div>
          <CheckMark x={620} y={305} at={at(s, 2, 0.85)} size={90} />
          <Confetti x={330} y={340} start={chimeAt} seed={5} />
        </>
      )}
      <Chime at={chimeAt} />
      <Strip labelsAt={0} plusAt={0} totalAt={0} fill={[0, 0, 0, 0, 0, 0]} glow={glow} tenths={tenths} />
    </>
  );
};

// ---- solution 2 ----
const Sol2Gap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  // step i (card i+1): 0 tie up, 1 wrong up, 2 right down, 3 right down, 4 tie up, 5 right down
  const draw = [L(4, 0.55), L(4, 0.2), L(3, 0.45), L(5, 0.1), L(5, 0.3), L(5, 0.5)];
  const piles = 1 - ease(f, L(3, 0), 10);
  return (
    <>
      <Gap gmax={3} axesAt={L(0, 0.4)} g0={0} g1={0} dotsAt={L(1, 0.3)} segs={{ path: GAME_PATH, draw, colors: GAME_COL }} hiAt={L(6, 0.1)} />
      <div style={{ opacity: piles }}>
        <Piles x={80} y={125} r={3} b={3} at={L(0, 0.15)} sc={0.9} />
        <LB x={520} y={150} at={L(0, 0.5)} size={50} color={C.ink} w={500} weight={900}>gap = 0</LB>
      </div>
      <div style={{ position: 'absolute', left: 80, top: 125, display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, L(3, 0.1)) }}>
        <Mini s="RRBBBR" w={56} h={78} gap={10} />
      </div>
      <LB x={80} y={225} at={L(3, 0.2)} size={34} w={600}>an example game</LB>
      <Chip x={80} y={440} w={560} h={84} at={L(2, 0.35)} bg={C.violetSoft} color={VIO_T} border={C.violet} style={{ opacity: 1 - ease(f, L(6, 0.3), 8) }}>each flip: gap ± 1</Chip>
      <Chip x={80} y={440} w={820} h={90} at={L(6, 0.35)} bg={C.green} size={44}>3 untied guesses right, every game!</Chip>
      <Chip x={80} y={560} w={720} h={76} at={L(3, 0.3)} bg={C.card} color={GREEN_T} border={GRN} size={36}>right guess → gap goes DOWN</Chip>
      <Chip x={80} y={650} w={720} h={76} at={L(4, 0.1)} bg={C.card} color={C.red} border={REDS} size={36}>wrong guess → gap goes UP</Chip>
      <Chip x={80} y={740} w={720} h={76} at={L(4, 0.5)} bg={C.card} color={VIO_T} border={PUR} size={36}>tie → gap goes UP (0 to 1)</Chip>
      <div style={{ position: 'absolute', left: 1300, top: 170, display: 'flex', gap: 30, ...fadeUp(f, L(5, 0.55)) }}>
        <Tex tex="\uparrow 3" size={72} color={C.red} />
        <Tex tex="\downarrow 3" size={72} color={GREEN_T} />
      </div>
    </>
  );
};

const Sol2Ties: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const eq = 1 - ease(f, L(4, 0), 10);
  const vals: [number, string, number][] = [[0, '1', L(1, 0.05)], [2, '\\dfrac35', L(1, 0.45)], [4, '\\dfrac35', L(2, 0.05)]];
  return (
    <>
      <Gap gmax={0} axesAt={0} g0={0} g1={0} labels={false} />
      <Stage>
        {[0, 2, 4].map((k, i) => (
          <circle key={k} cx={GX(k)} cy={GY(0)} r={20} fill={PUR} opacity={ease(f, L(0, 0.35 + i * 0.12), 8)} />
        ))}
      </Stage>
      {vals.map(([k, t, a]) => (
        <TX key={k} x={GX(k) - 80} y={540} at={a} tex={t} size={52} color={VIO_T} style={{ width: 160, display: 'flex', justifyContent: 'center' }} />
      ))}
      <div style={{ opacity: eq }}>
        <Mini s="DDDDDD" x={80} y={130} w={70} h={98} gap={14} />
        {[0, 2, 4].map((k, i) => (
          <div key={k} style={{ position: 'absolute', left: 80 + k * 84 - 6, top: 124, width: 82, height: 110, borderRadius: 16, border: `6px solid ${PUR}`, boxSizing: 'border-box', opacity: ease(f, L(0, 0.35 + i * 0.12), 8) }} />
        ))}
        <LB x={80} y={250} at={L(0, 0.6)} size={40} color={VIO_T} w={800} weight={900}>tie spots: before cards 1, 3, 5</LB>
        <TX x={80} y={305} at={L(2, 0.5)} tex="1+\dfrac35+\dfrac35=\dfrac{11}{5}" size={52} />
        <TX x={80} y={455} at={L(3, 0.1)} tex="\dfrac12\cdot\dfrac{11}{5}=\dfrac{11}{10}" size={52} />
        <TX x={80} y={600} at={L(3, 0.45)} tex="3+\dfrac{11}{10}=\dfrac{41}{10}" size={52} color={GREEN_T} />
        <CheckMark x={700} y={625} at={L(3, 0.85)} size={70} />
      </div>
      <Box x={60} y={200} w={440} h={330} at={L(4, 0.05)} border={GREEN_T} style={{ flexDirection: 'column' }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: GREEN_T }}>Card by card</div>
        <div style={{ fontSize: 44, fontWeight: 800 }}>always works</div>
      </Box>
      <Box x={520} y={200} w={440} h={330} at={L(4, 0.45)} border={PUR} style={{ flexDirection: 'column' }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: VIO_T }}>The gap</div>
        <div style={{ fontSize: 40, fontWeight: 800, textAlign: 'center', lineHeight: 1.2 }}>each step changes<br />a count by 1</div>
      </Box>
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; at: number; letter: string; tex: string; title: string; children?: React.ReactNode }> = ({ x, y, w, h, at: a, letter, tex, title, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, boxSizing: 'border-box', padding: '10px 28px', transform: `scale(${Math.min(1.04, s)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, height: 120 }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <Tex tex={tex} size={48} />
        <div style={{ fontSize: 34, fontWeight: 800, color: C.red, whiteSpace: 'nowrap' }}>{title}</div>
      </div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const W = 890, H = 350;
  const cross = ease(f, L(4, 0.25), 10);
  return (
    <>
      <TrapCard x={60} y={100} w={W} h={H} at={L(0, 0.02)} letter="A" tex="\dfrac72" title="only the first tie">
        <TX x={28} y={150} at={L(0, 0.5)} tex="3+\dfrac12=\dfrac72" size={52} />
      </TrapCard>
      <TrapCard x={970} y={100} w={W} h={H} at={L(1, 0.02)} letter="B" tex="\dfrac{19}{5}" title="missed a later tie">
        <TX x={28} y={150} at={L(1, 0.5)} tex="3+\dfrac45=\dfrac{19}{5}" size={52} />
      </TrapCard>
      <TrapCard x={60} y={470} w={W} h={H} at={L(2, 0.02)} letter="D" tex="\dfrac92" title="all ties counted as sure">
        <TX x={28} y={150} at={L(2, 0.5)} tex="3+\dfrac32=\dfrac92" size={52} />
      </TrapCard>
      <TrapCard x={970} y={470} w={W} h={H} at={L(3, 0.02)} letter="E" tex="\dfrac{26}{5}" title="every tie counted right">
        <div style={{ position: 'absolute', left: 28, top: 145, display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, L(3, 0.5)) }}>
          <Tex tex="3+" size={52} />
          <div style={{ position: 'relative' }}>
            <Tex tex="\dfrac{11}{5}" size={52} color={cross > 0 ? C.muted : undefined} />
            {cross > 0 && <svg width={110} height={120} viewBox="0 0 110 120" style={{ position: 'absolute', left: -6, top: 0 }}><line x1={10} y1={108} x2={10 + 86 * cross} y2={108 - 96 * cross} stroke={C.red} strokeWidth={9} strokeLinecap="round" /></svg>}
          </div>
          <div style={{ opacity: ease(f, L(4, 0.5), 10) }}>
            <Tex tex="\to\dfrac{11}{10}" size={52} color={GREEN_T} />
          </div>
        </div>
        {f >= L(4, 0.1) && (
          <div style={{ position: 'absolute', left: 28, top: 270, display: 'flex', alignItems: 'center', gap: 14, fontSize: 38, fontWeight: 900, color: GREEN_T, opacity: ease(f, L(4, 0.1), 10) }}>
            <Coin size={54} /> only half count
          </div>
        )}
      </TrapCard>
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Text x={200} y={130} w={1500} size={60} weight={900} color={C.violet} style={fadeUp(f, 4)}>Your turn: a variant</Text>
      <CardRow cards={downs(6).map((c, i) => ({ ...c, show: L(0, 0.2 + i * 0.07) }))} x={435} y={230} />
      <Piles x={735} y={500} r={2} b={4} at={L(0, 0.5)} />
      <LB x={435} y={640} at={L(0, 0.6)} size={40} w={1050} align="center">same rule: guess the color with more left</LB>
      <Chip x={600} y={705} w={720} h={90} at={L(1, 0.3)} bg={C.violetSoft} color={VIO_T} border={C.violet}>expected # correct = ?</Chip>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const chimeAt = Math.max(0, at(s, 5, 1) - 6);
  const chart = 1 - ease(f, at(s, 5, 0.5), 8); // the chart fades before the answer box takes its place
  return (
    <>
      <div style={{ opacity: chart }}>
        <Gap gmax={4} axesAt={0} g0={2} g1={0} dotsAt={L(0, 0.35)} />
        <div style={{ position: 'absolute', left: 1180, top: 130, ...fadeUp(f, L(0, 0.7)) }}>
          <Tex tex="6\text{ moves: }\downarrow4,\ \uparrow2" size={52} />
        </div>
      </div>
      <Shift dy={30}>
      <Chip x={80} y={100} w={640} h={70} at={L(1, 0.25)} bg={C.green} size={40}>4 untied guesses right</Chip>
      <LB x={80} y={205} at={L(1, 0.65)} size={38} color={C.muted} w={300}>a tie needs</LB>
      <Piles x={300} y={190} r={2} b={2} sc={0.6} at={L(1, 0.6)} guess={false} />
      <LB x={585} y={200} at={L(1, 0.8)} size={38} color={C.muted} w={60}>or</LB>
      <Piles x={640} y={190} r={1} b={1} sc={0.6} at={L(1, 0.85)} guess={false} />
      <Mini s="BB" x={80} y={305} w={56} h={78} gap={10} start={() => L(2, 0.1)} />
      <TX x={240} y={280} at={L(2, 0.35)} tex="\dfrac46\cdot\dfrac35=\dfrac25" size={48} />
      <Mini s="RB" x={80} y={440} w={56} h={78} gap={10} start={() => L(3, 0.1)} />
      <TX x={240} y={415} at={L(3, 0.4)} tex="\dfrac{8}{15}" size={48} />
      <LB x={380} y={470} at={L(3, 0.5)} size={34} w={560} color={C.muted}>last two: one of each</LB>
      <TX x={80} y={550} at={L(4, 0.25)} tex="\dfrac25+\dfrac8{15}=\dfrac{14}{15}" size={48} />
      <TX x={80} y={685} at={L(5, 0.12)} tex="\dfrac12\cdot\dfrac{14}{15}=\dfrac7{15}" size={48} />
      </Shift>
      {f >= at(s, 5, 0.65) && (
        <div style={{ position: 'absolute', left: 1120, top: 320, width: 640, height: 230, borderRadius: 36, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', transform: `scale(${Math.min(1.06, pop(f, at(s, 5, 0.65)))})` }}>
          <Tex tex="4+\dfrac7{15}=\dfrac{67}{15}" size={60} color="#fff" />
        </div>
      )}
      <Chime at={chimeAt} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const gone = ease(f, at(s, 2, 0), 6);
  return (
    <>
      <div style={{ opacity: 1 - gone }}>
        <Gap gmax={3} axesAt={0} g0={0} g1={0} dotsAt={4} segs={{ path: GAME_PATH, draw: [8, 14, 20, 26, 32, 38], colors: GAME_COL }} />
        <Text x={80} y={190} w={900} size={56} weight={900} color={C.ink} style={fadeUp(f, L(0, 0.2))}>Each step moves a count by 1: track it.</Text>
        <Text x={80} y={430} w={900} size={56} weight={900} color={VIO_T} style={fadeUp(f, L(1, 0.2))}>start = end</Text>
        <div style={{ position: 'absolute', left: 80, top: 520, ...fadeUp(f, L(1, 0.45)) }}>
          <Tex tex="\uparrow\ =\ \downarrow" size={96} color={GREEN_T} />
        </div>
      </div>
      <SignOff start={at(s, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(['3 red and 3 black cards.', 'Guess the color with more left.', 'Expected number right?'], true),
  'sol1-idea': Sol1Idea,
  'sol1-early': Sol1Early,
  'sol1-late': Sol1Late,
  'sol1-sum': Sol1Sum,
  'sol2-gap': Sol2Gap,
  'sol2-ties': Sol2Ties,
  traps: Traps,
  variant: Variant,
  try2: makePause(['2 red and 4 black cards.', 'Same guessing rule.', 'Expected number right?'], false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): six cards, the first two face up (heart, spade), the rest face down, "heart or spade?" over card 3. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span style={{ color: '#ef4343' }}>9/2?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      {(['R', 'B', 'D', 'D', 'D', 'D'] as Face[]).map((c, i) => (
        <Card key={i} x={12 + i * 106} y={250} w={100} h={140} face={c} />
      ))}
      <Bubble cx={274} y={100} at={-20} w={330} h={120} size={64} />
    </div>
  </ThumbFrame>
);

export type { Scene };

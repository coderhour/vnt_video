import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Answer, Mark, Text } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-last-red-card-stop';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = '#ef4343';
const BLUE = '#3b82f6';
const GRN = '#21c45d';
const VIO_T = '#5b3fe0';
const GREEN_T = '#119c47';
const GREY = '#b5bac6';
const INK = '#333333';
const NEVER = 1e9;

// ---------- cards ----------
type Face = 'R' | 'B' | 'G' | 'S' | 'D';
const FILL: Record<string, string> = { R: RED, B: BLUE, G: GRN, S: BLUE };
const LET: Record<string, string> = { R: 'R', B: 'B', G: 'G' };

const FaceView: React.FC<{ f: Face; w: number; h: number }> = ({ f, w, h }) => {
  const r = w * 0.14;
  if (f === 'D') {
    const p = w * 0.07;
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
    <div style={{ width: w, height: h, borderRadius: r, boxSizing: 'border-box', background: FILL[f], border: `${Math.max(2, w * 0.03)}px solid rgba(255,255,255,0.9)`, boxShadow: '0 0 0 2px rgba(30,40,80,0.35), 0 4px 10px rgba(30,40,80,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: w * 0.5, lineHeight: 1 }}>
      {f === 'S' ? '★' : LET[f]}
    </div>
  );
};

/** A card centred on (x, y). Flip from `pre` at flipAt; fade in at `show`, out at `offAt`; dim to `dimTo` at `dimAt`;
 * dashed purple "left in the box" look from `dashAt`; dark ring from `ringAt`; move to `mv.to` at `mv.at`. */
type CP = {
  face: Face; pre?: Face; flipAt?: number; show?: number; offAt?: number; dimAt?: number; dimTo?: number; dashAt?: number;
  ringAt?: number; ring?: string; mv?: { to: [number, number]; at: number; dur?: number }; rot?: number; glowAt?: number; glow?: string;
};
const Card: React.FC<CP & { x: number; y: number; w?: number; h?: number }> = ({ x, y, w = 130, h = 180, face, pre, flipAt, show, offAt, dimAt, dimTo = 0.35, dashAt, ringAt, ring = INK, mv, rot = 0, glowAt, glow = GRN }) => {
  const f = useCurrentFrame();
  const p = flipAt === undefined ? 1 : ease(f, flipAt, 10);
  const sx = flipAt === undefined ? 1 : Math.abs(1 - 2 * p);
  const shown: Face = flipAt === undefined || p >= 0.5 ? face : pre ?? 'D';
  let o = (show === undefined ? 1 : ease(f, show, 10)) * (offAt === undefined ? 1 : 1 - ease(f, offAt, 10));
  if (dimAt !== undefined) o *= 1 - ease(f, dimAt, 10) * (1 - dimTo);
  const dashed = dashAt !== undefined && f >= dashAt;
  if (dashed) o *= 1 - ease(f, dashAt!, 10) * 0.45;
  if (o <= 0.01) return null;
  const m = mv ? ease(f, mv.at, mv.dur ?? 18) : 0;
  const cx = mv ? x + (mv.to[0] - x) * m : x;
  const cy = mv ? y + (mv.to[1] - y) * m : y;
  const ringOn = ringAt !== undefined && f >= ringAt;
  const glowOn = glowAt !== undefined && f >= glowAt;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, opacity: o, transform: `rotate(${rot}deg)`, filter: glowOn ? `drop-shadow(0 0 16px ${glow})` : undefined }}>
      <div style={{ width: w, height: h, transform: `scaleX(${sx})` }}>
        <FaceView f={shown} w={w} h={h} />
      </div>
      {dashed && <div style={{ position: 'absolute', inset: -8, border: `5px dashed ${C.violet}`, borderRadius: w * 0.2 }} />}
      {ringOn && <div style={{ position: 'absolute', inset: -9, border: `7px solid ${ring}`, borderRadius: w * 0.22, boxShadow: '0 0 0 3px #fff' }} />}
    </div>
  );
};

const BX = (k: number) => 480 + 160 * (k - 1); // big row: place k = 1..7
const SAMPLE: Face[] = ['R', 'R', 'B', 'R', 'R', 'B', 'B'];

/** Big row of seven cards; `fn(i)` adds per-card props. */
const BigRow: React.FC<{ faces: Face[]; fn?: (i: number) => Partial<CP>; y?: number }> = ({ faces, fn, y = 320 }) => (
  <>
    {faces.map((fc, i) => (
      <Card key={i} x={BX(i + 1)} y={y} face={fc} {...(fn ? fn(i) : {})} />
    ))}
  </>
);
const Nums: React.FC<{ at: number; greyAt?: number; n?: number }> = ({ at: a, greyAt, n = 7 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => {
        const grey = greyAt !== undefined && i < 3 ? 1 - ease(f, greyAt, 10) * 0.65 : 1;
        return <Text key={i} x={BX(i + 1)} y={450} w={100} size={48} weight={800} color={C.muted} align="center" style={{ opacity: ease(f, a, 10) * grey }}>{i + 1}</Text>;
      })}
    </>
  );
};

// ---------- small UI pieces ----------
const TX: React.FC<{ x: number; y: number; at: number; tex: string; size?: number; color?: string; offAt?: number; style?: React.CSSProperties }> = ({ x, y, at: a, tex, size = 56, color, offAt, style }) => {
  const f = useCurrentFrame();
  const o = offAt === undefined ? 1 : 1 - ease(f, offAt, 8);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, a, 12), opacity: ease(f, a, 12) * o, ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
/** A row of Tex pieces, each fading in at its own frame. */
const TexRow: React.FC<{ x: number; y: number; parts: { tex: string; at: number; color?: string }[]; size?: number; offAt?: number; gap?: number; center?: boolean }> = ({ x, y, parts, size = 56, offAt, gap = 18, center }) => {
  const f = useCurrentFrame();
  const o = offAt === undefined ? 1 : 1 - ease(f, offAt, 8);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - 900 : x, top: y, width: center ? 1800 : undefined, display: 'flex', alignItems: 'center', justifyContent: center ? 'center' : 'flex-start', gap, whiteSpace: 'nowrap', opacity: o }}>
      {parts.map((p, i) => (
        <span key={i} style={fadeUp(f, p.at, 10)}>
          <Tex tex={p.tex} size={size} color={p.color} />
        </span>
      ))}
    </div>
  );
};
const LB: React.FC<{ x: number; y: number; at: number; offAt?: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, at: a, offAt, size = 40, color = C.muted, w = 700, align = 'center', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (offAt === undefined ? 1 : 1 - ease(f, offAt, 8));
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, lineHeight: 1.3, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; w: number; h?: number; at: number; offAt?: number; bg?: string; color?: string; border?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h = 84, at: a, offAt, bg = C.violet, color = '#fff', border, size = 42, children, style }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  const o = offAt === undefined ? 1 : 1 - ease(f, offAt, 8);
  if (f < a || o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center', background: bg, color, borderRadius: 28, fontSize: size, fontWeight: 900, border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', transform: `scale(${Math.min(1.06, s)})`, whiteSpace: 'nowrap', opacity: o, ...style }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Ticks: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at: a }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - 25, top: y - 25, width: 50, height: 50, opacity: ease(f, a, 8), transform: `scale(${pop(f, a)})` }}>
      <svg width={50} height={50} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
};
const Arrow: React.FC<{ d: string; head: [number, number, number]; at: number; color?: string; w?: number }> = ({ d, head, at: a, color = INK, w = 8 }) => {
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
/** Fades its children in at `a` and out at `b`. */
const Win: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Pulse = (f: number, a: number) => 1 + 0.09 * Math.max(0, Math.sin(((f - a) / 14) * Math.PI)) * (f >= a && f < a + 14 ? 1 : 0);

const CHOICES = ['\\dfrac{24}{5}', '\\dfrac{28}{5}', '6', '\\dfrac{32}{5}', '\\dfrac{34}{5}'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', gap: 10, background: C.card, borderRadius: 18, padding: '6px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Pulse(f, start(i))})` }}>
          <span style={{ color: C.muted, fontSize: 34, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={52} />
        </div>
      ))}
    </div>
  );
};

// ---------- the 35-pattern wall ----------
const combos = (n: number, b: number): number[][] => {
  const out: number[][] = [];
  const go = (start: number, cur: number[]) => {
    if (cur.length === b) { out.push([...cur]); return; }
    for (let i = start; i < n; i++) go(i + 1, [...cur, i]);
  };
  go(0, []);
  return out;
};
/** Rows for "stop at k": the first k-1 places hold 3 reds and k-4 blues in every way; place k is the last red; the rest blue. */
const stopRows = (k: number): string[] =>
  combos(k - 1, k - 4).map((bl) => range(k - 1).map((i) => (bl.includes(i) ? 'B' : 'R')).join('') + 'R' + 'B'.repeat(7 - k));
const COLS: { k: number; x: number; from: number; n: number }[] = [
  { k: 4, x: 140, from: 0, n: 1 },
  { k: 5, x: 440, from: 0, n: 4 },
  { k: 6, x: 740, from: 0, n: 10 },
  { k: 7, x: 1040, from: 0, n: 10 },
  { k: 7, x: 1270, from: 10, n: 10 },
];
const MINI_W = 22, MINI_H = 30, MINI_P = 26, ROW_P = 42, ROW_Y0 = 220;

const MiniRow: React.FC<{ s: string; x: number; y: number; at: number; w?: number; h?: number; p?: number; ring?: boolean }> = ({ s, x, y, at: a, w = MINI_W, h = MINI_H, p = MINI_P, ring = true }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 8);
  if (o <= 0.01) return null;
  const last = s.lastIndexOf('R');
  return (
    <div style={{ position: 'absolute', left: x, top: y - h / 2, opacity: o, transform: `translateY(${(1 - o) * 10}px)` }}>
      {s.split('').map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: i * p, top: 0, width: w, height: h, borderRadius: 5, background: FILL[c], opacity: ring && i > last ? 0.3 : 1, boxSizing: 'border-box', border: ring && i === last ? '4px solid #1b1b1b' : '1px solid rgba(255,255,255,0.8)', color: '#fff', fontSize: 16, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {c}
        </div>
      ))}
    </div>
  );
};
const Wall: React.FC<{ appear: (k: number, j: number) => number; headers?: boolean; headersAt?: number }> = ({ appear, headers = true, headersAt = -100 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {headers &&
        [4, 5, 6, 7].map((k) => {
          const cx = k === 7 ? 1244 : [229, 529, 829][k - 4];
          return (
            <div key={k} style={{ position: 'absolute', left: cx - 160, top: 150, width: 320, textAlign: 'center', fontSize: 40, fontWeight: 900, color: k === 7 ? VIO_T : C.ink, ...fadeUp(f, headersAt + (k - 4) * 4, 14) }}>
              stop at {k}
            </div>
          );
        })}
      {COLS.map((c) => {
        const rows = stopRows(c.k).slice(c.from, c.from + c.n);
        return rows.map((s, j) => <MiniRow key={`${c.k}-${c.from}-${j}`} s={s} x={c.x} y={ROW_Y0 + ROW_P * j} at={appear(c.k, c.from + j)} />);
      })}
    </>
  );
};
const COUNT_AT = (k: number) => [1, 4, 10, 20][k - 4];

/** A strip of `n` slots; cx(i) = slot centre. */
const SX = (i: number) => 170 + 80 * i;
const Slots: React.FC<{ n: number; y: number; at: number; offAt?: number }> = ({ n, y, at: a, offAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (offAt === undefined ? 1 : 1 - ease(f, offAt, 8));
  return (
    <>
      {range(n).map((i) => (
        <div key={i} style={{ position: 'absolute', left: SX(i) - 38, top: y - 50, width: 76, height: 100, borderRadius: 12, border: `4px dashed ${GREY}`, boxSizing: 'border-box', opacity: o }} />
      ))}
    </>
  );
};
const SW = 66, SH = 88;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Stage>
        <g>
          <polygon points="150,330 560,330 540,590 170,590" fill="#d9b38c" stroke="#a67c52" strokeWidth={6} strokeLinejoin="round" />
          <polygon points="150,330 90,250 250,250 300,330" fill="#e7c9a4" stroke="#a67c52" strokeWidth={6} strokeLinejoin="round" />
          <polygon points="560,330 620,250 460,250 410,330" fill="#e7c9a4" stroke="#a67c52" strokeWidth={6} strokeLinejoin="round" />
          <rect x={250} y={420} width={150} height={44} rx={10} fill="#f6e8d3" stroke="#a67c52" strokeWidth={4} />
        </g>
      </Stage>
      {range(7).map((i) => (
        <Card key={i} x={700 + i * 150} y={400 + (i - 3) * (i - 3) * 9} w={120} h={166} face={i === 2 ? 'R' : 'D'} pre="D" flipAt={i === 2 ? L(1, 0.3) : undefined} rot={(i - 3) * 7} />
      ))}
      <Chip x={130} y={650} w={600} at={L(0, 0.18)} bg={C.card} color={INK} border={RED} style={{ justifyContent: 'flex-end', paddingRight: 70 }}>4 red</Chip>
      {range(4).map((i) => (
        <Card key={i} x={175 + i * 62} y={692} w={48} h={66} face="R" show={L(0, 0.18)} />
      ))}
      <Chip x={780} y={650} w={340} at={L(0, 0.68)} bg={C.card} color={INK} border={C.violet}>7 cards</Chip>
      <Chip x={1200} y={650} w={420} at={L(1, 0.7)} bg={C.violetSoft} color={VIO_T} border={C.violet}>flips: ?</Chip>
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 120, width: 1760, height: 350, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '34px 54px', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
        A box holds <Mark on={L(0, 0.45)}>4 red cards and 3 blue cards</Mark>, shuffled into a random order. The cards are turned over <Mark on={L(1, 0.4)}>one at a time</Mark>, and the process stops <Mark on={L(2, 0.35)}>as soon as all 4 red cards</Mark> have been turned over. What is the <Mark on={L(3, 0.35)}>expected number</Mark> of cards turned over?
      </div>
      <ChoiceRow x={90} y={560} start={(i) => (i < 3 ? L(4, 0.1 + i * 0.28) : L(5, 0.1 + (i - 3) * 0.4))} />
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const fl = [0.22, 0.32, 0.42, 0.52, 0.62].map((t) => L(1, t));
  let reds = 0;
  fl.forEach((a, i) => { if (f >= a + 5 && SAMPLE[i] === 'R') reds++; });
  const bar = ease(f, L(1, 0.76), 12);
  return (
    <>
      <BigRow faces={SAMPLE} fn={(i) => (i < 5 ? { pre: 'D', flipAt: fl[i] } : { face: 'D' })} />
      <Nums at={0} />
      <Chip x={480} y={130} w={520} at={L(0, 0.15)} offAt={L(1, 0)} bg={C.card} color={INK} border={C.primary}>Hi, I'm Vantee.</Chip>
      <Chip x={480} y={530} w={430} at={L(1, 0.2)} offAt={L(2, 0)} bg={C.card} color={INK} border={RED} size={44}>reds out: {reds}</Chip>
      <div style={{ position: 'absolute', left: 1196, top: 200, width: 10, height: 250 * bar, background: RED, borderRadius: 5, opacity: 1 - ease(f, L(2, 0), 8) }} />
      <Chip x={1080} y={530} w={240} at={L(1, 0.8)} offAt={L(2, 0)} bg={RED} size={44}>5 cards</Chip>
      <LB x={460} y={600} at={L(2, 0.05)} w={1000} size={52} color={INK} weight={900}>expected number = the average stop</LB>
      <LB x={460} y={670} at={L(2, 0.35)} w={1000} size={42}>over many, many shuffles</LB>
      {['5', '7', '6', '…'].map((t, i) => (
        <Chip key={i} x={640 + i * 180} y={740} w={140} h={80} at={L(2, 0.5 + i * 0.1)} bg="#eceef4" color={C.muted} size={48}>{t}</Chip>
      ))}
    </>
  );
};

const makePause = (prompt: string[], choices: boolean, n: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt.map((p, i) => (
        <Text key={i} x={120} y={140 + i * 80} w={1150} size={54} weight={800} style={fadeUp(f, 6 + i * 8)}>{p}</Text>
      ))}
      {range(n).map((i) => (
        <Card key={i} x={170 + i * (n === 7 ? 130 : 120)} y={500} w={100} h={140} face="D" />
      ))}
      {choices && <ChoiceRow x={90} y={700} start={() => 24} />}
      <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
    </>
  );
};

// ---- solution 1 ----
const Sol1Spots: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <BigRow faces={SAMPLE} fn={(i) => ({ ...(i === 4 ? { ringAt: L(0, 0.35) } : {}), ...(i < 3 ? { dimAt: L(1, 0.15) } : {}) })} />
      <Nums at={0} greyAt={L(1, 0.15)} />
      <LB x={1120 - 300} y={165} at={L(0, 0.4)} offAt={L(1, 0)} w={600} size={46} color={INK} weight={900}>last red = stop</LB>
      <LB x={BX(4) - 140} y={520} at={L(1, 0.55)} w={280} size={44} color={GREEN_T}>earliest</LB>
      <LB x={BX(7) - 140} y={520} at={L(1, 0.85)} w={280} size={44} color={VIO_T}>latest</LB>
      <Wall appear={() => NEVER} headersAt={L(2, 0.3)} />
      <LB x={460} y={600} at={L(2, 0.75)} w={1000} size={46} color={VIO_T}>every color pattern: equally likely</LB>
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const st5 = [0.3, 0.45, 0.6, 0.75].map((t) => L(1, t));
  const idx5 = st5.filter((a) => f >= a).length - 1;
  const appear = (k: number, j: number) => {
    if (k === 4) return L(0, 0.55);
    if (k === 5) return st5[j];
    if (k === 6) return L(3, 0.6 + j * 0.03);
    return L(5, 0.6 + j * 0.017);
  };
  const cnt = (k: number) => [L(0, 0.9), L(1, 0.95), L(3, 0.95), L(5, 0.95)][k - 4];
  const drop = (a: number) => (1 - ease(f, a, 12)) * -120;
  return (
    <>
      <Wall appear={appear} headersAt={-100} />
      {[4, 5, 6, 7].map((k) => (
        <LB key={k} x={1500} y={230 + (k - 4) * 90} at={cnt(k)} w={380} align="left" size={50} color={INK} weight={900}>
          stop {k}: <span style={{ color: VIO_T }}>{COUNT_AT(k)}</span>
        </LB>
      ))}
      {/* L1: red at place 5 fixed, one blue steps through places 1 to 4 */}
      <Win a={L(1, 0.2)} b={L(2, 0)}>
        <Slots n={5} y={760} at={0} />
        {range(4).map((i) => <Card key={i} x={SX(i)} y={760} w={SW} h={SH} face={i === idx5 ? 'B' : 'R'} />)}
        <Card x={SX(4)} y={760} w={SW} h={SH} face="R" ringAt={0} />
        <LB x={140} y={648} at={0} w={500} size={36} align="left">last red at place 5</LB>
      </Win>
      {/* L2-L3: five spots, two blues, then 20 / 2 */}
      <Win a={L(2, 0)} b={L(4, 0)}>
        <Slots n={5} y={760} at={0} />
        {range(5).map((i) => {
          const b1 = i === 1, b2 = i === 3;
          const a = b1 ? L(2, 0.4) : L(2, 0.7);
          return (
            <Card key={i} x={SX(i)} y={760 + (b1 || b2 ? drop(a) : 0)} w={SW} h={SH} face={b1 || b2 ? 'B' : 'R'} show={b1 || b2 ? a : L(2, 0.2)} />
          );
        })}
        <Card x={SX(5)} y={760} w={SW} h={SH} face="R" ringAt={0} />
        <LB x={140} y={648} at={0} w={500} size={36} align="left">last red at place 6</LB>
      </Win>
      <TX x={800} y={690} at={L(3, 0.15)} offAt={L(4, 0)} tex="5\times4=20" />
      <TX x={800} y={770} at={L(3, 0.45)} offAt={L(4, 0)} tex="20\div2=10" />
      <Win a={L(3, 0.45)} b={L(4, 0)}>
        <Card x={1320} y={725} w={46} h={62} face="B" />
        <Card x={1440} y={725} w={46} h={62} face="B" />
        <div style={{ position: 'absolute', left: 1355, top: 700, width: 50, textAlign: 'center', fontSize: 40, fontWeight: 900 }}>⇄</div>
        <LB x={1200} y={775} at={0} w={360} size={36}>same pair</LB>
      </Win>
      {/* L4-L5: six spots, three blues, then 120 / 6 */}
      <Win a={L(4, 0)}>
        <Slots n={6} y={760} at={0} />
        {range(6).map((i) => {
          const bl = i === 0 || i === 2 || i === 4;
          const a = L(4, 0.35 + (i / 2) * 0.17);
          return <Card key={i} x={SX(i)} y={760 + (bl ? drop(a) : 0)} w={SW} h={SH} face={bl ? 'B' : 'R'} show={bl ? a : L(4, 0.2)} />;
        })}
        <Card x={SX(6)} y={760} w={SW} h={SH} face="R" ringAt={0} />
        <LB x={140} y={648} at={0} w={500} size={36} align="left">last red at place 7</LB>
      </Win>
      <TX x={800} y={690} at={L(5, 0.15)} tex="6\times5\times4=120" />
      <TX x={800} y={770} at={L(5, 0.5)} tex="120\div6=20" />
      <Win a={L(5, 0.5)}>
        {range(3).map((i) => <Card key={i} x={1480 + i * 56} y={725} w={42} h={56} face="B" />)}
        <LB x={1270} y={765} at={0} w={560} size={36}>3 blues: 6 orders, same trio</LB>
      </Win>
    </>
  );
};

const Sol1Avg: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const pulse = 0.5 + 0.5 * Math.sin(((f - L(1, 0)) / 12) * Math.PI);
  return (
    <>
      <Wall appear={() => -100} />
      <TX x={1490} y={220} at={L(0, 0.15)} tex="1+4+10+20" size={48} />
      <TX x={1490} y={300} at={L(0, 0.75)} tex="=35" size={64} color={VIO_T} />
      {f >= L(1, 0) && f < L(2, 0) && (
        <div style={{ position: 'absolute', left: 1020, top: 140, width: 450, height: 490, border: `7px solid ${C.violet}`, borderRadius: 24, opacity: 0.4 + 0.6 * pulse, boxSizing: 'border-box' }} />
      )}
      <TexRow x={140} y={690} offAt={L(3, 0)} size={56} parts={[
        { tex: '1\\times4', at: L(2, 0.4) }, { tex: '+4\\times5', at: L(2, 0.6) }, { tex: '+10\\times6', at: L(2, 0.75) }, { tex: '+20\\times7', at: L(2, 0.9) },
      ]} />
      <TexRow x={140} y={690} size={56} offAt={L(4, 0)} parts={[
        { tex: '4', at: L(3, 0.1) }, { tex: '+20', at: L(3, 0.35) }, { tex: '+60', at: L(3, 0.55) }, { tex: '+140', at: L(3, 0.7) }, { tex: '=224', at: L(3, 0.88), color: VIO_T },
      ]} />
      <TexRow x={140} y={680} size={60} parts={[
        { tex: '\\dfrac{224}{35}', at: L(4, 0.22) },
        { tex: '=\\dfrac{224\\div7}{35\\div7}', at: L(4, 0.5) },
        { tex: '=\\dfrac{32}{5}', at: L(4, 0.82), color: GREEN_T },
      ]} />
      <Answer x={1690} y={600} value="D" start={L(5, 0.35)} chime={CHIME} />
      <TX x={1560} y={735} at={L(5, 0.7)} tex="=6.4" size={64} color={GREEN_T} />
    </>
  );
};

// ---- solution 2 ----
const Sol2Left: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <BigRow faces={SAMPLE} fn={(i) => (i < 5 ? { dimAt: L(0, 0.45) } : { dashAt: L(0, 0.5) })} />
      <Nums at={0} />
      <LB x={BX(6) + 80 - 250} y={520} at={L(0, 0.55)} w={500} size={42} color={VIO_T}>left in the box</LB>
      {[0, 1, 3, 4].map((i, j) => <Ticks key={i} x={BX(i + 1) + 52} y={248} at={L(1, 0.25 + j * 0.15)} />)}
      <LB x={BX(1)} y={600} at={L(1, 0.3)} w={800} size={44} color={GREEN_T}>all 4 reds are out</LB>
      <LB x={BX(3) - 100} y={520} at={L(2, 0.5)} w={200} size={42}>flipped</LB>
      <Arrow d="M1120 215 V170 H1440 V205" head={[1440, 228, 90]} at={L(2, 0.1)} color={VIO_T} />
      <Arrow d="M1280 170 V205" head={[1280, 228, 90]} at={L(2, 0.1)} color={VIO_T} />
      <LB x={1280 - 420} y={100} at={L(2, 0.1)} w={840} size={40} color={VIO_T}>after all 4 reds → left</LB>
    </>
  );
};

const Sol2Star: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const closed = (j: number) => 640 + 160 * j;
  const keep = [0, 1, 3, 4, 5]; // places that stay
  const th = [0.1, 0.3, 0.48, 0.66, 0.84].map((t) => L(2, t));
  const sidx = Math.max(0, th.filter((a) => f >= a).length - 1);
  const lastOn = f >= L(3, 0.4);
  return (
    <>
      <Win b={L(2, 0)}>
        <BigRow faces={SAMPLE.map((c, i) => (i === 5 ? 'S' : c))} fn={(i) => ({
          ...(i === 5 ? { pre: 'B' as Face, flipAt: L(0, 0.5) } : {}),
          ...(i === 2 || i === 6 ? { offAt: L(1, 0.25) } : {}),
          ...(keep.includes(i) ? { mv: { to: [closed(keep.indexOf(i)), 320] as [number, number], at: L(1, 0.5), dur: 22 } } : {}),
        })} />
        <LB x={BX(6) - 110} y={430} at={L(0, 0.55)} offAt={L(1, 0.2)} w={220} size={44} color={VIO_T}>star card</LB>
      </Win>
      <Win a={L(2, 0)}>
        {range(5).map((i) => (
          <div key={i} style={{ position: 'absolute', left: closed(i) - 80, top: 220, width: 160, height: 220, borderRadius: 24, border: `5px ${lastOn && i === 4 ? 'solid' : 'dashed'} ${lastOn && i === 4 ? GRN : GREY}`, boxSizing: 'border-box', background: lastOn && i === 4 ? 'rgba(33,196,93,0.12)' : 'transparent' }} />
        ))}
        {range(5).map((i) => <Card key={i} x={closed(i)} y={330} w={120} h={166} face={i === sidx ? 'S' : 'R'} />)}
        <LB x={closed(4) - 100} y={470} at={L(2, 0.25)} w={200} size={44} color={INK}>last</LB>
        <LB x={460} y={160} at={L(2, 0.55)} w={1000} size={42}>5 spots, each equally likely</LB>
      </Win>
      <TX x={closed(4) - 40} y={535} at={L(3, 0.55)} tex="\dfrac15" size={72} color={GREEN_T} />
      <LB x={closed(4) - 160} y={715} at={L(3, 0.5)} w={320} size={42} color={GREEN_T}>left in the box</LB>
    </>
  );
};

const Sol2Add: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const cols = [360, 960, 1560];
  const filled = [0, 1, 1];
  return (
    <>
      <Win b={L(3, 0)}>
        {cols.map((cx, c) => (
          <div key={c}>
            <Card x={cx - 80} y={230} w={100} h={140} face={c === 0 ? 'S' : 'B'} show={L(0, 0.1 + c * 0.1)} />
            <TX x={cx - 10} y={175} at={L(0, 0.2 + c * 0.1)} tex="\dfrac15" size={64} />
            {range(5).map((i) => {
              const on = i === filled[c];
              const a = L(0, 0.5 + c * 0.13);
              const g = L(2, 0.5);
              return (
                <div key={i} style={{ position: 'absolute', left: cx - 200 + i * 80, top: 410, width: 66, height: 66, borderRadius: 12, boxSizing: 'border-box', border: `4px solid ${on ? C.green : GREY}`, background: on && f >= a ? C.green : '#fff', opacity: ease(f, L(0, 0.4), 10), transform: on ? `scale(${Pulse(f, L(1, 0.2 + c * 0.1))})` : undefined, boxShadow: on && c > 0 && i === 1 && f >= g ? `0 0 0 7px ${C.violet}` : undefined }} />
              );
            })}
            <LB x={cx - 230} y={488} at={L(0, 0.45)} w={460} size={34}>5 shuffles, on average</LB>
          </div>
        ))}
        <TexRow x={960} y={560} center size={72} offAt={L(2, 0)} parts={[{ tex: '3\\times\\dfrac15=\\dfrac35', at: L(1, 0.35), color: GREEN_T }]} />
        <LB x={960 - 360} y={745} at={L(1, 0.55)} offAt={L(2, 0)} w={720} size={44} color={VIO_T}>cards left, on average</LB>
        <LB x={960 - 360} y={590} at={L(2, 0.35)} w={720} size={56} color={VIO_T} weight={900}>both count</LB>
      </Win>
      <Win a={L(3, 0)} b={L(4, 0)}>
        <Wall appear={() => -100} headersAt={-100} />
        {[3, 2, 1, 0].map((n, i) => (
          <LB key={i} x={[229, 529, 829, 1244][i] - 160} y={635} at={L(3, 0.15 + i * 0.07)} w={320} size={36} color={INK}>
            {[1, 4, 10, 20][i]} {i === 0 ? 'row' : 'rows'} × {n} left
          </LB>
        ))}
        <TexRow x={140} y={705} size={56} parts={[
          { tex: '3', at: L(3, 0.4) }, { tex: '+8', at: L(3, 0.5) }, { tex: '+10', at: L(3, 0.6) }, { tex: '=21', at: L(3, 0.68), color: VIO_T },
        ]} />
        <TexRow x={820} y={690} size={60} parts={[{ tex: '\\dfrac{21}{35}=\\dfrac35', at: L(3, 0.78), color: GREEN_T }]} />
        <div style={{ position: 'absolute', left: 1400, top: 725 }}><Ticks x={25} y={25} at={L(3, 0.9)} /></div>
      </Win>
      <TexRow x={960} y={280} center size={72} offAt={L(5, 0)} parts={[
        { tex: '7-\\dfrac35', at: L(4, 0.2) },
        { tex: '=\\dfrac{35}{5}-\\dfrac35', at: L(4, 0.45) },
        { tex: '=\\dfrac{32}{5}', at: L(4, 0.8), color: GREEN_T },
      ]} />
      <Chime at={L(4, 0.9)} />
      <Chip x={960 - 520} y={520} w={1040} h={100} at={L(5, 0.15)} bg={C.violetSoft} color={VIO_T} border={C.violet} size={46}>Use it when the leftovers are easier to count</Chip>
    </>
  );
};

// ---- traps ----
const Strike: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at: a }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x - 60, top: y - 5, width: 120, height: 10, background: INK, transform: 'rotate(-35deg)', borderRadius: 4, opacity: ease(f, a, 8) }} />;
};
const Traps: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  // windows: B = L0-L1, E = L2, A = L3-L4, C = L5
  const wB: [number, number] = [L(0, 0), L(2, 0)];
  const wE: [number, number] = [L(2, 0), L(3, 0)];
  const wA: [number, number] = [L(3, 0), L(5, 0)];
  const wC: [number, number] = [L(5, 0), NEVER];
  const chips = [
    { l: 'B', v: '28/5', a: wE[0] },
    { l: 'E', v: '34/5', a: wA[0] },
    { l: 'A', v: '24/5', a: wC[0] },
  ];
  const big = (l: string, v: string, w: [number, number]) => (
    <Win a={w[0]} b={w[1] === NEVER ? undefined : w[1]}>
      <div style={{ position: 'absolute', left: 480, top: 130, width: 380, height: 100, borderRadius: 24, background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, fontSize: 56, fontWeight: 900, boxShadow: '0 6px 18px rgba(239,67,67,0.35)' }}>
        <span style={{ opacity: 0.8 }}>{l}</span>{v}
      </div>
    </Win>
  );
  return (
    <>
      {/* B */}
      {big('B', '28/5', wB)}
      <TexRow x={480} y={260} offAt={wB[1]} size={64} parts={[{ tex: '7-\\boxed{7}\\times\\dfrac15', at: L(0, 0.55) }, { tex: '=\\dfrac{28}{5}', at: L(0, 0.85) }]} />
      <Win a={L(0, 0.2)} b={wB[1]}>
        {'RRRRBBB'.split('').map((c, i) => (
          <Card key={i} x={540 + i * 125} y={520} w={96} h={134} face={c as Face} />
        ))}
        {range(4).map((i) => <Strike key={i} x={540 + i * 125} y={520} at={L(1, 0.2 + i * 0.12)} />)}
        <LB x={440} y={610} at={L(1, 0.3)} w={500} size={40} color={RED} align="left">never left</LB>
        <LB x={1040} y={610} at={L(1, 0.6)} w={470} size={40} color={GREEN_T} align="left">only blues can be left</LB>
      </Win>
      {/* E */}
      {big('E', '34/5', wE)}
      <TexRow x={480} y={260} offAt={wE[1]} size={64} parts={[{ tex: '7-\\dfrac15', at: L(2, 0.35) }, { tex: '=\\dfrac{34}{5}', at: L(2, 0.7) }]} />
      <Win a={L(2, 0.2)} b={wE[1]}>
        {range(3).map((i) => <Card key={i} x={600 + i * 220} y={540} w={110} h={152} face="B" dimAt={i > 0 ? L(2, 0.55) : undefined} dimTo={0.3} />)}
        <TX x={575} y={630} at={L(2, 0.5)} tex="-\dfrac15" size={56} />
        <LB x={650} y={640} at={L(2, 0.6)} w={560} size={40} color={RED}>forgotten</LB>
      </Win>
      {/* A */}
      {big('A', '24/5', wA)}
      <TexRow x={480} y={260} offAt={wA[1]} size={60} parts={[{ tex: '4+\\dfrac45', at: L(3, 0.4) }, { tex: '=\\dfrac{24}{5}', at: L(3, 0.7) }]} />
      <TexRow x={1060} y={260} offAt={wA[1]} size={60} parts={[{ tex: '4+3\\times\\dfrac45', at: L(4, 0.3), color: GREEN_T }, { tex: '=\\dfrac{32}{5}', at: L(4, 0.7), color: GREEN_T }]} />
      <Win a={L(3, 0.5)} b={wA[1]}>
        {range(4).map((i) => <Card key={i} x={540 + i * 125} y={540} w={96} h={134} face="R" />)}
        <Card x={540 + 4 * 125} y={540} w={96} h={134} face="B" />
        <LB x={540 + 4 * 125 - 80} y={625} at={L(3, 0.8)} w={160} size={36} color={VIO_T}>one blue</LB>
      </Win>
      {/* C */}
      {big('C', '6', wC)}
      <TexRow x={480} y={260} size={64} parts={[{ tex: '7-{\\color{#ef4343}1}=6', at: L(5, 0.35) }]} />
      <TexRow x={480} y={420} size={64} parts={[{ tex: '7-\\dfrac35', at: L(5, 0.6), color: GREEN_T }]} />
      {/* shrunk earlier choices */}
      {chips.map((c, i) => (
        <Chip key={c.l} x={40} y={150 + i * 90} w={310} h={72} at={c.a} bg={C.card} color={RED} border={RED} size={40}>
          <span style={{ color: C.muted }}>{c.l}</span> {c.v} ✗
        </Chip>
      ))}
    </>
  );
};

// ---- variant ----
const piles: { x: number; n: number; f: Face; label: string }[] = [
  { x: 330, n: 3, f: 'R', label: '3 red' },
  { x: 800, n: 4, f: 'B', label: '4 blue' },
  { x: 1300, n: 2, f: 'G', label: '2 green' },
];
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      {piles.map((p, pi) => (
        <div key={pi}>
          {range(p.n).map((j) => <Card key={j} x={p.x + j * 46} y={330} w={118} h={164} face={p.f} show={L(0, 0.15 + pi * 0.18 + j * 0.02)} />)}
          <LB x={p.x + ((p.n - 1) * 46) / 2 - 150} y={440} at={L(0, 0.2 + pi * 0.18)} w={300} size={48} color={INK} weight={900}>{p.label}</LB>
        </div>
      ))}
      {f >= L(1, 0.2) && <div style={{ position: 'absolute', left: 241, top: 235, width: 270, height: 205, border: `7px solid ${RED}`, borderRadius: 24, boxSizing: 'border-box', opacity: ease(f, L(1, 0.2), 10), boxShadow: '0 0 24px rgba(239,67,67,0.5)' }} />}
      <Chip x={500} y={560} w={920} at={L(1, 0.4)} bg={C.card} color={INK} border={RED} size={44}>stop when all 3 reds are out</Chip>
      <Chip x={500} y={680} w={920} at={L(2, 0.3)} bg={C.violetSoft} color={VIO_T} border={C.violet} size={44}>expected number of cards = ?</Chip>
    </>
  );
};

const VAR: Face[] = ['B', 'R', 'G', 'R', 'B', 'B', 'R', 'G', 'B'];
const VX = (k: number) => 400 + 140 * (k - 1);
const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const keepV = [1, 3, 6, 7]; // indices: R R R + the green at place 8
  const strip = ['R', 'R', 'R', 'G'] as Face[];
  return (
    <>
      {VAR.map((c, i) => (
        <Card key={i} x={VX(i + 1)} y={290} w={110} h={150} face={c} dashAt={i >= 7 ? L(0, 0.55) : undefined} dimAt={!keepV.includes(i) ? L(1, 0.3) : undefined} dimTo={0.25} />
      ))}
      <LB x={VX(1) - 55} y={140} at={L(0, 0.15)} w={400} size={40} align="left">one shuffle</LB>
      <Chip x={1250} y={120} w={260} h={70} at={L(0, 0.3)} bg={C.card} color={INK} border={C.violet} size={40}>9 cards</Chip>
      <LB x={VX(8) - 100} y={380} at={L(0, 0.6)} w={450} size={38} color={VIO_T}>left in the box</LB>
      <Win a={L(1, 0.4)} b={L(4, 0)}>
        {strip.map((c, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 640 + i * 160 - 70, top: 430, width: 140, height: 180, borderRadius: 20, border: `5px ${i === 3 && f >= L(1, 0.75) ? 'solid' : 'dashed'} ${i === 3 && f >= L(1, 0.75) ? GRN : GREY}`, boxSizing: 'border-box', background: i === 3 && f >= L(1, 0.75) ? 'rgba(33,196,93,0.12)' : 'transparent' }} />
            <Card x={640 + i * 160} y={520} w={96} h={134} face={c} />
          </div>
        ))}
        <TX x={640 + 3 * 160 + 90} y={470} at={L(1, 0.8)} tex="\dfrac14" size={72} color={GREEN_T} />
      </Win>
      <TexRow x={140} y={660} offAt={L(3, 0)} size={60} parts={[{ tex: '6\\times\\dfrac14', at: L(2, 0.25) }, { tex: '=\\dfrac64', at: L(2, 0.5) }, { tex: '=\\dfrac32', at: L(2, 0.8), color: VIO_T }]} />
      <LB x={900} y={680} at={L(2, 0.3)} offAt={L(3, 0)} w={760} size={44} color={VIO_T} align="left">4 blue + 2 green = 6</LB>
      <TexRow x={140} y={660} size={60} parts={[{ tex: '9-\\dfrac32', at: L(3, 0.2) }, { tex: '=\\dfrac{15}{2}', at: L(3, 0.45), color: GREEN_T }, { tex: '=7.5', at: L(3, 0.8), color: GREEN_T }]} />
      <Chime at={L(3, 0.9)} />
      <Win a={L(4, 0.1)}>
                <TX x={990} y={665} at={0} tex="9-4\times\dfrac14=8" size={60} color={RED} />
        <LB x={1470} y={700} at={0} w={420} size={38} color={RED} align="left">greens forgotten</LB>
      </Win>
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <BigRow faces={SAMPLE} fn={(i) => (i < 5 ? { dimAt: L(0, 0.4) } : { glowAt: L(0, 0.5), glow: '#7b61ff' })} />
      <LB x={BX(3) - 250} y={450} at={L(0, 0.35)} w={500} size={46} color={C.muted}>flipped</LB>
      <LB x={BX(6) + 80 - 250} y={450} at={L(0, 0.5)} w={500} size={46} color={VIO_T} weight={900}>left in the box</LB>
      {range(3).map((i) => (
        <div key={i}>
          <Card x={240 + i * 270} y={640} w={90} h={126} face="B" show={L(1, 0.1 + i * 0.1)} />
          <TX x={240 + i * 270 + 62} y={595} at={L(1, 0.15 + i * 0.1)} tex="\dfrac15" size={60} />
        </div>
      ))}
      <TX x={1100} y={530} at={L(1, 0.45)} tex="\dfrac15+\dfrac15+\dfrac15=\dfrac35" size={56} />
      <TX x={1100} y={690} at={L(1, 0.75)} tex="7-\dfrac35=\dfrac{32}{5}" size={56} color={GREEN_T} />
      <SignOff start={at(s, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(['A box: 4 red cards, 3 blue cards.', 'Stop when all 4 reds are out.', 'Expected number of cards?'], true, 7),
  'sol1-spots': Sol1Spots,
  'sol1-count': Sol1Count,
  'sol1-avg': Sol1Avg,
  'sol2-left': Sol2Left,
  'sol2-star': Sol2Star,
  'sol2-add': Sol2Add,
  traps: Traps,
  variant: Variant,
  try2: makePause(['A box: 3 red, 4 blue, 2 green.', 'Stop when all 3 reds are out.', 'Which cards can be left behind?'], false, 9),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): seven cards in a slight arc, R B R R face up, three backs, the first back half lifted with "?". No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Stop', <span style={{ color: RED }}>early?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 560 }}>
      {(['R', 'B', 'R', 'R', 'D', 'D', 'D'] as Face[]).map((c, i) => (
        <Card key={i} x={52 + i * 96} y={300 + (i - 3) * (i - 3) * 7 + (i === 4 ? -34 : 0)} w={90} h={128} face={c} rot={(i - 3) * 5 + (i === 4 ? -10 : 0)} />
      ))}
      <div style={{ position: 'absolute', left: 52 + 4 * 96 - 52, top: 128, width: 104, height: 104, borderRadius: '50%', background: '#fff', border: `6px solid ${C.violet}`, color: C.violet, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };

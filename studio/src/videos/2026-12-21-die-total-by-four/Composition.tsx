import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Mark, Text, Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-die-total-by-four';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const SP = ['#0cc281', '#7b61ff', '#f59e0b', '#3b82f6']; // spot 0 (home), 1 (x), 2 (y), 3 (z)
const GREY = '#c9cedb';
const HI = '#fff0a8';

// ---------- dice ----------
const PIPS: Record<number, number[][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
};
const Die: React.FC<{ v: number; size?: number; x?: number; y?: number; ring?: string; style?: React.CSSProperties }> = ({ v, size = 110, x, y, ring, style }) => {
  const pad = size * 0.2;
  const cell = (size - pad * 2) / 2;
  const pr = size * 0.085;
  return (
    <div style={{ position: x === undefined ? 'relative' : 'absolute', left: x, top: y, width: size, height: size, flexShrink: 0, background: '#fff', borderRadius: size * 0.2, border: `${Math.max(3, size * 0.035)}px solid ${ring ?? '#333'}`, boxSizing: 'border-box', boxShadow: '0 5px 14px rgba(30,40,80,0.16)', ...style }}>
      {PIPS[v].map(([a, b], i) => (
        <div key={i} style={{ position: 'absolute', left: pad + a * cell - pr, top: pad + b * cell - pr, width: pr * 2, height: pr * 2, borderRadius: '50%', background: '#333' }} />
      ))}
    </div>
  );
};

// ---------- small UI ----------
const TX: React.FC<{ x: number; y: number; at: number; tex: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x, y, at: a, tex, size = 56, color, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, a, 12), ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const LB: React.FC<{ x: number; y: number; at: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, at: a, size = 40, color = C.muted, w = 700, align = 'left', weight = 800, style, children }) => {
  const f = useCurrentFrame();
  return <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ whiteSpace: 'nowrap', ...fadeUp(f, a, 12), ...style }}>{children}</Text>;
};
const Chip: React.FC<{ x: number; y: number; w: number; h?: number; at: number; bg?: string; color?: string; border?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h = 80, at: a, bg = C.violet, color = '#fff', border, size = 40, children, style }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const s = pop(f, a);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center', background: bg, color, borderRadius: 28, fontSize: size, fontWeight: 900, border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', transform: `scale(${Math.min(1.06, s)})`, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const CH = ['3', '4', '5', '6', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlAt?: number }> = ({ x, y, start, hl, hlAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const on = hl === i && f >= hlAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', gap: 12, background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 28px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: on ? 'scale(1.1)' : undefined }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 36, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const hi = (tex: string) => `\\colorbox{${HI}}{$${tex}$}`;

// ---------- the remainder loop (SVG group, drawn inside <Stage>) ----------
type Hop = { at: number; spot: number };
const ang = (k: number, n: number) => -90 + (360 * k) / n;
const polar = (cx: number, cy: number, R: number, deg: number): [number, number] => [cx + R * Math.cos((deg * Math.PI) / 180), cy + R * Math.sin((deg * Math.PI) / 180)];

type LoopProps = {
  n?: number; cx?: number; cy?: number; R?: number; r?: number;
  show?: number; stagger?: number; labels?: string[]; tokens?: Hop[]; letters?: ([string, number] | null)[];
  flashAt?: number; stopAt?: number; crowd?: boolean; dim?: number;
};
const LoopG: React.FC<LoopProps> = ({ n = 4, cx = 560, cy = 440, R = 230, r = 62, show = 0, stagger = 0, labels, tokens, letters, flashAt, stopAt, crowd, dim = 1 }) => {
  const f = useCurrentFrame();
  const sc = r / 62;
  const lab = labels ?? range(n).map(String);
  const ringO = ease(f, show, 12);
  // token
  let tokenEl: React.ReactNode = null;
  if (tokens && tokens.length) {
    let cur = tokens[0].spot;
    let prev = cur;
    let tAt = -1e6;
    for (let i = 1; i < tokens.length; i++) {
      if (f >= tokens[i].at) {
        prev = cur;
        cur = tokens[i].spot;
        tAt = tokens[i].at;
      }
    }
    const p = ease(f, tAt, 14);
    const steps = (((cur - prev) % n) + n) % n;
    const th = ang(prev, n) + p * steps * (360 / n);
    const [tx, ty] = polar(cx, cy, R, th);
    tokenEl = (
      <circle cx={tx} cy={ty + 0.52 * r} r={0.3 * r} fill="#fff" stroke="#333" strokeWidth={5 * sc} opacity={ease(f, tokens[0].at, 8)} />
    );
  }
  return (
    <g opacity={dim}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={GREY} strokeWidth={14 * sc} opacity={ringO} />
      {range(n).map((k) => {
        const mid = ang(k + 0.5, n);
        const [mx, my] = polar(cx, cy, R, mid);
        return <polygon key={k} points={`0,0 ${-30 * sc},${-16 * sc} ${-30 * sc},${16 * sc}`} fill="#8d94a6" transform={`translate(${mx + 15 * sc * Math.cos(((mid + 90) * Math.PI) / 180)} ${my + 15 * sc * Math.sin(((mid + 90) * Math.PI) / 180)}) rotate(${mid + 90})`} opacity={ringO} />;
      })}
      {range(n).map((k) => {
        const [px, py] = polar(cx, cy, R, ang(k, n));
        const s = pop(f, show + k * stagger);
        if (f < show + k * stagger) return null;
        const t = lab[k];
        return (
          <g key={k} transform={`translate(${px} ${py}) scale(${Math.min(1.05, s)})`}>
            <circle r={r} fill={SP[k]} stroke="#fff" strokeWidth={6 * sc} />
            <text y={crowd ? -22 * sc : t.length > 2 ? -8 * sc : -10 * sc} fontSize={(t.length > 2 ? 34 : 56) * sc} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{t}</text>
            {crowd &&
              range(6).map((i) => <circle key={i} cx={((i % 3) - 1) * 24 * sc} cy={(8 + Math.floor(i / 3) * 24) * sc} r={8 * sc} fill="#fff" />)}
          </g>
        );
      })}
      {letters?.map((l, k) => {
        if (!l) return null;
        const [px, py] = polar(cx, cy, R, ang(k, n));
        const o = ease(f, l[1], 10);
        return (
          <g key={k} opacity={o} transform={`translate(${px - 0.95 * r} ${py - 0.95 * r})`}>
            <circle r={0.52 * r} fill="#fff" stroke={SP[k]} strokeWidth={6 * sc} />
            <text fontSize={0.9 * r} fontWeight={900} fill={SP[k]} textAnchor="middle" dominantBaseline="central" y={2 * sc}>{l[0]}</text>
          </g>
        );
      })}
      {flashAt !== undefined && f >= flashAt && f < flashAt + 30 && (() => {
        const [px, py] = polar(cx, cy, R, ang(0, n));
        const q = ease(f, flashAt, 24);
        return <circle cx={px} cy={py} r={r + q * 44 * sc} fill="none" stroke={C.green} strokeWidth={12 * sc} opacity={1 - q} />;
      })()}
      {stopAt !== undefined && f >= stopAt && (() => {
        const [px, py] = polar(cx, cy, R, ang(0, n));
        const s = pop(f, stopAt);
        return (
          <g transform={`translate(${px + r + 88 * sc} ${py}) scale(${Math.min(1.08, s)})`}>
            <rect x={-70} y={-30} width={140} height={60} rx={30} fill={C.green} />
            <text fontSize={38} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">stop</text>
          </g>
        );
      })()}
      {tokenEl}
    </g>
  );
};

type MoveItem = { steps: number; label: string; at: number; out?: number; color?: string };
const MovesG: React.FC<{ n?: number; cx?: number; cy?: number; R?: number; r?: number; from: number; items: MoveItem[]; font?: number }> = ({ n = 4, cx = 560, cy = 440, R = 230, r = 62, from, items, font = 36 }) => {
  const f = useCurrentFrame();
  const sc = r / 62;
  return (
    <g>
      {items.map((it, i) => {
        const dest = (from + it.steps) % n;
        const col = it.color ?? SP[dest];
        const o = ease(f, it.at, 10) * (it.out === undefined ? 1 : 1 - ease(f, it.out, 10));
        if (o <= 0) return null;
        const w = it.label.length * font * 0.55 + 44;
        const h = font * 1.5;
        let chipX: number;
        let chipY: number;
        const raOf = (st: number) => R + r + (6 + 14 * (st - 1)) * sc;
        if (dest === 0) {
          chipX = cx - r - 14 * sc - w / 2;
          chipY = cy - R;
        } else if (it.steps === 0) {
          [chipX, chipY] = polar(cx, cy, R + r + 80 * sc, ang(dest, n));
        } else {
          const a = ang(dest, n);
          [chipX, chipY] = polar(cx, cy, raOf(it.steps) + 26 * sc, a);
          chipX += (Math.cos((a * Math.PI) / 180) * w) / 2;
          chipY += (Math.sin((a * Math.PI) / 180) * h) / 2;
        }
        let arc: React.ReactNode = null;
        if (it.steps > 0) {
          const ra = raOf(it.steps);
          const d = (Math.asin(Math.min(1, (r + 8 * sc) / ra)) * 180) / Math.PI;
          const a0 = ang(from, n) + d;
          const a1 = ang(from + it.steps, n) - d;
          const [x0, y0] = polar(cx, cy, ra, a0);
          const [x1, y1] = polar(cx, cy, ra, a1);
          arc = (
            <>
              <path d={`M ${x0} ${y0} A ${ra} ${ra} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`} stroke={col} strokeWidth={9 * sc + 2} fill="none" strokeLinecap="round" />
              <polygon points={`0,0 ${-26 * sc - 6},${-14 * sc - 4} ${-26 * sc - 6},${14 * sc + 4}`} fill={col} transform={`translate(${x1} ${y1}) rotate(${a1 + 90})`} />
            </>
          );
        }
        return (
          <g key={i} opacity={o}>
            {arc}
            <rect x={chipX - w / 2} y={chipY - h / 2} width={w} height={h} rx={h / 2} fill={col} />
            <text x={chipX} y={chipY + 2} fontSize={font} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{it.label}</text>
          </g>
        );
      })}
    </g>
  );
};

const Loop4: React.FC<LoopProps & { moves?: { from: number; items: MoveItem[] }[] }> = ({ moves, ...p }) => (
  <Stage>
    <LoopG {...p} />
    {moves?.map((m, i) => <MovesG key={i} n={p.n} from={m.from} items={m.items} />)}
  </Stage>
);

/** Centre-of-loop text list. */
const Centre: React.FC<{ at: number; out?: number; lines: { t: string; color?: string; size?: number }[]; y?: number }> = ({ at: a, out, lines, y = 440 }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return (
    <div style={{ position: 'absolute', left: 560 - 170, top: y - lines.length * 24, width: 340, textAlign: 'center', opacity: o }}>
      {lines.map((l, i) => (
        <div key={i} style={{ fontSize: l.size ?? 38, fontWeight: 900, color: l.color ?? C.ink, lineHeight: 1.25 }}>{l.t}</div>
      ))}
    </div>
  );
};

// equation row in the right panel
const Eq: React.FC<{ y: number; at: number; tex: string; num?: string; size?: number; x?: number; dim?: number; style?: React.CSSProperties }> = ({ y, at: a, tex, num, size = 56, x = 1080, dim = 1, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, a, 12), opacity: ease(f, a, 12) * dim, ...style }}>
      {num && <div style={{ width: 60, height: 60, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{num}</div>}
      <Tex tex={tex} size={size} />
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const card = (x: number, title: string, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: x, top: 140, width: 800, height: 520, background: C.card, borderRadius: 36, boxShadow: '0 8px 26px rgba(30,40,80,0.1)' }}>
      <div style={{ padding: '30px 36px 0', fontSize: 46, fontWeight: 900, textAlign: 'center', lineHeight: 1.2 }}>{title}</div>
      {children}
    </div>
  );
  return (
    <>
      {card(70, 'Game 1: stop at your first 4', <Die v={4} size={230} x={285} y={210} />)}
      {card(1050, 'Game 2: stop when the total is a multiple of 4', (
        <>
          <Die v={5} size={190} x={90} y={250} />
          <div style={{ position: 'absolute', left: 360, top: 262, width: 340, height: 170, borderRadius: 28, border: `6px solid ${C.violet}`, background: C.violetSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: '#5b3fe0' }}>total ÷ 4 ?</div>
        </>
      ))}
      <div style={{ position: 'absolute', left: 860, top: 250, width: 200, textAlign: 'center', fontSize: 240, fontWeight: 900, color: C.amber, lineHeight: 1, opacity: ease(f, L(1, 0.0), 10), transform: `scale(${0.6 + 0.4 * pop(f, L(1, 0.0))})` }}>?</div>
      <Chip x={560} y={710} w={800} h={100} at={L(1, 0.05)} size={58} bg={C.violet}>Which lasts longer?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const P: React.FC<{ line: number; children: React.ReactNode }> = ({ line, children }) => {
    const on = f >= L(line, 0) && f < L(line + 1, 0);
    return <div style={{ ...fadeUp(f, 6), background: on ? HI : 'transparent', borderRadius: 14, padding: '0 14px', margin: '0 -14px' }}>{children}</div>;
  };
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 130, width: 1760, height: 400, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '34px 50px', display: 'flex', flexDirection: 'column', gap: 26, fontSize: 50, fontWeight: 700, lineHeight: 1.3, opacity: ease(f, 4, 10) }}>
        <P line={0}>A fair six-sided die is rolled again and again.</P>
        <P line={1}>A running total is kept. Stop as soon as it is a multiple of 4.</P>
        <P line={2}>What is the <Mark on={L(2, 0.3)}>expected number</Mark> of rolls?</P>
      </div>
      <Die v={1} size={120} x={1560} y={310} style={{ opacity: ease(f, 8, 10) }} />
      <Die v={2} size={120} x={1700} y={310} style={{ opacity: ease(f, 10, 10) }} />
      <ChoiceRow x={400} y={590} start={(i) => 12 + i * 3} />
    </>
  );
};

const Strip: React.FC<{ y: number; steps: { d: number; tot: number; done?: boolean }[]; at: (i: number) => number; label: string; labelAt: number }> = ({ y, steps, at: a, label, labelAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      {steps.map((st, i) => {
        const x0 = 120 + i * 480;
        const t = a(i);
        const o = ease(f, t, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x0, top: y, display: 'flex', alignItems: 'center', gap: 22, opacity: o }}>
            <Die v={st.d} size={120} />
            <div style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>→</div>
            <div style={{ position: 'relative', width: 130, height: 120, borderRadius: 24, background: C.card, border: `7px solid ${st.done ? C.green : C.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, boxShadow: st.done ? `0 0 0 8px rgba(33,196,93,0.25)` : undefined }}>
              <span style={{ position: 'absolute', top: -38, left: 0, width: '100%', textAlign: 'center', fontSize: 26, color: C.muted, fontWeight: 800 }}>total</span>
              {st.tot}
            </div>
          </div>
        );
      })}
      <Chip x={1180} y={y + 14} w={340} h={92} at={labelAt} bg={C.green} size={46}>{label}</Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Chip x={290} y={130} w={1340} h={110} at={L(0, 0.15)} size={54} bg={C.violetSoft} color="#5b3fe0" border={C.violet}>expected = average over many games</Chip>
      <Strip y={360} steps={[{ d: 3, tot: 3 }, { d: 5, tot: 8, done: true }]} at={(i) => L(1, 0.25 + i * 0.35)} label="2 rolls" labelAt={L(1, 0.85)} />
      <Strip y={600} steps={[{ d: 4, tot: 4, done: true }]} at={() => L(2, 0.3)} label="1 roll" labelAt={L(2, 0.7)} />
    </>
  );
};

const makePause = (prompt: string[], showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt.map((p, i) => (
        <Text key={i} x={120} y={150 + i * 90} w={1050} size={54} weight={800} style={fadeUp(f, 6 + i * 8)}>{p}</Text>
      ))}
      {showChoices && <ChoiceRow x={90} y={560} start={() => 24} />}
      <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
    </>
  );
};

const SolLoop: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const lineOut = 1 - ease(f, L(1, 0.02), 14);
  const colorOn = ease(f, L(0, 0.55), 12);
  return (
    <>
      <div style={{ opacity: lineOut }}>
        <LB x={134} y={200} at={L(0, 0.3)} size={44} color={C.ink}>the running total</LB>
        {range(14).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 134 + i * 118, top: 300, width: 108, height: 108, borderRadius: 22, background: colorOn > 0 ? `color-mix(in srgb, ${SP[i % 4]} ${Math.round(colorOn * 100)}%, #e9ecf4)` : '#e9ecf4', color: colorOn > 0.5 ? '#fff' : C.ink, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(0, 0.02 + i * 0.02), 8) }}>{i}</div>
        ))}
        <LB x={134} y={440} at={L(0, 0.6)} size={44} color={C.ink}>same colour = same remainder</LB>
      </div>
      <Stage>
        <LoopG
          show={L(1, 0.05)}
          stagger={14}
          labels={f >= L(2, 0.05) ? ['home', '1', '2', '3'] : ['0', '1', '2', '3']}
          tokens={[{ at: L(2, 0.6), spot: 1 }, { at: L(3, 0.12), spot: 3 }, { at: L(3, 0.55), spot: 0 }]}
          flashAt={L(3, 0.6)}
          stopAt={L(3, 0.6)}
        />
      </Stage>
      <Centre at={L(1, 0.6)} lines={[{ t: 'remainder' }, { t: 'after ÷ 4' }]} out={L(3, 0.0)} />
      <LB x={1080} y={230} at={L(2, 0.3)} size={44} color={C.ink}>total 13 sits on spot 1</LB>
      <TX x={1080} y={310} at={L(2, 0.5)} tex="13 = 12 + 1" size={84} />
      <Chip x={1080} y={500} w={300} h={90} at={L(3, 0.08)} bg={C.card} color={C.ink} border={C.line} size={46}>
        roll <Die v={2} size={62} />
      </Chip>
      <Chip x={1420} y={500} w={300} h={90} at={L(3, 0.5)} bg={C.card} color={C.ink} border={C.line} size={46}>
        roll <Die v={1} size={62} />
      </Chip>
    </>
  );
};

const SolMoves: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const rows = [
    { face: 1, t: '1 step', g: 0 }, { face: 2, t: '2 steps', g: 1 }, { face: 3, t: '3 steps', g: 2 },
    { face: 4, t: 'full lap', g: 3 }, { face: 5, t: '1 step', g: 0 }, { face: 6, t: '2 steps', g: 1 },
  ];
  const GC = [SP[1], SP[0], SP[2], SP[3]];
  const hl = (g: number, face: number) => {
    if (f >= L(2, 0.0)) return g === 2 || g === 3;
    if (f >= L(1, 0.0)) return g === 0 || g === 1;
    if (f >= L(0, 0.0)) return face >= 4;
    return false;
  };
  const grp = (y: number, at0: number, col: string, l1: string, l2: string, fr: string) => (
    <Chip x={1440} y={y} w={440} h={140} at={at0} bg={col} size={36} style={{ justifyContent: 'space-between', padding: '0 26px' }}>
      <span style={{ textAlign: 'left', lineHeight: 1.15 }}>{l1}<br />{l2}</span>
      <Tex tex={fr} size={46} />
    </Chip>
  );
  return (
    <>
      <Loop4 show={0} />
      <LB x={1080} y={120} at={4} size={40}>face → steps</LB>
      {rows.map((rw, i) => {
        const on = hl(rw.g, rw.face);
        return (
          <div key={i} style={{ position: 'absolute', left: 1080, top: 175 + i * 100, width: 330, height: 88, borderRadius: 24, background: on ? `${GC[rw.g]}33` : C.card, border: `5px solid ${on ? GC[rw.g] : C.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 18px', fontSize: 38, fontWeight: 900, ...fadeUp(f, 8 + i * 4, 10) }}>
            <Die v={rw.face} size={58} /> → {rw.t}
          </div>
        );
      })}
      {grp(150, L(1, 0.15), SP[1], '1 step', 'faces 1, 5', '\\dfrac{2}{6}')}
      {grp(310, L(1, 0.55), SP[0], '2 steps', 'faces 2, 6', '\\dfrac{2}{6}')}
      {grp(470, L(2, 0.15), SP[2], '3 steps', 'face 3', '\\dfrac{1}{6}')}
      {grp(630, L(2, 0.55), SP[3], 'full lap', 'face 4', '\\dfrac{1}{6}')}
    </>
  );
};

const LETTERS = (a: number, b: number): ([string, number] | null)[] => [null, ['x', a], ['y', b], ['z', b]];

const SolSpot1: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Stage>
        <LoopG labels={['home', '1', '2', '3']} letters={LETTERS(L(0, 0.55), L(1, 0.55))} tokens={[{ at: L(2, 0.3), spot: 1 }]} />
        <MovesG from={1} items={[
          { steps: 1, label: '1 · 5', at: L(3, 0.35) },
          { steps: 2, label: '2 · 6', at: L(3, 0.7) },
          { steps: 3, label: '3', at: L(4, 0.25) },
          { steps: 0, label: '4 · stay', at: L(4, 0.65) },
        ]} />
      </Stage>
      <Check1 at={L(2, 0.35)} />
      <Eq y={265} at={L(5, 0.0)} tex="x = 1 + \dfrac{x + 2y + 2z + 0}{6}" size={50} />
      <Eq y={385} at={L(6, 0.25)} tex="6x = 6 + x + 2y + 2z" dim={f >= L(7, 0.3) ? 0.4 : 1} />
      <Eq y={510} at={L(7, 0.45)} tex="5x = 6 + 2y + 2z" num="①" />
      {f >= L(7, 0.1) && f < L(7, 0.5) && (
        <LB x={1500} y={398} at={L(7, 0.1)} size={44} color={SP[1]} w={300}>− x</LB>
      )}
    </>
  );
};
const Check1: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1080, top: 140, display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 900, ...fadeUp(f, a) }}>
      <svg width={60} height={60} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      1 roll used
    </div>
  );
};

const SolSpots23: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Stage>
        <LoopG labels={['home', '1', '2', '3']} letters={LETTERS(0, 0)} tokens={[{ at: 0, spot: 2 }, { at: L(1, 0.05), spot: 3 }]} />
        <MovesG from={2} items={[
          { steps: 1, label: '1 · 5', at: L(0, 0.15), out: L(1, 0.0) },
          { steps: 2, label: '2 · 6', at: L(0, 0.3), out: L(1, 0.0) },
          { steps: 3, label: '3', at: L(0, 0.45), out: L(1, 0.0) },
          { steps: 0, label: '4 · stay', at: L(0, 0.6), out: L(1, 0.0) },
        ]} />
        <MovesG from={3} items={[
          { steps: 1, label: '1 · 5', at: L(1, 0.15) },
          { steps: 2, label: '2 · 6', at: L(1, 0.3) },
          { steps: 3, label: '3', at: L(1, 0.45) },
          { steps: 0, label: '4 · stay', at: L(1, 0.6) },
        ]} />
      </Stage>
      <Eq y={330} at={0} tex="5x = 6 + 2y + 2z" num="①" />
      <Eq y={460} at={L(0, 0.6)} tex="5y = 6 + x + 2z" num="②" />
      <Eq y={590} at={L(1, 0.6)} tex="5z = 6 + 2x + y" num="③" />
    </>
  );
};

const SolStart: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Stage>
        <LoopG labels={['home', '1', '2', '3']} letters={LETTERS(0, 0)} tokens={[{ at: 0, spot: 0 }]} />
        <MovesG from={0} items={[
          { steps: 0, label: '4', at: L(0, 0.25), color: SP[0] },
          { steps: 1, label: '1 · 5', at: L(1, 0.15) },
          { steps: 2, label: '2 · 6', at: L(1, 0.4) },
          { steps: 3, label: '3', at: L(1, 0.7) },
        ]} />
      </Stage>
      <Chip x={1080} y={170} w={760} h={100} at={L(0, 0.5)} bg={SP[0]} size={46}>face 4: over in 1 roll</Chip>
      <Eq y={400} at={L(2, 0.05)} tex={`E = 1 + \\dfrac{${hi('2x + 2y + z')}}{6}`} size={54} style={{ border: `6px solid ${C.violet}`, borderRadius: 28, padding: '14px 24px' }} />
      <LB x={1080} y={640} at={L(2, 0.5)} size={40} color={C.muted}>the numerator is the piece we need</LB>
    </>
  );
};

const SolAdd: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const pulse = (a: number) => 1 + 0.07 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - a) / 36)) * Math.PI * 2)) * (f >= a ? 1 : 0);
  return (
    <>
      <Eq x={110} y={130} at={4} tex="5x = 6 + 2y + 2z" num="①" size={52} />
      <Eq x={110} y={215} at={8} tex="5y = 6 + x + 2z" num="②" size={52} />
      <Eq x={110} y={300} at={12} tex="5z = 6 + 2x + y" num="③" size={52} />
      <LB x={30} y={395} at={L(0, 0.3)} size={60} color={C.ink} w={80} weight={900}>+</LB>
      <div style={{ position: 'absolute', left: 110, top: 400, width: 1100, height: 6, background: C.ink, borderRadius: 3, opacity: ease(f, L(0, 0.3), 10) }} />
      <TX x={110} y={425} at={L(1, 0.3)} tex="5x + 5y + 5z =" size={56} />
      <TX x={600} y={425} at={L(2, 0.25)} tex="18 + 3x + 3y + 4z" size={56} />
      <LB x={1180} y={440} at={L(2, 0.5)} size={40} color={C.muted}>6 + 6 + 6 = 18</LB>
      <TX x={110} y={545} at={L(3, 0.2)} tex={`${hi('2x + 2y + z')} = 18`} size={70} style={{ transform: `scale(${pulse(L(3, 0.45))})`, transformOrigin: 'left center' }} />
      <TX x={110} y={665} at={L(3, 0.5)} tex={`E = 1 + \\dfrac{${hi('2x + 2y + z')}}{6}`} size={60} style={{ transform: `scale(${pulse(L(3, 0.45))})`, transformOrigin: 'left center' }} />
      <TX x={840} y={665} at={L(4, 0.2)} tex="= 1 + \dfrac{18}{6}" size={60} />
      <TX x={1160} y={665} at={L(5, 0.15)} tex="= 1 + 3 = 4" size={60} color={C.green} />
      <ChoiceRow x={1010} y={150} start={() => L(5, 0.0)} hl={1} hlAt={L(5, 0.8)} />
      <Answer x={1560} y={400} value="4" start={L(5, 0.8)} chime={CHIME} />
    </>
  );
};

// ---------- solution 2 ----------
const TABLE = [[1, 2, 3, 0, 1, 2], [2, 3, 0, 1, 2, 3], [3, 0, 1, 2, 3, 0], [0, 1, 2, 3, 0, 1]];
const STRIP = [1, 3, 0, 2, 2, 1, 0, 3, 1, 2, 3, 0, 1, 1, 0, 2, 3, 1, 2, 0, 3, 0, 1, 2, 2, 3, 0, 1];
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const tab = ease(f, L(1, 0.02), 10) * (1 - ease(f, L(3, 0.0), 12));
  const T0 = 110, TY = 250;
  const phase = (k: number) => L(2, 0.12 + k * 0.2);
  const active = (k: number) => f >= phase(k) && f < phase(k) + 22;
  const anyActive = [0, 1, 2, 3].some(active);
  const count = (k: number) => Math.round(6 * ease(f, phase(k), 20));
  const nm = (k: number) => (k === 0 ? 'home' : `spot ${k}`);
  const stripO = ease(f, L(4, 0.05), 10) * (1 - ease(f, L(6, 0.0), 12));
  const barO = ease(f, L(4, 0.5), 12) * (1 - 0.75 * ease(f, L(5, 0.0), 10)) * (1 - ease(f, L(6, 0.0), 12));
  const cellX = (i: number) => 92 + i * 62;
  const homes = STRIP.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0);
  return (
    <>
      {f < L(1, 0.0) && <Text x={960} y={330} w={1500} size={64} weight={900} align="center" color={C.violet} style={fadeUp(f, 6)}>No equations this time: just fair share</Text>}
      <div style={{ opacity: tab }}>
        <LB x={T0} y={104} at={4} size={34} color={C.muted}>landing spot after the roll</LB>
        {range(6).map((c) => (
          <Die key={c} v={c + 1} size={62} x={T0 + 200 + c * 100 + 17} y={TY - 85} />
        ))}
        {TABLE.map((row, r) => (
          <div key={r}>
            <div style={{ position: 'absolute', left: T0, top: TY + r * 92 + 14, fontSize: 40, fontWeight: 900, color: SP[r], ...fadeUp(f, L(1, 0.05 + r * 0.12)) }}>from {r}</div>
            {row.map((v, c) => {
              const dimmed = anyActive && !active(v);
              const lit = active(v);
              return (
                <div key={c} style={{ position: 'absolute', left: T0 + 200 + c * 100, top: TY + r * 92, width: 96, height: 80, borderRadius: 18, background: SP[v], color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(1, 0.05 + r * 0.12 + c * 0.01), 8) * (dimmed ? 0.25 : 1), outline: lit ? `7px solid ${C.ink}` : undefined, ...(lit ? { transform: 'scale(1.06)' } : {}) }}>{v}</div>
              );
            })}
          </div>
        ))}
        {[0, 1, 2, 3].map((k) => (
          <div key={k} style={{ position: 'absolute', left: 1100, top: 220 + k * 120, display: 'flex', alignItems: 'center', gap: 24, opacity: ease(f, L(2, 0.05), 10) }}>
            <div style={{ width: 230, height: 90, borderRadius: 24, background: SP[k], color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{nm(k)}</div>
            <div style={{ fontSize: 76, fontWeight: 900, color: count(k) === 6 ? C.green : C.ink, minWidth: 90 }}>{count(k)}</div>
          </div>
        ))}
      </div>
      {f >= L(3, 0) && f < L(4, 0.0) + 14 && (
        <>
          <div style={{ opacity: ease(f, L(3, 0), 12) * (1 - ease(f, L(4, 0.0), 12)) }}>
            <Loop4 show={L(3, 0)} crowd labels={['home', '1', '2', '3']} />
            <Centre at={L(3, 0.4)} lines={[{ t: 'one roll' }]} />
            <LB x={1080} y={220} at={L(3, 0.15)} size={44} color={C.ink}>before</LB>
            <LB x={1080} y={430} at={L(3, 0.6)} size={44} color={C.ink}>after one roll</LB>
            {[0, 1].map((row) => (
              <div key={row} style={{ position: 'absolute', left: 1080, top: 290 + row * 210, display: 'flex', gap: 18, ...fadeUp(f, L(3, row === 0 ? 0.2 : 0.65)) }}>
                {range(4).map((k) => (
                  <div key={k} style={{ width: 120, height: 100, borderRadius: 24, background: SP[k], color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>6</div>
                ))}
              </div>
            ))}
          </div>
        </>
      )}
      <div style={{ opacity: stripO }}>
        <LB x={92} y={120} at={L(4, 0.05)} size={38}>a long run of rolls: the token's spot each time</LB>
        {STRIP.map((v, i) => (
          <div key={i} style={{ position: 'absolute', left: cellX(i), top: 170, width: 56, height: 56, borderRadius: 14, background: SP[v], opacity: ease(f, L(4, 0.04 + i * 0.012), 8) }} />
        ))}
        {homes.map((i) => (
          <div key={i} style={{ position: 'absolute', left: cellX(i) + 59, top: 150, width: 0, height: 96, borderLeft: `5px dashed ${C.ink}`, opacity: ease(f, L(5, 0.1 + i * 0.01), 10) }} />
        ))}
        <div style={{ position: 'absolute', left: cellX(3), top: 250, width: 4 * 62 - 6, height: 20, borderLeft: `6px solid ${C.ink}`, borderRight: `6px solid ${C.ink}`, borderBottom: `6px solid ${C.ink}`, borderRadius: '0 0 14px 14px', boxSizing: 'border-box', opacity: ease(f, L(5, 0.4), 10) }} />
        <LB x={cellX(3) + 121} y={280} at={L(5, 0.45)} size={42} color={C.ink} w={660} align="center">about 4 rolls per game</LB>
      </div>
      <div style={{ opacity: barO }}>
        <LB x={560} y={355} at={L(4, 0.5)} size={38} w={800}>how often the token visits each spot</LB>
        {range(4).map((k) => (
          <div key={k} style={{ position: 'absolute', left: 560 + k * 200, top: 440, width: 150, height: 220, borderRadius: '18px 18px 0 0', background: SP[k], color: '#fff', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 14, transformOrigin: 'bottom', transform: `scaleY(${ease(f, L(4, 0.55 + k * 0.05), 14)})` }}>
            <Tex tex="\dfrac14" size={64} />
          </div>
        ))}
        {range(4).map((k) => (
          <div key={k} style={{ position: 'absolute', left: 560 + k * 200, top: 668, width: 150, textAlign: 'center', fontSize: 36, fontWeight: 900, color: SP[k] }}>{k === 0 ? 'home' : `spot ${k}`}</div>
        ))}
      </div>
      <Chip x={500} y={330} w={920} h={110} at={L(6, 0.2)} bg={C.green} size={54}>fast check: fair share</Chip>
      <Chip x={500} y={500} w={920} h={110} at={L(6, 0.6)} bg={C.violet} size={54}>show your work: equations</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; at: number; letter: string; value: string; title: string; children?: React.ReactNode }> = ({ x, y, w, h, at: a, letter, value, title, children }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = ease(f, a, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: '#fff5f5', border: `6px solid ${C.red}`, borderRadius: 30, boxSizing: 'border-box', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: 18, display: 'flex', alignItems: 'center', gap: 16, fontSize: 40, fontWeight: 900, color: C.red }}>
        <span style={{ background: C.red, color: '#fff', borderRadius: 16, padding: '2px 18px' }}>{letter}</span>
        <span style={{ fontSize: 48 }}>{value}</span>
        <span style={{ fontSize: 36, color: C.ink }}>{title}</span>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <TrapCard x={50} y={110} w={900} h={410} at={L(0, 0.02)} letter="D" value="6" title="Game 1: stop at a 4">
        <TX x={24} y={90} at={L(1, 0.05)} tex="\dfrac16 \text{ per roll}" size={46} />
        <TX x={24} y={192} at={L(1, 0.45)} tex="1 \div \dfrac16 = 6 \text{ rolls}" size={46} color="#c62828" />
        <LB x={24} y={298} at={L(2, 0.5)} size={38} color={C.ink} w={500}>more ways to stop</LB>
        <LB x={24} y={342} at={L(2, 0.6)} size={44} color={C.green} w={500} weight={900}>→ shorter</LB>
      </TrapCard>
      <Stage>
        <LoopG cx={790} cy={355} R={75} r={28} show={L(2, 0.0)} labels={['home', '1', '2', '3']} tokens={[{ at: L(2, 0.0), spot: 1 }]} />
        <MovesG cx={790} cy={355} R={75} r={28} from={1} font={26} items={[{ steps: 3, label: '3', at: L(2, 0.35), color: C.green }]} />
      </Stage>
      <TrapCard x={970} y={110} w={900} h={410} at={L(3, 0.02)} letter="A" value="3" title="forgot the first roll">
        <div style={{ position: 'absolute', left: 30, top: 130, display: 'flex', alignItems: 'center', gap: 12, ...fadeUp(f, L(3, 0.25)) }}>
          <span style={{ border: `5px dashed ${C.red}`, borderRadius: 18, padding: '0 14px', color: C.red }}><Tex tex="1 +" size={64} /></span>
          <Tex tex="\dfrac{2x + 2y + z}{6}" size={64} />
          <Tex tex="= 3" size={64} />
        </div>
        <LB x={30} y={310} at={L(3, 0.6)} size={40} color={C.red} w={800}>the red “1 +” is missing</LB>
      </TrapCard>
      <TrapCard x={50} y={540} w={1820} h={310} at={L(4, 0.02)} letter="C · E" value="5 · 8" title="too many">
        <TX x={30} y={92} at={L(4, 0.3)} tex="x = \dfrac{98}{25} \approx 3.92" size={46} />
        <TX x={680} y={92} at={L(5, 0.1)} tex="y = \dfrac{84}{25}" size={46} />
        <TX x={1130} y={92} at={L(5, 0.5)} tex="z = \dfrac{86}{25}" size={46} />
        <Chip x={30} y={212} w={470} h={64} at={L(6, 0.3)} bg={SP[1]} size={34}>x: slowest, under 4</Chip>
        <TX x={620} y={212} at={L(7, 0.1)} tex="E < 1 + 4 = 5" size={52} color="#c62828" />
        <div style={{ position: 'absolute', left: 1180, top: 216, display: 'flex', gap: 30, fontSize: 52, fontWeight: 900, ...fadeUp(f, L(7, 0.5)) }}>
          {['C 5', 'E 8'].map((t) => (
            <span key={t} style={{ position: 'relative', color: C.muted }}>
              {t}
              <span style={{ position: 'absolute', left: -8, right: -8, top: '52%', height: 8, background: C.red, borderRadius: 4, transform: `scaleX(${ease(f, L(7, 0.6), 10)})`, transformOrigin: 'left' }} />
            </span>
          ))}
        </div>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VariantQ: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 200, top: 150, width: 1520, height: 520, background: C.card, borderRadius: 32, boxShadow: '0 8px 26px rgba(30,40,80,0.1)', ...fadeUp(f, 6) }} />
      <Text x={260} y={190} w={1400} size={54} weight={900} color={C.violet} style={fadeUp(f, 8)}>A four-sided die</Text>
      <div style={{ position: 'absolute', left: 260, top: 290, display: 'flex', gap: 28, ...fadeUp(f, L(0, 0.3)) }}>
        {range(4).map((i) => (
          <div key={i} style={{ width: 130, height: 130, borderRadius: 26, background: C.violetSoft, border: `6px solid ${C.violet}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, color: '#5b3fe0', ...fadeUp(f, L(0, 0.3 + i * 0.12), 10) }}>{i + 1}</div>
        ))}
      </div>
      <Text x={260} y={460} w={1400} size={56} weight={800} style={fadeUp(f, L(1, 0.05))}>Roll until the running total is a <Mark on={L(1, 0.3)}>multiple of 3</Mark>.</Text>
      <Text x={260} y={550} w={1400} size={56} weight={900} style={fadeUp(f, L(1, 0.5))}>Expected number of rolls?</Text>
    </>
  );
};

const VariantA: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const faces = [{ f: 1, t: '1 step' }, { f: 2, t: '2 steps' }, { f: 3, t: 'full lap' }, { f: 4, t: '1 step' }];
  const tabO = ease(f, 4, 10) * (1 - ease(f, L(4, 0.0), 12));
  const rowsO = 1 - ease(f, L(4, 0.0), 12);
  const tab5 = ease(f, L(5, 0.05), 12);
  return (
    <>
      <Stage>
        <LoopG n={3} labels={['home', '1', '2']} letters={[null, ['x', 0], ['y', 0]]} tokens={[{ at: 0, spot: f < L(2, 0.0) ? 1 : 2 }]} />
        <MovesG n={3} from={1} items={[
          { steps: 1, label: '1 · 4', at: L(1, 0.15), out: L(2, 0.0) },
          { steps: 2, label: '2', at: L(1, 0.4), out: L(2, 0.0) },
          { steps: 0, label: '3 · stay', at: L(1, 0.6), out: L(2, 0.0) },
        ]} />
        <MovesG n={3} from={2} items={[
          { steps: 1, label: '1 · 4', at: L(2, 0.15), out: L(3, 0.0) },
          { steps: 2, label: '2', at: L(2, 0.4), out: L(3, 0.0) },
          { steps: 0, label: '3 · stay', at: L(2, 0.6), out: L(3, 0.0) },
        ]} />
      </Stage>
      <div style={{ opacity: tabO }}>
        {faces.map((fc, i) => (
          <div key={i} style={{ position: 'absolute', left: 1080, top: 120 + i * 62, width: 400, height: 56, display: 'flex', alignItems: 'center', gap: 18, fontSize: 40, fontWeight: 900, ...fadeUp(f, 8 + i * 4, 10) }}>
            <span style={{ width: 60, height: 52, borderRadius: 14, background: C.card, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{fc.f}</span> → {fc.t}
          </div>
        ))}
      </div>
      <div style={{ opacity: rowsO }}>
        <Eq y={380} at={L(1, 0.25)} tex="4x = 4 + x + 2y" size={48} />
        <Eq y={445} at={L(1, 0.65)} tex="3x = 4 + 2y" size={48} />
        <Eq y={525} at={L(2, 0.5)} tex="3y = 4 + x" size={48} />
        <Eq y={615} at={L(3, 0.2)} tex="3x + 3y = 8 + x + 2y" size={48} />
      </div>
      <Eq y={700} at={L(3, 0.6)} tex="2x + y = 8" size={50} dim={1 - ease(f, L(5, 0.0), 10)} />
      <Eq y={130} at={L(4, 0.1)} tex="E = 1 + \dfrac{2x + y}{4} = 1 + 2 = 3" size={50} />
      <Answer x={1740} y={700} value="3" start={L(4, 0.8)} chime={CHIME} />
      <div style={{ opacity: tab5 }}>
        <LB x={1080} y={300} at={L(5, 0.1)} size={34}>landing spots</LB>
        {[[1, 2, 0, 1], [2, 0, 1, 2], [0, 1, 2, 0]].map((row, r) => (
          <div key={r}>
            <div style={{ position: 'absolute', left: 1080, top: 352 + r * 80 + 12, fontSize: 34, fontWeight: 900, color: SP[r] }}>from {r === 0 ? 'home' : r}</div>
            {row.map((v, c) => (
              <div key={c} style={{ position: 'absolute', left: 1280 + c * 90, top: 352 + r * 80, width: 82, height: 68, borderRadius: 16, background: SP[v], color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
            ))}
          </div>
        ))}
        <LB x={1080} y={612} at={L(5, 0.4)} size={40} color={C.ink} w={700}>each spot gets 4 cells</LB>
        <Chip x={1080} y={662} w={520} h={80} at={L(5, 0.65)} bg={C.green} size={44}>3 spots → 3 rolls</Chip>
      </div>
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 200, width: 1400, height: 420, background: C.card, borderRadius: 36, boxShadow: '0 10px 30px rgba(30,40,80,0.1)', ...fadeUp(f, 4) }} />
      <Text x={330} y={225} w={1260} size={50} weight={900} color={C.violet} style={fadeUp(f, 8)}>The big idea</Text>
      <Text x={330} y={330} w={1260} size={62} weight={900} style={fadeUp(f, L(0, 0.3))}>Each remainder = a spot.</Text>
      <Text x={330} y={440} w={1260} size={62} weight={900} color={C.primary} style={fadeUp(f, L(0, 0.6))}>One equation per spot.</Text>
      <SignOff start={at(s, 1, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(['A fair die, rolled again and again.', 'Stop at a multiple of 4.', 'Expected number of rolls?'], true),
  'sol1-loop': SolLoop,
  'sol1-moves': SolMoves,
  'sol1-spot1': SolSpot1,
  'sol1-spots23': SolSpots23,
  'sol1-start': SolStart,
  'sol1-add': SolAdd,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(['A four-sided die: 1, 2, 3, 4.', 'Stop at a multiple of 3.', 'Expected number of rolls?'], false),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a big die showing 4, "vs", the 4-spot loop (home green on top, token on spot 1). No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which', 'Game Is', <span style={{ color: C.red }}>Longer?</span>]}>
    <svg viewBox="0 0 660 600" style={{ width: '100%', height: '100%' }}>
      <foreignObject x={0} y={190} width={240} height={240}>
        <Die v={4} size={220} style={{ margin: 10 }} />
      </foreignObject>
      <text x={290} y={320} fontSize={64} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="central">vs</text>
      <LoopG show={-100} cx={485} cy={310} R={100} r={44} labels={['home', '1', '2', '3']} tokens={[{ at: -100, spot: 1 }]} />
    </svg>
  </ThumbFrame>
);

export type { Scene };

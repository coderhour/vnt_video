import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-not-first-not-last-row';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = C.red;
const GRN = C.green;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- small UI ----------

const Answer: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sc = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {sc > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 88 : 120, fontWeight: 900, transform: `scale(${sc})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', fontWeight: p > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};

/** A letter that takes its rule colour when it is read. */
const Nm: React.FC<{ on: number; c: string; children: React.ReactNode }> = ({ on, c, children }) => {
  const f = useCurrentFrame();
  return <span style={{ color: f >= on ? c : undefined, fontWeight: f >= on ? 900 : undefined }}>{children}</span>;
};

const Chip: React.FC<{ x: number; y: number; color?: string; fill?: string; size?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, color = C.ink, fill = C.card, size = 48, center, style, children }) => (
  <div style={{ position: 'absolute', left: center ? x - 900 : x, top: y, width: center ? 1800 : undefined, display: center ? 'flex' : undefined, justifyContent: 'center', pointerEvents: 'none' }}>
    <div style={{ background: fill, border: `5px solid ${color === C.ink ? C.line : color}`, color, borderRadius: 22, padding: '8px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...style }}>
      {children}
    </div>
  </div>
);

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? GRN : RED} />
    {ok ? (
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    )}
  </svg>
);

/** KaTeX row; `strike` 0..1 draws a red bar through the whole row. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; center?: boolean; strike?: number; o?: number }> = ({ x, y, tex, start, size = 58, color = C.ink, center, strike = 0, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: o }}>
      <div style={{ ...fadeUp(f, start), position: 'relative', display: 'inline-block' }}>
        <Tex tex={tex} size={size} color={color} />
        {strike > 0 && <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 9, marginTop: -4, borderRadius: 5, background: RED, transformOrigin: 'left', transform: `scaleX(${strike})` }} />}
      </div>
    </div>
  );
};

/** A row that grows term by term: each step replaces the previous one (same left edge, same size). */
const Build: React.FC<{ x: number; y: number; size?: number; color?: string; center?: boolean; steps: { tex: string; at: number }[] }> = ({ x, y, size = 60, color = C.ink, center, steps }) => {
  const f = useCurrentFrame();
  const cur = [...steps].reverse().find((s) => f >= s.at);
  if (!cur) return null;
  const idx = steps.indexOf(cur);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, ...(idx === 0 ? fadeUp(f, cur.at, 10) : {}) }}>
      <Tex tex={cur.tex} size={size} color={color} />
    </div>
  );
};

const TrapCard: React.FC<{ x: number; y: number; value: string; start: number; w?: number }> = ({ x, y, value, start, w = 400 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '12px 28px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 64, fontWeight: 900, boxShadow: '0 8px 30px rgba(239,67,67,0.16)', ...fadeUp(f, start) }}>
      <span style={{ color: RED }}>{value}</span>
      <span style={{ marginLeft: 'auto' }}>
        <Mk ok={false} size={58} />
      </span>
    </div>
  );
};



// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; throws when it is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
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
    cur = -1;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) {
        cur = k + t.length;
        break;
      }
    }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};

// ---------- letter tiles, spots, signs ----------

const GR = C.primary; // A / M (first)
const VI = C.violet; // B / H (last)
const GRY = '#9aa1b0';
type K = 'a' | 'b' | 'n';
const KC: Record<K, { s: string; f: string }> = { a: { s: GR, f: '#d5f5e8' }, b: { s: VI, f: '#e4dfff' }, n: { s: GRY, f: '#eceef3' } };
const kOf = (l: string): K => (l === 'A' ? 'a' : l === 'B' ? 'b' : 'n');
const LEFT: Record<number, number> = { 4: 564, 5: 462 };
const PX = (i: number, n = 5) => LEFT[n] + 204 * i + 90;
const RY = 440; // row centre in the solution scenes

/** A letter tile. */
const Tl: React.FC<{ x: number; y?: number; l: string; o?: number; dy?: number; ring?: string; s?: number; v?: boolean }> = ({ x, y = RY, l, o = 1, dy = 0, ring, s = 1, v }) => {
  if (o <= 0) return null;
  const k = KC[v ? (l === 'M' ? 'a' : l === 'H' ? 'b' : 'n') : kOf(l)];
  return (
    <g opacity={o} transform={`translate(${x} ${y + dy}) scale(${s})`}>
      {ring && <rect x={-80} y={-80} width={160} height={160} rx={36} fill="none" stroke={ring} strokeWidth={9} />}
      <rect x={-65} y={-65} width={130} height={130} rx={26} fill={k.f} stroke={k.s} strokeWidth={7} />
      <text y={4} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={88} textAnchor="middle" dominantBaseline="central">
        {l}
      </text>
    </g>
  );
};

const Spot: React.FC<{ x: number; y?: number; o?: number; glow?: string; dim?: number }> = ({ x, y = RY, o = 1, glow, dim = 1 }) =>
  o <= 0 ? null : <rect x={x - 80} y={y - 80} width={160} height={160} rx={30} fill={glow ? `${glow}22` : '#eef0f4'} stroke={glow ?? C.line} strokeWidth={glow ? 8 : 5} opacity={o * dim} />;

const Spots: React.FC<{ n?: number; y?: number; o?: number }> = ({ n = 5, y = RY, o = 1 }) => (
  <>
    {range(n).map((i) => (
      <Spot key={i} x={PX(i, n)} y={y} o={o} />
    ))}
  </>
);

/** Rounded bracket over spots a..b (inclusive). */
const Brk: React.FC<{ a: number; b: number; color: string; o?: number; y?: number; n?: number }> = ({ a, b, color, o = 1, y = RY, n = 5 }) =>
  o <= 0 ? null : <rect x={PX(a, n) - 96} y={y - 96} width={PX(b, n) - PX(a, n) + 192} height={192} rx={44} fill={color} fillOpacity={0.1} stroke={color} strokeWidth={7} strokeDasharray="18 12" opacity={o} />;

/** No-entry sign with a letter: that letter may not stand in the spot below it. */
const Ban: React.FC<{ x: number; y: number; l: string; o?: number }> = ({ x, y, l, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={58} fill="#fff" stroke={RED} strokeWidth={10} />
      <text x={x} y={y + 3} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central">
        {l}
      </text>
      <path d={`M${x - 41} ${y - 41} L${x + 41} ${y + 41}`} stroke={RED} strokeWidth={7} strokeLinecap="round" opacity={0.85} />
    </g>
  );

const Cross: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={30} fill={RED} />
      <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    </g>
  );

const Tick: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={34} fill={GRN} />
      <path d="M-16 1 L-5 12 L17 -12" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** The two rule circles in a box. `d` = distance of their centres (> 2r: apart). */
const Venn2: React.FC<{ cx: number; cy: number; r: number; d: number; id: string; box?: { x: number; y: number; w: number; h: number }; boxO?: number; oa?: number; ob?: number; red?: number; redB?: number; good?: number; lensRing?: number; lensTint?: string; lensText?: string; fs?: number }> = ({ cx, cy, r, d, id, box, boxO = 1, oa = 1, ob = 1, red = 0, redB = red, good = 0, lensRing = 0, lensTint, lensText, fs = 56 }) => {
  const cl = cx - d / 2;
  const cr = cx + d / 2;
  const h = d < 2 * r ? Math.sqrt(r * r - (d * d) / 4) : 0;
  return (
    <g>
      <defs>
        <clipPath id={`v2-${id}`}>
          <circle cx={cl} cy={cy} r={r} />
        </clipPath>
      </defs>
      {box && (
        <g opacity={boxO}>
          <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={28} fill={C.card} stroke={C.line} strokeWidth={5} />
          <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={28} fill={GRN} fillOpacity={0.2 * good} />
        </g>
      )}
      {oa > 0 && (
        <g opacity={oa}>
          <circle cx={cl} cy={cy} r={r} fill="#fff" />
          <circle cx={cl} cy={cy} r={r} fill={GR} fillOpacity={0.2} />
          {red > 0 && <circle cx={cl} cy={cy} r={r} fill={RED} fillOpacity={0.35 * red} />}
          <circle cx={cl} cy={cy} r={r} fill="none" stroke={GR} strokeWidth={7} />
        </g>
      )}
      {ob > 0 && (
        <g opacity={ob}>
          <circle cx={cr} cy={cy} r={r} fill="#fff" />
          <circle cx={cr} cy={cy} r={r} fill={VI} fillOpacity={0.2} />
          {redB > 0 && <circle cx={cr} cy={cy} r={r} fill={RED} fillOpacity={0.35 * redB} />}
          <circle cx={cr} cy={cy} r={r} fill="none" stroke={VI} strokeWidth={7} />
        </g>
      )}
      {oa > 0 && ob > 0 && d < 2 * r && <circle cx={cr} cy={cy} r={r} fill="#5b3fa0" fillOpacity={0.25} clipPath={`url(#v2-${id})`} />}
      {lensTint && d < 2 * r && <circle cx={cr} cy={cy} r={r} fill={lensTint} fillOpacity={0.55} clipPath={`url(#v2-${id})`} />}
      {lensRing > 0 && d < 2 * r && <path d={`M${cx} ${cy - h} A${r} ${r} 0 0 1 ${cx} ${cy + h} A${r} ${r} 0 0 1 ${cx} ${cy - h} Z`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" opacity={lensRing} />}
      {lensText && (
        <text x={cx} y={cy + 3} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central">
          {lensText}
        </text>
      )}
    </g>
  );
};

// ---------- question card ----------

const CHOICES = ['72', '78', '96', '102', '114'];

const ChoiceRow: React.FC<{ y: number; lit?: (i: number) => number; hi?: number; start?: number; left?: number }> = ({ y, lit, hi, start = 0, left }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: left ?? 0, right: left === undefined ? 0 : undefined, top: y, display: 'flex', gap: 20, justifyContent: left === undefined ? 'center' : undefined }}>
      {CHOICES.map((c, i) => {
        const l = lit ? lit(i) : 0;
        const g = hi === i;
        return (
          <div key={c} style={{ ...fadeUp(f, start, 8), background: g ? 'rgba(33,196,93,0.22)' : l > 0.5 ? C.primarySoft : C.card, border: `4px solid ${g ? GRN : l > 0.5 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, marginRight: 12 }}>({'ABCDE'[i]})</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const cardStyle: React.CSSProperties = { position: 'absolute', left: 100, top: 165, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 50px', fontSize: 48, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };

const QCard: React.FC<{ marks?: [number, number, number]; names?: [number, number] }> = ({ marks = [-999, -999, -999], names = [-999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardStyle, ...fadeUp(f, 0, 8) }}>
      <Mark on={marks[0]}>The letters A, B, C, D and E are arranged in a row.</Mark>{' '}
      <Mark on={marks[1]}>
        <Nm on={names[0]} c={GR}>A</Nm> may not be first, and <Nm on={names[1]} c={VI}>B</Nm> may not be last.
      </Mark>{' '}
      <Mark on={marks[2]}>How many arrangements are possible?</Mark>
    </div>
  );
};

const VCard: React.FC<{ names?: [number, number] }> = ({ names = [-999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardStyle, ...fadeUp(f, 0, 8) }}>
      Arrange the letters M, A, T and H in a row. <Nm on={names[0]} c={GR}>M</Nm> may not be first, and <Nm on={names[1]} c={VI}>H</Nm> may not be last. How many ways?
    </div>
  );
};

// ---------- scenes ----------

const ORD = ['ABCDE', 'CEABD', 'EBDAC', 'DACEB'];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stages = [8, 38, 66];
  const glow = ease(f, wf(scene, 0, 'each end'), 10);
  // current and previous order by time
  let k = 0;
  stages.forEach((s, i) => {
    if (f >= s) k = i + 1;
  });
  const p = k === 0 ? 1 : ease(f, stages[k - 1], 24);
  const from = ORD[Math.max(0, k - 1)];
  const to = ORD[k];
  return (
    <Stage>
      {range(5).map((i) => {
        const end = i === 0 || i === 4;
        return <Spot key={i} x={PX(i)} y={520} glow={end && glow > 0 ? GRN : undefined} />;
      })}
      {'ABCDE'.split('').map((l) => (
        <Tl key={l} x={lerp(PX(from.indexOf(l)), PX(to.indexOf(l)), p)} y={520} l={l} dy={Math.sin(Math.PI * p) * -50 * (k === 0 ? 0 : 1)} o={ease(f, 0, 6)} />
      ))}
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 590;
  const tt = sq(scene, 1, 'a b c d e', 'letters');
  const st = [wf(scene, 4, 'seventy two'), wf(scene, 4, 'seventy eight'), wf(scene, 4, 'ninety six'), wf(scene, 4, 'one hundred two'), wf(scene, 4, 'one hundred fourteen')];
  return (
    <>
      <QCard marks={[at(scene, 1, 0), at(scene, 2, 0), at(scene, 3, 0)]} names={[wf(scene, 2, 'letter a', 1), wf(scene, 2, 'letter b', 1)]} />
      <Stage>
        <Spots y={y} />
        {'ABCDE'.split('').map((l, i) => {
          const p = ease(f, tt[i], 10);
          return <Tl key={l} x={PX(i)} y={y} l={l} o={p} dy={(1 - p) * -50} />;
        })}
        <Ban x={PX(0)} y={440} l="A" o={ease(f, wf(scene, 2, 'first'), 10)} />
        <Ban x={PX(4)} y={440} l="B" o={ease(f, wf(scene, 2, 'last'), 10)} />
      </Stage>
      <ChoiceRow
        y={715}
        start={24}
        lit={(i) => (f >= st[i] && f < (i < 4 ? st[i + 1] : st[4] + 40) ? 1 : 0)}
      />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 590;
  const cde = sq(scene, 0, 'c d e', 'letters');
  const m1 = wf(scene, 1, 'the row', 1);
  const m2 = wf(scene, 1, 'but the row', 2);
  const o0 = 'ABCDE';
  const o1 = 'BACDE';
  const o2 = 'ACDEB';
  const p1 = ease(f, m1, 24);
  const p2 = ease(f, m2, 24);
  const posOf = (l: string) => {
    const a = lerp(o0.indexOf(l), o1.indexOf(l), p1);
    return lerp(a, o2.indexOf(l), p2) * 1;
  };
  const px = (l: string) => PX(0) + 204 * posOf(l);
  const hop = Math.sin(Math.PI * p1) * -50 * (p2 > 0 ? 0 : 1) + Math.sin(Math.PI * p2) * -50;
  const tick = ease(f, wf(scene, 1, 'fine'), 8) * (1 - ease(f, m2, 6));
  return (
    <>
      <QCard />
      <Stage>
        <Spots y={y} />
        {o0.split('').map((l) => {
          const ci = 'CDE'.indexOf(l);
          const ring = ci >= 0 && f >= cde[ci] && f < m1 ? '#6b7280' : undefined;
          return <Tl key={l} x={px(l)} y={y} l={l} dy={hop} ring={ring} />;
        })}
        <Ban x={PX(0)} y={440} l="A" />
        <Ban x={PX(4)} y={440} l="B" />
        <Tick x={PX(4) + 150} y={y} o={tick} />
        <Cross x={PX(0) + 56} y={y - 56} o={ease(f, wf(scene, 1, 'breaks'), 8)} />
        <Cross x={PX(4) + 56} y={y - 56} o={ease(f, wf(scene, 1, 'both'), 8)} />
      </Stage>
      <ChoiceRow y={715} start={-100} />
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <>
          <VCard />
          <Stage>
            <Spots n={4} y={590} />
            {'MATH'.split('').map((l, i) => (
              <Tl v key={l} x={PX(i, 4)} y={590} l={l} />
            ))}
            <Ban x={PX(0, 4)} y={440} l="M" />
            <Ban x={PX(3, 4)} y={440} l="H" />
          </Stage>
        </>
      ) : (
        <>
          <QCard />
          <Stage>
            <Spots y={460} />
            {'ABCDE'.split('').map((l, i) => (
              <Tl key={l} x={PX(i)} y={460} l={l} />
            ))}
          </Stage>
          <ChoiceRow y={590} start={-100} left={100} />
        </>
      )}
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: '1700px 540px', opacity: ease(f, 0, 6) }}>
        <Countdown scene={scene} seconds={5} x={1700} y={558} tick={TICK} />
      </div>
    </>
  );
};

const SolTitle: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center', fontSize: 56, fontWeight: 900, ...fadeUp(f, start) }}>{children}</div>
  );
};

const CountTxt: React.FC<{ x: number; y: number; n: number; start: number; color?: string }> = ({ x, y, n, start, color = VI }) => {
  const f = useCurrentFrame();
  return (
    <Text x={x} y={y} w={120} size={68} weight={900} color={color} align="center" style={fadeUp(f, start, 10)}>
      {n}
    </Text>
  );
};

const BOX = { x: 980, y: 548, w: 880, h: 272 };
const BCX = BOX.x + BOX.w / 2;
const BCY = 734;
const C0 = 1330; // centre of the two circles while they are apart (d = 420)
const APART = 420;
const TOGETHER = 90;
const CT = 1420; // centre when they overlap

/** Label next to / above a rule circle: name, then its count. */
const Lab: React.FC<{ x: number; y: number; w?: number; color: string; start: number; n?: number; nStart?: number; children: React.ReactNode }> = ({ x, y, w = 300, color, start, n, nStart = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <Text x={x} y={y} w={w} size={48} weight={900} color={color} align="center" style={{ ...fadeUp(f, start, 10), whiteSpace: 'nowrap' }}>
      {children}
      {n !== undefined && <span style={{ color: C.ink, opacity: f >= nStart ? 1 : 0 }}> {n}</span>}
    </Text>
  );
};

const Cnt: React.FC<{ x: number; y: number; t: number; v: string; color?: string; w?: number }> = ({ x, y, t, v, color = C.ink, w = 120 }) => {
  const f = useCurrentFrame();
  return (
    <Text x={x} y={y} w={w} size={72} weight={900} color={color} align="center" style={{ ...fadeUp(f, t, 10), position: 'absolute' }}>
      {v}
    </Text>
  );
};

const S1Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tm = sq(scene, 1, 'five four three two one');
  const tAll = wf(scene, 1, 'one hundred twenty');
  const tLockA = wf(scene, 2, 'a is first');
  const tFreeA = wf(scene, 2, 'other four');
  const tLockB = wf(scene, 4, 'b is last');
  const tFreeB = wf(scene, 4, 'other four');
  const base = 'ABCDE';
  const inI4 = f >= L(4);
  const inI2 = f >= L(2) && !inI4;
  const nm = (_n: number, t: number) => ({ o: ease(f, t, 10), dy: (1 - ease(f, t, 10)) * -60 });
  const tiles: { l: string; i: number; o: number; dy: number; ring?: string }[] = [];
  if (!inI2 && !inI4) {
    base.split('').forEach((l, i) => {
      const d = nm(i, tm[i]);
      tiles.push({ l, i, ...d });
    });
  } else if (inI2) {
    const fadeOut = 1 - ease(f, tLockA, 8);
    tiles.push({ l: 'A', i: 0, o: 1, dy: 0, ring: f >= tLockA ? RED : undefined });
    ['B', 'C', 'D', 'E'].forEach((l, k) => {
      const lock = f >= tLockA;
      const d = nm(k, tFreeA + k * 4);
      const drop = f >= tFreeA + k * 4;
      tiles.push({ l, i: k + 1, o: drop ? d.o : lock ? fadeOut : 1, dy: drop ? d.dy : 0 });
    });
  } else {
    const fadeOut = 1 - ease(f, tLockB, 8);
    tiles.push({ l: 'B', i: 4, o: 1, dy: 0, ring: f >= tLockB ? RED : undefined });
    ['A', 'C', 'D', 'E'].forEach((l, k) => {
      const lock = f >= tLockB;
      const d = nm(k, tFreeB + k * 4);
      const drop = f >= tFreeB + k * 4;
      tiles.push({ l, i: k, o: drop ? d.o : lock ? fadeOut : 1, dy: drop ? d.dy : 0 });
    });
  }
  // the 'A first' circle comes in on the count, the 'B last' circle on its count
  const tA = wf(scene, 3, 'twenty four');
  const tB = wf(scene, 4, 'twenty four');
  return (
    <>
      <SolTitle start={4}>Take away, add back</SolTitle>
      <Stage>
        <Spots y={RY} />
        <Brk a={1} b={4} color={GR} o={inI2 ? ease(f, tFreeA, 10) : 0} y={RY} />
        <Brk a={0} b={3} color={VI} o={inI4 ? ease(f, tFreeB, 10) : 0} y={RY} />
        {tiles.map((t) => (
          <Tl key={t.l} x={PX(t.i)} l={t.l} o={t.o} dy={t.dy} ring={t.ring} />
        ))}
        <Venn2 id="g" cx={C0} cy={BCY} r={72} d={APART} box={{ ...BOX }} boxO={ease(f, tAll - 6, 10)} oa={ease(f, tA - 8, 10)} ob={ease(f, tB - 8, 10)} />
      </Stage>
      {[5, 4, 3, 2, 1].map((n, i) => (
        <div key={i} style={{ opacity: f < L(2) ? 1 : 0 }}>
          <CountTxt x={PX(i)} y={262} n={n} start={tm[i] - 4} />
        </div>
      ))}
      {[4, 3, 2, 1].map((n, i) => {
        const t = sq(scene, 3, 'four three two one');
        return (
          <div key={i} style={{ opacity: f >= L(3) && f < L(4) ? 1 : 0 }}>
            <CountTxt x={PX(i + 1)} y={262} n={n} start={t[i] - 4} color={GR} />
          </div>
        );
      })}
      <Build
        x={110}
        y={590}
        size={60}
        steps={[
          { tex: '5', at: tm[0] },
          { tex: '5 \\times 4', at: tm[1] },
          { tex: '5 \\times 4 \\times 3', at: tm[2] },
          { tex: '5 \\times 4 \\times 3 \\times 2', at: tm[3] },
          { tex: '5 \\times 4 \\times 3 \\times 2 \\times 1', at: tm[4] },
          { tex: '5 \\times 4 \\times 3 \\times 2 \\times 1 = 120', at: tAll },
          ...(f >= L(3) ? [{ tex: '\\text{A first: } 4', at: sq(scene, 3, 'four three two one')[0] }, { tex: '\\text{A first: } 4 \\times 3', at: sq(scene, 3, 'four three two one')[1] }, { tex: '\\text{A first: } 4 \\times 3 \\times 2', at: sq(scene, 3, 'four three two one')[2] }, { tex: '\\text{A first: } 4 \\times 3 \\times 2 \\times 1', at: sq(scene, 3, 'four three two one')[3] }, { tex: '\\text{A first: } 4 \\times 3 \\times 2 \\times 1 = 24', at: tA }] : []),
        ]}
      />
      <Eq x={110} y={690} tex="\text{B last: } 24" start={tB} size={60} color={VI} />
      <div style={{ opacity: ease(f, tAll, 10) }}>
        <Text x={BCX} y={BOX.y + 8} w={BOX.w} size={64} weight={900} color={C.ink} align="center">
          120 rows
        </Text>
      </div>
      <Lab x={C0 - APART / 2 + 205} y={BCY - 30} w={190} color={GR} start={tA - 8}>
        A first
      </Lab>
      <Lab x={C0 + APART / 2 + 195} y={BCY - 30} w={170} color={VI} start={tB - 8}>
        B last
      </Lab>
      <Cnt x={C0 - APART / 2} y={BCY - 48} t={tA} v="24" color={GR} />
      <Cnt x={C0 + APART / 2} y={BCY - 48} t={tB} v="24" color={VI} />
    </>
  );
};

const S1Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tCirc = -30; // held over from the scene before
  const t24 = -30;
  const tCare = wf(scene, 0, 'careful');
  const tBoth = wf(scene, 0, 'both groups');
  const tA = wf(scene, 1, 'a first');
  const tB = wf(scene, 1, 'b last');
  const cde = sq(scene, 1, 'c d e', 'with');
  const nums = sq(scene, 1, 'three two one', 'middle');
  const t6 = wf(scene, 1, 'six rows', 0);
  const tTwice = wf(scene, 2, 'twice');
  const tAdd = wf(scene, 2, 'add six back');
  const pp = ease(f, tCare, 16);
  const dd = lerp(APART, TOGETHER, pp);
  const cx = lerp(C0, CT, pp);
  const labA = cx - dd / 2 - 110 * pp;
  const labB = cx + dd / 2 + 110 * pp;
  const fin = L(3);
  const out = 1 - ease(f, fin - 2, 10);
  const t3 = [wf(scene, 3, 'one hundred twenty'), wf(scene, 3, 'twenty four', 0, 0, 0), wf(scene, 3, 'twenty four', 0, 0, 1), wf(scene, 3, 'plus six', 1), wf(scene, 3, 'is')];
  const tint = f >= tAdd - 4 ? GRN : f >= tTwice ? RED : undefined;
  return (
    <>
      <SolTitle start={4}>The overlap</SolTitle>
      <div style={{ opacity: out }}>
        <Stage>
          <Spots y={RY} />
          {f >= tA && <Tl x={PX(0)} l="A" y={RY} o={ease(f, tA, 8)} ring={RED} />}
          {f >= tB && <Tl x={PX(4)} l="B" y={RY} o={ease(f, tB, 8)} ring={RED} />}
          {'CDE'.split('').map((l, i) => {
            const p = ease(f, cde[i], 10);
            return <Tl key={l} x={PX(i + 1)} l={l} o={p} dy={(1 - p) * -60} />;
          })}
          <Venn2
            id="o"
            cx={cx}
            cy={BCY}
            r={76}
            d={dd}
            box={{ ...BOX }}
            boxO={ease(f, tCirc - 6, 10)}
            oa={ease(f, tCirc, 10)}
            ob={ease(f, tCirc, 10)}
            lensRing={ease(f, tBoth, 12)}
            lensTint={tint}
            lensText={f >= t6 ? '6' : undefined}
          />
        </Stage>
        {nums.map((t, i) => (
          <CountTxt key={i} x={PX(i + 1)} y={262} n={3 - i} start={t - 4} />
        ))}
        <Lab x={labA} y={562} w={300} color={GR} start={tCirc} n={24} nStart={t24}>
          A first
        </Lab>
        <Lab x={labB} y={562} w={300} color={VI} start={tCirc} n={24} nStart={t24}>
          B last
        </Lab>
        <Build
          x={110}
          y={570}
          size={60}
          steps={[
            { tex: '3', at: nums[0] },
            { tex: '3 \\times 2', at: nums[1] },
            { tex: '3 \\times 2 \\times 1', at: nums[2] },
            { tex: '3 \\times 2 \\times 1 = 6', at: t6 },
          ]}
        />
        <Eq x={110} y={655} tex="-\,6 \text{ twice}" start={tTwice} size={60} color={RED} />
        <Eq x={110} y={735} tex="+\,6 \text{ once}" start={tAdd} size={60} color={GRN} />
      </div>
      {f >= fin - 2 && (
        <>
          <Build
            x={960}
            y={320}
            size={92}
            center
            steps={[
              { tex: '120', at: t3[0] },
              { tex: '120 - 24', at: t3[1] },
              { tex: '120 - 24 - 24', at: t3[2] },
              { tex: '120 - 24 - 24 + 6', at: t3[3] },
              { tex: '120 - 24 - 24 + 6 =', at: t3[4] },
              { tex: '120 - 24 - 24 + 6 = 78', at: L(4) },
            ]}
          />
          {f >= L(4) && (
            <>
              <Confetti x={960} y={580} start={L(4) + 4} seed={7} />
              <Answer x={960} y={580} value="78" start={L(4) + 4} />
            </>
          )}
          <ChoiceRow y={745} start={fin - 100} hi={f >= L(4) ? 1 : undefined} />
        </>
      )}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const RW = 480;
  const l1 = L(1);
  const l3 = L(3);
  const l5 = L(5);
  const fin = L(6);
  const out = 1 - ease(f, fin - 2, 10);
  const cyc0 = sq(scene, 0, 'b c d e', 'can be');
  const cyc3 = sq(scene, 3, 'c d e', 'letter');
  const tCase = wf(scene, 0, 'two cases');
  const tSafe = wf(scene, 1, 'already safe');
  const tOther = wf(scene, 2, 'other four');
  const t24 = wf(scene, 2, 'twenty four');
  const t3a = wf(scene, 3, 'three choices');
  const tBack = wf(scene, 3, "that's three");
  const tLast = wf(scene, 4, 'last spot');
  const tFour = wf(scene, 4, 'four letters');
  const tB = wf(scene, 4, 'b can\'t');
  const tAgain = wf(scene, 4, 'three choices again');
  const tSix = wf(scene, 5, 'six ways');
  const tT = [0, 0, wf(scene, 5, 'times six', 1)];
  const tF = wf(scene, 5, 'fifty four');
  const tSum = [wf(scene, 6, 'twenty four'), wf(scene, 6, 'fifty four'), wf(scene, 6, 'seventy eight')];
  const letter0 = (): string | null => {
    if (f < l1) {
      let r: string | null = null;
      ['B', 'C', 'D', 'E'].forEach((l, i) => {
        if (f >= cyc0[i]) r = l;
      });
      return r;
    }
    if (f >= l3 && f < l5) {
      if (f >= tBack) return 'C';
      let r: string | null = null;
      ['C', 'D', 'E'].forEach((l, i) => {
        if (f >= cyc3[i]) r = l;
      });
      return r;
    }
    if (f >= l1 && f < l3) return 'B';
    return null;
  };
  const l0 = letter0();
  const tiles: { l: string; i: number; o?: number }[] = [];
  if (l0 && f < l5) tiles.push({ l: l0, i: 0 });
  if (f >= l5) {
    ['C', 'B', 'D', 'E', 'A'].forEach((l, i) => tiles.push({ l, i }));
  } else if (f >= tOther && f < l3) {
    [['C', 1], ['A', 2], ['D', 3], ['E', 4]].forEach(([l, i]) => tiles.push({ l: l as string, i: i as number, o: ease(f, tOther + (i as number) * 3, 8) }));
  }
  const minis = ['A', 'B', 'D', 'E'];
  const minO = ease(f, tFour, 8) * (1 - ease(f, l5, 8));
  return (
    <>
      <SolTitle start={4}>Split by the first letter</SolTitle>
      <div style={{ opacity: out }}>
        <Stage>
          {range(5).map((i) => (
            <Spot key={i} x={PX(i)} y={RW} glow={i === 0 && f < l5 && f >= cyc0[0] - 30 && f < l1 + 1 ? GRN : i === 4 && f >= tLast && f < l5 && f >= l3 ? GRN : undefined} />
          ))}
          <Brk a={1} b={4} color={VI} y={RW} o={ease(f, tOther, 10) * (1 - ease(f, l3, 8))} />
          <Brk a={1} b={3} color={C.muted} y={RW} o={ease(f, wf(scene, 5, 'fill'), 10)} />
          {tiles.map((t) => (
            <Tl key={`${t.l}${t.i}`} x={PX(t.i)} y={RW} l={t.l} o={t.o ?? 1} />
          ))}
          <Tick x={PX(0) + 56} y={RW - 56} s={0.8} o={ease(f, tSafe, 8) * (f < l3 ? 1 : 0)} />
        </Stage>
        <Text x={PX(2)} y={300} w={400} size={48} weight={900} color={C.muted} align="center" style={fadeUp(f, tSix, 10)}>
          6 ways
        </Text>
        <Text x={110} y={600} w={800} size={48} weight={900} color={VI} style={fadeUp(f, tCase, 10)}>
          Case 1: B first
        </Text>
        <Eq x={110} y={670} tex="24 \text{ rows}" start={t24} size={60} />
        <Text x={1000} y={600} w={850} size={48} weight={900} color={C.muted} style={fadeUp(f, tCase + 6, 10)}>
          Case 2: C, D or E first
        </Text>
        <Build
          x={1000}
          y={670}
          size={60}
          steps={[
            { tex: '3', at: t3a },
            { tex: '3 \\times 3', at: tAgain },
            { tex: '3 \\times 3 \\times 6', at: tT[2] },
            { tex: '3 \\times 3 \\times 6 = 54', at: tF },
          ]}
        />
        {minis.map((l, i) => {
          const gone = l === 'B';
          return (
            <svg key={l} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: minO }}>
              <Tl x={1260 + 125 * i} y={730} l={l} s={0.62} o={gone && f >= tB ? 0.45 : 1} />
              {gone && <Cross x={1260 + 125 * i + 36} y={730 - 36} s={0.7} o={ease(f, tB, 8)} />}
            </svg>
          );
        })}
      </div>
      {f >= fin - 2 && (
        <>
          <Build
            x={960}
            y={300}
            size={110}
            center
            steps={[
              { tex: '24', at: tSum[0] },
              { tex: '24 + 54', at: tSum[1] },
              { tex: '24 + 54 = 78', at: tSum[2] },
            ]}
          />
          <div style={{ position: 'absolute', left: 1450, top: 310, ...fadeUp(f, wf(scene, 6, 'matches')) }}>
            <Mk ok size={96} />
          </div>
        </>
      )}
      <Chip x={960} y={560} center size={48} color={C.primary} fill={C.primarySoft} style={fadeUp(f, wf(scene, 7, 'rather add up'))}>
        Rather add up good rows? Split into cases
      </Chip>
    </>
  );
};

const Part: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from - 2 || f > to + 12) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fadeTo(f, to - 4, 0, 10) }}>{children}</div>;
};

/** The two groups in a trap scene: red = taken away. */
const TrapVenn: React.FC<{ id: string; start: number; red: number; redB?: number; lensRed?: boolean; t6: number }> = ({ id, start, red, redB, lensRed, t6 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <>
      <Stage>
        <Venn2 id={id} cx={960} cy={620} r={130} d={160} oa={p} ob={p} red={red} redB={redB} lensTint={f >= t6 ? (lensRed ? RED : GRN) : undefined} lensText={f >= t6 ? '6' : undefined} fs={64} />
      </Stage>
      <Lab x={620} y={590} color={GR} start={start}>
        A first
      </Lab>
      <Lab x={1300} y={590} color={VI} start={start}>
        B last
      </Lab>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = scene.frames;
  return (
    <>
      <Part from={0} to={L(1)}>
        <TrapCard x={100} y={190} value="72" start={wf(scene, 0, 'seventy two')} w={340} />
        <Eq x={520} y={195} tex="120 - 24 - 24 = 72" start={wf(scene, 0, 'taking away')} size={64} />
        <Chip x={520} y={310} size={48} color={RED} fill="rgba(239,67,67,0.1)" style={fadeUp(f, wf(scene, 0, 'never adding back'))}>
          the 6 never comes back
        </Chip>
        <TrapVenn id="t72" start={wf(scene, 0, 'taking away')} red={1} lensRed t6={wf(scene, 0, 'six')} />
      </Part>
      <Part from={L(1)} to={L(2)}>
        <TrapCard x={100} y={190} value="96" start={L(1) + 4} w={340} />
        <Eq x={520} y={195} tex="120 - 24 = 96" start={wf(scene, 1, 'taking away')} size={64} />
        <Stage>
          <g opacity={ease(f, wf(scene, 1, 'rows with', 0, 0, 1), 10)}>
            {range(5).map((i) => (
              <Spot key={i} x={740 + 204 * i + 90} y={520} />
            ))}
            {['C', 'A', 'D', 'E', 'B'].map((l, i) => (
              <Tl key={l} x={740 + 204 * i + 90} y={520} l={l} ring={l === 'B' ? RED : undefined} />
            ))}
          </g>
        </Stage>
        <Text x={1646} y={650} w={420} size={48} weight={900} color={RED} align="center" style={fadeUp(f, wf(scene, 1, 'b last'))}>
          B is still last
        </Text>
      </Part>
      <Part from={L(2)} to={L(3)}>
        <TrapCard x={100} y={190} value="102" start={L(2) + 4} w={340} />
        <Eq x={520} y={195} tex="120 - 24 + 6 = 102" start={wf(scene, 2, 'took away')} size={64} />
        <Chip x={520} y={310} size={48} color={RED} fill="rgba(239,67,67,0.1)" style={fadeUp(f, wf(scene, 2, 'added six'))}>
          one group out, 6 added anyway
        </Chip>
        <TrapVenn id="t102" start={wf(scene, 2, 'took away')} red={1} redB={0} t6={wf(scene, 2, 'added six')} />
      </Part>
      <Part from={L(3)} to={L(4)}>
        <TrapCard x={100} y={190} value="114" start={L(3) + 4} w={340} />
        <Eq x={520} y={195} tex="120 - 6 = 114" start={wf(scene, 3, 'took away')} size={64} />
        <Chip x={520} y={310} size={48} color={RED} fill="rgba(239,67,67,0.1)" style={fadeUp(f, wf(scene, 3, 'break both'))}>
          only the 6 that break both
        </Chip>
        <TrapVenn id="t114" start={wf(scene, 3, 'took away')} red={0} lensRed t6={wf(scene, 3, 'six rows')} />
      </Part>
      <Part from={L(4)} to={end + 20}>
        <Stage>
          {range(5).map((i) => (
            <Spot key={i} x={PX(i)} y={480} />
          ))}
          {['C', 'A', 'D', 'E', 'B'].map((l, i) => (
            <Tl key={l} x={PX(i)} y={480} l={l} />
          ))}
          <Cross x={PX(4) + 56} y={480 - 56} o={ease(f, wf(scene, 4, 'one rule'), 8)} />
        </Stage>
        <Chip x={960} y={640} center size={48} color={RED} fill="rgba(239,67,67,0.1)" style={fadeUp(f, wf(scene, 4, 'makes a row bad'))}>
          One cross and the row is out
        </Chip>
      </Part>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = sq(scene, 0, 'm a t h', 'letters');
  return (
    <>
      <VCard names={[wf(scene, 1, 'letter m', 1), wf(scene, 1, 'letter h', 1)]} />
      <Stage>
        <Spots n={4} y={590} />
        {'MATH'.split('').map((l, i) => {
          const p = ease(f, t4[i], 10);
          return <Tl v key={l} x={PX(i, 4)} y={590} l={l} o={p} dy={(1 - p) * -50} />;
        })}
        <Ban x={PX(0, 4)} y={440} l="M" o={ease(f, wf(scene, 1, 'first'), 10)} />
        <Ban x={PX(3, 4)} y={440} l="H" o={ease(f, wf(scene, 1, 'last'), 10)} />
      </Stage>
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fin = L(3);
  const out = 1 - ease(f, fin - 2, 10);
  const tm = sq(scene, 0, 'four three two one');
  const t24 = wf(scene, 0, 'twenty four');
  const tMlock = wf(scene, 1, 'm first');
  const tOth = wf(scene, 1, 'other three');
  const tSixA = wf(scene, 1, 'six', 0, 0, 0);
  const tHlock = wf(scene, 1, 'h last');
  const tSixB = wf(scene, 1, 'six', 0, 0, 1);
  const tMH = wf(scene, 2, 'm first');
  const tAT = wf(scene, 2, 'a and t');
  const tTwo = wf(scene, 2, 'two ways');
  const tAdd = wf(scene, 2, 'add those back');
  const stA = f >= L(1) && f < tHlock ? 1 : 0;
  const stB = f >= tHlock && f < L(2) ? 1 : 0;
  const tiles: { l: string; i: number; o: number; dy: number; ring?: string }[] = [];
  const dropIn = (t: number, k: number) => ({ o: ease(f, t + k * 4, 10), dy: (1 - ease(f, t + k * 4, 10)) * -60 });
  if (f < L(1)) {
    'MATH'.split('').forEach((l, i) => tiles.push({ l, i, ...{ o: ease(f, tm[i], 10), dy: (1 - ease(f, tm[i], 10)) * -60 } }));
  } else if (stA) {
    const lock = f >= tMlock;
    tiles.push({ l: 'M', i: 0, o: 1, dy: 0, ring: lock ? RED : undefined });
    ['A', 'T', 'H'].forEach((l, k) => tiles.push({ l, i: k + 1, o: lock ? (f >= tOth ? dropIn(tOth, k).o : 0) : 1 - ease(f, tMlock, 8), dy: f >= tOth ? dropIn(tOth, k).dy : 0 }));
  } else if (stB) {
    tiles.push({ l: 'H', i: 3, o: 1, dy: 0, ring: RED });
    ['M', 'A', 'T'].forEach((l, k) => tiles.push({ l, i: k, o: f >= tHlock + 12 ? dropIn(tHlock + 12, k).o : 0, dy: f >= tHlock + 12 ? dropIn(tHlock + 12, k).dy : 0 }));
  } else {
    tiles.push({ l: 'M', i: 0, o: 1, dy: 0, ring: RED });
    tiles.push({ l: 'H', i: 3, o: 1, dy: 0, ring: RED });
    ['A', 'T'].forEach((l, k) => tiles.push({ l, i: k + 1, o: ease(f, tAT + k * 12, 10), dy: (1 - ease(f, tAT + k * 12, 10)) * -60 }));
  }
  const pv = ease(f, L(2), 14);
  return (
    <>
      <SolTitle start={4}>Four letters</SolTitle>
      <div style={{ opacity: out }}>
        <Stage>
          <Spots n={4} y={RY} />
          <Brk a={1} b={3} color={GR} n={4} o={stA ? ease(f, tOth, 10) : 0} y={RY} />
          <Brk a={0} b={2} color={VI} n={4} o={stB ? ease(f, tHlock + 12, 10) : 0} y={RY} />
          {tiles.map((t) => (
            <Tl v key={t.l} x={PX(t.i, 4)} l={t.l} o={t.o} dy={t.dy} ring={t.ring} />
          ))}
          <Venn2
            id="v"
            cx={lerp(C0, CT, pv)}
            cy={BCY}
            r={f >= L(2) ? 76 : 72}
            d={lerp(APART, TOGETHER, pv)}
            box={{ ...BOX }}
            boxO={ease(f, t24 - 6, 10)}
            oa={ease(f, tSixA - 8, 10)}
            ob={ease(f, tSixB - 8, 10)}
            lensRing={ease(f, tTwo, 12)}
            lensTint={f >= tAdd ? GRN : undefined}
            lensText={f >= tTwo + 6 ? '2' : undefined}
          />
        </Stage>
        {[4, 3, 2, 1].map((n, i) => (
          <div key={n} style={{ opacity: f < L(1) ? 1 : 0 }}>
            <CountTxt x={PX(i, 4)} y={262} n={n} start={tm[i] - 4} />
          </div>
        ))}
        <Build
          x={110}
          y={570}
          size={60}
          steps={[
            { tex: '4', at: tm[0] },
            { tex: '4 \\times 3', at: tm[1] },
            { tex: '4 \\times 3 \\times 2', at: tm[2] },
            { tex: '4 \\times 3 \\times 2 \\times 1', at: tm[3] },
            { tex: '4 \\times 3 \\times 2 \\times 1 = 24', at: t24 },
          ]}
        />
        <div style={{ opacity: ease(f, t24, 10) }}>
          <Text x={BCX} y={BOX.y + 8} w={BOX.w} size={64} weight={900} color={C.ink} align="center" style={{ opacity: f >= L(2) ? 0 : 1 }}>
            24 rows
          </Text>
        </div>
        {f < L(2) && (
          <>
            <Lab x={C0 - APART / 2 + 205} y={BCY - 30} w={190} color={GR} start={tSixA - 8}>
              M first
            </Lab>
            <Lab x={C0 + APART / 2 + 195} y={BCY - 30} w={170} color={VI} start={tSixB - 8}>
              H last
            </Lab>
            <Cnt x={C0 - APART / 2} y={BCY - 48} t={tSixA} v="6" color={GR} />
            <Cnt x={C0 + APART / 2} y={BCY - 48} t={tSixB} v="6" color={VI} />
          </>
        )}
        {f >= L(2) && (
          <>
            <Lab x={CT - TOGETHER / 2 - 110} y={562} w={300} color={GR} start={L(2)} n={6} nStart={L(2)}>
              M first
            </Lab>
            <Lab x={CT + TOGETHER / 2 + 110} y={562} w={300} color={VI} start={L(2)} n={6} nStart={L(2)}>
              H last
            </Lab>
            {[['M A T H', tAT + 10, 160], ['M T A H', tTwo - 6, 560]].map(([row, t, x]) => (
              <svg key={row as string} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, t as number, 10) }}>
                {(row as string).split(' ').map((l, i) => (
                  <Tl v key={i} x={(x as number) + 88 * i} y={725} l={l} s={0.56} />
                ))}
              </svg>
            ))}
          </>
        )}
      </div>
      {f >= fin - 2 && (
        <>
          <Build
            x={960}
            y={300}
            size={92}
            center
            steps={[
              { tex: '24', at: wf(scene, 3, 'twenty four') },
              { tex: '24 - 6', at: wf(scene, 3, 'six', 0, 0, 0) },
              { tex: '24 - 6 - 6', at: wf(scene, 3, 'six', 0, 0, 1) },
              { tex: '24 - 6 - 6 + 2', at: wf(scene, 3, 'two') },
              { tex: '24 - 6 - 6 + 2 =', at: wf(scene, 3, 'is') },
              { tex: '24 - 6 - 6 + 2 = 14', at: L(4) },
            ]}
          />
          {f >= L(4) && (
            <>
              <Confetti x={960} y={560} start={L(4) + 4} seed={11} />
              <Answer x={960} y={560} value="14" start={L(4) + 4} />
            </>
          )}
        </>
      )}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t0 = wf(scene, 0, 'take away');
  const t1 = wf(scene, 1, 'add back');
  return (
    <>
      <Stage>
        <Venn2
          id="rc"
          cx={1350}
          cy={520}
          r={130}
          d={170}
          box={{ x: 1000, y: 340, w: 700, h: 420 }}
          red={ease(f, t0, 14)}
          good={ease(f, t0 + 40, 14)}
          lensTint={f >= t1 ? '#f8b0b8' : f >= t0 ? RED : undefined}
          lensRing={ease(f, t1, 14)}
        />
      </Stage>
      <Text x={110} y={250} w={880} size={58} weight={900} color={C.ink} style={fadeUp(f, L(0, 0.1))}>All rows</Text>
      <Text x={110} y={340} w={880} size={58} weight={900} color={GR} style={fadeUp(f, t0)}>− A first</Text>
      <Text x={110} y={430} w={880} size={58} weight={900} color={VI} style={fadeUp(f, wf(scene, 0, 'each rule'))}>− B last</Text>
      <Text x={110} y={540} w={880} size={58} weight={900} color={GRN} style={fadeUp(f, t1)}>+ both, added back once</Text>
      <Text x={1350} y={676} w={680} size={48} weight={900} color="#14833b" align="center" style={fadeUp(f, t0 + 40)}>
        good rows
      </Text>
      <SignOff start={wf(scene, 2, 'have fun')} text="Have fun counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-groups': S1Groups,
  'sol1-overlap': S1Overlap,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): five blank spots, a no-entry sign for A over the first, one for B over the last, tiles C D E below. No numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Two Picky</span>, <span key="b" style={{ color: RED }}>Letters</span>]}>
    <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
      {range(5).map((i) => (
        <rect key={i} x={5 + 130 * i} y={220} width={120} height={140} rx={24} fill="#eef0f4" stroke={C.line} strokeWidth={4} />
      ))}
      <Ban x={65} y={140} l="A" />
      <Ban x={585} y={140} l="B" />
      {['C', 'D', 'E'].map((l, i) => (
        <Tl key={l} x={195 + 130 * i} y={480} l={l} s={0.9} />
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };

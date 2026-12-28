import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-sheets-197-extras';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // x, the big cube
const GRN = C.primary; // y, the small cube
const ORG = C.amber; // the gap d
const BLU = C.blue; // the xy pieces
const RED = C.red;
const OK = C.green;

// ---------- small helpers ----------
const col = (h: string, s: string) => `{\\color{${h}}${s}}`;
const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const hex2 = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const A = hex2(a), B = hex2(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; halo?: string }> = ({ p, text, color = C.ink, size = 48, o = 1, halo = C.bg }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={halo} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; o?: number }> = ({ p, text, bg, size = 44, o = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * size * 0.56 + 40;
  const h = size * 1.15 + 18;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      <text x={0} y={0} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; center?: boolean }> = ({ y, tex, start, x = 860, size = 56, color = C.ink, out, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `${center ? 'translateX(-50%) ' : ''}${s.transform}`, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = { tex: string; color?: string; start?: number; pa?: number; pb?: number; out?: number };
/** A row of maths pieces that appear (and pulse) one by one. */
const Parts: React.FC<{ x: number; y: number; size?: number; parts: Part[]; center?: boolean; gap?: number; box?: string; boxStart?: number; out?: number }> = ({ x, y, size = 64, parts, center, gap = 18, box, boxStart = -20, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, transform: center ? 'translateX(-50%)' : undefined, opacity: o, ...(box ? { padding: '10px 34px' } : {}) }}>
      {box && <div style={{ position: 'absolute', inset: 0, border: `8px solid ${box}`, borderRadius: 28, background: C.card, opacity: ease(f, boxStart, 10) }} />}
      {parts.map((p, i) => {
        const a = p.start === undefined ? 1 : ease(f, p.start, 10);
        const q = p.pa === undefined ? 0 : win(f, p.pa, p.pb ?? p.pa + 20);
        const po = p.out === undefined ? 1 : 1 - ease(f, p.out, 10);
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: a * po, transform: `scale(${1 + 0.16 * q})`, filter: q > 0.05 ? `drop-shadow(0 0 ${14 * q}px ${p.color ?? C.ink})` : undefined }}>
            <Tex tex={p.tex} size={size} color={p.color ?? C.ink} />
          </span>
        );
      })}
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 860, y, w = 1000, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number; center?: boolean }> = ({ x, y, start, color, out, children, size = 44, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: `${center ? 'translateX(-50%) ' : ''}${s.transform}`, opacity: o }}>
      {children}
    </div>
  );
};

const Cross: React.FC<{ s?: number; o?: number }> = ({ s = 56, o = 1 }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 3L17 17M17 3L3 17" stroke={RED} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
);
const Tick: React.FC<{ s?: number; o?: number }> = ({ s = 56, o = 1 }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 11L8 16L17 4" stroke={OK} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = ['7', '16', '23', '30', '69'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hi?: number; hs?: number; x?: number; size?: number; center?: boolean; lit?: (i: number) => number }> = ({ y, start, hi, hs = 0, x = 960, size = 56, center = true, lit }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, transform: center ? 'translateX(-50%)' : undefined }}>
      {CH.map((c, i) => {
        const on = i === hi ? p : 0;
        const lt = lit ? ease(f, lit(i), 8) * (1 - ease(f, lit(i) + 40, 8)) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), transform: undefined, background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: lt > 0 ? `0 0 0 ${6 * lt}px ${PUR}` : '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; letter?: string; start: number }> = ({ x, y, value, letter, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
      {letter && <div style={{ position: 'absolute', right: -16, bottom: -10, width: 84, height: 84, borderRadius: '50%', background: C.ink, color: '#fff', fontSize: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `6px solid ${C.bg}` }}>{letter}</div>}
    </div>
  );
};

// ---------- isometric boxes (a, b, c = coordinates, c up; the viewer looks from (+, +, +)) ----------
type P3 = [number, number, number];
type Proj = (a: number, b: number, c: number) => Pt;
const mkProj = (cx: number, cy: number, U: number): Proj => (a, b, c) => [cx + 0.866 * U * (a - b), cy + U * ((a + b) / 2 - c)];
const pts = (ps: Pt[]) => ps.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

const IsoBox: React.FC<{ P: Proj; a: [number, number]; b: [number, number]; c: [number, number]; off?: P3; color: string; sw?: number; so?: number; o?: number; fillOn?: boolean; dash?: string }> = ({
  P, a, b, c, off = [0, 0, 0], color, sw = 5, so = 1, o = 1, fillOn = true, dash,
}) => {
  if (o <= 0) return null;
  const q = (A: number, B: number, Cc: number): Pt => P(A + off[0], B + off[1], Cc + off[2]);
  const faces = [
    { p: [q(a[0], b[0], c[1]), q(a[1], b[0], c[1]), q(a[1], b[1], c[1]), q(a[0], b[1], c[1])], fill: mix(color, '#ffffff', 0.35) },
    { p: [q(a[1], b[0], c[0]), q(a[1], b[1], c[0]), q(a[1], b[1], c[1]), q(a[1], b[0], c[1])], fill: color },
    { p: [q(a[0], b[1], c[0]), q(a[1], b[1], c[0]), q(a[1], b[1], c[1]), q(a[0], b[1], c[1])], fill: mix(color, '#000000', 0.22) },
  ];
  const line = dash ? color : mix(color, '#000000', 0.45);
  return (
    <g opacity={o}>
      {faces.map((fc, i) => (
        <polygon key={i} points={pts(fc.p)} fill={fillOn && !dash ? fc.fill : 'none'} stroke={fillOn && !dash ? mix(fc.fill, line, so) : line} strokeWidth={fillOn && !dash ? 1.5 + (sw - 1.5) * so : sw} strokeLinejoin="round" strokeDasharray={dash} />
      ))}
    </g>
  );
};

/** The cube cut into the small cube, the gap cube and three boxes. up/across/slide = 0..1 progress of the three moves. */
const CubeFig: React.FC<{ P: Proj; up?: number; across?: number; slide?: number; whole?: boolean; smallO?: number; dashO?: number; dO?: number; bt?: number; sw?: number; so?: number }> = ({
  P, up = 0, across = 0, slide = 0, whole, smallO = 1, dashO = 0, dO = 1, bt = 1, sw = 5, so = 1,
}) => {
  const bc = mix(PUR, BLU, bt);
  const sm: P3 = [0, -0.8 * across, 0.8 * up];
  const A: P3 = [-0.3 * slide, 0, 0.3 * slide];
  const B: P3 = [0.3 * slide, -0.3 * slide, 0];
  const Cc: P3 = [0, 0.3 * slide, -0.3 * slide];
  const X: [number, number] = [0.55, 1];
  const Z: [number, number] = [0, 0.55];
  return (
    <g>
      {whole ? (
        <>
          <IsoBox P={P} a={[0, 1]} b={[0, 1]} c={[0, 1]} color={PUR} sw={sw} />
          <IsoBox P={P} a={X} b={X} c={X} color={GRN} sw={sw} o={smallO} />
          <IsoBox P={P} a={Z} b={Z} c={Z} color={ORG} sw={sw + 2} dash="14 10" o={dashO} fillOn={false} />
        </>
      ) : (
        <>
          <IsoBox P={P} a={Z} b={Z} c={Z} color={ORG} sw={sw} so={so} o={dO} />
          <IsoBox P={P} a={Z} b={Z} c={X} off={A} color={bc} sw={sw} so={0} />
          <IsoBox P={P} a={X} b={Z} c={[0, 1]} off={B} color={bc} sw={sw} so={so} />
          <IsoBox P={P} a={[0, 1]} b={X} c={Z} off={Cc} color={bc} sw={sw} so={so} />
          <IsoBox P={P} a={Z} b={X} c={X} off={A} color={bc} sw={sw} so={0} />
          <IsoBox P={P} a={Z} b={[0, 1]} c={X} off={A} color={bc} sw={sw} so={so} fillOn={false} />
          <IsoBox P={P} a={X} b={X} c={X} off={sm} color={GRN} sw={sw} o={smallO} />
        </>
      )}
    </g>
  );
};

// ---------- the block picture: big cube = small cube + 6 sheets + a loose pile ----------
const SX = [460, 820, 1140, 1510];
const PY = 470;
const PILE: P3[] = [];
for (let k = 0; k < 3; k++) for (let i = 0; i < 3 - k; i++) for (let j = 0; j < 3 - k; j++) PILE.push([i, j, k]);
PILE.sort((p, q) => p[0] + p[1] + p[2] - (q[0] + q[1] + q[2]));

const Pic: React.FC<{ o?: [number, number, number, number]; sheetO?: (i: number) => number; dx?: number; dy?: number }> = ({ o = [1, 1, 1, 1], sheetO = () => 1, dx = 0, dy = 0 }) => {
  const P0 = mkProj(SX[0] + dx, PY + dy, 150);
  const P1 = mkProj(SX[1], PY, 68);
  const P2 = mkProj(SX[2] - 25, PY + 25, 105);
  const P3p = mkProj(SX[3], PY, 30);
  return (
    <>
      <g opacity={o[0]}>
        <IsoBox P={P0} a={[0, 1]} b={[0, 1]} c={[0, 1]} color={PUR} />
      </g>
      <g opacity={o[1]}>
        <IsoBox P={P1} a={[0, 1]} b={[0, 1]} c={[0, 1]} color={GRN} />
      </g>
      <g>
        {range(3).map((i) => (
          <IsoBox key={i} P={P2} a={[0, 1]} b={[0, 0.45]} c={[0, 0.1]} off={[0, 0, i * 0.3]} color={BLU} sw={4} o={o[2] * sheetO(i)} />
        ))}
      </g>
      <g opacity={o[3]}>
        {PILE.map((p, i) => (
          <IsoBox key={i} P={P3p} a={[p[0], p[0] + 1]} b={[p[1], p[1] + 1]} c={[p[2], p[2] + 1]} color={ORG} sw={2.5} />
        ))}
      </g>
    </>
  );
};
const OPS_Y = [665, 980, 1325];

// ---------- the d table ----------
const TC = [895, 1050, 1260, 1500];
const trY = (i: number) => 372 + i * 76;
const TablePanel: React.FC<{ out?: number; start?: number }> = ({ out, start = -20 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return <div style={{ position: 'absolute', left: 860, top: 250, width: 1020, height: 588, borderRadius: 32, background: C.card, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o }} />;
};
const THead: React.FC<{ b: string; c: string; start: number; out?: number; cols?: number[]; dTex?: string }> = ({ b, c, start, out, cols = TC, dTex = 'd' }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return (
    <div style={{ position: 'absolute', left: 0, top: 280, opacity: o, color: C.muted, whiteSpace: 'nowrap' }}>
      <div style={{ position: 'absolute', left: cols[0], top: 0 }}><Tex tex={dTex} size={54} /></div>
      <div style={{ position: 'absolute', left: cols[1], top: 0 }}><Tex tex={b} size={50} /></div>
      <div style={{ position: 'absolute', left: cols[2], top: 0 }}><Tex tex={c} size={50} /></div>
      <div style={{ position: 'absolute', left: 870, top: 78, width: 1000, height: 5, borderRadius: 3, background: C.line }} />
    </div>
  );
};
/** One table row (slot i). d shows at `start`, the two numbers at `vstart`, the note + mark at `nstart`. */
const TRow: React.FC<{ i: number; d: string; a?: string; b?: string; note?: string; mark?: 'X' | 'V'; start: number; vstart?: number; nstart?: number; out?: number; hi?: number; cols?: number[] }> = ({ i, d, a, b, note, mark, start, vstart, nstart, out, hi = 0, cols = TC }) => {
  const f = useCurrentFrame();
  const m = out === undefined ? 1 : 1 - ease(f, out, 8);
  const s0 = fadeUp(f, start, 12);
  const sv = fadeUp(f, vstart ?? start, 10);
  const sn = fadeUp(f, nstart ?? vstart ?? start, 10);
  const cell: React.CSSProperties = { position: 'absolute', top: 0, fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap' };
  return (
    <div style={{ position: 'absolute', left: 0, top: trY(i), opacity: m, height: 64 }}>
      {hi > 0 && <div style={{ position: 'absolute', left: 876, top: -8, width: 970, height: 80, borderRadius: 20, background: mark === 'V' ? 'rgba(33,196,93,0.18)' : C.violetSoft, opacity: hi }} />}
      <div style={{ ...cell, left: cols[0], ...s0 }}>{d}</div>
      {a !== undefined && <div style={{ ...cell, left: cols[1], ...sv }}>{a}</div>}
      {b !== undefined && <div style={{ ...cell, left: cols[2], ...sv }}>{b}</div>}
      {(note !== undefined || mark) && (
        <div style={{ ...cell, left: cols[3], height: 68, display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, ...sn }}>
          {note}
          {mark === 'X' ? <Cross s={48} /> : mark === 'V' ? <Tick s={48} /> : null}
        </div>
      )}
    </div>
  );
};

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which match). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of words said in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    cur = -1;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; break; }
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
/** Frame just after the last spoken word of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const mk = (scene: Scene) => (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, 0, nth);
const ls = (scene: Scene, i: number) => scene.lines[i].from;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const amp = ease(f, 4, 10) * (1 - ease(f, w(0, 'blocks', 0, 0) + 20, 8));
  const dx = Math.sin(f * 1.7) * 11 * amp;
  const dy = Math.cos(f * 2.3) * 5 * amp;
  const [t3, tf, ts] = [w(1, 'three'), w(1, 'flat'), w(1, 'sheets')];
  const tp = w(1, 'ninety seven');
  const o: [number, number, number, number] = [1, ease(f, w(1, 'small'), 10), 1, ease(f, tp, 10)];
  const q = ease(f, w(1, 'extras') + 2, 10); // the card is up before frame 240, no highlight yet
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: q }}><QuestionCard w={() => 1e6} /></div>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - q }}>
      <Eq x={960} y={760} center start={-30} size={72} color={C.muted} tex={'x^3-y^3=3xy+197'} />
      <Stage>
        <Pic o={o} dx={dx} dy={dy} sheetO={(i) => ease(f, [t3, tf, ts][i], 8)} />
        <Lbl p={[OPS_Y[0], PY]} text="=" size={90} color={C.ink} o={ease(f, w(1, 'it makes'), 8)} />
        <Lbl p={[OPS_Y[1], PY]} text="+" size={90} color={C.ink} o={ease(f, t3 - 6, 8)} />
        <Lbl p={[OPS_Y[2], PY]} text="+" size={90} color={C.ink} o={ease(f, tp - 6, 8)} />
        <Tag p={[SX[3], 650]} text="197" bg={ORG} size={52} o={ease(f, tp + 6, 8)} />
      </Stage>
      </div>
    </>
  );
};

const QuestionCard: React.FC<{ w: (i: number, p: string) => number }> = ({ w }) => (
    <>
      <div style={{ position: 'absolute', left: 120, top: 110, width: 1680, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 44px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: 'center' }}>
        <div style={{ fontSize: 56, fontWeight: 700 }}>
          <Mark on={w(0, 'positive integers')}>Positive integers</Mark> <Tex tex="x" size={56} /> and <Tex tex="y" size={56} /> satisfy
        </div>
        <div style={{ height: 150 }} />
        <div style={{ fontSize: 56, fontWeight: 700 }}>
          What is the <Mark on={w(2, 'sum of')}>sum of <Tex tex="x+y" size={64} /></Mark> over <Mark on={w(2, 'all ordered pairs')}>all ordered pairs</Mark>?
        </div>
      </div>
      <Parts x={960} y={215} center size={100} gap={26} parts={[
        { tex: 'x^3', color: PUR, start: -20, pa: w(1, 'x cubed'), pb: w(1, 'x cubed') + 20 },
        { tex: '-', start: -20 },
        { tex: 'y^3', color: GRN, start: -20, pa: w(1, 'y cubed'), pb: w(1, 'y cubed') + 20 },
        { tex: '=', start: -20 },
        { tex: '3xy', color: BLU, start: -20, pa: w(1, 'three x y'), pb: w(1, 'three x y') + 30 },
        { tex: '+', start: -20 },
        { tex: '197', color: ORG, start: -20, pa: w(1, 'ninety seven'), pb: w(1, 'ninety seven') + 25 },
      ]} />
      <ChoiceRow y={560} size={80} start={() => -20} lit={(i) => w(3, `choice ${'abcde'[i]}`)} />
    </>
);
const Question: SceneComponent = ({ scene }) => <QuestionCard w={mk(scene)} />;

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const A = [w(0, 'x cubed'), w(0, 'y cubed'), w(0, 'three x y')];
  const B = [A[0] + 26, A[1] + 26, w(0, 'each x by y') - 4];
  const hl = (i: number) => win(f, A[i], B[i]);
  return (
    <>
      <Parts x={SX[0]} y={130} center size={90} parts={[{ tex: 'x^3', color: PUR, pa: A[0], pb: B[0] }]} />
      <Parts x={SX[1]} y={130} center size={90} parts={[{ tex: 'y^3', color: GRN, pa: A[1], pb: B[1] }]} />
      <Parts x={SX[2]} y={130} center size={90} parts={[{ tex: '3xy', color: BLU, pa: A[2], pb: B[2] }]} />
      <Parts x={SX[3]} y={130} center size={90} parts={[{ tex: '197', color: ORG }]} />
      <Eq x={OPS_Y[0]} y={118} center start={-20} size={90} tex="=" />
      <Eq x={OPS_Y[1]} y={118} center start={-20} size={90} tex="+" />
      <Eq x={OPS_Y[2]} y={118} center start={-20} size={90} tex="+" />
      <Stage>
        {[0, 1, 2].map((i) => (
          <rect key={i} x={SX[i] - 190} y={PY - 235} width={380} height={470} rx={36} fill={[PUR, GRN, BLU][i]} opacity={0.14 * hl(i)} />
        ))}
        <Pic />
        <Tag p={[SX[2], 660]} text="1 block thick" bg={BLU} size={48} o={ease(f, w(0, 'flat sheets'), 8)} />
        <Lbl p={[1075, 573]} text="x" color={BLU} size={52} o={ease(f, w(0, 'each x by y'), 8)} />
        <Lbl p={[1225, 584]} text="y" color={BLU} size={52} o={ease(f, w(0, 'x by y', 2), 8)} />
      </Stage>
      <Chip x={960} y={715} center start={w(1, 'add up')} color={C.ink} size={48}>
        add up <Tex tex="x+y" size={52} color="#fff" /> for every pair that works
      </Chip>
    </>
  );
};

const QuestionBits: React.FC<{ start?: number }> = ({ start = 6 }) => (
  <>
    <Parts x={960} y={25} center size={74} parts={[
      { tex: 'x^3', color: PUR, start }, { tex: '-', start }, { tex: 'y^3', color: GRN, start }, { tex: '=', start }, { tex: '3xy', color: BLU, start }, { tex: '+', start }, { tex: '197', color: ORG, start },
    ]} />
    <Chip x={250} y={140} start={start} color={PUR} size={48}>positive integers</Chip>
    <Eq x={800} y={140} start={start} size={56} tex={'\\text{sum of } x+y \\text{ over all ordered pairs}'} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QuestionBits />
    <ChoiceRow y={235} size={52} start={() => 10} />
    <Countdown scene={scene} seconds={5} x={960} y={590} tick={TICK} />
  </>
);

const Sol1Start: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const L2 = ls(scene, 2), L3 = ls(scene, 3);
  const x6 = ease(f, w(3, 'equals six', 1), 10);
  const [c5, c125, c6, c216] = [w(2, 'five cubed'), w(2, 'one hundred twenty five'), w(2, 'six cubed'), w(2, 'two hundred sixteen')];
  return (
    <>
      <Parts x={960} y={110} center size={78} parts={[
        { tex: 'x^3', color: PUR, start: -20 }, { tex: '=', start: -20 }, { tex: 'y^3', color: GRN, start: -20 }, { tex: '+', start: -20 }, { tex: '3xy', color: BLU, start: -20 }, { tex: '+', start: -20 }, { tex: '197', color: ORG, start: -20 },
      ]} />
      <Stage>
        <IsoBox P={mkProj(330, 560, 150)} a={[0, 1]} b={[0, 1]} c={[0, 1]} color={PUR} />
        <Tag p={[330, 790]} text="x = ?" bg={PUR} size={56} o={1 - x6} />
        <Tag p={[330, 790]} text="x = 6" bg={PUR} size={56} o={x6} />
      </Stage>
      <Chip x={800} y={290} start={w(0, 'smallest')} out={ls(scene, 1)} color={PUR} size={60}>smallest x?</Chip>
      <Parts x={800} y={270} size={72} out={L2} parts={[{ tex: 'y^3+3xy', color: GRN, start: w(1, 'small cube') }, { tex: '>0', start: w(1, 'blocks') }]} />
      <Chip x={800} y={395} start={w(1, 'blocks')} out={L2} color={GRN} size={48}>more than 0</Chip>
      <Eq x={800} y={500} start={w(1, 'more than')} out={L2} size={80} tex={`${col(PUR, 'x^3')}>197`} />
      <Parts x={800} y={270} size={76} out={L3} parts={[{ tex: '5^3', start: c5 }, { tex: '=125', start: c125 }]} />
      <div style={{ position: 'absolute', left: 1250, top: 276, opacity: ease(f, w(2, 'too small'), 8) * (1 - ease(f, L3, 10)) }}><Cross s={64} /></div>
      <Parts x={800} y={390} size={76} out={L3} parts={[{ tex: '6^3', start: c6 }, { tex: '=216', start: c216 }]} />
      <div style={{ position: 'absolute', left: 1250, top: 396, opacity: ease(f, c216 + 14, 8) * (1 - ease(f, L3, 10)) }}><Tick s={64} /></div>
      <Eq x={800} y={520} start={w(2, 'at least')} out={L3} size={80} tex={`${col(PUR, 'x')}\\ge 6`} />
      <Parts x={800} y={250} size={76} parts={[{ tex: '216-197', start: w(3, 'take away') }, { tex: '=19', start: w(3, 'nineteen') }]} />
      <Parts x={800} y={360} size={72} parts={[{ tex: `${col(GRN, 'y^3')}+${col(BLU, '3\\cdot 6\\cdot y')}`, start: w(4, 'three sheets') }, { tex: '=19', start: w(4, 'all nineteen') }]} />
      <Parts x={800} y={470} size={76} parts={[{ tex: col(GRN, 'y^3'), start: w(4, 'y cubed') }, { tex: col(BLU, '{}+18y'), start: w(4, 'eighteen') }, { tex: '=19', start: w(4, 'eighteen', 0, 0) + 16 }]} />
      <Parts x={800} y={585} size={68} parts={[{ tex: 'y=1:\\ ', start: w(5, 'y is one') }, { tex: '1+18', start: w(5, 'one plus eighteen') }, { tex: '=19', start: w(5, "that's nineteen", 1) }]} />
      <div style={{ position: 'absolute', left: 1560, top: 591, opacity: ease(f, w(5, "that's nineteen", 1), 8) }}><Tick s={64} /></div>
      <Chip x={800} y={700} start={w(5, 'y is one', 0, 1)} color={OK} size={60}><Tex tex={'(x,\\,y)=(6,\\,1)'} size={60} color="#fff" /></Chip>
    </>
  );
};

const MCOLS = [885, 950, 1350, 1350];
const Sol1More: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const L4 = ls(scene, 4);
  const o = w(4, 'but');
  const glow = win(f, w(0, 'all the pairs'), w(0, 'all the pairs') + 40);
  const pillA = 1 - ease(f, o, 8);
  const [s61, s97, s23] = [w(3, 'six plus one'), w(3, 'nine plus seven'), w(3, 'add those')];
  const t23 = w(3, 'twenty three');
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 160, background: C.ink, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: pillA, transform: `scale(${1 + 0.08 * glow})`, transformOrigin: 'left center', boxShadow: `0 0 ${36 * glow}px ${PUR}` }}>
        add up <Tex tex="x+y" size={52} color="#fff" />, <span style={{ color: '#ffd166' }}>ALL</span> pairs
      </div>
      <Chip x={90} y={160} start={o} color={C.ink} size={48}>Is that all of them?</Chip>
      <Chip x={90} y={290} start={-20} color={OK} size={56}><Tex tex={'(6,\\,1)'} size={56} color="#fff" /></Chip>
      <Chip x={350} y={290} start={w(2, 'second pair')} color={OK} size={56}><Tex tex={'(9,\\,7)'} size={56} color="#fff" /></Chip>
      <Eq x={90} y={415} start={s61} size={56} tex={`${col(PUR, '6')}+${col(GRN, '1')}=7`} />
      <Eq x={90} y={505} start={s97} size={56} tex={`${col(PUR, '9')}+${col(GRN, '7')}=16`} />
      <Eq x={90} y={595} start={s23} size={56} tex={'7+16=23'} />
      <Chip x={90} y={700} start={w(3, 'choice c')} color={OK} size={80}>23 · C</Chip>
      <Confetti x={260} y={750} start={w(3, 'choice c')} seed={11} />
      <Chime start={lineEnd(scene, 3)} />
      <TablePanel />
      <THead dTex="x" cols={MCOLS} b={'x^3-197'} c={'y^3+3xy'} start={-20} out={o} />
      <TRow i={0} cols={MCOLS} d="6" a="216−197=19" note="y=1: 19" mark="V" start={-20} out={o} />
      <TRow i={1} cols={MCOLS} d="7" a="343−197=146" note="y=3: 90 too small" mark="X" start={w(1, 'x is seven')} vstart={w(1, 'x is seven', 2)} nstart={w(1, 'equals three')} out={o} />
      <TRow i={2} cols={MCOLS} d="" note="y=4: 148 too big" mark="X" start={w(1, 'and four')} nstart={w(1, 'and four')} out={o} />
      <TRow i={3} cols={MCOLS} d="8" a="512−197=315" note="y=5: 245 too small" mark="X" start={w(1, 'eight misses')} vstart={w(1, 'eight misses')} nstart={w(1, 'eight misses', 1)} out={o} />
      <TRow i={4} cols={MCOLS} d="" note="y=6: 360 too big" mark="X" start={w(1, 'eight misses', 1)} nstart={w(1, 'eight misses', 1) + 8} out={o} />
      <TRow i={5} cols={MCOLS} d="9" a="729−197=532" note="y=7: 343+189=532" mark="V" hi={ease(f, w(2, 'second pair'), 10)} start={w(2, 'x is nine')} vstart={w(2, 'five hundred')} nstart={w(2, 'equals seven')} out={o} />
      <div style={{ position: 'absolute', inset: 0, opacity: 0.45 }}>
        <TRow i={0} cols={MCOLS} d="10" note="?" start={L4 + 40} />
        <TRow i={1} cols={MCOLS} d="11" note="?" start={L4 + 50} />
        <TRow i={2} cols={MCOLS} d="12" note="?" start={L4 + 60} />
        <TRow i={3} cols={MCOLS} d="…" start={L4 + 70} />
      </div>
    </>
  );
};

// the cube figure of sol2-cut: x = 1, y = 0.45, d = 0.55, U = 225
const PC = mkProj(400, 490, 225);
const edgeShift = (a: number, s: number): Pt => {
  const p = PC(a, 1, 0);
  return [p[0] - 0.5 * s, p[1] + 0.866 * s];
};
const Sol2Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const L3 = ls(scene, 3);
  const lin = (a: number, b: number) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const A0 = w(2, 'the rest');
  const up = lin(A0, A0 + 30), across = lin(A0 + 30, A0 + 62), slide = ease(f, w(2, 'matching'), 24);
  const whole = f < A0;
  const smallO = f < w(1, 'small cube') ? 0 : 1 - ease(f, w(3, 'y cubed'), 12);
  const dashO = ease(f, w(1, 'cube of side'), 10);
  const bt = ease(f, w(2, 'matching'), 16);
  const so = ease(f, A0, 10);
  const seg = (a0: number, a1: number, s: number, color: string, o: number, wd = 14) => {
    const p = edgeShift(a0, s), q = edgeShift(a1, s);
    return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={wd} strokeLinecap="round" opacity={o} />;
  };
  const l0 = ease(f, w(0, 'call the gap'), 10) * (1 - ease(f, A0, 8));
  const split = ease(f, w(0, 'd'), 10);
  const Boff: P3 = [0.3, -0.3, 0];
  const Bp = (a: number, b: number, cc: number) => PC(a + Boff[0], b + Boff[1], cc + Boff[2]);
  const labOut = 1 - ease(f, w(3, 'x cubed'), 8);
  const Al = PC(-0.025, 0.5, 1.075), Cn = PC(0.5, 1.075, -0.025);
  const xyd = ease(f, w(2, 'each one'), 8) * (1 - ease(f, w(3, 'minus'), 8));
  return (
    <>
      <Stage>
        <CubeFig P={PC} up={up} across={across} slide={slide} whole={whole} smallO={smallO} dashO={dashO} bt={bt} so={so} />
        {seg(0, 1, 24, '#b7bcc9', l0 * (1 - split), 12)}
        {seg(0, 0.55, 24, ORG, l0 * split)}
        {seg(0.55, 1, 24, GRN, l0 * split)}
        {seg(0, 1, 116, C.ink, l0, 7)}
        <Lbl p={edgeShift(0.5, 160)} text="x" color={C.ink} size={56} o={l0} />
        <Lbl p={edgeShift(0.275, 64)} text="d" color={ORG} size={56} o={l0 * split} />
        <Lbl p={edgeShift(0.775, 64)} text="y" color={GRN} size={56} o={l0 * split} />
        <Lbl p={Bp(1, 0, 0.5).map((v, i) => v + [38, 0][i]) as Pt} text="x" color={C.ink} size={56} o={ease(f, w(2, 'x by'), 8) * labOut} />
        <Lbl p={Bp(0.775, 0.55, 0).map((v, i) => v + [-4, 40][i]) as Pt} text="y" color={GRN} size={56} o={ease(f, w(2, 'y by'), 8) * labOut} />
        <Lbl p={Bp(1, 0.275, 0).map((v, i) => v + [34, 30][i]) as Pt} text="d" color={ORG} size={56} o={ease(f, w(2, 'by d'), 8) * labOut} />
        <Tag p={[400, 200]} text="d-cube at the back" bg={ORG} size={48} o={ease(f, w(1, 'opposite'), 8) * (1 - ease(f, A0, 8))} />
        <Lbl p={[Al[0], Al[1]]} text="x · y · d" color="#fff" halo="#1e40af" size={52} o={xyd} />
        <Lbl p={[Cn[0], Cn[1]]} text="x · y · d" color="#fff" halo="#1e40af" size={52} o={xyd} />
        <Tag p={[660, 800]} text="not to scale" bg="#6b7280" size={48} o={ease(f, 8, 10)} />
      </Stage>
      <Parts x={860} y={150} size={70} parts={[{ tex: col(ORG, 'd'), start: w(0, 'd') }, { tex: `=${col(PUR, 'x')}`, start: w(0, "that's x") }, { tex: `{}-${col(GRN, 'y')}`, start: w(0, 'minus') }]} />
      <Card x={860} y={280} w={720} start={w(0, 'is bigger')} size={48} border={ORG}>
        <Tex tex="x" size={48} /> is bigger, so <Tex tex={col(ORG, 'd') + '\\ge 1'} size={48} />
      </Card>
      <Card x={860} y={425} w={720} start={w(2, 'three matching')} out={L3} size={48} border={BLU}>three matching boxes</Card>
      <Parts x={860} y={470} size={84} box={C.primary} boxStart={ls(scene, 3)} parts={[
        { tex: 'x^3', color: PUR, start: w(3, 'x cubed') },
        { tex: '-', start: w(3, 'minus') },
        { tex: 'y^3', color: GRN, start: w(3, 'y cubed') },
        { tex: '=', start: w(3, 'equals') },
        { tex: 'd^3', color: ORG, start: w(3, 'd cubed'), pa: w(3, 'd cubed'), pb: w(3, 'd cubed') + 24 },
        { tex: '+', start: w(3, 'plus') },
        { tex: '3dxy', color: BLU, start: w(3, 'three d x y'), pa: w(3, 'three d x y') + 10, pb: w(3, 'three d x y') + 40 },
      ]} />
      <Chip x={1180} y={650} start={w(3, 'three d')} color={BLU} size={48}>3 boxes</Chip>
    </>
  );
};

const MiniCube: React.FC<{ cx?: number; cy?: number; U?: number; o?: number }> = ({ cx = 330, cy = 665, U = 100, o = 1 }) => (
  <Stage>
    <g opacity={o}><CubeFig P={mkProj(cx, cy, U)} slide={1} up={1} across={1} sw={3} /></g>
  </Stage>
);

const LEFT_X = 90;
const Sol2Solve: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  return (
    <>
      <MiniCube />
      <Parts x={LEFT_X} y={150} size={54} parts={[
        { tex: col(ORG, 'd^3'), start: w(0, 'd cubed') },
        { tex: `{}+${col(BLU, '3d\\cdot xy')}`, start: w(0, 'plus three') },
        { tex: `=${col(BLU, '3xy')}`, start: w(0, 'equals') },
        { tex: '{}+197', start: w(0, 'plus one') },
      ]} />
      <Parts x={LEFT_X} y={270} size={54} parts={[
        { tex: '(3d', start: w(1, 'three d') },
        { tex: '{}-3)', start: w(1, 'minus three') },
        { tex: `{}\\cdot ${col(BLU, 'xy')}`, start: w(1, 'times') },
        { tex: '=197', start: w(1, 'one hundred') },
        { tex: '{}-d^3', start: w(1, 'minus d') },
      ]} />
      <Chip x={LEFT_X} y={390} start={w(1, 'terms')} color={BLU} size={48}>xy is positive</Chip>
      <TablePanel start={ls(scene, 2)} />
      <THead b="3d-3" c="197-d^3" start={ls(scene, 2)} />
      <TRow i={0} d="1" a="0" b="196" mark="X" start={w(2, 'if d is one', 3)} vstart={w(2, 'zero')} nstart={w(2, 'impossible')} />
      <TRow i={5} d="6" a="15" b="−19" note="6³ = 216" start={w(3, 'six')} vstart={w(3, 'six') + 10} nstart={w(3, 'six') + 4} out={w(3, 'right side')} />
      <TRow i={5} d="≥ 6" a="15+" b="≤ −19" note="negative" mark="X" start={w(3, 'right side')} vstart={w(3, 'right side') + 4} nstart={w(3, 'negative')} />
    </>
  );
};

const Sol2Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const L5 = ls(scene, 5);
  const g = 1 - ease(f, L5, 10);
  const [t5, t7] = [w(5, 'two pairs'), w(5, 'two pairs') + 14];
  return (
    <>
      <div style={{ opacity: g }}>
        <MiniCube o={1 - ease(f, ls(scene, 1), 10)} />
        <Parts x={LEFT_X} y={150} size={54} parts={[{ tex: `${col(ORG, 'd^3')}+${col(BLU, '3d\\cdot xy')}=${col(BLU, '3xy')}+197`, start: -20 }]} />
        <Parts x={LEFT_X} y={270} size={54} parts={[{ tex: `(3d-3)\\cdot ${col(BLU, 'xy')}=197-d^3`, start: -20 }]} />
        <TablePanel />
        <THead b="3d-3" c="197-d^3" start={-20} />
        <TRow i={0} d="1" a="0" b="196" mark="X" start={-20} />
        <TRow i={1} d="2" a="3" b="189" note="xy = 63" mark="V" hi={ease(f, w(1, 'nine times'), 10)} start={w(0, 'two')} vstart={w(1, 'one hundred')} nstart={w(1, 'sixty three')} />
        <TRow i={2} d="3" a="6" b="170" note="÷6 leaves 2" mark="X" start={w(0, 'three')} vstart={w(2, 'one hundred')} nstart={w(3, 'neither')} />
        <TRow i={3} d="4" a="9" b="133" note="÷9 leaves 7" mark="X" start={w(0, 'four and')} vstart={w(2, 'one hundred', 0, 1)} nstart={w(3, 'both are')} />
        <TRow i={4} d="5" a="12" b="72" note="xy = 6" mark="V" hi={ease(f, w(4, 'six times'), 10)} start={w(0, 'five')} vstart={w(4, 'seventy two')} nstart={w(4, 'is six', 1)} />
        <TRow i={5} d="≥ 6" a="15+" b="≤ −19" mark="X" start={-20} />
        <Card x={LEFT_X} y={400} w={720} start={w(1, 'sixty three', 1)} out={ls(scene, 2)} size={52} border={C.line}><Tex tex={'63\\times 1'} size={52} /> gap 62</Card>
        <Card x={LEFT_X} y={520} w={720} start={w(1, 'sixty three', 1) + 16} out={ls(scene, 2)} size={52} border={C.line}><Tex tex={'21\\times 3'} size={52} /> gap 18</Card>
        <Card x={LEFT_X} y={640} w={720} start={w(1, 'nine times')} out={ls(scene, 2)} size={52} border={OK}><Tex tex={'9\\times 7'} size={52} /> gap 2 <span style={{ display: 'inline-block', verticalAlign: 'middle' }}><Tick s={52} /></span></Card>
        <Card x={LEFT_X} y={400} w={720} start={w(4, 'x y is six', 2)} size={52} border={C.line}><Tex tex={'3\\times 2'} size={52} /> gap 1</Card>
        <Card x={LEFT_X} y={520} w={720} start={w(4, 'six times')} size={52} border={OK}><Tex tex={'6\\times 1'} size={52} /> gap 5 <span style={{ display: 'inline-block', verticalAlign: 'middle' }}><Tick s={52} /></span></Card>
      </div>
      <Chip x={420} y={250} start={t5} color={OK} size={64}><Tex tex={'(9,\\,7)\\to 16'} size={64} color="#fff" /></Chip>
      <Chip x={420} y={390} start={t7} color={OK} size={64}><Tex tex={'(6,\\,1)\\to 7'} size={64} color="#fff" /></Chip>
      <Parts x={960} y={560} center size={96} parts={[{ tex: '16', start: w(5, 'sixteen') }, { tex: '{}+7', start: w(5, 'plus seven') }, { tex: '=23', start: w(5, 'twenty three') }]} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const L2 = ls(scene, 2), L3 = ls(scene, 3), L4 = ls(scene, 4), L6 = ls(scene, 6) + 18; // the last result stays 2 s
  const rowsOut = L3;
  const finY = 650 + (140 - 650) * ease(f, L3, 20);
  const t196 = w(2, 'one hundred');
  const [n1, n2, n4, n7] = sq(scene, 3, 'one two four seven', 'ninety six');
  const sqO = 1 - ease(f, t196, 8);
  return (
    <>
      <Parts x={240} y={140} size={62} out={rowsOut} parts={[{ tex: col(ORG, 'd^3'), start: w(0, 'go back') }, { tex: '{}+3d\\cdot xy', start: w(0, 'go back') + 12 }, { tex: '=3xy+197', start: w(0, 'go back') + 24 }]} />
      <div style={{ position: 'absolute', left: 240, top: 250, display: 'flex', alignItems: 'center', gap: 18, opacity: 1 - ease(f, rowsOut, 10) }}>
        <span style={{ opacity: ease(f, w(0, 'also one'), 10) }}><Tex tex={col(ORG, 'd^3-1')} size={62} /></span>
        <span style={{ opacity: ease(f, w(0, 'take three'), 10) }}><Tex tex={'{}+3d\\cdot xy-3xy'} size={62} /></span>
        <span style={{ opacity: ease(f, w(0, 'take three'), 10) }}><Tex tex={'='} size={62} /></span>
        <span style={{ display: 'inline-grid' }}>
          <span style={{ gridArea: '1/1', opacity: ease(f, w(0, 'from both'), 10) * sqO }}><Tex tex={'\\square'} size={62} /></span>
          <span style={{ gridArea: '1/1', opacity: ease(f, t196, 10) }}><Tex tex={'196'} size={62} /></span>
        </span>
      </div>
      <Chip x={1380} y={140} start={w(0, 'also one')} out={rowsOut} color={ORG} size={48}>197 − 1</Chip>
      <Chip x={1380} y={256} start={w(1, 'one cubed')} out={rowsOut} color={C.ink} size={48}><Tex tex={'1=1^3'} size={48} color="#fff" /></Chip>
      <Parts x={240} y={380} size={62} out={rowsOut} parts={[{ tex: 'd^3-1', start: w(1, 'd cubed minus one') }, { tex: `=${col(ORG, '(d-1)')}`, start: w(1, 'd minus one') }, { tex: '(d^2+d+1)', start: w(1, 'd minus one') + 20 }]} />
      <Parts x={240} y={500} size={62} out={rowsOut} parts={[{ tex: '3d\\cdot xy-3xy', start: w(1, 'so do') }, { tex: `=${col(ORG, '(d-1)')}\\cdot 3xy`, start: w(1, 'so do') + 22 }]} />
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, L6, 10) }}>
        <Parts x={240} y={finY} size={72} parts={[
          { tex: col(ORG, '(d-1)'), start: w(2, 'd minus one') },
          { tex: `\\cdot\\left[${col(BLU, 'd^2+d+1+3xy')}\\right]`, start: w(2, 'times') },
          { tex: '=196', start: t196 },
        ]} />
        <Chip x={560} y={764} start={w(2, 'these brackets')} out={rowsOut} color={BLU} size={48}>these brackets</Chip>
        <Chip x={870} y={264} center start={w(3, 'so')} out={L4} color={BLU} size={48}>brackets {'>'} 0, so d − 1 {'>'} 0</Chip>
        <Parts x={240} y={400} size={64} out={L4} parts={[
          { tex: col(ORG, 'd-1'), start: w(3, 'd minus one') },
          { tex: '=', start: w(3, 'd minus one') },
          { tex: '1,', start: n1 }, { tex: '2,', start: n2 }, { tex: '4,', start: n4 }, { tex: '7,', start: n7 },
          { tex: '14,\\ \\dots', start: w(3, 'so on') },
        ]} />
        <Parts x={160} y={270} size={52} parts={[{ tex: 'd-1=1:\\ d=2,\\ ', start: w(4, 'one gives') }, { tex: '7+3xy=196', start: w(4, 'one gives') + 10 }, { tex: '\\Rightarrow xy=63', start: w(4, 'sixty three') }]} />
        <div style={{ position: 'absolute', left: 1600, top: 272, opacity: ease(f, w(4, 'sixty three') + 14, 8) }}><Tick s={56} /></div>
        <Parts x={160} y={375} size={52} parts={[{ tex: 'd-1=2:\\ d=3,\\ ', start: w(4, 'two gives') }, { tex: '13+3xy=98', start: w(4, 'two gives') + 10 }, { tex: '\\Rightarrow 3xy=85', start: w(4, "isn't whole") }]} />
        <div style={{ position: 'absolute', left: 1600, top: 377, opacity: ease(f, w(4, "isn't whole", 1), 8) }}><Cross s={56} /></div>
        <Parts x={160} y={480} size={52} parts={[{ tex: 'd-1=4:\\ d=5,\\ ', start: w(4, 'four gives') }, { tex: '31+3xy=49', start: w(4, 'four gives') + 10 }, { tex: '\\Rightarrow xy=6', start: w(4, 'equals six', 1) }]} />
        <div style={{ position: 'absolute', left: 1600, top: 482, opacity: ease(f, w(4, 'equals six', 1) + 14, 8) }}><Tick s={56} /></div>
        <Parts x={160} y={600} size={52} parts={[{ tex: 'd-1=7:\\ d=8,\\ \\text{brackets must be }28', start: w(5, 'with seven') }]} />
        <Parts x={160} y={685} size={52} parts={[{ tex: '64+8+1=73\\ \\text{already}', start: w(5, 'brackets') }]} />
        <div style={{ position: 'absolute', left: 860, top: 690, opacity: ease(f, w(5, 'too big'), 8) }}><Cross s={56} /></div>
        <Parts x={160} y={770} size={52} parts={[{ tex: '14,\\ 28,\\dots:\\ \\text{brackets grow, target shrinks}', start: w(5, 'too big') + 14 }]} />
        <div style={{ position: 'absolute', left: 1330, top: 775, opacity: ease(f, w(5, 'too big') + 30, 8) }}><Cross s={56} /></div>
        <Chip x={1320} y={580} start={w(5, 'twenty three')} color={OK} size={48}>16 + 7 = 23</Chip>
        <Chime start={lineEnd(scene, 5)} />
      </div>
      <Card x={300} y={190} w={1320} start={w(6, 'use this way') + 24} size={54} border={ORG}>
        <Tex tex="x^3-y^3" size={58} /> next to an <Tex tex="xy" size={58} /> term? Subtract the missing cube.
      </Card>
      <Parts x={960} y={420} center size={100} parts={[{ tex: 'd^3-', start: w(6, 'cubes') }, { tex: col(ORG, '1^3'), start: w(6, 'next to') }]} />
      <Chip x={960} y={600} center start={w(6, 'x y term')} color={ORG} size={48}>the missing cube</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const rows: { i: number; l: string; tex: string; why: string; x: number }[] = [
    { i: 0, l: 'A', tex: '6+1=7', why: 'one pair: (9, 7) missing', x: w(0, 'stops after') },
    { i: 1, l: 'B', tex: '9+7=16', why: 'one pair: (6, 1) missing', x: w(1, 'only the other') },
    { i: 2, l: 'D', tex: '23+2+5=30', why: 'the gaps are not in the sum', x: w(2, 'two gaps') },
    { i: 3, l: 'E', tex: '63+6=69', why: 'x · y, not x + y', x: w(3, 'the question wants') },
  ];
  return (
    <>
      <ChoiceRow y={120} size={60} start={() => -20} hi={2} hs={-20} />
      {rows.map((r) => (
        <TrapCard key={r.l} y={290 + r.i * 135} start={w(r.i, 'choice')} mstart={r.x} label={r.l} tex={r.tex} why={r.why} />
      ))}
    </>
  );
};
const TrapCard: React.FC<{ y: number; start: number; mstart: number; label: string; tex: string; why: string }> = ({ y, start, mstart, label, tex, why }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 200, top: y, width: 1520, boxSizing: 'border-box', border: `7px solid ${RED}`, background: C.card, borderRadius: 28, padding: '8px 34px', display: 'flex', alignItems: 'center', gap: 30, whiteSpace: 'nowrap', transform: s.transform, opacity: s.opacity }}>
      <div style={{ fontSize: 60, fontWeight: 900, color: RED, width: 60 }}>{label}</div>
      <Tex tex={tex} size={62} />
      <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, flex: 1, textAlign: 'right' }}>{why}</div>
      <Cross s={58} o={ease(f, mstart, 8)} />
    </div>
  );
};

const VarCard: React.FC<{ y: number; size: number; starts: number[]; pillStart: number; qStart: number; qSize: number }> = ({ y, size, starts, pillStart, qStart, qSize }) => (
  <>
    <Parts x={960} y={y} center size={size} parts={[
      { tex: 'x^3', color: PUR, start: starts[0] }, { tex: '-', start: starts[1] }, { tex: 'y^3', color: GRN, start: starts[2] }, { tex: '=', start: starts[3] }, { tex: '5xy', color: BLU, start: starts[4] }, { tex: '+', start: starts[5] }, { tex: '43', color: ORG, start: starts[6] },
    ]} />
    <Chip x={960} y={y + size * 1.65} center start={pillStart} color={PUR} size={48}>positive integers</Chip>
    <Eq x={960} y={y + size * 1.65 + 120} center start={qStart} size={qSize} tex={'\\text{sum of } x+y \\text{ over all ordered pairs}=\\,?'} />
  </>
);
const VariantQ: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const st = [w(0, 'x cubed'), w(0, 'minus'), w(0, 'y cubed'), w(0, 'equals'), w(0, 'five x y'), w(0, 'plus'), w(0, 'forty three')];
  return <VarCard y={250} size={110} starts={st} pillStart={w(0, 'positive integers')} qStart={w(1, 'what is')} qSize={64} />;
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard y={60} size={80} starts={Array(7).fill(-20)} pillStart={-20} qStart={-20} qSize={56} />
    <Countdown scene={scene} seconds={5} x={960} y={680} tick={TICK} />
  </>
);

const VC = [895, 1050, 1260, 1440];
const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const [t7, t5] = [w(2, 'seven times five'), w(3, 'four times one')];
  return (
    <>
      <Parts x={LEFT_X} y={150} size={54} parts={[{ tex: `${col(ORG, 'd^3')}+${col(BLU, '3d\\cdot xy')}=${col(BLU, '5xy')}+43`, start: w(0, 'use the') }]} />
      <Parts x={LEFT_X} y={270} size={54} parts={[
        { tex: '(3d', start: w(0, 'three d') }, { tex: '{}-5)', start: w(0, 'minus five') }, { tex: `{}\\cdot ${col(BLU, 'xy')}`, start: w(0, 'times') }, { tex: '=43', start: w(0, 'forty three') }, { tex: '{}-d^3', start: w(0, 'd cubed') },
      ]} />
      <TablePanel start={ls(scene, 1)} />
      <THead cols={VC} b="3d-5" c="43-d^3" start={ls(scene, 1)} />
      <TRow cols={VC} i={0} d="1" a="−2" b="42" mark="X" start={w(1, 'one')} vstart={w(1, 'one') + 6} nstart={w(1, 'opposite')} />
      <TRow cols={VC} i={3} d="≥ 4" a="7+" b="≤ −21" note="opposite signs" mark="X" start={w(1, 'four')} vstart={w(1, 'four') + 6} nstart={w(1, 'opposite')} />
      <TRow cols={VC} i={1} d="2" a="1" b="35" note="xy = 35" mark="V" hi={ease(f, t7, 10)} start={w(2, 'two')} vstart={w(2, 'thirty five')} nstart={w(2, 'thirty five')} />
      <TRow cols={VC} i={2} d="3" a="4" b="16" note="xy = 4" mark="V" hi={ease(f, t5, 10)} start={w(3, 'three')} vstart={w(3, 'sixteen')} nstart={w(3, 'x y is four', 2)} />
      <Card x={LEFT_X} y={400} w={720} start={t7} size={52} border={OK}><Tex tex={'7\\times 5'} size={52} /> gap 2 <span style={{ display: 'inline-block', verticalAlign: 'middle' }}><Tick s={52} /></span></Card>
      <Card x={LEFT_X} y={520} w={720} start={t5} size={52} border={OK}><Tex tex={'4\\times 1'} size={52} /> gap 3 <span style={{ display: 'inline-block', verticalAlign: 'middle' }}><Tick s={52} /></span></Card>
      <Parts x={LEFT_X} y={650} size={54} parts={[{ tex: '7+5=12', start: w(4, 'twelve') }, { tex: ',\\ 4+1=5', start: w(4, 'five', 1) }]} />
      <Chip x={LEFT_X} y={745} start={w(4, 'seventeen')} color={OK} size={54}>12 + 5 = 17</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const items: { t: string; k: 'good' | 'miss' }[] = [
    { t: '1', k: 'miss' }, { t: '2', k: 'good' }, { t: '3', k: 'miss' }, { t: '4', k: 'miss' }, { t: '5', k: 'good' }, { t: '6+', k: 'miss' },
  ];
  return (
    <>
      <MiniCube cx={330} cy={520} U={190} />
      <Parts x={760} y={190} size={84} box={C.primary} boxStart={w(0, 'a difference')} parts={[
        { tex: 'x^3', color: PUR, start: w(0, 'difference') }, { tex: '-', start: w(0, 'difference') }, { tex: 'y^3', color: GRN, start: w(0, 'difference') }, { tex: '=', start: w(0, 'is', 0, 0) + 4 },
        { tex: 'd^3', color: ORG, start: w(0, 'gap cubed') }, { tex: '+', start: w(0, 'plus') }, { tex: '3dxy', color: BLU, start: w(0, 'three times') },
      ]} />
      <Chip x={760} y={358} start={w(0, 'gap')} color={ORG} size={48}>gap d = x − y</Chip>
      <Chip x={760} y={460} start={w(1, 'only a few')} color={C.ink} size={48}>gaps to test</Chip>
      {items.map((it, i) => (
        <div key={i} style={{ position: 'absolute', left: 760 + i * 170, top: 570, minWidth: 130, boxSizing: 'border-box', textAlign: 'center', background: it.k === 'good' ? OK : '#6b7280', color: '#fff', borderRadius: 24, padding: '8px 18px', fontSize: 66, fontWeight: 900, ...fadeUp(f, w(1, 'gaps') + 10 * i, 10) }}>
          {it.t}
        </div>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-start': Sol1Start,
  'sol1-more': Sol1More,
  'sol2-cut': Sol2Cut,
  'sol2-solve': Sol2Solve,
  'sol2-test': Sol2Test,
  sol3: Sol3,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Pause2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the big cube breaking into a small cube, three thin sheets and a loose pile. No gap, no x or y values, no answer.
export const Thumb: React.FC = () => {
  const Pb = mkProj(95, 205, 88);
  const Ps = mkProj(275, 215, 44);
  const Pt3 = mkProj(420, 210, 56);
  const Pp = mkProj(585, 215, 20);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Break This', <span style={{ color: RED }}>Cube!</span>]}>
      <svg viewBox="0 0 660 440" style={{ width: '100%', height: 440 }}>
        <IsoBox P={Pb} a={[0, 1]} b={[0, 1]} c={[0, 1]} color={PUR} sw={8} />
        <Lbl p={[200, 205]} text="=" size={64} />
        <IsoBox P={Ps} a={[0, 1]} b={[0, 1]} c={[0, 1]} color={GRN} sw={7} />
        <Lbl p={[350, 205]} text="+" size={64} />
        {range(3).map((i) => (
          <IsoBox key={i} P={Pt3} a={[0, 1]} b={[0, 0.45]} c={[0, 0.1]} off={[0, 0, i * 0.3]} color={BLU} sw={5} />
        ))}
        <Lbl p={[499, 205]} text="+" size={64} />
        {PILE.map((p, i) => (
          <IsoBox key={i} P={Pp} a={[p[0], p[0] + 1]} b={[p[1], p[1] + 1]} c={[p[2], p[2] + 1]} color={ORG} sw={2} />
        ))}
        <Tag p={[585, 335]} text="197" bg={ORG} size={52} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };

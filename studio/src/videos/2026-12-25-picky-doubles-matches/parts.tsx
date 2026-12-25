import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { at } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-picky-doubles-matches';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = at;

export const VI = '#7b61ff'; // Ann, Ben
export const TE = '#0d9488'; // Cy, Dee
export const SL = '#64748b'; // the rest
export const AMB = '#f59f0a';
export const RED = C.red;
export const GRN = C.green;
const COLS = [VI, VI, TE, TE, SL, SL, SL, SL];
export const NAMES = ['Ann', 'Ben', 'Cy', 'Dee', 'Eli', 'Fay', 'Gus', 'Hana'];
export const LET = 'ABCDEFGH';

export type XY = [number, number];
/** keyframe: [frame, x, y] */
export type K = [number, number, number];

export const crowd = (i: number): XY => [120 + 115 * i, 230];
export const CAPS: XY[] = [[300, 480], [740, 480], [300, 680], [740, 680]];
export const capSlot = (c: number, s: 0 | 1): XY => [CAPS[c][0] + (s ? 65 : -65), CAPS[c][1]];
const TX = [290, 410, 630, 750];
/** court slot: row 0 = top court, 1 = bottom court; k = 0..3 (left team, left team, right team, right team) */
export const cs = (row: 0 | 1, k: number): XY => [TX[k], row ? 680 : 430];

/** a badge route: start position, then steps [startFrame, target, duration] (hold, then glide). */
export const route = (p0: XY, steps: [number, XY, number?][]): K[] => {
  const ks: K[] = [[0, p0[0], p0[1]]];
  let cur = p0;
  for (const [t, p, d = 18] of steps) {
    ks.push([t, cur[0], cur[1]], [t + d, p[0], p[1]]);
    cur = p;
  }
  return ks;
};
const kfAt = (f: number, ks: K[]): XY => {
  if (f <= ks[0][0]) return [ks[0][1], ks[0][2]];
  for (let j = 1; j < ks.length; j++) {
    if (f <= ks[j][0]) {
      const [t0, x0, y0] = ks[j - 1], [t1, x1, y1] = ks[j];
      const u = t1 === t0 ? 1 : (f - t0) / (t1 - t0);
      const e = u * u * (3 - 2 * u);
      return [x0 + (x1 - x0) * e, y0 + (y1 - y0) * e];
    }
  }
  const l = ks[ks.length - 1];
  return [l[1], l[2]];
};

export const win = (f: number, a: number, b: number) => f >= a && f < b;

export const Stage: React.FC<{ s?: number; ox?: number; oy?: number; op?: number; children: React.ReactNode }> = ({ s = 1, ox = 0, oy = 0, op = 1, children }) => (
  <div style={{ position: 'absolute', left: ox, top: oy, width: 1000, height: 900, transform: `scale(${s})`, transformOrigin: '0 0', opacity: op }}>{children}</div>
);

export const Badge: React.FC<{ i: number; x: number; y: number; op?: number; name?: boolean; glow?: boolean; cross?: boolean; letter?: string }> = ({ i, x, y, op = 1, name, glow, cross, letter }) => (
  <>
    <div style={{ position: 'absolute', left: x - 44, top: y - 44, width: 88, height: 88, borderRadius: 44, background: COLS[i], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, opacity: op, boxShadow: glow ? `0 0 0 9px ${AMB}, 0 0 24px 10px rgba(245,159,10,0.5)` : '0 3px 8px rgba(30,40,80,0.2)' }}>
      {letter ?? LET[i]}
    </div>
    {name && <div style={{ position: 'absolute', left: x - 60, top: y + 48, width: 120, textAlign: 'center', fontSize: 34, fontWeight: 800, color: COLS[i], opacity: op }}>{NAMES[i]}</div>}
    {cross && (
      <svg style={{ position: 'absolute', left: x - 44, top: y - 44 }} width={88} height={88} viewBox="0 0 88 88">
        <path d="M14 14 L74 74 M74 14 L14 74" stroke={RED} strokeWidth={9} strokeLinecap="round" />
      </svg>
    )}
  </>
);

/** The row of players; each can follow a route. */
export const Crowd: React.FC<{ n?: number; routes?: Record<number, K[]>; name?: boolean; glow?: (i: number, f: number) => boolean; cross?: (i: number, f: number) => boolean; ops?: (i: number, f: number) => number; letters?: string; rings?: boolean }> = ({ n = 8, routes = {}, name, glow, cross, ops, letters, rings = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rings && Array.from({ length: n }, (_, i) => {
        const [x, y] = crowd(i);
        return <div key={`r${i}`} style={{ position: 'absolute', left: x - 44, top: y - 44, width: 88, height: 88, borderRadius: 44, border: '4px dashed #c3c9d6', boxSizing: 'border-box', opacity: 0.6 }} />;
      })}
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = routes[i] ? kfAt(f, routes[i]) : crowd(i);
        const atHome = !routes[i] || (Math.abs(x - crowd(i)[0]) < 1 && Math.abs(y - crowd(i)[1]) < 1);
        return <Badge key={i} i={i} x={x} y={y} name={name && atHome} glow={glow?.(i, f)} cross={cross?.(i, f)} op={ops?.(i, f) ?? 1} letter={letters ? letters[i] : undefined} />;
      })}
    </>
  );
};

export const Court: React.FC<{ cy: number; pulse?: number; net?: number; label?: string; labelAt?: number; op?: number }> = ({ cy, pulse = -999, net = -999, label, labelAt = 0, op = 1 }) => {
  const f = useCurrentFrame();
  const pu = win(f, pulse, pulse + 26), np = win(f, net, net + 26);
  return (
    <>
      <div style={{ position: 'absolute', left: 200, top: cy - 110, width: 640, height: 220, borderRadius: 26, background: '#e6f4ee', border: `6px solid ${pu ? AMB : '#9ad6bd'}`, boxSizing: 'border-box', opacity: op, boxShadow: pu ? `0 0 0 8px rgba(245,159,10,0.4)` : undefined }} />
      <div style={{ position: 'absolute', left: 516, top: cy - 104, width: 8, height: 208, background: np ? AMB : 'repeating-linear-gradient(#fff 0 12px, #b9c4cc 12px 24px)', opacity: op, boxShadow: np ? `0 0 0 6px rgba(245,159,10,0.4)` : undefined }} />
      {label && <div style={{ position: 'absolute', left: 420, top: cy - 140, width: 200, textAlign: 'center', fontSize: 40, fontWeight: 900, background: '#fff', border: `3px solid ${C.violet}`, borderRadius: 999, color: C.violet, ...fadeUp(f, labelAt, 10) }}>{label}</div>}
    </>
  );
};

export const Bench: React.FC<{ op?: number }> = ({ op = 1 }) => (
  <>
    <div style={{ position: 'absolute', left: 370, top: 615, width: 300, height: 130, borderRadius: 40, background: '#f1f3f8', border: '5px dashed #aab2c3', boxSizing: 'border-box', opacity: op }} />
    <div style={{ position: 'absolute', left: 370, top: 745, width: 300, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, opacity: op }}>rest</div>
  </>
);

const Padlock: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: x - 22, top: y - 26, ...fadeUp(f, start, 10) }} width={44} height={52} viewBox="0 0 44 52">
      <circle cx={22} cy={26} r={26} fill="#fff" />
      <path d="M14 24 V18 a8 8 0 0 1 16 0 V24" stroke="#444" strokeWidth={4.5} fill="none" />
      <rect x={10} y={24} width={24} height={18} rx={4} fill="#444" />
    </svg>
  );
};

/** bar joining two badges + padlock. */
export const Lock: React.FC<{ c: number; start: number }> = ({ c, start }) => {
  const f = useCurrentFrame();
  const [cx, cy] = CAPS[c];
  return (
    <>
      <div style={{ position: 'absolute', left: cx - 24, top: cy - 8, width: 48, height: 16, borderRadius: 8, background: '#444', ...fadeUp(f, start, 10), transform: undefined }} />
      <Padlock x={cx} y={cy - 56} start={start} />
    </>
  );
};

export const Cap: React.FC<{ c: number; glow?: boolean; op?: number }> = ({ c, glow, op = 1 }) => {
  const [cx, cy] = CAPS[c];
  return <div style={{ position: 'absolute', left: cx - 150, top: cy - 65, width: 300, height: 130, borderRadius: 44, background: '#fff', border: `5px ${glow ? 'solid' : 'dashed'} ${glow ? AMB : C.violet}`, boxSizing: 'border-box', opacity: op, boxShadow: glow ? '0 0 0 8px rgba(245,159,10,0.4)' : undefined }} />;
};

export const Caps: React.FC<{ n?: number; glow?: (c: number, f: number) => boolean; op?: number }> = ({ n = 4, glow, op = 1 }) => {
  const f = useCurrentFrame();
  return <>{Array.from({ length: n }, (_, c) => <Cap key={c} c={c} glow={glow?.(c, f)} op={op} />)}</>;
};

// ------------------------------------------------------------ panel pieces
export const Box: React.FC<{ x?: number; y: number; w?: number; start: number; color?: string; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x = 1020, y, w = 840, start, color, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, ...fadeUp(f, start), ...(color ? { borderLeft: `10px solid ${color}` } : {}), background: C.card, borderRadius: 22, padding: '12px 28px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', fontSize: 44, fontWeight: 700, lineHeight: 1.25, boxSizing: 'border-box', ...style }}>
      {children}
    </div>
  );
};

export const TexBox: React.FC<{ x?: number; y: number; w?: number; start: number; tex: string; color?: string; size?: number; style?: React.CSSProperties }> = ({ x, y, w, start, tex, color, size = 60, style }) => (
  <Box x={x} y={y} w={w} start={start} color={color} style={{ whiteSpace: 'nowrap', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </Box>
);

export const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color = C.violet, size = 42, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>{children}</div>;
};

export const RuleChip: React.FC<{ x: number; y: number; t: string; start: number; from?: number; dim?: boolean; tick?: boolean; crossed?: boolean; fs?: number }> = ({ x, y, t, start, from, dim, tick, crossed = true, fs = 36 }) => {
  const f = useCurrentFrame();
  const sl = from === undefined ? 0 : 1 - ease(f, from, 18);
  return (
    <div style={{ position: 'absolute', left: x, top: y + sl * 170, opacity: ease(f, start, 10) * (dim ? 0.4 : 1), background: '#fff', border: `4px solid ${tick ? GRN : crossed ? RED : C.muted}`, borderRadius: 999, padding: '4px 18px', fontSize: fs, fontWeight: 900, color: tick ? GRN : C.ink, whiteSpace: 'nowrap', textDecoration: crossed && !tick ? `line-through ${RED} 5px` : undefined }}>
      {tick ? `✓ ${t.replace(/ /g, '')}` : t}
    </div>
  );
};

export const X3: React.FC<{ start: number; x?: number; y?: number }> = ({ start, x = 1690, y = 205 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, background: C.violet, color: '#fff', borderRadius: 18, padding: '2px 22px', ...fadeUp(f, start, 10), boxShadow: '0 6px 16px rgba(123,97,255,0.35)' }}><Tex tex="\times 3" size={60} color="#fff" /></div>;
};

/** "Step 1: make 4 teams" bar with the two rule chips on it. */
export const StepOne: React.FC<{ start: number; dim?: boolean; tick?: boolean | [boolean, boolean]; slideFrom?: number; w?: number }> = ({ start, dim, tick, slideFrom, w = 540 }) => (
  <>
    <Box y={115} w={w} start={start} style={{ fontSize: 40, whiteSpace: 'nowrap' }}>Step 1: make 4 teams</Box>
    <RuleChip x={1580} y={125} t="A + B" start={slideFrom ?? start} from={slideFrom} dim={dim} tick={Array.isArray(tick) ? tick[0] : tick} fs={30} />
    <RuleChip x={1745} y={125} t="C + D" start={slideFrom ?? start} from={slideFrom} dim={dim} tick={Array.isArray(tick) ? tick[1] : tick} fs={30} />
  </>
);

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};

const CH = ['234', '315', '468', '630', '936'];
export const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; fs?: number; hl?: number; hlAt?: number; gap?: number; w?: number }> = ({ x, y, start, fs = 40, hl = -1, hlAt = 1e9, gap = 12, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...(w ? { width: w, flexWrap: 'wrap' as const } : {}) }}>
      {CH.map((c, i) => {
        const on = i === hl && f >= hlAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? GRN : C.card, color: on ? '#fff' : C.ink, borderRadius: 16, padding: '6px 16px', fontSize: fs, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: fs * 0.75, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

/** Inclusion-exclusion picture (stage coords). */
export const Diagram: React.FC<{ start: number; tokA?: number; tokB?: number; plus?: number; both?: boolean }> = ({ start, tokA = 1e9, tokB = 1e9, plus = 1e9, both }) => {
  const f = useCurrentFrame();
  const eA = ease(f, tokA, 22), eB = ease(f, tokB, 22), eP = ease(f, plus, 22);
  const cancel = 1 - ease(f, plus + 26, 12);
  const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
  const tok = (x: number, y: number, t: string, c: string, o: number) => (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', background: '#fff', border: `4px solid ${c}`, color: c, borderRadius: 999, padding: '0 14px', fontSize: 44, fontWeight: 900, opacity: o, lineHeight: 1.2 }}>{t}</div>
  );
  return (
    <div style={{ opacity: ease(f, start, 12) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1000} height={800} viewBox="0 0 1000 800">
        <defs><clipPath id="cA"><circle cx={410} cy={480} r={190} /></clipPath></defs>
        <rect x={80} y={230} width={880} height={510} rx={24} fill="#fff" stroke="#aab2c3" strokeWidth={5} />
        <circle cx={410} cy={480} r={190} fill="rgba(123,97,255,0.16)" stroke={VI} strokeWidth={6} />
        <circle cx={630} cy={480} r={190} fill="rgba(13,148,136,0.16)" stroke={TE} strokeWidth={6} />
        <circle cx={630} cy={480} r={190} clipPath="url(#cA)" fill={both ? 'rgba(239,67,67,0.4)' : 'rgba(0,0,0,0)'} stroke={both ? RED : 'none'} strokeWidth={4} />
      </svg>
      <div style={{ position: 'absolute', left: 104, top: 240, fontSize: 48, fontWeight: 900, color: C.ink }}>all 105</div>
      <div style={{ position: 'absolute', left: 215, top: 455, width: 230, textAlign: 'center', fontSize: 38, fontWeight: 900, color: VI }}>A with B</div>
      <div style={{ position: 'absolute', left: 595, top: 455, width: 230, textAlign: 'center', fontSize: 38, fontWeight: 900, color: TE }}>C with D</div>
      {both && <div style={{ position: 'absolute', left: 440, top: 380, width: 160, textAlign: 'center', fontSize: 38, fontWeight: 900, color: RED }}>both</div>}
      {tokA < 1e9 && tok(lerp(330, 520, eA), lerp(570, 480, eA), '-1', RED, ease(f, tokA - 6, 8) * (plus < 1e9 ? cancel : 1))}
      {tokB < 1e9 && tok(lerp(710, 520, eB), lerp(570, 545, eB), '-1', RED, ease(f, tokB - 6, 8))}
      {plus < 1e9 && tok(520, lerp(700, 480, eP), '+1', GRN, ease(f, plus - 6, 8) * cancel)}
    </div>
  );
};
void clamp;

import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-k-and-next-clear-1155';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const P3 = C.primary;
const P5 = C.violet;
const P7 = '#f59e0b';
const P11 = C.blue;
const P13 = '#e0559c';
const OK = C.green;
const BAD = C.red;
const DK = '#0f7a37';
const INK = C.ink;
const INF = 1e9;
const PCOL: Record<number, string> = { 3: P3, 5: P5, 7: P7, 11: P11, 13: P13 };
const PSOFT: Record<number, string> = { 3: 'rgba(12,194,129,0.16)', 5: C.violetSoft, 7: 'rgba(245,158,11,0.18)', 11: 'rgba(60,131,246,0.16)', 13: 'rgba(224,85,156,0.16)' };
const CHOICES = ['105', '135', '240', '480', '945'];
const T = String.raw;
const tc = (col: string, tex: string) => `\\textcolor{${col}}{${tex}}`;

// ---------- word timing (words.json) ----------
const ALL: Record<string, unknown[]> = WORDS;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = ALL[`${s.id}:${i}`];
  if (!raw) throw new Error(`no words for ${s.id}:${i}`);
  return raw.flatMap((e) => {
    if (!Array.isArray(e) || typeof e[0] !== 'string' || typeof e[1] !== 'number') throw new Error(`bad words entry in ${s.id}:${i}`);
    const f = e[1];
    return e[0].split('-').map((p): [string, number] => [p, f]);
  });
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (skip = which word of the phrase, nth = which occurrence). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), starting after the phrase `after`. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const L = (s: Scene, i: number) => at(s, i, 0);

// ---------- helpers ----------
const Eq: React.FC<{ x?: number; cx?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({ x = 0, cx, y, tex, start, size = 56, color = INK, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const pos: React.CSSProperties = cx === undefined ? { left: x } : { left: cx - 900, width: 1800, textAlign: 'center' };
  return (
    <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform, ...pos }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ cx: number; y: number; parts: [string, number][]; size?: number; color?: string; lastColor?: string; out?: number }> = ({ cx, y, parts, size = 64, color = INK, lastColor, out }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 900, width: 1800, top: y, display: 'flex', justifyContent: 'center', gap: 14, alignItems: 'center', whiteSpace: 'nowrap', opacity: o }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={t} size={Math.max(56, size)} color={col} />
          </span>
        );
      })}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; center?: boolean; right?: boolean; out?: number; weight?: number; strike?: boolean; children: React.ReactNode }> = ({ x, y, start, color = INK, size = 48, w, center, right, out, weight = 900, strike, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const left = center ? x - (w ?? 800) / 2 : right ? x - (w ?? 800) : x;
  return (
    <div style={{ position: 'absolute', left, top: y, width: w, textAlign: center ? 'center' : right ? 'right' : 'left', fontSize: Math.max(48, size), fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, opacity: o, transform: s.transform, textDecoration: strike ? 'line-through' : 'none' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; border?: string; radius?: number; out?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, bg = C.card, border = C.line, radius = 18, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: radius, background: bg, border: `4px solid ${border}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, whiteSpace: 'nowrap', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

/** Fades a whole group of children out from frame `at`. */
const Out: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  const o = fadeTo(f, a, 0, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Check or cross, popping in at `start`. (x, y) = centre. */
const Mk: React.FC<{ kind: 'ok' | 'no'; x: number; y: number; start: number; size?: number }> = ({ kind, x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const col = kind === 'ok' ? OK : BAD;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={col} />
      {kind === 'ok' ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    {children}
  </svg>
);

/** A small rounded chip with text (numbers on the list). (cx, cy) = centre. */
const Chip: React.FC<{ cx: number; cy: number; text: string; start: number; w?: number; h?: number; fs?: number; color?: string; bg?: string; out?: number }> = ({ cx, cy, text, start, w = 130, h = 90, fs = 56, color = INK, bg = C.card, out }) => (
  <Box x={cx - w / 2} y={cy - h / 2} w={w} h={h} start={start} border={color === INK ? C.line : color} bg={bg} radius={24} out={out}>
    <span style={{ fontSize: Math.max(48, fs), fontWeight: 900, color }}>{text}</span>
  </Box>
);

// ---------- pair tiles: k and k + 1 ----------
type V = { k: 'ok' | 'no'; at: number };
const TILE_X = [760, 1160];
const Pair: React.FC<{ la: string; lb: string; top?: number; t0: number; t1: number; tArrow: number; va?: V; vb?: V; out?: number }> = ({ la, lb, top = 290, t0, t1, tArrow, va, vb, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (o <= 0) return null;
  const cy = top + 110;
  const ar = ease(f, tArrow, 14);
  const tile = (cx: number, label: string, start: number, v?: V) => {
    const st = v && f >= v.at ? v.k : null;
    const fs = label.length > 2 ? 66 : label.length === 2 ? 110 : 130;
    return (
      <div style={{ position: 'absolute', left: cx - 110, top, width: 220, height: 220, borderRadius: 44, boxSizing: 'border-box', background: st === 'ok' ? 'rgba(33,196,93,0.18)' : st === 'no' ? '#fdecec' : C.card, border: `8px solid ${st === 'ok' ? OK : st === 'no' ? BAD : '#9fb0d3'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: st === 'no' ? BAD : INK, whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(30,40,80,0.12)', ...fadeUp(f, start, 12) }}>
        {label}
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {tile(TILE_X[0], la, t0, va)}
      {tile(TILE_X[1], lb, t1, vb)}
      <Svg>
        {ar > 0.02 && <line x1={895} y1={cy} x2={895 + 130 * ar} y2={cy} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />}
        {ar > 0.9 && <path d={`M1005 ${cy - 22} L1029 ${cy} L1005 ${cy + 22}`} stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </Svg>
      <Tag x={960} y={cy - 84} start={tArrow} center w={200} size={54} color={C.muted}>+1</Tag>
      {va && <Mk kind={va.k} x={TILE_X[0]} y={top + 290} start={va.at + 4} size={72} />}
      {vb && <Mk kind={vb.k} x={TILE_X[1]} y={top + 290} start={vb.at + 4} size={72} />}
    </div>
  );
};

// ---------- remainder strip ----------
const Strip: React.FC<{ labels: string[]; cx?: number; x0?: number; y: number; bw?: number; gap?: number; fs?: number; start: number; crosses?: [number, number][]; okAt?: number; tint?: [number, number][]; tags?: [number, number]; tagsOut?: number; out?: number; tint0?: string }> = ({ labels, cx = 960, x0: xl, y, bw = 110, gap = 14, fs = 64, start, crosses = [], okAt = INF, tint = [], tags, tagsOut, out, tint0 = '#cfe0fd' }) => {
  const f = useCurrentFrame();
  const p = labels.length;
  const total = p * bw + (p - 1) * gap;
  const x0 = xl ?? cx - total / 2;
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {labels.map((lab, i) => {
        const cr = crosses.find(([ci]) => ci === i);
        const cAt = cr ? cr[1] : INF;
        const k = ease(f, cAt, 10);
        const crossed = k > 0.5;
        const green = !cr && lab !== '…' && f >= okAt;
        const tn = tint.find(([ti]) => ti === i);
        const tinted = !!tn && f >= tn[1];
        const s = fadeUp(f, start + i * 3, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * (bw + gap), top: y, width: bw, height: bw, borderRadius: 20, boxSizing: 'border-box', background: tinted ? tint0 : crossed ? '#fdecec' : green ? 'rgba(33,196,93,0.22)' : '#fff', border: `5px solid ${tinted ? P11 : crossed ? BAD : green ? OK : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: crossed ? '#c9a0a0' : green ? DK : INK, opacity: s.opacity, transform: s.transform, boxShadow: green ? '0 0 22px rgba(33,196,93,0.4)' : 'none' }}>
            {lab}
            {k > 0 && (
              <svg width={bw} height={bw} viewBox="0 0 100 100" style={{ position: 'absolute', left: -5, top: -5 }}>
                <path d="M22 22 L78 78 M78 22 L22 78" stroke={BAD} strokeWidth={9} strokeLinecap="round" strokeDasharray={120} strokeDashoffset={120 * (1 - k)} />
              </svg>
            )}
          </div>
        );
      })}
      {tags && (
        <>
          <Tag x={x0} y={y + bw + 14} start={tags[0]} size={48} color={BAD} out={tagsOut}>k is a multiple</Tag>
          <Tag x={x0 + total} y={y + bw + 74} start={tags[1]} size={48} color={BAD} right w={800} out={tagsOut}>k + 1 is a multiple</Tag>
        </>
      )}
    </div>
  );
};

// ---------- filters (funnels) and the survivor counter ----------
const PR = [3, 5, 7, 11];
const FX = [760, 1050, 1340, 1630];
const Funnels: React.FC<{ start: number; active: number; actAt: number; y?: number }> = ({ start, active, actAt, y = 170 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {PR.map((p, i) => {
        const cx = FX[i];
        const s = fadeUp(f, start + i * 5, 12);
        const isAct = i === active;
        const lit = isAct ? ease(f, actAt, 10) : i < active ? 1 : 0;
        const col = PCOL[p];
        return (
          <div key={p} style={{ position: 'absolute', inset: 0, opacity: (s.opacity as number) * (0.45 + 0.55 * lit), transform: s.transform }}>
            <Svg>
              <polygon points={`${cx - 130},${y} ${cx + 130},${y} ${cx + 45},${y + 95} ${cx + 45},${y + 135} ${cx - 45},${y + 135} ${cx - 45},${y + 95}`} fill={PSOFT[p]} stroke={col} strokeWidth={isAct ? 9 : 5} strokeLinejoin="round" />
              <text x={cx} y={y + 66} textAnchor="middle" fontSize={72} fontWeight={900} fill={col} fontFamily="inherit">{p}</text>
            </Svg>
            {i < active && <Mk kind="ok" x={cx + 118} y={y + 6} start={start} size={46} />}
          </div>
        );
      })}
    </>
  );
};

/** The survivor counter JUMPS from value to value (never tweens). */
const Counter: React.FC<{ vals: [string, number, string][] }> = ({ vals }) => {
  const f = useCurrentFrame();
  let cur = vals[0];
  for (const v of vals) if (f >= v[1]) cur = v;
  const k = 1 + 0.16 * (1 - ease(f, cur[1], 12));
  return (
    <>
      <Box x={110} y={190} w={320} h={170} start={-100} border={cur[2]} radius={32}>
        <span style={{ fontSize: 104, fontWeight: 900, color: cur[2], display: 'inline-block', transform: `scale(${k})` }}>{cur[0]}</span>
      </Box>
      <Tag x={270} y={372} start={-100} center w={340} size={48} color={C.muted}>numbers left</Tag>
    </>
  );
};

// ---------- question card + choices ----------
const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; M: number; mark?: { many?: number; common?: number } }> = ({ x, y, w, size, start, M, mark = {} }) => {
  const f = useCurrentFrame();
  const Mk2 = (on: number | undefined, children: React.ReactNode) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '24px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ whiteSpace: 'nowrap' }}>For {Mk2(mark.many, 'how many integers')} <Tex tex="k" size={t} /> with <Tex tex={T`1\le k\le${M}`} size={t} />,</div>
      <div style={{ whiteSpace: 'nowrap' }}>do both <Tex tex="k" size={t} /> and <Tex tex="k+1" size={t} /> have {Mk2(mark.common, 'no common factor')}</div>
      <div style={{ whiteSpace: 'nowrap' }}>greater than <Tex tex="1" size={t} /> with <Tex tex={String(M)} size={t} /> ?</div>
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start: (i: number) => number; lit?: (i: number) => [number, number] | null; red?: [number, number, number][]; gap?: number }> = ({ x, y, size = 48, start, lit, red = [], gap = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const l = lit ? lit(i) : null;
        const on = l ? ease(f, l[0], 8) * (1 - ease(f, l[1], 8)) : 0;
        const rd = red.some(([ci, a, b]) => ci === i && f >= a && f < b);
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: rd ? 'rgba(239,67,67,0.14)' : on > 0.3 ? C.violetSoft : C.card, border: `4px solid ${rd ? BAD : on > 0.3 ? P5 : 'transparent'}`, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.9, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Scene: intro ----------
const Intro: SceneComponent = ({ scene: s }) => (
  <>
    <Box x={810} y={110} w={300} h={130} start={-100} border={P5} bg={C.violetSoft} radius={32}>
      <span style={{ fontSize: 100, fontWeight: 900, color: P5 }}>1155</span>
    </Box>
    <Pair la="4" lb="5" t0={-100} t1={-100} tArrow={-100} va={{ k: 'ok', at: wf(s, 0, 'passes') }} vb={{ k: 'no', at: wf(s, 0, 'into') }} />
    <Tag x={960} y={635} start={wf(s, 0, 'into')} center w={900} size={56} color={BAD}>5 divides 1155</Tag>
    <Box x={610} y={715} w={700} h={105} start={wf(s, 0, 'rejected')} border={BAD} bg="#fdecec" radius={28}>
      <span style={{ fontSize: 60, fontWeight: 900, color: BAD }}>Pair rejected!</span>
    </Box>
  </>
);

// ---------- Scene: question / pause ----------
const Question: SceneComponent = ({ scene }) => {
  const st = [at(scene, 3, 0), at(scene, 3, 0.34), at(scene, 3, 0.67), at(scene, 4, 0), at(scene, 4, 0.5)];
  const en = [st[1], st[2], at(scene, 4, 0), st[4], at(scene, 4, 1)];
  return (
    <>
      <QuestionCard x={100} y={140} w={1700} size={58} start={-100} M={1155} mark={{ many: wf(scene, 1, 'how many integers'), common: wf(scene, 2, 'no common factor') }} />
      <ChoiceRow x={110} y={520} size={64} gap={26} start={() => -100} lit={(i) => [st[i], en[i]]} />
    </>
  );
};

const PauseScene = (seconds: number, M: number, choices: boolean): SceneComponent => ({ scene }) => (
  <>
    <QuestionCard x={60} y={140} w={1330} size={48} start={-100} M={M} />
    {choices && <ChoiceRow x={60} y={480} size={48} gap={14} start={() => -100} />}
    <Countdown scene={scene} seconds={seconds} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: asked ----------
const Asked: SceneComponent = ({ scene: s }) => {
  const l1 = L(s, 1);
  const l2 = L(s, 2);
  const kk = sq(s, 0, 'k k plus one', 'test');
  const t1 = sq(s, 1, 'one two each only');
  const t2 = sq(s, 2, 'four passes five factor');
  return (
    <>
      <ChoiceRow x={372} y={712} size={48} gap={26} start={() => -100} />
      <Tag x={960} y={145} start={wf(s, 0, 'numbers')} center w={1700} size={52} color={P5}>test: no common factor greater than 1 with 1155</Tag>
      <Pair la="k" lb="k + 1" top={250} t0={kk[0]} t1={kk[1]} tArrow={kk[1]} out={l1} />
      <Pair la="1" lb="2" top={250} t0={t1[0]} t1={t1[1]} tArrow={t1[1]} va={{ k: 'ok', at: t1[2] }} vb={{ k: 'ok', at: t1[3] + 10 }} out={l2} />
      <Tag x={960} y={620} start={wf(s, 1, 'works')} center w={900} size={56} color={DK} out={l2}>k = 1 works</Tag>
      <Pair la="4" lb="5" top={250} t0={t2[0]} t1={t2[2]} tArrow={t2[2]} va={{ k: 'ok', at: t2[1] }} vb={{ k: 'no', at: t2[3] }} />
      <Tag x={960} y={620} start={wf(s, 2, 'fails')} center w={900} size={56} color={BAD}>k = 4 fails</Tag>
    </>
  );
};

// ---------- Scene: key ----------
const Key: SceneComponent = ({ scene: s }) => {
  const l4 = L(s, 4);
  const l6 = L(s, 6);
  const e = sq(s, 1, 'three five seven eleven', 'is');
  const rows = sq(s, 3, 'neither k nor k');
  const prim = `${tc(P3, '3')},\\,${tc(P5, '5')},\\,${tc(P7, '7')}\\text{ or }${tc(P11, '11')}`;
  return (
    <>
      <Out at={l4}>
        <EqSplit cx={960} y={190} size={92} parts={[
          [T`1155=`, wf(s, 0, 'big')],
          [tc(P3, '3'), e[0]],
          [T`\times${tc(P5, '5')}`, e[1]],
          [T`\times${tc(P7, '7')}`, e[2]],
          [T`\times${tc(P11, '11')}`, e[3]],
        ]} />
        <Eq cx={960} y={360} start={wf(s, 2, 'only')} size={58} tex={T`\text{common factor}>1\iff\text{multiple of }${prim}`} />
        <Eq cx={960} y={500} start={rows[1]} size={58} tex={T`k\ \text{is not a multiple of }${prim}`} />
        <Eq cx={960} y={610} start={rows[3]} size={58} tex={T`k+1\ \text{is not a multiple of }${prim}`} />
      </Out>
      <Out at={l6}>
        <Tag x={960} y={250} start={L(s, 4)} center w={1200} size={56} color={C.muted}>remainder of k ÷ p, for a prime p</Tag>
        <Strip labels={['0', '1', '2', '…', 'p−1']} cx={960} y={380} bw={130} gap={14} fs={56} start={L(s, 4)} crosses={[[0, wf(s, 4, 'zero')], [4, wf(s, 5, 'plus')]]} tags={[wf(s, 4, 'multiple'), wf(s, 5, 'multiple')]} />
      </Out>
      {PR.map((p, i) => (
        <Box key={p} x={170 + i * 400} y={400} w={380} h={110} start={wf(s, 6, 'primes', 0, i * 10)} border={PCOL[p]} bg={PSOFT[p]} radius={28}>
          <span style={{ fontSize: 56, fontWeight: 900, color: PCOL[p] }}>{p}: 2 out</span>
        </Box>
      ))}
    </>
  );
};

// ---------- Scene: sol1-three / five / seven / eleven ----------
const Three: SceneComponent = ({ scene: s }) => {
  const l2 = L(s, 2);
  const nums = sq(s, 2, 'one four seven ten');
  return (
    <>
      <Counter vals={[['1155', -100, INK], ['385', wf(s, 2, 'eighty'), P3]]} />
      <Funnels start={wf(s, 0, 'pour')} active={0} actAt={wf(s, 1, 'three')} />
      <Strip labels={['0', '1', '2']} cx={1190} y={470} start={wf(s, 1, 'three')} crosses={[[0, wf(s, 1, 'zero')], [2, wf(s, 1, 'two')]]} okAt={wf(s, 1, 'remainder')} tags={[wf(s, 1, 'zero', 0, 12), wf(s, 1, 'two', 0, 12)]} tagsOut={l2} out={l2} />
      {['1', '4', '7', '10', '…'].map((v, i) => (
        <Chip key={v} cx={930 + i * 130} cy={500} text={v} start={i < 4 ? nums[i] : wf(s, 2, 'on')} w={110} h={100} fs={60} color={v === '…' ? C.muted : P3} bg={v === '…' ? C.card : PSOFT[3]} />
      ))}
      <EqSplit cx={1190} y={620} size={76} parts={[[T`1155\times\dfrac13`, wf(s, 2, 'so', 0, 0, 1)], [T`=385`, wf(s, 2, 'eighty')]]} />
    </>
  );
};

const Five: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const bw = 110;
  const gp = 14;
  const x0 = 1190 - (5 * bw + 4 * gp) / 2;
  const l3 = L(s, 3);
  const b1 = sq(s, 1, 'one four seven ten thirteen', 'evenly');
  const t2 = wf(s, 2, 'repeating');
  const batch1: [number, number][] = [[1, 1], [4, 4], [7, 2], [10, 0], [13, 3]];
  const batch2: [number, number][] = [[16, 1], [19, 4], [22, 2], [25, 0], [28, 3]];
  const tile = (v: number, r: number, t: number, top: number) => {
    const d = ease(f, t, 14);
    const bad = r === 0 || r === 4;
    const cx = x0 + r * (bw + gp) + bw / 2;
    return (
      <div key={v} style={{ position: 'absolute', left: cx - 50, top: top - 60 * (1 - d), width: 100, height: 90, opacity: ease(f, t, 6), borderRadius: 22, boxSizing: 'border-box', background: bad ? '#fdecec' : 'rgba(33,196,93,0.22)', border: `5px solid ${bad ? BAD : OK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: bad ? BAD : DK }}>{v}</div>
    );
  };
  return (
    <>
      <Counter vals={[['385', -100, P3], ['231', wf(s, 3, 'thirty'), P5]]} />
      <Funnels start={-100} active={1} actAt={wf(s, 0, 'filter')} />
      <Out at={l3}>
        <Strip labels={['0', '1', '2', '3', '4']} cx={1190} y={560} start={wf(s, 0, 'filter')} crosses={[[0, wf(s, 0, 'zero')], [4, wf(s, 0, 'four')]]} okAt={wf(s, 0, 'stay')} tags={[wf(s, 0, 'zero', 0, 12), wf(s, 0, 'four', 0, 12)]} tagsOut={L(s, 1)} />
        {batch1.map(([v, r], i) => tile(v, r, b1[i], 450))}
        {batch2.map(([v, r], i) => tile(v, r, t2 + i * 8, 350))}
        <EqSplit cx={560} y={520} size={76} parts={[[T`\dfrac35\ \text{pass}`, wf(s, 2, 'three fifths')]]} />
      </Out>
      <EqSplit cx={1000} y={400} size={76} parts={[[T`385\times\dfrac15`, wf(s, 3, 'one fifth')], [T`=77`, wf(s, 3, 'seventy')]]} />
      <EqSplit cx={1000} y={620} size={76} parts={[[T`3\times77`, wf(s, 3, 'three of those')], [T`=231`, wf(s, 3, 'thirty')]]} />
    </>
  );
};

const Seven: SceneComponent = ({ scene: s }) => {
  const l1 = L(s, 1);
  const l2 = L(s, 2);
  const top = sq(s, 1, 'one seven thirteen sixteen', 'numbers');
  const rt = wf(s, 2, 'jump');
  const NUMS = [1, 16, 31, 46, 61, 76, 91];
  return (
    <>
      <Counter vals={[['231', -100, P5], ['165', wf(s, 3, 'sixty five'), P7]]} />
      <Funnels start={-100} active={2} actAt={wf(s, 0, 'seven')} />
      <Strip labels={['0', '1', '2', '3', '4', '5', '6']} cx={1190} y={470} start={wf(s, 0, 'seven')} crosses={[[0, wf(s, 0, 'zero')], [6, wf(s, 0, 'six')]]} okAt={wf(s, 0, 'stay')} tags={[wf(s, 0, 'zero', 0, 12), wf(s, 0, 'six', 0, 12)]} tagsOut={l1} out={l1} />
      <Out at={l2}>
        {[1, 7, 13].map((v, i) => (
          <div key={v}>
            <Chip cx={1000 + i * 200} cy={485} text={String(v)} start={top[i]} color={P7} bg={PSOFT[7]} />
            <Chip cx={1000 + i * 200} cy={685} text={String(v + 15)} start={top[3] + i * 10} color={P7} bg={PSOFT[7]} />
            <Svg>
              <g opacity={ease(useCurrentFrame(), top[3] + i * 10, 10)}>
                <line x1={1000 + i * 200} y1={540} x2={1000 + i * 200} y2={625} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
                <path d={`M${978 + i * 200} 608 L${1000 + i * 200} 630 L${1022 + i * 200} 608`} stroke={C.muted} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </Svg>
            <Tag x={1018 + i * 200} y={560} start={top[3] + i * 10} size={48} color={C.muted}>+15</Tag>
          </div>
        ))}
      </Out>
      <Tag x={960} y={340} start={rt} center w={1200} size={52} color={C.muted}>every jump is +15</Tag>
      {NUMS.map((v, i) => (
        <div key={v}>
          <Chip cx={360 + i * 200} cy={500} text={String(v)} start={rt + i * 16} w={150} h={90} fs={56} color={P7} bg={PSOFT[7]} />
          <Tag x={360 + i * 200} y={560} start={rt + i * 16 + 8} center w={190} size={54} color={(v % 7 === 0 || v % 7 === 6) ? BAD : DK}>r = {v % 7}</Tag>
        </div>
      ))}
      <EqSplit cx={960} y={670} size={72} parts={[[T`231\times\dfrac57`, wf(s, 3, 'sevenths')], [T`=165`, wf(s, 3, 'sixty five')]]} />
    </>
  );
};

const VISIT: [number, number][] = [[1, 1], [106, 7], [211, 2], [316, 8], [421, 3], [526, 9], [631, 4], [736, 10], [841, 5], [946, 0], [1051, 6]];
const E_X0 = 372;
const E_STEP = 108;
const boxCx = (i: number) => E_X0 + i * E_STEP + 48;

const Marker: React.FC<{ y: number; times: number[]; out: number }> = ({ y, times, out }) => {
  const f = useCurrentFrame();
  let k = -1;
  for (let i = 0; i < times.length; i++) if (f >= times[i]) k = i;
  if (k < 0) return null;
  const prev = k > 0 ? boxCx(VISIT[k - 1][1]) : boxCx(VISIT[0][1]);
  const cx = prev + (boxCx(VISIT[k][1]) - prev) * ease(f, times[k], 8);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: fadeTo(f, out, 0, 10) }}>
      <div style={{ position: 'absolute', left: cx - 85, top: y, width: 170, height: 76, borderRadius: 22, background: '#fff', border: `5px solid ${P11}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: P11 }}>{VISIT[k][0]}</div>
      <Svg><path d={`M${cx - 18} ${y + 80} L${cx} ${y + 100} L${cx + 18} ${y + 80} Z`} fill={P11} /></Svg>
    </div>
  );
};

const Eleven: SceneComponent = ({ scene: s }) => {
  const l1 = L(s, 1);
  const l2 = L(s, 2);
  const l3 = L(s, 3);
  const row = wf(s, 1, 'follow');
  const first = sq(s, 2, 'one seven two eight', 'ten');
  const eight = first[3];
  const times = [...first, ...range(7).map((i) => eight + 8 + i * 7)];
  const tint: [number, number][] = VISIT.map(([, idx], i) => [idx, times[i]]);
  const end4 = lineEnd(s, 4);
  const SY = 600;
  return (
    <>
      <Counter vals={[['165', -100, P7], ['135', wf(s, 4, 'thirty five'), P11]]} />
      <Funnels start={-100} active={3} actAt={wf(s, 0, 'eleven')} />
      <Strip labels={range(11).map(String)} x0={E_X0} y={SY} bw={96} gap={12} fs={56} start={wf(s, 0, 'eleven')} crosses={[[0, wf(s, 0, 'zero')], [10, wf(s, 0, 'ten')]]} okAt={wf(s, 0, 'stay')} tint={tint} tags={[wf(s, 0, 'zero', 0, 12), wf(s, 0, 'ten', 0, 12)]} tagsOut={l1} out={l3} />
      <Out at={l2}>
        <EqSplit cx={1000} y={330} size={64} parts={[[T`3\times5\times7`, wf(s, 1, 'repeat')], [T`=105`, wf(s, 1, 'hundred five', 1)]]} />
        {[1, 106, 211, 316, 0].map((v, i) => (
          <Chip key={i} cx={360 + i * 300} cy={485} text={v === 0 ? '…' : String(v)} start={row + i * 8} w={170} h={90} color={v === 0 ? C.muted : P11} bg={v === 0 ? C.card : PSOFT[11]} />
        ))}
        {range(4).map((i) => (
          <div key={i}>
            <Svg>
              <g opacity={ease(useCurrentFrame(), row + (i + 1) * 8, 10)}>
                <line x1={360 + i * 300 + 100} y1={485} x2={360 + i * 300 + 195} y2={485} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
                <path d={`M${360 + i * 300 + 175} 465 L${360 + i * 300 + 197} 485 L${360 + i * 300 + 175} 505`} stroke={C.muted} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </Svg>
            <Tag x={360 + i * 300 + 148} y={525} start={row + (i + 1) * 8} center w={180} size={48} color={C.muted}>+105</Tag>
          </div>
        ))}
      </Out>
      <Out at={l3}>
        <Eq cx={960} y={330} start={wf(s, 2, 'six')} size={64} tex={T`105=9\times11+6`} out={l3} />
        <Marker y={470} times={times} out={l3} />
        <Eq cx={960} y={740} start={wf(s, 2, 'wrapping')} size={60} tex={T`7+6=13\ \to\ 13-11=2`} />
      </Out>
      <EqSplit cx={900} y={380} size={72} parts={[[T`165\times\dfrac1{11}`, wf(s, 3, 'one eleventh')], [T`=15`, wf(s, 3, 'fifteen')]]} />
      <EqSplit cx={900} y={580} size={72} parts={[[T`9\times15`, wf(s, 3, 'nine fifteens')], [T`=135`, wf(s, 4, 'thirty five')]]} lastColor={DK} />
      <Answer x={1690} y={510} value="135" start={end4} chime={CHIME} />
      <Tag x={1690} y={655} start={end4} center w={300} size={54} color={DK}>choice B</Tag>
    </>
  );
};

// ---------- Scene: sol2 ----------
const COLS = [340, 740, 1140, 1540];
const SETS = [T`\{1\}`, T`\{1,2,3\}`, T`\{1,\dots,5\}`, T`\{1,\dots,9\}`];
const CNT = ['1 choice', '3 choices', '5 choices', '9 choices'];

const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const l3 = L(s, 3);
  const l4 = L(s, 4);
  const hd = sq(s, 0, 'three five seven eleven', 'remainders');
  const rowv = [1, 1, 2, 5];
  const e1 = sq(s, 1, 'three five seven eleven');
  const s4 = [wf(s, 4, 'three'), wf(s, 4, 'five')];
  const s5 = [wf(s, 5, 'seven'), wf(s, 5, 'eleven')];
  const cnt = [wf(s, 4, 'choice'), wf(s, 4, 'choices'), wf(s, 5, 'choices'), wf(s, 5, 'choices', 0, 0, 1)];
  const prod = sq(s, 6, 'one three five nine');
  const arrows = range(6);
  return (
    <>
      {PR.map((p, i) => <Tag key={p} x={COLS[i]} y={180} start={hd[i]} center w={300} size={60} color={PCOL[p]}>÷{p}</Tag>)}
      <Out at={l4}>
        <Out at={l3}>
          <Tag x={60} y={300} start={wf(s, 0, 'number')} size={54}>k = 16</Tag>
          {rowv.map((v, i) => (
            <Box key={i} x={COLS[i] - 50} y={290} w={100} h={90} start={hd[i] + 24} border={PCOL[PR[i]]} bg={PSOFT[PR[i]]} radius={20}>
              <span style={{ fontSize: 60, fontWeight: 900, color: PCOL[PR[i]] }}>{v}</span>
            </Box>
          ))}
          <Out at={L(s, 2)}>
            <EqSplit cx={960} y={450} size={64} parts={[
              [tc(P3, '3'), e1[0]], [T`\times${tc(P5, '5')}`, e1[1]], [T`\times${tc(P7, '7')}`, e1[2]], [T`\times${tc(P11, '11')}`, e1[3]],
              [T`=1155\ \text{codes}`, sq(s, 1, 'one', 'makes')[0]],
            ]} />
          </Out>
          <Eq cx={960} y={450} start={wf(s, 2, 'gap')} size={58} tex={T`\text{same code}\Rightarrow\text{gap is a multiple of }1155`} />
          <Eq cx={960} y={570} start={wf(s, 2, 'and')} size={64} tex={T`\text{biggest gap: }1155-1=1154`} />
          <Tag x={960} y={690} start={wf(s, 2, 'too')} center w={1200} size={56} color={DK}>so no two numbers share a code</Tag>
        </Out>
        <Tag x={380} y={400} start={wf(s, 3, 'numbers')} center w={500} size={52} color={P5}>1155 numbers</Tag>
        <Tag x={1540} y={400} start={wf(s, 3, 'codes')} center w={500} size={52} color={P3}>1155 codes</Tag>
        <Svg>
          {arrows.map((i) => {
            const t = ease(f, wf(s, 3, 'codes') + 8 + i * 6, 12);
            const yy = 500 + i * 42;
            return (
              <g key={i} opacity={t}>
                <circle cx={380} cy={yy} r={13} fill={P5} />
                <circle cx={1540} cy={yy} r={13} fill={P3} />
                <line x1={410} y1={yy} x2={1510} y2={yy} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
              </g>
            );
          })}
        </Svg>
        <Tag x={960} y={770} start={wf(s, 3, 'once')} center w={1100} size={52} color={DK}>each code exactly once</Tag>
      </Out>
      {SETS.map((st, i) => <Eq key={i} cx={COLS[i]} y={300} start={i < 2 ? s4[i] : s5[i - 2]} size={56} color={PCOL[PR[i]]} tex={st} />)}
      {CNT.map((t, i) => <Tag key={t} x={COLS[i]} y={390} start={cnt[i]} center w={380} size={52} color={PCOL[PR[i]]}>{t}</Tag>)}
      <EqSplit cx={960} y={520} size={76} parts={[
        [tc(P3, '1'), prod[0]], [T`\times${tc(P5, '3')}`, prod[1]], [T`\times${tc(P7, '5')}`, prod[2]], [T`\times${tc(P11, '9')}`, prod[3]],
        [T`=135`, wf(s, 6, 'thirty five')],
      ]} lastColor={DK} />
      <Box x={210} y={630} w={1500} h={180} start={wf(s, 7, 'pick')} border={P5} bg={C.card} radius={32}>
        <div style={{ textAlign: 'center', whiteSpace: 'normal', fontSize: 52, lineHeight: 1.35, padding: '0 40px' }}>
          One full block: <span style={{ color: DK }}>count what is allowed for each prime, then multiply.</span>
        </div>
      </Box>
    </>
  );
};

// ---------- Scene: traps ----------
const Traps: SceneComponent = ({ scene: s }) => {
  const l1 = L(s, 1);
  const l2 = L(s, 2);
  const l3 = L(s, 3);
  const l4 = L(s, 4);
  const l5 = L(s, 5);
  const l6 = L(s, 6);
  const t1 = sq(s, 1, 'four five factor');
  const t6 = sq(s, 6, 'two sneak three factor');
  const pr = sq(s, 4, 'seven eleven nine');
  const col = (i: number) => 560 + i * 300;
  return (
    <>
      <ChoiceRow x={110} y={140} size={48} gap={26} start={() => -100} red={[[3, 0, l2], [2, l2, l3], [0, l3, l5], [4, l5, INF]]} />
      <Box x={110} y={300} w={1700} h={110} start={wf(s, 0, 'checking')} border={BAD} bg="#fdecec" radius={22} out={l1}>
        <Tex tex={T`2\times4\times6\times10=480`} size={60} />
        <span style={{ fontSize: 50, color: BAD, marginLeft: 40 }}>k only</span>
      </Box>
      <Pair la="4" lb="5" top={290} t0={t1[0]} t1={t1[1]} tArrow={t1[1]} va={{ k: 'ok', at: t1[0] + 8 }} vb={{ k: 'no', at: t1[2] }} out={l2} />
      <Tag x={960} y={650} start={t1[2]} center w={900} size={56} color={BAD} out={l2}>5 divides 1155</Tag>
      <Box x={110} y={300} w={1700} h={110} start={wf(s, 2, 'checking')} border={BAD} bg="#fdecec" radius={22} out={l3}>
        <Tex tex={T`1\times4\times6\times10=240`} size={60} />
        <span style={{ fontSize: 50, color: BAD, marginLeft: 40 }}>k + 1 checked only for 3</span>
      </Box>
      <Box x={110} y={300} w={1700} h={110} start={wf(s, 3, 'stretching')} border={BAD} bg="#fdecec" radius={22} out={l4}>
        <Tex tex={T`1\times3\times5\times7=105`} size={60} />
        <span style={{ fontSize: 50, color: BAD, marginLeft: 40 }}>pattern stretched</span>
      </Box>
      <Out at={l5}>
        <Tag x={90} y={345} start={pr[0]} size={48} color={C.muted}>prime p</Tag>
        <Tag x={90} y={465} start={pr[0]} size={48} color={C.muted}>p − 2</Tag>
        {PR.map((p, i) => (
          <div key={p}>
            <Tag x={col(i)} y={330} start={i < 3 ? pr[0] : pr[1]} center w={200} size={72} color={PCOL[p]}>{p}</Tag>
            <Tag x={col(i)} y={450} start={i < 3 ? pr[0] : wf(s, 4, 'nine', 0, 0, 1)} center w={200} size={72} color={i === 3 ? DK : INK}>{p === 11 ? 9 : p - 2}</Tag>
          </div>
        ))}
        <Tag x={col(3) + 200} y={450} start={wf(s, 4, 'seven', 0, 0, 1)} center w={200} size={72} color={BAD} strike>7</Tag>
      </Out>
      <Box x={110} y={290} w={1700} h={190} start={wf(s, 5, 'get')} border={BAD} bg="#fdecec" radius={22} out={l6}>
        <Tex tex={T`1155\times\dfrac9{11}=945`} size={64} />
        <span style={{ fontSize: 50, color: BAD, marginLeft: 40 }}>only 11 checked</span>
      </Box>
      <Pair la="2" lb="3" top={290} t0={t6[0]} t1={t6[2]} tArrow={t6[2]} va={{ k: 'ok', at: t6[1] }} vb={{ k: 'no', at: t6[3] }} />
      <Tag x={960} y={650} start={t6[3]} center w={900} size={56} color={BAD}>3 divides 1155</Tag>
    </>
  );
};

// ---------- Scene: variant ----------
const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <QuestionCard x={100} y={170} w={1700} size={58} start={wf(s, 0, 'your', 0, 0)} M={273} mark={{ many: wf(s, 0, 'how many integers'), common: wf(s, 1, 'no common factor') }} />
    <Tag x={100} y={560} start={wf(s, 1, 'greater')} size={52} color={C.muted}>same method, new numbers</Tag>
  </>
);

// ---------- Scene: variant-answer ----------
const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const ps = [3, 7, 13];
  const keep = ['1', '5', '11'];
  const ry = [260, 380, 500];
  const e = sq(s, 0, 'three seven thirteen', 'is');
  const rs = sq(s, 1, 'three seven thirteen', 'take');
  const kt = [wf(s, 1, 'one'), wf(s, 1, 'five'), wf(s, 1, 'eleven')];
  const pr = sq(s, 2, 'one five eleven');
  const x0 = 235;
  const end2 = lineEnd(s, 2);
  return (
    <>
      <EqSplit cx={960} y={120} size={76} parts={[
        [T`273=`, L(s, 0)], [tc(P3, '3'), e[0]], [T`\times${tc(P7, '7')}`, e[1]], [T`\times${tc(P13, '13')}`, e[2]],
      ]} />
      {ps.map((p, i) => {
        const total = p * 96 + (p - 1) * 12;
        return (
          <div key={p}>
            <Tag x={90} y={ry[i] + 18} start={rs[i]} size={56} color={PCOL[p]}>÷{p}</Tag>
            <Strip labels={range(p).map(String)} x0={x0} y={ry[i]} bw={96} gap={12} fs={52} start={rs[i] - 14} crosses={[[0, rs[i] + 10], [p - 1, rs[i] + 20]]} okAt={rs[i] + 30} />
            <Tag x={x0 + total + 24} y={ry[i] + 18} start={kt[i]} size={52} color={PCOL[p]}>keep {keep[i]}</Tag>
          </div>
        );
      })}
      <EqSplit cx={800} y={650} size={76} parts={[
        [T`1`, pr[0]], [T`\times5`, pr[1]], [T`\times11`, pr[2]], [T`=55`, wf(s, 2, 'fifty')],
      ]} lastColor={DK} />
      <Answer x={1620} y={330} value="55" start={end2} chime={CHIME} />
    </>
  );
};

// ---------- Scene: recap ----------
const Recap: SceneComponent = ({ scene: s }) => {
  const l1 = L(s, 1);
  return (
    <>
      <Out at={l1}>
        <Strip labels={['0', '1', '2', '…', 'p−1']} cx={960} y={330} bw={130} gap={14} fs={56} start={L(s, 0)} crosses={[[0, wf(s, 0, 'two')], [4, wf(s, 0, 'two', 0, 10)]]} okAt={wf(s, 0, 'remainders')} />
        <Tag x={960} y={520} start={wf(s, 0, 'exactly')} center w={1100} size={60} color={BAD}>exactly two out</Tag>
      </Out>
      <Box x={260} y={230} w={1400} h={470} start={l1 + 6} border={P5} bg={C.card} radius={36} />
      <EqSplit cx={960} y={330} size={64} parts={[
        [T`(${tc(P3, '3')}-2)`, wf(s, 1, 'full')], [T`(${tc(P5, '5')}-2)`, wf(s, 1, 'full', 0, 8)], [T`(${tc(P7, '7')}-2)`, wf(s, 1, 'full', 0, 16)], [T`(${tc(P11, '11')}-2)`, wf(s, 1, 'full', 0, 24)], [T`=135`, wf(s, 1, 'multiply')],
      ]} lastColor={DK} />
      <Tag x={960} y={520} start={wf(s, 1, 'count')} center w={1200} size={52} color={C.muted}>one full block: count what is left, then multiply</Tag>
      <SignOff start={at(s, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseScene(5, 1155, true),
  key: Key,
  'sol1-three': Three,
  'sol1-five': Five,
  'sol1-seven': Seven,
  'sol1-eleven': Eleven,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: PauseScene(5, 273, false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-28-k-and-next-clear-1155-thumb`): the pair k and k + 1 facing a big gate marked 1155. No factorisation, no remainders, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Do Both', <span key="b" style={{ color: BAD }}>Pass?</span>]}>
    <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
        <div style={{ width: 190, height: 190, borderRadius: 40, border: '8px solid #9fb0d3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, background: C.card }}>k</div>
        <span style={{ fontSize: 80, fontWeight: 900, color: C.muted }}>+1→</span>
        <div style={{ width: 190, height: 190, borderRadius: 40, border: '8px solid #9fb0d3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap', background: C.card }}>k + 1</div>
      </div>
      <div style={{ width: 520, height: 230, boxSizing: 'border-box', border: `14px solid ${P5}`, borderBottom: 'none', borderRadius: '260px 260px 0 0', background: C.violetSoft, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 24, fontSize: 130, fontWeight: 900, color: P5 }}>1155</div>
    </div>
  </ThumbFrame>
);

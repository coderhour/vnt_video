import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-lcm-1000-2000-2000-triples';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const P2 = '#0cc281';
const P5 = '#7b61ff';
const GOLD = '#f59e0b';
const GOLD_SOFT = 'rgba(245, 158, 11, 0.28)';
const OFF = '#cfd4e0';
const CHOICES = ['49', '63', '70', '77', '100'];
const SERIF = 'Georgia, "Times New Roman", serif';
const INF = 1e9;

// ---------- spoken-word timing (words.json) ----------

const RAW: Record<string, unknown> = WORDS;
const WS = (s: Scene, i: number): [string, number][] => {
  const r = RAW[`${s.id}:${i}`];
  if (!Array.isArray(r)) throw new Error(`no words for ${s.id}:${i}`);
  return r.flatMap(([w, f]: [string, number]) => w.split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i. skip = word of the phrase to land on, nth = which occurrence. Throws when absent. */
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
/** Frame just after the last spoken word of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small helpers ----------

const Rel: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; style?: React.CSSProperties; end?: number }> = ({ x, y, start, children, style, end }) => {
  const f = useCurrentFrame();
  const out = end === undefined ? 1 : 1 - ease(f, end, 8);
  const fu = fadeUp(f, start);
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fu, ...style, opacity: (fu.opacity as number) * out }}>{children}</div>;
};

const Ex: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; end?: number }> = ({ x, y, tex, size = 56, color = C.ink, start, end }) => (
  <Rel x={x} y={y} start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </Rel>
);

const Note: React.FC<{ x?: number; y: number; start: number; color?: string; size?: number; end?: number; children: React.ReactNode }> = ({ x = 990, y, start, color = C.ink, size = 52, end, children }) => (
  <Rel x={x} y={y} start={start} end={end} style={{ fontSize: size, fontWeight: 800, color }}>
    {children}
  </Rel>
);

const Badge: React.FC<{ x: number; y: number; start: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 56, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 50%', background: color, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

const Lock: React.FC<{ x: number; y: number; s: number; size?: number }> = ({ x, y, s, size = 56 }) => {
  const f = useCurrentFrame();
  const p = pop(f, s, 30);
  if (p <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${p})` }}>
      <path d="M16 26 V18 a12 12 0 0 1 24 0 V26" stroke="#333" strokeWidth={6} fill="none" />
      <rect x={8} y={26} width={40} height={26} rx={6} fill="#f59e0b" stroke="#333" strokeWidth={4} />
      <circle cx={28} cy={39} r={4} fill="#333" />
    </svg>
  );
};

const Dot: React.FC<{ x: number; y: number; r?: number; color: string; label: string; bad?: boolean; p?: number }> = ({ x, y, r = 28, color, label, bad, p = 1 }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: bad ? C.red : color, color: '#fff', fontSize: r * 1.15, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, boxShadow: '0 3px 8px rgba(30,40,80,0.2)' }}>
    {label}
  </div>
);

// ---------- the question card ----------

const EQ = (x: string, y: string, z: string): [string, string, string] => [
  `\\operatorname{lcm}(a, b) = ${x}`,
  `\\operatorname{lcm}(b, c) = ${y}`,
  `\\operatorname{lcm}(c, a) = ${z}`,
];
const Q1 = EQ('1000', '2000', '2000');
const Q2 = EQ('500', '100', '500');

const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; texSize: number; m?: number[]; start: number; eqs?: [string, string, string] }> = ({ x, y, w, size, texSize, m = [], start, eqs = Q1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div>
        How many <Mark on={m[0] ?? INF}>ordered triples (a, b, c)</Mark> of <Mark on={m[1] ?? INF}>positive integers</Mark> satisfy
      </div>
      <div style={{ marginTop: 6, whiteSpace: 'nowrap' }}>
        {eqs.map((e, i) => (
          <div key={i} style={{ textAlign: 'center' }}>
            <Mark on={m[2 + i] ?? INF}>
              <Tex tex={e} size={texSize} />
            </Mark>
            {i === 2 ? ' ?' : ''}
          </div>
        ))}
      </div>
    </div>
  );
};

type CS = 'plain' | 'green' | 'red' | 'lit';
const ChoiceRow: React.FC<{ cx: number; y: number; start: (i: number) => number; state?: (i: number) => CS; scale?: number }> = ({ cx, y, start, state = () => 'plain', scale = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center', gap: 22, transform: `scale(${scale})`, transformOrigin: '50% 0' }}>
      {CHOICES.map((c, i) => {
        const s = state(i);
        const bd = s === 'green' ? C.green : s === 'red' ? C.red : s === 'lit' ? C.violet : 'transparent';
        const bg = s === 'green' ? 'rgba(33,196,93,0.18)' : s === 'red' ? 'rgba(239,67,67,0.12)' : s === 'lit' ? C.violetSoft : C.card;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: bg, border: `5px solid ${bd}`, borderRadius: 18, padding: '8px 26px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 38, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the clue triangle ----------

const POS = { a: [480, 230], b: [220, 690], c: [740, 690] } as const;
const KEYS = ['a', 'b', 'c'] as const;
type K = (typeof KEYS)[number];
const SLOTS: Record<K, [number, number][]> = {
  a: [[590, 190], [660, 190], [730, 190]],
  b: [[150, 800], [220, 800], [290, 800], [360, 800]],
  c: [[635, 800], [705, 800], [775, 800], [845, 800]],
};
const PILL_AT: [number, number][] = [[350, 460], [480, 690], [610, 460]];
const SMALL_AT: [number, number][] = [[180, 460], [480, 765], [785, 460]];
const TAG_AT: [number, number][] = [[-120, -96], [0, -112], [120, -96]];
const LOCK_AT: Record<K, [number, number]> = { a: [-72, -64], b: [-72, -64], c: [100, 8] };
const RAD = 75;
type ES = 'off' | 'green' | 'red';
const ECOL: Record<ES, string> = { off: OFF, green: C.green, red: C.red };
const EDGES: [K, K][] = [['a', 'b'], ['b', 'c'], ['a', 'c']];

type ChipS = { slot: number; s: number; e?: number; bad?: boolean };
type TagS = { t: string; s: number; color?: string };
type NodeS = { text?: string; chips?: ChipS[]; dashed?: { slot: number; s: number; e?: number }[]; lock?: number; tag?: TagS; cross?: number; pulse?: number; dim?: boolean };
type PillS = { text?: React.ReactNode; chips?: number; st?: ES; glow?: number; tag?: TagS; small?: string; show?: number; pulse?: number; size?: number } | null;

const pulseOf = (f: number, p?: number) => (p === undefined ? 1 : 1 + 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 24))));

const Tri: React.FC<{ ox?: number; oy?: number; s?: number; op?: number; nodes?: Partial<Record<K, NodeS>>; pills: PillS[]; color?: string; label?: string; lcmTag?: boolean }> = ({ ox = 0, oy = 0, s = 1, op = 1, nodes = {}, pills, color = C.violet, label = '', lcmTag }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${ox}px, ${oy}px) scale(${s})`, transformOrigin: '0 0', opacity: op }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {EDGES.map(([p, q], i) => {
          const st = pills[i]?.st ?? 'off';
          return <line key={i} x1={POS[p][0]} y1={POS[p][1]} x2={POS[q][0]} y2={POS[q][1]} stroke={ECOL[st]} strokeWidth={st === 'off' ? 6 : 10} strokeLinecap="round" />;
        })}
      </svg>
      {lcmTag && <div style={{ position: 'absolute', left: 380, top: 535, width: 200, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted }}>LCM</div>}
      {KEYS.map((k) => {
        const nd = nodes[k] ?? {};
        const text = nd.text ?? '?';
        const [x, y] = POS[k];
        const small = text !== k;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x - RAD, top: y - RAD, width: 2 * RAD, height: 2 * RAD, borderRadius: '50%', background: C.card, border: `5px solid ${nd.dim ? OFF : C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: text.length > 3 ? 48 : text.length > 1 ? 56 : 76, fontWeight: 900, fontStyle: small || text.length > 1 ? 'normal' : 'italic', fontFamily: text.length === 1 && !small ? SERIF : undefined, color: nd.dim ? OFF : undefined, transform: `scale(${pulseOf(f, nd.pulse)})`, boxSizing: 'border-box' }}>
              {text}
            </div>
            {small && (
              <div style={{ position: 'absolute', left: x - RAD - 14, top: y - RAD - 14, width: 52, height: 52, borderRadius: '50%', background: C.ink, color: '#fff', fontSize: 40, fontStyle: 'italic', fontFamily: SERIF, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k}</div>
            )}
            {nd.cross !== undefined && f >= nd.cross && (
              <svg width={2 * RAD} height={2 * RAD} style={{ position: 'absolute', left: x - RAD, top: y - RAD, opacity: ease(f, nd.cross, 8) }}>
                <line x1={26} y1={26} x2={2 * RAD - 26} y2={2 * RAD - 26} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
                <line x1={2 * RAD - 26} y1={26} x2={26} y2={2 * RAD - 26} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
              </svg>
            )}
            {(nd.dashed ?? []).map((d, i) =>
              f >= d.s && (d.e === undefined || f < d.e) ? (
                <div key={i} style={{ position: 'absolute', left: SLOTS[k][d.slot][0] - 28, top: SLOTS[k][d.slot][1] - 28, width: 56, height: 56, borderRadius: '50%', border: `5px dashed ${color}`, boxSizing: 'border-box', opacity: ease(f, d.s, 8) }} />
              ) : null,
            )}
            {(nd.chips ?? []).map((c, i) =>
              f >= c.s && (c.e === undefined || f < c.e) ? (
                <div key={i} style={{ transform: c.bad ? `translateX(${Math.sin((f - c.s) * 1.4) * 10 * (1 - ease(f, c.s, 24))}px)` : undefined }}>
                  <Dot x={SLOTS[k][c.slot][0]} y={SLOTS[k][c.slot][1]} color={color} label={c.bad ? '✗' : label} bad={c.bad} p={pop(f, c.s, 30)} />
                </div>
              ) : null,
            )}
            {nd.lock !== undefined && <Lock x={x + LOCK_AT[k][0]} y={y + LOCK_AT[k][1]} s={nd.lock} />}
            {nd.tag && f >= nd.tag.s && (
              <div style={{ position: 'absolute', left: k === 'a' ? x + 92 : x - 200, width: 400, top: k === 'a' ? y + 5 : y - 160, textAlign: k === 'a' ? 'left' : 'center', opacity: ease(f, nd.tag.s, 10) }}>
                <span style={{ display: 'inline-block', background: nd.tag.color ?? C.violet, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{nd.tag.t}</span>
              </div>
            )}
          </div>
        );
      })}
      {pills.map((p, i) => {
        if (!p || (p.show !== undefined && f < p.show)) return null;
        const [px, py] = PILL_AT[i];
        const st = p.st ?? 'off';
        const col = st === 'off' ? OFF : ECOL[st];
        const glow = p.glow !== undefined && f >= p.glow;
        const cnt = p.chips ?? 0;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: px, top: py, minWidth: cnt > 0 ? 200 : 130, height: 70, transform: `translate(-50%, -50%) scale(${pulseOf(f, p.pulse)})`, whiteSpace: 'nowrap', background: C.card, border: `6px solid ${glow && st === 'off' ? color : col}`, boxShadow: glow ? `0 0 0 10px ${color}44` : undefined, color: st === 'red' ? C.red : st === 'green' ? '#12994f' : C.ink, borderRadius: 999, padding: cnt > 0 ? '0 10px' : '0 18px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: p.size ?? 46, fontWeight: 900, opacity: p.show === undefined ? 1 : ease(f, p.show, 8), boxSizing: 'border-box' }}>
              {cnt > 0 ? range(cnt).map((j) => <div key={j} style={{ width: 52, height: 52, borderRadius: '50%', background: color, color: '#fff', fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{label}</div>) : p.text}
              {st === 'green' && <span style={{ fontSize: cnt > 0 ? 32 : 40 }}>✓</span>}
              {st === 'red' && <span style={{ fontSize: 40 }}>✗</span>}
            </div>
            {p.small && <div style={{ position: 'absolute', left: SMALL_AT[i][0] - 80, width: 160, textAlign: 'center', top: SMALL_AT[i][1] - 30, fontSize: 48, fontWeight: 900, color: C.muted }}>{p.small}</div>}
            {p.tag && f >= p.tag.s && (
              <div style={{ position: 'absolute', left: px + TAG_AT[i][0] - 200, width: 400, textAlign: 'center', top: py + TAG_AT[i][1] - 26, opacity: ease(f, p.tag.s, 10) }}>
                <span style={{ display: 'inline-block', background: p.tag.color ?? color, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{p.tag.t}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** Small clue triangle whose labels stay 48 px (asked and pause cards). */
const MINI: Record<K, [number, number]> = { a: [215, 45], b: [65, 215], c: [365, 215] };
const MiniTri: React.FC<{ x: number; y: number; vals: [string, string, string] }> = ({ x, y, vals }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 430, height: 260 }}>
    <svg width={430} height={260} style={{ position: 'absolute', left: 0, top: 0 }}>
      {EDGES.map(([p, q]) => <line key={p + q} x1={MINI[p][0]} y1={MINI[p][1]} x2={MINI[q][0]} y2={MINI[q][1]} stroke={OFF} strokeWidth={6} />)}
    </svg>
    {KEYS.map((k) => (
      <div key={k} style={{ position: 'absolute', left: MINI[k][0] - 40, top: MINI[k][1] - 40, width: 80, height: 80, borderRadius: '50%', background: C.card, border: `5px solid ${C.ink}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, lineHeight: 1, fontWeight: 700, fontStyle: 'italic', fontFamily: SERIF }}>{k}</div>
    ))}
    {vals.map((v, i) => (
      <div key={i} style={{ position: 'absolute', left: [0, 145, 304][i], top: [90, 185, 90][i], width: [126, 140, 126][i], height: 60, display: 'flex', alignItems: 'center', justifyContent: ['flex-end', 'center', 'flex-start'][i], fontSize: 48, fontWeight: 900, background: i === 1 ? C.bg : undefined }}>{v}</div>
    ))}
  </div>
);

/** A pill flag turns green at frame t */
const es = (f: number, t: number): ES => (f >= t ? 'green' : 'off');

/** Table of "ways" (counts for the chosen columns), rows revealed one by one. */
const Ways: React.FC<{ x: number; y: number; color: string; rows: number[][]; starts: number[]; hs: number; end?: number; cols?: number[]; step?: number }> = ({ x, y, color, rows, starts, hs, end, cols = [0, 1, 2], step = 86 }) => {
  const f = useCurrentFrame();
  const out = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <div style={{ opacity: out }}>
      {cols.map((k, j) => (
        <Rel key={k} x={x + j * 130} y={y} start={hs} style={{ width: 110, textAlign: 'center', fontSize: 60, fontWeight: 700, fontStyle: 'italic', fontFamily: SERIF }}>
          {KEYS[k]}
        </Rel>
      ))}
      {rows.map((r, i) =>
        cols.map((k, j) => (
          <Rel key={`${i}-${j}`} x={x + j * 130} y={y + 80 + i * step} start={starts[i]} style={{ width: 110, height: 70, borderRadius: 16, background: `${color}22`, border: `4px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>
            {r[k]}
          </Rel>
        )),
      )}
    </div>
  );
};

/** Chip windows for a list of ways: ways[w][k] chips on node k (slots filled in order) from times[w] until the next way. */
const wayChips = (ways: number[][], times: number[], k: number, last?: number): ChipS[] => {
  const out: ChipS[] = [];
  ways.forEach((w, i) => {
    for (let j = 0; j < w[k]; j++) out.push({ slot: j, s: times[i], e: i < ways.length - 1 ? times[i + 1] : last });
  });
  return out;
};

const Chip3: React.FC<{ start: number; color: string; children: React.ReactNode }> = ({ start, color, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return <div style={{ transform: `scale(${s})`, background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>;
};

// ---------- scenes ----------

const mkW = (scene: Scene) => (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);

/** base^exp with a real superscript */
const Pw: React.FC<{ b: string; e: number }> = ({ b, e }) => (
  <span>
    {b}
    <sup style={{ fontSize: '0.62em', lineHeight: 0, verticalAlign: 'super' }}>{e}</sup>
  </span>
);

/** Three cells (powers in a, b, c). Top-power cells gold, the lower one tinted `low`. */
const Strip: React.FC<{ x: number; y: number; vals: number[]; top: number; low: string; start?: number; cross?: boolean; cell?: [number, number] }> = ({ x, y, vals, top, low, start = 0, cross, cell = [84, 70] }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  const w = 3 * cell[0] + 12;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: cell[1], display: 'flex', gap: 6, opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
      {vals.map((v, i) => {
        const isTop = v === top;
        return (
          <div key={i} style={{ width: cell[0], height: cell[1], borderRadius: 12, background: isTop ? GOLD_SOFT : `${low}33`, border: `3px solid ${isTop ? GOLD : low}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxSizing: 'border-box' }}>
            {v}
          </div>
        );
      })}
      {cross && (
        <svg width={w} height={cell[1]} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={0} y1={cell[1] - 4} x2={w} y2={4} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};
const lowStrip = (top: number, pos: number, s: number) => range(3).map((i) => (i === pos ? s : top));

/** three columns "x short" of strips: column k, row s starts at start(k, s) */
const Cols: React.FC<{ tops: number; low: string; rows: number; y0: number; headStart: number; start: (k: number, s: number) => number; xs?: number[] }> = ({ tops, low, rows, y0, headStart, start, xs = [960, 1250, 1540] }) => (
  <>
    {KEYS.map((k, i) => (
      <Rel key={k} x={xs[i]} y={y0 - 80} start={headStart + i * 10} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>
        <span style={{ fontStyle: 'italic', fontFamily: SERIF, color: C.ink }}>{k}</span> short
      </Rel>
    ))}
    {KEYS.map((_, k) => range(rows).map((s) => <Strip key={`${k}-${s}`} x={xs[k]} y={y0 + s * 90} vals={lowStrip(tops, k, s)} top={tops} low={low} start={start(k, s)} />))}
  </>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = wf(scene, 1, 'multiple of sixteen', 0, 0);
  const tq = 226; // the card and choices must be readable by frame 240
  return (
    <>
      <div style={{ opacity: 1 - ease(f, tq - 6, 6) }}>
      <Tri ox={400} lcmTag nodes={{ a: { pulse: p }, b: { pulse: p + 26 }, c: { pulse: p + 52 } }} pills={['1000', '2000', '2000'].map((text) => ({ text, size: 52 }))} />
      <div style={{ position: 'absolute', left: 1260, top: 380, ...fadeUp(f, p) }}>
        <span style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>multiple of 16 = ?</span>
      </div>
      </div>
      <div style={{ opacity: ease(f, tq, 8) }}>
        <PromptCard x={60} y={130} w={1200} size={52} texSize={60} start={-60} />
        <Tri s={0.8} ox={1195} oy={8} pills={['1000', '2000', '2000'].map((text) => ({ text, size: 56 }))} />
        <ChoiceRow cx={960} y={650} start={() => -60} scale={1.2} />
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CT = ['choice a', 'choice b', 'choice c', 'choice d', 'choice e'].map((p) => wf(scene, 3, p));
  const lit = (i: number): CS => (f >= CT[i] && f < (CT[i + 1] ?? CT[i] + 70) ? 'lit' : 'plain');
  const tAb = wf(scene, 1, 'of a and b');
  const tBc = wf(scene, 2, 'of b and c');
  const tCa = wf(scene, 2, 'of c and a');
  return (
    <>
      <PromptCard x={60} y={130} w={1200} size={52} texSize={60} start={-60} m={[wf(scene, 0, 'ordered triples'), wf(scene, 0, 'positive integers'), tAb, tBc, tCa]} />
      <Tri s={0.8} ox={1195} oy={8} pills={[{ text: '1000', size: 56, st: f >= tAb ? 'green' : 'off' }, { text: '2000', size: 56, st: f >= tBc ? 'green' : 'off' }, { text: '2000', size: 56, st: f >= tCa ? 'green' : 'off' }]} />
      <ChoiceRow cx={960} y={650} start={() => -60} scale={1.2} state={lit} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ticks = [0, 1, 2].map((i) => f >= at(scene, 1, 0.1 + i * 0.12));
  return (
    <>
      <Ex x={90} y={150} tex={'\\operatorname{lcm}(4, 6) = 12'} size={80} start={wf(scene, 0, 'least common multiple')} />
      <Ex x={90} y={300} tex={'\\text{multiples of } 4:\\ 4,\\ 8,\\ \\textcolor{#7b61ff}{12}'} size={52} start={wf(scene, 0, 'the smallest number')} />
      <Ex x={90} y={400} tex={'\\text{multiples of } 6:\\ 6,\\ \\textcolor{#7b61ff}{12}'} size={52} start={wf(scene, 0, 'that both numbers', 0, 6)} />
      {Q1.map((q, i) => (
        <Rel key={i} x={800} y={190 + i * 120} start={0} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ width: 68, height: 68, borderRadius: 14, border: `6px solid ${ticks[i] ? C.green : C.muted}`, background: ticks[i] ? 'rgba(33,196,93,0.15)' : C.card, color: C.green, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>{ticks[i] ? '✓' : ''}</div>
          <Tex tex={q} size={56} />
        </Rel>
      ))}
      <Badge x={800} y={540} start={0} color={C.violet} size={54}>How many (a, b, c)?</Badge>
      <MiniTri x={1435} y={200} vals={['1000', '2000', '2000']} />
      <ChoiceRow cx={960} y={700} start={() => 0} />
    </>
  );
};

const makePause = (seconds: number, variant: boolean): SceneComponent => ({ scene }) => (
  <>
    {!variant ? (
      <>
        <PromptCard x={60} y={130} w={1040} size={48} texSize={52} start={4} />
        <ChoiceRow cx={590} y={640} start={() => 6} scale={0.9} />
      </>
    ) : (
      <PromptCard x={60} y={130} w={1040} size={48} texSize={56} start={4} eqs={Q2} />
    )}
    <MiniTri x={1115} y={92} vals={variant ? ['500', '100', '500'] : ['1000', '2000', '2000']} />
    <Countdown scene={scene} seconds={seconds} x={1650} y={600} tick={TICK} />
  </>
);

const TX = (i: number) => 1200 + i * 210;
const GX = [1000, 1062, 1124, 1186];
const FX = [1260, 1322, 1384];

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = mkW(scene);
  const tTen = [0, 1, 2].map((i) => W(1, 'ten', 0, 0, i));
  const tTwos = W(1, 'three twos');
  const tFives = W(1, 'three fives');
  const t2 = [W(2, 'twice as much'), W(2, 'one more')];
  const t5 = W(2, 'three fives');
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const s0 = W(3, 'for each prime');
  const sk = W(3, 'keeps');
  const sb = W(3, 'bigger count');
  return (
    <>
      <Tri pills={['1000', '2000', '2000'].map((text) => ({ text, size: 52 }))} />
      <div style={{ opacity: 1 - ease(f, l3, 10) }}>
        <Note x={950} y={96} start={W(0, 'break each clue')} color={C.violet} size={56}>Break each clue into primes</Note>
        <Rel x={950} y={185} start={W(1, 'one thousand')} style={{ fontSize: 64, fontWeight: 900 }}>1000 =</Rel>
        {tTen.map((t, i) => (
          <div key={i}>
            <Rel x={TX(i)} y={183} start={t} style={{ width: 120, height: 80, border: `5px solid ${C.ink}`, borderRadius: 18, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, boxSizing: 'border-box' }}>10</Rel>
            {i < 2 && <Rel x={TX(i) + 137} y={183} start={tTen[i + 1] - 6} style={{ fontSize: 64, fontWeight: 900 }}>×</Rel>}
            <Dot x={TX(i) + 30} y={315} color={P2} label="2" p={pop(f, t + 10, 30)} />
            <Dot x={TX(i) + 90} y={315} color={P5} label="5" p={pop(f, t + 16, 30)} />
          </div>
        ))}
        {[0, 1].map((i) => (
          <Rel key={i} x={(i === 0 ? 1093 : 1322) - 75} y={360} start={l2} style={{ width: 150, textAlign: 'center', fontSize: 56, fontWeight: 900, color: [P2, P5][i] }}>{['2s', '5s'][i]}</Rel>
        ))}
        {range(3).map((i) => <Dot key={`g${i}`} x={GX[i]} y={485} color={P2} label="2" p={pop(f, tTwos + i * 8, 30)} />)}
        {range(3).map((i) => <Dot key={`f${i}`} x={FX[i]} y={485} color={P5} label="5" p={pop(f, tFives + i * 8, 30)} />)}
        <Ex x={1470} y={451} tex={'= 2^{3} \\cdot 5^{3}'} size={60} start={tFives + 30} />
        <Ex x={950} y={560} tex={'2000 = 2 \\times 1000'} size={60} start={W(2, 'two thousand')} />
        {range(3).map((i) => <Dot key={`g2${i}`} x={GX[i]} y={710} color={P2} label="2" p={pop(f, t2[0] + i * 8, 30)} />)}
        <Dot x={GX[3]} y={710} color={P2} label="2" p={pop(f, t2[1], 30)} />
        {range(3).map((i) => <Dot key={`f2${i}`} x={FX[i]} y={710} color={P5} label="5" p={pop(f, t5 + i * 8, 30)} />)}
        <Ex x={1470} y={676} tex={'= 2^{4} \\cdot 5^{3}'} size={60} start={t5 + 30} />
      </div>
      <div style={{ opacity: ease(f, s0, 12) }}>
        {[0, 1, 2].map((i) => <Dot key={i} x={960 + i * 58} y={420} color={P2} label="2" />)}
        <Rel x={1150} y={385} start={s0} style={{ fontSize: 56, fontWeight: 900 }}>vs</Rel>
        {[0, 1].map((i) => <Dot key={i} x={1280 + i * 58} y={420} color={P2} label="2" />)}
        <Rel x={1385} y={385} start={sk} style={{ fontSize: 52, fontWeight: 900 }}>→ LCM</Rel>
        {[0, 1, 2].map((i) => <Dot key={i} x={1620 + i * 58} y={420} color={P2} label="2" p={pop(f, sb + i * 6, 30)} />)}
      </div>
    </>
  );
};

const Twos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = mkW(scene);
  const ways = [[3, 0, 4], [3, 1, 4], [3, 2, 4], [3, 3, 4], [0, 3, 4], [1, 3, 4], [2, 3, 4]];
  const wt = [W(5, 'zero'), W(5, 'one'), W(5, 'two'), W(5, 'or three', 1), W(6, 'zero'), W(6, 'one'), W(6, 'or two', 1)];
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const nf = at(scene, 5, 0);
  const lockT = W(2, 'locked');
  const cS = W(2, 'so c must');
  const aS = W(5, 'all three');
  const bS = W(6, 'only');
  const txt = (k: K) => (f >= l2 ? k : '?');
  const nodes: Partial<Record<K, NodeS>> = {
    a: {
      text: txt('a'),
      dashed: [0, 1, 2].map((slot) => ({ slot, s: W(1, 'at most three'), e: aS })),
      chips: [...[0, 1, 2].map((slot) => ({ slot, s: aS + slot * 10, e: bS })), ...wayChips(ways.slice(4), wt.slice(4), 0)],
      cross: f >= l2 && f < l3 ? W(2, "can't have them") : undefined,
    },
    b: {
      text: txt('b'),
      dashed: [0, 1, 2].map((slot) => ({ slot, s: W(1, 'at most three'), e: wt[0] })),
      chips: [{ slot: 3, s: W(1, 'any more'), e: W(1, 'any more') + 34, bad: true }, ...wayChips(ways.slice(0, 3), wt.slice(0, 3), 1, wt[3]), ...[0, 1, 2].map((slot) => ({ slot, s: wt[3] }))],
      cross: f >= l2 && f < l3 ? W(2, "can't have them") : undefined,
    },
    c: { text: txt('c'), chips: [0, 1, 2, 3].map((slot) => ({ slot, s: cS + slot * 10 })), lock: lockT, tag: { t: 'multiple of 16', s: W(3, 'multiple of sixteen', 2), color: C.violet } },
  };
  return (
    <>
      <Tri color={P2} label="2" nodes={nodes} pills={[
        { text: <Pw b="2" e={3} />, small: '1000', st: es(f, W(5, 'all three', 2)), glow: W(0, 'one thousand'), tag: { t: 'picky', s: W(0, 'one thousand'), color: P2 } },
        { text: <Pw b="2" e={4} />, small: '2000', st: es(f, W(4, 'have their twos')), glow: W(2, 'two thousand') },
        { text: <Pw b="2" e={4} />, small: '2000', st: es(f, W(4, 'have their twos')), glow: W(2, 'two thousand') },
      ]} />
      <Note y={140} start={W(0, 'one thousand')} end={nf}>Pickiest clue: 1000, three 2s</Note>
      <Note y={225} start={W(1, 'at most three')} end={nf}>a and b: at most three 2s</Note>
      <Note y={310} start={W(2, 'need four')} end={nf} color={P2}>2000 needs four 2s</Note>
      <Note y={395} start={cS} end={nf} color={P2}>Not a or b, so c!</Note>
      <Ex x={990} y={470} tex={'2 \\times 2 \\times 2 \\times 2 = 16'} size={76} color={P2} start={W(3, 'make sixteen', 1)} end={nf} />
      <Note y={600} start={W(3, 'did you guess')} end={nf} color={C.violet}>Did you guess c?</Note>
      <Note y={680} start={W(4, 'one thousand')} end={nf}>1000: three 2s in a or b</Note>
      <Ways x={1010} y={150} color={P2} rows={ways} starts={wt} hs={wt[0] - 6} />
      <Note x={1430} y={340} start={W(5, 'four ways')} size={52}>4 ways</Note>
      <Note x={1430} y={640} start={W(6, 'three more')} size={52}>+ 3</Note>
      <Badge x={1430} y={735} start={W(6, 'seven in all')} color={P2} size={52}>2s: 7 ways</Badge>
    </>
  );
};

const Fives: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = mkW(scene);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const t1 = W(1, 'fewer than');
  const e1 = W(1, 'then their');
  const t2 = W(2, 'nobody does');
  const bad = f >= t1 && f < e1;
  const chipsAll = (k: number): ChipS[] => range(3).map((i) => ({ slot: i, s: t2 + (k * 3 + i) * 5 }));
  const nodes: Partial<Record<K, NodeS>> = {
    a: { text: 'a', chips: [...[0, 1].map((slot) => ({ slot, s: t1, e: e1 })), ...chipsAll(0)] },
    b: { text: 'b', chips: [...[0, 1].map((slot) => ({ slot, s: t1, e: e1 })), ...chipsAll(1)] },
    c: { text: 'c', chips: chipsAll(2) },
  };
  const allOk = es(f, t2 + 52);
  const g = W(0, 'all three clues');
  const tOne = W(2, 'one way');
  return (
    <>
      <Tri color={P5} label="5" nodes={nodes} pills={[
        { text: <Pw b="5" e={bad ? 2 : 3} />, small: '1000', st: bad ? 'red' : allOk, glow: g },
        { text: <Pw b="5" e={3} />, small: '2000', st: allOk, glow: g, tag: { t: 'all the same', s: g, color: P5 } },
        { text: <Pw b="5" e={3} />, small: '2000', st: allOk, glow: g },
      ]} />
      <div style={{ opacity: 1 - ease(f, l4, 10) }}>
        <Rel x={960} y={125} start={W(2, 'at most one')} style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 52, fontWeight: 900 }}>at most one falls short</Rel>
        <Strip x={960} y={230} vals={[3, 3, 3]} top={3} low={P5} start={tOne} />
        <Note x={1260} y={222} start={tOne} size={52} color={GOLD}>1 way</Note>
        <Cols tops={3} low={P5} rows={3} y0={380} headStart={W(3, 'pick who')} start={(k, s) => W(3, ['zero', 'one', 'or two'][s], s === 2 ? 1 : 0) + k * 6} />
        <Ex x={960} y={645} tex={'3 \\times 3'} size={80} start={W(3, 'three ways')} end={W(3, 'nine')} />
        <Ex x={960} y={645} tex={'3 \\times 3 = 9'} size={80} color={C.green} start={W(3, 'nine')} />
      </div>
      <Ex x={960} y={300} tex={'1 + 9'} size={120} start={W(4, 'one plus nine')} end={W(4, 'ten ways')} />
      <Ex x={960} y={300} tex={'1 + 9 = 10'} size={120} color={C.green} start={W(4, 'ten ways')} />
      <Badge x={960} y={520} start={at(scene, 4, 0.05)} color={P2} size={52}>2s: 7 ways</Badge>
      <Badge x={1360} y={520} start={W(4, 'ten ways')} color={P5} size={52}>5s: 10 ways</Badge>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const W = mkW(scene);
  const f = useCurrentFrame();
  const fade = 1 - ease(f, at(scene, 2, 0), 10);
  const g = ease(f, at(scene, 2, 0.02), 12);
  const nt = [W(2, 'a is one hundred twenty five', 5), W(2, 'b is one thousand', 3), W(2, 'c is sixteen', 2)];
  const chk = [0, 1, 2].map((i) => W(2, 'all three clues') + i * 16);
  const t70 = W(1, 'seventy');
  const labs = ['125', '1000', '16'];
  const facs = ['125 = 5^{3}', '1000 = 2^{3} \\cdot 5^{3}', '16 = 2^{4}'];
  const lc = [['125', '1000', '1000'], ['1000', '16', '2000'], ['16', '125', '2000']];
  return (
    <>
      <div style={{ opacity: fade }}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 150, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30 }}>
          <Chip3 start={W(0, 'the twos')} color={P2}>2s: 7 ways</Chip3>
          <span style={{ opacity: ease(f, W(0, 'the fives'), 8) }}><Tex tex={'\\times'} size={96} /></span>
          <Chip3 start={W(0, 'the fives')} color={P5}>5s: 10 ways</Chip3>
        </div>
        <Ex x={620} y={330} tex={'7 \\times 10 =\\ ?'} size={130} start={W(0, 'we multiply')} end={t70} />
        <Ex x={620} y={330} tex={'7 \\times 10 = 70'} size={130} color={C.green} start={t70} />
        <Rel x={760} y={640} start={W(1, 'choice c')} style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: 84, fontWeight: 900 }}>C · 70</Rel>
      </div>
      <div style={{ opacity: g }}>
        <Tri nodes={{ a: { text: f >= nt[0] ? labs[0] : 'a' }, b: { text: f >= nt[1] ? labs[1] : 'b' }, c: { text: f >= nt[2] ? labs[2] : 'c' } }} pills={[{ text: '1000', size: 52, st: f >= chk[0] ? 'green' : 'off' }, { text: '2000', size: 52, st: f >= chk[1] ? 'green' : 'off' }, { text: '2000', size: 52, st: f >= chk[2] ? 'green' : 'off' }]} />
        {facs.map((t, i) => <Ex key={t} x={950} y={170 + i * 90} tex={t} size={60} start={nt[i] + 4} />)}
        {lc.map(([x, y, z], i) => (
          <Ex key={i} x={950} y={470 + i * 100} tex={`\\operatorname{lcm}(${x}, ${y}) = ${z}\\ \\textcolor{#21c45d}{\\checkmark}`} size={60} start={chk[i]} />
        ))}
      </div>
      <Sequence from={lineEnd(scene, 1)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={960} y={500} start={lineEnd(scene, 1)} seed={11} />
    </>
  );
};

const RowBox: React.FC<{ y: number; k: string; lit?: boolean; children?: React.ReactNode }> = ({ y, k, lit, children }) => (
  <div style={{ position: 'absolute', left: 80, top: y, width: 1700, height: 92, borderRadius: 24, background: lit ? C.violetSoft : C.card, border: `5px solid ${lit ? C.violet : C.line}`, boxSizing: 'border-box' }}>
    <div style={{ position: 'absolute', left: 34, top: 0, lineHeight: '76px', fontSize: 68, fontWeight: 700, fontStyle: 'italic', fontFamily: SERIF }}>{k}</div>
    {children}
  </div>
);

const SolC: SceneComponent = ({ scene }) => {
  const W = mkW(scene);
  const f = useCurrentFrame();
  const tc = W(0, 'start with c');
  const prod = [W(2, 'c is sixteen', 2), W(2, 'eighty'), W(2, 'four hundred'), W(2, 'or two thousand', 2)];
  const tex = ['16 \\times 1', '16 \\times 5', '16 \\times 25', '16 \\times 125'];
  const chips = ['16', '80', '400', '2000'];
  return (
    <>
      <RowBox y={130} k="a">
        <Rel x={150} y={2} start={tc} style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>divides 1000: 4 × 4 = 16 possible values</Rel>
      </RowBox>
      <RowBox y={240} k="b">
        <Rel x={150} y={2} start={tc} style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>divides 1000: 4 × 4 = 16 possible values</Rel>
      </RowBox>
      <RowBox y={350} k="c" lit={f >= tc}>
        <Rel x={150} y={2} start={W(1, 'divides two thousand')} style={{ fontSize: 52, fontWeight: 800 }}>divides 2000,</Rel>
        <Rel x={500} y={2} start={W(1, 'multiple of sixteen')} style={{ fontSize: 52, fontWeight: 800 }}>multiple of 16</Rel>
        <Rel x={1290} y={6} start={W(0, 'shortest list')} style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '0 30px', lineHeight: '70px', fontSize: 52, fontWeight: 900 }}>shortest list</Rel>
      </RowBox>
      <Ex x={100} y={500} tex={'2000 = 16 \\times 125'} size={80} start={W(2, 'two thousand')} />
      {tex.map((t, i) => <Ex key={t} x={120 + i * 430} y={630} tex={t} size={64} start={prod[i]} />)}
      {chips.map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: 120 + i * 430, top: 735 }}>
          <Chip3 start={prod[i] + 8} color={C.violet}>{t}</Chip3>
        </div>
      ))}
    </>
  );
};

const CChip: React.FC<{ x: number; t: string; lit: boolean }> = ({ x, t, lit }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: 122, lineHeight: '68px', ...fadeUp(f, 4, 10), background: lit ? C.violetSoft : C.card, border: `5px solid ${lit ? C.violet : C.line}`, borderRadius: 18, padding: '0 26px', fontSize: 56, fontWeight: 900, color: lit ? C.ink : C.muted }}>
      <span style={{ fontStyle: 'italic', fontFamily: SERIF, fontSize: 48, marginRight: 8 }}>c</span>
      {t}
    </div>
  );
};

/** a rounded power chip (2^3 …) used on the trap cards */
const Cap: React.FC<{ b: string; e: number; color?: string }> = ({ b, e, color }) => (
  <span style={{ display: 'inline-block', border: `4px solid ${color ?? C.ink}`, borderRadius: 999, padding: '0 20px', marginRight: 12, lineHeight: '62px' }}>
    <Pw b={b} e={e} />
  </span>
);

const Cases: SceneComponent = ({ scene }) => {
  const W = mkW(scene);
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const l5 = at(scene, 5, 0);
  const l6 = at(scene, 6, 0);
  const fade = 1 - ease(f, l5, 10);
  const lit2000 = f < l3 || f >= l5;
  const litSmall = f >= l3;
  const chk = (a: string, b: string) => `\\operatorname{lcm}(${a}, ${b}) = 2000\\ \\textcolor{#21c45d}{\\checkmark}`;
  const t49 = W(2, 'forty nine');
  const t21 = W(4, 'twenty one');
  return (
    <>
      <CChip x={100} t="2000" lit={lit2000} />
      {['16', '80', '400'].map((t, i) => <CChip key={t} x={[1000, 1170, 1340][i]} t={t} lit={litSmall} />)}
      <div style={{ opacity: fade }}>
        <Ex x={100} y={215} tex={'c = 2000 = 2^{4} \\cdot 5^{3}'} size={56} start={W(0, 'two thousand')} />
        <Ex x={100} y={280} tex={chk('b', 'c')} size={56} start={W(0, 'both of its')} />
        <Ex x={100} y={345} tex={chk('c', 'a')} size={56} start={W(0, 'are true')} />
        <Ex x={100} y={410} tex={'\\operatorname{lcm}(a, b) = 1000'} size={56} start={W(1, 'we only need')} />
        <Badge x={100} y={500} start={W(1, 'seven ways')} color={P2} size={52}>2s: 7 ways</Badge>
        <Badge x={500} y={500} start={W(2, 'seven ways')} color={P5} size={52}>5s: 7 ways</Badge>
        <Rel x={100} y={590} start={W(2, 'a or b')}><Tup head="5s in (a, b):" items={['(3,0)', '(3,1)', '(3,2)', '(3,3)']} /></Rel>
        <Rel x={100} y={648} start={W(2, 'all three')}><Tup head={<span style={{ visibility: 'hidden' }}>5s in (a, b):</span>} items={['(0,3)', '(1,3)', '(2,3)']} /></Rel>
        <Ex x={100} y={715} tex={'7 \\times 7'} size={88} start={W(2, 'seven times seven')} end={t49} />
        <Ex x={100} y={715} tex={'7 \\times 7 = 49'} size={88} color={C.green} start={t49} />

        <Ex x={1000} y={215} tex={'16 = 2^{4}'} size={56} start={W(3, 'sixteen')} />
        <Ex x={1000} y={280} tex={'80 = 2^{4} \\cdot 5'} size={56} start={W(3, 'eighty')} />
        <Ex x={1000} y={345} tex={'400 = 2^{4} \\cdot 5^{2}'} size={56} start={W(3, 'four hundred')} />
        <Badge x={1000} y={422} start={W(3, 'short of fives')} color={C.violet} size={48}>fewer than three 5s</Badge>
        <div style={{ position: 'absolute', left: 1000, top: 520 }}>
          <Chip3 start={W(3, 'must both')} color={P5}>a: <Pw b="5" e={3} /></Chip3>
        </div>
        <div style={{ position: 'absolute', left: 1300, top: 520 }}>
          <Chip3 start={W(3, 'must both', 0, 10)} color={P5}>b: <Pw b="5" e={3} /></Chip3>
        </div>
        <Badge x={1000} y={634} start={W(4, 'seven ways')} color={P2} size={52}>2s: 7 ways</Badge>
        <Ex x={1000} y={715} tex={'3 \\times 7'} size={88} start={W(4, 'three values')} end={t21} />
        <Ex x={1000} y={715} tex={'3 \\times 7 = 21'} size={88} color={C.green} start={t21} />
      </div>
      <Rel x={0} y={330} start={W(5, 'forty nine')} style={{ width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24 }}>
        <Tex tex={'49 + 21 ='} size={150} />
        <span style={{ opacity: ease(f, W(5, 'seventy'), 8) }}>
          <Tex tex={'70'} size={150} color={C.green} />
        </span>
      </Rel>
      <Rel x={200} y={620} start={l6} style={{ background: C.card, border: `6px solid ${C.violet}`, borderRadius: 28, padding: '12px 36px', fontSize: 50, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.09)' }}>
        One short list → <span style={{ color: C.violet }}>start there</span>. Long lists → <span style={{ color: P2 }}>prime by prime</span>.
      </Rel>
      <Sequence from={lineEnd(scene, 5)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const TrapCard: React.FC<{ cx: number; cy: number; start: number; stamp: number; letter: string; val: string; tex: string; extra?: React.ReactNode }> = ({ cx, cy, start, stamp, letter, val, tex, extra }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const s = pop(f, stamp, 30);
  return (
    <div style={{ position: 'absolute', left: cx - 440, top: cy - 145, width: 880, height: 290, background: C.card, border: `6px solid ${C.red}`, borderRadius: 32, boxShadow: '0 10px 36px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: 18, width: 66, height: 66, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 108, top: 8, fontSize: 64, fontWeight: 900, color: C.red }}>{val}</div>
      <Rel x={290} y={14} start={start + 6}><Tex tex={tex} size={56} /></Rel>
      {extra}
      {s > 0 && <div style={{ position: 'absolute', right: 20, top: 16, width: 64, height: 64, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})` }}>✗</div>}
    </div>
  );
};

/** a line of tuples; struck = indices drawn in red with a line through them, lit = indices in green */
const Tup: React.FC<{ head: React.ReactNode; items: string[]; struck?: number[]; lit?: number[]; gap?: number }> = ({ head, items, struck = [], lit = [], gap }) => (
  <span style={{ fontSize: 48, fontWeight: 800 }}>
    {head}
    {items.map((t, i) => (
      <span key={i} style={{ marginLeft: gap ?? 14, color: struck.includes(i) ? C.red : lit.includes(i) ? C.green : C.ink, textDecoration: struck.includes(i) ? 'line-through' : 'none', textDecorationThickness: 5 }}>{t}</span>
    ))}
  </span>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = mkW(scene);
  const rt = [W(0, 'choice a'), W(2, 'choice b'), INF, W(3, 'choice d'), W(5, 'choice e')];
  const l1 = W(1, 'fives');
  return (
    <>
      <ChoiceRow cx={960} y={40} start={() => 0} scale={0.85} state={(i) => (i === 2 ? 'green' : f >= rt[i] ? 'red' : 'plain')} />
      <TrapCard cx={500} cy={300} start={rt[0] - 6} stamp={W(0, 'seven times seven', 2)} letter="A" val="49" tex={'7 \\times 7'}
        extra={<>
          <div style={{ opacity: 1 - ease(f, l1, 8) }}>
            <Rel x={28} y={112} start={W(0, 'locked')} style={{ width: 80, height: 80, borderRadius: '50%', border: `5px solid ${C.ink}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontStyle: 'italic', fontFamily: SERIF, fontWeight: 700 }}>c</Rel>
            <Lock x={170} y={150} s={W(0, 'locked')} />
            <Rel x={220} y={118} start={W(0, 'locked')} style={{ fontSize: 64, fontWeight: 900, color: P5 }}><Pw b="5" e={3} /></Rel>
            <Rel x={330} y={130} start={W(0, 'fives too')} style={{ fontSize: 48, fontWeight: 800, color: C.red }}>not locked for 5s</Rel>
            <svg width={440} height={130} style={{ position: 'absolute', left: 14, top: 100, opacity: ease(f, W(0, 'fives too'), 8) }}>
              <line x1={4} y1={120} x2={300} y2={10} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
            </svg>
          </div>
          <Rel x={28} y={104} start={W(1, 'fives', 0, 6)}><Tup head="c short:" items={['(3,3,0)', '(3,3,1)', '(3,3,2)']} lit={[0, 1, 2]} /></Rel>
          <Rel x={28} y={186} start={W(1, 'both have three')}><Tex tex={'\\text{5s: } 7 + 3 = 10 \\text{ ways}'} size={56} /></Rel>
        </>} />
      <TrapCard cx={1420} cy={300} start={rt[1] - 6} stamp={W(2, 'seven times nine', 2)} letter="B" val="63" tex={'7 \\times 9'}
        extra={<>
          <Rel x={0} y={0} start={W(2, 'forgets')}>
            <div style={{ position: 'absolute', left: 14, top: 98, width: 236, height: 84, border: `5px dashed ${C.red}`, borderRadius: 16, boxSizing: 'border-box' }} />
          </Rel>
          <Strip x={26} y={110} vals={[3, 3, 3]} top={3} low={P5} start={W(2, 'forgets')} cell={[64, 60]} />
          <Rel x={280} y={100} start={W(2, 'forgets', 0, 8)} style={{ fontSize: 52, fontWeight: 900, color: C.red }}>left out</Rel>
        </>} />
      <TrapCard cx={500} cy={620} start={rt[3] - 6} stamp={W(3, 'seven times eleven', 2)} letter="D" val="77" tex={'7 \\times 11'}
        extra={<>
          <Rel x={28} y={106} start={W(3, 'let in')} style={{ fontSize: 48, fontWeight: 800 }}>10 + 1 bad case</Rel>
          <Strip x={28} y={196} vals={[0, 0, 0]} top={3} low={P5} start={W(4, 'nobody has')} cross cell={[64, 60]} />
          <Rel x={300} y={188} start={W(4, 'no clue gets')} style={{ fontSize: 48, fontWeight: 900, color: C.red }}><Pw b="5" e={3} /> ✗ &nbsp;<Pw b="5" e={3} /> ✗ &nbsp;<Pw b="5" e={3} /> ✗</Rel>
        </>} />
      <TrapCard cx={1420} cy={620} start={rt[4] - 6} stamp={W(5, 'ten ways')} letter="E" val="100" tex={'10 \\times 10'}
        extra={<>
          <Rel x={28} y={104} start={W(5, 'both primes')} style={{ fontSize: 48, fontWeight: 800 }}>
            <span style={{ color: P2, marginRight: 12 }}>2s</span>
            <Cap b="2" e={3} />
            <Cap b="2" e={4} />
            <Cap b="2" e={4} />
          </Rel>
          <Rel x={480} y={104} start={W(5, 'but only')} style={{ fontSize: 48, fontWeight: 900, color: C.red }}>don't match</Rel>
          <Rel x={28} y={190} start={W(5, 'the fives')} style={{ fontSize: 48, fontWeight: 800 }}>
            <span style={{ color: P5, marginRight: 12 }}>5s</span>
            <Cap b="5" e={3} />
            <Cap b="5" e={3} />
            <Cap b="5" e={3} />
          </Rel>
          <Rel x={480} y={190} start={W(5, 'match')} style={{ fontSize: 48, fontWeight: 900, color: C.green }}>match</Rel>
        </>} />
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = mkW(scene);
  return (
    <>
      <Text x={960} y={50} w={1200} size={60} weight={900} color={C.violet} align="center" style={fadeUp(f, 0)}>Your turn!</Text>
      <Tri ox={480} pills={[{ text: '500', size: 52, show: W(0, 'five hundred') }, { text: '100', size: 52, show: W(0, 'one hundred') }, { text: '500', size: 52, show: W(1, 'five hundred') }]} />
      <Badge x={1250} y={400} start={W(1, 'how many')} color={C.violet} size={54}>How many (a, b, c)?</Badge>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const W = mkW(scene);
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l4 = at(scene, 4, 0);
  const l6 = at(scene, 6, 0);
  // fives: (a, b, c) rows, a locked with three
  const w5 = [[3, 2, 0], [3, 2, 1], [3, 2, 2], [3, 0, 2], [3, 1, 2]];
  const t5 = [W(3, 'b has two', 2), W(3, 'one'), W(3, 'or two', 1), W(3, 'b has fewer', 2), W(3, 'must have two', 2)];
  const lock5 = W(1, 'locked');
  const a5 = W(1, 'a is locked');
  const twos = f >= l4;
  const fives = f >= l1 && !twos;
  const nodes5: Partial<Record<K, NodeS>> = {
    a: { text: 'a', chips: [0, 1, 2].map((slot) => ({ slot, s: a5 + slot * 10 })), lock: lock5 },
    b: { text: 'b', dashed: [0, 1].map((slot) => ({ slot, s: W(1, 'at most two'), e: t5[0] })), chips: wayChips(w5, t5, 1) },
    c: { text: 'c', dashed: [0, 1].map((slot) => ({ slot, s: W(1, 'at most two'), e: t5[0] })), chips: wayChips(w5, t5, 2) },
  };
  const tN = W(5, 'nobody falls short');
  const tOne = W(5, 'one way');
  const t6 = W(5, 'six more');
  const fade5 = twos ? 1 - ease(f, l6, 10) : 0;
  const t35 = W(6, 'thirty five');
  const tSeven = W(6, 'seven ways');
  return (
    <>
      {!fives && !twos && <Tri nodes={{ a: { text: 'a' }, b: { text: 'b' }, c: { text: 'c' } }} pills={[{ text: '500', size: 52 }, { text: '100', size: 52 }, { text: '500', size: 52 }]} />}
      {fives && (
        <Tri color={P5} label="5" nodes={nodes5} pills={[
          { text: <Pw b="5" e={3} />, small: '500', st: es(f, a5 + 24) },
          { text: <Pw b="5" e={2} />, small: '100', st: es(f, t5[0]), glow: W(1, 'picky'), tag: { t: 'picky', s: W(1, 'picky'), color: P5 } },
          { text: <Pw b="5" e={3} />, small: '500', st: es(f, a5 + 24) },
        ]} />
      )}
      {twos && (
        <Tri color={P2} label="2" nodes={{ a: { text: 'a' }, b: { text: 'b' }, c: { text: 'c' } }} pills={[
          { text: <Pw b="2" e={2} />, small: '500', st: es(f, tN) },
          { text: <Pw b="2" e={2} />, small: '100', st: es(f, tN) },
          { text: <Pw b="2" e={2} />, small: '500', st: es(f, tN) },
        ]} />
      )}
      <Ex x={1000} y={170} tex={'500 = 2^{2} \\cdot 5^{3}'} size={68} start={W(0, 'five hundred')} end={l1} />
      <Ex x={1000} y={290} tex={'100 = 2^{2} \\cdot 5^{2}'} size={68} start={W(0, 'one hundred')} end={l1} />
      <Note x={1000} y={130} start={W(1, 'at most two')} end={l4} color={P5}>b and c: at most two 5s</Note>
      <Note x={1000} y={200} start={a5} end={l4} color={P5}>a: three 5s, locked</Note>
      <Note x={1000} y={270} start={W(2, 'still needs')} end={l4}>100 needs two 5s in b or c</Note>
      <Ways x={1010} y={350} color={P5} rows={w5} starts={t5} hs={t5[0] - 6} end={l4} cols={[1, 2]} step={80} />
      <div style={{ opacity: 1 - ease(f, l4, 8) }}>
        <Badge x={1400} y={520} start={W(3, 'five ways')} color={P5} size={48}>5s: 5 ways</Badge>
      </div>
      <div style={{ opacity: fade5 }}>
        <Note x={1000} y={130} start={W(4, 'twos match')} color={P2}>All three clues: two 2s</Note>
        <Note x={1000} y={210} start={W(4, 'at most one')} color={C.violet}>at most one falls short</Note>
        <Strip x={960} y={300} vals={[2, 2, 2]} top={2} low={P2} start={tN} />
        <Note x={1260} y={292} start={tOne} size={52} color={GOLD}>1 way</Note>
        <Cols tops={2} low={P2} rows={2} y0={460} headStart={W(5, 'three choices')} start={(k, s) => W(5, ['no twos', 'just one'][s]) + k * 6} />
        <Ex x={960} y={640} tex={'3 \\times 2'} size={80} start={W(5, 'just one')} end={t6} />
        <Ex x={960} y={640} tex={'3 \\times 2 = 6'} size={80} color={C.green} start={t6} />
        <Ex x={1560} y={640} tex={'1 + 6'} size={80} start={W(5, 'six more', 1, 4)} />
      </div>
      <Ex x={960} y={230} tex={'1 + 6'} size={120} start={W(6, 'one plus six')} end={tSeven} />
      <Ex x={960} y={230} tex={'1 + 6 = 7'} size={120} color={C.green} start={tSeven} />
      <Badge x={960} y={430} start={at(scene, 6, 0.05)} color={P5} size={56}>5s: 5 ways</Badge>
      <Badge x={1380} y={430} start={tSeven} color={P2} size={56}>2s: 7 ways</Badge>
      <Ex x={960} y={570} tex={'5 \\times 7'} size={130} start={W(6, 'five times seven')} end={t35} />
      <Ex x={960} y={570} tex={'5 \\times 7 = 35'} size={130} color={C.green} start={t35} />
      <Sequence from={lineEnd(scene, 6)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={480} y={430} start={lineEnd(scene, 6)} seed={5} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const W = mkW(scene);
  const f = useCurrentFrame();
  const fig = 1 - ease(f, at(scene, 2, 0.02), 10);
  const l1 = f >= at(scene, 1, 0);
  return (
    <>
      <div style={{ opacity: fig }}>
        <Tri nodes={{ a: { text: 'a' }, b: { text: 'b' }, c: { text: 'c', lock: l1 ? undefined : W(0, 'the number outside') } }} pills={
          l1
            ? [{ text: 'same', size: 48 }, { text: 'same', size: 48 }, { text: 'same', size: 48 }]
            : [{ text: 'fewer', size: 48, glow: W(0, 'fewer') }, { text: 'more', size: 48 }, { text: 'more', size: 48 }]
        } />
        {!l1 && <Note x={1000} y={260} start={W(0, 'if one clue')} color={C.violet} size={56}>Fewer in one clue?</Note>}
        {!l1 && <Note x={1000} y={360} start={W(0, 'the number outside')} size={52}>The number outside it is locked.</Note>}
        {l1 && <Note x={1000} y={200} start={W(1, 'at most one')} size={56} color={C.violet}>at most one short</Note>}
        {l1 && <Note x={1000} y={300} start={W(1, 'count each prime')} size={56}>Count each prime.</Note>}
        {l1 && <Ex x={1000} y={450} tex={'7 \\times 10'} size={110} color={C.green} start={W(1, 'multiply')} />}
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.25)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, false),
  'sol1-split': Split,
  'sol1-twos': Twos,
  'sol1-fives': Fives,
  'sol1-answer': Answer1,
  'sol2-c': SolC,
  'sol2-cases': Cases,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(5, true),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Who Are They?" + the clue triangle with "?" nodes and pills 1000/2000/2000. No padlock, no chips, no answer.
const TP: Record<K, [number, number]> = { a: [360, 150], b: [130, 520], c: [590, 520] };
const TPILL: [number, number][] = [[245, 335], [360, 520], [475, 335]];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Who Are', <span key="c" style={{ color: C.red }}>They?</span>]}>
    <div style={{ position: 'relative', width: 720, height: 640, marginRight: -30 }}>
      <svg width={720} height={640} style={{ position: 'absolute', left: 0, top: 0 }}>
        {EDGES.map(([p, q], i) => (
          <line key={i} x1={TP[p][0]} y1={TP[p][1]} x2={TP[q][0]} y2={TP[q][1]} stroke={OFF} strokeWidth={12} strokeLinecap="round" />
        ))}
      </svg>
      {KEYS.map((k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: TP[k][0] - 66, top: TP[k][1] - 66, width: 132, height: 132, borderRadius: '50%', background: C.card, border: `6px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.12)', boxSizing: 'border-box' }}>?</div>
          <div style={{ position: 'absolute', left: TP[k][0] - 78, top: TP[k][1] - 80, width: 56, height: 56, borderRadius: '50%', background: C.ink, color: '#fff', fontSize: 40, fontStyle: 'italic', fontFamily: SERIF, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k}</div>
        </div>
      ))}
      {['1000', '2000', '2000'].map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: TPILL[i][0], top: TPILL[i][1], transform: 'translate(-50%,-50%)', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 999, padding: '2px 24px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</div>
      ))}
    </div>
  </ThumbFrame>
);

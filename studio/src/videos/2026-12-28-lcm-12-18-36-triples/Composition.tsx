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

export const SLUG = '2026-12-28-lcm-12-18-36-triples';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const P2 = '#0cc281';
const P3 = '#7b61ff';
const OFF = '#cfd4e0';
const CHOICES = ['3', '6', '9', '12', '27'];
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
  `\\operatorname{lcm}(a, c) = ${z}`,
];
const Q1 = EQ('12', '18', '36');
const Q2 = EQ('300', '450', '180');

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
  b: [[150, 800], [220, 800], [290, 800]],
  c: [[670, 800], [740, 800], [810, 800]],
};
const PILL_AT: [number, number][] = [[350, 460], [480, 690], [610, 460]];
const SMALL_AT: [number, number][] = [[160, 460], [480, 765], [800, 460]];
const TAG_AT: [number, number][] = [[-120, -62], [0, -62], [120, -62]];
const LOCK_AT: Record<K, [number, number]> = { a: [-72, -64], b: [-72, -64], c: [72, -64] };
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
            <div style={{ position: 'absolute', left: x - RAD, top: y - RAD, width: 2 * RAD, height: 2 * RAD, borderRadius: '50%', background: C.card, border: `5px solid ${nd.dim ? OFF : C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: text.length > 1 ? 56 : 76, fontWeight: 900, fontStyle: small || text.length > 1 ? 'normal' : 'italic', fontFamily: text.length === 1 && !small ? SERIF : undefined, color: nd.dim ? OFF : undefined, transform: `scale(${pulseOf(f, nd.pulse)})`, boxSizing: 'border-box' }}>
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
              <div style={{ position: 'absolute', left: k === 'a' ? x + 92 : x - 200, width: 400, top: k === 'a' ? y + 5 : y - 125, textAlign: k === 'a' ? 'left' : 'center', opacity: ease(f, nd.tag.s, 10) }}>
                <span style={{ display: 'inline-block', background: nd.tag.color ?? C.violet, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>{nd.tag.t}</span>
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
              {st === 'green' && cnt > 0 && <span style={{ fontSize: 32 }}>✓</span>}
              {st === 'red' && cnt > 0 && <span style={{ fontSize: 40 }}>✗</span>}
            </div>
            {p.small && <div style={{ position: 'absolute', left: SMALL_AT[i][0] - 50, width: 100, textAlign: 'center', top: SMALL_AT[i][1] - 30, fontSize: 48, fontWeight: 900, color: C.muted }}>{p.small}</div>}
            {p.tag && f >= p.tag.s && (
              <div style={{ position: 'absolute', left: px + TAG_AT[i][0] - 120, width: 240, textAlign: 'center', top: py + TAG_AT[i][1] - 26, opacity: ease(f, p.tag.s, 10) }}>
                <span style={{ display: 'inline-block', background: p.tag.color ?? color, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 40, fontWeight: 900 }}>{p.tag.t}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** A pill flag turns green at frame t */
const es = (f: number, t: number): ES => (f >= t ? 'green' : 'off');

/** Table of "ways" (counts for the chosen columns), rows revealed one by one. */
const Ways: React.FC<{ x: number; y: number; color: string; rows: number[][]; starts: number[]; hs: number; end?: number; cols?: number[] }> = ({ x, y, color, rows, starts, hs, end, cols = [0, 1, 2] }) => {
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
          <Rel key={`${i}-${j}`} x={x + j * 130} y={y + 80 + i * 86} start={starts[i]} style={{ width: 110, height: 70, borderRadius: 16, background: `${color}22`, border: `4px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>
            {r[k]}
          </Rel>
        )),
      )}
    </div>
  );
};

/** Chip windows for a list of ways: ways[w][k] chips on node k (slots filled in order) from times[w] until the next way. */
const wayChips = (ways: number[][], times: number[], k: number): ChipS[] => {
  const out: ChipS[] = [];
  ways.forEach((w, i) => {
    for (let j = 0; j < w[k]; j++) out.push({ slot: j, s: times[i], e: i < ways.length - 1 ? times[i + 1] : undefined });
  });
  return out;
};

const Chip3: React.FC<{ start: number; color: string; children: React.ReactNode }> = ({ start, color, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return <div style={{ transform: `scale(${s})`, background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>;
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = wf(scene, 1, 'multiple of four', 0, 0);
  return (
    <>
      <Tri ox={480} lcmTag nodes={{ a: { pulse: p }, b: { pulse: p + 26 }, c: { pulse: p + 52 } }} pills={[{ text: '12' }, { text: '18' }, { text: '36' }].map((x) => ({ ...x, size: 52 }))} />
      <div style={{ position: 'absolute', left: 1330, top: 380, ...fadeUp(f, p) }}>
        <span style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>multiple of 4 = ?</span>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CT = ['choice a', 'choice b', 'choice c', 'choice d', 'choice e'].map((p) => wf(scene, 3, p));
  const lit = (i: number): CS => (f >= CT[i] && f < (CT[i + 1] ?? CT[i] + 70) ? 'lit' : 'plain');
  const tAb = wf(scene, 1, 'of a and b');
  const tBc = wf(scene, 1, 'of b and c');
  const tAc = wf(scene, 2, 'of a and c');
  return (
    <>
      <PromptCard x={60} y={130} w={1200} size={52} texSize={60} start={0} m={[wf(scene, 0, 'ordered triples'), wf(scene, 0, 'positive integers'), tAb, tBc, tAc]} />
      <Tri s={0.8} ox={1195} oy={8} pills={[{ text: '12', size: 52, st: f >= tAb ? 'green' : 'off' }, { text: '18', size: 52, st: f >= tBc ? 'green' : 'off' }, { text: '36', size: 52, st: f >= tAc ? 'green' : 'off' }]} />
      <ChoiceRow cx={960} y={650} start={() => 4} scale={1.2} state={lit} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ticks = [0, 1, 2].map((i) => f >= at(scene, 1, 0.1 + i * 0.12));
  return (
    <>
      <Ex x={50} y={150} tex={'\\operatorname{lcm}(4, 10) = 20'} size={80} start={wf(scene, 0, 'least common multiple')} />
      <Ex x={50} y={300} tex={'\\text{multiples of } 4:\\ 4,\\ 8,\\ 12,\\ 16,\\ \\textcolor{#7b61ff}{20}'} size={52} start={wf(scene, 0, 'the smallest number')} />
      <Ex x={50} y={400} tex={'\\text{multiples of } 10:\\ 10,\\ \\textcolor{#7b61ff}{20}'} size={52} start={wf(scene, 0, 'that both numbers', 0, 6)} />
      {Q1.map((q, i) => (
        <Rel key={i} x={1010} y={190 + i * 120} start={0} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ width: 68, height: 68, borderRadius: 14, border: `6px solid ${ticks[i] ? C.green : C.muted}`, background: ticks[i] ? 'rgba(33,196,93,0.15)' : C.card, color: C.green, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>{ticks[i] ? '✓' : ''}</div>
          <Tex tex={q} size={52} />
        </Rel>
      ))}
      <Badge x={1010} y={540} start={0} color={C.violet} size={54}>How many (a, b, c)?</Badge>
      <Tri s={0.5} ox={1465} oy={110} pills={['12', '18', '36'].map((text) => ({ text, size: 52 }))} />
      <ChoiceRow cx={960} y={700} start={() => 0} />
    </>
  );
};

const makePause = (seconds: number, variant: boolean): SceneComponent => ({ scene }) => (
  <>
    {!variant ? (
      <>
        <PromptCard x={60} y={130} w={1040} size={46} texSize={52} start={4} />
        <ChoiceRow cx={590} y={640} start={() => 6} scale={0.9} />
      </>
    ) : (
      <PromptCard x={60} y={130} w={1040} size={46} texSize={56} start={4} eqs={Q2} />
    )}
    <Tri s={0.38} ox={1120} oy={0} pills={(variant ? ['300', '450', '180'] : ['12', '18', '36']).map((text) => ({ text, size: 52 }))} />
    <Countdown scene={scene} seconds={seconds} x={1650} y={600} tick={TICK} />
  </>
);

const PR: [number, string][] = [[2, P2], [3, P3]];
const FAC = (n: number): [string, string][][] =>
  PR.map(([p, c]) => {
    const o: [string, string][] = [];
    let m = n;
    while (m % p === 0) { o.push([String(p), c]); m /= p; }
    return o;
  });
const COLX = [1400, 1650];
/** y = chip row centre; label = KaTeX before the chips; starts = when the 2s / 3s chips land */
const Factor: React.FC<{ y: number; n: number; label: string; labelStart: number; starts: [number, number] }> = ({ y, n, label, labelStart, starts }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Ex x={950} y={y - 34} tex={label} size={60} start={labelStart} />
      {FAC(n).map((g, gi) => g.map((it, i) => <Dot key={`${gi}-${i}`} x={COLX[gi] + i * 62} y={y} color={it[1]} label={it[0]} p={pop(f, starts[gi] + i * 5, 30)} />))}
    </>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hs = wf(scene, 1, 'twelve');
  const s0 = wf(scene, 3, 'for each prime');
  const sk = wf(scene, 3, 'keeps');
  const sb = wf(scene, 3, 'bigger count');
  return (
    <>
      <Tri pills={['12', '18', '36'].map((text) => ({ text, size: 52 }))} />
      <Note x={950} y={104} start={wf(scene, 0, 'break each clue')} color={C.violet} size={56}>Break each clue into primes</Note>
      {[0, 1].map((i) => (
        <Rel key={i} x={COLX[i] + (i === 0 ? 62 : 31) - 75} y={190} start={hs} style={{ width: 150, textAlign: 'center', fontSize: 56, fontWeight: 900, color: [P2, P3][i] }}>{['2s', '3s'][i]}</Rel>
      ))}
      <Factor y={300} n={12} label={'12 = 2^{2} \\cdot 3'} labelStart={wf(scene, 1, 'two twos')} starts={[wf(scene, 1, 'two twos'), wf(scene, 1, 'one three')]} />
      <Factor y={400} n={18} label={'18 = 2 \\cdot 3^{2}'} labelStart={wf(scene, 1, 'one two')} starts={[wf(scene, 1, 'one two'), wf(scene, 1, 'two threes')]} />
      <Factor y={500} n={36} label={'36 = 2^{2} \\cdot 3^{2}'} labelStart={wf(scene, 2, 'two twos')} starts={[wf(scene, 2, 'two twos'), wf(scene, 2, 'two threes')]} />
      <div style={{ opacity: ease(f, s0, 12) }}>
        {[0, 1].map((i) => <Dot key={i} x={960 + i * 58} y={680} color={P2} label="2" />)}
        <Rel x={1100} y={645} start={s0} style={{ fontSize: 56, fontWeight: 900 }}>vs</Rel>
        <Dot x={1230} y={680} color={P2} label="2" />
        <Rel x={1300} y={645} start={sk} style={{ fontSize: 52, fontWeight: 900 }}>→ LCM</Rel>
        {[0, 1].map((i) => <Dot key={i} x={1580 + i * 58} y={680} color={P2} label="2" p={pop(f, sb + i * 6, 30)} />)}
      </div>
    </>
  );
};

const Twos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const ways = [[2, 1, 0], [2, 0, 1], [2, 1, 1]];
  const wt = [W(5, 'from b'), W(5, 'from c'), W(5, 'from both')];
  const lockT = W(2, 'locked');
  const aS = W(2, 'so a');
  const nodes: Partial<Record<K, NodeS>> = {
    a: { text: 'a', chips: [{ slot: 0, s: aS }, { slot: 1, s: aS + 11 }], lock: lockT, tag: { t: 'multiple of 4', s: W(3, 'multiple of four', 2), color: C.violet } },
    b: {
      text: 'b',
      dashed: [{ slot: 0, s: W(1, 'at most one'), e: wt[0] }],
      chips: [{ slot: 1, s: W(1, 'any more'), e: W(1, 'any more') + 34, bad: true }, ...wayChips(ways, wt, 1)],
      cross: f < at(scene, 3, 0) ? W(2, "can't be b") : undefined,
    },
    c: { text: 'c', dashed: [{ slot: 0, s: W(1, 'at most one'), e: wt[0] }], chips: wayChips(ways, wt, 2) },
  };
  const nf = at(scene, 5, 0);
  return (
    <>
      <Tri color={P2} label="2" nodes={nodes} pills={[
        { chips: 2, small: '12', st: es(f, lockT), glow: W(2, 'twelve') },
        { chips: 1, small: '18', st: es(f, wt[0]), glow: W(0, 'eighteen'), tag: { t: 'picky', s: W(0, 'eighteen'), color: P2 } },
        { chips: 2, small: '36', st: es(f, W(4, 'thirty six')) },
      ]} />
      <Note y={140} start={W(0, 'eighteen')} end={nf}>Pickiest clue: 18, one 2</Note>
      <Note y={230} start={W(1, 'at most one')} end={nf}>b and c: at most one 2</Note>
      <Note y={320} start={W(2, 'so a')} end={nf} color={P2}>12 needs two 2s. Not b, so a!</Note>
      <Ex x={990} y={420} tex={'2 \\times 2 = 4'} size={100} color={P2} start={W(3, 'make four', 1)} end={nf} />
      <Note y={560} start={W(3, 'did you guess')} end={nf} color={C.violet}>Did you guess a?</Note>
      <Ways x={1010} y={150} color={P2} rows={ways} starts={wt} hs={wt[0] - 6} />
      <Badge x={1010} y={600} start={W(5, "that's three")} color={P2}>2s: 3 ways</Badge>
    </>
  );
};

const Threes: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const f = useCurrentFrame();
  const ways = [[1, 0, 2], [0, 1, 2], [1, 1, 2]];
  const wt = [W(2, 'from a'), W(2, 'from b'), W(2, 'from both')];
  const lockT = W(1, 'locked');
  const cS = W(1, 'c must');
  const nodes: Partial<Record<K, NodeS>> = {
    a: { text: 'a', dashed: [{ slot: 0, s: W(0, 'at most one'), e: wt[0] }], chips: wayChips(ways, wt, 0) },
    b: { text: 'b', dashed: [{ slot: 0, s: W(0, 'at most one'), e: wt[0] }], chips: wayChips(ways, wt, 1), cross: f < at(scene, 2, 0) ? W(1, "can't have them") : undefined },
    c: { text: 'c', chips: [{ slot: 0, s: cS }, { slot: 1, s: cS + 12 }], lock: lockT },
  };
  const nf = at(scene, 2, 0);
  return (
    <>
      <Tri color={P3} label="3" nodes={nodes} pills={[
        { chips: 1, small: '12', st: es(f, wt[0]), glow: W(0, 'picky'), tag: { t: 'picky', s: W(0, 'picky'), color: P3 } },
        { chips: 2, small: '18', st: es(f, lockT), glow: W(1, 'eighteen') },
        { chips: 2, small: '36', st: es(f, lockT) },
      ]} />
      <Note y={140} start={W(0, 'picky')} end={nf}>Pickiest clue: 12, one 3</Note>
      <Note y={230} start={W(0, 'at most one')} end={nf}>a and b: at most one 3</Note>
      <Note y={340} start={W(1, 'so c')} end={nf} color={P3}>18 needs two 3s. Not b, so c!</Note>
      <Ways x={1010} y={150} color={P3} rows={ways} starts={wt} hs={wt[0] - 6} />
      <Badge x={1000} y={600} start={4} color={P2}>2s: 3 ways</Badge>
      <Badge x={1000} y={700} start={W(2, 'three ways')} color={P3}>3s: 3 ways</Badge>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const f = useCurrentFrame();
  const fade = 1 - ease(f, at(scene, 2, 0), 10);
  const g = ease(f, at(scene, 2, 0.02), 12);
  const nt = [W(2, 'a is four', 2), W(2, 'b is six', 2), W(2, 'c is nine', 2)];
  const chk = [0, 1, 2].map((i) => W(2, 'all three clues') + i * 16);
  const rowsN = [4, 6, 9];
  const labs = ['4', '6', '9'];
  const t9 = W(1, 'is nine', 1);
  return (
    <>
      <div style={{ opacity: fade }}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 150, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30 }}>
          {[['2s: 3 ways', P2], ['3s: 3 ways', P3]].map(([t, c], i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
              {i > 0 && <Tex tex={'\\times'} size={96} />}
              <Chip3 start={W(0, i === 0 ? 'the twos' : 'the threes')} color={c}>{t}</Chip3>
            </div>
          ))}
        </div>
        <Ex x={620} y={330} tex={'3 \\times 3 =\\ ?'} size={130} start={W(0, 'we multiply')} end={t9} />
        <Ex x={620} y={330} tex={'3 \\times 3 = 9'} size={130} color={C.green} start={t9} />
        <Rel x={800} y={640} start={W(1, 'choice c')} style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: 84, fontWeight: 900 }}>C · 9</Rel>
      </div>
      <div style={{ opacity: g }}>
        <Tri nodes={{ a: { text: f >= nt[0] ? labs[0] : 'a' }, b: { text: f >= nt[1] ? labs[1] : 'b' }, c: { text: f >= nt[2] ? labs[2] : 'c' } }} pills={[{ text: '12', size: 52, st: f >= chk[0] ? 'green' : 'off' }, { text: '18', size: 52, st: f >= chk[1] ? 'green' : 'off' }, { text: '36', size: 52, st: f >= chk[2] ? 'green' : 'off' }]} />
        {rowsN.map((n, i) => (
          <Factor key={n} y={170 + i * 90} n={n} label={['4 = 2^{2}', '6 = 2 \\cdot 3', '9 = 3^{2}'][i]} labelStart={nt[i]} starts={[nt[i] + 4, nt[i] + 4]} />
        ))}
        {[['4', '6', '12'], ['6', '9', '18'], ['4', '9', '36']].map(([x, y, z], i) => (
          <Ex key={i} x={950} y={440 + i * 100} tex={`\\operatorname{lcm}(${x}, ${y}) = ${z}\\ \\textcolor{#21c45d}{\\checkmark}`} size={60} start={chk[i]} />
        ))}
      </div>
      <Sequence from={lineEnd(scene, 1)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={960} y={500} start={lineEnd(scene, 1)} seed={11} />
    </>
  );
};

const NumChip: React.FC<{ x: number; y: number; v: number; start: number; hl?: string }> = ({ x, y, v, start, hl }) => {
  return (
    <Rel x={x} y={y} start={start} style={{ background: C.card, border: `5px solid ${hl ?? C.line}`, borderRadius: 18, padding: '2px 22px', fontSize: 60, fontWeight: 900, minWidth: 126, textAlign: 'center' }}>
      {v}
    </Rel>
  );
};

const LROWS: [string, number][] = [['a', 130], ['c', 290], ['b', 456]];
const Lists: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const aT = [W(1, 'a is four', 2), W(1, 'or twelve', 1)];
  const cT = [W(2, "that's nine", 1), W(2, 'or eighteen', 1)];
  const dT = W(3, 'divides six', 1);
  return (
    <>
      <Note x={700} y={24} start={0} color={C.violet} size={52}>List the possible values</Note>
      {LROWS.map(([k, y]) => (
        <Rel key={k} x={110} y={y + 6} start={0} style={{ fontSize: 68, fontWeight: 700, fontStyle: 'italic', fontFamily: SERIF }}>{k}</Rel>
      ))}
      {[4, 12].map((n, i) => <NumChip key={n} x={210 + i * 150} y={130} v={n} start={aT[i]} hl={C.violet} />)}
      <Note x={760} y={142} start={W(1, 'divides')} size={50}>divides 12, multiple of 4</Note>
      {[9, 18].map((n, i) => <NumChip key={n} x={210 + i * 150} y={290} v={n} start={cT[i]} hl={C.violet} />)}
      <Note x={760} y={302} start={W(2, 'divides')} size={50}>divides 18, multiple of 9 = 3 × 3</Note>
      <Ex x={210} y={448} tex={'\\text{divides } 12 \\text{ and } 18 \\to \\text{divides } 6'} size={60} start={W(3, 'divides both')} />
      {[1, 2, 3, 6].map((n, i) => <NumChip key={n} x={210 + i * 150} y={570} v={n} start={dT + i * 8} hl={C.violet} />)}
    </>
  );
};

const GX = 320;
const GY = 300;
const CW = 220;
const CH = 170;
const A_ = [4, 12];
const C_ = [9, 18];
const VALS = [[1, 2], [2, 4]];
const B6 = [1, 2, 3, 6];
/** which divisors of 6 are alive in each box group: all (12,18), (4,18), (12,9), (4,9) */
const ALIVE = [B6, [3, 6], [2, 6], [6]];

const LabNum: React.FC<{ x: number; y: number; w: number; n: number; prime: string; color: string; start: number; extra: number; align: 'left' | 'center' | 'right' }> = ({ x, y, w, n, prime, color, start, extra, align }) => {
  const f = useCurrentFrame();
  return (
    <Rel x={x} y={y} start={start} style={{ width: w, display: 'flex', alignItems: 'center', justifyContent: align === 'right' ? 'flex-end' : 'center', gap: 12, fontSize: 56, fontWeight: 900, color: C.ink }}>
      <span>{n}</span>
      <span style={{ opacity: ease(f, extra, 10), display: 'flex', gap: 4 }}>
        {[0, 1].map((i) => <span key={i} style={{ width: 48, height: 48, borderRadius: '50%', background: color, color: '#fff', fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{prime}</span>)}
      </span>
    </Rel>
  );
};

const Grid: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const f = useCurrentFrame();
  const ph = [at(scene, 2, 0), W(3, 'bring one'), W(4, 'bring one'), W(5, 'must bring')];
  const tw = [W(1, 'two twos'), W(1, 'two threes')];
  const cellAt = (r: number, c: number): number => {
    if (r === 1 && c === 1) return W(2, 'all four', 1);
    if (r === 0 && c === 1) return W(3, 'two values');
    if (r === 1) return W(4, 'or six', 1);
    return W(5, 'only six');
  };
  const group = (r: number, c: number) => (r === 1 && c === 1 ? 0 : r === 0 && c === 1 ? 1 : r === 1 ? 2 : 3);
  const box = [2, 3, 4, 5].filter((l) => f >= at(scene, l, 0)).length - 1;
  const hl = (r: number, c: number) => group(r, c) === box && f < at(scene, 6, 0);
  /** all four are lit when a new box starts; the ones that fail dim on the voice */
  const dimOf = (n: number) => (box < 1 || ALIVE[box].includes(n) ? 0 : ease(f, ph[box], 10));
  const pf = at(scene, 6, 0);
  return (
    <>
      <Rel x={60} y={236} start={W(0, 'grid')} style={{ width: 200, textAlign: 'right', fontSize: 48, fontWeight: 800, color: C.muted }}>a \ c</Rel>
      {C_.map((v, c) => <LabNum key={v} x={GX + c * CW} y={226} w={CW} n={v} prime="3" color={P3} start={W(0, 'grid', 0, 3 + c * 3)} extra={tw[1]} align="center" />)}
      {A_.map((v, r) => <LabNum key={v} x={20} y={GY + r * CH + 60} w={270} n={v} prime="2" color={P2} start={W(0, 'grid', 0, 3 + r * 3)} extra={tw[0]} align="right" />)}
      <Rel x={430} y={130} start={W(1, 'thirty six')} style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 52, fontWeight: 900 }}>36 clue ✓</Rel>
      {A_.map((_, r) =>
        C_.map((_c, c) => {
          const t = cellAt(r, c);
          const shown = f >= t;
          const h = hl(r, c);
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: GX + c * CW + 3, top: GY + r * CH + 3, width: CW - 6, height: CH - 6, borderRadius: 16, background: h ? 'rgba(123,97,255,0.16)' : C.card, border: `4px solid ${h ? C.violet : C.line}`, opacity: ease(f, W(0, 'grid', 0, 2), 10), boxSizing: 'border-box' }}>
              {shown && <div style={{ position: 'absolute', left: 0, width: '100%', top: 46, lineHeight: 1, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.ink, transform: `scale(${pop(f, t, 30)})` }}>{VALS[r][c]}</div>}
            </div>
          );
        }),
      )}
      {/* right panel: the divisors of 6 */}
      <div style={{ opacity: 1 - ease(f, pf, 10) }}>
        <Note x={1000} y={190} start={W(0, 'values of b')} size={50} color={C.violet}>b divides 6</Note>
        {B6.map((n, i) => (
          <Rel key={n} x={1000 + i * 150} y={270} start={W(0, 'values of b')} style={{ background: C.card, border: `5px solid ${dimOf(n) > 0.5 ? C.line : P2}`, borderRadius: 18, padding: '2px 22px', fontSize: 60, fontWeight: 900, color: dimOf(n) > 0.5 ? '#b4bac8' : C.ink, minWidth: 126, textAlign: 'center' }}>{n}</Rel>
        ))}
        <Note x={1000} y={400} start={W(3, 'no three')} size={48} end={at(scene, 4, 0)}>4 has no 3</Note>
        <Note x={1000} y={400} start={W(4, 'no two')} size={48} end={at(scene, 5, 0)}>9 has no 2</Note>
        <Note x={1000} y={400} start={ph[3]} size={48}>b needs a 2 AND a 3</Note>
      </div>
      <Ex x={1000} y={330} tex={'1 + 2 + 2 + 4'} size={90} start={W(6, 'one')} end={W(6, 'in total')} />
      <Ex x={1000} y={330} tex={'1 + 2 + 2 + 4 = 9'} size={90} color={C.green} start={W(6, 'in total')} />
      <Rel x={280} y={690} start={W(7, 'pick the grid')} style={{ background: C.card, border: `6px solid ${C.violet}`, borderRadius: 28, padding: '12px 36px', fontSize: 50, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.09)' }}>
        Short lists → <span style={{ color: C.violet }}>grid</span>. Long lists → <span style={{ color: P2 }}>prime by prime</span>.
      </Rel>
      <Sequence from={lineEnd(scene, 6)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const TrapCard: React.FC<{ cx: number; cy: number; start: number; stamp: number; letter: string; val: string; tex: string; tex2?: { tex: string; start: number }; note: string; noteStart: number; noteEnd?: number; extra?: React.ReactNode }> = ({ cx, cy, start, stamp, letter, val, tex, tex2, note, noteStart, noteEnd, extra }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const s = pop(f, stamp, 30);
  return (
    <div style={{ position: 'absolute', left: cx - 440, top: cy - 125, width: 880, height: 250, background: C.card, border: `6px solid ${C.red}`, borderRadius: 32, boxShadow: '0 10px 36px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: 18, width: 66, height: 66, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 108, top: 8, fontSize: 64, fontWeight: 900, color: C.red }}>{val}</div>
      <Rel x={290} y={14} start={start + 6}><Tex tex={tex2 && f >= tex2.start ? tex2.tex : tex} size={56} /></Rel>
      {note && <Rel x={28} y={116} start={noteStart} end={noteEnd} style={{ fontSize: 48, fontWeight: 800, maxWidth: 780, whiteSpace: 'normal', lineHeight: 1.2 }}>{note}</Rel>}
      {extra}
      {s > 0 && <div style={{ position: 'absolute', right: 20, top: 16, width: 64, height: 64, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})` }}>✗</div>}
    </div>
  );
};

/** a line of tuples; struck = indices drawn in red with a line through them, lit = indices in green */
const Tup: React.FC<{ head: string; items: string[]; struck?: number[]; lit?: number[]; gap?: number }> = ({ head, items, struck = [], lit = [], gap }) => (
  <span style={{ fontSize: 48, fontWeight: 800 }}>
    {head}
    {items.map((t, i) => (
      <span key={i} style={{ marginLeft: gap ?? 14, color: struck.includes(i) ? C.red : lit.includes(i) ? C.green : C.ink, textDecoration: struck.includes(i) ? 'line-through' : 'none', textDecorationThickness: 5 }}>{t}</span>
    ))}
  </span>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  // choice order A..E = 3 6 9 12 27: red for A, B, D, E; C (i=2) is green
  const rt = [W(0, 'three', 0, -6), W(1, 'six', 0, -6), INF, W(3, 'twelve', 0, -6), W(4, 'twenty seven', 0, -6)];
  const pillS: React.CSSProperties = { display: 'inline-block', borderRadius: 999, padding: '0 22px', fontSize: 48, lineHeight: 1.25, fontWeight: 900 };
  return (
    <>
      <ChoiceRow cx={960} y={40} start={() => 0} scale={0.85} state={(i) => (i === 2 ? 'green' : f >= rt[i] ? 'red' : 'plain')} />
      <TrapCard cx={500} cy={370} start={rt[0]} stamp={W(0, 'and stopped')} letter="A" val="3" tex={'\\text{2s only}'} note="" noteStart={0}
        extra={<>
          <Rel x={28} y={116} start={W(0, 'counted')}><span style={{ ...pillS, background: P2, color: '#fff' }}>2s: 3 ways</span></Rel>
          <Rel x={330} y={116} start={W(0, 'and stopped')} end={W(0, 'three ways too')}><span style={{ ...pillS, border: `5px dashed ${P3}`, color: P3 }}>3s: ?</span></Rel>
          <Rel x={330} y={116} start={W(0, 'three ways too')}><span style={{ ...pillS, background: P3, color: '#fff' }}>3s: 3 ways too</span></Rel>
        </>} />
      <TrapCard cx={1420} cy={370} start={rt[1]} stamp={W(1, 'times two')} letter="B" val="6" tex={'3 \\times 2'} note="" noteStart={0}
        extra={<>
          <Rel x={28} y={106} start={W(1, 'from both')}><Tup head="3s in (a, b):" items={['(1,0)', '(0,1)']} gap={10} /></Rel>
          <Rel x={530} y={106} start={W(1, 'from both')} end={W(2, 'both')}><span style={{ ...pillS, border: `5px dashed ${C.red}`, color: C.red, padding: '0 14px' }}>both?</span></Rel>
          <Rel x={530} y={106} start={W(2, 'both')}><Tup head="" items={['(1,1)']} lit={[0]} gap={0} /></Rel>
          <Rel x={28} y={170} start={W(2, 'just one')} style={{ fontSize: 48, fontWeight: 800, color: C.green }}>(1, 1): the LCM has one 3 ✓</Rel>
        </>} />
      <TrapCard cx={500} cy={650} start={rt[3]} stamp={W(3, 'but then')} letter="D" val="12" tex={'3 \\times 4'} note="" noteStart={0}
        extra={<>
          <Rel x={28} y={106} start={W(3, 'lets')}><Tup head="3s in (a, b):" items={['(1,0)', '(0,1)', '(1,1)', '(0,0)']} struck={[3]} gap={10} /></Rel>
          <Rel x={28} y={170} start={W(3, 'no three')} style={{ fontSize: 48, fontWeight: 800, color: C.red }}>(0, 0): the LCM has no 3!</Rel>
        </>} />
      <TrapCard cx={1420} cy={650} start={rt[4]} stamp={W(4, 'added')} letter="E" val="27" tex={'3 \\times 3 \\times 3'} tex2={{ tex: '3 \\times 3 \\times \\cancel{\\textcolor{#ef4343}{3}}', start: W(5, 'already true') }} note="" noteStart={0}
        extra={<>
          <Rel x={28} y={106} start={W(4, 'thirty six')}><span style={{ fontSize: 48, fontWeight: 800 }}><span style={{ color: P2 }}>2s</span> × <span style={{ color: P3 }}>3s</span> × <span style={{ color: C.red }}>36 clue?</span></span></Rel>
          <Rel x={28} y={170} start={W(5, 'locked')} style={{ fontSize: 48, fontWeight: 800 }}>a has 2 2, c has 3 3: <span style={{ color: C.green }}>36 ✓</span></Rel>
        </>} />
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={50} w={1200} size={60} weight={900} color={C.violet} align="center" style={fadeUp(f, 0)}>Your turn!</Text>
      <Tri ox={480} pills={[{ text: '300', size: 52, show: wf(scene, 0, 'three hundred') }, { text: '450', size: 52, show: wf(scene, 0, 'four hundred fifty') }, { text: '180', size: 52, show: wf(scene, 1, 'one hundred eighty') }]} />
      <Badge x={1250} y={400} start={wf(scene, 1, 'how many')} color={C.violet} size={54}>How many (a, b, c)?</Badge>
    </>
  );
};

const P5 = '#f59e0b';

const VariantA: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const l5 = at(scene, 5, 0);
  const l6 = at(scene, 6, 0);
  const l7 = at(scene, 7, 0);
  const rows = (t0: number) => [t0, t0 + 16, t0 + 32];
  // twos: a locked with two; (b, c) = (1,0), (0,1), (1,1)
  const w2 = [[2, 1, 0], [2, 0, 1], [2, 1, 1]];
  const t2 = rows(W(3, 'with two', 1));
  // threes: c locked with two; (a, b)
  const w3 = [[1, 0, 2], [0, 1, 2], [1, 1, 2]];
  const t3 = rows(W(4, 'with two', 1));
  // fives: b locked with two; (a, c)
  const w5 = [[1, 2, 0], [0, 2, 1], [1, 2, 1]];
  const t5 = rows(W(5, 'with two', 1));
  const lock2 = W(3, 'locked');
  const lock3 = W(4, 'locked');
  const lock5 = W(5, 'locked');
  const lk = [W(6, 'everyone'), W(6, 'gets'), W(6, 'locked')];
  const twos = f >= l3 && f < l4;
  const threes = f >= l4 && f < l5;
  const fives = f >= l5 && f < l6;
  const lockChips = (s: number) => [0, 1].map((slot) => ({ slot, s: s + slot * 10 }));
  const nodes2: Partial<Record<K, NodeS>> = {
    a: { text: 'a', chips: lockChips(W(3, 'a is locked')), lock: lock2 },
    b: { text: 'b', dashed: [{ slot: 0, s: W(3, 'picky'), e: t2[0] }], chips: wayChips(w2, t2, 1) },
    c: { text: 'c', dashed: [{ slot: 0, s: W(3, 'picky'), e: t2[0] }], chips: wayChips(w2, t2, 2) },
  };
  const nodes3: Partial<Record<K, NodeS>> = {
    a: { text: 'a', dashed: [{ slot: 0, s: W(4, 'picky'), e: t3[0] }], chips: wayChips(w3, t3, 0) },
    b: { text: 'b', dashed: [{ slot: 0, s: W(4, 'picky'), e: t3[0] }], chips: wayChips(w3, t3, 1) },
    c: { text: 'c', chips: lockChips(W(4, 'c is locked')), lock: lock3 },
  };
  const nodes5: Partial<Record<K, NodeS>> = {
    a: { text: 'a', dashed: [{ slot: 0, s: W(5, 'picky'), e: t5[0] }], chips: wayChips(w5, t5, 0) },
    b: { text: 'b', chips: lockChips(W(5, 'b is locked')), lock: lock5 },
    c: { text: 'c', dashed: [{ slot: 0, s: W(5, 'picky'), e: t5[0] }], chips: wayChips(w5, t5, 2) },
  };
  const nodesF: Partial<Record<K, NodeS>> = {
    a: { text: 'a', lock: lk[0], tag: { t: '2s', s: lk[0], color: P2 } },
    b: { text: 'b', lock: lk[2], tag: { t: '5s', s: lk[2], color: P5 } },
    c: { text: 'c', lock: lk[1], tag: { t: '3s', s: lk[1], color: P3 } },
  };
  const tFin = W(6, 'twenty seven');
  const tq = W(5, 'three ways', 0, 12);
  return (
    <>
      {f < l3 && <Tri nodes={{ a: { text: 'a' }, b: { text: 'b' }, c: { text: 'c' } }} pills={[{ text: '300', size: 52 }, { text: '450', size: 52 }, { text: '180', size: 52 }]} />}
      {twos && (
        <Tri color={P2} label="2" nodes={nodes2} pills={[
          { chips: 2, small: '300', st: es(f, lock2) },
          { chips: 1, small: '450', st: es(f, t2[0]), glow: W(3, 'picky'), tag: { t: 'picky', s: W(3, 'picky'), color: P2 } },
          { chips: 2, small: '180', st: es(f, lock2) },
        ]} />
      )}
      {threes && (
        <Tri color={P3} label="3" nodes={nodes3} pills={[
          { chips: 1, small: '300', st: es(f, t3[0]), glow: W(4, 'picky'), tag: { t: 'picky', s: W(4, 'picky'), color: P3 } },
          { chips: 2, small: '450', st: es(f, lock3) },
          { chips: 2, small: '180', st: es(f, lock3) },
        ]} />
      )}
      {fives && (
        <Tri color={P5} label="5" nodes={nodes5} pills={[
          { chips: 2, small: '300', st: es(f, lock5) },
          { chips: 2, small: '450', st: es(f, lock5) },
          { chips: 1, small: '180', st: es(f, t5[0]), glow: W(5, 'picky'), tag: { t: 'picky', s: W(5, 'picky'), color: P5 } },
        ]} />
      )}
      {f >= l6 && <Tri nodes={nodesF} pills={[{ text: '300', size: 52 }, { text: '450', size: 52 }, { text: '180', size: 52 }]} />}
      <Ex x={1000} y={170} tex={'300 = 2^{2} \\cdot 3 \\cdot 5^{2}'} size={68} start={W(0, 'three hundred')} end={l3} />
      <Ex x={1000} y={290} tex={'450 = 2 \\cdot 3^{2} \\cdot 5^{2}'} size={68} start={W(1, 'four hundred fifty')} end={l3} />
      <Ex x={1000} y={410} tex={'180 = 2^{2} \\cdot 3^{2} \\cdot 5'} size={68} start={W(2, 'one hundred eighty')} end={l3} />
      <Note x={1000} y={130} start={W(3, 'picky')} end={l4} color={P2}>b and c: at most one 2</Note>
      <Note x={1000} y={200} start={W(3, 'a is locked')} end={l4} color={P2}>a: two 2s, locked</Note>
      <Ways x={1010} y={262} color={P2} rows={w2} starts={t2} hs={t2[0] - 6} end={l4} cols={[1, 2]} />
      <Note x={1000} y={130} start={W(4, 'picky')} end={l5} color={P3}>a and b: at most one 3</Note>
      <Note x={1000} y={200} start={W(4, 'c is locked')} end={l5} color={P3}>c: two 3s, locked</Note>
      <Ways x={1010} y={262} color={P3} rows={w3} starts={t3} hs={t3[0] - 6} end={l5} cols={[0, 1]} />
      <Note x={1000} y={130} start={W(5, 'picky')} end={l6} color={P5}>a and c: at most one 5</Note>
      <Note x={1000} y={200} start={W(5, 'b is locked')} end={l6} color={P5}>b: two 5s, locked</Note>
      <Ways x={1010} y={262} color={P5} rows={w5} starts={t5} hs={t5[0] - 6} end={l6} cols={[0, 2]} />
      <Badge x={1400} y={300} start={W(3, 'three ways')} color={P2} size={48}>2s: 3 ways</Badge>
      <Badge x={1400} y={400} start={W(4, 'three ways')} color={P3} size={48}>3s: 3 ways</Badge>
      <Badge x={1400} y={500} start={W(5, 'three ways')} color={P5} size={48}>5s: 3 ways</Badge>
      <Ex x={1000} y={625} tex={'3 \\times 3 \\times 3 =\\ ?'} size={90} start={tq} end={tFin} />
      <Ex x={1000} y={625} tex={'3 \\times 3 \\times 3 = 27'} size={90} color={C.green} start={tFin} />
      {[['2s', P2], ['3s', P3], ['5s', P5]].map(([t, c], i) => (
        <Badge key={t} x={1000 + i * 190} y={750} start={W(7, 'three primes') + i * 10} color={c} size={48}>{t}</Badge>
      ))}
      <Sequence from={lineEnd(scene, 6)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1500} y={600} start={lineEnd(scene, 6)} seed={5} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const f = useCurrentFrame();
  const fig = 1 - ease(f, at(scene, 2, 0.02), 10);
  const l1 = f >= at(scene, 1, 0);
  return (
    <>
      <div style={{ opacity: fig }}>
        <Tri nodes={{ a: { text: 'a', lock: W(0, 'locked'), dim: l1 && f >= W(1, 'the other two') }, b: { text: 'b', pulse: l1 ? W(1, 'the other two') : undefined }, c: { text: 'c', pulse: l1 ? W(1, 'the other two', 0, 12) : undefined } }} pills={
          [{ text: 'more', size: 46 }, { text: 'fewer', size: 46, glow: W(0, 'fewer'), st: l1 && f >= W(1, 'just one') ? 'green' : 'off' }, { text: 'more', size: 46 }]
        } />
        {!l1 && <Note x={1000} y={260} start={W(0, 'if one clue')} color={C.violet} size={56}>Fewer in one clue?</Note>}
        {!l1 && <Note x={1000} y={360} start={W(0, 'the number outside')} size={52}>The number outside it is locked.</Note>}
        {l1 && <Note x={1000} y={200} start={W(1, 'three ways')} size={56} color={C.violet}>The other two: 3 ways</Note>}
        {l1 && <Note x={1000} y={300} start={W(1, 'one the other', 0, 0, 1)} size={56}>one, the other, or both</Note>}
        {l1 && <Ex x={1000} y={450} tex={'3 \\times 3'} size={110} color={C.green} start={W(1, 'or both')} />}
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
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
  'sol1-threes': Threes,
  'sol1-answer': Answer1,
  'sol2-lists': Lists,
  'sol2-grid': Grid,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(5, true),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Fill the Corners" + the clue triangle with "?" nodes and pills 12/18/36. No padlock, no chips, no answer.
const TP: Record<K, [number, number]> = { a: [360, 150], b: [130, 520], c: [590, 520] };
const TPILL: [number, number][] = [[245, 335], [360, 520], [475, 335]];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Fill the', <span key="c" style={{ color: C.red }}>Corners</span>]}>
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
      {['12', '18', '36'].map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: TPILL[i][0], top: TPILL[i][1], transform: 'translate(-50%,-50%)', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 999, padding: '2px 24px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</div>
      ))}
    </div>
  </ThumbFrame>
);

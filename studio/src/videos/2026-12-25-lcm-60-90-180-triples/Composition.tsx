import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import type { Timeline } from '../../lib/Explainer';

export const SLUG = '2026-12-25-lcm-60-90-180-triples';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const P2 = '#0cc281';
const P3 = '#7b61ff';
const P5 = '#f59e0b';
const OFF = '#cfd4e0';
const CHOICES = ['27', '36', '48', '64', '81'];
const SERIF = 'Georgia, "Times New Roman", serif';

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
const Q1 = EQ('60', '90', '180');
const Q2 = EQ('36', '12', '36');

const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; texSize: number; m?: number[]; start: number; eqs?: [string, string, string]; n?: string }> = ({ x, y, w, size, texSize, m = [], start, eqs = Q1, n = 'satisfy' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div>
        How many <Mark on={m[0] ?? 99999}>ordered triples (a, b, c)</Mark> of <Mark on={m[1] ?? 99999}>positive integers</Mark> {n}
      </div>
      <div style={{ marginTop: 6, whiteSpace: 'nowrap' }}>
        {eqs.map((e, i) => (
          <div key={i} style={{ textAlign: 'center' }}>
            <Mark on={m[2 + i] ?? 99999}>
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
const SLOTS: Record<K, [number, number][]> = { a: [[590, 190], [660, 190]], b: [[185, 800], [255, 800]], c: [[705, 800], [775, 800]] };
const PILL_AT: [number, number][] = [[350, 460], [480, 690], [610, 460]];
const SMALL_AT: [number, number][] = [[-150, 0], [0, -80], [150, 0]];
const TAG_AT: [number, number][] = [[-120, -62], [0, 62], [120, -62]];
const LOCK_AT: Record<K, [number, number]> = { a: [-72, -64], b: [-72, -64], c: [72, -64] };
const RAD = 75;
type ES = 'off' | 'green' | 'red';
const ECOL: Record<ES, string> = { off: OFF, green: C.green, red: C.red };
const EDGES: [K, K][] = [['a', 'b'], ['b', 'c'], ['c', 'a']];

type ChipS = { slot: number; s: number; e?: number; bad?: boolean };
type TagS = { t: string; s: number; color?: string };
type NodeS = { text?: string; chips?: ChipS[]; dashed?: { slot: number; s: number; e?: number }[]; lock?: number; tag?: TagS; cross?: number; pulse?: number; dim?: boolean; letterBadge?: boolean };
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
            <div style={{ position: 'absolute', left: px, top: py, minWidth: 130, height: 70, transform: `translate(-50%, -50%) scale(${pulseOf(f, p.pulse)})`, whiteSpace: 'nowrap', background: C.card, border: `6px solid ${glow && st === 'off' ? color : col}`, boxShadow: glow ? `0 0 0 10px ${color}44` : undefined, color: st === 'red' ? C.red : st === 'green' ? '#12994f' : C.ink, borderRadius: 999, padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: p.size ?? 46, fontWeight: 900, opacity: p.show === undefined ? 1 : ease(f, p.show, 8), boxSizing: 'border-box' }}>
              {cnt > 0 ? range(cnt).map((j) => <div key={j} style={{ width: 38, height: 38, borderRadius: '50%', background: color, color: '#fff', fontSize: 28, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{label}</div>) : p.text}
              {st === 'green' && cnt > 0 && <span style={{ fontSize: 36 }}>✓</span>}
            </div>
            {p.small && <div style={{ position: 'absolute', left: px + SMALL_AT[i][0] - 70, width: 140, textAlign: 'center', top: py + SMALL_AT[i][1] - 26, fontSize: 48, fontWeight: 900, color: C.muted }}>{p.small}</div>}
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

/** Pill states for a prime scene: three green/red flags -> ES */
const es = (f: number, t: number): ES => (f >= t ? 'green' : 'off');

/** Table of "ways" (counts for a, b, c), rows revealed one by one. */
const Ways: React.FC<{ x: number; y: number; color: string; rows: number[][]; starts: number[]; hs: number; end?: number }> = ({ x, y, color, rows, starts, hs, end }) => {
  const f = useCurrentFrame();
  const out = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <div style={{ opacity: out }}>
      {KEYS.map((k, j) => (
        <Rel key={k} x={x + j * 130} y={y} start={hs} style={{ width: 110, textAlign: 'center', fontSize: 60, fontWeight: 700, fontStyle: 'italic', fontFamily: SERIF }}>
          {k}
        </Rel>
      ))}
      {rows.map((r, i) =>
        r.map((v, j) => (
          <Rel key={`${i}-${j}`} x={x + j * 130} y={y + 80 + i * 86} start={starts[i]} style={{ width: 110, height: 70, borderRadius: 16, background: `${color}22`, border: `4px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>
            {v}
          </Rel>
        )),
      )}
    </div>
  );
};

/** Chip windows for a list of ways: counts[w][k] chips on node k (slots filled in order) during way w. */
const wayChips = (ways: number[][], times: number[], k: number, skip = 0): ChipS[] => {
  const out: ChipS[] = [];
  ways.forEach((w, i) => {
    for (let j = skip; j < w[k]; j++) out.push({ slot: j, s: times[i], e: i < ways.length - 1 ? times[i + 1] : undefined });
  });
  return out;
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = at(scene, 1, 0.2);
  return (
    <>
      <Tri ox={480} lcmTag nodes={{ a: { pulse: p }, b: { pulse: p + 30 }, c: { pulse: p + 60 } }} pills={[{ text: '60' }, { text: '90' }, { text: '180' }].map((x) => ({ ...x, size: 52 }))} />
      <div style={{ position: 'absolute', left: 1330, top: 380, ...fadeUp(f, at(scene, 1, 0.08)) }}>
        <span style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>multiple of 4 = ?</span>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = (i: number): CS => (f >= at(scene, 3, 0.1 + i * 0.17) && f < at(scene, 3, 0.1 + (i + 1) * 0.17) + 20 ? 'lit' : 'plain');
  const g = (t: number) => ({ glow: t });
  return (
    <>
      <PromptCard x={60} y={130} w={1200} size={52} texSize={60} start={0} m={[at(scene, 0, 0.4), at(scene, 0, 0.7), at(scene, 1, 0.05), at(scene, 1, 0.5), at(scene, 2, 0.1)]} />
      <Tri s={0.58} ox={1370} oy={130} pills={[{ text: '60', size: 52, ...(f >= at(scene, 1, 0.05) ? g(0) : {}), st: f >= at(scene, 1, 0.05) ? 'green' : 'off' }, { text: '90', size: 52, st: f >= at(scene, 1, 0.5) ? 'green' : 'off' }, { text: '180', size: 52, st: f >= at(scene, 2, 0.1) ? 'green' : 'off' }]} />
      <ChoiceRow cx={960} y={650} start={(i) => at(scene, 3, 0.05 + i * 0.1)} scale={1.2} state={lit} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ticks = [0, 1, 2].map((i) => f >= at(scene, 1, 0.1 + i * 0.12));
  return (
    <>
      <Ex x={90} y={150} tex={'\\operatorname{lcm}(4, 6) = 12'} size={80} start={at(scene, 0, 0.1)} />
      <Ex x={90} y={300} tex={'\\text{multiples of } 4:\\ 4,\\ 8,\\ \\textcolor{#7b61ff}{12}'} size={52} start={at(scene, 0, 0.35)} />
      <Ex x={90} y={400} tex={'\\text{multiples of } 6:\\ 6,\\ \\textcolor{#7b61ff}{12}'} size={52} start={at(scene, 0, 0.6)} />
      {Q1.map((q, i) => (
        <Rel key={i} x={1010} y={190 + i * 120} start={at(scene, 1, 0.05 + i * 0.12)} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ width: 68, height: 68, borderRadius: 14, border: `6px solid ${ticks[i] ? C.green : C.muted}`, background: ticks[i] ? 'rgba(33,196,93,0.15)' : C.card, color: C.green, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>{ticks[i] ? '✓' : ''}</div>
          <Tex tex={q} size={56} />
        </Rel>
      ))}
      <Badge x={1010} y={600} start={at(scene, 1, 0.6)} color={C.violet} size={54}>How many (a, b, c)?</Badge>
    </>
  );
};

const makePause = (seconds: number, variant: boolean): SceneComponent => ({ scene }) => (
  <>
    {!variant ? (
      <>
        <PromptCard x={60} y={130} w={1100} size={46} texSize={52} start={4} />
        <ChoiceRow cx={610} y={640} start={() => 6} scale={0.9} />
      </>
    ) : (
      <>
        <PromptCard x={120} y={130} w={1160} size={50} texSize={56} start={4} eqs={Q2} n="have" />
      </>
    )}
    <Countdown scene={scene} seconds={seconds} x={1560} y={490} tick={TICK} />
  </>
);

const Chips: React.FC<{ x: number; y: number; items: [string, string][]; start: number; gap?: number; r?: number }> = ({ x, y, items, start, gap = 64, r = 28 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map(([l, c], i) => (
        <Dot key={i} x={x + i * gap} y={y} r={r} color={c} label={l} p={pop(f, start + i * 5, 30)} />
      ))}
    </>
  );
};
const FAC = (n: number): [string, string][] => {
  const o: [string, string][] = [];
  [[2, P2], [3, P3], [5, P5]].forEach(([p, c]) => {
    let m = n;
    while (m % (p as number) === 0) { o.push([String(p), c as string]); m /= p as number; }
  });
  return o;
};
const COLX = [1250, 1410, 1570];
const Factor: React.FC<{ y: number; n: number; start: number }> = ({ y, n, start }) => {
  const f = useCurrentFrame();
  const groups = [2, 3, 5].map((p) => FAC(n).filter(([l]) => l === String(p)));
  return (
    <>
      <Ex x={950} y={y - 34} tex={`${n} =`} size={64} start={start} />
      {groups.map((g, gi) => g.map((it, i) => <Dot key={`${gi}-${i}`} x={COLX[gi] + i * 62} y={y} color={it[1]} label={it[0]} p={pop(f, start + 8 + gi * 5 + i * 4, 30)} />))}
    </>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hs = at(scene, 3, 0.6);
  return (
    <>
      <Tri pills={[{ text: '60', size: 52, st: 'green' }, { text: '90', size: 52, st: 'green' }, { text: '180', size: 52, st: 'green' }]} />
      <Note x={950} y={90} start={at(scene, 0, 0.2)} color={C.violet} size={56}>Break each clue into primes</Note>
      {[0, 1, 2].map((i) => (
        <Rel key={i} x={COLX[i] - 40} y={190} start={hs + i * 6} style={{ width: 150, textAlign: 'center', fontSize: 56, fontWeight: 900, color: [P2, P3, P5][i] }}>{['2s', '3s', '5s'][i]}</Rel>
      ))}
      <Factor y={300} n={60} start={at(scene, 1, 0.05)} />
      <Factor y={400} n={90} start={at(scene, 1, 0.5)} />
      <Factor y={500} n={180} start={at(scene, 2, 0.1)} />
      <div style={{ opacity: ease(f, at(scene, 3, 0.1), 12) }}>
        <Dot x={1010} y={680} color={P2} label="2" p={1} />
        <Dot x={1074} y={680} color={P2} label="2" p={1} />
        <Rel x={1130} y={645} start={at(scene, 3, 0.1)} style={{ fontSize: 56, fontWeight: 900 }}>vs</Rel>
        <Dot x={1250} y={680} color={P2} label="2" p={1} />
        <Rel x={1305} y={645} start={at(scene, 3, 0.3)} style={{ fontSize: 56, fontWeight: 900 }}>→ LCM keeps</Rel>
        <Dot x={1730} y={680} color={P2} label="2" p={pop(f, at(scene, 3, 0.35), 30)} />
        <Dot x={1794} y={680} color={P2} label="2" p={pop(f, at(scene, 3, 0.4), 30)} />
      </div>
    </>
  );
};

const Twos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const ways = [[2, 1, 0], [2, 0, 1], [2, 1, 1]];
  const wt = [T(5, 0.12), T(5, 0.38), T(5, 0.62)];
  const abG = es(f, T(2, 0.78));
  const caG = es(f, T(4, 0.3));
  const bcG = es(f, wt[0]);
  const nodes: Partial<Record<K, NodeS>> = {
    a: { text: 'a', chips: [{ slot: 0, s: T(2, 0.45) }, { slot: 1, s: T(2, 0.62) }], lock: T(2, 0.78), tag: { t: 'multiple of 4', s: T(3, 0.5), color: C.violet } },
    b: { text: 'b', dashed: [{ slot: 0, s: T(1, 0.1), e: wt[0] }], chips: [{ slot: 1, s: T(1, 0.55), e: T(1, 0.9), bad: true }, ...wayChips(ways, wt, 1)], cross: f < wt[0] ? T(2, 0.2) : undefined },
    c: { text: 'c', dashed: [{ slot: 0, s: T(1, 0.1), e: wt[0] }], chips: wayChips(ways, wt, 2) },
  };
  const nf = T(5, 0);
  return (
    <>
      <Tri color={P2} label="2" nodes={nodes} pills={[
        { chips: 2, small: '60', st: abG, glow: T(2, 0.05) },
        { chips: 1, small: '90', st: bcG, glow: T(0, 0.3), tag: { t: 'picky', s: T(0, 0.35), color: P2 } },
        { chips: 2, small: '180', st: caG },
      ]} />
      <Note y={140} start={T(0, 0.3)} end={nf}>Pickiest clue: 90, one 2</Note>
      <Note y={230} start={T(1, 0.1)} end={nf}>b and c: at most one 2</Note>
      <Note y={320} start={T(2, 0.1)} end={nf} color={P2}>60 needs two 2s. Not b, so a!</Note>
      <Ex x={990} y={420} tex={'2 \\times 2 = 4'} size={100} color={P2} start={T(3, 0.25)} end={nf} />
      <Note y={560} start={T(3, 0.6)} end={nf} color={C.violet}>Did you guess a?</Note>
      <Ways x={1010} y={150} color={P2} rows={ways} starts={wt} hs={wt[0] - 6} />
      <Badge x={1010} y={600} start={T(5, 0.82)} color={P2}>2s: 3 ways</Badge>
    </>
  );
};

const Threes: SceneComponent = ({ scene }) => {
  const T = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const ways = [[1, 0, 2], [0, 1, 2], [1, 1, 2]];
  const wt = [T(2, 0.1), T(2, 0.34), T(2, 0.58)];
  const nodes: Partial<Record<K, NodeS>> = {
    a: { text: 'a', dashed: [{ slot: 0, s: T(0, 0.6), e: wt[0] }], chips: wayChips(ways, wt, 0) },
    b: { text: 'b', dashed: [{ slot: 0, s: T(0, 0.6), e: wt[0] }], chips: wayChips(ways, wt, 1), cross: f < wt[0] ? T(1, 0.2) : undefined },
    c: { text: 'c', chips: [{ slot: 0, s: T(1, 0.4) }, { slot: 1, s: T(1, 0.55) }], lock: T(1, 0.7) },
  };
  const nf = T(2, 0);
  return (
    <>
      <Tri color={P3} label="3" nodes={nodes} pills={[
        { chips: 1, small: '60', st: es(f, wt[0]), glow: T(0, 0.3), tag: { t: 'picky', s: T(0, 0.35), color: P3 } },
        { chips: 2, small: '90', st: es(f, T(1, 0.75)), glow: T(1, 0.05) },
        { chips: 2, small: '180', st: es(f, T(1, 0.75)) },
      ]} />
      <Note y={140} start={T(0, 0.1)} end={nf}>Pickiest clue: 60, one 3</Note>
      <Note y={230} start={T(0, 0.6)} end={nf}>a and b: at most one 3</Note>
      <Note y={340} start={T(1, 0.15)} end={nf} color={P3}>90 needs two 3s. Not b, so c!</Note>
      <Ways x={1010} y={150} color={P3} rows={ways} starts={wt} hs={wt[0] - 6} />
      <Badge x={1000} y={600} start={T(2, 0.82)} color={P2}>2s: 3 ways</Badge>
      <Badge x={1000} y={700} start={T(2, 0.85)} color={P3}>3s: 3 ways</Badge>
    </>
  );
};

const Fives: SceneComponent = ({ scene }) => {
  const T = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const ways = [[1, 1, 1], [0, 1, 1], [1, 0, 1], [1, 1, 0]];
  const wt = [T(2, 0.05), T(2, 0.3), T(2, 0.5), T(2, 0.7)];
  const bad = f >= T(1, 0.4) && f < T(2, 0);
  const nodes: Partial<Record<K, NodeS>> = {
    a: { text: 'a', chips: wayChips(ways, wt, 0), tag: f >= T(1, 0.1) && f < T(2, 0) ? { t: 'no 5', s: T(1, 0.1), color: C.red } : undefined },
    b: { text: 'b', chips: wayChips(ways, wt, 1), tag: f >= T(1, 0.1) && f < T(2, 0) ? { t: 'no 5', s: T(1, 0.1), color: C.red } : undefined },
    c: { text: 'c', chips: wayChips(ways, wt, 2) },
  };
  const nf = T(2, 0);
  return (
    <>
      <Tri color={P5} label="5" nodes={nodes} pills={[
        bad ? { text: 'no 5 ✗', small: '60', st: 'red' } : { chips: 1, small: '60', st: es(f, wt[0]), pulse: T(0, 0.3) },
        { chips: 1, small: '90', st: es(f, wt[0]), pulse: T(0, 0.3) },
        { chips: 1, small: '180', st: es(f, wt[0]), pulse: T(0, 0.3) },
      ]} />
      <Note y={160} start={T(0, 0.3)} end={nf} color={P5}>All three clues: one 5</Note>
      <Note y={250} start={T(0, 0.7)} end={nf}>Nobody is locked</Note>
      <Note y={380} start={T(1, 0.2)} end={nf} color={C.red}>a and b both without 5?</Note>
      <Note y={470} start={T(1, 0.5)} end={nf} color={C.red}>Then lcm(a, b) has no 5!</Note>
      <Ways x={1010} y={130} color={P5} rows={ways} starts={wt} hs={wt[0] - 6} />
      <Ex x={1010} y={600} tex={'1 + 3 = 4'} size={80} color={P5} start={T(2, 0.82)} />
      <Badge x={1010} y={710} start={T(2, 0.88)} color={P5}>5s: 4 ways</Badge>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const T = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const fade = 1 - ease(f, T(2, 0), 10);
  const g = ease(f, T(2, 0.1), 12);
  const chk = (i: number) => f >= T(2, 0.5 + i * 0.15);
  return (
    <>
      <div style={{ opacity: fade }}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 150, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30 }}>
          {[['2s: 3 ways', P2], ['3s: 3 ways', P3], ['5s: 4 ways', P5]].map(([t, c], i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
              {i > 0 && <Tex tex={'\\times'} size={96} />}
              <Badge2 start={T(0, 0.25 + i * 0.22)} color={c}>{t}</Badge2>
            </div>
          ))}
        </div>
        <Ex x={500} y={330} tex={'3 \\times 3 \\times 4 = 36'} size={130} color={C.green} start={T(1, 0.3)} />
        <Rel x={760} y={640} start={T(1, 0.55)} style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: 84, fontWeight: 900 }}>36 · B</Rel>
      </div>
      <div style={{ opacity: g }}>
        <Tri nodes={{ a: { text: '12' }, b: { text: '30' }, c: { text: '45' } }} pills={[{ text: '60', size: 52, st: chk(0) ? 'green' : 'off' }, { text: '90', size: 52, st: chk(1) ? 'green' : 'off' }, { text: '180', size: 52, st: chk(2) ? 'green' : 'off' }]} />
        {[12, 30, 45].map((n, i) => (
          <Factor key={n} y={170 + i * 90} n={n} start={T(2, 0.1 + i * 0.1)} />
        ))}
        {[['12', '30', '60'], ['30', '45', '90'], ['45', '12', '180']].map(([x, y, z], i) => (
          <Ex key={i} x={950} y={440 + i * 100} tex={`\\operatorname{lcm}(${x}, ${y}) = ${z}\\ \\textcolor{#21c45d}{\\checkmark}`} size={60} start={T(2, 0.5 + i * 0.15)} />
        ))}
      </div>
      <Sequence from={T(1, 1)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={960} y={500} start={T(1, 1)} seed={11} />
    </>
  );
};

const Badge2: React.FC<{ start: number; color: string; children: React.ReactNode }> = ({ start, color, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return <div style={{ transform: `scale(${s})`, background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>;
};

const NumChip: React.FC<{ x: number; y: number; v: number; start: number; dim?: number; hl?: string }> = ({ x, y, v, start, dim, hl }) => {
  const f = useCurrentFrame();
  const d = dim === undefined ? 0 : ease(f, dim, 10);
  return (
    <Rel x={x} y={y} start={start} style={{ background: C.card, border: `5px solid ${hl ?? C.line}`, borderRadius: 18, padding: '2px 22px', fontSize: 60, fontWeight: 900, opacity: 1 - 0.7 * d, minWidth: 90, textAlign: 'center' }}>
      {v}
    </Rel>
  );
};

const Lists: SceneComponent = ({ scene }) => {
  const T = (i: number, t = 0) => at(scene, i, t);
  const L: [string, number[], number, number, string][] = [
    ['a', [4, 12, 20, 60], 130, 1, 'divides 60, multiple of 4'],
    ['c', [9, 18, 45, 90], 290, 2, 'divides 90, multiple of 9 = 3 × 3'],
  ];
  return (
    <>
      <Note x={700} y={24} start={T(0, 0.2)} color={C.violet} size={52}>List the possible values</Note>
      {L.map(([k, nums, y, li, why]) => (
        <div key={k}>
          <Rel x={110} y={y + 6} start={T(0, 0.45)} style={{ fontSize: 68, fontWeight: 700, fontStyle: 'italic', fontFamily: SERIF }}>{k}</Rel>
          {nums.map((n, i) => <NumChip key={n} x={210 + i * 150} y={y} v={n} start={T(li, 0.55 + i * 0.1)} hl={C.violet} />)}
          <Note x={860} y={y + 12} start={T(li, 0.15)} size={50}>{why}</Note>
        </div>
      ))}
      <Rel x={110} y={456} start={T(0, 0.45)} style={{ fontSize: 68, fontWeight: 700, fontStyle: 'italic', fontFamily: SERIF }}>b</Rel>
      <Ex x={210} y={448} tex={'60 \\text{ and } 90 \\to 30 = 2 \\cdot 3 \\cdot 5'} size={60} start={T(3, 0.1)} />
      {[1, 2, 3, 5, 6, 10, 15, 30].map((n, i) => <NumChip key={n} x={210 + i * 150} y={570} v={n} start={T(3, 0.4 + i * 0.07)} hl={C.violet} />)}
      <Badge x={210} y={700} start={T(3, 0.85)} color={C.violet} size={52}>8 divisors</Badge>
    </>
  );
};

const GX = 280;
const GY = 260;
const CW = 170;
const CH = 110;
const A_ = [4, 12, 20, 60];
const C_ = [9, 18, 45, 90];
const VALS = [[0, 0, 1, 2], [0, 0, 2, 4], [1, 2, 2, 4], [2, 4, 4, 8]];
const GCH: Record<string, [number, string][]> = {
  '0,2': [[2, P2], [3, P3], [5, P5]], '0,3': [[3, P3], [5, P5]], '1,2': [[2, P2], [5, P5]], '1,3': [[5, P5]],
  '2,0': [[2, P2], [3, P3], [5, P5]], '2,1': [[3, P3], [5, P5]], '3,0': [[2, P2], [5, P5]], '3,1': [[5, P5]], '3,2': [[2, P2]],
  '2,3': [[3, P3]], '2,2': [[2, P2], [3, P3]], '3,3': [],
};

const Grid: SceneComponent = ({ scene }) => {
  const T = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  // when each cell shows its value
  const cellAt = (r: number, c: number): number => {
    if (r === 3 && c === 3) return T(1, 0.3);
    if (r === 2 && c === 3) return T(2, 0.4);
    if (r === 2 && c === 2) return T(3, 0.4);
    if (r < 2 && c < 2) return T(4, 0.3);
    const order = [[0, 2], [0, 3], [1, 2], [1, 3], [2, 0], [2, 1], [3, 0], [3, 1], [3, 2]];
    const k = order.findIndex(([a, b]) => a === r && b === c);
    return T(5, 0.04 + k * 0.05);
  };
  const hl = (r: number, c: number) => (r === 3 && c === 3 && f >= T(1, 0.05) && f < T(2, 0)) || (r === 2 && c === 3 && f >= T(2, 0.05) && f < T(3, 0)) || (r === 2 && c === 2 && f >= T(3, 0.05) && f < T(4, 0));
  const divs = [1, 2, 3, 5, 6, 10, 15, 30];
  const dimAt = (n: number) => (n % 3 !== 0 ? T(2, 0.45) : n % 2 !== 0 ? T(3, 0.45) : undefined);
  const dimAt2 = (n: number) => (n % 3 !== 0 ? T(2, 0.45) : n % 2 !== 0 ? T(3, 0.45) : undefined);
  void dimAt2;
  const pf = T(4, 0);
  const rows = [3, 6, 9, 18];
  return (
    <>
      <Rel x={90} y={180} start={T(0, 0.3)} style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>a \ c</Rel>
      {C_.map((v, c) => <Rel key={v} x={GX + c * CW} y={180} start={T(0, 0.3 + c * 0.05)} style={{ width: CW, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.violet }}>{v}</Rel>)}
      {A_.map((v, r) => <Rel key={v} x={60} y={GY + r * CH + 24} start={T(0, 0.3 + r * 0.05)} style={{ width: 200, textAlign: 'right', fontSize: 56, fontWeight: 900, color: P2 }}>{v}</Rel>)}
      <Rel x={1000} y={180} start={T(0, 0.5)} style={{ width: 140, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>row</Rel>
      {A_.map((_, r) =>
        C_.map((_, c) => {
          const t = cellAt(r, c);
          const zero = r < 2 && c < 2;
          const shown = f >= t;
          const ch = GCH[`${r},${c}`] ?? [];
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: GX + c * CW + 3, top: GY + r * CH + 3, width: CW - 6, height: CH - 6, borderRadius: 16, background: zero && shown ? 'rgba(239,67,67,0.14)' : hl(r, c) ? 'rgba(245,158,11,0.22)' : C.card, border: `4px solid ${hl(r, c) ? P5 : zero && shown ? C.red : C.line}`, opacity: ease(f, T(0, 0.35), 10), boxSizing: 'border-box' }}>
              {shown && (
                <>
                  <div style={{ position: 'absolute', left: 0, width: '100%', top: 4, display: 'flex', justifyContent: 'center', gap: 6 }}>
                    {ch.map(([l, col], i) => <div key={i} style={{ width: 28, height: 28, borderRadius: '50%', background: col, color: '#fff', fontSize: 20, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{l}</div>)}
                  </div>
                  <div style={{ position: 'absolute', left: 0, width: '100%', top: ch.length ? 38 : 22, lineHeight: 1, textAlign: 'center', fontSize: 56, fontWeight: 900, color: zero ? C.red : C.ink, transform: `scale(${pop(f, t, 30)})` }}>{VALS[r][c]}</div>
                </>
              )}
            </div>
          );
        }),
      )}
      {rows.map((v, r) => <Rel key={v} x={1000} y={GY + r * CH + 22} start={T(5, 0.62 + r * 0.05)} style={{ width: 140, textAlign: 'center', fontSize: 60, fontWeight: 900, color: C.green }}>{v}</Rel>)}
      {/* right panel */}
      <div style={{ opacity: 1 - ease(f, pf, 10) }}>
        <Note x={1210} y={190} start={T(1, 0.05)} size={50} color={C.violet}>b divides 30</Note>
        {divs.map((n, i) => (
          <NumChip key={n} x={1210 + (i % 4) * 150} y={290 + Math.floor(i / 4) * 100} v={n} start={T(1, 0.2 + i * 0.05)} dim={dimAt(n)} hl={dimAt(n) !== undefined && f >= dimAt(n)! ? C.line : P2} />
        ))}
        <Note x={1210} y={500} start={T(2, 0.2)} size={48} end={T(3, 0)}>20 has no 3</Note>
        <Note x={1210} y={500} start={T(3, 0.2)} size={48}>20 has no 3, 45 has no 2</Note>
        <Rel x={1210} y={590} start={T(2, 0.55)} style={{ fontSize: 60, fontWeight: 900 }}>{f >= T(3, 0.5) ? '8 → 4 → 2' : '8 → 4'}</Rel>
      </div>
      <Ex x={1210} y={230} tex={'\\operatorname{lcm}(c, a) = 180'} size={56} start={T(4, 0.3)} />
      <Note x={1210} y={330} start={T(4, 0.55)} size={52} color={C.red}>needs a 5!</Note>
      <Ex x={1210} y={480} tex={'3 + 6 + 9 + 18 = 36'} size={64} color={C.green} start={T(5, 0.78)} />
      <Rel x={280} y={742} start={T(6, 0.1)} style={{ background: C.card, border: `6px solid ${C.violet}`, borderRadius: 28, padding: '12px 36px', fontSize: 50, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.09)' }}>
        Short lists → <span style={{ color: C.violet }}>grid</span>. Long lists → <span style={{ color: P2 }}>prime by prime</span>.
      </Rel>
      <Sequence from={T(5, 1)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const TrapCard: React.FC<{ cx: number; cy: number; start: number; stamp: number; letter: string; val: string; tex: string; note: string; noteStart: number; extra?: React.ReactNode }> = ({ cx, cy, start, stamp, letter, val, tex, note, noteStart, extra }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const s = pop(f, stamp, 30);
  return (
    <div style={{ position: 'absolute', left: cx - 440, top: cy - 125, width: 880, height: 250, background: C.card, border: `6px solid ${C.red}`, borderRadius: 32, boxShadow: '0 10px 36px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: 18, width: 66, height: 66, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 108, top: 8, fontSize: 64, fontWeight: 900, color: C.red }}>{val}</div>
      <Rel x={290} y={14} start={start + 6}><Tex tex={tex} size={56} /></Rel>
      <Rel x={28} y={116} start={noteStart} style={{ fontSize: 48, fontWeight: 800, maxWidth: 780, whiteSpace: 'normal', lineHeight: 1.2 }}>{note}</Rel>
      {extra}
      {s > 0 && <div style={{ position: 'absolute', right: 20, top: 16, width: 64, height: 64, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})` }}>✗</div>}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const red = [T(0, 0.5), 1e9, T(1, 0.5), T(2, 0.5), T(3, 0.5)];
  const merged = f >= T(4, 0.2);
  return (
    <>
      <ChoiceRow cx={960} y={40} start={() => 0} scale={0.85} state={(i) => (i === 1 ? 'green' : f >= red[i] ? 'red' : 'plain')} />
      <TrapCard cx={500} cy={370} start={T(0, 0)} stamp={T(0, 0.8)} letter="A" val="27" tex={'3 \\times 3 \\times 3'} note="Fives: (1, 1, 1) is missing. 4 ways, not 3." noteStart={T(0, 0.45)} />
      <TrapCard cx={1420} cy={370} start={T(1, 0)} stamp={T(1, 0.8)} letter="C" val="48" tex={'4 \\times 3 \\times 4'} note="The first 4 is a locked prime. It has 3 ways." noteStart={T(1, 0.45)} />
      <TrapCard cx={500} cy={650} start={T(2, 0)} stamp={T(2, 0.8)} letter="D" val="64" tex={'4 \\times 4 \\times 4'} note="Locks on a (the 2s) and c (the 3s): not 4 ways." noteStart={T(2, 0.45)} />
      <TrapCard cx={1420} cy={650} start={T(3, 0)} stamp={T(3, 0.85)} letter="E" val="81" tex={'3 \\times 3 \\times 3 \\times 3'} note={merged ? '' : ''} noteStart={T(3, 0.45)}
        extra={<>
          <Rel x={28} y={118} start={T(3, 0.3)} end={T(4, 0.15)}><Tex tex={'60 = 2 \\cdot 2 \\cdot 3 \\cdot 5'} size={56} /></Rel>
          <Rel x={28} y={118} start={T(4, 0.2)}><Tex tex={'60 = \\textcolor{#0cc281}{2^{2}} \\cdot 3 \\cdot 5'} size={56} /></Rel>
          <Rel x={560} y={176} start={T(4, 0.4)} style={{ background: P2, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 42, fontWeight: 900 }}>one prime</Rel>
        </>} />
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={50} w={1200} size={60} weight={900} color={C.violet} align="center" style={fadeUp(f, 0)}>Your turn!</Text>
      <Tri ox={480} pills={[{ text: '36', size: 52, show: at(scene, 0, 0.3) }, { text: '12', size: 52, show: at(scene, 0, 0.6) }, { text: '36', size: 52, show: at(scene, 1, 0.1) }]} />
      <Badge x={1280} y={400} start={at(scene, 1, 0.6)} color={C.violet} size={54}>How many (a, b, c)?</Badge>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const T = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const ways = [[2, 1, 0], [2, 0, 1], [2, 1, 1]];
  const wt = [T(2, 0.1), T(2, 0.34), T(2, 0.58)];
  const threes = f >= T(1, 0.05) && f < T(3, 0.02);
  const twos = f >= T(3, 0.02);
  const nodes3: Partial<Record<K, NodeS>> = {
    a: { text: 'a', chips: [{ slot: 0, s: T(1, 0.55) }, { slot: 1, s: T(1, 0.7) }], lock: T(1, 0.85) },
    b: { text: 'b', dashed: [{ slot: 0, s: T(1, 0.3), e: wt[0] }], chips: wayChips(ways, wt, 1) },
    c: { text: 'c', dashed: [{ slot: 0, s: T(1, 0.3), e: wt[0] }], chips: wayChips(ways, wt, 2) },
  };
  const nodes2: Partial<Record<K, NodeS>> = {
    a: { text: 'a', chips: f >= T(4, 0.1) ? [{ slot: 0, s: T(4, 0.1) }, { slot: 1, s: T(4, 0.1) }] : [] },
    b: { text: 'b', chips: f >= T(4, 0.1) ? [{ slot: 0, s: T(4, 0.1) }, { slot: 1, s: T(4, 0.1) }] : [] },
    c: { text: 'c', chips: f >= T(4, 0.1) ? [{ slot: 0, s: T(4, 0.1) }, { slot: 1, s: T(4, 0.1) }] : [] },
  };
  const t3 = f >= T(1, 0.85);
  return (
    <>
      {!threes && !twos && <Tri nodes={{ a: { text: 'a' }, b: { text: 'b' }, c: { text: 'c' } }} pills={[{ text: '36', size: 52 }, { text: '12', size: 52 }, { text: '36', size: 52 }]} />}
      {threes && (
        <Tri color={P3} label="3" nodes={nodes3} pills={[
          { chips: 2, small: '36', st: es(f, T(1, 0.85)) },
          { chips: 1, small: '12', st: es(f, wt[0]), glow: T(1, 0.1), tag: { t: 'picky', s: T(1, 0.15), color: P3 } },
          { chips: 2, small: '36', st: es(f, T(1, 0.85)) },
        ]} />
      )}
      {twos && (
        <Tri color={P2} label="2" nodes={nodes2} pills={[
          { chips: 2, small: '36', st: es(f, T(4, 0.1)), glow: T(3, 0.3) },
          { chips: 2, small: '12', st: es(f, T(4, 0.1)), glow: T(3, 0.3) },
          { chips: 2, small: '36', st: es(f, T(4, 0.1)), glow: T(3, 0.3) },
        ]} />
      )}
      <Ex x={1000} y={170} tex={'36 = 2^{2} \\cdot 3^{2}'} size={68} start={T(0, 0.15)} end={T(1, 0.05)} />
      <Ex x={1000} y={290} tex={'12 = 2^{2} \\cdot 3'} size={68} start={T(0, 0.55)} end={T(1, 0.05)} />
      <Note x={1000} y={170} start={T(1, 0.3)} end={T(2, 0)} color={P3}>b and c: at most one 3</Note>
      <Ways x={1010} y={150} color={P3} rows={ways} starts={wt} hs={wt[0] - 6} end={T(3, 0.02)} />
      {t3 && <Badge x={1000} y={600} start={T(2, 0.85)} color={P3}>3s: 3 ways</Badge>}
      <Note x={1000} y={170} start={T(3, 0.2)} end={T(4, 0)} color={P2}>All three clues: two 2s</Note>
      <Note x={1000} y={260} start={T(3, 0.55)} end={T(4, 0)}>At most one falls short</Note>
      <Ex x={1000} y={170} tex={'(2,\\ 2,\\ 2)'} size={72} color={P2} start={T(4, 0.1)} end={T(5, 0.02)} />
      <Rel x={1000} y={310} start={T(4, 0.5)} end={T(5, 0.02)} style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 900 }}>
        <span style={{ background: C.card, border: `4px solid ${P2}`, borderRadius: 16, padding: '2px 20px' }}>a, b or c</span>
        <Tex tex={'\\times'} size={64} />
        <span style={{ background: C.card, border: `4px solid ${P2}`, borderRadius: 16, padding: '2px 20px' }}>0 or 1</span>
      </Rel>
      <Ex x={1000} y={440} tex={'3 \\times 2 = 6'} size={80} color={P2} start={T(4, 0.8)} end={T(5, 0.02)} />
      <Ex x={1000} y={170} tex={'1 + 6 = 7'} size={80} color={P2} start={T(5, 0.1)} />
      <Ex x={1000} y={330} tex={'3 \\times 7 = 21'} size={120} color={C.green} start={T(5, 0.5)} />
      {t3 && <Badge x={1000} y={600} start={T(5, 0.1)} color={P3}>3s: 3 ways</Badge>}
      <Badge x={1000} y={700} start={T(5, 0.15)} color={P2}>2s: 7 ways</Badge>
      <Sequence from={T(5, 1)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1500} y={650} start={T(5, 1)} seed={5} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const T = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const fig = 1 - ease(f, T(2, 0.02), 10);
  const l1 = f >= T(1, 0);
  return (
    <>
      <div style={{ opacity: fig }}>
        <Tri ox={0} nodes={{ a: { text: 'a', lock: !l1 ? T(0, 0.5) : undefined, dim: l1 && f >= T(1, 0.3) }, b: { text: 'b' }, c: { text: 'c' } }} pills={
          l1
            ? [{ text: 'same', size: 46, st: 'green' }, { text: 'same', size: 46, st: 'green' }, { text: 'same', size: 46, st: 'green' }]
            : [{ text: 'more', size: 46 }, { text: 'fewer', size: 46, glow: T(0, 0.2), st: 'off' }, { text: 'more', size: 46 }]
        } />
        {!l1 && <Note x={1000} y={260} start={T(0, 0.25)} color={C.violet} size={56}>Fewer in one clue?</Note>}
        {!l1 && <Note x={1000} y={360} start={T(0, 0.55)} size={56}>The number outside it is locked.</Note>}
        {l1 && <Note x={1000} y={200} start={T(1, 0.15)} size={56} color={C.violet}>All clues match?</Note>}
        {l1 && <Note x={1000} y={300} start={T(1, 0.35)} size={56}>At most one falls short.</Note>}
        {l1 && <Ex x={1000} y={450} tex={'3 \\times 3 \\times 4'} size={110} color={C.green} start={T(1, 0.7)} />}
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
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
  'sol1-fives': Fives,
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

// YouTube thumbnail (`<slug>-thumb`): hook "Who's Locked?" + the clue triangle with "?" nodes, pills 60/90/180 and a padlock in the middle. No answer.
const TP: Record<K, [number, number]> = { a: [360, 150], b: [130, 520], c: [590, 520] };
const TPILL: [number, number][] = [[245, 335], [360, 520], [475, 335]];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Who's", <span style={{ color: C.violet }}>Locked?</span>]}>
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
      {['60', '90', '180'].map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: TPILL[i][0], top: TPILL[i][1], transform: 'translate(-50%,-50%)', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 999, padding: '2px 24px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</div>
      ))}
      <div style={{ position: 'absolute', left: 360 - 52, top: 400 - 56, width: 104, height: 112 }}>
        <svg width={104} height={112} viewBox="0 0 56 60">
          <path d="M16 26 V18 a12 12 0 0 1 24 0 V26" stroke="#333" strokeWidth={5} fill="none" />
          <rect x={6} y={26} width={44} height={30} rx={6} fill="#f59e0b" stroke="#333" strokeWidth={4} />
        </svg>
        <div style={{ position: 'absolute', left: 0, width: 104, top: 52, textAlign: 'center', fontSize: 44, fontWeight: 900, color: '#333' }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

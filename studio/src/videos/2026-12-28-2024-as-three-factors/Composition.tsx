import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-2024-as-three-factors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);
const INF = 1e9;
const BX = [560, 960, 1360];
const P2 = C.primary;
const P11 = C.violet;
const P23 = C.amber;

// ---------- word timing (words.json) ----------
const WMAP: Record<string, (string | number)[][]> = WORDS;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = WMAP[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([a, b]) => String(a).split('-').map((p): [string, number] => [p, Number(b)]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (nth = which occurrence, skip = word inside the phrase). Throws if absent. */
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
/** Frames of words said in this order (others in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small building blocks ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const Vis: React.FC<{ a?: number; out?: number; children: React.ReactNode }> = ({ a = -99, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - ease(f, a, 12)) * 20}px)` }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; size?: number; start?: number; out?: number; color?: string; c?: boolean }> = ({ x, y, tex, size = 64, start = -99, out, color, c }) => (
  <Vis a={start} out={out}>
    <div style={{ position: 'absolute', left: c ? x - 900 : x, width: c ? 1800 : undefined, top: y, display: 'flex', justifyContent: c ? 'center' : 'flex-start', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  </Vis>
);

/** Several KaTeX parts on one baseline, each fading in when its word is spoken. */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; lastColor?: string; out?: number }> = ({ x, y, parts, size = 64, color = C.ink, lastColor, out = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= out) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: size * 0.26, alignItems: 'center', opacity: 1 - ease(f, out - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={Math.max(56, size)} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, start = -99, color, children, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', border: color ? `6px solid ${color}` : undefined, padding: '14px 28px', ...fadeUp(f, start), ...style }}>{children}</div>
  );
};

const Tag: React.FC<{ x: number; y: number; start?: number; out?: number; color: string; size?: number; c?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, out, color, size = 48, c, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0 || (out !== undefined && f >= out)) return null;
  return (
    <div style={{ position: 'absolute', left: c ? x - 600 : x, width: c ? 1200 : undefined, top: y, display: 'flex', justifyContent: c ? 'center' : 'flex-start', transform: `scale(${s})`, transformOrigin: c ? '50% 50%' : '0 50%', opacity: out === undefined ? 1 : 1 - ease(f, out - 8, 8) }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

const Stamp: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 300, width: 600, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${s}) rotate(-7deg)` }}>
      <div style={{ border: `8px solid ${C.red}`, color: C.red, borderRadius: 22, padding: '4px 30px', fontSize: 72, fontWeight: 900, background: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 120 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};

/** A prime token. */
const Tok: React.FC<{ v: string; color: string; x: number; y: number; size?: number; start?: number; o?: number }> = ({ v, color, x, y, size = 90, start = -99, o = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', fontSize: size * 0.66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, opacity: o, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
      {v}
    </div>
  );
};

/** □ × □ × □ = N. `vals` fills the boxes, `prods` prints a line under each. */
const BOXH = 170;
const Slots: React.FC<{ y: number; vals?: React.ReactNode[]; prods?: (string | null)[]; eq?: string | null; start?: number; out?: number; hl?: string }> = ({ y, vals, prods, eq = '= 2024', start = -99, out, hl }) => (
  <Vis a={start} out={out}>
    {BX.map((x, i) => (
      <div key={i}>
        <div style={{ position: 'absolute', left: x - 130, top: y - BOXH / 2, width: 260, height: BOXH, boxSizing: 'border-box', borderRadius: 28, background: C.card, border: `6px solid ${hl ?? C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: C.ink, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
          {vals?.[i] ?? ''}
        </div>
        {prods?.[i] != null && (
          <div style={{ position: 'absolute', left: x - 130, width: 260, top: y + BOXH / 2 + 10, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.ink }}>{prods[i]}</div>
        )}
        {i < 2 && <div style={{ position: 'absolute', left: x + 130, width: 140, top: y - 44, textAlign: 'center', fontSize: 72, fontWeight: 900, color: C.muted }}>×</div>}
      </div>
    ))}
    {eq && <div style={{ position: 'absolute', left: 1510, top: y - 38, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', color: C.ink }}>{eq}</div>}
  </Vis>
);

/** k-th of n tokens inside slot i, one row */
const tokPos = (slot: number, k: number, n: number, y: number): [number, number] => [BX[slot] + (k - (n - 1) / 2) * 76, y];

const Dot: React.FC<{ x: number; y: number; start: number; r?: number; color?: string }> = ({ x, y, start, r = 26, color = C.primary }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, transform: `scale(${s})` }} />;
};

/** Answer-choice chips; `hi` = [index, frame] turns that chip green. */
const VALS = ['14', '15', '16', '18', '90'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: [number, number]; w?: number }> = ({ x, y, start, hi, w }) => {
  const f = useCurrentFrame();
  const h = hi ? ease(f, hi[1], 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: w ? 'wrap' : undefined, gap: 22 }}>
      {VALS.map((v, i) => {
        const on = hi !== undefined && i === hi[0] && h > 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: on ? `scale(${1 + 0.1 * h})` : undefined }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question cards ----------
const QCard: React.FC<{ y?: number; start?: number; m?: number[] }> = ({ y = 130, start = -99, m = [] }) => (
  <Card x={120} y={y} w={1680} start={start} style={{ padding: '20px 36px' }}>
    <div style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3 }}>
      How many ways can 2024 be written as a <Mark on={m[0] ?? INF}>product a · b · c</Mark> of <Mark on={m[1] ?? INF}>positive integers</Mark> with <Mark on={m[2] ?? INF}>a ≤ b ≤ c</Mark>?
    </div>
  </Card>
);
const VCard: React.FC<{ y?: number; start?: number }> = ({ y = 130, start = -99 }) => (
  <Card x={120} y={y} w={1680} start={start} style={{ padding: '20px 36px' }}>
    <div style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3 }}>
      In how many ways can 2025 be written as a product of three positive integers? (Order doesn&apos;t matter; equal factors and 1s are allowed.)
    </div>
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'ninety');
  const bump = 1 + 0.06 * Math.max(0, Math.sin(((f - t0) / 30) * Math.PI)) * (f > t0 && f < t0 + 30 ? 1 : 0);
  return (
    <Bg>
      <Slots y={260} start={-99} />
      <Vis a={t0 - 4}>
        <div style={{ position: 'absolute', left: 460, width: 1000, top: 470, display: 'flex', justifyContent: 'center', transform: `scale(${bump})` }}>
          <div style={{ background: C.card, borderRadius: 30, padding: '10px 50px', boxShadow: '0 8px 28px rgba(30,40,80,0.12)', fontSize: 100, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap' }}>90 ordered ways</div>
        </div>
      </Vis>
      <EqSplit x={560} y={665} parts={[['90 \\div 6', wf(scene, 1, 'divide')], ['= 15', wf(scene, 1, 'fifteen')]]} size={92} />
      <Stamp x={1370} y={665} start={wf(scene, 1, 'trap')}>trap?</Stamp>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const c0 = scene.lines[1].from;
  return (
    <Bg>
      <QCard m={[wf(scene, 2, 'product'), wf(scene, 3, 'positive'), wf(scene, 3, 'with a')]} />
      <Chips x={515} y={450} start={(i) => c0 + 6 * i} />
      <Slots y={720} start={-99} vals={['?', '?', '?']} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tCounts = wf(scene, 1, 'counts');
  const col = ease(f, tCounts, 18);
  const rows = ['4 \\times 2 \\times 253', '2 \\times 4 \\times 253', '253 \\times 2 \\times 4'];
  const t1 = wf(scene, 1, 'two');
  const t2 = wf(scene, 2, 'one');
  const vals = f < t1 ? ['', '', ''] : f < t2 ? ['2', '4', '253'] : ['1', '1', '2024'];
  return (
    <Bg>
      <QCard />
      <Slots y={400} vals={vals} hl={f >= t2 ? C.green : undefined} />
      <Tag x={960} y={510} c color={C.violet} start={wf(scene, 0, 'smallest')} out={t1}>smallest → largest</Tag>
      {f >= t1 && f < t2 && rows.map((r, i) => {
        const y0 = 498 + i * 68;
        const y = y0 + (498 + 68 - y0) * col;
        const o = i === 1 ? 1 : 1 - col;
        return (
          <div key={i} style={{ position: 'absolute', left: 560, width: 800, top: y, display: 'flex', justifyContent: 'center', opacity: o * ease(f, t1 + 4 + 8 * i, 10) }}>
            <Tex tex={r} size={56} />
          </div>
        );
      })}
      <Tag x={1400} y={562} color={C.green} start={wf(scene, 1, 'once')} out={t2}>counts once</Tag>
      <Vis a={t2 + 4}>
        <div style={{ position: 'absolute', left: 560, width: 800, top: 566, display: 'flex', justifyContent: 'center' }}>
          <Tex tex="1 \times 1 \times 2024" size={56} />
        </div>
      </Vis>
      <Tag x={1400} y={562} color={C.green} start={wf(scene, 2, 'fine')}>allowed</Tag>
      <Chips x={515} y={738} start={() => -99} />
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard />
    <Chips x={300} y={480} w={620} start={() => -99} />
    <Countdown scene={scene} seconds={5} x={1330} y={590} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard />
    <Countdown scene={scene} seconds={5} x={960} y={650} tick={TICK} />
  </Bg>
);

// ---------- sol1-primes ----------
const Sol1Primes: SceneComponent = ({ scene }) => {
  const tp = sq(scene, 1, 'two two two eleven twenty');
  const tx = (i: number) => 960 + (i - 2) * 140;
  const tokens: [string, string][] = [['2', P2], ['2', P2], ['2', P2], ['11', P11], ['23', P23]];
  return (
    <Bg>
      <Eq x={960} y={150} c tex="2024" size={96} out={tp[0] - 6} />
      <Eq x={960} y={150} c tex="2024 = 2 \times 2 \times 2 \times 11 \times 23" size={76} start={tp[0] - 4} />
      {tokens.map(([v, col], i) => (
        <Tok key={i} v={v} color={col} x={tx(i)} y={590} size={100} start={tp[i]} />
      ))}
      <Slots y={380} start={wf(scene, 2, 'each')} eq={null} vals={['?', '?', '?']} />
      <Tag x={960} y={665} c color={C.violet} start={wf(scene, 2, 'some')}>each factor takes some primes</Tag>
      <Tag x={960} y={762} c color={C.amber} start={wf(scene, 2, 'none')}>none at all: the box reads 1</Tag>
    </Bg>
  );
};

// ---------- sol1-twos ----------
const STAIR_Y = (r: number) => 190 + r * 130;
const SX = (j: number) => 480 + j * 70;
const Sol1Twos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 1, 'zero');
  const tS = wf(scene, 1, 'split');
  const tE = wf(scene, 1, 'ways');
  const tL2 = scene.lines[2].from;
  const s = f < tS ? 0 : Math.min(3, Math.max(0, Math.floor(((f - tS) / (tE - tS)) * 4)));
  const slotY = 300;
  const k2 = 3 - s;
  const k3 = s;
  const stepping = f >= t0 && f < tL2;
  const sm = sq(scene, 2, 'one three two one ten');
  const rowStart = [tL2 + 2, sm[0], sm[2], sm[3]];
  const lab = (r: number) => `${r} ${r === 1 ? 'two' : 'twos'} → ${4 - r} ${r === 3 ? 'way' : 'ways'}`;
  return (
    <Bg>
      <Slots y={slotY} start={-99} out={tL2} eq={null} prods={stepping ? ['1', String(2 ** k2), String(2 ** k3)] : [null, null, null]} />
      <Vis a={wf(scene, 0, 'three')} out={t0}>
        {range(3).map((i) => (
          <Tok key={i} v="2" color={P2} x={960 + (i - 1) * 110} y={640} size={90} start={wf(scene, 0, 'three') + i * 4} />
        ))}
      </Vis>
      {stepping && (
        <>
          {range(k2).map((k) => {
            const [x, y] = tokPos(1, k, k2, slotY);
            return <Tok key={`s${k}`} v="2" color={P2} x={x} y={y} size={70} />;
          })}
          {range(k3).map((k) => {
            const [x, y] = tokPos(2, k, k3, slotY);
            return <Tok key={`t${k}`} v="2" color={P2} x={x} y={y} size={70} />;
          })}
        </>
      )}
      <Vis a={t0} out={tL2}>
        <div style={{ position: 'absolute', left: 330, top: 604, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap' }}>first: 0 twos</div>
        {range(4).map((j) => (
          <div key={j} style={{ position: 'absolute', left: 720 + j * 60 - 26, top: 614, width: 52, height: 52, borderRadius: '50%', background: j <= s ? C.primary : C.line }} />
        ))}
        <div style={{ position: 'absolute', left: 980, top: 592, fontSize: 68, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap' }}>{s + 1} {s ? 'ways' : 'way'}</div>
      </Vis>
      {range(4).map((r) => (
        <Vis key={r} a={rowStart[r]}>
          <div style={{ position: 'absolute', left: 110, top: STAIR_Y(r) - 30, fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap' }}>{lab(r)}</div>
          {range(4 - r).map((j) => (
            <Dot key={j} x={SX(j) + 115} y={STAIR_Y(r)} start={rowStart[r] + j * 3} />
          ))}
        </Vis>
      ))}
      <Eq x={1040} y={330} tex="4 + 3 + 2 + 1" size={64} start={sm[3] + 6} />
      <Eq x={1040} y={440} tex="= 10" size={110} color={C.green} start={sm[4]} />
    </Bg>
  );
};

// ---------- sol1-ordered ----------
const Sol1Ordered: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t11 = wf(scene, 0, 'eleven');
  const e11 = wf(scene, 0, 'three ways');
  const t23 = wf(scene, 0, 'twenty');
  const e23 = wf(scene, 0, 'too');
  const lap = (a: number, b: number) => Math.min(2, Math.max(0, Math.floor(((f - a) / (b - a)) * 3)));
  const s11 = lap(t11, e11);
  const s23 = lap(t23, e23);
  const tokenCard = (x: number, w: number, start: number, children: React.ReactNode, color: string) => (
    <Card x={x} y={430} w={w} h={120} start={start} color={color} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, padding: '0 20px' }}>{children}</Card>
  );
  return (
    <Bg>
      <Slots y={250} start={-99} eq={null} />
      {range(3).map((i) => (
        <div key={i}>
          <Tok v="11" color={P11} x={BX[i] - 55} y={250} size={90} start={t11} o={f < t11 ? 0 : i === s11 ? 1 : i < s11 ? 0.25 : 0} />
          <Tok v="23" color={P23} x={BX[i] + 55} y={250} size={90} start={t23} o={f < t23 ? 0 : i === s23 ? 1 : i < s23 ? 0.25 : 0} />
        </div>
      ))}
      {tokenCard(110, 600, scene.lines[0].from + 4, <><span style={{ display: 'inline-flex', gap: 8 }}>{range(3).map((i) => <span key={i} style={{ width: 68, height: 68, borderRadius: '50%', background: P2, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</span>)}</span><span style={{ fontSize: 56, fontWeight: 900 }}>10 ways</span></>, P2)}
      {tokenCard(790, 480, t11, <span style={{ fontSize: 56, fontWeight: 900, color: P11 }}>11: 3 ways</span>, P11)}
      {tokenCard(1340, 480, t23, <span style={{ fontSize: 56, fontWeight: 900, color: P23 }}>23: 3 ways</span>, P23)}
      <EqSplit x={520} y={600} parts={[['10 \\times 3 \\times 3', wf(scene, 1, 'ten')], ['= 90', wf(scene, 1, 'ninety')]]} size={110} lastColor={C.violet} />
      <Tag x={960} y={775} c color={C.violet} start={wf(scene, 1, 'ordered')}>90 ordered products</Tag>
    </Bg>
  );
};

// ---------- sol1-why6 ----------
const TYPES = [
  { t: 'all different', c: C.blue },
  { t: 'two equal', c: C.amber },
  { t: 'all equal', c: C.primary },
];
const Sol1Why6: SceneComponent = ({ scene }) => {
  const perms = [['2', '4', '253'], ['2', '253', '4'], ['4', '2', '253'], ['4', '253', '2'], ['253', '2', '4'], ['253', '4', '2']];
  const t0 = wf(scene, 0, 'three different');
  return (
    <Bg>
      {perms.map((p, i) => (
        <Card key={i} x={110 + (i % 3) * 580} y={140 + Math.floor(i / 3) * 110} w={540} h={92} start={t0 + 6 * i} style={{ padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {p.join(' · ')}
        </Card>
      ))}
      <Tag x={110} y={395} start={wf(scene, 0, 'six')} color={C.violet}>6 orders</Tag>
      <Eq x={440} y={380} tex="90 \div 6" size={96} start={wf(scene, 1, 'divide')} />
      <Tag x={830} y={405} start={wf(scene, 1, 'but')} color={C.red}>only if every product has 6 orders</Tag>
      {TYPES.map((ty, i) => (
        <Card key={i} x={110 + i * 580} y={580} w={540} h={230} start={wf(scene, 2, 'sort') + 8 * i} color={ty.c} style={{ textAlign: 'center', paddingTop: 22 }}>
          <div style={{ fontSize: 56, fontWeight: 900 }}>{ty.t}</div>
          <div style={{ fontSize: 80, fontWeight: 900, color: C.muted, marginTop: 8 }}>? orders</div>
        </Card>
      ))}
    </Bg>
  );
};

// ---------- sol1-equal ----------
const Sol1Equal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tx = wf(scene, 1, 'x');
  const tTwice = wf(scene, 1, 'twice');
  const tEleven = wf(scene, 2, 'eleven');
  const tL3 = scene.lines[3].from;
  const tOne = wf(scene, 3, 'one two');
  const tL4 = scene.lines[4].from;
  const pair = (f >= tTwice && f < tL3) || (f >= tOne && f < tL4);
  const vals = f < tx ? ['x', 'x', 'x'] : pair ? ['', '', 'y'] : f < tL4 ? ['x', 'x', 'y'] : f < wf(scene, 4, 'two', 0, 0, 1) - 6 ? ['1', '1', '2024'] : ['2', '2', '506'];
  return (
    <Bg>
      <Card x={110} y={130} w={620} h={110} start={wf(scene, 0, 'all')} color={C.primary} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
        <span style={{ fontSize: 56, fontWeight: 900 }}>all equal:</span>
        <span style={{ fontSize: 72, fontWeight: 900, color: C.muted, opacity: ease(f, wf(scene, 0, 'none'), 8) }}>0</span>
      </Card>
      <Slots y={500} vals={vals} />
      {/* the two x boxes each get the same prime */}
      {f >= tTwice && f < tL3 && [0, 1].map((i) => <Tok key={i} v="2" color={P2} x={BX[i]} y={500} size={90} start={tTwice} />)}
      {f >= tEleven && f < tL3 && (
        <>
          <Tok v="11" color={P11} x={760} y={760} size={90} start={tEleven} />
          <Tok v="23" color={P23} x={900} y={760} size={90} start={tEleven + 6} />
          <Tag x={1000} y={730} start={wf(scene, 2, 'only')} color={C.red}>only one of each</Tag>
        </>
      )}
      {f >= tOne && f < tL4 && [0, 1].map((i) => <Tok key={i} v="2" color={P2} x={BX[i]} y={500} size={90} start={tOne} />)}
      <Vis a={wf(scene, 3, 'zero')} out={tOne}>
        <div style={{ position: 'absolute', left: BX[0] - 130, width: 660, top: 500 + BOXH / 2 + 14, textAlign: 'center', fontSize: 56, fontWeight: 900 }}>x = 1</div>
      </Vis>
      <Vis a={tOne} out={tL4}>
        <div style={{ position: 'absolute', left: BX[0] - 130, width: 660, top: 500 + BOXH / 2 + 14, textAlign: 'center', fontSize: 56, fontWeight: 900 }}>x = 2</div>
      </Vis>
      <Eq x={900} y={130} tex="1 \times 1 \times 2024" size={64} start={wf(scene, 4, 'one')} />
      <Eq x={900} y={230} tex="2 \times 2 \times 506" size={64} start={wf(scene, 4, 'two', 0, 0, 1)} />
      {['x\\,x\\,y', 'x\\,y\\,x', 'y\\,x\\,x'].map((t, i) => (
        <Card key={i} x={110 + i * 260} y={740} w={240} h={96} start={wf(scene, 5, 'three') + 8 * i} style={{ padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={t} size={56} />
        </Card>
      ))}
      <Tag x={920} y={752} start={wf(scene, 5, 'three')} color={C.amber}>3 orders each</Tag>
    </Bg>
  );
};

// ---------- sol1-distinct ----------
const Sol1Distinct: SceneComponent = ({ scene }) => {
  const ys = [150, 270, 390, 510];
  const t16 = wf(scene, 3, 'sixteen');
  return (
    <Bg>
      <EqSplit x={110} y={ys[0]} parts={[['2 \\times 3', wf(scene, 0, 'two')], ['= 6', wf(scene, 0, 'is six', 1)]]} size={72} />
      <EqSplit x={110} y={ys[1]} parts={[['90 - 6', wf(scene, 0, 'ninety')], ['= 84', wf(scene, 0, 'eighty')]]} size={72} />
      <EqSplit x={110} y={ys[2]} parts={[['84 \\div 6', wf(scene, 1, 'eighty')], ['= 14', wf(scene, 1, 'fourteen')]]} size={72} />
      <Tag x={760} y={ys[2] + 4} start={wf(scene, 1, 'different')} color={C.blue}>all different</Tag>
      <EqSplit x={110} y={ys[3]} parts={[['14 + 2', wf(scene, 2, 'fourteen')], ['=', wf(scene, 2, 'makes')], ['16', t16]]} size={72} lastColor={C.green} />
      <Tag x={760} y={ys[3] + 4} start={wf(scene, 2, 'equal')} color={C.amber}>two equal: 2</Tag>
      <Chips x={300} y={740} start={() => -99} hi={[2, t16]} />
      <Badge x={1500} y={400} value="16" start={t16} />
      <Chime at={lineEnd(scene, 3)} />
      <Confetti x={1500} y={400} start={t16 + 4} seed={11} />
    </Bg>
  );
};

// ---------- sol2 ----------
const BAR_X = [300, 700];
const BASE = 700;
const UNIT = 72;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const solid = [6, 3];
  const tAdd = wf(scene, 2, 'add');
  const labels = ['all different', 'two equal'];
  const counts = ['14 products', '2 products'];
  const barCol = [C.blue, C.amber];
  return (
    <Bg>
      {range(2).map((b) => (
        <Vis key={b} a={scene.lines[0].from + 6 + 8 * b}>
          {range(6).map((k) => {
            const isSolid = k < solid[b];
            const gh = isSolid || b === 0 ? 1 : ease(f, tAdd + (k - solid[b]) * 5, 8);
            return (
              <div key={k} style={{ position: 'absolute', left: BAR_X[b] - 70, top: BASE - (k + 1) * UNIT, width: 140, height: UNIT - 8, borderRadius: 14, background: isSolid ? barCol[b] : `rgba(239,67,67,${0.16 * gh})`, border: isSolid ? undefined : `4px dashed rgba(239,67,67,${0.35 + 0.65 * gh})`, boxSizing: 'border-box', opacity: isSolid ? 1 : 0.5 + 0.5 * gh }} />
            );
          })}
          <div style={{ position: 'absolute', left: BAR_X[b] - 180, width: 360, top: BASE + 10, textAlign: 'center', fontSize: 48, fontWeight: 900 }}>{labels[b]}</div>
          <div style={{ position: 'absolute', left: BAR_X[b] - 180, width: 360, top: BASE + 66, textAlign: 'center', fontSize: 48, fontWeight: 700, color: C.muted }}>{counts[b]}</div>
        </Vis>
      ))}
      <Tag x={1100} y={150} start={wf(scene, 0, 'six times')} color={C.violet}>each shown 6 times</Tag>
      <Tag x={1100} y={260} start={wf(scene, 1, 'divide')} color={C.violet} size={56}>÷ 6</Tag>
      <Tag x={BAR_X[1]} y={BASE - 6 * UNIT - 100} c start={wf(scene, 2, 'six extra')} color={C.red}>2 × 3 = 6 extra</Tag>
      <EqSplit x={1100} y={380} parts={[['90 + 6', wf(scene, 3, 'ninety')], ['= 96', wf(scene, 3, 'is ninety', 1)]]} size={64} />
      <EqSplit x={1100} y={490} parts={[['96 \\div 6', wf(scene, 3, 'over')], ['= 16', wf(scene, 3, 'sixteen')]]} size={64} lastColor={C.green} />
      <Tag x={1100} y={640} start={wf(scene, 4, 'few')} color={C.green}>special cases are few</Tag>
    </Bg>
  );
};

// ---------- check ----------
const COLS: { h: string; x: number; rows: string[]; color: string }[] = [
  { h: '1', x: 380, color: C.blue, rows: ['1 · 2024', '2 · 1012', '4 · 506', '8 · 253', '11 · 184', '22 · 92', '23 · 88', '44 · 46'] },
  { h: '2', x: 800, color: C.primary, rows: ['2 · 506', '4 · 253', '11 · 92', '22 · 46', '23 · 44'] },
  { h: '4', x: 1200, color: C.violet, rows: ['11 · 46', '22 · 23'] },
  { h: '8', x: 1560, color: C.ink, rows: ['11 · 23'] },
];
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = sq(scene, 1, 'one eight two five four two eight one');
  const tSum = sq(scene, 2, 'eight sixteen');
  const eqCell = (c: number, r: number) => (c === 0 && r === 0) || (c === 1 && r === 0);
  return (
    <Bg>
      {COLS.map((col, c) => (
        <div key={c}>
          <Vis a={scene.lines[0].from + 6 + 8 * c}>
            <div style={{ position: 'absolute', left: col.x - 170, width: 340, top: 130, textAlign: 'center', fontSize: 52, fontWeight: 900, color: col.color, whiteSpace: 'nowrap' }}>smallest {col.h}</div>
          </Vis>
          {col.rows.map((r, i) => {
            const st = w[2 * c] + 4 + i * Math.max(3, Math.floor((w[2 * c + 1] - w[2 * c]) / col.rows.length));
            const eqc = eqCell(c, i);
            return (
              <div key={i} style={{ position: 'absolute', left: col.x - 130, width: 260, top: 215 + i * 62, height: 56, boxSizing: 'border-box', textAlign: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', borderRadius: 14, background: eqc && f >= tSum[0] ? C.amber : 'transparent', color: eqc && f >= tSum[0] ? '#fff' : C.ink, opacity: ease(f, st, 6) }}>{r}</div>
            );
          })}
          <Tag x={col.x} y={215 + col.rows.length * 62 + 8} c start={w[2 * c + 1]} color={col.color}>{col.rows.length}</Tag>
        </div>
      ))}
      <Tag x={1350} y={440} start={tSum[0] + 6} color={C.amber}>amber: two equal</Tag>
      <EqSplit x={760} y={760} parts={[['8 + 5 + 2 + 1', tSum[0]], ['= 16', tSum[1]]]} size={64} lastColor={C.green} />
    </Bg>
  );
};

// ---------- traps ----------
const TrapRow: React.FC<{ y: number; h: number; start: number; letter: string; val: string; color: string; children: React.ReactNode }> = ({ y, h, start, letter, val, color, children }) => (
  <Card x={110} y={y} w={1700} h={h} start={start} color={color} style={{ padding: '0 30px', display: 'flex', alignItems: 'center', gap: 34 }}>
    <div style={{ background: color, color: '#fff', borderRadius: 18, padding: '4px 22px', fontSize: 56, fontWeight: 900, minWidth: 250, textAlign: 'center', whiteSpace: 'nowrap' }}>
      {letter} {val}
    </div>
    <div style={{ flex: 1 }}>{children}</div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T: React.CSSProperties = { fontSize: 48, fontWeight: 800 };
  return (
    <Bg>
      <TrapRow y={130} h={110} start={wf(scene, 1, 'choice')} letter="A" val="14" color={C.red}>
        <div style={T}>only the all-different products</div>
      </TrapRow>
      <TrapRow y={250} h={110} start={wf(scene, 0, 'choice')} letter="B" val="15" color={C.red}>
        <div style={{ ...T, display: 'flex', alignItems: 'center', gap: 28 }}><Tex tex="90 \div 6 = 15" size={56} /><span>not every product has 6 orders</span></div>
      </TrapRow>
      <TrapRow y={370} h={110} start={-99} letter="C" val="16" color={C.green}>
        <div style={{ ...T, color: C.green }}>✓ the right count</div>
      </TrapRow>
      <TrapRow y={490} h={190} start={wf(scene, 2, 'choice')} letter="D" val="18" color={C.red}>
        <div style={T}>each two-equal product counted twice</div>
        <div style={{ opacity: ease(f, wf(scene, 3, 'fourteen'), 10), marginTop: 6, display: 'flex', alignItems: 'center', gap: 28 }}>
          <Tex tex="14 + 2 \times 2 = 14 + 4 = 18" size={56} />
          <span style={{ ...T, opacity: ease(f, wf(scene, 3, 'one product'), 10) }}>2, 2, 506 is one product</span>
        </div>
      </TrapRow>
      <TrapRow y={700} h={110} start={wf(scene, 4, 'choice')} letter="E" val="90" color={C.red}>
        <div style={T}>every order counted</div>
      </TrapRow>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard start={-99} />
    <Slots y={500} eq="= 2025" start={wf(scene, 0, 'twenty')} vals={['?', '?', '?']} />
    <Tag x={960} y={680} c color={C.violet} size={52} start={wf(scene, 1, 'same')}>same rules</Tag>
  </Bg>
);

// ---------- variant-answer ----------
const VA_CELLS = [[1, 5], [3, 15], [9, 45]];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = wf(scene, 3, 'x');
  const t5 = wf(scene, 5, 'top');
  const t6 = lineEnd(scene, 6);
  const t6a = wf(scene, 6, 'eighteen', 0, 0, 1); // the 2nd "eighteen" is the answer
  return (
    <Bg>
      <Eq x={110} y={130} tex="2025 = 3^4 \times 5^2" size={64} start={wf(scene, 0, 'two')} />
      {range(4).map((i) => <Tok key={`a${i}`} v="3" color={P2} x={850 + i * 96} y={165} size={80} start={wf(scene, 0, 'four') + 5 * i} />)}
      {range(2).map((i) => <Tok key={`b${i}`} v="5" color={P11} x={850 + (4 + i) * 96} y={165} size={80} start={wf(scene, 0, 'times two', 1) + 5 * i} />)}
      <EqSplit x={110} y={225} parts={[['5 + 4 + 3 + 2 + 1', wf(scene, 1, 'five')], ['= 15', wf(scene, 1, 'fifteen')]]} size={64} />
      <EqSplit x={110} y={320} parts={[['3 + 2 + 1', wf(scene, 2, 'three')], ['= 6', wf(scene, 2, 'six ways')]]} size={64} />
      <EqSplit x={110} y={415} parts={[['15 \\times 6', wf(scene, 2, 'fifteen times')], ['= 90', wf(scene, 2, 'ninety')]]} size={64} />
      <Tag x={640} y={425} start={wf(scene, 2, 'ordered')} color={C.violet}>ordered</Tag>
      <Eq x={110} y={510} tex="x \text{: up to two 3s, one 5}" size={56} start={t3} />
      <Vis a={t3 + 6} out={t5}>
        {VA_CELLS.map((row, i) =>
          row.map((v, j) => (
            <div key={`${i}-${j}`} style={{ position: 'absolute', left: 1250 + j * 190, top: 330 + i * 118, width: 178, height: 106, boxSizing: 'border-box', borderRadius: 18, background: C.card, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, t3 + 10 + 4 * (i * 2 + j), 8) }}>{v}</div>
          )),
        )}
        <EqSplit x={1250} y={690} parts={[['3 \\times 2', wf(scene, 3, 'three times')], ['= 6', wf(scene, 3, 'six')]]} size={64} />
      </Vis>
      <Eq x={110} y={605} tex="2025 \text{ is not a cube} \to 0" size={56} start={wf(scene, 4, 'perfect')} />
      <EqSplit x={110} y={700} parts={[['6 \\times 3', wf(scene, 5, 'six')], ['= 18', wf(scene, 5, 'eighteen')], ['\\text{extra copies}', wf(scene, 5, 'extra')]]} size={60} />
      <EqSplit x={1000} y={330} parts={[['90 + 18', wf(scene, 6, 'ninety')], ['= 108', wf(scene, 6, 'one hundred eight')]]} size={64} />
      <EqSplit x={1000} y={440} parts={[['108 \\div 6', wf(scene, 6, 'over')], ['= 18', t6a]]} size={64} lastColor={C.green} />
      <Badge x={1600} y={610} value="18" start={t6a} />
      <Tag x={1600} y={765} c start={t6a + 4} color={C.green}>18 ways</Tag>
      <Chime at={t6} />
      <Confetti x={1600} y={610} start={t6a + 4} seed={7} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Card x={160} y={190} w={1600} start={wf(scene, 0, 'sort')} color={C.primary} style={{ padding: '30px 50px', textAlign: 'center' }}>
        <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.25 }}>Sort by how many factors match:</div>
        <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.25, color: C.primary }}>6, 3 or 1 orders</div>
      </Card>
      {TYPES.map((ty, i) => (
        <Card key={i} x={160 + i * 550} y={540} w={500} h={220} start={wf(scene, 0, 'each') + 8 * i} color={ty.c} style={{ textAlign: 'center', paddingTop: 16 }}>
          <div style={{ fontSize: 48, fontWeight: 800 }}>{ty.t}</div>
          <div style={{ fontSize: 70, fontWeight: 900, color: ty.c }}>{['6', '3', '1'][i]} {i === 2 ? 'order' : 'orders'}</div>
        </Card>
      ))}
      <SignOff start={l(1, 0.1)} text="You have got this!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-primes': Sol1Primes,
  'sol1-twos': Sol1Twos,
  'sol1-ordered': Sol1Ordered,
  'sol1-why6': Sol1Why6,
  'sol1-equal': Sol1Equal,
  'sol1-distinct': Sol1Distinct,
  sol2: Sol2,
  check: Check,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Count</span>, <span key="b">Each Set</span>, <span key="c" style={{ color: C.red }}>Once</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {([['2', P2], ['2', P2], ['2', P2], ['11', P11], ['23', P23]] as const).map(([v, col], i) => (
        <div key={i} style={{ position: 'absolute', left: 14 + i * 122, top: 30 + (i % 2) * 40, width: 100, height: 100, borderRadius: '50%', background: col, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${(i - 2) * 6}deg)` }}>{v}</div>
      ))}
      {[0, 1, 2].map((i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 6 + i * 218, top: 210, width: 180, height: 200, borderRadius: 30, background: '#fff', border: `8px solid ${C.line}`, boxShadow: '0 8px 26px rgba(30,40,80,0.12)' }} />
          {i < 2 && <div style={{ position: 'absolute', left: 186 + i * 218, width: 38, top: 270, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted }}>×</div>}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, width: 640, top: 450, textAlign: 'center', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap' }}>= 2024</div>
    </div>
  </ThumbFrame>
);

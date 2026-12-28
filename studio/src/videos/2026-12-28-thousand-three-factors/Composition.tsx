import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-thousand-three-factors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const TWO = C.primary;
const FIVE = C.violet;
const BX = [460, 820, 1180];
const BOXH = 180;
const T = String.raw;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; a phrase that is not there throws. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, searched after the phrase `after`. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    let found = false;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; found = true; break; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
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
const ls = (s: Scene, i: number, t = 0) => s.lines[i].from + Math.round(s.lines[i].frames * t);

// ---------- small building blocks ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Fade-up wrapper for a group of absolutely positioned things. */
const Vis: React.FC<{ a?: number; out?: number; children: React.ReactNode }> = ({ a = -99, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - ease(f, a, 12)) * 20}px)` }}>{children}</div>;
};

/** A line of maths, left-anchored at x (or centred on x with c). */
const Eq: React.FC<{ x: number; y: number; tex: string; size?: number; start?: number; out?: number; color?: string; c?: boolean }> = ({ x, y, tex, size = 64, start = -99, out, color, c }) => (
  <Vis a={start} out={out}>
    <div style={{ position: 'absolute', left: c ? x - 900 : x, width: c ? 1800 : undefined, top: y, display: 'flex', justifyContent: c ? 'center' : 'flex-start', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </Vis>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, start = -99, color, children, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', border: color ? `6px solid ${color}` : undefined, padding: '14px 28px', ...fadeUp(f, start), ...style }}>{children}</div>
  );
};

const Tag: React.FC<{ x: number; y: number; start?: number; color: string; size?: number; c?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, color, size = 48, c, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: c ? x - 900 : x, width: c ? 1800 : undefined, top: y, display: 'flex', justifyContent: c ? 'center' : 'flex-start', transform: `scale(${s})`, transformOrigin: c ? '50% 50%' : '0 50%' }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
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

/** A prime token (2 green, 5 purple); `bad` = the one we do not have (red, dashed). */
const Tok: React.FC<{ p: 2 | 5; x: number; y: number; size?: number; start?: number; bad?: boolean }> = ({ p, x, y, size = 64, start = -99, bad }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const col = p === 2 ? TWO : FIVE;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', background: bad ? 'rgba(239,67,67,0.14)' : col, border: bad ? `5px dashed ${C.red}` : undefined, color: bad ? C.red : '#fff', fontSize: size * 0.63, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: bad ? undefined : '0 3px 10px rgba(30,40,80,0.18)' }}>
      {p}
    </div>
  );
};

/** □ × □ × □ = 1000. `vals` fills the boxes, `prods` prints a product under each, `dx` shifts the whole row. */
const Slots: React.FC<{ y: number; vals?: React.ReactNode[]; prods?: (string | null)[]; eq?: string | null; start?: number; out?: number; hl?: string; dx?: number }> = ({ y, vals, prods, eq = '= 1000', start = -99, out, hl, dx = 0 }) => (
  <Vis a={start} out={out}>
    {BX.map((x0, i) => {
      const x = x0 + dx;
      return (
        <div key={i}>
          <div style={{ position: 'absolute', left: x - 130, top: y - BOXH / 2, width: 260, height: BOXH, boxSizing: 'border-box', borderRadius: 28, background: C.card, border: `6px solid ${hl ?? C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: C.ink, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
            {vals?.[i] ?? ''}
          </div>
          {prods?.[i] != null && (
            <div style={{ position: 'absolute', left: x - 130, width: 260, top: y + BOXH / 2 + 8, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.ink }}>{prods[i]}</div>
          )}
          {i < 2 && <div style={{ position: 'absolute', left: x + 130, width: 100, top: y - 44, textAlign: 'center', fontSize: 72, fontWeight: 900, color: C.muted }}>×</div>}
        </div>
      );
    })}
    {eq && <div style={{ position: 'absolute', left: 1350 + dx, top: y - 38, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', color: C.ink }}>{eq}</div>}
  </Vis>
);

/** x of the k-th of n tokens sitting in slot i */
const tokX = (slot: number, k: number, n: number) => BX[slot] + (k - (n - 1) / 2) * 78;

const Dot: React.FC<{ x: number; y: number; start: number; r?: number; color?: string }> = ({ x, y, start, r = 26, color = C.primary }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, transform: `scale(${s})` }} />;
};

// ---------- the question card and the choices ----------
const QCard: React.FC<{ y?: number; start?: number; m?: number[] }> = ({ y = 120, start = -99, m = [] }) => (
  <Card x={120} y={y} w={1680} start={start} style={{ padding: '18px 36px' }}>
    <div style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.28 }}>
      In how many ways can 1000 be written as a <Mark on={m[0] ?? 1e9}>product a·b·c of three positive integers</Mark>, if <Mark on={m[1] ?? 1e9}>the order of the factors does not matter</Mark>?{' '}
      <Mark on={m[2] ?? 1e9}>(For example, 1·1·1000 and 1000·1·1 count as the same way.)</Mark>
    </div>
  </Card>
);
const VCard: React.FC<{ y?: number; start?: number }> = ({ y = 120, start = -99 }) => (
  <Card x={120} y={y} w={1680} start={start} style={{ padding: '18px 36px' }}>
    <div style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.28 }}>
      In how many ways can 225 be written as a product of three positive integers? Same rules: order doesn&apos;t matter, equal factors and ones are allowed.
    </div>
  </Card>
);

const VALS = ['15', '18', '19', '22', '100'];
/** The five choices; `lit[i]` = frame choice i is read out, `win` = frame C turns green. */
const ChoiceRow: React.FC<{ x?: number; y: number; start: number; lit?: number[]; win?: number }> = ({ x = 505, y, start, lit = [], win }) => {
  const f = useCurrentFrame();
  const w = win === undefined ? 0 : ease(f, win, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: ease(f, start, 10) }}>
      {VALS.map((v, i) => {
        const h = lit[i] === undefined ? 0 : ease(f, lit[i], 10);
        const isC = i === 2 && w > 0;
        return (
          <div key={i} style={{ background: isC ? C.green : C.card, color: isC ? '#fff' : C.ink, border: `4px solid ${h > 0 && !isC ? C.violet : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.06 * h + (i === 2 ? 0.06 * w : 0)})`, opacity: i !== 2 && w > 0 ? 1 - 0.55 * w : 1 }}>
            <span style={{ color: isC ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 120 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};

const Check: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = wf(scene, 1, 'how');
  const lift = ease(f, t, 26);
  const nums = ['2', '5', '100'];
  return (
    <Bg>
      <Slots y={300} vals={f < t ? nums : ['?', '?', '?']} />
      {f >= t &&
        nums.map((v, i) => (
          <div key={i} style={{ position: 'absolute', left: BX[i] - 100, width: 200, top: 300 - 45 + lift * 280, display: 'flex', justifyContent: 'center', opacity: 0.4 + 0.6 * lift }}>
            <div style={{ background: C.card, border: `5px solid ${C.violet}`, borderRadius: 22, padding: '4px 30px', fontSize: 72, fontWeight: 900 }}>{v}</div>
          </div>
        ))}
      <Tag x={960} y={700} c color={C.violet} size={64} start={wf(scene, 1, 'ways')}>how many ways in all?</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const lit = [wf(scene, 4, 'fifteen'), wf(scene, 4, 'eighteen'), wf(scene, 4, 'nineteen'), wf(scene, 4, 'twenty'), wf(scene, 4, 'one hundred')];
  return (
    <Bg>
      <QCard start={ls(scene, 0, 0.1)} m={[wf(scene, 2, 'product'), wf(scene, 3, 'order'), wf(scene, 3, 'one times one')]} />
      <ChoiceRow y={490} start={ls(scene, 2, 0.35)} lit={lit} />
      <Slots y={730} start={ls(scene, 0, 0.1)} vals={['?', '?', '?']} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const once = wf(scene, 0, 'once');
  const col = ease(f, once, 18);
  const rows = ['2 \\cdot 5 \\cdot 100', '5 \\cdot 100 \\cdot 2', '100 \\cdot 2 \\cdot 5'];
  const fine = wf(scene, 1, 'fine');
  const ones = wf(scene, 1, 'ones');
  const rowsOut = 1 - ease(f, fine, 10);
  return (
    <Bg>
      <QCard />
      <ChoiceRow y={400} start={-99} />
      {rowsOut > 0 &&
        rows.map((r, i) => {
          const y0 = 560 + i * 90;
          const y = y0 + (650 - y0) * col;
          const o = (i === 0 ? 1 : 1 - col) * rowsOut * ease(f, ls(scene, 0, 0.05 + 0.12 * i), 10);
          return (
            <div key={i} style={{ position: 'absolute', left: 300, width: 800, top: y, display: 'flex', justifyContent: 'center', opacity: o }}>
              <Tex tex={r} size={64} />
            </div>
          );
        })}
      {f < fine && <Tag x={1180} y={640} start={once} color={C.green} size={56}>= 1 way</Tag>}
      <Eq x={700} y={640} c tex="1 \cdot 1 \cdot 1000" size={64} start={fine} />
      <Vis a={ones}>
        <div style={{ position: 'absolute', left: 1180, top: 644, display: 'flex', alignItems: 'center', gap: 18, fontSize: 56, fontWeight: 900, color: C.green }}>
          <Check />
          allowed
        </div>
      </Vis>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard />
    <ChoiceRow x={120} y={360} start={-99} />
    <Slots y={690} dx={-250} vals={['?', '?', '?']} />
    <Countdown scene={scene} seconds={5} x={1620} y={595} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard />
    <Slots y={560} dx={-250} eq="= 225" vals={['?', '?', '?']} />
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-primes ----------
const Sol1Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tw = wf(scene, 1, 'twos');
  const fv = wf(scene, 1, 'fives');
  const bob = (i: number) => (f >= ls(scene, 2, 0) ? Math.sin((f - ls(scene, 2, 0)) / 12 + i) * 8 : 0);
  const tx = (i: number) => 960 + (i - 2.5) * 96;
  return (
    <Bg>
      <Eq x={960} y={150} c tex="1000" size={96} start={ls(scene, 0, 0.5)} out={wf(scene, 1, 'one')} />
      <Eq x={960} y={150} c tex="1000 = 10^3 = 2^3 \times 5^3" size={84} start={wf(scene, 1, 'one')} />
      {range(3).map((i) => (
        <Tok key={`a${i}`} p={2} x={tx(i + 1.5)} y={540 + bob(i)} start={tw + i * 5} />
      ))}
      {range(3).map((i) => (
        <Tok key={`b${i}`} p={5} x={tx(i + 1.5)} y={640 + bob(i + 3)} start={fv + i * 5} />
      ))}
      <Slots y={390} dx={140} start={ls(scene, 2, 0.1)} eq={null} vals={['?', '?', '?']} />
      <Tag x={960} y={728} c color={C.violet} start={wf(scene, 2, 'some')} size={48}>each factor takes some twos and some fives, or none</Tag>
    </Bg>
  );
};

// ---------- sol1-twos ----------
const Sol1Twos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 1, 'twos');
  const t1 = wf(scene, 1, 'ways');
  const stepping = f >= t0;
  const s = Math.min(3, Math.max(0, Math.floor(((f - t0) / (t1 - t0)) * 4)));
  const slotY = 300;
  const k2 = 3 - s;
  const k3 = s;
  const rowY = (r: number) => 495 + r * 76;
  const lab = (r: number) => `${r} ${r === 1 ? 'two' : 'twos'}: ${4 - r} ${r === 3 ? 'way' : 'ways'}`;
  const rowStart = [wf(scene, 1, 'four'), wf(scene, 2, 'three'), wf(scene, 2, 'then'), wf(scene, 2, 'then', 1)];
  const three = wf(scene, 0, 'three');
  const next = ls(scene, 2, 0);
  const inFirst = f < next ? 0 : f < rowStart[2] ? 1 : f < rowStart[3] ? 2 : 3;
  return (
    <Bg>
      <Slots y={slotY} eq={null} vals={inFirst === 1 || inFirst === 2 ? ['', '?', '?'] : undefined} prods={stepping && f < next ? ['1', String(2 ** k2), String(2 ** k3)] : [null, null, null]} />
      {['1st', '2nd', '3rd'].map((t, i) => (
        <Vis key={t} a={ls(scene, 0, 0.1 + 0.1 * i)}>
          <div style={{ position: 'absolute', left: BX[i] - 130, width: 260, top: 138, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.muted }}>{t}</div>
        </Vis>
      ))}
      {/* the three twos, before they are shared out */}
      <Vis a={three} out={t0}>
        {range(3).map((i) => (
          <Tok key={i} p={2} x={BX[1] + (i - 1) * 96} y={580} start={three + i * 4} />
        ))}
      </Vis>
      {range(inFirst).map((k) => <Tok key={`f${k}`} p={2} x={tokX(0, k, inFirst)} y={slotY} />)}
      {stepping && f < next && (
        <>
          {range(k2).map((k) => <Tok key={`s${k}`} p={2} x={tokX(1, k, k2)} y={slotY} />)}
          {range(k3).map((k) => <Tok key={`t${k}`} p={2} x={tokX(2, k, k3)} y={slotY} />)}
        </>
      )}
      {/* the staircase: how many ways when the first factor takes r twos */}
      {range(4).map((r) => (
        <Vis key={r} a={rowStart[r]}>
          <div style={{ position: 'absolute', left: 100, width: 600, textAlign: 'right', top: rowY(r) - 30, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap' }}>{lab(r)}</div>
        </Vis>
      ))}
      {range(4).map((r) =>
        range(4 - r).map((j) => {
          const st = r === 0 ? t0 + ((t1 - t0) * j) / 4 : rowStart[r] + j * 4;
          const lit = r === 0 ? j <= s : true;
          return <Dot key={`${r}-${j}`} x={760 + j * 70} y={rowY(r)} start={st} color={lit ? C.primary : C.line} />;
        }),
      )}
      <Eq x={640} y={790} tex="4 + 3 + 2 + 1" size={64} start={wf(scene, 3, 'four')} />
      <Eq x={1120} y={790} tex="= 10" size={64} color={C.green} start={wf(scene, 3, 'ten')} />
    </Bg>
  );
};

// ---------- sol1-ordered ----------
const Sol1Ordered: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [t10, t100] = [wf(scene, 1, 'ten'), wf(scene, 1, 'hundred')];
  const tokens = (p: 2 | 5, col: string) => (
    <span style={{ display: 'inline-flex', gap: 8 }}>
      {range(3).map((i) => <span key={i} style={{ width: 64, height: 64, borderRadius: '50%', background: col, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{p}</span>)}
    </span>
  );
  return (
    <Bg>
      <Card x={200} y={180} w={700} start={ls(scene, 0, 0.05)} color={TWO} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        {tokens(2, TWO)}
        <span style={{ fontSize: 64, fontWeight: 900 }}>10 ways</span>
      </Card>
      <Card x={1020} y={180} w={700} start={wf(scene, 0, 'fives')} color={FIVE} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        {tokens(5, FIVE)}
        <span style={{ fontSize: 64, fontWeight: 900, opacity: ease(f, wf(scene, 0, 'ten'), 10) }}>10 ways</span>
      </Card>
      <Eq x={640} y={400} tex="10 \times 10" size={130} start={t10} />
      <Eq x={1230} y={400} tex="= 100" size={130} color={C.green} start={t100} />
      <Tag x={960} y={640} c color={C.violet} size={56} start={wf(scene, 1, 'ordered')}>100 ordered products</Tag>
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
  const perms = [['2', '5', '100'], ['2', '100', '5'], ['5', '2', '100'], ['5', '100', '2'], ['100', '2', '5'], ['100', '5', '2']];
  return (
    <Bg>
      {perms.map((p, i) => (
        <Card key={i} x={110 + (i % 3) * 580} y={150 + Math.floor(i / 3) * 110} w={540} h={92} start={ls(scene, 0, 0.12 + 0.1 * i)} style={{ padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {p.join(' · ')}
        </Card>
      ))}
      <Tag x={110} y={395} start={wf(scene, 0, 'six')} color={C.violet} size={48}>6 orders</Tag>
      <Eq x={560} y={470} tex="100 \div 6 \approx 16.67" size={84} start={wf(scene, 1, 'over')} />
      <Stamp x={1580} y={470} start={wf(scene, 1, "isn't")}>not whole</Stamp>
      {TYPES.map((ty, i) => (
        <Card key={i} x={110 + i * 600} y={650} w={560} h={150} start={wf(scene, 2, 'sort') + i * 12} color={ty.c} style={{ textAlign: 'center', paddingTop: 28 }}>
          <div style={{ fontSize: 56, fontWeight: 900 }}>{ty.t}</div>
        </Card>
      ))}
    </Bg>
  );
};

// ---------- sol1-equal ----------
const GRID = [[1, 5], [2, 10]];
const Sol1Equal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gx = 1330;
  const cw = 250;
  const ch = 130;
  const gy = 200;
  const cellAt = sq(scene, 3, 'one two five ten', "it's");
  const x0 = ease(f, wf(scene, 4, 'ten'), 14);
  const rows2 = ls(scene, 3, 0);
  const prods = ['1 \\cdot 1 \\cdot 1000', '2 \\cdot 2 \\cdot 250', '5 \\cdot 5 \\cdot 40'];
  const t4 = wf(scene, 4, 'three');
  const own = wf(scene, 2, 'thousand');
  return (
    <Bg>
      <Eq x={110} y={140} tex="10 \cdot 10 \cdot 10 = 1000" size={64} start={wf(scene, 0, 'ten')} />
      <Tag x={110} y={235} start={wf(scene, 0, 'only')} color={C.green} size={48}>1 product · 1 order</Tag>
      <Eq x={110} y={335} tex="a \cdot a \cdot c" size={64} start={wf(scene, 1, 'a times a times c')} />
      <Eq x={560} y={335} tex="a^2 \text{ divides } 1000" size={64} start={wf(scene, 1, 'squared')} />
      {/* a has two twos: a^2 needs four, we own three */}
      <Vis a={wf(scene, 2, 'two twos')} out={rows2}>
        <div style={{ position: 'absolute', left: 110, top: 480, fontSize: 56, fontWeight: 900 }}>a</div>
        <div style={{ position: 'absolute', left: 110, top: 570, fontSize: 56, fontWeight: 900 }}>
          <Tex tex="a^2" size={64} />
        </div>
        <div style={{ position: 'absolute', left: 110, top: 662, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>1000 has</div>
      </Vis>
      <Vis a={wf(scene, 2, 'two twos')} out={rows2}>
        {range(2).map((k) => <Tok key={`r1${k}`} p={2} x={480 + k * 80} y={510} start={wf(scene, 2, 'two twos') + k * 5} />)}
        {range(4).map((k) => <Tok key={`r2${k}`} p={2} x={480 + k * 80} y={600} start={wf(scene, 2, 'squared') + k * 5} />)}
        {range(3).map((k) => <Tok key={`r3${k}`} p={2} x={480 + k * 80} y={692} start={own + k * 5} />)}
        <Tok p={2} x={480 + 3 * 80} y={692} bad start={wf(scene, 2, 'only')} />
      </Vis>
      {/* a can be 1, 2, 5, 10 */}
      <Vis a={wf(scene, 3, 'so')}>
        <div style={{ position: 'absolute', left: gx, top: 128, fontSize: 52, fontWeight: 900 }}>a can be</div>
      </Vis>
      <Vis a={wf(scene, 3, 'so')}>
        {GRID.map((row, i) =>
          row.map((v, j) => {
            const hit = v === 10;
            const st = cellAt[i * 2 + j];
            return (
              <div key={`${i}-${j}`} style={{ position: 'absolute', left: gx + j * (cw + 14), top: gy + i * (ch + 14), width: cw, height: ch, boxSizing: 'border-box', borderRadius: 18, background: C.card, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: ease(f, st, 8), color: hit && x0 > 0 ? C.muted : C.ink }}>
                {v}
                {hit && x0 > 0 && (
                  <svg width={cw} height={ch} style={{ position: 'absolute', left: -4, top: -4 }}>
                    <line x1={30} y1={ch - 24} x2={30 + (cw - 60) * x0} y2={ch - 24 - (ch - 48) * x0} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
                    <line x1={cw - 30} y1={ch - 24} x2={cw - 30 - (cw - 60) * x0} y2={ch - 24 - (ch - 48) * x0} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
                  </svg>
                )}
              </div>
            );
          }),
        )}
      </Vis>
      <Eq x={110} y={450} tex="4 - 1 = 3" size={80} color={C.green} start={t4} />
      {prods.map((p, i) => (
        <Card key={i} x={110 + i * 370} y={570} w={350} h={96} start={t4 + 6 + i * 8} style={{ padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={p} size={56} />
        </Card>
      ))}
      {['a\\,a\\,c', 'a\\,c\\,a', 'c\\,a\\,a'].map((t, i) => (
        <Card key={i} x={110 + i * 330} y={730} w={300} h={96} start={wf(scene, 5, 'because') + i * 18} style={{ padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={t} size={64} />
        </Card>
      ))}
      <Tag x={1130} y={742} start={wf(scene, 5, 'orders')} color={C.amber} size={48}>3 orders each</Tag>
    </Bg>
  );
};

// ---------- sol1-distinct ----------
const Sol1Distinct: SceneComponent = ({ scene }) => {
  const d4 = wf(scene, 4, 'nineteen');
  const win = wf(scene, 4, 'choice');
  return (
    <Bg>
      <Eq x={110} y={140} tex="3 \times 3" size={72} start={wf(scene, 0, 'three')} />
      <Eq x={380} y={140} tex="= 9" size={72} start={wf(scene, 0, 'nine')} />
      <Tag x={760} y={152} start={wf(scene, 0, 'orders')} color={C.amber} size={48}>two equal: 3 products</Tag>
      <Eq x={110} y={250} tex="100 - 9 - 1" size={72} start={wf(scene, 1, 'hundred')} />
      <Eq x={600} y={250} tex="= 90" size={72} start={wf(scene, 1, 'ninety')} />
      <Eq x={110} y={360} tex="90 \div 6" size={72} start={wf(scene, 2, 'ninety')} />
      <Eq x={420} y={360} tex="= 15" size={72} start={wf(scene, 2, 'fifteen')} />
      <Tag x={760} y={372} start={wf(scene, 2, 'different')} color={C.blue} size={48}>all different: 15 products</Tag>
      <Tag x={820} y={262} start={wf(scene, 1, 'one')} color={C.primary} size={48}>all equal: 1</Tag>
      <Eq x={110} y={470} tex="15 + 3 + 1 =" size={72} start={wf(scene, 3, 'fifteen')} />
      <Eq x={640} y={470} tex="?" size={72} color={C.muted} start={wf(scene, 3, 'fifteen')} out={d4 + 4} />
      <Eq x={640} y={450} tex="19" size={96} color={C.green} start={d4 + 6} />
      <ChoiceRow y={720} start={ls(scene, 4, 0)} win={win} />
      <Badge x={1600} y={560} value="19" start={win} />
      <Chime at={lineEnd(scene, 4)} />
      <Confetti x={1600} y={560} start={win + 4} seed={11} />
    </Bg>
  );
};

// ---------- sol2: the list by the smallest factor ----------
const COLS = [1, 2, 4, 5, 10];
const CX = [230, 595, 960, 1325, 1690];
const ROW0 = 232;
const ROWH = 56;
const LIST: [number, number][][] = [
  [[1, 1000], [2, 500], [4, 250], [5, 200], [8, 125], [10, 100], [20, 50], [25, 40]],
  [[2, 250], [4, 125], [5, 100], [10, 50], [20, 25]],
  [[5, 50], [10, 25]],
  [[5, 40], [8, 25], [10, 20]],
  [[10, 10]],
];
const Row: React.FC<{ col: number; k: number; a: number; b: number; c: number; start: number; strike?: number }> = ({ col, k, a, b, c, start, strike }) => {
  const f = useCurrentFrame();
  const s = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: CX[col] - 172, width: 345, top: ROW0 + k * ROWH, textAlign: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      <span style={{ color: C.primary }}>{a}</span>·{b}·{c}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hdr = wf(scene, 0, 'smallest');
  const starts: number[][] = [
    range(8).map((k) => wf(scene, 1, 'multiply') + k * 9),
    range(5).map((k) => wf(scene, 2, 'hundred') + k * 11),
    range(2).map((k) => wf(scene, 3, 'four') + k * 12),
    range(3).map((k) => wf(scene, 3, 'five') + k * 12),
    [wf(scene, 3, 'ten')],
  ];
  const counts = [wf(scene, 1, 'eight'), wf(scene, 2, 'five', 1), wf(scene, 3, 'two'), wf(scene, 3, 'three'), wf(scene, 3, 'one')];
  const nums = [8, 5, 2, 3, 1];
  const eightIn = wf(scene, 4, 'eight');
  const strikeAt = [wf(scene, 4, 'them'), wf(scene, 4, 'them') + 12];
  const eightRows: [number, number][] = [[1, 125], [5, 25]];
  const crossX = ease(f, wf(scene, 2, 'neither') + 6, 12);
  return (
    <Bg>
      {COLS.map((v, i) => (
        <Card key={v} x={CX[i] - 172} y={140} w={345} h={76} start={hdr + i * 8} style={{ padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>
          smallest: {v}
        </Card>
      ))}
      {LIST.map((rows, i) => rows.map(([b, c], k) => <Row key={`${i}-${k}`} col={i} k={k} a={COLS[i]} b={b} c={c} start={starts[i][k]} />))}
      {/* column 2: 2·1·500 is not allowed, the 1 belongs to column 1 */}
      <Vis a={wf(scene, 2, 'neither')}>
        <div style={{ position: 'absolute', left: CX[1] - 172, width: 345, top: ROW0 + 5 * ROWH, textAlign: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', color: C.muted }}>
          2·<span style={{ color: C.red }}>1</span>·500
          <svg width={345} height={56} style={{ position: 'absolute', left: 0, top: 0 }}><line x1={90} y1={34} x2={90 + 165 * crossX} y2={34} stroke={C.red} strokeWidth={8} strokeLinecap="round" /></svg>
        </div>
      </Vis>
      {COLS.map((v, i) => (
        <Vis key={v} a={counts[i]}>
          <div style={{ position: 'absolute', left: CX[i] - 172, width: 345, top: 690, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.violet }}>{nums[i]} {nums[i] === 1 ? 'way' : 'ways'}</div>
        </Vis>
      ))}
      <Vis a={wf(scene, 3, 'five')} out={eightIn}>
        <div style={{ position: 'absolute', left: 800, width: 1060, top: 440, textAlign: 'center', fontSize: 48, fontWeight: 700, color: C.muted }}>every number is at least its header</div>
      </Vis>
      {/* smallest 8: no way */}
      <Vis a={eightIn} out={wf(scene, 5, 'above')}>
        <div style={{ position: 'absolute', left: 840, top: 480, width: 330, height: 76, boxSizing: 'border-box', borderRadius: 26, background: C.card, border: `6px solid ${C.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>smallest: 8</div>
      </Vis>
      {eightRows.map(([b, c], k) => (
        <Vis key={k} a={wf(scene, 4, 'others') + k * 14} out={wf(scene, 5, 'above')}>
          <div style={{ position: 'absolute', left: 1230, top: 470 + k * 66, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', color: ease(f, strikeAt[k], 10) > 0 ? C.muted : C.ink }}>
            8·<span style={{ color: ease(f, strikeAt[k], 10) > 0 ? C.red : undefined }}>{b}</span>·{c}
            <svg width={300} height={60} style={{ position: 'absolute', left: -10, top: 0, opacity: f > strikeAt[k] ? 1 : 0 }}><line x1={10} y1={34} x2={10 + (k === 0 ? 205 : 172) * ease(f, strikeAt[k], 10)} y2={34} stroke={C.red} strokeWidth={8} strokeLinecap="round" /></svg>
          </div>
        </Vis>
      ))}
      <Eq x={840} y={500} tex="11 \cdot 11 \cdot 11 = 1331 > 1000" size={64} start={wf(scene, 5, 'multiply')} />
      <Eq x={560} y={770} tex="8 + 5 + 2 + 3 + 1" size={64} start={wf(scene, 6, 'eight')} out={wf(scene, 7, 'small') - 6} />
      <Eq x={1180} y={770} tex="= 19" size={64} color={C.green} start={wf(scene, 6, 'nineteen')} out={wf(scene, 7, 'small') - 6} />
      <Tag x={960} y={756} c color={C.violet} size={48} start={wf(scene, 7, 'small')}>small number: list it · big number: count in order, then fix</Tag>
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
  const Ts: React.CSSProperties = { fontSize: 48, fontWeight: 800 };
  const ch = (i: number) => wf(scene, i, 'choice', 0, 6);
  return (
    <Bg>
      <TrapRow y={130} h={110} start={ch(1)} letter="A" val="15" color={C.red}>
        <div style={Ts}>only the all-different products</div>
      </TrapRow>
      <TrapRow y={250} h={110} start={ch(2)} letter="B" val="18" color={C.red}>
        <div style={{ ...Ts, display: 'flex', alignItems: 'center', gap: 28 }}><Tex tex="15 + 3 = 18" size={56} /><span>forgot</span><Tex tex="10 \cdot 10 \cdot 10" size={56} /></div>
      </TrapRow>
      <TrapRow y={370} h={110} start={-99} letter="C" val="19" color={C.green}>
        <div style={{ ...Ts, color: C.green, display: 'flex', alignItems: 'center', gap: 20 }}><Check size={56} />the right count</div>
      </TrapRow>
      <TrapRow y={490} h={190} start={ch(3)} letter="D" val="22" color={C.red}>
        <div style={Ts}>each two-equal product counted twice</div>
        <div style={{ opacity: ease(f, wf(scene, 4, 'fifteen'), 10), marginTop: 6 }}>
          <Tex tex="15 + 2 \times 3 + 1 = 15 + 6 + 1 = 22" size={56} />
        </div>
      </TrapRow>
      <TrapRow y={700} h={110} start={ch(0)} letter="E" val="100" color={C.red}>
        <div style={Ts}>every order counted</div>
      </TrapRow>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard start={ls(scene, 0, 0.1)} />
    <Slots y={560} eq="= 225" start={ls(scene, 0, 0.5)} vals={['?', '?', '?']} />
    <Tag x={200} y={730} start={wf(scene, 1, 'order')} color={C.violet} size={48}>order doesn&apos;t matter</Tag>
    <Tag x={880} y={730} start={wf(scene, 1, 'equal')} color={C.violet} size={48}>equal factors and 1s allowed</Tag>
  </Bg>
);

// ---------- variant-answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const ys = [128, 215, 302, 389, 476, 563, 650, 737];
  const aList = ['1 \\cdot 1 \\cdot 225', '3 \\cdot 3 \\cdot 25', '5 \\cdot 5 \\cdot 9', '15 \\cdot 15 \\cdot 1'];
  const dList = ['1 \\cdot 3 \\cdot 75', '1 \\cdot 5 \\cdot 45', '1 \\cdot 9 \\cdot 25', '3 \\cdot 5 \\cdot 15'];
  const t8 = wf(scene, 6, 'eight');
  const hd = (x: number, y: number, start: number, t: string, color: string) => (
    <Vis a={start}><div style={{ position: 'absolute', left: x, top: y, fontSize: 48, fontWeight: 900, color }}>{t}</div></Vis>
  );
  return (
    <Bg>
      <Eq x={110} y={ys[0]} tex="225 = 3^2 \times 5^2" size={64} start={wf(scene, 0, 'threes')} />
      <Eq x={110} y={ys[1]} tex="\text{3s: } 3 + 2 + 1 = 6" size={64} start={wf(scene, 1, 'three plus')} />
      <Eq x={760} y={ys[1]} tex="\text{5s: } 6" size={64} start={wf(scene, 1, 'also')} />
      <Eq x={110} y={ys[2]} tex="6 \times 6 = 36" size={64} start={wf(scene, 2, 'six', 1)} />
      <Eq x={110} y={ys[3]} tex="a = 1, 3, 5, 15" size={64} start={wf(scene, 3, 'one')} />
      <Eq x={110} y={ys[4]} tex="4 \times 3 = 12" size={64} start={wf(scene, 3, 'each')} />
      {hd(960, 125, wf(scene, 3, 'four'), 'two equal', C.amber)}
      {aList.map((t, i) => (
        <Card key={t} x={960} y={190 + i * 86} w={420} h={74} start={wf(scene, 3, 'four') + i * 10} color={C.amber} style={{ padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={t} size={56} />
        </Card>
      ))}
      {hd(1420, 125, wf(scene, 5, 'with'), 'all different', C.blue)}
      {dList.map((t, i) => (
        <Card key={t} x={1420} y={190 + i * 86} w={420} h={74} start={wf(scene, 5, 'with') + i * 10} color={C.blue} style={{ padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={t} size={56} />
        </Card>
      ))}
      <Eq x={110} y={ys[5]} tex="6^3 = 216,\; 7^3 = 343" size={56} start={wf(scene, 4, 'perfect')} />
      <Tag x={780} y={ys[5] + 6} start={wf(scene, 4, 'none')} color={C.green} size={48}>all equal: none</Tag>
      <Eq x={110} y={ys[6]} tex="36 - 12 = 24" size={64} start={wf(scene, 5, 'twenty')} />
      <Eq x={640} y={ys[6]} tex="24 \div 6 = 4" size={64} start={wf(scene, 5, 'over')} />
      <Eq x={110} y={ys[7]} tex="4 + 4" size={72} start={wf(scene, 6, 'four')} />
      <Eq x={330} y={ys[7]} tex="= 8" size={72} color={C.green} start={t8} />
      <Badge x={1400} y={690} value="8" start={t8} />
      <Chime at={lineEnd(scene, 6)} />
      <Confetti x={1400} y={690} start={t8 + 4} seed={7} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={190} w={1600} start={ls(scene, 0, 0.1)} color={C.primary} style={{ padding: '30px 50px', textAlign: 'center' }}>
      <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.25 }}>Sort by how many factors are equal:</div>
      <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.25, color: C.primary }}>each type repeats 6, 3 or 1 times</div>
    </Card>
    {TYPES.map((ty, i) => (
      <Card key={i} x={160 + i * 550} y={540} w={500} h={210} start={wf(scene, 0, 'each') + 12 * i} color={ty.c} style={{ textAlign: 'center', paddingTop: 16 }}>
        <div style={{ fontSize: 48, fontWeight: 800 }}>{ty.t}</div>
        <div style={{ fontSize: 70, fontWeight: 900, color: ty.c }}>{['6', '3', '1'][i]} {i === 2 ? 'order' : 'orders'}</div>
      </Card>
    ))}
    <SignOff start={ls(scene, 1, 0.1)} text="See you at the next one!" />
  </Bg>
);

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
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Find</span>, <span key="b">Every</span>, <span key="c" style={{ color: C.red }}>Trio</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {[2, 5, 2, 5, 2, 5].map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: 6 + i * 107, top: 30 + (i % 2) * 40, width: 84, height: 84, borderRadius: '50%', background: p === 2 ? TWO : FIVE, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${(i - 2.5) * 6}deg)` }}>{p}</div>
      ))}
      {[0, 1, 2].map((i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 6 + i * 218, top: 190, width: 180, height: 200, borderRadius: 30, background: '#fff', border: `8px solid ${C.line}`, boxShadow: '0 8px 26px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: C.muted }}>?</div>
          {i < 2 && <div style={{ position: 'absolute', left: 186 + i * 218, width: 38, top: 250, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted }}>×</div>}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, width: 640, top: 430, textAlign: 'center', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap' }}>= 1000</div>
    </div>
  </ThumbFrame>
);

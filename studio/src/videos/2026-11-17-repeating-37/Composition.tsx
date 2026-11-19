import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-17-repeating-37';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // the block N / digits a b c
const VIO = C.violet; // factor 27
const AMB = C.amber; // factor 37
const OK = C.green;
const ERR = C.red;
const v27 = (s = '27') => `\\textcolor{${VIO}}{${s}}`;
const a37 = (s = '37') => `\\textcolor{${AMB}}{${s}}`;
const red = (s: string) => `\\textcolor{${ERR}}{${s}}`;

// ---------- small building blocks ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Show between frames a and b (fades), children are absolutely positioned on the whole stage. */
const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** A rounded number tile (any node inside). */
const Tile: React.FC<{ x: number; y: number; start: number; color?: string; fill?: string; w?: number; h?: number; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.line, fill = C.card, w, h = 96, size = 56, center, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 20, background: fill, border: `5px solid ${color}`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, 0) scale(${p})`, opacity: Math.min(1, p) }}>
      {children}
    </div>
  );
};

// ---------- the decimal strip: 0. [abc] [abc] [abc] … ----------
type Ring = { i: number; color: string; at: number };
const stripW = (size: number, prefixDigits: number, n: number, dots: boolean) => {
  const dw = size * 0.62;
  return prefixDigits * dw + size * 0.3 + n * (3 * dw + size * 0.3) + (n - 1) * size * 0.2 + (dots ? size * 0.9 : 0);
};
const DStrip: React.FC<{
  x?: number; y?: number; size?: number; digits?: string; n?: number; prefix?: string; start?: number; center?: boolean;
  dots?: boolean; rings?: Ring[]; glowAt?: number; glowFrom?: number; tailFadeAt?: number; zeroAt?: number; wobbleAt?: number; style?: React.CSSProperties;
}> = ({ x, y, size = 80, digits = 'abc', n = 3, prefix = '0.', start = 0, center, dots = true, rings = [], glowAt, glowFrom = 0, tailFadeAt, zeroAt, wobbleAt, style }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const dw = size * 0.62;
  const pd = prefix.replace('.', '').length;
  const W = stripW(size, pd, n, dots);
  const tail = tailFadeAt === undefined ? 1 : 1 - ease(f, tailFadeAt, 12);
  const glow = glowAt === undefined ? 0 : ease(f, glowAt, 12);
  const wob = wobbleAt === undefined ? 0 : Math.sin((f - wobbleAt) * 0.5) * 6 * ease(f, wobbleAt, 4) * (1 - ease(f, wobbleAt + 40, 10));
  const abs = x !== undefined;
  return (
    <div style={{ position: abs ? 'absolute' : 'relative', left: abs ? (center ? x - W / 2 : x) : undefined, top: y, width: W, height: size * 1.5, display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, ...style }}>
      <div style={{ width: pd * dw + size * 0.3, display: 'flex', fontFamily: 'inherit' }}>
        {prefix.split('').map((ch, k) => (
          <span key={k} style={{ width: ch === '.' ? size * 0.3 : dw, textAlign: ch === '.' ? 'left' : 'center', color: ch === '.' ? C.ink : prefix === '0.' ? C.ink : GRN }}>{ch}</span>
        ))}
      </div>
      {range(n).map((b) => {
        const ring = rings.find((r) => r.i === b);
        const rp = ring ? ease(f, ring.at, 10) : 0;
        const g = b >= glowFrom ? glow : 0;
        const alpha = [0.3, 0.2, 0.12][Math.min(b, 2)];
        const op = b === 0 ? 1 : tail;
        return (
          <div key={b} style={{ marginLeft: b === 0 ? 0 : size * 0.2, width: 3 * dw + size * 0.3, height: size * 1.2, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: size * 0.22, background: `rgba(12,194,129,${alpha + 0.12 * g})`, border: `${4 + 3 * g}px solid ${ring && rp > 0 ? ring.color : `rgba(12,194,129,${0.35 + 0.65 * g})`}`, opacity: op, transform: `translateX(${b === 0 ? wob : 0}px)`, boxShadow: g > 0 ? `0 0 ${24 * g}px rgba(12,194,129,0.7)` : undefined }}>
            {digits.split('').map((d, k) => (
              <span key={k} style={{ width: dw, textAlign: 'center', color: b === 0 && k === 0 && zeroAt !== undefined && f >= zeroAt ? AMB : C.ink }}>{d}</span>
            ))}
          </div>
        );
      })}
      {dots && <span style={{ marginLeft: size * 0.2, opacity: tail, color: C.muted }}>…</span>}
    </div>
  );
};

/** The question card used by question / asked / try1. */
const QText: React.FC<{ size: number; marks?: { dec?: number; zero?: number; lowest?: number; n37?: number } }> = ({ size, marks = {} }) => (
  <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
    Each repeating decimal{' '}
    <span style={{ fontWeight: 800 }}>
      {marks.dec === undefined ? <Tex tex="0.\overline{abc}" size={size * 1.45} /> : <Mark on={marks.dec}><Tex tex="0.\overline{abc}" size={size * 1.45} /></Mark>}
    </span>{' '}
    (digits a, b, c,{' '}
    {marks.zero === undefined ? 'not all zero' : <Mark on={marks.zero}>not all zero</Mark>}
    ) is written as a fraction in {marks.lowest === undefined ? 'lowest terms' : <Mark on={marks.lowest}>lowest terms</Mark>}. For how many of them is the denominator{' '}
    {marks.n37 === undefined ? '37' : <Mark on={marks.n37}>37</Mark>}?
  </div>
);

const CH = ['12', '27', '36', '37', '999'];
const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number }> = ({ x, y, start, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** One key anchor row: N over 27 x 37, with tags under the factors. */
const Anchor: React.FC<{ x: number; y: number; start: number; tagCancel: { a: number; text: string; factor: 27 | 37 }; tagStay: { a: number; text: string }; end?: number }> = ({ x, y, start, tagCancel, tagStay, end }) => {
  const f = useCurrentFrame();
  const o = 1 - (end === undefined ? 0 : ease(f, end, 8));
  return (
    <div style={{ opacity: o }}>
      <Eq x={x} y={y} center start={start} tex={`\\dfrac{N}{${v27()} \\times ${a37()}}`} size={100} />
      <Tag x={x - 200} y={y + 290} center start={tagCancel.a} color={tagCancel.factor === 27 ? VIO : AMB} size={40}>{tagCancel.text}</Tag>
      <Tag x={x + 240} y={y + 290} center start={tagStay.a} color={tagCancel.factor === 27 ? AMB : VIO} size={40}>{tagStay.text}</Tag>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  return (
    <Bg>
      <DStrip x={960} y={250} center size={104} start={-12} n={3} rings={[{ i: 0, color: ERR, at: Math.round(L * 0.62) }]} wobbleAt={Math.round(L * 0.62)} />
      <Tag x={960} y={720 - 90} center start={Math.round(L * 0.02)} color={ERR} size={96}>37?</Tag>
      <Tag x={712} y={150} center start={Math.round(L * 0.62)} color={ERR} size={56}>?</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={160} w={1680} start={0} style={{ padding: '26px 40px' }}>
      <QText size={52} marks={{ dec: at(scene, 1, 0.1), zero: at(scene, 1, 0.8), lowest: at(scene, 2, 0.1), n37: at(scene, 2, 0.7) }} />
    </Card>
    <Choices x={250} y={640} start={(i) => 6 + 4 * i} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1680} start={0} style={{ padding: '14px 30px' }}>
      <QText size={36} />
    </Card>
    <DStrip x={960} y={290} center size={100} digits="027" start={at(scene, 0, 0.05)} zeroAt={at(scene, 0, 0.55)} />
    <Tag x={620} y={455} center start={at(scene, 0, 0.6)} color={OK} size={44}>leading 0 is allowed</Tag>
    <Card x={300} y={540} w={1320} start={at(scene, 1, 0.3)} color={GRN} style={{ textAlign: 'center', padding: '10px 24px' }}>
      <div style={{ fontSize: 52, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
        Count the decimals whose simplest fraction is
        <Tex tex={`\\dfrac{?}{${a37()}}`} size={64} />
      </div>
    </Card>
  </Bg>
);

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ padding: '22px 34px' }}>
      <QText size={42} />
    </Card>
    <Choices x={130} y={640} start={() => 4} size={44} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={160} w={1020} start={0} style={{ padding: '22px 34px', fontSize: 52, fontWeight: 600, lineHeight: 1.3 }}>
      Same decimals <Tex tex="0.\overline{abc}" size={72} />. For how many is the denominator 27?
    </Card>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-fraction ----------
const SX = 640; // left edge of strip 1
const S2X = SX - 1.24 * 80; // strip 2 starts further left so the tails line up
const Frac1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s5 = at(scene, 5, 0);
  const hops = [0.12, 0.32, 0.52].map((t) => at(scene, 2, t));
  const k = hops.filter((h) => f >= h).length;
  const dw = 80 * 0.62;
  const markX = SX + 80 * 0.62 + 80 * 0.3 + 80 * 0.15 + k * dw;
  return (
    <Bg>
      <Vis b={s5}>
        <Eq x={140} y={185} start={at(scene, 0, 0.1)} tex="x =" size={72} />
        <DStrip x={SX} y={170} size={80} digits="123" start={at(scene, 0, 0.05)} rings={[{ i: 0, color: GRN, at: at(scene, 1, 0.2) }]} glowAt={at(scene, 3, 0.3)} glowFrom={1} tailFadeAt={at(scene, 4, 0.4)} />
        <Eq x={1450} y={190} start={at(scene, 1, 0.35)} tex={`N = 123`} size={64} color={GRN} />
        {/* the decimal point hops three places */}
        <div style={{ position: 'absolute', left: markX - 26, top: 112, width: 52, textAlign: 'center', fontSize: 52, color: AMB, opacity: ease(f, hops[0] - 10, 8) * (1 - ease(f, at(scene, 3, 0), 8)), lineHeight: 1 }}>▼</div>
        <Tag x={SX + 760} y={118} start={at(scene, 2, 0.05)} end={at(scene, 3, 0)} color={AMB} size={40}>×1000</Tag>
        <Eq x={140} y={395} start={at(scene, 2, 0.62)} tex="1000x =" size={72} />
        <DStrip x={S2X} y={380} size={80} digits="123" prefix="123." start={at(scene, 2, 0.62)} glowAt={at(scene, 3, 0.3)} glowFrom={0} tailFadeAt={at(scene, 4, 0.4)} />
        <Tag x={1450} y={600} start={at(scene, 3, 0.45)} color={GRN} size={44}>same tail!</Tag>
        <Eq x={62} y={180} start={at(scene, 4, 0.3)} tex="-" size={90} />
        <Eq x={960} y={640} center start={at(scene, 4, 0.55)} tex="999x = 123" size={110} />
      </Vis>
      <Vis a={s5}>
        <Eq x={960} y={150} center start={at(scene, 5, 0.02)} end={at(scene, 5, 0.22)} tex="x = \dfrac{123}{999}" size={80} />
        <Eq x={960} y={400} center start={at(scene, 5, 0.3)} tex="0.\overline{abc} = \dfrac{N}{999}" size={90} />
        <Tag x={960} y={690} center start={at(scene, 5, 0.6)} color={GRN} size={50}>N runs from 1 to 999</Tag>
        <Say x={960} y={780} center start={at(scene, 5, 0.8)} size={44} color={C.muted}>leading zeros allowed</Say>
      </Vis>
    </Bg>
  );
};

// ---------- sol1-factor ----------
const TreeNode: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = C.ink, children }) => (
  <Tile x={x} y={y} start={start} center color={color} w={150} h={90} size={52}>
    <span style={{ color }}>{children}</span>
  </Tile>
);
const Branch: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number }> = ({ x1, y1, x2, y2, start }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};
const Factor: SceneComponent = ({ scene }) => {
  const s2 = at(scene, 2, 0);
  const s4 = at(scene, 4, 0);
  const s5 = at(scene, 5, 0);
  const s7 = at(scene, 7, 0);
  const s8 = at(scene, 8, 0);
  const tiles: [string, number, string][] = [['27', 0.3, VIO], ['54', 0.5, VIO], ['81', 0.7, VIO]];
  return (
    <Bg>
      <Vis b={s2}>
        {/* factor tree */}
        <Branch x1={440} y1={370} x2={330} y2={470} start={at(scene, 0, 0.45)} />
        <Branch x1={440} y1={370} x2={560} y2={470} start={at(scene, 0, 0.45)} />
        <Branch x1={560} y1={560} x2={470} y2={650} start={at(scene, 1, 0.1)} />
        <Branch x1={560} y1={560} x2={660} y2={650} start={at(scene, 1, 0.1)} />
        <TreeNode x={440} y={290} start={at(scene, 0, 0.05)}>999</TreeNode>
        <TreeNode x={330} y={475} start={at(scene, 0, 0.5)}>9</TreeNode>
        <TreeNode x={560} y={475} start={at(scene, 0, 0.6)}>111</TreeNode>
        <TreeNode x={470} y={655} start={at(scene, 1, 0.15)}>3</TreeNode>
        <TreeNode x={660} y={655} start={at(scene, 1, 0.2)} color={AMB}>37</TreeNode>
        <Eq x={1000} y={290} start={at(scene, 0, 0.7)} tex="999 = 9 \times 111" size={64} />
        <Eq x={1000} y={420} start={at(scene, 1, 0.3)} tex={`111 = 3 \\times ${a37()}`} size={64} />
        <Eq x={1000} y={540} start={at(scene, 1, 0.55)} tex={`9 \\times 3 = ${v27()}`} size={64} />
        <Eq x={1000} y={680} start={at(scene, 1, 0.78)} tex={`999 = ${v27()} \\times ${a37()}`} size={72} />
      </Vis>
      {/* the anchor: N over 27 x 37 */}
      <Vis a={s2} b={s8}>
        <Eq x={330} y={150} start={s2 + 4} tex="\dfrac{N}{999}" size={60} color={C.muted} />
      </Vis>
      <Vis a={s2 - 2} b={s8}>
        <Anchor x={760} y={190} start={s2 + 6} tagCancel={{ a: at(scene, 2, 0.3), text: 'cancel the whole 27', factor: 27 }} tagStay={{ a: at(scene, 2, 0.75), text: '37 must stay' }} />
      </Vis>
      {/* L4: the leftover 3 */}
      <Vis b={s4}>
        <Eq x={1450} y={220} center start={at(scene, 3, 0.15)} tex={`\\dfrac{?}{${red('3')} \\times ${a37()}}`} size={90} />
        <Tag x={1450} y={500} center start={at(scene, 3, 0.55)} color={ERR} size={40}>not just 37</Tag>
      </Vis>
      {/* tiles: multiples of 27 */}
      <Vis a={at(scene, 4, 0.1)} b={s8}>
        <Say x={140} y={640} start={at(scene, 4, 0.12)} size={44} color={VIO}>N must be a multiple of 27</Say>
        {tiles.map(([t, p, c], i) => (
          <Tile key={t} x={140 + i * 190} y={730} start={at(scene, 4, p)} color={c} size={56} w={160}>{t}</Tile>
        ))}
        <Say x={140 + 3 * 190} y={744} start={at(scene, 4, 0.85)} size={64} color={C.muted}>…</Say>
      </Vis>
      <Vis a={s5} b={s7}>
        <Tile x={840} y={730} start={at(scene, 5, 0.1)} color={VIO} size={56} w={160}>{'999'}</Tile>
        <Eq x={1150} y={190} start={at(scene, 5, 0.1)} tex={`${v27()} \\times ${a37()} = 999`} size={64} />
        <Tag x={1150} y={330} start={at(scene, 5, 0.6)} color={VIO} size={44}>37 multiples</Tag>
      </Vis>
      <Vis a={at(scene, 6, 0.2)} b={s8}>
        <Tile x={840} y={730} start={at(scene, 6, 0.2)} color={ERR} fill="rgba(239,67,67,0.10)" size={56} w={160}>{'999'}</Tile>
      </Vis>
      {/* L7: the last multiple is 999 / 999 = 1 */}
      <Vis a={at(scene, 6, 0.2)} b={s7}>
        <Eq x={1450} y={450} center start={at(scene, 6, 0.3)} tex={`\\dfrac{${red('\\cancel{999}')}}{${red('\\cancel{999}')}} = 1`} size={100} />
        <Tag x={1450} y={725} center start={at(scene, 6, 0.6)} color={ERR} size={40}>the 37 cancels too</Tag>
      </Vis>
      {/* L8: the others */}
      <Vis a={s7} b={s8}>
        <Eq x={1050} y={190} start={at(scene, 7, 0.2)} tex={`\\dfrac{\\cancel{${v27()}} \\times M}{\\cancel{${v27()}} \\times ${a37()}} = \\dfrac{M}{${a37()}}`} size={64} />
        <Tag x={1050} y={370} start={at(scene, 7, 0.55)} color={GRN} size={44}>M &lt; 37</Tag>
        <Say x={1290} y={378} start={at(scene, 7, 0.7)} size={44} color={C.muted}>M has no 37 to cancel</Say>
      </Vis>
      {/* L9: the answer */}
      <Vis a={s8}>
        <Eq x={760} y={330} center start={at(scene, 8, 0.1)} tex="37 - 1 = 36" size={150} />
        <Confetti x={1480} y={520} start={at(scene, 8, 0.8)} seed={5} />
        <Answer x={1480} y={520} value="36" start={at(scene, 8, 0.8)} chime={CHIME} />
        <Tag x={1480} y={690} center start={at(scene, 8, 0.85)} color={OK} size={50}>Choice C</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- sol2 ----------
const NumLine: React.FC<{ y: number; start: number }> = ({ y, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 12) }}>
        <line x1={300} y1={y} x2={1620} y2={y} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        <circle cx={300} cy={y} r={14} fill={C.ink} />
        <circle cx={1620} cy={y} r={14} fill={C.ink} />
      </svg>
      <Say x={300} y={y + 24} center start={start} size={52}>0</Say>
      <Say x={1620} y={y + 24} center start={start} size={52}>1</Say>
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const p1a = at(scene, 1, 0);
  const p2a = at(scene, 3, 0);
  const p3a = at(scene, 6, 0);
  const p4a = at(scene, 8, 0);
  const frac = (n: string) => `\\dfrac{${n}}{${a37()}}`;
  return (
    <Bg>
      <Tag x={960} y={420} center start={at(scene, 0, 0.1)} end={p1a} color={GRN} size={90}>Work backwards</Tag>
      <Vis a={p1a} b={p2a}>
        <Tile x={560} y={210} center start={at(scene, 1, 0.3)} color={AMB} w={260} h={200}><Tex tex={frac('1')} size={72} /></Tile>
        <Say x={960} y={270} center start={at(scene, 1, 0.55)} size={80} color={C.muted}>…</Say>
        <Tile x={1360} y={210} center start={at(scene, 1, 0.75)} color={AMB} w={260} h={200}><Tex tex={frac('36')} size={72} /></Tile>
        <NumLine y={520} start={at(scene, 1, 0.05)} />
        <Tag x={960} y={650} center start={at(scene, 2, 0.1)} color={AMB} size={48}>37 is prime: none simplify</Tag>
        <Tag x={960} y={740} center start={at(scene, 2, 0.6)} color={OK} size={52}>36 fractions</Tag>
      </Vis>
      <Vis a={p2a} b={p3a}>
        <Eq x={960} y={170} center start={at(scene, 3, 0.55)} tex={`${v27()} \\times ${a37()} = 999`} size={80} />
        <Eq x={960} y={400} center start={at(scene, 4, 0.2)} tex={`${frac('1')} = \\dfrac{1 \\times ${v27()}}{${a37()} \\times ${v27()}} = \\dfrac{${v27()}}{999}`} size={80} />
        <DStrip x={960} y={640} center size={76} digits="027" n={3} start={at(scene, 5, 0.2)} rings={[{ i: 0, color: GRN, at: at(scene, 5, 0.5) }]} />
      </Vis>
      <Vis a={p3a} b={p4a}>
        <Eq x={960} y={260} center start={at(scene, 6, 0.4)} tex={`${frac('36')} = \\dfrac{36 \\times ${v27()}}{${a37()} \\times ${v27()}} = \\dfrac{972}{999}`} size={80} />
        {['9', '7', '2'].map((d, i) => (
          <Tile key={d} x={820 + i * 130} y={500} start={at(scene, 7, 0.1 + 0.08 * i)} color={GRN} fill={C.primarySoft} w={110} h={120} size={72}>{d}</Tile>
        ))}
        <Tag x={1250} y={525} start={at(scene, 7, 0.3)} color={GRN} size={44}>fits in 3 digits</Tag>
        <Tag x={960} y={700} center start={at(scene, 7, 0.75)} color={OK} size={56}>36 again!</Tag>
      </Vis>
      <Vis a={p4a}>
        <Card x={260} y={260} w={1400} start={at(scene, 8, 0.1)} color={GRN} style={{ textAlign: 'center', fontSize: 56, fontWeight: 800, lineHeight: 1.35, padding: '30px 40px' }}>
          Bottom number divides 999 →<br />every such fraction is one of our decimals
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const Head: React.FC<{ letter: string; v: string; a: number; b?: number }> = ({ letter, v, a, b }) => (
  <Say x={190} y={165} start={a} end={b} size={68}>
    <span style={{ color: ERR }}>{letter}</span>
    <span style={{ color: C.muted }}> · </span>
    {v}
  </Say>
);
const Traps: SceneComponent = ({ scene }) => {
  const a2 = at(scene, 2, 0);
  const a4 = at(scene, 4, 0);
  const a6 = at(scene, 6, 0);
  const a7 = at(scene, 7, 0);
  const groups = range(12);
  const gcol = [GRN, VIO, AMB, C.blue];
  return (
    <Bg>
      <Head letter="D" v="37" a={4} b={a2} />
      <Head letter="B" v="27" a={a2} b={a4} />
      <Head letter="A" v="12" a={a4} b={a7} />
      <Head letter="E" v="999" a={a7} />
      {/* D */}
      <Vis b={a2}>
        {[['27', 0.2], ['54', 0.3], ['…', 0.4], ['999', 0.6]].map(([t, p], i) =>
          t === '…' ? (
            <Say key={t} x={190 + i * 190 + 40} y={360} start={at(scene, 0, p as number)} size={64} color={C.muted}>…</Say>
          ) : (
            <Tile key={t} x={190 + i * 190} y={330} start={at(scene, 0, p as number)} color={t === '999' ? ERR : VIO} size={56} w={160}>{t}</Tile>
          ),
        )}
        <Eq x={1000} y={320} start={at(scene, 1, 0.3)} tex={`0.\\overline{999} = 1 = \\dfrac{1}{1}`} size={80} color={ERR} />
        <Tag x={1000} y={520} start={at(scene, 1, 0.65)} color={ERR} size={44}>no 37 at all</Tag>
      </Vis>
      {/* B */}
      <Vis a={a2} b={a4}>
        <Tag x={190} y={320} start={at(scene, 2, 0.4)} color={AMB} size={48}>multiples of 37</Tag>
        <Eq x={190} y={440} start={at(scene, 3, 0.1)} tex={`${a37()} \\times 1, \\ \\dots, \\ ${a37()} \\times 27`} size={70} />
        <Tag x={1200} y={460} start={at(scene, 3, 0.45)} color={OK} size={48}>27 numbers</Tag>
        <Eq x={190} y={640} start={at(scene, 3, 0.7)} tex={`${v27()} \\times ${a37(red('\\cancel{37}'))}`} size={80} />
        <Tag x={700} y={660} start={at(scene, 3, 0.8)} color={ERR} size={44}>cancels the 37</Tag>
      </Vis>
      {/* A */}
      <Vis a={a4} b={a7}>
        <Vis b={a6}>
          {['027', '270', '702'].map((d, i) => (
            <Eq key={d} x={190} y={290 + i * 140} start={at(scene, 4, 0.5 + 0.1 * i)} tex={`0.\\overline{${d}}`} size={84} />
          ))}
          <Eq x={900} y={300} start={at(scene, 5, 0.1)} tex={`270 = 27 \\times 10 \\Rightarrow \\dfrac{10}{${a37()}}`} size={60} />
          <Eq x={900} y={520} start={at(scene, 5, 0.55)} tex={`702 = 27 \\times 26 \\Rightarrow \\dfrac{26}{${a37()}}`} size={60} />
        </Vis>
        <Vis a={a6}>
          {groups.map((g) => {
            const gx = 270 + (g % 6) * 230;
            const gy = 280 + Math.floor(g / 6) * 150;
            const st = at(scene, 6, 0.05 + 0.04 * g);
            return (
              <Tile key={g} x={gx} y={gy} start={st} color={gcol[g % 4]} fill={C.card} w={200} h={110}>
                <span style={{ display: 'flex', gap: 12 }}>
                  {range(3).map((k) => (
                    <span key={k} style={{ width: 40, height: 40, borderRadius: 10, background: gcol[g % 4] }} />
                  ))}
                </span>
              </Tile>
            );
          })}
          <Eq x={960} y={640} center start={at(scene, 6, 0.62)} tex="36 \div 3 = 12" size={110} />
        </Vis>
      </Vis>
      {/* E */}
      <Vis a={a7}>
        <Eq x={960} y={300} center start={at(scene, 7, 0.1)} tex="N = 1 \ \dots \ 999" size={100} />
        <Tag x={960} y={500} center start={at(scene, 7, 0.45)} color={ERR} size={50}>every block counted</Tag>
        <Tag x={960} y={620} center start={at(scene, 7, 0.75)} color={ERR} size={50}>most don't give 37</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={230} w={1600} start={0} style={{ fontSize: 62, fontWeight: 700, lineHeight: 1.35, padding: '30px 44px' }}>
      Same decimals <Tex tex="0.\overline{abc}" size={90} />. For how many is the denominator <Mark on={at(scene, 0, 0.75)}>27</Mark>?
    </Card>
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const h3 = at(scene, 3, 0);
  const h5 = at(scene, 5, 0);
  return (
    <Bg>
      <Vis b={h3}>
        <Anchor x={560} y={190} start={at(scene, 0, 0.1)} tagCancel={{ a: at(scene, 0, 0.5), text: '37 must cancel', factor: 37 }} tagStay={{ a: at(scene, 0, 0.75), text: 'whole 27 stays' }} />
      </Vis>
      <Vis a={at(scene, 1, 0.1)} b={h3}>
        <Eq x={1030} y={190} start={at(scene, 1, 0.25)} tex={`\\dfrac{\\cancel{${a37()}} \\times k}{\\cancel{${a37()}} \\times ${v27()}} = \\dfrac{k}{${v27()}}`} size={64} />
      </Vis>
      <Vis a={at(scene, 2, 0)} b={h3}>
        <Tag x={1030} y={400} start={at(scene, 2, 0.15)} color={GRN} size={44}>k = 1 … 26</Tag>
        <Eq x={1030} y={510} start={at(scene, 2, 0.55)} tex={`k = 27 \\Rightarrow \\dfrac{999}{999} = 1`} size={56} color={ERR} />
      </Vis>
      <Vis a={h3} b={h5}>
        <Eq x={960} y={200} center start={at(scene, 3, 0.35)} tex={`${red('\\dfrac{3}{27} = \\dfrac{1}{9}')}`} size={100} />
        <Say x={960} y={470} center start={at(scene, 4, 0.05)} size={46} color={C.muted}>{'k up to 26'}</Say>
        {[['3', 0.2], ['6', 0.36], ['…', 0.55], ['24', 0.7]].map(([t, p], i) =>
          t === '…' ? (
            <Say key={t} x={500 + i * 220 + 40} y={610} start={at(scene, 4, p as number)} size={64} color={C.muted}>…</Say>
          ) : (
            <Tile key={t} x={500 + i * 220} y={580} start={at(scene, 4, p as number)} color={ERR} fill="rgba(239,67,67,0.10)" size={56} w={170}>{t}</Tile>
          ),
        )}
        <Tag x={1480} y={595} start={at(scene, 4, 0.85)} color={ERR} size={52}>8 of them</Tag>
      </Vis>
      <Vis a={h5}>
        <Eq x={760} y={340} center start={at(scene, 5, 0.1)} tex="26 - 8 = 18" size={150} />
        <Confetti x={1500} y={560} start={at(scene, 5, 0.8)} seed={9} />
        <Answer x={1500} y={560} value="18" start={at(scene, 5, 0.8)} chime={CHIME} />
      </Vis>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const r3 = at(scene, 2, 0);
  return (
    <Bg>
      <Vis b={r3}>
        <Card x={360} y={150} w={1200} start={at(scene, 0, 0.1)} style={{ textAlign: 'center', padding: '14px 24px' }}>
          <Tex tex="0.\overline{abc} = \dfrac{abc}{999}" size={90} />
        </Card>
        <Eq x={960} y={420} center start={at(scene, 1, 0.1)} tex={`999 = ${v27()} \\times ${a37()}`} size={80} />
        <Card x={150} y={560} w={780} start={at(scene, 1, 0.5)} style={{ textAlign: 'center', padding: '14px 20px' }}>
          <Tex tex={`\\dfrac{?}{${a37()}}`} size={80} />
          <div style={{ fontSize: 40, fontWeight: 800, color: VIO }}>cancel all 27, keep the 37</div>
        </Card>
        <Card x={990} y={560} w={780} start={at(scene, 1, 0.75)} style={{ textAlign: 'center', padding: '14px 20px' }}>
          <Tex tex={`\\dfrac{?}{${v27()}}`} size={80} />
          <div style={{ fontSize: 40, fontWeight: 800, color: AMB }}>cancel all 37, keep the 27</div>
        </Card>
      </Vis>
      <Vis a={r3}>
        <Card x={420} y={300} w={1080} start={at(scene, 2, 0.15)} color={ERR} style={{ textAlign: 'center', padding: '24px' }}>
          <Tex tex="0.\overline{999} = 1" size={110} />
        </Card>
      </Vis>
      <SignOff start={at(scene, 3, 0.1)} text="Try two-digit blocks next!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-fraction': Frac1,
  'sol1-factor': Factor,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the repeating strip over "= ?/37" ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Think</span>, <span key="b" style={{ color: ERR }}>it&apos;s 37?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <DStrip size={76} n={2} start={-20} style={{ position: 'relative' }} />
      <div style={{ marginLeft: -60 }}>
        <Tex tex={`= \\dfrac{?}{${a37()}}`} size={120} />
      </div>
    </div>
  </ThumbFrame>
);

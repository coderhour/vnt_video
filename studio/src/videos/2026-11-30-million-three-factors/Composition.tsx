import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { BrandMark, SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-30-million-three-factors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);
const TWO = C.primary;
const FIVE = C.violet;
const BX = [560, 960, 1360];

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
    <div style={{ position: 'absolute', left: c ? x - 600 : x, width: c ? 1200 : undefined, top: y, display: 'flex', justifyContent: c ? 'center' : 'flex-start', transform: `scale(${s})`, transformOrigin: c ? '50% 50%' : '0 50%' }}>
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

const Tok: React.FC<{ p: 2 | 5; x: number; y: number; size?: number; start?: number; o?: number }> = ({ p, x, y, size = 64, start = -99, o = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: p === 2 ? TWO : FIVE, color: '#fff', fontSize: size * 0.63, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, opacity: o, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
      {p}
    </div>
  );
};

/** □ × □ × □ = N. `vals` fills the boxes, `prods` prints a product under each. */
const BOXH = 170;
const Slots: React.FC<{ y: number; vals?: React.ReactNode[]; prods?: (string | null)[]; eq?: string | null; start?: number; out?: number; hl?: string }> = ({ y, vals, prods, eq = '= 1,000,000', start = -99, out, hl }) => (
  <Vis a={start} out={out}>
    {BX.map((x, i) => (
      <div key={i}>
        <div style={{ position: 'absolute', left: x - 130, top: y - BOXH / 2, width: 260, height: BOXH, boxSizing: 'border-box', borderRadius: 28, background: C.card, border: `6px solid ${hl ?? C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.ink, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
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

/** token position inside slot i: k-th of up to 6, 3 per row */
const tokPos = (slot: number, k: number, y: number): [number, number] => [BX[slot] + ((k % 3) - 1) * 78, y + (Math.floor(k / 3) - 0.5) * 78];

const Dot: React.FC<{ x: number; y: number; start: number; r?: number; color?: string }> = ({ x, y, start, r = 26, color = C.primary }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, transform: `scale(${s})` }} />;
};

// ---------- the question card ----------
const QCard: React.FC<{ y?: number; size?: number; start?: number; m?: number[] }> = ({ y = 130, size = 46, start = -99, m = [] }) => (
  <Card x={120} y={y} w={1680} start={start} style={{ padding: '20px 36px' }}>
    <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
      In how many ways can 1,000,000 be written as a <Mark on={m[0] ?? 1e9}>product of three positive whole numbers</Mark>? <Mark on={m[1] ?? 1e9}>Order doesn&apos;t matter.</Mark>{' '}
      <Mark on={m[2] ?? 1e9}>Factors may be equal</Mark>, and <Mark on={m[3] ?? 1e9}>ones are allowed</Mark>.
    </div>
  </Card>
);
const VCard: React.FC<{ y?: number; size?: number; start?: number }> = ({ y = 130, size = 46, start = -99 }) => (
  <Card x={120} y={y} w={1680} start={start} style={{ padding: '20px 36px' }}>
    <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
      In how many ways can 10,000 be written as a product of three positive whole numbers? Same rules: order doesn&apos;t matter, equal factors and ones are allowed.
    </div>
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const bump = 1 + 0.06 * Math.max(0, Math.sin(((f - l(0, 0.5)) / 30) * Math.PI)) * (f > l(0, 0.5) && f < l(0, 0.5) + 30 ? 1 : 0);
  return (
    <Bg>
      <Slots y={260} start={-99} />
      <div style={{ position: 'absolute', left: 560, width: 800, top: 450, display: 'flex', justifyContent: 'center', transform: `scale(${bump})` }}>
        <div style={{ background: C.card, borderRadius: 30, padding: '10px 50px', boxShadow: '0 8px 28px rgba(30,40,80,0.12)', fontSize: 110, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap' }}>784 orders</div>
      </div>
      <Eq x={820} y={620} c tex="784 \div 6 = 130.67\ldots" size={92} start={l(1, 0.05)} />
      <Stamp x={1560} y={700} start={l(1, 0.45)}>not whole!</Stamp>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const starts = [l(4, 0.1), l(4, 0.4), l(4, 0.7), l(5, 0.1), l(5, 0.55)];
  return (
    <Bg>
      <QCard start={l(0, 0.1)} m={[l(2, 0.5), l(3, 0.08), l(3, 0.4), l(3, 0.75)]} />
      <Choices x={400} y={470} start={(i) => starts[i]} items={['123', '138', '139', '154', '784']} />
      <Slots y={720} start={l(0, 0.1)} vals={['?', '?', '?']} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const rows = [['2', '1', '500,000'], ['1', '500,000', '2'], ['500,000', '2', '1']];
  const col = ease(f, l(1, 0.55), 18);
  const fadeRows = 1 - ease(f, l(2, 0), 10);
  const row0 = f < l(2, 0);
  return (
    <Bg>
      <Slots y={220} vals={f < l(2, 0.02) ? ['2', '1', '500,000'].map((v) => <span key={v} style={{ fontSize: v.length > 3 ? 56 : 72 }}>{v}</span>) : ['100', '100', '100'].map((v, i) => <span key={i} style={{ fontSize: 72 }}>{v}</span>)} hl={f >= l(2, 0.02) ? C.green : undefined} />
      {fadeRows > 0 && (
        <div style={{ opacity: fadeRows }}>
          {rows.map((r, i) => {
            const y0 = 470 + i * 100;
            const y = y0 + (470 + 100 - y0) * col;
            const o = i === 1 ? 1 : 1 - col;
            return (
              <div key={i} style={{ position: 'absolute', left: 360, width: 800, top: y, display: 'flex', justifyContent: 'center', opacity: o * ease(f, l(1, 0.05 + 0.12 * i), 10) }}>
                <Tex tex={`${r[0].replace(',', '{,}')} \\times ${r[1].replace(',', '{,}')} \\times ${r[2].replace(',', '{,}')}`} size={64} />
              </div>
            );
          })}
        </div>
      )}
      {row0 && <Tag x={1250} y={540} start={l(1, 0.65)} color={C.green} size={60}>= 1 way</Tag>}
      <Vis a={l(2, 0.1)}>
        <div style={{ position: 'absolute', left: 560, width: 800, top: 470, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24 }}>
          <Tex tex="100 \times 100 \times 100 = 10^6" size={64} />
        </div>
      </Vis>
      <Vis a={l(2, 0.15)}>
        <div style={{ position: 'absolute', left: 1450, top: 480, width: 400, display: 'flex', alignItems: 'center', gap: 18, fontSize: 56, fontWeight: 900, color: C.green }}>
          <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          allowed
        </div>
      </Vis>
      <div style={{ position: 'absolute', left: 360, width: 1200, top: 760, textAlign: 'center', fontSize: 56, fontWeight: 600, color: C.ink }}>
        <Mark on={l(2, 0.35)}>order doesn&apos;t matter</Mark>
      </div>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard y={120} size={40} />
    <Countdown scene={scene} seconds={5} x={960} y={650} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard y={120} size={40} />
    <Countdown scene={scene} seconds={5} x={960} y={650} tick={TICK} />
  </Bg>
);

// ---------- sol1-primes ----------
const Sol1Primes: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const t2 = (i: number) => 960 + (i - 2.5) * 96;
  return (
    <Bg>
      <Eq x={960} y={150} c tex="1{,}000{,}000" size={96} out={l(1, 0.05)} />
      <Eq x={960} y={150} c tex="1{,}000{,}000 = 10^6 = 2^6 \times 5^6" size={84} start={l(1, 0.08)} />
      {range(6).map((i) => (
        <Tok key={`a${i}`} p={2} x={t2(i)} y={600} start={l(1, 0.45) + i * 5} />
      ))}
      {range(6).map((i) => (
        <Tok key={`b${i}`} p={5} x={t2(i)} y={700} start={l(1, 0.7) + i * 5} />
      ))}
      <Slots y={380} start={l(2, 0.1)} eq={null} vals={['?', '?', '?']} />
      <Tag x={960} y={775} c color={C.violet} start={l(2, 0.35)} size={44}>each factor takes some twos and some fives</Tag>
    </Bg>
  );
};

// ---------- sol1-twos ----------
const STAIR_Y = (r: number) => 170 + r * 100;
const SX = (j: number) => 480 + j * 70;
const Sol1Twos: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const t0 = l(1, 0.18);
  const t1 = l(1, 0.97);
  const stepping = f >= t0;
  const s = Math.min(6, Math.max(0, Math.floor(((f - t0) / (t1 - t0)) * 7)));
  const slotY = 300;
  const k2 = 6 - s; // twos in slot 2
  const k3 = s;
  const bankX = (i: number) => 960 + (i - 2.5) * 96;
  const stairs = [0, 1, 2, 3, 4, 5, 6];
  const rowStart = (r: number) => (r === 0 ? 0 : r === 1 ? l(2, 0.02) : l(2, [0, 0.02, 0.4, 0.54, 0.68, 0.8, 0.9][r]));
  const lab = (r: number) => `${r} ${r === 1 ? 'two' : 'twos'}: ${7 - r}`;
  return (
    <Bg>
      <Slots y={slotY} start={-99} out={l(2, 0)} eq={null} prods={stepping ? ['1', String(2 ** k2), String(2 ** k3)] : [null, null, null]} />
      {/* bank of six twos, before they are shared out */}
      <Vis a={l(0, 0.3)} out={t0}>
        {range(6).map((i) => (
          <Tok key={i} p={2} x={bankX(i)} y={640} start={l(0, 0.3) + i * 4} />
        ))}
      </Vis>
      {stepping && f < l(2, 0) && (
        <>
          {range(k2).map((k) => {
            const [x, y] = tokPos(1, k, slotY);
            return <Tok key={`s${k}`} p={2} x={x} y={y} start={-99} />;
          })}
          {range(k3).map((k) => {
            const [x, y] = tokPos(2, k, slotY);
            return <Tok key={`t${k}`} p={2} x={x} y={y} start={-99} />;
          })}
        </>
      )}
      {/* row "0 twos: 7" fills one dot per split */}
      <Vis a={t0} out={l(2, 0)}>
        <div style={{ position: 'absolute', left: 330, top: 600, fontSize: 52, fontWeight: 800 }}>0 twos: 7</div>
        {range(7).map((j) => (
          <div key={j} style={{ position: 'absolute', left: 660 + j * 70 - 26, top: 640 - 26 + 0, width: 52, height: 52, borderRadius: '50%', background: j <= s ? C.primary : C.line }} />
        ))}
        <div style={{ position: 'absolute', left: 1230, top: 590, fontSize: 84, fontWeight: 900, color: C.violet }}>×{s + 1}</div>
      </Vis>
      {/* the staircase */}
      {stairs.map((r) => (
        <Vis key={r} a={r === 0 ? l(2, 0.02) : rowStart(r)}>
          <div style={{ position: 'absolute', left: 110, top: STAIR_Y(r) - 30, fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', color: r === 0 ? C.ink : C.ink }}>{lab(r)}</div>
          {range(7 - r).map((j) => (
            <Dot key={j} x={SX(j) + 80} y={STAIR_Y(r)} start={r === 0 ? l(2, 0.02) + j * 2 : rowStart(r) + j * 3} />
          ))}
        </Vis>
      ))}
      <Eq x={1040} y={330} tex="7+6+5+4+3+2+1" size={60} start={l(3, 0.15)} />
      <Eq x={1040} y={440} tex="= 28" size={110} color={C.green} start={l(3, 0.55)} />
    </Bg>
  );
};

// ---------- sol1-ordered ----------
const Sol1Ordered: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Card x={200} y={180} w={700} start={l(0, 0.05)} color={TWO} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <span style={{ display: 'inline-flex', gap: 8 }}>{range(3).map((i) => <span key={i} style={{ width: 52, height: 52, borderRadius: '50%', background: TWO, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</span>)}</span>
        <span style={{ fontSize: 64, fontWeight: 900 }}>28 ways</span>
      </Card>
      <Card x={1020} y={180} w={700} start={l(0, 0.35)} color={FIVE} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <span style={{ display: 'inline-flex', gap: 8 }}>{range(3).map((i) => <span key={i} style={{ width: 52, height: 52, borderRadius: '50%', background: FIVE, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>5</span>)}</span>
        <span style={{ fontSize: 64, fontWeight: 900 }}>28 ways</span>
      </Card>
      <Eq x={960} y={400} c tex="28 \times 28 = 784" size={130} start={l(1, 0.4)} />
      <Tag x={960} y={640} c color={C.violet} size={56} start={l(1, 0.7)}>784 ordered products</Tag>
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
  const l = L(scene);
  const perms = [['2', '5', '100,000'], ['2', '100,000', '5'], ['5', '2', '100,000'], ['5', '100,000', '2'], ['100,000', '2', '5'], ['100,000', '5', '2']];
  return (
    <Bg>
      {perms.map((p, i) => (
        <Card key={i} x={110 + (i % 3) * 580} y={150 + Math.floor(i / 3) * 110} w={540} h={92} start={l(0, 0.12 + 0.1 * i)} style={{ padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {p.join(' · ')}
        </Card>
      ))}
      <Tag x={110} y={405} start={l(0, 0.8)} color={C.violet} size={48}>6 orders</Tag>
      <Eq x={760} y={400} tex="784 \div 6" size={96} start={l(1, 0.15)} />
      <Stamp x={1450} y={400} start={l(1, 0.5)}>not whole</Stamp>
      {TYPES.map((ty, i) => (
        <Card key={i} x={110 + i * 600} y={590} w={560} h={230} start={l(2, 0.1 + 0.2 * i)} color={ty.c} style={{ textAlign: 'center', paddingTop: 22 }}>
          <div style={{ fontSize: 56, fontWeight: 900 }}>{ty.t}</div>
          <div style={{ fontSize: 80, fontWeight: 900, color: C.muted, marginTop: 8 }}>? orders</div>
        </Card>
      ))}
    </Bg>
  );
};

// ---------- sol1-equal ----------
const EQ_CELLS = [[1, 5, 25, 125], [2, 10, 50, 250], [4, 20, 100, 500], [8, 40, 200, 1000]];
const Sol1Equal: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const gx = 1050;
  const cw = 190;
  const ch = 118;
  const gy = 190;
  const x0 = ease(f, l(4, 0.3), 14);
  return (
    <Bg>
      <Eq x={110} y={150} tex="100 \times 100 \times 100 = 10^6" size={56} start={l(0, 0.35)} />
      <Tag x={110} y={250} start={l(0, 0.7)} color={C.green} size={44}>1 product · 1 order</Tag>
      <Eq x={110} y={350} tex="a \times a \times c" size={64} start={l(1, 0.25)} />
      <Eq x={560} y={350} tex="a^2 \mid 10^6" size={64} start={l(1, 0.65)} />
      <Eq x={110} y={460} tex="a = 2^i \cdot 5^j,\; i \le 3,\; j \le 3" size={52} start={l(2, 0.2)} />
      {/* 4x4 values of a */}
      <Vis a={l(3, 0.05)}>
        {EQ_CELLS.map((row, i) =>
          row.map((v, j) => {
            const hit = v === 100;
            const st = l(3, 0.1 + 0.05 * (i * 4 + j) * 0.8);
            return (
              <div key={`${i}-${j}`} style={{ position: 'absolute', left: gx + j * cw, top: gy + i * ch, width: cw - 12, height: ch - 12, boxSizing: 'border-box', borderRadius: 18, background: C.card, border: `4px solid ${v === 1 ? C.amber : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, st, 8), color: hit && x0 > 0 ? C.muted : C.ink }}>
                {v.toLocaleString('en-US')}
                {hit && x0 > 0 && (
                  <svg width={cw - 12} height={ch - 12} style={{ position: 'absolute', left: -4, top: -4 }}>
                    <line x1={14} y1={ch - 26} x2={14 + (cw - 40) * x0} y2={ch - 26 - (ch - 40) * x0} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
                    <line x1={cw - 26} y1={ch - 26} x2={cw - 26 - (cw - 40) * x0} y2={ch - 26 - (ch - 40) * x0} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
                  </svg>
                )}
              </div>
            );
          }),
        )}
      </Vis>
      <Tag x={gx} y={102} start={l(3, 0.62)} color={C.amber} size={48}>a = 1: 1 · 1 · 1,000,000</Tag>
      <Tag x={gx + 4 * cw - 130} y={gy + 4 * ch + 8} start={l(3, 0.78)} color={C.violet} size={56}>16</Tag>
      <Eq x={110} y={575} tex="16 - 1 = 15" size={80} color={C.green} start={l(4, 0.4)} />
      {['a\\,a\\,c', 'a\\,c\\,a', 'c\\,a\\,a'].map((t, i) => (
        <Card key={i} x={110 + i * 260} y={730} w={240} h={96} start={l(5, 0.1 + 0.15 * i)} style={{ padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={t} size={56} />
        </Card>
      ))}
      <Tag x={900} y={744} start={l(5, 0.6)} color={C.amber} size={48}>3 orders</Tag>
    </Bg>
  );
};

// ---------- sol1-distinct ----------
const ChoiceRow: React.FC<{ y: number; start: number; hi: number }> = ({ y, start, hi }) => {
  const f = useCurrentFrame();
  const vals = ['123', '138', '139', '154', '784'];
  const h = ease(f, hi, 10);
  return (
    <div style={{ position: 'absolute', left: 300, top: y, display: 'flex', gap: 22, opacity: ease(f, start, 10) }}>
      {vals.map((v, i) => (
        <div key={i} style={{ background: i === 2 && h > 0 ? C.green : C.card, color: i === 2 && h > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: i === 2 ? `scale(${1 + 0.1 * h})` : undefined, opacity: i !== 2 && h > 0 ? 1 - 0.55 * h : 1 }}>
          <span style={{ color: i === 2 && h > 0 ? '#fff' : C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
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
const Sol1Distinct: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const ys = [150, 270, 390, 510];
  return (
    <Bg>
      <Eq x={110} y={ys[0]} tex="15 \times 3 = 45" size={72} start={l(0, 0.45)} />
      <Eq x={110} y={ys[1]} tex="784 - 45 - 1 = 738" size={72} start={l(1, 0.45)} />
      <Eq x={110} y={ys[2]} tex="738 \div 6 = 123" size={72} start={l(2, 0.5)} />
      <Eq x={110} y={ys[3]} tex="123 + 15 + 1 =" size={72} start={l(3, 0.4)} />
      <Eq x={780} y={ys[3] - 6} tex="139" size={96} color={C.green} start={l(4, 0.5)} />
      <ChoiceRow y={740} start={l(4, 0.1)} hi={l(4, 0.55)} />
      <Badge x={1500} y={430} value="139" start={l(4, 0.5)} />
      <Chime at={l(4, 0.78)} />
      <Confetti x={1500} y={430} start={l(4, 0.55)} seed={11} />
    </Bg>
  );
};

// ---------- sol2 ----------
const BAR_X = [300, 660, 1020];
const BASE = 700;
const UNIT = 72;
const Sol2: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const solid = [6, 3, 1];
  const ghostStart = [1e9, l(2, 0.45), l(3, 0.45)];
  const labels = ['all different', 'two equal', 'all equal'];
  const counts = ['123 products', '15 products', '1 product'];
  const showGoal = ease(f, l(0, 0.5), 12);
  return (
    <Bg>
      {range(3).map((b) => (
        <Vis key={b} a={l(0, 0.15 + 0.15 * b)}>
          {range(6).map((k) => {
            const isSolid = k < solid[b];
            const st = isSolid ? 0 : ghostStart[b] + (k - solid[b]) * 5;
            const gh = ease(f, st, 8);
            return (
              <div key={k} style={{ position: 'absolute', left: BAR_X[b] - 70, top: BASE - (k + 1) * UNIT, width: 140, height: UNIT - 8, borderRadius: 14, background: isSolid ? [C.blue, C.amber, C.primary][b] : `rgba(239,67,67,${0.16 * gh})`, border: isSolid ? undefined : `4px dashed rgba(239,67,67,${0.35 + 0.65 * gh})`, boxSizing: 'border-box', opacity: isSolid ? 1 : 0.5 + 0.5 * gh }} />
            );
          })}
          <div style={{ position: 'absolute', left: BAR_X[b] - 180, width: 360, top: BASE + 10, textAlign: 'center', fontSize: 46, fontWeight: 900 }}>{labels[b]}</div>
          <div style={{ position: 'absolute', left: BAR_X[b] - 180, width: 360, top: BASE + 66, textAlign: 'center', fontSize: 48, fontWeight: 700, color: C.muted }}>{counts[b]}</div>
        </Vis>
      ))}
      <div style={{ position: 'absolute', left: BAR_X[0] - 100, width: 1200, top: BASE - 6 * UNIT - 4, height: 0, borderTop: `4px dashed ${C.violet}`, opacity: 0.0 * showGoal }} />
      <Tag x={1250} y={150} start={l(0, 0.55)} color={C.violet} size={44}>each shown 6 times</Tag>
      <Tag x={BAR_X[1]} y={BASE - 6 * UNIT - 110} c start={l(2, 0.55)} color={C.red} size={44}>+3 × 15 = 45</Tag>
      <Tag x={BAR_X[2]} y={BASE - 6 * UNIT - 110} c start={l(3, 0.5)} color={C.red} size={52}>+5</Tag>
      <Tag x={1250} y={490} start={l(1, 0.3)} color={C.violet} size={56}>÷ 6</Tag>
      <Eq x={1250} y={250} tex="784 + 45 + 5 = 834" size={54} start={l(4, 0.55)} />
      <Eq x={1250} y={360} tex="834 \div 6 = 139" size={64} color={C.green} start={l(5, 0.5)} />
      <Tag x={1250} y={600} start={l(6, 0.55)} color={C.green} size={48}>special cases are few</Tag>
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
  const l = L(scene);
  const T: React.CSSProperties = { fontSize: 48, fontWeight: 800 };
  return (
    <Bg>
      <TrapRow y={130} h={110} start={l(1, 0.1)} letter="A" val="123" color={C.red}>
        <div style={T}>only the all-different products</div>
      </TrapRow>
      <TrapRow y={250} h={110} start={l(2, 0.1)} letter="B" val="138" color={C.red}>
        <div style={{ ...T, display: 'flex', alignItems: 'center', gap: 28 }}><Tex tex="123 + 15 = 138" size={54} /><span>forgot 100 · 100 · 100</span></div>
      </TrapRow>
      <TrapRow y={370} h={110} start={-99} letter="C" val="139" color={C.green}>
        <div style={{ ...T, color: C.green }}>✓ the right count</div>
      </TrapRow>
      <TrapRow y={490} h={190} start={l(3, 0.1)} letter="D" val="154" color={C.red}>
        <div style={T}>a a c counted twice</div>
        <Vis a={l(4, 0.2)}><div style={{ position: 'absolute', left: 0, top: 0 }} /></Vis>
        <div style={{ opacity: ease(useCurrentFrame(), l(4, 0.2), 10), marginTop: 6 }}>
          <Tex tex="123 + 2 \times 15 + 1 = 123 + 30 + 1 = 154" size={52} />
        </div>
      </TrapRow>
      <TrapRow y={700} h={110} start={l(0, 0.1)} letter="E" val="784" color={C.red}>
        <div style={T}>every order counted</div>
      </TrapRow>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <VCard start={l(0, 0.1)} />
      <Slots y={560} eq="= 10,000" start={l(0, 0.5)} vals={['?', '?', '?']} />
      <Tag x={960} y={760} c color={C.violet} size={52} start={l(1, 0.3)}>same rules</Tag>
    </Bg>
  );
};

// ---------- variant-answer ----------
const VA_CELLS = [[1, 5, 25], [2, 10, 50], [4, 20, 100]];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const ys = [130, 225, 320, 415, 510, 605, 700];
  return (
    <Bg>
      <Eq x={110} y={ys[0]} tex="10{,}000 = 2^4 \times 5^4" size={64} start={l(0, 0.4)} />
      <Eq x={110} y={ys[1]} tex="5+4+3+2+1 = 15" size={64} start={l(1, 0.4)} />
      <Eq x={110} y={ys[2]} tex="15 \times 15 = 225" size={64} start={l(2, 0.4)} />
      <Eq x={110} y={ys[3]} tex="a = 2^i \cdot 5^j,\; i, j \le 2" size={52} start={l(3, 0.15)} />
      <Vis a={l(3, 0.25)}>
        {VA_CELLS.map((row, i) =>
          row.map((v, j) => (
            <div key={`${i}-${j}`} style={{ position: 'absolute', left: 1190 + j * 190, top: 150 + i * 118, width: 178, height: 106, boxSizing: 'border-box', borderRadius: 18, background: C.card, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, l(3, 0.25 + 0.04 * (i * 3 + j)), 8) }}>{v}</div>
          )),
        )}
      </Vis>
      <Tag x={1190 + 285} y={520} c={false} start={l(3, 0.8)} color={C.violet} size={56}>9</Tag>
      <Eq x={110} y={ys[4]} tex="10{,}000 \text{ is not a cube} \to 0" size={58} start={l(4, 0.4)} />
      <Eq x={110} y={ys[5]} tex="9 \times 3 = 27" size={64} start={l(5, 0.4)} />
      <Eq x={110} y={ys[6]} tex="225 + 27 = 252,\; 252 \div 6 = 42" size={60} start={l(6, 0.1)} />
      <Badge x={1650} y={725} value="42" start={l(6, 0.75)} />
      <Chime at={l(6, 0.9)} />
      <Confetti x={1650} y={725} start={l(6, 0.8)} seed={7} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Card x={160} y={190} w={1600} start={l(0, 0.1)} color={C.primary} style={{ padding: '30px 50px', textAlign: 'center' }}>
        <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.25 }}>Sort by how many factors are equal:</div>
        <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.25, color: C.primary }}>each type repeats 6, 3 or 1 times</div>
      </Card>
      {TYPES.map((ty, i) => (
        <Card key={i} x={160 + i * 550} y={560} w={500} h={170} start={l(0, 0.45 + 0.12 * i)} color={ty.c} style={{ textAlign: 'center', paddingTop: 16 }}>
          <div style={{ fontSize: 48, fontWeight: 800 }}>{ty.t}</div>
          <div style={{ fontSize: 70, fontWeight: 900, color: ty.c }}>{['6', '3', '1'][i]} {i === 2 ? 'order' : 'orders'}</div>
        </Card>
      ))}
      <SignOff start={l(1, 0.1)} text="Happy solving!" />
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
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Just</span>, <span key="b">Divide</span>, <span key="c" style={{ color: C.red }}>by 6?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {[2, 5, 2, 5, 2].map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: 60 + i * 112, top: 30 + (i % 2) * 40, width: 84, height: 84, borderRadius: '50%', background: p === 2 ? TWO : FIVE, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${(i - 2) * 6}deg)` }}>{p}</div>
      ))}
      {[0, 1, 2].map((i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 6 + i * 218, top: 190, width: 180, height: 200, borderRadius: 30, background: '#fff', border: `8px solid ${C.line}`, boxShadow: '0 8px 26px rgba(30,40,80,0.12)' }} />
          {i < 2 && <div style={{ position: 'absolute', left: 186 + i * 218, width: 38, top: 250, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted }}>×</div>}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, width: 640, top: 430, textAlign: 'center', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap' }}>= 1,000,000</div>
    </div>
  </ThumbFrame>
);

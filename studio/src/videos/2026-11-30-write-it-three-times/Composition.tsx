import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-write-it-three-times';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.green;
const VIO = C.violet;
const RED = C.red;
const GOLD = '#f2a900';
const COL = [C.primary, C.violet, C.blue];
const COLSOFT = ['rgba(12,194,129,0.16)', 'rgba(123,97,255,0.14)', 'rgba(60,131,246,0.16)'];

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, start, out, size = 56, color = C.ink }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.muted, size = 42, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, fontSize: size, fontWeight: 800, color }}>
    {children}
  </Fade>
);

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? GREEN : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Dashed or solid rounded box around some maths. */
const Boxed: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; tex: string; size?: number; label?: string; solid?: boolean }> = ({ x, y, start, out, color = VIO, tex, size = 56, label, solid = true }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ border: `6px ${solid ? 'solid' : 'dashed'} ${color}`, borderRadius: 22, padding: '8px 26px', background: color === GREEN ? 'rgba(33,196,93,0.12)' : COLSOFT[1], display: 'inline-block' }}>
      <Tex tex={tex} size={size} color={C.ink} />
    </div>
    {label && <div style={{ fontSize: 40, fontWeight: 900, color, marginTop: 6, textAlign: 'center' }}>{label}</div>}
  </Fade>
);

type ChipKind = 'plain' | 'ok' | 'grey' | 'bad';
const Chip: React.FC<{ start: number; kind?: ChipKind; strike?: number; size?: number; children: React.ReactNode; flash?: [number, number] }> = ({ start, kind = 'plain', strike, size = 48, children, flash }) => {
  const f = useCurrentFrame();
  const bg = kind === 'ok' ? GREEN : kind === 'bad' ? RED : kind === 'grey' ? '#e6e8ef' : C.card;
  const fg = kind === 'ok' || kind === 'bad' ? '#fff' : kind === 'grey' ? C.muted : C.ink;
  const sk = strike === undefined ? 0 : ease(f, strike, 10);
  const pl = flash ? pulse(f, flash[0], flash[1]) : 0;
  return (
    <div style={{ ...fadeUp(f, start, 10), position: 'relative', background: bg, color: fg, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: pl > 0 ? `${6 * pl}px solid ${GOLD}` : undefined }}>
      {children}
      {sk > 0 && <div style={{ position: 'absolute', left: 10, top: '50%', height: 8, width: `calc(${sk * 100}% - 20px)`, background: RED, borderRadius: 4, transform: 'rotate(-5deg)' }} />}
    </div>
  );
};

const ChipRow: React.FC<{ x: number; y: number; w?: number; gap?: number; out?: number; children: React.ReactNode }> = ({ x, y, w = 900, gap = 16, out, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, alignItems: 'center', opacity: o }}>{children}</div>;
};

/** Digit-tile strip: each copy of n is a coloured block. */
const stripW = (chunks: string[], tile: number) => chunks.reduce((s, c) => s + c.length * tile * 0.85 + (c.length - 1) * 5 + 24 + 8, 0) + 14 * (chunks.length - 1);
const Strip: React.FC<{ chunks: string[]; x: number; y: number; tile?: number; starts?: number[]; out?: number; flash?: [number, number] }> = ({ chunks, x, y, tile = 100, starts, out, flash }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  const pl = flash ? pulse(f, flash[0], flash[1]) : 0;
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, alignItems: 'center', opacity: o, transform: `scale(${1 + 0.04 * pl})`, transformOrigin: 'left center' }}>
      {chunks.map((c, i) => {
        const p = ease(f, starts?.[i] ?? -20, 14);
        return (
          <div key={i} style={{ display: 'flex', gap: 5, padding: 8, borderRadius: 18, background: COLSOFT[i % 3], border: `4px solid ${COL[i % 3]}`, opacity: p, transform: `translateX(${(1 - p) * -70}px)` }}>
            {c.split('').map((d, j) => (
              <div key={j} style={{ width: tile * 0.85, height: tile * 1.1, borderRadius: 10, background: C.card, color: COL[i % 3], fontSize: tile * 0.75, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {d}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; q?: number; children: React.ReactNode; color?: string; size?: number; out?: number }> = ({ x, y, start, q, children, color = VIO, size = 76, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  const pl = q === undefined ? 0 : pulse(f, q, q + 30);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${(0.9 + 0.1 * o) * (1 + 0.1 * pl)})`, transformOrigin: 'left center', background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '6px 34px', boxShadow: '0 8px 24px rgba(30,40,80,0.10)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

// ---------- question cards ----------
const Q3: React.FC<{ scene?: Scene; x?: number; y?: number; w?: number; size?: number }> = ({ scene, x = 100, y = 130, w = 1720, size = 46 }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: number) => (scene ? at(scene, i, p) : 99999);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Take a positive integer <Mark on={t(1, 0.3)}><Tex tex="n < 1000" size={size + 2} /></Mark>. Write it <Mark on={t(1, 0.65)}>three times in a row</Mark> (<Tex tex="47 \to 474747" size={size + 2} />). For how many <Tex tex="n" size={size + 2} /> is the result{' '}
      <Mark on={t(3, 0.35)}>divisible by <Tex tex="n^2" size={size + 2} /></Mark>?
    </div>
  );
};

const Q2: React.FC<{ scene?: Scene; x?: number; y?: number; w?: number; size?: number }> = ({ scene, x = 100, y = 130, w = 1720, size = 46 }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: number) => (scene ? at(scene, i, p) : 99999);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, scene ? at(scene, 1, 0) : 0) }}>
      Write <Tex tex="n" size={size + 2} /> just <Mark on={t(1, 0.3)}>twice</Mark> (<Tex tex="47 \to 4747" size={size + 2} />). For how many positive <Tex tex="n < 1000" size={size + 2} /> is it <Mark on={t(1, 0.6)}>divisible by <Tex tex="n^2" size={size + 2} /></Mark>?
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = at(scene, 0, 0.6);
  return (
    <>
      <Note x={140} y={120} start={-20} size={44}>13 written three times</Note>
      <Strip chunks={['13', '13', '13']} x={140} y={190} tile={110} />
      <Tag x={1060} y={216} start={-20} q={q}>
        <Tex tex="\div 13^2" size={80} />
        <span style={{ color: GOLD, marginLeft: 16 }}>?</span>
      </Tag>
      <Note x={140} y={500} start={-20} size={44}>47 written three times</Note>
      <Strip chunks={['47', '47', '47']} x={140} y={570} tile={110} />
      <Tag x={1060} y={596} start={-20} q={q + 10}>
        <Tex tex="\div 47^2" size={80} />
        <span style={{ color: GOLD, marginLeft: 16 }}>?</span>
      </Tag>
      <div style={{ position: 'absolute', left: 1060, top: 380, opacity: ease(f, q, 10), fontSize: 46, fontWeight: 800, color: C.muted }}>Which one is a multiple of its own square?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Q3 scene={scene} />
      <Eq x={140} y={520} tex="47 \to" size={84} start={L(2, 0.1)} />
      <Strip chunks={['47', '47', '47']} x={440} y={500} tile={100} starts={[L(2, 0.35), L(2, 0.5), L(2, 0.65)]} />
      <Choices x={140} y={760} start={(i) => L(4, 0.28 + 0.13 * i)} items={['3', '4', '5', '6', '7'].map((v) => <Tex key={v} tex={v} size={56} />)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const rows: [string, string, number][] = [
    ['1 digit', '1 – 9', 0.15],
    ['2 digits', '10 – 99', 0.45],
    ['3 digits', '100 – 999', 0.75],
  ];
  return (
    <>
      {rows.map(([a, b, p], i) => (
        <Fade key={i} start={L(0, p)} style={{ left: 140, top: 150 + i * 140, display: 'flex', alignItems: 'center', gap: 40 }}>
          <div style={{ background: COL[i], color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 48, fontWeight: 900, width: 260, textAlign: 'center' }}>{a}</div>
          <div style={{ fontSize: 68, fontWeight: 900 }}>{b}</div>
        </Fade>
      ))}
      <Fade start={L(1, 0.05)} style={{ left: 140, top: 600, background: C.card, borderRadius: 28, padding: '26px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 52, fontWeight: 600, lineHeight: 1.5 }}>
        Count the <Tex tex="n" size={54} /> whose tripled number is{' '}
        <Mark on={L(1, 0.5)}>
          a multiple of <Tex tex="n^2" size={54} />
        </Mark>
      </Fade>
    </>
  );
};

const makePause = (tag: 'three' | 'two'): SceneComponent => ({ scene }) => (
  <>
    {tag === 'three' ? <Q3 x={100} y={150} w={1150} size={42} /> : <Q2 x={100} y={150} w={1150} size={42} />}
    <Strip chunks={tag === 'three' ? ['47', '47', '47'] : ['47', '47']} x={140} y={650} tile={86} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---- Mult table (digits | multiplier | works) ----
const ROWS = [
  { d: '1 digit', m: 'n \\times 111' },
  { d: '2 digits', m: 'n \\times 10{,}101' },
  { d: '3 digits', m: 'n \\times 1{,}001{,}001' },
];
const Table: React.FC<{ x: number; y: number; starts: number[]; rowH?: number; works?: React.ReactNode[]; out?: number; mSize?: number }> = ({ x, y, starts, rowH = 140, works, out, mSize = 50 }) => (
  <>
    {ROWS.map((r, i) => (
      <Fade key={i} start={starts[i]} out={out} style={{ left: x, top: y + i * rowH, display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ background: COL[i], color: '#fff', borderRadius: 999, padding: '8px 0', fontSize: 44, fontWeight: 900, width: 220, textAlign: 'center' }}>{r.d}</div>
        <div style={{ width: 500, background: C.card, borderRadius: 20, padding: '8px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <Tex tex={r.m} size={mSize} />
        </div>
      </Fade>
    ))}
    {works?.map((w, i) => (
      <div key={i} style={{ position: 'absolute', left: x + 790, top: y + i * rowH + 4, display: 'flex', alignItems: 'center', gap: 12 }}>{w}</div>
    ))}
  </>
);

const Split: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  // three stacked rows on a 6-column grid (columns 0..5)
  const stack: { digits: string; col: number; c: number; lab: string; p: number }[] = [
    { digits: '470000', col: 0, c: 0, lab: '= 47 \\times 10{,}000', p: 0.05 },
    { digits: '4700', col: 2, c: 1, lab: '= 47 \\times 100', p: 0.4 },
    { digits: '47', col: 4, c: 2, lab: '= 47', p: 0.75 },
  ];
  return (
    <>
      <Strip chunks={['47', '47', '47']} x={140} y={130} tile={100} />
      {stack.map((r, i) => (
        <Fade key={i} start={L(1, r.p)} out={L(2, 0.25)} style={{ left: 140 + 8 + r.col * 90, top: 320 + i * 130, display: 'flex', gap: 5 }}>
          {r.digits.split('').map((d, j) => {
            const first = j < 2;
            return (
              <div key={j} style={{ width: 85, height: 110, borderRadius: 10, background: first ? COLSOFT[r.c] : C.card, color: first ? COL[r.c] : C.muted, fontSize: 75, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `3px solid ${first ? COL[r.c] : C.line}` }}>
                {d}
              </div>
            );
          })}
        </Fade>
      ))}
      {stack.map((r, i) => (
        <Eq key={i} x={700} y={330 + i * 130} tex={r.lab} size={50} start={L(1, r.p + 0.1)} out={L(2, 0.25)} />
      ))}
      <Eq x={140} y={400} tex="474747 = 47 \times" size={60} start={L(2, 0.3)} />
      <Boxed x={620} y={380} tex="10{,}101" start={L(2, 0.55)} label="the multiplier" />
      <Table x={980} y={160} starts={[L(4, 0.1), L(3, 0.1), L(5, 0.1)]} rowH={150} />
      <Fade start={L(4, 0.5)} style={{ left: 1000, top: 590, fontSize: 56, fontWeight: 800, color: C.muted }}>
        <Tex tex="555 = 5 \times 111" size={56} />
      </Fade>
    </>
  );
};

const Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const canc = f >= L(1, 0.35);
  return (
    <>
      <Fade start={L(0, 0.1)} out={L(2, 0.0)} style={{ left: 140, top: 150, display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ width: 150, fontSize: 38, fontWeight: 800, color: C.muted }}>we have</div>
        <Tex tex={canc ? '\\cancel{n} \\times M' : 'n \\times M'} size={72} />
      </Fade>
      <Fade start={L(0, 0.6)} out={L(2, 0.0)} style={{ left: 140, top: 290, display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ width: 150, fontSize: 38, fontWeight: 800, color: C.muted }}>we need</div>
        <Tex tex={canc ? '\\cancel{n} \\times n' : 'n \\times n'} size={72} />
      </Fade>
      <Boxed x={140} y={450} tex="n \text{ must divide } M" start={L(1, 0.55)} size={60} color={GREEN} />
      <Strip chunks={['47', '47', '47']} x={940} y={150} tile={64} starts={[L(2, 0.0), L(2, 0.0), L(2, 0.0)]} />
      <Eq x={940} y={262} tex="10{,}101 \div 47 = 214 \text{ r } 43" size={52} start={L(2, 0.35)} />
      <Mk x={1560} y={160} ok={false} start={L(2, 0.8)} />
      <Strip chunks={['13', '13', '13']} x={940} y={440} tile={64} starts={[L(3, 0.0), L(3, 0.0), L(3, 0.0)]} />
      <Eq x={940} y={552} tex="10{,}101 = 13 \times 777" size={52} start={L(3, 0.15)} />
      <Eq x={940} y={652} tex="131313 = 13^2 \times 777" size={52} start={L(3, 0.45)} color={GREEN} />
      <Mk x={1480} y={452} ok start={L(3, 0.8)} />
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      {/* left: 111 */}
      <Eq x={100} y={140} tex="111 = 3 \times 37" size={64} start={L(0, 0.25)} />
      <Note x={100} y={235} start={L(1, 0.0)} size={40}>one-digit n:</Note>
      <ChipRow x={100} y={300} w={820}>
        <Chip start={L(1, 0.4)} kind="ok">1</Chip>
        <Chip start={L(1, 0.5)} kind="ok">3</Chip>
        <Chip start={L(1, 0.65)} kind="grey" size={48}>37 &nbsp;2 digits</Chip>
      </ChipRow>
      {/* right: factor tree of 10,101 */}
      <Eq x={1020} y={140} tex="10{,}101 = 3 \times 3{,}367" size={52} start={L(2, 0.25)} />
      <Note x={1020} y={215} start={L(2, 0.0)} size={40} color={GOLD}>1 + 0 + 1 + 0 + 1 = 3</Note>
      <Eq x={1020} y={290} tex="3{,}367 = 7 \times 481" size={52} start={L(3, 0.1)} />
      <Eq x={1020} y={390} tex="481 = 13 \times 37" size={52} start={L(3, 0.55)} />
      <Eq x={1020} y={500} tex="10{,}101 = 3 \times 7 \times 13 \times 37" size={50} color={GREEN} start={L(3, 0.85)} />
      {/* divisor chips */}
      <Note x={100} y={440} start={L(4, 0.0)} size={40}>two-digit n:</Note>
      <ChipRow x={100} y={510} w={820}>
        <Chip start={L(4, 0.1)} kind="ok">13</Chip>
        <Chip start={L(4, 0.28)} kind="ok">37</Chip>
        <Chip start={L(4, 0.5)} kind="ok"><Tex tex="3 \times 7 = 21" size={48} /></Chip>
        <Chip start={L(4, 0.78)} kind="ok"><Tex tex="3 \times 13 = 39" size={48} /></Chip>
        <Chip start={L(5, 0.0)} kind="ok"><Tex tex="7 \times 13 = 91" size={48} /></Chip>
        <Chip start={L(5, 0.3)} kind="grey" strike={L(5, 0.5)}><Tex tex="3 \times 37 = 111" size={48} /></Chip>
      </ChipRow>
      <Note x={500} y={722} start={L(5, 0.52)} size={40} color={RED}>too big</Note>
      <Fade start={L(5, 0.75)} style={{ left: 1020, top: 640, display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>two-digit n that work</div>
        <div style={{ width: 120, height: 120, borderRadius: '50%', background: GREEN, color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>5</div>
      </Fade>
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const out = L(3, 0.0);
  const ansAt = L(4, 0.7);
  return (
    <>
      <Eq x={140} y={150} tex="1{,}001{,}001" size={72} start={L(0, 0.2)} out={out} />
      <Note x={640} y={168} start={L(0, 0.7)} out={out} size={44} color={GOLD}>1 + 1 + 1 = 3</Note>
      <Eq x={140} y={290} tex="= 3 \times 333{,}667" size={64} start={L(1, 0.15)} out={out} />
      <Fade start={L(1, 0.7)} out={out} style={{ left: 880, top: 296 }}>
        <Pill x={0} y={0} color={VIO} style={{ position: 'relative' }}>prime</Pill>
      </Fade>
      <Note x={140} y={430} start={L(2, 0.0)} out={out} size={42}>only divisors:</Note>
      <ChipRow x={140} y={490} w={1500} out={out}>
        <Chip start={L(2, 0.2)}>1</Chip>
        <Chip start={L(2, 0.3)}>3</Chip>
        <Chip start={L(2, 0.4)}>333,667</Chip>
        <Chip start={L(2, 0.5)}>1,001,001</Chip>
      </ChipRow>
      <Fade start={L(2, 0.7)} out={out} style={{ left: 140, top: 620, display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>divisors with 3 digits:</div>
        <div style={{ fontSize: 76, fontWeight: 900, color: RED }}>0</div>
      </Fade>
      {/* table with the "works" column */}
      <Table
        x={140}
        y={150}
        starts={[L(3, 0.0), L(3, 0.1), L(3, 0.2)]}
        rowH={130}
        works={[
          <WorksRow key={0} start={L(3, 0.3)}>
            <Chip start={L(3, 0.3)} kind="ok" size={48}>1</Chip>
            <Chip start={L(3, 0.35)} kind="ok" size={48}>3</Chip>
          </WorksRow>,
          <WorksRow key={1} start={L(3, 0.45)}>
            {['13', '21', '37', '39', '91'].map((v, i) => (
              <Chip key={v} start={L(3, 0.45 + 0.03 * i)} kind="ok" size={48}>{v}</Chip>
            ))}
          </WorksRow>,
          <WorksRow key={2} start={L(3, 0.6)}>
            <Chip start={L(3, 0.6)} kind="grey" size={48}>none</Chip>
          </WorksRow>,
        ]}
      />
      <Fade start={L(3, 0.7)} style={{ left: 330, top: 580, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Tex tex="2 + 5 + 0 =" size={96} />
      </Fade>
      <Answer x={1070} y={680} value="7" start={ansAt} chime={CHIME} />
      <Fade start={ansAt} style={{ left: 1230, top: 650, fontSize: 56, fontWeight: 900, color: GREEN }}>Choice E</Fade>
      <Confetti x={1070} y={680} start={ansAt} seed={7} />
    </>
  );
};

const WorksRow: React.FC<{ start: number; children: React.ReactNode }> = ({ children }) => <>{children}</>;

const Nines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const canc = f >= L(5, 0.4);
  return (
    <>
      <Fade start={L(0, 0.1)} out={L(1, 0.0)} style={{ left: 140, top: 150 }}>
        <Pill x={0} y={0} color={C.primary} style={{ position: 'relative', fontSize: 52 }}>Use nines!</Pill>
      </Fade>
      <Eq x={140} y={150} tex="99 \times 10{,}101 = 999{,}999" size={56} start={L(1, 0.05)} />
      {/* six nines light up */}
      <div style={{ position: 'absolute', left: 140, top: 245, display: 'flex', gap: 10 }}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const p = ease(f, L(1, 0.45 + 0.07 * i), 8);
          return (
            <div key={i} style={{ width: 80, height: 96, borderRadius: 12, background: p > 0.5 ? GOLD : C.card, color: p > 0.5 ? '#fff' : C.line, border: `3px solid ${p > 0.5 ? GOLD : C.line}`, fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.12 * p * (1 - p)})` }}>
              9
            </div>
          );
        })}
      </div>
      <Eq x={140} y={365} tex="999{,}999 = 999 \times 1001" size={56} start={L(2, 0.15)} />
      <Eq x={140} y={465} tex="999 = 27 \times 37" size={56} start={L(3, 0.2)} />
      <Eq x={140} y={565} tex="1001 = 7 \times 11 \times 13" size={56} start={L(4, 0.2)} />
      {/* fraction */}
      <Eq x={980} y={150} tex={canc ? '\\dfrac{999{,}999}{99} = \\dfrac{27 \\cdot 37 \\cdot 7 \\cdot \\cancel{11} \\cdot 13}{9 \\cdot \\cancel{11}}' : '\\dfrac{999{,}999}{99} = \\dfrac{27 \\cdot 37 \\cdot 7 \\cdot 11 \\cdot 13}{9 \\cdot 11}'} size={48} start={L(5, 0.05)} />
      <Eq x={980} y={295} tex="\dfrac{27}{9} = 3" size={52} start={L(5, 0.6)} />
      <Eq x={980} y={450} tex="= 3 \times 7 \times 13 \times 37" size={52} start={L(5, 0.8)} color={GREEN} />
      <Eq x={980} y={575} tex="111 = \dfrac{999}{9} = \dfrac{27 \cdot 37}{9} = 3 \cdot 37" size={48} start={L(6, 0.2)} />
      <Fade start={L(7, 0.3)} style={{ left: 140, top: 735, background: C.card, border: `5px solid ${GREEN}`, borderRadius: 24, padding: '16px 36px', fontSize: 44, fontWeight: 800 }}>
        Pick it when <Tex tex="999 = 27 \times 37" size={46} /> and <Tex tex="1001 = 7 \times 11 \times 13" size={46} /> are memorised
      </Fade>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; start: number; head: string; children: React.ReactNode }> = ({ x, y, start, head, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 335, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 8px 30px rgba(239,67,67,0.15)', opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: -26, background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 900 }}>{head}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const X1 = 80;
  const X2 = 980;
  const Y1 = 125;
  const Y2 = 492;
  return (
    <>
      {/* B */}
      <TrapCard x={X1} y={Y1} start={L(0, 0.0)} head="Choice B · 4">
        <Note x={30} y={42} start={L(0, 0.25)} size={36}>always the multiplier 111:</Note>
        <ChipRow x={30} y={85} w={800} gap={12}>
          {['1', '3', '37', '111'].map((v, i) => (
            <Chip key={v} start={L(0, 0.35 + 0.1 * i)} size={48}>{v}</Chip>
          ))}
          <Fade start={L(0, 0.8)} style={{ position: 'relative' as const, fontSize: 52, fontWeight: 900, color: RED }}>= 4</Fade>
        </ChipRow>
        <Eq x={30} y={200} tex="47 \times 111 = 5{,}217 \ne 474{,}747" size={44} start={L(1, 0.35)} color={RED} />
      </TrapCard>
      {/* A */}
      <TrapCard x={X2} y={Y1} start={L(2, 0.0)} head="Choice A · 3">
        <Note x={30} y={42} start={L(2, 0.25)} size={36}>primes only:</Note>
        <ChipRow x={30} y={85} w={800} gap={12}>
          {['3', '13', '37'].map((v, i) => (
            <Chip key={v} start={L(2, 0.4 + 0.12 * i)} size={48}>{v}</Chip>
          ))}
          <Fade start={L(2, 0.85)} style={{ position: 'relative' as const, fontSize: 52, fontWeight: 900, color: RED }}>= 3</Fade>
        </ChipRow>
        <Note x={30} y={185} start={L(3, 0.1)} size={36} color={GREEN}>but these count too:</Note>
        <ChipRow x={30} y={235} w={800} gap={12}>
          {['1', '21', '39', '91'].map((v, i) => (
            <Chip key={v} start={L(3, 0.3 + 0.15 * i)} kind="ok" size={48}>{v}</Chip>
          ))}
        </ChipRow>
      </TrapCard>
      {/* C */}
      <TrapCard x={X1} y={Y2} start={L(4, 0.0)} head="Choice C · 5">
        <Note x={30} y={42} start={L(4, 0.1)} size={36}>only the two-digit list:</Note>
        <ChipRow x={30} y={85} w={800} gap={12}>
          {['13', '21', '37', '39', '91'].map((v, i) => (
            <Chip key={v} start={L(4, 0.15 + 0.05 * i)} size={48}>{v}</Chip>
          ))}
          <Fade start={L(4, 0.45)} style={{ position: 'relative' as const, fontSize: 52, fontWeight: 900, color: RED }}>= 5</Fade>
        </ChipRow>
        <Note x={30} y={185} start={L(4, 0.55)} size={36} color={GREEN}>missing:</Note>
        <ChipRow x={30} y={235} w={800} gap={12}>
          <Chip start={L(4, 0.65)} kind="ok" size={48}>1</Chip>
          <Chip start={L(4, 0.75)} kind="ok" size={48}>3</Chip>
        </ChipRow>
      </TrapCard>
      {/* D */}
      <TrapCard x={X2} y={Y2} start={L(5, 0.0)} head="Choice D · 6">
        <Note x={30} y={42} start={L(5, 0.1)} size={36}>everything except n = 1:</Note>
        <ChipRow x={30} y={85} w={800} gap={12}>
          {['3', '13', '21', '37', '39', '91'].map((v, i) => (
            <Chip key={v} start={L(5, 0.15 + 0.04 * i)} size={48}>{v}</Chip>
          ))}
          <Fade start={L(5, 0.4)} style={{ position: 'relative' as const, fontSize: 52, fontWeight: 900, color: RED }}>= 6</Fade>
        </ChipRow>
        <Note x={30} y={185} start={L(5, 0.55)} size={36} color={GREEN}>add n = 1:</Note>
        <Eq x={30} y={235} tex="111 = 111 \times 1^2" size={46} start={L(5, 0.7)} color={GREEN} />
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Eq x={140} y={170} tex="47 \to" size={84} start={L(0, 0.55)} />
      <Strip chunks={['47', '47']} x={440} y={150} tile={110} starts={[L(0, 0.6), L(0, 0.75)]} />
      <Q2 scene={scene} x={100} y={400} w={1720} />
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const ans = L(5, 0.13);
  const RH = 150;
  const mults = ['n \\times 11', 'n \\times 101', 'n \\times 1001'];
  const digs = ['1 digit', '2 digits', '3 digits'];
  return (
    <>
      {mults.map((m, i) => (
        <Fade key={i} start={L(0, 0.15 + 0.2 * i)} style={{ left: 100, top: 150 + i * RH, display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ background: COL[i], color: '#fff', borderRadius: 999, padding: '8px 0', fontSize: 44, fontWeight: 900, width: 220, textAlign: 'center' }}>{digs[i]}</div>
          <div style={{ width: 360, background: C.card, borderRadius: 20, padding: '8px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <Tex tex={m} size={52} />
          </div>
        </Fade>
      ))}
      <Eq x={780} y={152} tex="11 \text{ is prime}" size={48} start={L(1, 0.1)} />
      <Fade start={L(1, 0.6)} style={{ left: 1260, top: 152 }}><Chip start={L(1, 0.6)} kind="ok">n = 1</Chip></Fade>
      <Eq x={780} y={302} tex="101 \text{ is prime}" size={48} start={L(2, 0.1)} />
      <Fade start={L(2, 0.6)} style={{ left: 1260, top: 302 }}><Chip start={L(2, 0.6)} kind="grey">none</Chip></Fade>
      <Eq x={780} y={436} tex="1001 = 7 \times 11 \times 13" size={48} start={L(3, 0.1)} />
      <Fade start={L(3, 0.55)} style={{ left: 780, top: 520 }}><Chip start={L(3, 0.55)} kind="ok"><Tex tex="11 \times 13 = 143" size={48} /></Chip></Fade>
      <Fade start={L(4, 0.2)} style={{ left: 780, top: 620 }}><Chip start={L(4, 0.2)} kind="grey" size={48}><Tex tex="7 \times 11 = 77" size={38} />&nbsp; 2 digits</Chip></Fade>
      <Fade start={L(4, 0.55)} style={{ left: 1260, top: 620 }}><Chip start={L(4, 0.55)} kind="grey" size={48}><Tex tex="7 \times 13 = 91" size={38} />&nbsp; 2 digits</Chip></Fade>
      <Eq x={100} y={640} tex="143143 = 143^2 \times 7" size={46} start={ans} color={GREEN} />
      <Answer x={1640} y={380} value="2" start={ans} chime={CHIME} />
      <Fade start={ans + 8} style={{ left: 1500, top: 520, fontSize: 44, fontWeight: 900, color: GREEN }}>n = 1 and n = 143</Fade>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Strip chunks={['n', 'n', 'n']} x={140} y={150} tile={100} />
      <Eq x={700} y={170} tex="= n \times M" size={80} start={L(0, 0.35)} />
      <Note x={140} y={330} start={L(0, 0.6)} size={46}>M is 111, 10,101 or 1,001,001</Note>
      <Boxed x={140} y={470} tex="n^2 \text{ divides it} \iff n \text{ divides } M \;(\text{right length})" start={L(1, 0.3)} size={50} color={GREEN} />
      <SignOff start={L(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('three'),
  'sol1-split': Split,
  'sol1-key': Key,
  'sol1-count': Count,
  'sol1-three': Three,
  sol2: Nines,
  traps: Traps,
  variant: Variant,
  try2: makePause('two'),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the question in few words + the 13|13|13 strip. No answer, no check.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Does', <span style={{ color: C.red }}>13² Fit?</span>]}>
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div style={{ position: 'absolute', left: 0, top: 130 }}>
        <Strip chunks={['13', '13', '13']} x={0} y={0} tile={98} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 330, fontSize: 80, fontWeight: 900, color: C.muted }}>= 131313</div>
      <div style={{ position: 'absolute', left: 0, top: 450, background: C.card, border: `8px solid ${VIO}`, borderRadius: 30, padding: '4px 34px', display: 'flex', alignItems: 'center', fontSize: 96, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
        <Tex tex="\div 13^2" size={96} />
        <span style={{ color: GOLD, marginLeft: 18 }}>?</span>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };

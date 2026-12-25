import type React from 'react';
import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, range } from '../../lib/anim';
import { at as Z, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { staticFile } from 'remotion';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-fifteen-tile-rectangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const NEVER = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const OK = C.green;

// ---------- building blocks ----------
/** Fades up at `start`, hidden before it; gone again from `end`. */
const Fx: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = NEVER, w, children }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: 'nowrap', ...fadeUp(f, start, 12) }}>{children}</div>;
};
const Eq: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; end?: number }> = ({ x, y, start, tex, size = 60, color = C.ink, end }) => (
  <Fx x={x} y={y} start={start} end={end}><Tex tex={tex} size={size} color={color} /></Fx>
);
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; end?: number; children: React.ReactNode }> = ({ x, y, start, color = VIO, end, children }) => (
  <Fx x={x} y={y} start={start} end={end}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 48, fontWeight: 900 }}>{children}</div>
  </Fx>
);
const NotToScale: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: 'absolute', left: x, top: y, fontSize: 40, fontWeight: 700, color: C.muted, fontStyle: 'italic' }}>not to scale</div>
);

/** A loose, tilted pile of n tiles, 4 per row, overlapping. Tiles tumble in from `start`. Tile 0 can carry a "4 cm"-style label. */
const Pile: React.FC<{ x: number; y: number; s: number; n: number; start: number; label?: string; labelAt?: number }> = ({ x, y, s, n, start, label, labelAt = NEVER }) => {
  const f = useCurrentFrame();
  const rnd = mulberry32(7);
  const T = 100 * s;
  const pitch = 92 * s;
  return (
    <>
      {range(n).map((i) => {
        const r = Math.floor(i / 4), c = i % 4;
        const rot = (rnd() - 0.5) * 28, jx = (rnd() - 0.5) * 12 * s, jy = (rnd() - 0.5) * 12 * s;
        const p = ease(f, start + i * 3, 16);
        const hi = i === 0 && labelAt < NEVER;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x + c * pitch + (r % 2) * 14 * s + jx,
              top: y + r * pitch + jy - (1 - p) * 320,
              width: T,
              height: T,
              borderRadius: 10 * s,
              background: hi ? C.violetSoft : C.primarySoft,
              border: `${Math.max(4, 5 * s)}px solid ${hi ? VIO : GRN}`,
              boxShadow: '0 4px 12px rgba(30,40,80,0.12)',
              opacity: p,
              transform: `rotate(${rot * p}deg)`,
              zIndex: 10 - r,
            }}
          />
        );
      })}
      {label && <Tag x={x - 6} y={y - 76} start={labelAt}>{label}</Tag>}
    </>
  );
};

/** The blurry "?" where the rectangle should be. */
const Cloud: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; size?: number }> = ({ x, y, w = 340, h = 260, start, size = 150 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: ease(f, start, 14) }}>
      <div style={{ position: 'absolute', inset: 0, background: C.violetSoft, borderRadius: '48% 52% 44% 56% / 55% 45% 60% 40%', filter: 'blur(10px)' }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: VIO }}>?</div>
    </div>
  );
};

/** r × c grid of square tiles, `size` px each. */
const Grid: React.FC<{ x: number; y: number; r: number; c: number; size: number; start?: number; color?: string; fill?: string }> = ({ x, y, r, c, size, start = -30, color = GRN, fill = C.primarySoft }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: c * size, height: r * size, opacity: ease(f, start, 12) }}>
      {range(r * c).map((i) => (
        <div key={i} style={{ position: 'absolute', left: (i % c) * size, top: Math.floor(i / c) * size, width: size, height: size, boxSizing: 'border-box', border: `${Math.max(2, size / 22)}px solid ${color}`, background: fill }} />
      ))}
    </div>
  );
};
const Cross: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <svg style={{ position: 'absolute', left: x, top: y }} width={w} height={h} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={p > 0 ? 1 : 0}>
      <path d={`M 0 0 L ${w * p} ${h * p}`} />
      <path d={`M ${w} 0 L ${w - w * p} ${h * p}`} />
    </svg>
  );
};
/** Half-perimeter / full-perimeter paths round a grid at (x, y) of size w × h. `a` draws up-then-across, `b` draws down-then-back. */
const Path: React.FC<{ x: number; y: number; w: number; h: number; a?: number; b?: number; color?: string }> = ({ x, y, w, h, a = NEVER, b = NEVER, color = VIO }) => {
  const f = useCurrentFrame();
  const pa = ease(f, a, 24), pb = ease(f, b, 24);
  const st = { fill: 'none', stroke: color, strokeWidth: 12, strokeLinecap: 'round', strokeLinejoin: 'round' } as React.CSSProperties;
  return (
    <svg style={{ position: 'absolute', left: x - 20, top: y - 20 }} width={w + 40} height={h + 40}>
      {pa > 0 && <path transform="translate(20 20)" d={`M 0 ${h} L 0 0 L ${w} 0`} style={st} pathLength={1} strokeDasharray={`${pa} 2`} />}
      {pb > 0 && <path transform="translate(20 20)" d={`M ${w} 0 L ${w} ${h} L 0 ${h}`} strokeDasharray={`${pb} 2`} pathLength={1} style={{ ...st, stroke: GRN }} />}
    </svg>
  );
};

const PROMPT = (hl: { n?: number; s?: number; big?: number; wide?: number; q?: number }, size: number, w: number, x = 150, y = 100) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 26, padding: '22px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    A rectangle is covered exactly by <Mark on={hl.n ?? NEVER}>15 identical square tiles</Mark> with <Mark on={hl.s ?? NEVER}>side 4 cm</Mark>. These are{' '}
    <Mark on={hl.big ?? NEVER}>the largest square tiles with whole-number sides</Mark> that can cover it exactly. <Mark on={hl.wide ?? NEVER}>The rectangle is more than one tile wide.</Mark>{' '}
    <Mark on={hl.q ?? NEVER}>What is its perimeter, in cm?</Mark>
  </div>
);
const VPROMPT = (size: number, w: number) => (
  <div style={{ position: 'absolute', left: 150, top: 100, width: w, background: C.card, borderRadius: 26, padding: '22px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    12 identical square tiles, each with side 5 cm, cover a rectangle exactly. They are the largest whole-number square tiles that can do it. The rectangle is more than one tile wide. What is its perimeter?
  </div>
);
const CH = ['16', '32', '64', '128', '240'];
const Choices: React.FC<{ x: number; y: number; show?: (i: number) => number; size?: number; hot?: number; hotAt?: number }> = ({ x, y, show = () => -30, size = 52, hot, hotAt = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH.map((c, i) => {
        const o = ease(f, show(i), 10);
        const on = hot === i && f >= hotAt;
        return (
          <div key={c} style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: on ? OK : C.card, color: on ? '#fff' : C.ink, border: `5px solid ${on ? OK : C.line}`, borderRadius: 20, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Pile x={330} y={220} s={1.15} n={15} start={4} />
    <Cloud x={1130} y={280} w={460} h={340} start={Z(scene, 0, 0.5)} size={200} />
    <NotToScale x={1180} y={680} />
  </>
);

const PileCloud: React.FC<{ y?: number; labelAt?: number; badgeAt?: number; showCloud?: number }> = ({ y = 470, labelAt = NEVER, badgeAt = NEVER, showCloud = -30 }) => (
  <>
    <Pile x={300} y={y} s={0.7} n={15} start={-60} label="4 cm" labelAt={labelAt} />
    <Tag x={620} y={y + 80} start={badgeAt} color={GRN}>15</Tag>
    <Cloud x={790} y={y - 10} w={340} h={260} start={showCloud} size={130} />
    <NotToScale x={300} y={y + 280} />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ opacity: ease(f, 0, 12) }}>
        {PROMPT({ n: Z(scene, 1, 0.3), s: Z(scene, 2, 0.4), big: Z(scene, 3, 0.2), wide: Z(scene, 4, 0.05), q: Z(scene, 4, 0.6) }, 44, 1620)}
      </div>
      <PileCloud y={470} labelAt={Z(scene, 2, 0.5)} badgeAt={Z(scene, 1, 0.4)} />
      <Tag x={1250} y={470} start={Z(scene, 3, 0.4)}>largest tiles that fit</Tag>
      <Tag x={1250} y={560} start={Z(scene, 4, 0.2)}>more than 1 tile wide</Tag>
      <Tag x={1250} y={650} start={Z(scene, 4, 0.7)} color={GRN}>perimeter = ?</Tag>
      <Choices x={330} y={815} show={(i) => Z(scene, 5, 0.12 + 0.14 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, Z(scene, 1, 0.25), 40);
  return (
    <>
      {PROMPT({ q: Z(scene, 1, 0.1) }, 44, 1620)}
      <PileCloud y={470} labelAt={-30} badgeAt={-30} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} fill="none">
        {p > 0 && <rect x={765} y={440} width={390} height={310} rx={70} stroke={GRN} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 2`} />}
      </svg>
      <Tag x={1250} y={560} start={Z(scene, 1, 0.3)} color={GRN}>perimeter = ?</Tag>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    {PROMPT({}, 40, 1110)}
    <Pile x={170} y={430} s={0.6} n={15} start={-60} />
    <Cloud x={560} y={420} w={300} h={220} start={-30} size={110} />
    <NotToScale x={170} y={675} />
    <Choices x={170} y={735} size={48} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ---- solution 1
const GX = 760, GY = 330, SZ = 90;
const Sol1Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grow = ease(f, Z(scene, 4, 0.15), 24);
  const sz = 60 + 30 * grow;
  const strike = Z(scene, 3, 0.55);
  const chips = [1, 3, 5, 15];
  return (
    <>
      <Eq x={560} y={150} start={Z(scene, 0, 0.5)} tex="\text{rows} \times \text{columns} = 15" size={64} />
      {chips.map((v, i) => (
        <Fx key={v} x={560 + i * 190} y={260} start={Z(scene, 1, 0.5 + 0.1 * i)}>
          <div style={{ background: C.card, border: `5px solid ${VIO}`, color: VIO, borderRadius: 999, padding: '4px 34px', fontSize: 56, fontWeight: 900 }}>{v}</div>
        </Fx>
      ))}
      {/* 1 by 15 strip */}
      <Eq x={330} y={400} start={Z(scene, 2, 0.15)} tex="1 \text{ by } 15" size={56} />
      <Grid x={330} y={500} r={1} c={15} size={44} start={Z(scene, 2, 0.25)} color={VIO} fill={C.violetSoft} />
      <Cross x={330} y={490} w={660} h={64} start={strike} />
      <Fx x={330} y={590} start={strike}><div style={{ fontSize: 48, fontWeight: 800, color: RED }}>only 1 tile wide</div></Fx>
      {/* 3 by 5 grid */}
      <Eq x={1100} y={400} start={Z(scene, 2, 0.5)} tex="3 \text{ by } 5" size={56} />
      <Grid x={1100} y={500} r={3} c={5} size={sz} start={Z(scene, 2, 0.6)} />
      <Fx x={1100} y={500 + 3 * sz + 14} start={Z(scene, 4, 0.4)}><div style={{ fontSize: 48, fontWeight: 800, color: OK }}>3 tiles by 5 tiles</div></Fx>
    </>
  );
};

const LabeledGrid: React.FC<{ scene: Scene; gy?: number; left?: number; top?: number }> = ({ scene, gy = GY, left = 0, top = 0 }) => (
  <>
    <Grid x={GX} y={gy} r={3} c={5} size={SZ} />
    <Eq x={GX - 390} y={gy + 100} start={left} tex="3 \times 4 = 12" size={60} color={GRN} />
    <Eq x={GX + 20} y={gy - 90} start={top} tex="5 \times 4 = 20" size={60} color={VIO} />
  </>
);

const Sol1Sides: SceneComponent = ({ scene }) => (
  <>
    <LabeledGrid scene={scene} left={Z(scene, 0, 0.55)} top={Z(scene, 1, 0.55)} />
    {/* a bigger tile does not fit */}
    <Fx x={GX} y={GY} start={Z(scene, 2, 0.1)} end={Z(scene, 3, 0)}>
      <div style={{ width: 180, height: 180, border: `8px dashed ${RED}`, background: 'rgba(239,67,67,0.12)', boxSizing: 'border-box' }} />
    </Fx>
    <Fx x={GX + 180} y={GY} start={Z(scene, 2, 0.2)} end={Z(scene, 3, 0)}>
      <div style={{ width: 180, height: 180, border: `8px dashed ${RED}`, background: 'rgba(239,67,67,0.12)', boxSizing: 'border-box' }} />
    </Fx>
    <Fx x={GX} y={GY + 180} start={Z(scene, 2, 0.3)} end={Z(scene, 3, 0)}>
      <div style={{ width: 180, height: 180, border: `8px dashed ${RED}`, background: 'rgba(239,67,67,0.12)', boxSizing: 'border-box' }} />
    </Fx>
    <Fx x={GX + 470} y={GY + 100} start={Z(scene, 2, 0.5)} end={Z(scene, 3, 0)}><div style={{ fontSize: 52, fontWeight: 900, color: RED }}>bigger tile: no fit</div></Fx>
    <Fx x={GX - 230} y={GY + 330} start={Z(scene, 3, 0.5)}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 800 }}>
        <svg width={56} height={56} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        biggest number dividing 12 and 20: <span style={{ color: OK }}>4</span>
      </div>
    </Fx>
  </>
);

const Sol1Add: SceneComponent = ({ scene }) => (
  <>
    <Grid x={GX - 300} y={GY} r={3} c={5} size={SZ} />
    <Path x={GX - 300} y={GY} w={5 * SZ} h={3 * SZ} a={Z(scene, 0, 0.1)} b={Z(scene, 0, 0.75)} />
    <Eq x={GX - 390} y={GY + 90} start={Z(scene, 0, 0.1)} tex="12" size={60} color={GRN} />
    <Eq x={GX - 100} y={GY - 100} start={Z(scene, 0, 0.1)} tex="20" size={60} color={VIO} />
    <Eq x={GX + 330} y={GY - 10} start={Z(scene, 0, 0.42)} tex="12 + 20 = 32" size={64} />
    <Eq x={GX + 330} y={GY + 110} start={Z(scene, 1, 0.1)} tex="32 \times 2 = \;?" size={64} end={Z(scene, 2, 0.3)} />
    <Eq x={GX + 330} y={GY + 110} start={Z(scene, 2, 0.3)} tex="32 \times 2 = 64" size={64} color={OK} />
    <Answer x={GX + 900} y={GY + 340} value="64" start={Z(scene, 2, 0.95)} chime={CHIME} />
    <Fx x={GX + 330} y={GY + 270} start={Z(scene, 2, 0.6)}><div style={{ fontSize: 56, fontWeight: 900, color: OK }}>Choice C</div></Fx>
  </>
);

// ---- solution 2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gx = 420, gy = 300;
  const walk = ease(f, Z(scene, 0, 0.5), 50);
  const lap = ease(f, Z(scene, 1, 0.02), 115);
  const dot = (() => {
    const W = 5 * SZ, H = 3 * SZ, per = 2 * (W + H), d = lap * per;
    if (d < H) return [0, H - d];
    if (d < H + W) return [d - H, 0];
    if (d < 2 * H + W) return [W, d - H - W];
    return [W - (d - 2 * H - W), H];
  })();
  return (
    <>
      <Grid x={gx} y={gy} r={3} c={5} size={SZ} />
      <div style={{ position: 'absolute', left: gx + (lap > 0 ? dot[0] : 0) - 18, top: gy + (lap > 0 ? dot[1] : 3 * SZ) - 18, width: 36, height: 36, borderRadius: 18, background: VIO, boxShadow: '0 3px 10px rgba(30,40,80,0.3)', opacity: walk }} />
      <Eq x={gx - 80} y={gy + 100} start={Z(scene, 1, 0.02)} tex="3" size={60} color={GRN} />
      <Eq x={gx + 215} y={gy - 90} start={Z(scene, 1, 0.13)} tex="5" size={60} color={VIO} />
      <Eq x={gx + 5 * SZ + 30} y={gy + 100} start={Z(scene, 1, 0.32)} tex="3" size={60} color={GRN} />
      <Eq x={gx + 215} y={gy + 3 * SZ + 10} start={Z(scene, 1, 0.49)} tex="5" size={60} color={VIO} />
      <Eq x={1060} y={300} start={Z(scene, 1, 0.7)} tex="3+5+3+5 = 16" size={60} />
      <Eq x={1060} y={430} start={Z(scene, 2, 0.1)} tex="16 \times 4 = \;?" size={64} end={Z(scene, 3, 0.1)} />
      <Eq x={1060} y={430} start={Z(scene, 3, 0.1)} tex="16 \times 4 = 64" size={64} color={OK} />
      <Answer x={1700} y={680} value="64" start={Z(scene, 3, 0.95)} chime={CHIME} />
      <Fx x={1060} y={580} start={Z(scene, 4, 0.3)} w={480}>
        <div style={{ whiteSpace: 'normal', fontSize: 48, fontWeight: 800, color: C.ink, background: C.card, borderRadius: 20, padding: '14px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>Handy when you know the grid</div>
      </Fx>
    </>
  );
};

// ---- traps
const TrapRow: React.FC<{ y: number; start: number; letter: string; val: string; text: string; children: React.ReactNode }> = ({ y, start, letter, val, text, children }) => (
  <>
    <Fx x={330} y={y} start={start}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 52, fontWeight: 900, minWidth: 190, textAlign: 'center' }}>{letter} {val}</div>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.ink }}>{text}</div>
      </div>
    </Fx>
    <Fx x={1500} y={y - 10} start={start + 6}>{children}</Fx>
  </>
);
const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapRow y={140} start={Z(scene, 0, 0.35)} letter="A" val="16" text="no × 4 cm">
      <Grid x={0} y={0} r={3} c={5} size={34} />
    </TrapRow>
    <TrapRow y={290} start={Z(scene, 1, 0.3)} letter="B" val="32" text="halfway round">
      <div style={{ position: 'relative', width: 170, height: 102 }}>
        <Grid x={0} y={0} r={3} c={5} size={34} />
        <Path x={0} y={0} w={170} h={102} a={Z(scene, 1, 0.4)} />
      </div>
    </TrapRow>
    <TrapRow y={440} start={Z(scene, 2, 0.35)} letter="D" val="128" text="one long row">
      <div style={{ position: 'relative', width: 300, height: 50 }}>
        <Grid x={0} y={0} r={1} c={15} size={20} color={VIO} fill={C.violetSoft} />
      </div>
    </TrapRow>
    <Fx x={1010} y={445} start={Z(scene, 3, 0.55)}><div style={{ fontSize: 48, fontWeight: 900, color: RED }}>4 by 60: 1 tile wide</div></Fx>
    <TrapRow y={590} start={Z(scene, 4, 0.3)} letter="E" val="240" text="12 × 20 = area">
      <Grid x={0} y={0} r={3} c={5} size={34} fill="rgba(239,67,67,0.35)" color={RED} />
    </TrapRow>
  </>
);

// ---- variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    {VPROMPT(44, 1620)}
    <Pile x={300} y={470} s={0.7} n={12} start={-60} label="5 cm" labelAt={Z(scene, 0, 0.7)} />
    <Cloud x={790} y={460} w={340} h={260} start={-30} size={130} />
    <NotToScale x={300} y={750} />
    <Tag x={1250} y={500} start={Z(scene, 1, 0.4)}>largest tiles</Tag>
    <Tag x={1250} y={600} start={Z(scene, 2, 0.15)}>more than 1 tile wide</Tag>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    {VPROMPT(40, 1110)}
    <Pile x={170} y={480} s={0.6} n={12} start={-60} />
    <Cloud x={560} y={470} w={300} h={220} start={-30} size={110} />
    <NotToScale x={170} y={690} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = 36;
  const ghost = Z(scene, 1, 0.55);
  return (
    <>
      {/* row 1: 1 by 12 */}
      <Eq x={330} y={150} start={Z(scene, 0, 0.1)} tex="1 \times 12" size={56} />
      <Grid x={660} y={160} r={1} c={12} size={T} start={Z(scene, 0, 0.12)} color={VIO} fill={C.violetSoft} />
      <Cross x={660} y={150} w={12 * T} h={T + 20} start={Z(scene, 0, 0.8)} />
      <Fx x={1150} y={150} start={Z(scene, 0, 0.8)}><div style={{ fontSize: 48, fontWeight: 800, color: RED }}>1 tile wide: out</div></Fx>
      {/* row 2: 2 by 6 */}
      <Eq x={330} y={290} start={Z(scene, 0, 0.35)} tex="2 \times 6" size={56} />
      <Grid x={660} y={290} r={2} c={6} size={T * 2} start={Z(scene, 0, 0.37)} color={VIO} fill={C.violetSoft} />
      {range(3).map((i) => (
        <div key={i} style={{ position: 'absolute', left: 660 + i * T * 4, top: 290, width: T * 4, height: T * 4, boxSizing: 'border-box', border: `8px solid ${GRN}`, opacity: ease(f, ghost + i * 8, 10) }} />
      ))}
      <Eq x={1150} y={290} start={Z(scene, 1, 0.1)} tex="10 \text{ by } 30 \text{ cm}" size={52} />
      <Fx x={1150} y={375} start={ghost}><div style={{ fontSize: 48, fontWeight: 800, color: RED }}>side-10 tiles fit: out</div></Fx>
      {/* row 3: 3 by 4 */}
      <Eq x={330} y={520} start={Z(scene, 0, 0.55)} tex="3 \times 4" size={56} />
      <Grid x={660} y={500} r={3} c={4} size={T * 2} start={Z(scene, 0, 0.57)} color={VIO} fill={C.violetSoft} />
      <Eq x={1150} y={510} start={Z(scene, 2, 0.1)} tex="15 \text{ by } 20 \text{ cm}" size={52} />
      <Fx x={1150} y={595} start={Z(scene, 2, 0.6)}><div style={{ fontSize: 48, fontWeight: 800, color: OK }}>biggest divisor: 5 ✓</div></Fx>
      <Eq x={330} y={745} start={Z(scene, 3, 0.1)} tex="15 + 20 = 35" size={60} />
      <Eq x={900} y={745} start={Z(scene, 3, 0.55)} tex="35 \times 2 = \;?" size={60} end={Z(scene, 4, 0.3)} />
      <Eq x={900} y={745} start={Z(scene, 4, 0.3)} tex="35 \times 2 = 70" size={60} color={OK} />
      <Answer x={1720} y={780} value="70" start={Z(scene, 4, 0.95)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Grid x={GX} y={GY} r={3} c={5} size={SZ} />
    <Eq x={GX - 100} y={GY + 340} start={Z(scene, 0, 0.55)} tex="\text{tile count} \times \text{tile side}" size={64} color={VIO} />
    <SignOff start={Z(scene, 1, 0.1)} text="Happy tiling!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-grid': Sol1Grid,
  'sol1-sides': Sol1Sides,
  'sol1-add': Sol1Add,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the pile of 15 tiles, one tile labelled 4 cm, and a "?" cloud. No grid, never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">How Far</span>, <span key="b" style={{ color: C.red }}>Around?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 600 }}>
      <Pile x={20} y={110} s={1.0} n={15} start={-60} label="4 cm" labelAt={-30} />
      <Cloud x={300} y={380} w={300} h={210} start={-30} size={150} />
    </div>
  </ThumbFrame>
);

import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Confetti } from '../../lib/ui';

export const SLUG = '2026-11-26-bike-kinetic-energy';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const OK = C.green;
const ERR = C.red;
const VIO = C.violet;
const GRN = C.primary;

// Where the voice pauses before the reveal, as a fraction of the line (found with silencedetect).
const P720 = 0.62; // solve line 1: "Twenty times thirty-six is <pause> seven hundred twenty joules!"
const P1620 = 0.6; // variant-answer line 2

const S = 0.32; // bar scale: px per joule, shared by the whole video (1,620 J = 518 px)

const PROMPT = 'A cyclist and bike have a total mass of 40 kg. Moving at 3 m/s, they have 180 J of kinetic energy. They speed up to 6 m/s. How much kinetic energy do they have now?';
const PROMPT3 = 'A cyclist and bike have a total mass of 40 kg. Moving at 3 m/s, they have 180 J of kinetic energy. They speed up to 9 m/s. How much kinetic energy do they have now?';
const CHOICES = ['180 J', '360 J', '720 J', '1,440 J'];

// ---------- building blocks ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; strike?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 48, center, strike, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const sk = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o * (1 - 0.45 * sk), textDecoration: sk > 0.5 ? 'line-through' : undefined, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 56, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>;
};

const Build: React.FC<{ x: number; y: number; items: [number, React.ReactNode][]; gap?: number; end?: number }> = ({ x, y, items, gap = 22, end }) => {
  const f = useCurrentFrame();
  const out = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: out }}>
      {items.map(([a, n], i) => {
        const p = ease(f, a, 10);
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
            {n}
          </div>
        );
      })}
    </div>
  );
};

const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 72, color }) => <Tex tex={tex} size={size} color={color} />;

const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 64, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto', transform: `scale(${0.7 + 0.3 * p})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Chime: React.FC<{ at: number; volume?: number }> = ({ at: a, volume = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** The cyclist: two wheels, frame, rider silhouette. (x, y) = top-left of a 400x260 drawing scaled by s. Ground is at y + 252 s. */
const Bike: React.FC<{ x: number; y: number; s?: number; spin?: number; start?: number; op?: number }> = ({ x, y, s = 1, spin = 0, start, op = 1 }) => {
  const f = useCurrentFrame();
  const rot = f * spin;
  const o = (start === undefined ? 1 : ease(f, start, 12)) * op;
  const wheel = (cx: number) => (
    <g>
      <circle cx={cx} cy={190} r={62} fill="#fff" stroke={C.ink} strokeWidth={10} />
      <g transform={`rotate(${rot} ${cx} 190)`}>
        {[0, 45, 90, 135].map((a) => (
          <line key={a} x1={cx - 54} y1={190} x2={cx + 54} y2={190} stroke={C.muted} strokeWidth={4} transform={`rotate(${a} ${cx} 190)`} />
        ))}
      </g>
      <circle cx={cx} cy={190} r={8} fill={C.ink} />
    </g>
  );
  return (
    <svg width={400 * s} height={260 * s} viewBox="0 0 400 260" style={{ position: 'absolute', left: x, top: y, opacity: o, overflow: 'visible' }}>
      {wheel(80)}
      {wheel(310)}
      <g stroke={VIO} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M80 190 L180 110 L285 110 L310 190 M180 110 L200 190 L80 190 M285 110 L200 190" />
        <path d="M285 110 L290 88 L318 88" />
      </g>
      <g stroke={VIO} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M180 92 L250 66" />
        <path d="M250 66 L300 92" strokeWidth={14} />
        <path d="M180 92 L225 148 L200 190" strokeWidth={18} />
      </g>
      <circle cx={274} cy={36} r={24} fill={VIO} />
    </svg>
  );
};

/** Motion lines behind the bike: len grows with speed. Right end at (x, y). */
const Motion: React.FC<{ x: number; y: number; len: number; start?: number }> = ({ x, y, len, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      {[0, 1, 2].map((i) => (
        <line key={i} x1={x - len * (1 - 0.18 * i)} y1={y + i * 46} x2={x} y2={y + i * 46} stroke={C.muted} strokeWidth={9} strokeLinecap="round" strokeDasharray={`${len * 0.5} 30`} strokeDashoffset={-(f * 6) % (len * 0.5 + 30)} opacity={0.65} />
      ))}
    </svg>
  );
};

const Road: React.FC<{ y: number; x1?: number; x2?: number; scroll?: number }> = ({ y, x1 = 60, x2 = 1860, scroll = 0 }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke={C.line} strokeWidth={14} strokeLinecap="round" />
      {scroll > 0 && <line x1={x1} y1={y + 34} x2={x2} y2={y + 34} stroke={C.line} strokeWidth={8} strokeDasharray="60 50" strokeDashoffset={f * scroll} />}
    </Svg>
  );
};

/** Vertical energy bar, height = S px per joule from `base`. `fillDur` frames to grow. */
const Bar: React.FC<{ x: number; base: number; J: number; start: number; fillDur?: number; color?: string; w?: number; labelAt?: number; label?: string; labelSize?: number; cross?: number; glow?: number }> = ({ x, base, J, start, fillDur = 24, color = GRN, w = 130, labelAt, label, labelSize = 60, cross, glow }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, fillDur);
  const h = S * J * p;
  const la = labelAt ?? start;
  const lp = ease(f, la, 10);
  const cx = cross === undefined ? 0 : ease(f, cross, 10);
  const g = glow === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - glow) / 30)));
  return (
    <>
      <Svg>
        <rect x={x - 6} y={base - S * J * 1 - 6} width={w + 12} height={S * J + 12} rx={20} fill="none" stroke={C.line} strokeWidth={4} strokeDasharray="3 10" opacity={p > 0.01 ? 0.7 : 0} />
        <rect x={x} y={base - h} width={w} height={h} rx={16} fill={color} opacity={0.95} style={{ filter: g > 0 ? `drop-shadow(0 0 ${28 * g}px ${color})` : undefined }} />
        {cx > 0 && <path d={`M${x - 20} ${base - h - 20} L${x + w + 20} ${base + 6}`} stroke={ERR} strokeWidth={14} strokeLinecap="round" opacity={cx} />}
        {cx > 0 && <path d={`M${x + w + 20} ${base - h - 20} L${x - 20} ${base + 6}`} stroke={ERR} strokeWidth={14} strokeLinecap="round" opacity={cx} />}
      </Svg>
      {label && (
        <div style={{ position: 'absolute', left: x + w / 2, top: base - S * J - 78, transform: `translateX(-50%) scale(${0.85 + 0.15 * lp})`, opacity: lp, fontSize: labelSize, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>
      )}
    </>
  );
};

/** Dashed "?" bar: fixed small height, NOT to scale. */
const QBar: React.FC<{ x: number; base: number; start: number; h?: number; w?: number; fade?: number }> = ({ x, base, start, h = 140, w = 130, fade }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (fade === undefined ? 1 : 1 - ease(f, fade, 10));
  return (
    <div style={{ position: 'absolute', left: x + (w - 130) / 2, top: base - 130 - (h - h), width: 130, height: 130, borderRadius: 65, background: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: '#fff', opacity: p }}>?</div>
  );
};

const BarCaption: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => (
  <Say x={x} y={y} start={start} size={44} weight={700} color={C.muted} center>
    kinetic energy
  </Say>
);

const ChoicePills: React.FC<{ y: number; start: number; hi?: number[]; size?: number; x?: number; left?: boolean }> = ({ y, start, hi, size = 56, x = 0, left }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: left ? x : 0, right: left ? undefined : 0, top: y, display: 'flex', justifyContent: left ? 'flex-start' : 'center', gap: left ? 18 : 40, ...fadeUp(f, start, 14) }}>
      {CHOICES.map((c, i) => {
        const h = hi ? ease(f, hi[i], 8) * (1 - ease(f, hi[i] + 30, 10)) : 0;
        return (
          <div key={c} style={{ background: C.card, borderRadius: 22, padding: left ? '8px 22px' : '10px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${h > 0.3 ? VIO : 'transparent'}`, transform: `scale(${1 + 0.06 * h})`, whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.55, fontSize: size * 0.62, marginRight: 10 }}>{'ABCD'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; text?: string; start?: number }> = ({ x = 120, y = 130, w = 1680, size = 42, text = PROMPT, start = 0 }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '18px 32px' }}>
    {text}
  </Card>
);

/** KE = 1/2 m v^2 in pieces; each piece is visible from its start frame and lit (violet) in a short window. */
const KERow: React.FC<{ x: number; y: number; size?: number; t?: [number, number, number, number] }> = ({ x, y, size = 96, t }) => {
  const f = useCurrentFrame();
  const parts: [number, string][] = [
    [0, 'KE ='],
    [1, '\\dfrac{1}{2}'],
    [2, 'm'],
    [3, 'v^2'],
  ];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
      {parts.map(([i, tex]) => {
        const st = t ? t[i] : -100;
        const p = t ? ease(f, st, 10) : 1;
        const lit = t && i > 0 ? ease(f, st, 6) * (1 - ease(f, st + 34, 10)) : 0;
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${1 + 0.12 * lit})` }}>
            <Tex tex={tex} size={size} color={lit > 0.4 ? VIO : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

/** A grid of n x n tiles (px = tile size) lighting one by one at frames `starts[k]`. */
const Tiles: React.FC<{ ox: number; oy: number; n: number; px: number; starts: number[]; numbers?: boolean; color?: string }> = ({ ox, oy, n, px, starts, numbers = true, color = GRN }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n * n).map((k) => {
        const r = Math.floor(k / n);
        const c = k % n;
        const p = pop(f, starts[k]);
        const lit = f >= starts[k];
        if (!lit) return null;
        return (
          <div key={k} style={{ position: 'absolute', left: ox + c * px + 6, top: oy + r * px + 6, width: px - 12, height: px - 12, boxSizing: 'border-box', borderRadius: 14, background: 'rgba(12,194,129,0.28)', border: `5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.min(64, px * 0.45), fontWeight: 900, color: C.ink, transform: `scale(${0.6 + 0.4 * Math.min(1, p)})`, opacity: Math.min(1, p) }}>
            {numbers ? k + 1 : ''}
          </div>
        );
      })}
    </>
  );
};

const GreenBox: React.FC<{ x: number; y: number; w: number; h: number; dashed?: boolean; color?: string }> = ({ x, y, w, h, dashed, color = GRN }) => (
  <Svg>
    <rect x={x} y={y} width={w} height={h} rx={10} fill={dashed ? 'none' : 'rgba(12,194,129,0.08)'} stroke={color} strokeWidth={9} strokeDasharray={dashed ? '18 12' : undefined} />
  </Svg>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const pulse = 1 + 0.12 * Math.sin(f / 5);
  const q = ease(f, Math.round(L * 0.45), 10);
  return (
    <Bg>
      <Road y={690} scroll={9} />
      <Bike x={260} y={330} s={1.3} spin={9} />
      <Motion x={240} y={470} len={260} />
      <div style={{ position: 'absolute', left: 640, top: 170, transform: `scale(${pulse})`, transformOrigin: 'left center', background: VIO, color: '#fff', borderRadius: 999, padding: '6px 44px', fontSize: 112, fontWeight: 900 }}>×2</div>
      <Svg>
        <rect x={1300} y={300} width={200} height={390} rx={26} fill="none" stroke={C.muted} strokeWidth={9} strokeDasharray="20 14" />
      </Svg>
      <div style={{ position: 'absolute', left: 1300, top: 360, width: 200, textAlign: 'center', fontSize: 250, fontWeight: 900, color: VIO, opacity: q, transform: `scale(${0.8 + 0.2 * q})` }}>?</div>
      <BarCaption x={1400} y={745} start={Math.round(L * 0.45)} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const spin = f >= at(scene, 2, 0.05) ? 14 : 8;
  const six = ease(f, at(scene, 2, 0.05), 10);
  const hi = [at(scene, 3, 0.1), at(scene, 3, 0.3), at(scene, 3, 0.5), at(scene, 3, 0.7)];
  return (
    <Bg>
      <QCard />
      <Road y={668} />
      <Bike x={330} y={400} s={1} spin={spin} />
      <Motion x={310} y={500} len={100 + 110 * six} />
      <Tag x={380} y={355} start={at(scene, 0, 0.5)} size={52}>40 kg</Tag>
      <Vis a={at(scene, 1, 0.45)} b={at(scene, 2, 0.05)}>
        <Tag x={720} y={420} start={at(scene, 1, 0.45)} size={60} color={GRN}>3 m/s</Tag>
      </Vis>
      <Vis a={at(scene, 2, 0.05)}>
        <Tag x={720} y={420} start={at(scene, 2, 0.05)} size={60} color={GRN}>6 m/s</Tag>
      </Vis>
      <Bar x={1160} base={650} J={180} start={at(scene, 1, 0.5)} fillDur={30} label="180 J" />
      <QBar x={1420} base={650} start={at(scene, 2, 0.3)} />
      <BarCaption x={1360} y={690} start={at(scene, 1, 0.5)} />
      <ChoicePills y={745} start={20} hi={hi} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = ease(f, at(scene, 0, 0.4), 14);
  return (
    <Bg>
      <Bike x={1420} y={440} s={0.75} spin={8} />
      <QCard w={1680 - 300 * sh} size={42 - 8 * sh} y={130} />
      <Vis b={at(scene, 2, 0)}>
        <div style={{ position: 'absolute', left: 140, top: 400, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, at(scene, 1, 0.5)) }}>
          <div style={{ background: C.card, borderRadius: 28, padding: '16px 40px', fontSize: 64, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.1)', border: `6px solid ${GRN}` }}>
            kinetic energy <span style={{ color: GRN }}>=</span> energy of motion
          </div>
        </div>
      </Vis>
      <Vis a={at(scene, 2, 0)}>
        <Card x={140} y={380} w={1200} start={at(scene, 2, 0.02)} style={{ fontSize: 64, fontWeight: 800 }}>
          mass: 40 kg → 40 kg <span style={{ color: GRN }}>(same)</span>
        </Card>
        <Card x={140} y={540} w={1200} start={at(scene, 2, 0.45)} style={{ fontSize: 64, fontWeight: 800 }}>
          speed: 3 → 6 m/s <span style={{ color: VIO, fontSize: 80 }}>(×2)</span>
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={130} w={1020} size={40} />
    <ChoicePills y={600} start={4} size={52} x={120} left />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={130} w={1020} size={40} text={PROMPT3} />
    <Bike x={200} y={470} s={0.8} spin={20} />
    <Tag x={300} y={420} start={0} size={52} color={GRN}>9 m/s</Tag>
    <QBar x={780} base={690} start={0} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- formula ----------
const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ts: [number, number, number, number] = [at(scene, 1, 0.02), at(scene, 1, 0.4), at(scene, 1, 0.6), at(scene, 1, 0.8)];
  return (
    <Bg>
      <Tag x={140} y={170} start={at(scene, 0, 0.3)} size={56} color={GRN}>Use the formula</Tag>
      <Road y={668} scroll={6} />
      <Bike x={150} y={420} s={1} spin={8} />
      <Vis a={at(scene, 1, 0.6)}>
        <Tag x={170} y={350} start={at(scene, 1, 0.6)} size={52}>m = 40 kg</Tag>
      </Vis>
      <Vis a={at(scene, 1, 0.8)}>
        <Tag x={560} y={350} start={at(scene, 1, 0.8)} size={52} color={GRN}>v = 3 m/s</Tag>
      </Vis>
      <KERow x={1060} y={170} size={96} t={ts} />
      <Build x={1060} y={450} items={[[at(scene, 2, 0.05), <T key="a" tex="v^2" size={96} />], [at(scene, 2, 0.3), <T key="b" tex="=" size={96} />], [at(scene, 2, 0.4), <T key="c" tex="v \times v" size={96} color={VIO} />]]} gap={26} />
    </Bg>
  );
};

// ---------- check ----------
const CheckScene: SceneComponent = ({ scene }) => (
  <Bg>
    <KERow x={1060} y={150} size={80} />
    <Build x={140} y={250} items={[[at(scene, 0, 0.55), <T key="a" tex="\dfrac{1}{2} \times 40 = 20" size={88} />]]} />
    <Build x={140} y={500} items={[[at(scene, 1, 0.08), <T key="a" tex="3^2 = 9" size={88} />]]} />
    <Build x={140} y={650} items={[[at(scene, 1, 0.4), <T key="a" tex="20 \times 9 = 180\text{ J}" size={88} />]]} />
    <Bar x={1560} base={780} J={180} start={at(scene, 1, 0.45)} fillDur={20} label="180 J" />
    <BarCaption x={1625} y={795} start={at(scene, 1, 0.45)} />
    <Check x={1020} y={670} start={at(scene, 1, 0.82)}>
      <span style={{ color: OK, fontSize: 64 }}>matches!</span>
    </Check>
  </Bg>
);

// ---------- solve ----------
const Solve: SceneComponent = ({ scene }) => {
  const rev = at(scene, 1, P720);
  return (
    <Bg>
      <KERow x={1060} y={150} size={80} />
      <Build x={140} y={290} items={[[at(scene, 0, 0.5), <T key="a" tex="6^2 = 36" size={88} />]]} />
      <Build x={140} y={460} items={[[at(scene, 1, 0.05), <T key="a" tex="20 \times 36 =" size={88} />], [rev, <T key="b" tex="720\text{ J}" size={100} color={OK} />]]} gap={30} />
      <Bar x={1320} base={780} J={180} start={0} fillDur={1} label="180 J" />
      <Bar x={1580} base={780} J={720} start={rev} fillDur={26} labelAt={rev + 8} label="720 J" glow={rev} />
      <BarCaption x={1520} y={795} start={0} />
      <Chime at={at(scene, 1, 0.93)} />
      <Vis a={at(scene, 2, 0.05)}>
        <Card x={140} y={640} w={560} start={at(scene, 2, 0.05)} color={OK} style={{ fontSize: 76, fontWeight: 900, textAlign: 'center', color: OK }}>
          C · 720 J
        </Card>
        <Say x={1135} y={455} start={at(scene, 2, 0.5)} size={60} color={VIO}>×4, not ×2</Say>
      </Vis>
    </Bg>
  );
};

// ---------- squares ----------
const OX = 400;
const OY = 350;
const U = 200;
const UV = 150;
const Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, at(scene, 2, 0.3), 26);
  const s = U * (1 + g);
  const tiles = range(4).map((k) => at(scene, 3, 0.12 + 0.17 * k));
  const n = tiles.filter((t) => f >= t).length;
  const right = at(scene, 5, 0);
  return (
    <Bg>
      <Tag x={140} y={165} start={at(scene, 0, 0.3)} size={56} color={GRN}>Think in squares</Tag>
      <div style={{ position: 'absolute', right: 80, top: 130, opacity: 0.6 * (1 - ease(f, at(scene, 0, 0.3), 14) * 0 ) }}>
        <KERowStatic />
      </div>
      <Vis a={at(scene, 1, 0.05)}>
        <GreenBox x={OX} y={OY} w={s} h={s} />
        {/* labels */}
        <Say x={OX + s / 2} y={OY - 80} start={at(scene, 1, 0.3)} end={at(scene, 2, 0.45)} size={64} center color={GRN}>v</Say>
        <Say x={OX + s / 2} y={OY - 80} start={at(scene, 2, 0.5)} size={64} center color={GRN}>2v</Say>
        <Say x={OX - 150} y={OY + s / 2 - 34} start={at(scene, 1, 0.5)} end={at(scene, 2, 0.45)} size={56} center color={GRN}>v = 3 m/s</Say>
        <Say x={OX - 62} y={OY + s / 2 - 36} start={at(scene, 2, 0.55)} size={64} center color={GRN}>2v</Say>
        <div style={{ position: 'absolute', left: OX, top: OY + U / 2 - 40, width: U, textAlign: 'center', opacity: ease(f, at(scene, 1, 0.7), 10) * (1 - ease(f, at(scene, 2, 0.25), 8)) }}>
          <Tex tex="v^2" size={72} color={GRN} />
        </div>
      </Vis>
            <TileGrid ox={OX} oy={OY} starts={tiles} />
      <Vis a={at(scene, 3, 0.1)} b={right}>
        <Say x={960} y={OY + 10} start={at(scene, 3, 0.1)} size={130} weight={900} color={GRN}>× {n}</Say>
      </Vis>
      <Vis a={at(scene, 3, 0.78)} b={right}>
        <Build x={960} y={OY + 200} items={[[at(scene, 3, 0.78), <T key="a" tex="2 \times 2 = 4" size={88} />]]} />
      </Vis>
      <Vis a={at(scene, 4, 0.05)} b={right}>
        <Build x={960} y={OY + 340} items={[[at(scene, 4, 0.08), <T key="a" tex="4 \times 180 =" size={88} />], [at(scene, 4, 0.55), <T key="b" tex="720\text{ J}" size={100} color={OK} />]]} gap={26} />
      </Vis>
      <Vis a={right}>
        <Tag x={900} y={380} start={at(scene, 5, 0.05)} size={52} color={GRN}>only the speed changes</Tag>
        <Say x={900} y={500} start={at(scene, 5, 0.45)} size={60}>no mass needed!</Say>
        <Tag x={1480} y={502} start={at(scene, 5, 0.5)} size={48} color={C.muted} strike={at(scene, 5, 0.65)}>40 kg</Tag>
      </Vis>
    </Bg>
  );
};

const KERowStatic: React.FC = () => (
  <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
    <Tex tex="KE = \dfrac{1}{2}\,m\,v^2" size={64} />
  </div>
);

/** Tiles of the 2x2 picture drawn as one tile each (px = U). */
const TileGrid: React.FC<{ ox: number; oy: number; starts: number[] }> = ({ ox, oy, starts }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(4).map((k) => {
        const r = Math.floor(k / 2);
        const c = k % 2;
        if (f < starts[k]) return null;
        const p = Math.min(1, pop(f, starts[k]));
        return (
          <div key={k} style={{ position: 'absolute', left: ox + c * U + 6, top: oy + r * U + 6, width: U - 12, height: U - 12, boxSizing: 'border-box', borderRadius: 14, background: 'rgba(12,194,129,0.3)', border: `5px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, transform: `scale(${0.6 + 0.4 * p})`, opacity: p }}>
            {k + 1}
          </div>
        );
      })}
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; v: string; start: number }> = ({ letter, v, start }) => (
  <Card x={140} y={170} w={430} start={start} color={ERR} style={{ fontSize: 72, fontWeight: 900, padding: '4px 26px', textAlign: 'center' }}>
    <span style={{ color: C.muted, fontSize: 44, marginRight: 14 }}>{letter}</span>
    {v}
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const baseB = 790;
  const gapIn = at(scene, 5, 0.5);
  const swap = ease(f, gapIn, 12);
  return (
    <Bg>
      {/* A */}
      <Vis b={at(scene, 2, 0)}>
        <TrapCard letter="A" v="180 J" start={at(scene, 0, 0.02)} />
        <Say x={620} y={190} start={at(scene, 0, 0.45)} size={52}>mass same → energy same?</Say>
        <MarkIcon ok={false} size={72} x={1560} y={182} start={at(scene, 0, 0.85)} />
        <Vis a={at(scene, 1, 0)}>
          <Bike x={160} y={440} s={0.6} spin={8} start={at(scene, 1, 0.05)} />
          <Tag x={190} y={365} start={at(scene, 1, 0.1)} size={52} color={GRN}>3 m/s</Tag>
          <Bike x={700} y={440} s={0.6} spin={16} start={at(scene, 1, 0.12)} />
          <Tag x={730} y={365} start={at(scene, 1, 0.15)} size={52} color={GRN}>6 m/s</Tag>
          <Card x={1230} y={440} w={380} start={at(scene, 1, 0.18)} color={ERR} style={{ fontSize: 72, fontWeight: 900, textAlign: 'center', textDecoration: 'line-through', textDecorationColor: ERR, textDecorationThickness: 8 }}>
            180 J
          </Card>
          <Say x={160} y={690} start={at(scene, 1, 0.5)} size={68} color={OK}>speed counts too</Say>
        </Vis>
      </Vis>
      {/* B */}
      <Vis a={at(scene, 2, 0)} b={at(scene, 4, 0)}>
        <TrapCard letter="B" v="360 J" start={at(scene, 2, 0.02)} />
        <Say x={620} y={190} start={at(scene, 2, 0.4)} size={52}>×2 speed → ×2 energy?</Say>
        <MarkIcon ok={false} size={72} x={1560} y={182} start={at(scene, 2, 0.88)} />
        <Bar x={1160} base={baseB} J={180} start={at(scene, 2, 0.45)} fillDur={16} label="180 J" />
        <Bar x={1420} base={baseB} J={360} start={at(scene, 2, 0.6)} fillDur={20} color={ERR} label="360 J" cross={at(scene, 3, 0.55)} />
        <Vis a={at(scene, 3, 0)}>
          <Say x={140} y={400} start={at(scene, 3, 0.2)} size={60} color={OK}>energy grows with speed²</Say>
          <Tiles ox={140} oy={520} n={2} px={110} starts={range(4).map((k) => at(scene, 3, 0.42 + 0.1 * k))} numbers={false} />
          <Build x={400} y={575} items={[[at(scene, 3, 0.85), <T key="a" tex="2 \times 2 = 4" size={72} />]]} />
        </Vis>
      </Vis>
      {/* D */}
      <Vis a={at(scene, 4, 0)}>
        <TrapCard letter="D" v="1,440 J" start={at(scene, 4, 0.02)} />
        <Say x={700} y={190} start={at(scene, 4, 0.45)} size={52}>forgets the one half</Say>
        <div style={{ position: 'absolute', left: 140, top: 450, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
          <div style={{ width: 150, height: 170, boxSizing: 'border-box', border: `8px dashed ${swap > 0.5 ? OK : ERR}`, borderRadius: 18, background: swap > 0.5 ? 'rgba(33,196,93,0.12)' : 'rgba(239,67,67,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, 4, 0.55), 10) }}>
            <span style={{ opacity: swap }}>
              <Tex tex="\dfrac{1}{2}" size={64} color={OK} />
            </span>
          </div>
          <div style={{ opacity: ease(f, at(scene, 4, 0.55), 10) }}>
            <Tex tex="\times\; 40 \times 36 =" size={88} />
          </div>
          <div style={{ position: 'relative', width: 330, height: 110 }}>
            <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, at(scene, 5, 0.05), 10) * (1 - swap) }}>
              <Tex tex="1440" size={96} color={ERR} />
            </div>
            <div style={{ position: 'absolute', left: 0, top: 0, opacity: swap }}>
              <Tex tex="720" size={96} color={OK} />
            </div>
          </div>
          <MarkIcon ok={swap > 0.5} size={72} start={at(scene, 5, 0.1)} />
        </div>
        <Say x={140} y={640} start={at(scene, 5, 0.2)} end={gapIn} size={56} color={ERR}>without ½, the answer is too big</Say>
        <Say x={140} y={640} start={gapIn + 4} size={56} color={OK}>always keep the one half!</Say>
      </Vis>
    </Bg>
  );
};

// ---------- brakes ----------
const STOP = 1700;
const BLK = 170;
const Brakes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = ease(f, at(scene, 1, 0.1), Math.round(scene.lines[1].frames * 0.8));
  const bikeX1 = f < at(scene, 1, 0) ? 150 + (f / at(scene, 0, 1)) * 600 : 750 + 650 * (1 - (1 - L1) * (1 - L1));
  const two = at(scene, 2, 0);
  const lane = (y: number) => y + 152;
  return (
    <Bg>
      <Vis b={two}>
        <Road y={lane(380)} x2={STOP} />
        <Svg>
          <line x1={STOP} y1={lane(380) - 120} x2={STOP} y2={lane(380) + 30} stroke={ERR} strokeWidth={14} strokeLinecap="round" />
        </Svg>
        <Say x={STOP} y={lane(380) + 40} start={at(scene, 0, 0.3)} size={48} color={ERR} center>stop line</Say>
        <Bike x={bikeX1} y={380} s={0.6} spin={f < at(scene, 1, 0) ? 9 : Math.max(0.5, 9 * (1 - L1))} />
        <Tag x={bikeX1 + 30} y={330} start={0} size={52} color={GRN}>3 m/s</Tag>
        {/* energy drains as the bike brakes */}
        <div style={{ position: 'absolute', left: 140, top: 190, width: 90 * 2 * (f < at(scene, 1, 0) ? 1 : 1 - 0.92 * L1), height: 54, background: GRN, borderRadius: 14, opacity: ease(f, at(scene, 0, 0.5), 10) }} />
        <Say x={140} y={250} start={at(scene, 0, 0.5)} size={48} color={C.muted} weight={700}>kinetic energy</Say>
      </Vis>
      <Vis a={two}>
        {[0, 1].map((i) => {
          const y = i === 0 ? 330 : 590;
          const blocks = i === 0 ? 1 : 4;
          const target = STOP - blocks * BLK - 230; // bike front wheel meets the start of its strip
          const bx = 140 + (target - 140) * ease(f, at(scene, 3, 0.02), 34);
          return (
            <div key={i}>
              <Road y={lane(y) + 20} x2={STOP} />
              <Svg>
                <line x1={STOP} y1={lane(y) - 100} x2={STOP} y2={lane(y) + 50} stroke={ERR} strokeWidth={14} strokeLinecap="round" />
              </Svg>
              <Bike x={bx} y={y} s={0.6} spin={i === 0 ? 9 : 18} start={0} />
              <Tag x={bx + 30} y={y - 50} start={at(scene, 2, 0.05)} size={52} color={GRN}>{i === 0 ? '3 m/s' : '6 m/s'}</Tag>
              <Vis b={at(scene, 3, 0.0)}>
                <BarH x={420} y={y + 40} J={i === 0 ? 180 : 720} start={i === 0 ? at(scene, 2, 0.05) : at(scene, 2, 0.4)} label={i === 0 ? '180 J' : '720 J'} />
              </Vis>
              {range(blocks).map((b) => {
                const bxx = STOP - (blocks - b) * BLK;
                const st = at(scene, 3, 0.3 + 0.1 * b + (i === 0 ? 0 : 0.1));
                const p = ease(f, st, 10);
                return <div key={b} style={{ position: 'absolute', left: bxx + 4, top: lane(y) - 80, width: BLK - 8, height: 80, boxSizing: 'border-box', border: `6px solid ${i === 0 ? GRN : VIO}`, background: i === 0 ? 'rgba(12,194,129,0.2)' : 'rgba(123,97,255,0.16)', borderRadius: 12, opacity: p, transform: `scaleY(${0.6 + 0.4 * p})` }} />;
              })}
              <Say x={i === 0 ? 1380 : 1300} y={lane(y) + 36} center start={at(scene, 3, 0.5)} size={48} color={i === 0 ? GRN : VIO}>{i === 0 ? 'braking distance: 1 block' : 'braking distance: 4 blocks'}</Say>
            </div>
          );
        })}
        <Say x={1180} y={525} start={at(scene, 2, 0.8)} end={at(scene, 3, 0.1)} size={64} color={VIO}>energy ×4</Say>
        <Tag x={420} y={380} start={at(scene, 3, 0.65)} size={52}>braking distance: about ×4</Tag>
        <Say x={140} y={640} start={at(scene, 3, 0.0)} size={52} color={C.muted} weight={700}>same braking force</Say>
      </Vis>
    </Bg>
  );
};

/** Horizontal energy bar, length = 0.5 px per joule (shared by both lanes). */
const BarH: React.FC<{ x: number; y: number; J: number; start: number; label: string }> = ({ x, y, J, start, label }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 22);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: J * 0.5 * p, height: 54, background: GRN, borderRadius: 14 }} />
      <div style={{ position: 'absolute', left: x + J * 0.5 + 20, top: y - 2, fontSize: 52, fontWeight: 900, color: GRN, opacity: ease(f, start + 14, 8), whiteSpace: 'nowrap' }}>{label}</div>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nine = ease(f, at(scene, 1, 0.1), 10);
  return (
    <Bg>
      <Vis a={at(scene, 1, 0.02)}>
        <QCard text={PROMPT3} start={at(scene, 1, 0.02)} />
      </Vis>
      <Road y={668} />
      <Bike x={330} y={400} s={1} spin={8 + 14 * nine} />
      <Motion x={310} y={500} len={100 + 220 * nine} />
      <Vis b={at(scene, 1, 0.1)}>
        <Tag x={720} y={420} start={at(scene, 0, 0.3)} size={60} color={GRN}>3 m/s</Tag>
      </Vis>
      <Vis a={at(scene, 1, 0.1)}>
        <Tag x={720} y={420} start={at(scene, 1, 0.1)} size={60} color={GRN}>9 m/s</Tag>
      </Vis>
      <Bar x={1160} base={650} J={180} start={at(scene, 0, 0.55)} fillDur={24} label="180 J" />
      <QBar x={1420} base={650} start={at(scene, 1, 0.3)} />
      <BarCaption x={1360} y={690} start={at(scene, 0, 0.55)} />
    </Bg>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const VX = 150;
  const VY = 340;
  const g = ease(f, at(scene, 0, 0.25), 30);
  const s = UV * (1 + 2 * g);
  const rev = at(scene, 2, P1620);
  const tiles = range(9).map((k) => at(scene, 1, 0.05 + 0.075 * k));
  return (
    <Bg>
      <GreenBox x={VX} y={VY} w={s} h={s} />
      <Say x={VX + s / 2} y={VY - 80} start={0} end={at(scene, 0, 0.3)} size={64} center color={GRN}>v</Say>
      <Say x={VX + s / 2} y={VY - 80} start={at(scene, 0, 0.45)} size={64} center color={GRN}>3v</Say>
      <Say x={VX - 50} y={VY + s / 2 - 36} start={0} end={at(scene, 0, 0.55)} size={64} center color={GRN}>v</Say>
      <Say x={VX - 62} y={VY + s / 2 - 36} start={at(scene, 0, 0.6)} size={64} center color={GRN}>3v</Say>
      <Tiles ox={VX} oy={VY} n={3} px={UV} starts={tiles} />
      <Build x={760} y={400} items={[[at(scene, 1, 0.8), <T key="a" tex="3 \times 3 = 9" size={88} />]]} />
      <Build x={760} y={560} items={[[at(scene, 2, 0.05), <T key="a" tex="9 \times 180 =" size={88} />], [rev, <T key="b" tex="1{,}620\text{ J}" size={100} color={OK} />]]} gap={26} />
      <Bar x={1480} base={850} J={180} start={0} fillDur={1} w={90} label="180 J" labelSize={52} />
      <Bar x={1690} base={850} J={1620} start={rev} fillDur={30} w={140} labelAt={rev + 10} label="1,620 J" glow={rev} labelSize={56} />
      <Vis a={rev}>
        <Confetti x={1760} y={500} start={rev + 20} seed={1620} />
      </Vis>
      <Chime at={at(scene, 2, 0.95)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: [string, string, number, number][] = [
    ['×1', '×1', 1, at(scene, 1, 0.02)],
    ['×2', '×4', 2, at(scene, 1, 0.1)],
    ['×3', '×9', 3, at(scene, 1, 0.55)],
  ];
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 160, display: 'flex', justifyContent: 'center', ...fadeUp(f, at(scene, 0, 0.1)) }}>
        <div style={{ background: C.card, borderRadius: 32, padding: '20px 56px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.1)', border: `6px solid ${GRN}` }}>
          kinetic energy grows with <span style={{ color: GRN }}>speed²</span>
        </div>
      </div>
      {rows.map(([sp, en, n, st], i) => {
        const y = 340 + i * 175;
        const px = 56;
        return (
          <div key={sp}>
            <Build x={300} y={y + 20} items={[[st, <span key="a" style={{ fontSize: 68, fontWeight: 800 }}>speed <span style={{ color: VIO }}>{sp}</span></span>], [st + 6, <span key="b" style={{ fontSize: 68, fontWeight: 800, color: C.muted }}>→</span>], [st + 10, <span key="c" style={{ fontSize: 68, fontWeight: 800 }}>energy <span style={{ color: OK }}>{en}</span></span>]]} gap={30} />
            <Tiles ox={1330} oy={y + 40 - (n * px) / 2} n={n} px={px} starts={range(n * n).map(() => st + 12)} numbers={false} />
          </div>
        );
      })}
      <SignOff start={at(scene, 2, 0.1)} text="Ride safe!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  formula: Formula,
  check: CheckScene,
  solve: Solve,
  squares: Squares,
  traps: Traps,
  brakes: Brakes,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Science" /> : null);

// ---------- thumbnail: the cyclist, a "x2" speed tag, a 180 J bar next to a dashed "?" bar ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="Science" lines={[<span key="a">2× Speed</span>, <span key="b">=</span>, <span key="c" style={{ color: ERR, fontSize: 88 }}>2× Energy?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <line x1={10} y1={470} x2={670} y2={470} stroke={C.line} strokeWidth={12} strokeLinecap="round" />
      <g transform="translate(10 180) scale(0.9)">
        <g>
          {[80, 310].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy={190} r={62} fill="#fff" stroke={C.ink} strokeWidth={10} />
              <circle cx={cx} cy={190} r={8} fill={C.ink} />
            </g>
          ))}
          <g stroke={VIO} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M80 190 L180 110 L285 110 L310 190 M180 110 L200 190 L80 190 M285 110 L200 190" />
            <path d="M285 110 L290 88 L318 88" />
          </g>
          <g stroke={VIO} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M180 92 L250 66" />
            <path d="M250 66 L300 92" strokeWidth={14} />
            <path d="M180 92 L225 148 L200 190" strokeWidth={18} />
          </g>
          <circle cx={274} cy={36} r={24} fill={VIO} />
        </g>
      </g>
      <g stroke={C.muted} strokeWidth={9} strokeLinecap="round">
        <line x1={10} y1={228} x2={100} y2={228} />
        <line x1={30} y1={268} x2={110} y2={268} />
      </g>
      <rect x={150} y={40} width={190} height={100} rx={50} fill={VIO} />
      <text x={245} y={112} textAnchor="middle" fontSize={84} fontWeight={900} fill="#fff">×2</text>
      <rect x={420} y={400} width={90} height={70} rx={12} fill={GRN} />
      <text x={465} y={380} textAnchor="middle" fontSize={50} fontWeight={900} fill={GRN}>180 J</text>
      <circle cx={600} cy={400} r={62} fill={VIO} />
      <text x={600} y={436} textAnchor="middle" fontSize={100} fontWeight={900} fill="#fff">?</text>
    </svg>
  </ThumbFrame>
);

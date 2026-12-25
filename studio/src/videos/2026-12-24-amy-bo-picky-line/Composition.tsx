import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-amy-bo-picky-line';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const AMY = C.primary;
const BO = C.violet;
const SLATE = '#8d96a8';
const BAD = '#ef4343';
const OK = '#21c45d';
const CHOICES = ['480', '504', '528', '600', '720'];

// ---------- stage helpers ----------
const SP = 180; // spot size
const BASE: Record<number, number> = { 7: 258, 6: 360, 5: 462, 4: 564 };
const sx = (n: number, i: number) => BASE[n] + 204 * i;

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 160, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Spot: React.FC<{ n: number; i: number; top: number; tint?: string; o?: number }> = ({ n, i, top, tint, o = 1 }) => (
  <div style={{ position: 'absolute', left: sx(n, i), top, width: SP, height: SP, borderRadius: 30, background: tint ?? '#e3e6ee', opacity: o }} />
);

const Cross: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 100 }) => (
  <svg style={{ position: 'absolute', left: x, top: y, opacity: o }} width={s} height={s} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={46} fill="#fff" stroke={BAD} strokeWidth={8} />
    <path d="M30 30 L70 70 M70 30 L30 70" stroke={BAD} strokeWidth={10} strokeLinecap="round" />
  </svg>
);

const Kid: React.FC<{ x: number; y: number; color?: string; label?: string; s?: number; o?: number; ring?: boolean; rot?: number }> = ({ x, y, color = SLATE, label, s = 150, o = 1, ring, rot = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: color, opacity: o, transform: `rotate(${rot}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: s * 0.34, fontWeight: 900, boxShadow: ring ? `0 0 0 10px ${BAD}` : '0 4px 14px rgba(30,40,80,0.15)' }}>
    {label ?? (
      <div style={{ display: 'flex', gap: s * 0.18, marginTop: -s * 0.05 }}>
        <div style={{ width: s * 0.1, height: s * 0.14, borderRadius: s, background: '#fff' }} />
        <div style={{ width: s * 0.1, height: s * 0.14, borderRadius: s, background: '#fff' }} />
      </div>
    )}
  </div>
);
const tokX = (n: number, i: number, s = 150) => sx(n, i) + (SP - s) / 2;

const Tag: React.FC<{ x: number; y: number; w?: number; color: string; start: number; children: React.ReactNode; size?: number }> = ({ x, y, w = 180, color, start, children, size = 40 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; color: string; start: number; label: string }> = ({ x1, x2, y, color, start, label }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x1, top: y, width: x2 - x1, textAlign: 'center', ...fadeUp(f, start) }}>
      <div style={{ height: 18, borderLeft: `7px solid ${color}`, borderRight: `7px solid ${color}`, borderBottom: `7px solid ${color}`, borderRadius: '0 0 14px 14px' }} />
      <div style={{ fontSize: 44, fontWeight: 900, color, marginTop: 4 }}>{label}</div>
    </div>
  );
};

const Venn: React.FC<{ cx: number; cy: number; r: number; gap: number; start: number; glow?: number; lens?: number; labels?: [string, string, string]; lx?: number; rx?: number; lo?: number; lop?: number }> = ({ cx, cy, r, gap, start, glow = 0, lens = 1, labels, lx = 0, rx = 0, lo = 1, lop = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * lo;
  const a = cx - gap / 2 + lx;
  const b = cx + gap / 2 + rx;
  const pulse = glow > 0 ? 0.35 + 0.25 * Math.sin(f / 5) : 0;
  return (
    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }} viewBox="0 0 1920 1080">
      <defs>
        <clipPath id={`lensclip-${cx}-${cy}`}><circle cx={a} cy={cy} r={r} /></clipPath>
      </defs>
      <circle cx={a} cy={cy} r={r} fill="rgba(239,67,67,0.12)" stroke={BAD} strokeWidth={8} />
      <circle cx={b} cy={cy} r={r} fill="rgba(239,67,67,0.12)" stroke={BAD} strokeWidth={8} />
      <g clipPath={`url(#lensclip-${cx}-${cy})`}><circle cx={b} cy={cy} r={r} fill={BAD} opacity={0.25 * lens + pulse * glow} /></g>
      {labels && (
        <g opacity={lop}>
          <text x={a - r * 0.45} y={cy + 14} textAnchor="middle" fontSize={46} fontWeight={900} fill={BAD}>{labels[0]}</text>
          <text x={b + r * 0.45} y={cy + 14} textAnchor="middle" fontSize={46} fontWeight={900} fill={BAD}>{labels[2]}</text>
          <text x={cx + (lx + rx) / 2} y={cy + 14} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink}>{labels[1]}</text>
        </g>
      )}
    </svg>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; label: string; start: number }> = ({ x, y, w, h, label, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `7px solid ${C.ink}`, borderRadius: 30, opacity: ease(f, start, 12) }}>
      <div style={{ position: 'absolute', left: 24, top: -34, background: C.bg, padding: '0 16px', fontSize: 44, fontWeight: 900 }}>{label}</div>
    </div>
  );
};

const Flag: React.FC<{ x: number; y: number; label: string; o?: number }> = ({ x, y, label, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: SP, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted, opacity: o }}>{label}</div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = 420;
  const hopA = ease(f, at(scene, 0, 0.3), 14);
  const hopB = ease(f, at(scene, 0, 0.55), 14);
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => <Spot key={i} n={6} i={i} top={T} />)}
      <Flag x={sx(6, 0)} y={T + SP + 16} label="first" />
      <Flag x={sx(6, 5)} y={T + SP + 16} label="last" />
      {[1, 2, 3, 4].map((i) => <Kid key={i} x={tokX(6, i)} y={T + 15} />)}
      <Kid x={tokX(6, 0)} y={T + 15 - 260 * hopA} color={AMY} label="Amy" rot={-18 * hopA} />
      <Kid x={tokX(6, 5)} y={T + 15 - 260 * hopB} color={BO} label="Bo" rot={18 * hopB} />
      <Cross x={sx(6, 0) + 40} y={T + 40} o={hopA} />
      <Cross x={sx(6, 5) + 40} y={T + 40} o={hopB} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ids = [AMY, BO, SLATE, SLATE, SLATE, SLATE];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1620, background: C.card, borderRadius: 32, padding: '36px 50px', fontSize: 54, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Six kids, including Amy and Bo, line up.{' '}
        <Mark on={at(scene, 1, 0.1)}>Amy will not stand first</Mark>, and <Mark on={at(scene, 1, 0.55)}>Bo will not stand last</Mark>.{' '}
        <Mark on={at(scene, 2, 0.1)}>In how many orders can they line up?</Mark>
      </div>
      {ids.map((c, i) => (
        <Kid key={i} x={sx(6, i) + 25} y={540} s={130} color={c} label={i === 0 ? 'Amy' : i === 1 ? 'Bo' : undefined} o={ease(f, 8 + i * 4, 10)} />
      ))}
      <Choices x={160} y={730} start={(i) => at(scene, 2, 0.4 + i * 0.1)} items={CHOICES} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = 420;
  const slots = [1, 2, 3, 4];
  const phase = Math.floor(f / 36) % 6; // the four slate kids shuffle through all six spots
  const crossO = ease(f, at(scene, 0, 0.2), 10) * (1 - ease(f, at(scene, 0, 0.5), 10));
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => <Spot key={i} n={6} i={i} top={T} tint={(i === 0 || i === 5) && f < at(scene, 0, 0.5) ? 'rgba(239,67,67,0.18)' : undefined} />)}
      <Kid x={tokX(6, 0)} y={150} color={AMY} label="Amy" o={ease(f, 0, 12)} />
      <Kid x={tokX(6, 5)} y={150} color={BO} label="Bo" o={ease(f, 0, 12)} />
      <Tag x={sx(6, 0) - 40} y={320} w={260} color={AMY} start={at(scene, 0, 0.1)}>not here</Tag>
      <Tag x={sx(6, 5) - 40} y={320} w={260} color={BO} start={at(scene, 0, 0.25)}>not here</Tag>
      <Cross x={sx(6, 0) + 40} y={T + 40} o={crossO} />
      <Cross x={sx(6, 5) + 40} y={T + 40} o={crossO} />
      {slots.map((k) => <Kid key={k} x={tokX(6, (k - 1 + phase) % 6)} y={T + 15} />)}
      <Tag x={sx(6, 0)} y={T + SP + 24} w={6 * 204 - 24} color={C.muted} start={at(scene, 0, 0.6)} size={46}>the other four kids: any spot</Tag>
    </>
  );
};

const makePause = (l1: string, l2: string, choices = false): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 220, width: 1150, background: C.card, borderRadius: 32, padding: '40px 50px', fontSize: 54, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div>{l1}</div>
        <div>{l2}</div>
        <div style={{ fontWeight: 800 }}>How many orders?</div>
      </div>
      {choices && <Choices x={100} y={640} start={(i) => at(scene, 0, 0.3 + i * 0.1)} items={CHOICES} />}
      <Countdown scene={scene} seconds={5} x={1570} y={480} tick={TICK} />
    </>
  );
};

const T1 = 300;
const SolAll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const counts = [6, 5, 4, 3, 2, 1];
  return (
    <>
      <Tag x={160} y={170} w={900} color={C.muted} start={at(scene, 0, 0.5)} size={46}>no rules at all</Tag>
      {counts.map((c, i) => {
        const on = ease(f, at(scene, 1, 0.08 + i * 0.14), 10);
        return (
          <div key={i}>
            <Spot n={6} i={i} top={T1} tint={on > 0.5 ? C.primarySoft : undefined} />
            <Tag x={sx(6, i)} y={T1 + 36} color={C.primary} start={at(scene, 1, 0.08 + i * 0.14)} size={96}>{c}</Tag>
          </div>
        );
      })}
      <Eq x={160} y={600} start={at(scene, 2, 0.1)} size={72} tex={`6\\cdot 5\\cdot 4\\cdot 3\\cdot 2\\cdot 1=720`} />
    </>
  );
};

const SolBad: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const amyOut = ease(f, at(scene, 2, 0.0), 10);
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => <Spot key={i} n={6} i={i} top={T1} />)}
      <Kid x={tokX(6, 0)} y={T1 + 15} color={AMY} label="Amy" ring o={ease(f, at(scene, 0, 0.3), 10) * (1 - amyOut)} />
      <Kid x={tokX(6, 5)} y={T1 + 15} color={BO} label="Bo" ring o={ease(f, at(scene, 2, 0.35), 10)} />
      <div style={{ opacity: 1 - amyOut }}>
        <Bracket x1={sx(6, 1)} x2={sx(6, 5) + SP} y={T1 + SP + 14} color={C.muted} start={at(scene, 0, 0.55)} label="5 kids" />
      </div>
      <div style={{ opacity: ease(f, at(scene, 2, 0.5), 10) }}>
        <Bracket x1={sx(6, 0)} x2={sx(6, 4) + SP} y={T1 + SP + 14} color={C.muted} start={at(scene, 2, 0.5)} label="5 kids" />
      </div>
      <Eq y={610} start={at(scene, 1, 0.2)} size={62} color={BAD} tex={`\\text{Amy first: }5\\cdot 4\\cdot 3\\cdot 2\\cdot 1=120`} />
      <Eq y={710} start={at(scene, 2, 0.6)} size={62} color={BAD} tex={`\\text{Bo last: }5\\cdot 4\\cdot 3\\cdot 2\\cdot 1=120`} />
    </>
  );
};

const SolBoth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vo = 1 - ease(f, at(scene, 1, 0.0), 10);
  const row = ease(f, at(scene, 1, 0.0), 12);
  return (
    <>
      <Venn cx={960} cy={400} r={210} gap={260} start={0} glow={ease(f, at(scene, 0, 0.55), 10)} lo={vo} labels={['Amy first', 'both', 'Bo last']} />
      <div style={{ opacity: row }}>
        {[0, 1, 2, 3, 4, 5].map((i) => <Spot key={i} n={6} i={i} top={T1} tint={i > 0 && i < 5 ? C.primarySoft : undefined} />)}
      </div>
      <Kid x={tokX(6, 0)} y={T1 + 15} color={AMY} label="Amy" ring o={ease(f, at(scene, 1, 0.05), 10)} />
      <Kid x={tokX(6, 5)} y={T1 + 15} color={BO} label="Bo" ring o={ease(f, at(scene, 1, 0.1), 10)} />
      <div style={{ opacity: row }}>
        <Bracket x1={sx(6, 1)} x2={sx(6, 4) + SP} y={T1 + SP + 14} color={C.muted} start={at(scene, 1, 0.2)} label="4 kids" />
      </div>
      <Eq y={610} start={at(scene, 1, 0.55)} size={62} tex={`4\\cdot 3\\cdot 2\\cdot 1=24`} />
      <Pill x={160} y={720} color={BAD} style={{ ...fadeUp(f, at(scene, 2, 0.1)), fontSize: 44 }}>taken away twice</Pill>
      <Pill x={900} y={720} color={OK} style={{ ...fadeUp(f, at(scene, 2, 0.5)), fontSize: 44 }}>+ 24 once</Pill>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => at(scene, 0, 0.0 + i * 0.22);
  return (
    <>
      <Eq x={160} y={230} start={t(0)} size={84} tex={`720`} />
      <Eq x={400} y={230} start={t(1)} size={84} color={BAD} tex={`-120`} />
      <Eq x={760} y={230} start={t(2)} size={84} color={BAD} tex={`-120`} />
      <Eq x={1120} y={230} start={t(3)} size={84} color={OK} tex={`+24`} />
      <Eq x={160} y={410} start={at(scene, 1, 0.42)} size={96} color={OK} tex={`=504\\text{ orders}`} />
      <div style={{ position: 'absolute', left: 160, top: 620, display: 'flex', gap: 22 }}>
        {CHOICES.map((c, i) => {
          const h = i === 1 ? ease(f, at(scene, 1, 0.82), 8) : 0;
          return (
            <div key={c} style={{ background: h > 0 ? C.green : C.card, color: h > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ opacity: 0.6, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          );
        })}
      </div>
      <Answer x={1600} y={420} value="B" start={at(scene, 1, 1.0)} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = 6;
  // Amy: case 1 on the last spot (line 1-2); case 2 steps over spots 2..5 (line 3), settles on spot 3 (line 4+)
  const stops = [1, 2, 3, 4];
  let amyIdx = 5;
  let amyO = ease(f, at(scene, 1, 0.1), 10);
  if (f >= at(scene, 3, 0.0)) {
    amyIdx = 1;
    stops.forEach((s, k) => {
      if (f >= at(scene, 3, 0.15 + k * 0.2)) amyIdx = s;
    });
    amyO = 1;
  }
  if (f >= at(scene, 4, 0.0)) amyIdx = 2;
  const case1Others = ease(f, at(scene, 2, 0.1), 10) * (1 - ease(f, at(scene, 3, 0.0), 8));
  const case2Open = ease(f, at(scene, 4, 0.3), 10) * (1 - ease(f, at(scene, 5, 0.9), 8));
  const case2Fill = ease(f, at(scene, 5, 0.1), 10);
  const openSet = [0, 1, 3, 4];
  const fillSet = [1, 3, 4, 5];
  const tint = (i: number) => {
    if (case2Open > 0.5 && openSet.includes(i)) return 'rgba(123,97,255,0.25)';
    return undefined;
  };
  return (
    <>
      <Pill x={sx(n, 0)} y={180} color={C.primary} style={{ ...fadeUp(f, at(scene, 0, 0.4)), fontSize: 38 }}>Case 1: Amy last</Pill>
      <Pill x={sx(n, 3) - 60} y={180} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.7)), fontSize: 38 }}>Case 2: Amy in the middle</Pill>
      {[0, 1, 2, 3, 4, 5].map((i) => <Spot key={i} n={n} i={i} top={T1} tint={tint(i)} />)}
      {/* Amy */}
      <Kid x={tokX(n, amyIdx)} y={T1 + 15} color={AMY} label="Amy" o={amyO} />
      {/* case 1: the other five (Bo + 4 slate) */}
      {[0, 1, 2, 3, 4].map((i) => <Kid key={i} x={tokX(n, i)} y={T1 + 15} color={i === 0 ? BO : SLATE} label={i === 0 ? 'Bo' : undefined} o={case1Others} />)}
      {/* case 2: Bo and the other four */}
      <Kid x={tokX(n, 0)} y={T1 + 15} color={BO} label="Bo" o={case2Fill} />
      {fillSet.map((i) => <Kid key={`f${i}`} x={tokX(n, i)} y={T1 + 15} o={case2Fill} />)}
      <Cross x={sx(n, 5) + 40} y={T1 + 40} o={ease(f, at(scene, 4, 0.1), 10) * (1 - case2Fill)} />
      <div style={{ opacity: 1 - ease(f, at(scene, 3, 0.0), 8) }}>
        <Tag x={sx(n, 5) - 20} y={T1 + SP + 14} w={220} color={OK} start={at(scene, 1, 0.55)} size={44}>Bo is safe</Tag>
      </div>
      <Eq y={560} start={at(scene, 2, 0.5)} size={56} tex={`\\text{Case 1: }5\\cdot 4\\cdot 3\\cdot 2\\cdot 1=120`} />
      <Eq x={160} y={640} start={at(scene, 3, 0.6)} size={56} color={AMY} tex={`\\text{Amy: }4\\text{ spots}`} />
      <Eq x={640} y={640} start={at(scene, 4, 0.6)} size={56} color={BO} tex={`\\text{Bo: }6-2=4\\text{ spots}`} />
      <Eq x={1280} y={640} start={at(scene, 5, 0.5)} size={56} color={BO} tex={`\\text{others: }24`} />
      <Eq y={720} start={at(scene, 6, 0.3)} size={56} color={BO} tex={`\\text{Case 2: }4\\cdot 4\\cdot 24=384`} />
      <Eq x={1150} y={560} start={at(scene, 7, 0.3)} size={60} color={OK} tex={`384+120=504`} />
      <Answer x={1700} y={420} value="✓" start={at(scene, 7, 0.8)} chime={CHIME} />
      <div style={{ position: 'absolute', left: 960, top: 720, width: 880, background: C.card, borderRadius: 24, padding: '14px 28px', fontSize: 44, fontWeight: 800, color: C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.1)', ...fadeUp(f, at(scene, 8, 0.45)) }}>
        Tip: separate cases never overlap
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: { l: string; tex: string; i: number }[] = [
    { l: 'A', tex: `720-120-120\\ \\cancel{+24}\\ =480`, i: 0 },
    { l: 'C', tex: `720-96-96=528`, i: 1 },
    { l: 'D', tex: `720-120=600`, i: 4 },
    { l: 'E', tex: `720\\ \\text{(no rules)}`, i: 5 },
  ];
  const glow = ease(f, at(scene, 3, 0.1), 10);
  const vOut = 1 - ease(f, at(scene, 4, 0.0), 10);
  return (
    <>
      {cards.map((c, k) => (
        <div key={c.l} style={{ position: 'absolute', left: 100, top: 160 + k * 160, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, c.i, 0.1)) }}>
          <div style={{ width: 80, height: 80, borderRadius: 20, background: BAD, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.l}</div>
          <Tex tex={c.tex} size={56} />
        </div>
      ))}
      <div style={{ opacity: vOut }}>
        <Venn cx={1520} cy={330} r={125} gap={150} start={at(scene, 1, 0.3)} glow={glow} lens={0} lop={ease(f, at(scene, 2, 0.3), 10)} labels={['96', '24', '96']} />
        <Tag x={1445 - 160} y={150} w={200} color={BAD} start={at(scene, 1, 0.4)} size={34}>Amy first</Tag>
        <Tag x={1595 - 40} y={150} w={200} color={BAD} start={at(scene, 1, 0.4)} size={34}>Bo last</Tag>
        <Eq x={1230} y={520} start={at(scene, 2, 0.2)} size={52} tex={`120-24=96`} />
        <Tag x={1330} y={590} w={400} color={BAD} start={at(scene, 3, 0.4)} size={46}>24 still in!</Tag>
      </div>
    </>
  );
};

const VARIANT = '#7b61ff';
const Card: React.FC<{ x: number; y: number; n: number; o?: number; ring?: boolean }> = ({ x, y, n, o = 1, ring }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 150, height: 150, borderRadius: 26, background: VARIANT, opacity: o, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: ring ? `0 0 0 10px ${BAD}` : '0 4px 14px rgba(30,40,80,0.15)' }}>{n}</div>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = 330;
  return (
    <>
      {[0, 1, 2, 3].map((i) => <Spot key={i} n={4} i={i} top={T} />)}
      {[0, 1, 2, 3].map((i) => <Card key={i} x={tokX(4, i)} y={T + 15} n={i + 1} o={ease(f, at(scene, 0, 0.35 + i * 0.1), 10)} />)}
      <Pill x={440} y={640} color={VARIANT} style={{ ...fadeUp(f, at(scene, 1, 0.1)), fontSize: 46 }}>card 1: not first</Pill>
      <Pill x={1000} y={640} color={VARIANT} style={{ ...fadeUp(f, at(scene, 1, 0.45)), fontSize: 46 }}>card 4: not last</Pill>
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = 240;
  const sheet = 1 - ease(f, at(scene, 3, 0.0), 10);
  const c1 = ease(f, at(scene, 1, 0.0), 10) * (1 - ease(f, at(scene, 1, 0.5), 8));
  const c4 = ease(f, at(scene, 1, 0.55), 10);
  const swap = Math.floor(f / 24) % 2;
  const two = ease(f, at(scene, 2, 0.0), 10);
  return (
    <>
      <div style={{ opacity: sheet }}>
        {[0, 1, 2, 3].map((i) => <Spot key={i} n={4} i={i} top={T} />)}
        <Card x={tokX(4, 0)} y={T + 15} n={1} ring={c1 > 0.5 || two > 0.5} />
        <Card x={tokX(4, 3)} y={T + 15} n={4} ring={c4 > 0.5} />
        <Card x={tokX(4, 1)} y={T + 15} n={swap && two > 0 ? 3 : 2} />
        <Card x={tokX(4, 2)} y={T + 15} n={swap && two > 0 ? 2 : 3} />
        <Eq y={470} start={at(scene, 0, 0.5)} size={58} color={VARIANT} tex={`\\text{all: }4\\cdot 3\\cdot 2\\cdot 1=24`} />
        <Eq y={550} start={at(scene, 1, 0.3)} size={58} color={BAD} tex={`\\text{card 1 first: }3\\cdot 2\\cdot 1=6`} />
        <Eq y={630} start={at(scene, 1, 0.8)} size={58} color={BAD} tex={`\\text{card 4 last: }6`} />
        <Eq y={710} start={at(scene, 2, 0.5)} size={58} color={OK} tex={`\\text{both: }2`} />
      </div>
      <Eq x={160} y={330} start={at(scene, 3, 0.1)} size={96} color={VARIANT} tex={`24-6-6+2`} />
      <Eq x={160} y={500} start={at(scene, 4, 0.4)} size={110} color={OK} tex={`=14\\text{ orders}`} />
      <Answer x={1600} y={470} value="14" start={at(scene, 4, 1.0)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = ease(f, at(scene, 0, 0.35), 24);
  const back = ease(f, at(scene, 1, 0.1), 16);
  return (
    <>
      <Box x={560} y={190} w={800} h={420} label="all orders" start={0} />
      <Venn cx={960} cy={400} r={130} gap={150} start={at(scene, 0, 0.0)} lx={-out * 480} rx={out * 480} lens={1 - out} lo={1} />
      <div style={{ position: 'absolute', left: 710, top: 330, width: 500, whiteSpace: 'nowrap', textAlign: 'center', fontSize: 52, fontWeight: 900, color: OK, opacity: back, transform: `scale(${0.6 + 0.4 * back})` }}>
        <div style={{ width: 120, height: 120, margin: '0 auto 8px', borderRadius: '50%', background: 'rgba(33,196,93,0.25)', border: `7px solid ${OK}` }} />
        add back once
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Six kids line up.', "Amy: not first. Bo: not last.", true),
  'sol1-all': SolAll,
  'sol1-bad': SolBad,
  'sol1-both': SolBoth,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('Cards 1, 2, 3, 4 in a row.', 'Card 1: not first. Card 4: not last.'),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: six spots, Amy leaning away from the first, Bo from the last. No numbers.
export const Thumb: React.FC = () => {
  const P = 108;
  const x0 = 16;
  const top = 330;
  const k = (i: number) => x0 + i * P;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Not my', <span style={{ color: C.red }}>spot!</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={k(i)} y={top} width={96} height={96} rx={18} fill={i === 0 || i === 5 ? 'rgba(239,67,67,0.2)' : '#e3e6ee'} />)}
        {[1, 2, 3, 4].map((i) => <circle key={i} cx={k(i) + 48} cy={top + 48} r={38} fill={SLATE} />)}
        <g transform={`translate(${k(0) + 48} 170) rotate(-22)`}>
          <circle r={64} fill={AMY} />
          <text textAnchor="middle" y={14} fontSize={40} fontWeight={900} fill="#fff">Amy</text>
        </g>
        <g transform={`translate(${k(5) + 48} 170) rotate(22)`}>
          <circle r={64} fill={BO} />
          <text textAnchor="middle" y={14} fontSize={46} fontWeight={900} fill="#fff">Bo</text>
        </g>
        {[0, 5].map((i) => (
          <g key={i} transform={`translate(${k(i) + 48} ${top + 48})`}>
            <path d="M-26 -26 L26 26 M26 -26 L-26 26" stroke={BAD} strokeWidth={14} strokeLinecap="round" />
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };

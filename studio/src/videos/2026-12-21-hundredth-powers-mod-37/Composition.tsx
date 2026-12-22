import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-hundredth-powers-mod-37';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const TEAL = '#0aa5b8';
const TEAL_SOFT = 'rgba(10, 165, 184, 0.14)';
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const STRIP = '1^{100}+2^{100}+3^{100}+\\cdots+36^{100}';
const CH = ['0', '1', '18', '35', '36'];

const rem = (n: number, m: number) => ((n % m) + m) % m;
const A37 = [1, 2, 3, 5, 6, 7, 9, 11, 14, 17, 18, 21];
// [a, 10a, 100a] as remainders mod 37 (verify.py asserts the same twelve groups)
const G37 = A37.map((a) => [a, rem(10 * a, 37), rem(100 * a, 37)]);
const A13 = [1, 2, 4, 7];
const G13 = A13.map((a) => [a, rem(3 * a, 13), rem(9 * a, 13)]);

// ---------- small helpers ----------

const Eq: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; w?: number; center?: boolean; o?: number }> = ({
  x, y, start, tex, size = 56, color, w = 1600, center = false, o = 1,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Leaves: React.FC<{ x: number; y: number; start: number; n: string; color?: string; o?: number; size?: number }> = ({ x, y, start, n, color = C.primary, o = 1, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      leaves {n}
    </div>
  );
};

const Strip: React.FC<{ y: number; size?: number; start?: number; o?: number }> = ({ y, size = 72, start = 0, o = 1 }) => (
  <Eq x={960} y={y} w={1700} center size={size} tex={STRIP} start={start} o={o} />
);

const Ask: React.FC<{ y: number; start?: number; o?: number; n?: number }> = ({ y, start = 0, o = 1, n = 37 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, textAlign: 'center', fontSize: 56, fontWeight: 900, ...s, opacity: (s.opacity as number) * o }}>
      <span style={{ color: C.violet }}>÷ {n}</span> → remainder <span style={{ color: C.red, border: `4px dashed ${C.red}`, borderRadius: 14, padding: '0 22px' }}>?</span>
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlStart?: number }> = ({ x, y, start, hl = -1, hlStart = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CH.map((c, i) => {
        const on = i === hl ? ease(f, hlStart, 10) : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? C.green : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 30px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on > 0 ? '#fff' : C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** A group card: three chips. Chip 1 neutral, chip 2 purple (10a), chip 3 teal (100a). */
const GroupCard: React.FC<{ x: number; y: number; w: number; h: number; vals: string[]; start: number; tick?: number; size?: number }> = ({ x, y, w, h, vals, start, tick = 0, size = 52 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  const cw = (w - 32 - 2 * 12) / 3;
  const st = [
    { bg: '#fff', fg: C.ink, bd: C.line },
    { bg: C.violetSoft, fg: C.violet, bd: C.violet },
    { bg: TEAL_SOFT, fg: TEAL, bd: TEAL },
  ];
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 20, width: w, height: h, opacity: p, background: C.card, borderRadius: 24, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, border: tick > 0 ? `4px solid ${C.green}` : `4px solid transparent` }}>
      {vals.map((v, i) => (
        <div key={i} style={{ width: cw, height: h - 40, borderRadius: 16, background: st[i].bg, color: st[i].fg, border: `3px solid ${st[i].bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, fontStyle: /[a-z]/.test(v) ? 'italic' : 'normal' }}>
          {v}
        </div>
      ))}
      {tick > 0 && (
        <div style={{ position: 'absolute', right: -10, top: -22, background: C.green, color: '#fff', borderRadius: 999, padding: '0 16px', fontSize: 40, fontWeight: 900, transform: `scale(${0.6 + 0.4 * tick})`, opacity: tick }}>
          ÷37 ✓
        </div>
      )}
    </div>
  );
};

/** The two boxed facts from s1-powers, pinned top right. */
const Pinned: React.FC<{ x?: number; y?: number; o?: number; w?: number }> = ({ x = 1280, y = 128, o = 1, w = 580 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: `4px solid ${C.violet}`, background: C.violetSoft, borderRadius: 18, padding: '2px 22px', marginBottom: 10 }}>
      <Tex tex={'10^{100}'} size={48} />
      <span style={{ fontSize: 44, fontWeight: 900, color: C.violet }}>leaves 10</span>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: `4px solid ${TEAL}`, background: TEAL_SOFT, borderRadius: 18, padding: '2px 22px' }}>
      <Tex tex={'100^{100}'} size={48} />
      <span style={{ fontSize: 44, fontWeight: 900, color: TEAL }}>acts like 100</span>
    </div>
  </div>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Strip y={150} size={70} start={0} />
      <Ask y={265} start={at(scene, 1, 0.4)} />
      <Eq x={960} y={420} w={1500} center size={92} tex={`1000 = 999 + 1`} start={8} />
      <Eq x={960} y={580} w={1500} center size={92} tex={`999 = 27 \\times ${col(TEAL, '37')}`} start={at(scene, 0, 0.5)} />
      <div style={{ position: 'absolute', left: 1230, top: 700, fontSize: 52, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 1, 0.5)) }}>giant: up to 156 digits</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1720, background: C.card, borderRadius: 32, padding: '30px 50px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 48, fontWeight: 600, lineHeight: 1.5, ...fadeUp(f, 0) }}>
        What is the <Mark on={at(scene, 1, 0.3)}>remainder</Mark> when
        <div style={{ textAlign: 'center', margin: '8px 0', ...fadeUp(f, at(scene, 0, 0.1)) }}>
          <Tex tex={STRIP} size={72} />
        </div>
        is divided by <Mark on={at(scene, 1, 0.5)}><Tex tex="37" size={52} /></Mark>?
      </div>
      <ChoiceRow x={190} y={590} start={(i) => at(scene, 2, 0.45 + i * 0.1)} />
    </>
  );
};

const DIGITS = (() => {
  let v = BigInt(1);
  for (let i = 0; i < 100; i++) v *= BigInt(36);
  return v.toString();
})();

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade = fadeTo(f, at(scene, 2, 0.05), 0, 14);
  const shown = Math.floor(ease(f, at(scene, 1, 0.05), 50) * DIGITS.length);
  const rows = [0, 1, 2].map((r) => DIGITS.slice(r * 52, (r + 1) * 52));
  const bracket = ease(f, at(scene, 0, 0.3), 16);
  return (
    <>
      <div style={{ opacity: fade }}>
        <Strip y={140} size={72} />
        <div style={{ position: 'absolute', left: 400, top: 248, width: 1120, height: 22, borderLeft: `6px solid ${C.violet}`, borderRight: `6px solid ${C.violet}`, borderBottom: `6px solid ${C.violet}`, borderRadius: '0 0 14px 14px', transform: `scaleX(${bracket})` }} />
        <Text x={960} y={282} w={900} size={52} weight={900} color={C.violet} align="center" style={fadeUp(f, at(scene, 0, 0.4))}>
          36 terms, each to the power 100
        </Text>
        <div style={{ position: 'absolute', left: 130, top: 430, fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: 40, fontWeight: 700, color: C.ink, letterSpacing: 1, lineHeight: 1.45, opacity: ease(f, at(scene, 1, 0), 8) }}>
          {(() => {
            let left = shown;
            return rows.map((r, i) => {
              const t = r.slice(0, Math.max(0, left));
              left -= r.length;
              return <div key={i}>{t || ' '}</div>;
            });
          })()}
        </div>
        <Text x={130} y={640} w={1400} size={56} weight={900} color={C.red} style={fadeUp(f, at(scene, 1, 0.3))}>
          <Tex tex="36^{100}" size={56} color={C.ink} /> has 156 digits
        </Text>
      </div>
      <Ask y={430} start={at(scene, 2, 0.1)} />
    </>
  );
};

const makePause = (tex: string, n: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={960} y={130} w={1700} center size={72} tex={tex} start={4} />
      <Ask y={250} start={10} n={n} />
      <Countdown scene={scene} seconds={5} x={960} y={610} tick={TICK} />
    </>
  );
};

const S1Thousand: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={150} w={1500} size={60} weight={900} color={C.primary} align="center" style={fadeUp(f, 6)}>
        The surprise
      </Text>
      <Eq x={160} y={290} start={at(scene, 1, 0.1)} size={80} tex={`37 \\times 27 = 999`} />
      <Eq x={160} y={440} start={at(scene, 2, 0.1)} size={80} tex={`1000 = 999 + 1`} />
      <Leaves x={1050} y={462} start={at(scene, 2, 0.7)} n="1" size={52} />
      <Eq x={160} y={600} start={at(scene, 3, 0.25)} size={80} tex={`1000^{n}`} />
      <Leaves x={600} y={622} start={at(scene, 3, 0.6)} n="1" size={52} />
    </>
  );
};

const S1Powers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowsY = [150, 275, 400, 525, 650];
  const box = (x: number, y: number, tex: string, label: string, color: string, soft: string, start: number) => (
    <div style={{ position: 'absolute', left: x, top: y, border: `5px solid ${color}`, background: soft, borderRadius: 20, padding: '4px 26px', display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, start) }}>
      <Tex tex={tex} size={56} />
      <span style={{ fontSize: 52, fontWeight: 900, color }}>{label}</span>
    </div>
  );
  return (
    <>
      <Eq x={110} y={rowsY[0]} start={at(scene, 0, 0.2)} size={60} tex={`10^{99} = 1000^{33}`} />
      <Leaves x={760} y={rowsY[0] + 8} start={at(scene, 0, 0.7)} n="1" />
      <Eq x={110} y={rowsY[1]} start={at(scene, 1, 0.1)} size={60} tex={`10^{100} = 10^{99} \\times 10`} />
      {box(980, rowsY[1] - 8, '10^{100}', 'leaves 10', C.violet, C.violetSoft, at(scene, 1, 0.55))}
      <Eq x={110} y={rowsY[2]} start={at(scene, 2, 0.15)} size={60} tex={`100^{100} = 10^{200}`} />
      <Eq x={110} y={rowsY[3]} start={at(scene, 3, 0.1)} size={60} tex={`10^{198} = 1000^{66}`} />
      <Leaves x={760} y={rowsY[3] + 8} start={at(scene, 3, 0.6)} n="1" />
      <Eq x={110} y={rowsY[4]} start={at(scene, 4, 0.1)} size={60} tex={`100^{100} = 10^{198} \\times 100`} />
      {box(1020, rowsY[4] - 8, '100^{100}', 'acts like 100', TEAL, TEAL_SOFT, at(scene, 4, 0.6))}
    </>
  );
};

const GX = (i: number) => 115 + i * 430;
const GY = (r: number) => 340 + r * 170;

const S1Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rule = fadeTo(f, at(scene, 1, 0.05), 0, 12);
  const c1 = f < at(scene, 2, 0.55) ? '100' : '26';
  const c2 = f < at(scene, 3, 0.5) ? '200' : '15';
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 250, width: 1600, background: C.card, borderRadius: 32, padding: '36px 50px', textAlign: 'center', fontSize: 58, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, 4), opacity: ease(f, 4, 12) * rule }}>
        A number and its <span style={{ color: C.violet }}>remainder</span>:
        <br />
        their powers leave the <span style={{ color: C.primary }}>same remainder</span>
      </div>
      <Text x={960} y={150} w={1700} size={52} weight={900} align="center" color={C.ink} style={fadeUp(f, at(scene, 1, 0.3))}>
        group = <span style={{ fontStyle: 'italic' }}>a</span>, <span style={{ color: C.violet }}>10a</span>, <span style={{ color: TEAL }}>100a</span>, as remainders
      </Text>
      <Eq x={960} y={240} w={1700} center size={56} start={at(scene, 2, 0.5)} tex={`100 = 2\\times 37 + 26`} o={1 - ease(f, at(scene, 3, 0.1), 8)} />
      <Eq x={960} y={240} w={1700} center size={56} start={at(scene, 3, 0.45)} tex={`200 = 5\\times 37 + 15`} o={1 - ease(f, at(scene, 4, 0.1), 8)} />
      <Text x={960} y={235} w={1700} size={56} weight={900} align="center" color={C.primary} style={fadeUp(f, at(scene, 4, 0.12))}>
        12 groups, 36 numbers
      </Text>
      <GroupCard x={GX(0)} y={GY(0)} w={400} h={140} start={at(scene, 1, 0.45)} vals={f < at(scene, 2, 0.15) ? ['a', '10a', '100a'] : ['1', '10', c1]} size={f < at(scene, 2, 0.15) ? 42 : 52} />
      <GroupCard x={GX(1)} y={GY(0)} w={400} h={140} start={at(scene, 3, 0.1)} vals={['2', '20', c2]} />
      {G37.slice(2).map((g, k) => {
        const i = k + 2;
        return <GroupCard key={i} x={GX(i % 4)} y={GY(Math.floor(i / 4))} w={400} h={140} start={at(scene, 4, 0.2) + k * 7} vals={g.map(String)} />;
      })}
    </>
  );
};

const SX = (i: number) => 115 + i * 364;
const SY = (r: number) => 250 + r * 130;

const S1Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowsO = 1 - ease(f, at(scene, 4, 0), 10);
  const pinO = ease(f, at(scene, 1, 0.1), 12) * rowsO;
  return (
    <>
      <div style={{ opacity: rowsO }}>
        <Eq x={110} y={150} start={at(scene, 0, 0.4)} size={60} tex={`a^{100} + (10a)^{100} + (100a)^{100}`} />
        <Eq x={110} y={300} start={at(scene, 1, 0.15)} size={56} tex={`(10a)^{100} = 10^{100}\\, a^{100} \\to ${col(C.violet, '10')}\\, a^{100}`} />
        <Eq x={110} y={410} start={at(scene, 1, 0.6)} size={56} tex={`(100a)^{100} = 100^{100}\\, a^{100} \\to ${col(TEAL, '100')}\\, a^{100}`} />
        <Eq x={110} y={530} start={at(scene, 2, 0.3)} size={60} tex={`\\text{group} \\to a^{100}\\,(1 + ${col(C.violet, '10')} + ${col(TEAL, '100')})`} />
        <Eq x={110} y={660} start={at(scene, 3, 0.25)} size={72} tex={`1 + 10 + 100 = 111 = 3 \\times ${col(C.primary, '37')}`} />
      </div>
      <Pinned o={pinO} />
      {(() => {
        const s = ease(f, at(scene, 3, 0.35), 12);
        const pulse = s * (1 - ease(f, at(scene, 3, 0.7), 14));
        return pulse > 0 ? <div style={{ position: 'absolute', left: 80, top: 640, width: 1000, height: 110, border: `6px solid ${C.green}`, borderRadius: 24, opacity: pulse, transform: `scale(${1 + 0.04 * (1 - pulse)})` }} /> : null;
      })()}
      <Text x={115} y={140} w={1500} size={52} weight={900} color={C.primary} style={fadeUp(f, at(scene, 4, 0.05))}>
        each group → a multiple of 37
      </Text>
      {G37.map((g, i) => (
        <GroupCard key={i} x={SX(i % 4)} y={SY(Math.floor(i / 4))} w={340} h={110} size={46} start={at(scene, 4, 0)} vals={g.map(String)} tick={ease(f, at(scene, 4, 0.12) + i * 7, 10)} />
      ))}
      <ChoiceRow x={115} y={690} start={() => at(scene, 5, 0)} hl={0} hlStart={at(scene, 5, 1) + 2} />
      <Text x={1700} y={460} w={400} size={44} weight={800} color={C.muted} align="center" style={{ opacity: ease(f, at(scene, 5, 1) + 2, 8) }}>
        remainder
      </Text>
      <Answer x={1700} y={330} value="0" start={at(scene, 5, 1) + 2} chime={CHIME} />
      <Confetti x={1700} y={330} start={at(scene, 5, 1) + 4} seed={5} />
    </>
  );
};

const CW = 92;
const slotXY = (slot: number, bottom: boolean): [number, number] => {
  const g = Math.floor(slot / 18);
  const c = slot % 18;
  const y = bottom ? (g ? 650 : 350) : g ? 510 : 210;
  return [130 + c * CW, y];
};
const Chip: React.FC<{ x: number; y: number; v: number; kind: 'top' | 'bot'; ring?: number; o?: number }> = ({ x, y, v, kind, ring = 0, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: CW - 8, height: 76, borderRadius: 14, opacity: o, background: kind === 'top' ? C.card : C.violetSoft, color: kind === 'top' ? C.ink : C.violet, border: `3px solid ${ring > 0 ? C.amber : kind === 'top' ? C.line : C.violet}`, boxShadow: ring > 0 ? `0 0 0 ${6 * ring}px rgba(245,159,10,0.35)` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900 }}>
    {v}
  </div>
);

const S2Shuffle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals = range(36).map((i) => rem(10 * (i + 1), 37));
  const hlTop = [0, 1, 3];
  const ringP = ease(f, at(scene, 2, 0.1), 10) * (1 - ease(f, at(scene, 3, 0.05), 10));
  const sortStart = at(scene, 3, 0.1);
  const lines = 1 - ease(f, sortStart - 6, 8);
  return (
    <>
      <Text x={960} y={118} w={1700} size={50} weight={900} align="center" color={C.ink} style={{ ...fadeUp(f, 6), opacity: ease(f, 6, 12) * (1 - ease(f, at(scene, 1, 0), 6)) }}>
        the sum leaves <span style={{ color: C.violet }}>r</span>
      </Text>
      <Text x={960} y={118} w={1700} size={50} weight={900} align="center" color={C.violet} style={fadeUp(f, at(scene, 1, 0.05))}>
        × 10, keep just the remainder
      </Text>
      {range(36).map((k) => {
        const [x, y] = slotXY(k, false);
        return <Chip key={`t${k}`} x={x} y={y} v={k + 1} kind="top" ring={hlTop.includes(k) ? ringP : 0} o={ease(f, 4 + k * 1, 8)} />;
      })}
      {range(36).map((k) => {
        const appear = ease(f, at(scene, 1, 0.1) + k * 4, 8);
        const [x0, y0] = slotXY(k, true);
        const [x1, y1] = slotXY(vals[k] - 1, true);
        const p = ease(f, sortStart + (k % 18) * 3, 22);
        const x = x0 + (x1 - x0) * p;
        const y = y0 + (y1 - y0) * p;
        return (
          <g key={`b${k}`}>
            <Chip x={x} y={y} v={vals[k]} kind="bot" ring={hlTop.includes(k) ? ringP : 0} o={appear} />
          </g>
        );
      })}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={860}>
        {range(36).map((k) => {
          const [x, y] = slotXY(k, false);
          const o = ease(f, at(scene, 1, 0.1) + k * 4, 8) * lines * 0.5;
          return <path key={k} d={`M${x + 42} ${y + 80} L${x + 42} ${y + 128}`} stroke={C.muted} strokeWidth={3} opacity={o} />;
        })}
      </svg>
      <Eq x={960} y={750} w={1700} center size={52} start={at(scene, 2, 0.45)} tex={`4 \\times 10 = 40 \\to 40 - 37 = 3`} o={1 - ease(f, at(scene, 3, 0.05), 8)} />
      <Text x={960} y={750} w={1700} size={52} weight={900} align="center" color={C.green} style={{ ...fadeUp(f, at(scene, 3, 0.7)), opacity: ease(f, at(scene, 3, 0.7), 10) * (1 - ease(f, at(scene, 4, 0), 8)) }}>
        the same 36 numbers, just shuffled
      </Text>
      <Eq x={960} y={745} w={1700} center size={60} start={at(scene, 4, 0.15)} tex={`10 \\times 100 = 1000`} />
      <Leaves x={1380} y={758} start={at(scene, 4, 0.6)} n="1" size={46} />
    </>
  );
};

const S2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pinO = ease(f, at(scene, 1, 0.1), 12) * (1 - ease(f, at(scene, 2, 0), 10));
  return (
    <>
      <Eq x={110} y={170} start={at(scene, 0, 0.35)} size={52} tex={`\\text{shuffled sum leaves } r`} />
      <Eq x={110} y={290} start={at(scene, 1, 0.3)} size={52} tex={`(10k)^{100} = 10^{100}\\, k^{100}`} />
      <Eq x={110} y={410} start={at(scene, 1, 0.65)} size={52} tex={`\\text{new sum leaves } ${col(C.violet, '10')} r`} />
      <Pinned o={pinO} y={140} />
      <Eq x={110} y={540} start={at(scene, 2, 0.15)} size={50} tex={`10r \\text{ and } r \\text{ leave the same}`} />
      <Eq x={1010} y={170} start={at(scene, 2, 0.6)} size={60} tex={`10r - r = 9r`} />
      <Text x={1010} y={262} w={850} size={46} weight={900} color={C.primary} style={fadeUp(f, at(scene, 2, 0.8))}>
        9r is a multiple of 37
      </Text>
      <Eq x={1010} y={350} start={at(scene, 3, 0.15)} size={50} tex={`37 \\text{ is prime},\\ 37 \\nmid 9`} />
      <Eq x={1010} y={445} start={at(scene, 3, 0.55)} size={56} tex={`\\Rightarrow\\ 37 \\mid r`} />
      <Eq x={1010} y={560} start={at(scene, 4, 0.1)} size={52} tex={`0 \\le r \\le 36`} />
      <Eq x={1010} y={650} start={at(scene, 4, 0.45)} size={84} tex={`r = 0`} color={C.green} />
      <Text x={1330} y={668} w={540} size={50} weight={900} color={C.green} style={fadeUp(f, at(scene, 4, 0.7))}>
        Same answer!
      </Text>
      <div style={{ position: 'absolute', left: 110, top: 630, width: 820, background: C.card, border: `4px solid ${C.violet}`, borderRadius: 24, padding: '14px 28px', fontSize: 40, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, at(scene, 5, 0.45)) }}>
        <span style={{ color: C.violet }}>Pick it when:</span> multiplying shuffles the terms, and its power doesn't act like 1
      </div>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; choice: string; value: string; children: React.ReactNode }> = ({ x, y, w, h, start, choice, value, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, border: `5px solid ${C.red}`, borderRadius: 28, padding: '16px 30px', boxShadow: '0 8px 24px rgba(239,67,67,0.14)', ...fadeUp(f, start) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 48, fontWeight: 900, color: C.red }}>
        <span style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '0 22px' }}>
          {choice}: {value}
        </span>
        <span style={{ fontSize: 56 }}>✗</span>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = 830;
  const H = 345;
  return (
    <>
      <TrapCard x={100} y={120} w={W} h={H} start={at(scene, 0, 0.1)} choice="B" value="1">
        <div style={{ marginTop: 14, ...fadeUp(f, at(scene, 0, 0.35)) }}>
          <Tex tex={`1^{100} = 1`} size={60} />
        </div>
        <div style={{ marginTop: 10, color: C.muted, ...fadeUp(f, at(scene, 0, 0.6)) }}>
          <Tex tex={`\\cancel{2^{100}+3^{100}+\\cdots+36^{100}}`} size={50} color={C.muted} />
        </div>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.red, marginTop: 8, ...fadeUp(f, at(scene, 0, 0.7)) }}>only the first term</div>
      </TrapCard>
      <TrapCard x={990} y={120} w={W} h={H} start={at(scene, 1, 0.1)} choice="E" value="36">
        <div style={{ marginTop: 14, ...fadeUp(f, at(scene, 1, 0.4)) }}>
          <Tex tex={`1+1+\\cdots+1 = 36`} size={60} />
        </div>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.red, marginTop: 8, ...fadeUp(f, at(scene, 1, 0.6)) }}>every term treated as 1</div>
        <div style={{ marginTop: 12, ...fadeUp(f, at(scene, 2, 0.1)) }}>
          <Tex tex={`k^{36} \\text{ leaves } 1,\\ \\text{but } k^{100} \\text{ doesn't}`} size={46} color={C.ink} />
        </div>
      </TrapCard>
      <TrapCard x={100} y={490} w={W} h={H} start={at(scene, 3, 0.1)} choice="D" value="35">
        <div style={{ marginTop: 14, ...fadeUp(f, at(scene, 3, 0.4)) }}>
          <Tex tex={`36 - 1 = 35`} size={60} />
        </div>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.red, marginTop: 8, ...fadeUp(f, at(scene, 3, 0.6)) }}>the all-ones idea, one short</div>
      </TrapCard>
      <TrapCard x={990} y={490} w={W} h={H} start={at(scene, 4, 0.1)} choice="C" value="18">
        <div style={{ marginTop: 8, ...fadeUp(f, at(scene, 4, 0.3)) }}>
          <Tex tex={`(1,36),\\ (2,35),\\ \\ldots,\\ (18,19)`} size={46} />
        </div>
        <div style={{ marginTop: 6, ...fadeUp(f, at(scene, 4, 0.6)) }}>
          <Tex tex={`18 \\text{ pairs} \\times 1 = 18`} size={52} color={C.red} />
        </div>
        <div style={{ position: 'absolute', right: 30, top: 18, ...fadeUp(f, at(scene, 5, 0.25)) }}>
          <Tex tex={`36 \\to -1,\\ (-1)^{100} = 1`} size={40} color={C.violet} />
        </div>
        <div style={{ marginTop: 6, ...fadeUp(f, at(scene, 6, 0.3)) }}>
          <Tex tex={`1^{100} + 36^{100} \\text{ leaves } 2`} size={50} />
        </div>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={140} w={1500} size={56} weight={900} align="center" color={C.violet} style={fadeUp(f, 4)}>
        Your turn!
      </Text>
      <Eq x={960} y={270} w={1700} center size={80} tex={`1^{50}+2^{50}+3^{50}+\\cdots+14^{50}`} start={at(scene, 0, 0.3)} />
      <Ask y={430} start={at(scene, 1, 0.3)} n={13} />
      <div style={{ position: 'absolute', left: 260, top: 590, width: 1400, background: C.card, border: `4px solid ${C.violet}`, borderRadius: 28, padding: '20px 40px', textAlign: 'center', ...fadeUp(f, at(scene, 2, 0.25)) }}>
        <span style={{ fontSize: 44, fontWeight: 900, color: C.violet }}>Hint </span>
        <Tex tex={`3^3 = 27 = 2 \\times 13 + 1`} size={60} />
      </div>
    </>
  );
};

const VX = (i: number) => 115 + i * 430;

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const labels = ['a', '3a', '9a'];
  return (
    <>
      <Text x={115} y={108} w={900} size={44} weight={800} color={C.muted} style={fadeUp(f, 4)}>
        groups of <span style={{ fontStyle: 'italic' }}>a</span>, <span style={{ color: C.violet }}>3a</span>, <span style={{ color: TEAL }}>9a</span>
        <span style={{ display: 'none' }}>{labels.join()}</span>
      </Text>
      {G13.map((g, i) => (
        <GroupCard key={i} x={VX(i)} y={172} w={400} h={116} size={48} start={at(scene, 0, 0.35) + i * 14} vals={g.map(String)} />
      ))}
      <Eq x={110} y={290} start={at(scene, 1, 0.2)} size={52} tex={`3^{48} = 27^{16} \\to 1,\\quad 3^{50} \\to ${col(C.violet, '9')}`} />
      <Eq x={110} y={390} start={at(scene, 2, 0.15)} size={52} tex={`9^{50} = 3^{100} \\to ${col(TEAL, '3')}`} />
      <Eq x={110} y={490} start={at(scene, 3, 0.15)} size={52} tex={`\\text{group} \\to a^{50}\\,(1 + 9 + 3) = 13\\, a^{50}`} />
      <Eq x={110} y={590} start={at(scene, 4, 0.2)} size={52} tex={`1,\\ldots,12 \\text{ and } 13^{50}: \\text{ multiples of } 13`} />
      <Eq x={110} y={690} start={at(scene, 5, 0.1)} size={52} tex={`14 = 13 + 1 \\Rightarrow 14^{50} \\text{ leaves } 1`} />
      <Text x={1700} y={600} w={400} size={44} weight={800} color={C.muted} align="center" style={{ opacity: ease(f, at(scene, 5, 1) + 2, 8) }}>
        remainder
      </Text>
      <Answer x={1700} y={470} value="1" start={at(scene, 5, 1) + 2} chime={CHIME} />
      <Confetti x={1700} y={470} start={at(scene, 5, 1) + 4} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={140} w={1500} size={52} weight={900} color={C.primary} align="center" style={fadeUp(f, at(scene, 0, 0.1))}>
        Find a friendly power
      </Text>
      <Eq x={960} y={260} w={1700} center size={84} tex={`1000 = 27 \\times 37 + 1`} start={at(scene, 0, 0.35)} />
      <Text x={960} y={440} w={1500} size={52} weight={900} color={C.violet} align="center" style={fadeUp(f, at(scene, 1, 0.1))}>
        If multiplying by 10 shuffles the terms
      </Text>
      <Eq x={960} y={530} w={1700} center size={64} tex={`10^{100} \\text{ acts like } ${col(C.violet, '10')},\\ \\text{not } 1`} start={at(scene, 1, 0.3)} />
      <Eq x={960} y={640} w={1700} center size={64} tex={`\\Rightarrow\\ r \\text{ and } 10r \\text{ leave the same}\\ \\Rightarrow\\ r = 0`} start={at(scene, 1, 0.7)} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(STRIP, 37),
  's1-thousand': S1Thousand,
  's1-powers': S1Powers,
  's1-groups': S1Groups,
  's1-sum': S1Sum,
  's2-shuffle': S2Shuffle,
  's2-solve': S2Solve,
  traps: Traps,
  variant: Variant,
  try2: makePause('1^{50}+2^{50}+\\cdots+14^{50}', 13),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook + the giant sum over 37, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 Practice"
    lines={["What's", <span style={{ color: C.violet }}>Left</span>, <span style={{ color: C.violet }}>Over?</span>]}
  >
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <Tex tex={`1^{100}+2^{100}+`} size={110} />
      <Tex tex={`\\cdots+36^{100}`} size={110} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 16, fontSize: 92, fontWeight: 900 }}>
        <span style={{ color: C.violet }}>÷ 37</span>
        <span style={{ color: C.red, border: `7px dashed ${C.red}`, borderRadius: 20, padding: '0 34px' }}>?</span>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };

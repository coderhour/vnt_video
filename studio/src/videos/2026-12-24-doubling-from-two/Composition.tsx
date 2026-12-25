import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { PACIFICO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-doubling-from-two';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// 2^101 - 2, shown blurred (verify.py checks the maths).
const TOTAL = '2535301200456458802993406410750';

const REM: Record<number, string> = { 0: C.muted, 1: C.primary, 2: C.violet, 3: C.amber, 4: C.blue, 6: C.red, 8: C.amber };

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 54, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ r: number; d?: number; style?: React.CSSProperties; ring?: number }> = ({ r, d = 92, style, ring = 0 }) => (
  <div style={{ width: d, height: d, borderRadius: '50%', background: REM[r], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.6, fontWeight: 900, boxShadow: ring > 0 ? `0 0 0 ${8 * ring}px rgba(245,159,10,${0.9 * ring})` : 'none', ...style }}>
    {r}
  </div>
);

/** A tile: tex on top, optional remainder chip below. */
const Term: React.FC<{ tex: string; rem?: number; w?: number; remStart?: number; ring?: number; tint?: string; size?: number; style?: React.CSSProperties }> = ({
  tex, rem, w = 104, remStart = 0, ring = 0, tint, size = 52, style,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: w, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, ...style }}>
      <div style={{ width: w, background: C.card, borderRadius: 20, padding: '14px 0', textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${tint ?? 'transparent'}`, boxSizing: 'border-box' }}>
        <Tex tex={tex} size={size} />
      </div>
      {rem !== undefined && <Chip r={rem} d={84} ring={ring} style={fadeUp(f, remStart)} />}
    </div>
  );
};

/** Row of n blocks in a tray of `per`. */
const Blocks: React.FC<{ x: number; y: number; n: number; per: number; start: number; size?: number; out?: number }> = ({ x, y, n, per, start, size = 50, out = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y + out * -120, display: 'flex', gap: 8, opacity: 1 - out }}>
      {range(n).map((i) => (
        <div key={i} style={{ width: size, height: size, borderRadius: 10, background: C.primary, marginLeft: i > 0 && i % per === 0 ? 26 : 0, opacity: ease(f, start + i * 2, 8) }} />
      ))}
    </div>
  );
};

const makePause = (tex: string, div: string, seconds: number, choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 280, width: 900, background: C.card, borderRadius: 32, padding: '44px 40px', textAlign: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }}>
        <span style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={58} /></span>
        <div style={{ fontSize: 50, fontWeight: 800, marginTop: 30 }}>divided by <Tex tex={div} size={60} /></div>
        <div style={{ fontSize: 50, fontWeight: 900, color: C.primary, marginTop: 16 }}>remainder?</div>
      </div>
      {choices && (
        <div style={{ position: 'absolute', left: 110, top: 700, display: 'flex', gap: 24, ...fadeUp(f, 14) }}>
          {CHOICES.map((c, i) => (
            <div key={c} style={{ width: 150, height: 96, background: C.card, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>{'ABCDE'[i]}</span>
              <Tex tex={c} size={52} />
            </div>
          ))}
        </div>
      )}
      <Countdown scene={scene} seconds={seconds} x={1400} y={480} tick={TICK} />
    </>
  );
};

export const CHOICES = ['0', '1', '2', '4', '6'];

// ---------- scenes ----------

const INTRO = ['2', '4', '8', '16', '32'];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={150} w={1500} size={80} weight={900} align="center" style={fadeUp(f, 0)}>Keep doubling!</Text>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', gap: 22, alignItems: 'flex-end' }}>
        {INTRO.map((t, i) => (
          <div key={t} style={{ background: C.card, borderRadius: 24, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', padding: `${14 + i * 8}px ${22 + i * 10}px`, ...fadeUp(f, 10 + i * 9, 10) }}>
            <Tex tex={t} size={56 + i * 12} />
          </div>
        ))}
        <div style={fadeUp(f, 10 + 5 * 9, 10)}><Tex tex="\cdots" size={90} color={C.muted} /></div>
      </div>
      <Pill x={960 - 190} y={640} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.6)), width: 380, textAlign: 'center', boxSizing: 'border-box' }}>100 powers</Pill>
      <div style={{ position: 'absolute', left: 300, top: 740, ...fadeUp(f, 4) }} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1100, background: C.card, borderRadius: 32, padding: '44px 52px', fontSize: 52, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        What is the remainder when
        <div style={{ whiteSpace: 'nowrap', margin: '6px 0' }}>
          <Mark on={at(scene, 1, 0.1)}><Tex tex="2 + 4 + 8 + 16 + \cdots" size={60} /></Mark>
          <span> <Tex tex="+" size={60} /> <Mark on={at(scene, 2, 0.3)}><Tex tex="2^{100}" size={60} /></Mark></span>
        </div>
        is <span><Mark on={at(scene, 3, 0.55)}>divided by 7</Mark>?</span>
      </div>
      <div style={{ position: 'absolute', left: 1280, top: 190, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {['2^1 = 2', '2^2 = 4', '2^3 = 8', '2^4 = 16'].map((t, i) => (
          <div key={t} style={fadeUp(f, at(scene, 1, 0.3 + i * 0.15))}><Tex tex={t} size={52} /></div>
        ))}
      </div>
      <Eq x={1280} y={600} start={at(scene, 2, 0.3)} tex="2^{100}" color={C.amber} />
      <Text x={1280} y={690} w={560} size={48} weight={800} color={C.muted} style={fadeUp(f, at(scene, 2, 0.5))}>(100 twos multiplied)</Text>
      <Choices x={100} y={640} items={CHOICES.map((c) => <Tex key={c} tex={c} size={56} />)} start={(i) => at(scene, 4, 0.1 + i * 0.13)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const powers = ['1', '2', '3', '\\cdots', '99', '100'];
  return (
    <>
      <Text x={120} y={160} w={1700} size={50} weight={800} style={fadeUp(f, at(scene, 0, 0.1))}>
        Remainder = what's left after taking out all the <span style={{ color: C.primary }}>7s</span>
      </Text>
      <div style={{ position: 'absolute', left: 120, top: 250, display: 'flex', gap: 10, padding: 16, border: `5px solid ${C.ink}`, borderRadius: 22, ...fadeUp(f, at(scene, 0, 0.5)) }}>
        {range(7).map((i) => <div key={i} style={{ width: 46, height: 46, borderRadius: '50%', background: C.primary }} />)}
      </div>
      <Text x={640} y={262} w={900} size={48} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.7))}>a tray holds 7</Text>
      <div style={{ position: 'absolute', left: 120, top: 400, display: 'flex', gap: 22, alignItems: 'flex-start', ...fadeUp(f, at(scene, 1, 0.1)) }}>
        {powers.map((p, i) =>
          p === '\\cdots' ? (
            <div key={i} style={{ width: 104, textAlign: 'center', paddingTop: 20 }}><Tex tex="\cdots" size={56} /></div>
          ) : (
            <Term key={i} tex={`2^{${p}}`} w={p.length > 2 ? 150 : p.length > 1 ? 124 : 104} tint={i === 5 ? C.amber : undefined} />
          ),
        )}
      </div>
      <Text x={1280} y={420} w={560} size={60} weight={900} color={C.green} style={fadeUp(f, at(scene, 1, 0.6))}>100 terms</Text>
      <div style={{ position: 'absolute', left: 120, top: 600, display: 'flex', alignItems: 'center', gap: 30, ...fadeUp(f, at(scene, 2, 0.1)) }}>
        <Tex tex="2 + 4 + 8 + \cdots + 2^{100} =" size={52} />
        <div style={{ fontSize: 60, fontWeight: 900, letterSpacing: 2, filter: 'blur(9px)' }}>{TOTAL.slice(0, 17)}</div>
      </div>
      <Pill x={1180} y={700} color={C.violet} style={fadeUp(f, at(scene, 2, 0.6))}>Too big! Find a pattern.</Pill>
    </>
  );
};

const CYCLE = [
  { t: '2', k: 1, split: '', r: 2 },
  { t: '4', k: 2, split: '', r: 4 },
  { t: '8', k: 3, split: '7 + {\\color{#0cc281}1}', r: 1 },
  { t: '16', k: 4, split: '14 + {\\color{#7b61ff}2}', r: 2 },
];
const CX = (i: number) => 150 + i * 270;

const Cycle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colStart = [at(scene, 1, 0.2), at(scene, 1, 0.5), at(scene, 2, 0.05), at(scene, 3, 0.05)];
  const remStart = [at(scene, 1, 0.55), at(scene, 1, 0.8), at(scene, 2, 0.6), at(scene, 3, 0.6)];
  const loop = ease(f, at(scene, 4, 0.2), 14);
  const dbl = ease(f, at(scene, 5, 0.3), 14);
  const fin = at(scene, 7, 0.4);
  return (
    <>
      <Pill x={CX(0)} y={140} color={C.violet} style={fadeUp(f, at(scene, 0, 0.4))}>Remainders when ÷ 7</Pill>
      {CYCLE.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: CX(i), top: 230, width: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', ...fadeUp(f, colStart[i]) }}>
          <div style={{ width: 250, height: 268, background: C.card, borderRadius: 24, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 16, boxSizing: 'border-box' }}>
            <Tex tex={`2^{${c.k}}`} size={56} />
            <div style={{ fontSize: 60, fontWeight: 900, marginTop: 2 }}>{c.t}</div>
            <div style={{ height: 70, marginTop: 4 }}>{c.split && <Tex tex={c.split} size={48} />}</div>
          </div>
          <Chip r={c.r} d={100} style={{ marginTop: 4, ...fadeUp(f, remStart[i]) }} />
        </div>
      ))}
      {/* loop: 2 -> 4 -> 1 -> 2 */}
      <div style={{ position: 'absolute', left: 1260, top: 260, width: 520, opacity: loop }}>
        <Text x={0} y={0} w={500} size={48} weight={900} color={C.violet}>the loop</Text>
        <div style={{ position: 'absolute', top: 70, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
          <Chip r={2} d={76} /><Tex tex="\to" size={44} /><Chip r={4} d={76} /><Tex tex="\to" size={44} /><Chip r={1} d={76} /><Tex tex="\to" size={44} /><Chip r={2} d={76} />
        </div>
      </div>
      <Stage>
        <g opacity={dbl}>
          <path d={`M ${CX(0) + 190} 590 Q ${(CX(0) + CX(1)) / 2 + 125} 520 ${CX(1) + 60} 590`} stroke={C.amber} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d={`M ${CX(1) + 40} 574 L ${CX(1) + 62} 592 L ${CX(1) + 66} 564`} stroke={C.amber} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <Text x={(CX(0) + CX(1)) / 2 + 125} y={590} w={160} size={48} weight={900} color={C.amber} align="center" style={{ opacity: dbl * fadeTo(f, at(scene, 6, 0.1)) }}>×2</Text>
      <Eq x={CX(0) + 20} y={690} start={at(scene, 6, 0.2)} opacity={fadeTo(f, at(scene, 7, 0))} tex="2 \times {\color{#3c83f6}4} = 8 = 7 + {\color{#0cc281}1}" />
      <Blocks x={CX(0) + 20} y={690} n={7} per={7} start={at(scene, 7, 0.15)} out={ease(f, at(scene, 7, 0.9), 14)} />
      <Eq x={CX(0) + 480} y={690} start={fin} size={60} color={C.green} tex="2 + 4 + 1 = 7 \;\checkmark" />
    </>
  );
};

const GROUPS = [[1, 2, 3], [4, 5, 6], [7, 8, 9], null, [97, 98, 99]] as const;

const Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gStart = [at(scene, 0, 0.3), at(scene, 0, 0.6), at(scene, 1, 0.1), at(scene, 1, 0.2), at(scene, 1, 0.3)];
  const eq = at(scene, 1, 0.45);
  const fly = ease(f, at(scene, 2, 0.05), 16);
  const leftover = at(scene, 2, 0.2);
  const lands = ease(f, at(scene, 3, 0.1), 14);
  const done = at(scene, 5, 0.97);
  const gOpacity = 1 - fly * 0.0;
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 160, display: 'flex', gap: 34, alignItems: 'flex-start', opacity: gOpacity }}>
        {GROUPS.map((g, i) =>
          g === null ? (
            <div key={i} style={{ width: 60, paddingTop: 40, ...fadeUp(f, gStart[i]) }}><Tex tex="\cdots" size={60} /></div>
          ) : (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', ...fadeUp(f, gStart[i]) }}>
              <div style={{ display: 'flex', gap: 8 }}>
                {g.map((k, j) => (
                  <Term key={k} tex={`2^{${k}}`} w={k >= 10 ? 112 : 96} size={48} rem={[2, 4, 1][j]} remStart={gStart[i] + 6} ring={j === 0 ? lands : 0} />
                ))}
              </div>
              <div style={{ marginTop: 12, width: '100%', height: 18, borderBottom: `5px solid ${C.ink}`, borderLeft: `5px solid ${C.ink}`, borderRight: `5px solid ${C.ink}`, borderRadius: '0 0 10px 10px', boxSizing: 'border-box', opacity: (1 - fly) * ease(f, gStart[i] + 8, 10), transform: `translateY(${-fly * 60}px)` }} />
              <div style={{ marginTop: 6, opacity: (1 - fly) * ease(f, gStart[i] + 8, 10), transform: `translateY(${-fly * 60}px)` }}><Tex tex="7" size={56} color={C.green} /></div>
            </div>
          ),
        )}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginLeft: 20, ...fadeUp(f, leftover) }}>
          <Term tex="2^{100}" w={132} size={48} tint={C.amber} />
        </div>
      </div>
      <Eq x={110} y={480} start={eq} tex="33 \times 3 = 99 \text{ terms} \;\to\; \text{leave } 0" />
      <Eq x={110} y={570} start={at(scene, 3, 0.2)} tex="2^{100} \text{ starts a new loop, like } 2^1" color={C.amber} />
      <Eq x={110} y={660} start={at(scene, 4, 0.1)} color={C.violet} tex="\text{remainder} = {?}" />
      <Eq x={760} y={740} start={at(scene, 5, 0.3)} size={60} color={C.green} tex="0 + 2 = 2" />
      <Answer x={1660} y={640} value="C" chime={CHIME} start={done} />
      <Confetti x={1660} y={640} start={done} seed={5} />
    </>
  );
};

const SNOW = [
  '{\\color{#f59f0a}2} + 2 + 4 + 8 + 16 + \\cdots + 2^{100}',
  '= 4 + 4 + 8 + 16 + \\cdots + 2^{100}',
  '= 8 + 8 + 16 + \\cdots + 2^{100}',
  '= 16 + 16 + \\cdots + 2^{100}',
  '= 2^{100} + 2^{100} = 2^{101}',
];

const Doubling: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [at(scene, 0, 0.5), at(scene, 1, 0.15), at(scene, 1, 0.45), at(scene, 1, 0.8), at(scene, 2, 0.4)];
  const R = 1180;
  return (
    <>
      <Pill x={110} y={140} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.2)), fontSize: 48 }}>Add one extra 2</Pill>
      {SNOW.map((t, i) => <Eq key={i} x={110} y={240 + i * 74} start={starts[i]} size={48} tex={t} />)}
      <Text x={110} y={625} w={600} size={48} weight={800} color={C.muted} style={fadeUp(f, at(scene, 3, 0.2))}>(101 twos multiplied)</Text>
      <div style={{ position: 'absolute', left: 90, top: 695, ...fadeUp(f, at(scene, 3, 0.55)) }}>
        <div style={{ border: `6px solid ${C.green}`, borderRadius: 20, padding: '6px 22px' }}>
          <Tex tex="\text{sum} = 2^{101} - 2" size={54} />
        </div>
      </div>
      <Eq x={R} y={170} start={at(scene, 4, 0.1)} size={50} tex="8 = 7 + 1 \;\to\; \text{leaves } 1" />
      <Text x={R} y={255} w={650} size={48} weight={900} color={C.violet} style={fadeUp(f, at(scene, 4, 0.6))}>×8 acts like ×1</Text>
      <Eq x={R} y={360} start={at(scene, 5, 0.2)} size={50} tex="2^{99} = 8^{33} \;\to\; \text{leaves } 1" />
      <Eq x={R} y={460} start={at(scene, 6, 0.2)} size={50} tex="1 \times 2 \times 2 = 4" />
      <Eq x={R} y={560} start={at(scene, 6, 0.65)} size={56} color={C.green} tex="4 - 2 = 2" />
      <Pill x={R} y={700} color={C.primary} style={{ ...fadeUp(f, at(scene, 7, 0.5)), fontSize: 44 }}>Doubling sum → one power</Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wrongAt = [at(scene, 0, 0.1), at(scene, 2, 0.1), at(scene, 0, 0), at(scene, 1, 0.1), at(scene, 3, 0.1)];
  // wrongAt index = choice index (A 0, B 1, C 2, D 4, E 6) -> A line1, B line3, C right, D line2, E line4
  const WA = [at(scene, 0, 0.1), at(scene, 2, 0.1), Infinity, at(scene, 1, 0.1), at(scene, 3, 0.1)];
  void wrongAt;
  const NOTES = ['Last power dropped', 'Started at 1', '', '− 2 missing', 'One tile, not two'];
  const win = (i: number) => (f >= at(scene, i, 0) ? ease(f, at(scene, i, 0.05), 10) * (i < 3 ? fadeTo(f, at(scene, i + 1, 0)) : 1) : 0);
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 140, display: 'flex', gap: 34 }}>
        {CHOICES.map((c, i) => {
          const wrong = f >= WA[i];
          const right = i === 2 && f >= at(scene, 0);
          const border = wrong ? C.red : right ? C.green : 'transparent';
          return (
            <div key={c} style={{ width: 312, ...fadeUp(f, 8 + i * 6, 12) }}>
              <div style={{ height: 162, background: C.card, borderRadius: 28, border: `6px solid ${border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', position: 'relative', boxSizing: 'border-box' }}>
                <div style={{ fontSize: 34, fontWeight: 800, color: C.muted, marginTop: 8 }}>{'ABCDE'[i]}</div>
                <Tex tex={c} size={72} color={wrong ? C.red : C.ink} />
                {(wrong || right) && (
                  <div style={{ position: 'absolute', top: -24, right: -24, width: 60, height: 60, borderRadius: '50%', background: wrong ? C.red : C.green, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {wrong ? '✗' : '✓'}
                  </div>
                )}
              </div>
              {NOTES[i] && wrong && <div style={{ marginTop: 14, width: 344, marginLeft: -16, fontSize: 40, fontWeight: 800, textAlign: 'center', color: C.red, lineHeight: 1.15, ...fadeUp(f, WA[i] + 8) }}>{NOTES[i]}</div>}
            </div>
          );
        })}
      </div>
      {/* one red card per trap */}
      <div style={{ position: 'absolute', left: 110, top: 470, width: 1500, height: 300, background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, boxSizing: 'border-box' }}>
        <div style={{ position: 'absolute', left: 50, top: 50, opacity: win(0), display: 'flex', alignItems: 'center', gap: 30 }}>
          <div style={{ position: 'relative' }}><Term tex="2^{100}" w={160} size={56} /><div style={{ position: 'absolute', left: -10, top: 40, width: 180, height: 6, background: C.red, transform: 'rotate(-18deg)' }} /></div>
          <Tex tex="\text{dropped} \;\to\; 0" size={56} color={C.red} />
        </div>
        <div style={{ position: 'absolute', left: 50, top: 60, opacity: win(1) }}>
          <Tex tex="2^{101} \to 4" size={64} color={C.red} />
          <div style={{ marginTop: 10 }}><Tex tex="\text{the } {-}\,2 \text{ is missing}" size={52} color={C.red} /></div>
        </div>
        <div style={{ position: 'absolute', left: 50, top: 60, opacity: win(2) }}>
          <Tex tex="1 + 2 + 4 + \cdots + 2^{99} \to 1" size={60} color={C.red} />
        </div>
        <div style={{ position: 'absolute', left: 50, top: 50, opacity: win(3) }}>
          <Tex tex="2 + 4 = 6" size={72} color={C.red} />
          <div style={{ marginTop: 10, fontSize: 48, fontWeight: 800, color: C.red }}>only one tile is really left</div>
        </div>
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={120} y={170} color={C.violet} style={fadeUp(f, at(scene, 0, 0.2))}>Your turn!</Pill>
      <Eq x={120} y={300} start={at(scene, 0, 0.5)} size={72} tex="2 + 4 + 8 + \cdots + 2^{42}" />
      <Text x={120} y={440} w={1400} size={60} weight={900} style={fadeUp(f, at(scene, 1, 0.1))}>
        divided by <span style={{ color: C.primary }}>15</span>. What is the remainder?
      </Text>
    </>
  );
};

const VCYCLE = [
  { t: '2', k: 1, r: 2 }, { t: '4', k: 2, r: 4 }, { t: '8', k: 3, r: 8 }, { t: '16', k: 4, r: 1 },
];

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = at(scene, 4, 0.97);
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 150, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        <div style={{ fontSize: 56, fontWeight: 900, width: 150, paddingTop: 30, ...fadeUp(f, 4) }}>÷ 15</div>
        {VCYCLE.map((c, i) => (
          <div key={i} style={{ ...fadeUp(f, at(scene, 0, 0.1 + i * 0.1)) }}>
            <Term tex={`2^{${c.k}} = ${c.t}`} w={250} size={48} rem={c.r} remStart={at(scene, 0, 0.45 + i * 0.12)} />
          </div>
        ))}
      </div>
      <Eq x={1120} y={420} start={at(scene, 0, 0.8)} color={C.violet} tex="2 \to 4 \to 8 \to 1" />
      <Eq x={110} y={420} start={at(scene, 1, 0.15)} size={52} tex="2 + 4 + 8 + 1 = 15 \;\checkmark" />
      <Eq x={110} y={510} start={at(scene, 2, 0.15)} size={52} color={C.violet} tex="42 = 10 \times 4 + 2" />
      <Eq x={110} y={600} start={at(scene, 3, 0.1)} size={52} color={C.amber} tex="2^{41},\, 2^{42} \to {\color{#7b61ff}2},\, {\color{#3c83f6}4}" />
      <Eq x={110} y={690} start={at(scene, 3, 0.55)} size={56} tex="2 + 4 = {?}" />
      <Eq x={760} y={690} start={at(scene, 4, 0.3)} size={60} color={C.green} tex="2 + 4 = 6" />
      <Answer x={1640} y={620} value="6" chime={CHIME} start={done} />
      <Confetti x={1640} y={620} start={done} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 1));
  const off = ease(f, at(scene, 0, 0.6), 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 170, width: 1600, height: 600, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 60, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 150, width: 1000, fontSize: 54, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, at(scene, 0, 0.1)) }}>Find the loop of remainders.</div>
        <div style={{ position: 'absolute', left: 70, top: 300, width: 1000, fontSize: 48, fontWeight: 800, lineHeight: 1.3, color: C.green, ...fadeUp(f, at(scene, 0, 0.35)) }}>Full groups leave nothing.</div>
        <div style={{ position: 'absolute', left: 70, top: 420, width: 1000, fontSize: 52, fontWeight: 900, color: C.amber, ...fadeUp(f, at(scene, 0, 0.6)) }}>Keep only what's left at the end.</div>
        <div style={{ position: 'absolute', left: 1040, top: 160, display: 'flex', gap: 14, alignItems: 'center', ...fadeUp(f, at(scene, 0, 0.1)) }}>
          <Chip r={2} d={110} /><Chip r={4} d={110} /><Chip r={1} d={110} />
        </div>
        <div style={{ position: 'absolute', left: 1040, top: 320, ...fadeUp(f, at(scene, 0, 0.35)) }}>
          <div style={{ display: 'flex', gap: 10, opacity: 1 - off, transform: `translateY(${-off * 80}px)` }}>
            {[0, 1, 2].map((i) => <Term key={i} tex="7" w={110} size={48} tint={C.green} />)}
          </div>
        </div>
        <div style={{ position: 'absolute', left: 1400, top: 320, ...fadeUp(f, at(scene, 0, 0.6)) }}>
          <Term tex="2^{100}" w={170} size={48} tint={C.amber} />
        </div>
      </div>
      <SignOff start={at(scene, 1, 0.1)} text="See you next time!" />
      <Confetti x={960} y={380} start={at(scene, 1, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('2 + 4 + 8 + \\cdots + 2^{100}', '7', 5, true),
  cycle: Cycle,
  groups: Groups,
  doubling: Doubling,
  traps: Traps,
  variant: Variant,
  try2: makePause('2 + 4 + 8 + \\cdots + 2^{42}', '15', 5, false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: growing tiles beside a tray "÷ 7 → ?", no answer.
export const Thumb: React.FC = () => {
  const tiles: [string, number, number][] = [['2', 60, 70], ['4', 110, 90], ['8', 180, 112], ['16', 270, 140]];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Doubling', <span style={{ color: C.red }}>Mania!</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <rect x={10} y={40} width={660} height={560} rx={40} fill={C.card} stroke={C.line} strokeWidth={4} />
        {tiles.map(([t, x, h], i) => (
          <g key={t}>
            <rect x={42 + i * 130} y={330 - h} width={115} height={h} rx={18} fill={C.bg} stroke={C.violet} strokeWidth={5} />
            <text x={99 + i * 130} y={330 - h / 2 + 24} textAnchor="middle" fontSize={64 + i * 6} fontWeight={900} fill={C.ink} fontFamily="Nunito, sans-serif">{t}</text>
          </g>
        ))}
        <text x={608} y={318} textAnchor="middle" fontSize={80} fontWeight={900} fill={C.muted} fontFamily="Nunito, sans-serif">…</text>
        <foreignObject x={0} y={390} width={680} height={170} style={{ overflow: 'visible' }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 170, whiteSpace: 'nowrap' }}>
            <Tex tex="\div 7 \to {?}" size={88} color={C.violet} />
          </div>
        </foreignObject>
      </svg>
    </ThumbFrame>
  );
};

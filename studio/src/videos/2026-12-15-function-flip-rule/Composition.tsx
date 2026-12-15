import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-function-flip-rule';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = '#0cc281'; // r(1)
const PURP = '#7b61ff'; // r(2)
const RED = '#ef4343';
const BLUE = C.blue;
const AMB = C.amber;
const RULE = 'f(m{+}n)\\,\\bigl(f(m)+f(n)\\bigr)=f(m)\\,f(n)';
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- small helpers ----------

/** Absolutely positioned box; `cx` centres it horizontally on x. */
const Abs: React.FC<{ x: number; y: number; cx?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, cx, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...(cx && { transform: 'translateX(-50%)' }) }}>
    <div style={style}>{children}</div>
  </div>
);

/** Shows its children from frame `from`, fading out at `to` (both scene-relative). */
const Panel: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Tick: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={C.green} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cross: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);

/** A chip with a red slash through it: the forbidden "1 + 1". */
const CrossedChip: React.FC<{ tex: string; size?: number }> = ({ tex, size = 64 }) => (
  <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', background: C.card, border: `4px solid ${RED}`, borderRadius: 18, padding: '8px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
    <Tex tex={tex} size={size} />
    <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
      <line x1="6%" y1="88%" x2="94%" y2="12%" stroke={RED} strokeWidth={8} strokeLinecap="round" />
    </svg>
  </div>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.09)', border: border ? `5px solid ${border}` : undefined, padding: '22px 34px', ...style }}>{children}</div>
);

/** Same-size labelled tile (never a length): green = r(1), purple = r(2). */
const Tile: React.FC<{ kind: 'g' | 'p'; label?: string; o?: number; s?: number; w?: number; struck?: number }> = ({ kind, label, o = 1, s = 1, w = 150, struck = 0 }) => (
  <div style={{ position: 'relative', width: w, height: 84, borderRadius: 16, background: kind === 'g' ? GREEN : PURP, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o * (1 - 0.78 * struck), transform: `scale(${s})`, flex: 'none' }}>
    {label && <Tex tex={label} size={48} color="#fff" />}
    {struck > 0 && (
      <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
        <line x1="8%" y1="90%" x2="92%" y2="10%" stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={struck} />
      </svg>
    )}
  </div>
);

// ---------- hook cards (intro and the end of sol1-lcm) ----------

const HookCards: React.FC<{ v1?: string; v10?: string; sym: string; symColor?: string; o10?: number }> = ({ v1, v10, sym, symColor = C.violet, o10 = 1 }) => (
  <>
    <Card x={330} y={140} w={400} h={290} style={{ textAlign: 'center' }}>
      <Tex tex="f(1)" size={96} />
      {v1 && <div style={{ marginTop: 14 }}><Tex tex={v1} size={80} color={GREEN} /></div>}
    </Card>
    <Card x={1190} y={140} w={400} h={290} style={{ textAlign: 'center', opacity: o10 }}>
      <Tex tex="f(10)" size={96} />
      {v10 && <div style={{ marginTop: 14 }}><Tex tex={v10} size={80} color={PURP} /></div>}
    </Card>
    <Abs x={960} y={200} cx>
      <div style={{ width: 150, height: 150, borderRadius: '50%', background: symColor, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900 }}>{sym}</div>
    </Abs>
  </>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sym = Math.floor(f / 22) % 2 === 0 ? '>' : '<';
  return (
    <>
      <HookCards sym={sym} />
      <Abs x={960} y={470} cx style={fadeUp(f, 6)}>
        <Tex tex={RULE} size={60} />
      </Abs>
      <Abs x={960} y={620} cx style={fadeUp(f, at(scene, 1, 0.05))}>
        <Tex tex="\text{Smallest possible } f(1)\,?" size={72} color={C.violet} />
      </Abs>
    </>
  );
};

// ---------- question ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={280} y={110} w={1590} h={640} />
      <Abs x={330} y={135} style={fadeUp(f, 4)}>
        <Tex tex="\text{The question}" size={50} color={C.muted} />
      </Abs>
      <Abs x={330} y={215} style={fadeUp(f, at(scene, 1, 0.1))}>
        <Tex tex="f\text{ on }1,2,\ldots,10,\ \text{positive whole values}" size={52} />
      </Abs>
      <Abs x={330} y={305} style={fadeUp(f, at(scene, 2, 0.1))}>
        <Tex tex="\text{Rule for } m\ne n,\ m+n\le 10:" size={52} />
      </Abs>
      <Abs x={330} y={390} style={fadeUp(f, at(scene, 3, 0.1))}>
        <Tex tex={RULE} size={58} />
      </Abs>
      <Abs x={330} y={500} style={fadeUp(f, at(scene, 4, 0.1))}>
        <Tex tex="\text{Smallest possible } f(1)\,?" size={60} color={C.violet} />
      </Abs>
      <Choices
        x={330}
        y={620}
        start={(i) => [at(scene, 5, 0.05), at(scene, 5, 0.35), at(scene, 5, 0.65), at(scene, 6, 0.05), at(scene, 6, 0.45)][i]}
        items={['10', '1260', '2520', '5040', '3\\,628\\,800'].map((t) => <Tex key={t} tex={t} size={50} />)}
      />
    </>
  );
};

// ---------- asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(10).map((k) => (
        <div key={k} style={{ position: 'absolute', left: 300 + k * 156, top: 150, width: 146, height: 140, background: C.card, borderRadius: 20, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, at(scene, 0, 0.05 + k * 0.06)) }}>
          <Tex tex={`f(${k + 1})`} size={52} />
          <div style={{ fontSize: 56, fontWeight: 900, color: C.muted, lineHeight: 1 }}>?</div>
        </div>
      ))}
      <Abs x={300} y={400} style={fadeUp(f, at(scene, 1, 0.02))}>
        <span style={{ fontSize: 56, fontWeight: 800 }}>
          Fine print: <Mark on={at(scene, 1, 0.08)}><Tex tex="m\ne n" size={64} /></Mark>
        </span>
      </Abs>
      <Abs x={300} y={540} style={{ display: 'flex', alignItems: 'center', gap: 30, ...fadeUp(f, at(scene, 1, 0.55)) }}>
        <CrossedChip tex="1+1" />
        <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>not allowed</span>
      </Abs>
    </>
  );
};

// ---------- pause cards ----------

const makePause = (n: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={280} y={130} w={1100} h={560} />
      <Abs x={330} y={160} style={fadeUp(f, 4)}>
        <Tex tex={`f\\text{ on }1,2,\\ldots,${n}`} size={52} />
      </Abs>
      <Abs x={330} y={260} style={fadeUp(f, 8)}>
        <Tex tex={`m\\ne n,\\ m+n\\le ${n}`} size={52} />
      </Abs>
      <Abs x={330} y={360} style={fadeUp(f, 12)}>
        <Tex tex={RULE} size={48} />
      </Abs>
      <Abs x={330} y={520} style={fadeUp(f, 16)}>
        <Tex tex="\text{Smallest possible } f(1)\,?" size={60} color={C.violet} />
      </Abs>
      <Countdown scene={scene} seconds={5} x={1630} y={480} tick={TICK} />
    </>
  );
};

// ---------- sol1-flip ----------

const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2, 0.12);
  const L3 = at(scene, 3, 0.1);
  const fr = (top: string, bot: string) => `\\dfrac{${top}}{${bot}}`;
  const mn = 'f(m{+}n)';
  const sum = '\\bigl(f(m)+f(n)\\bigr)';
  const pr = 'f(m)\\,f(n)';
  const cx = (s: string) => `\\cancel{${s}}`;
  const row1 = f < L2
    ? `${fr(`${mn}\\,${sum}`, `${pr}\\,${mn}`)}=${fr(pr, `${pr}\\,${mn}`)}`
    : f < L3
      ? `${fr(`${cx(mn)}\\,${sum}`, `${pr}\\,${cx(mn)}`)}=${fr(pr, `${pr}\\,${mn}`)}`
      : `${fr(`${cx(mn)}\\,${sum}`, `${pr}\\,${cx(mn)}`)}=${fr(cx(pr), `${cx(pr)}\\,${mn}`)}`;
  return (
    <>
      <Abs x={300} y={100} style={{ opacity: ease(f, at(scene, 0, 0.1), 12) * (1 - ease(f, at(scene, 1, 0.05), 8)) }}>
        <Tex tex={RULE} size={50} />
      </Abs>
      <Abs x={300} y={100} style={fadeUp(f, at(scene, 1, 0.2))}>
        <Tex tex={row1} size={48} />
      </Abs>
      <Abs x={300} y={250} style={fadeUp(f, at(scene, 2, 0.4))}>
        <Tex tex={`${fr('f(m)+f(n)', pr)}=${fr('1', 'f(n)')}+${fr('1', 'f(m)')}`} size={48} />
      </Abs>
      <Abs x={300} y={395} style={fadeUp(f, at(scene, 3, 0.2))}>
        <Tex tex={`${fr(pr, `${pr}\\,${mn}`)}=${fr('1', mn)}`} size={48} />
      </Abs>
      <Abs x={300} y={540} style={fadeUp(f, at(scene, 3, 0.65))}>
        <Tex tex={`${fr('1', mn)}=${fr('1', 'f(m)')}+${fr('1', 'f(n)')}`} size={52} />
      </Abs>
      <Abs x={1210} y={560} style={{ ...fadeUp(f, at(scene, 4, 0.5)), background: C.card, borderRadius: 24, padding: '12px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${PURP}` }}>
        <Tex tex={`r(n)=${fr('1', 'f(n)')}`} size={52} />
      </Abs>
      <Abs x={1210} y={490} style={{ ...fadeUp(f, at(scene, 4, 0.6)), fontSize: 44, fontWeight: 800, color: PURP }}>
        the flip of f
      </Abs>
      <Abs x={300} y={700} style={{ ...fadeUp(f, at(scene, 5, 0.45)), border: `5px solid ${C.primary}`, borderRadius: 22, padding: '10px 36px', background: C.primarySoft }}>
        <Tex tex="r(m{+}n)=r(m)+r(n)" size={62} />
      </Abs>
      <Abs x={1250} y={715} style={fadeUp(f, at(scene, 5, 0.6))}>
        <Tex tex="(m\ne n)" size={56} color={C.muted} />
      </Abs>
    </>
  );
};

// ---------- sol1-build ----------

type BRow = { slot: number; line: number; label: string; tiles: ('g' | 'p')[]; expr?: string; tag?: string; struck?: number[] };
const ROWS: BRow[] = [
  { slot: 0, line: 0, label: 'r(1)', tiles: ['g'] },
  { slot: 1, line: 0, label: 'r(2)', tiles: ['p'] },
  { slot: 2, line: 1, label: 'r(3)', tiles: ['g', 'p'], expr: 'r(1)+r(2)', tag: '3=1+2' },
  { slot: 3, line: 2, label: 'r(4)', tiles: ['g', 'g', 'p'], expr: '2r(1)+r(2)', tag: '4=1+3' },
  { slot: 4, line: 3, label: 'r(5)', tiles: ['g', 'g', 'g', 'p'], expr: '3r(1)+r(2)', tag: '5=1+4', struck: [0, 3] },
  { slot: 5, line: 4, label: 'r(5)', tiles: ['g', 'p', 'p'], expr: 'r(1)+2r(2)', tag: '5=2+3', struck: [0, 1] },
];

const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strikeAt = at(scene, 6, 0.12);
  const reduceAt = at(scene, 6, 0.55);
  const demoAt = at(scene, 6, 0.8);
  const L7 = at(scene, 7, 0);
  const rowsO = 1 - ease(f, L7, 12);
  return (
    <>
      <div style={{ opacity: rowsO }}>
        {ROWS.map((r) => {
          const t0 = at(scene, r.line, 0.04);
          const y = 118 + r.slot * 100;
          return (
            <div key={r.slot}>
              <Abs x={290} y={y + 6} style={fadeUp(f, t0)}>
                <Tex tex={`${r.label}=`} size={50} />
              </Abs>
              <div style={{ position: 'absolute', left: 470, top: y, display: 'flex', gap: 12 }}>
                {r.tiles.map((k, i) => {
                  const isStruck = r.struck?.includes(i);
                  const delay = r.slot <= 1 ? (r.slot * 14 + 6) : i * 5;
                  return <Tile key={i} kind={k} label={k === 'g' ? 'r(1)' : 'r(2)'} o={ease(f, t0 + delay, 10)} s={0.7 + 0.3 * pop(f, t0 + delay, 30)} struck={isStruck ? ease(f, strikeAt, 10) : 0} />;
                })}
              </div>
              {r.expr && (
                <Abs x={1140} y={y + 6} style={fadeUp(f, t0 + 18)}>
                  <Tex tex={`=\\,${r.expr}`} size={48} />
                </Abs>
              )}
              {r.tag && (
                <Abs x={1560} y={y + 4} style={{ ...fadeUp(f, t0 + 8), background: C.violetSoft, borderRadius: 18, padding: '2px 22px' }}>
                  <Tex tex={r.tag} size={48} />
                </Abs>
              )}
            </div>
          );
        })}
      </div>
      {/* equal-r(5) equation, then the reduction */}
      <Abs x={300} y={735} style={{ ...fadeUp(f, at(scene, 5, 0.1)), opacity: ease(f, at(scene, 5, 0.1), 12) * (1 - ease(f, reduceAt, 8)) }}>
        <Tex tex="3r(1)+r(2)=r(1)+2r(2)" size={60} />
      </Abs>
      <Abs x={300} y={735} style={{ ...fadeUp(f, reduceAt), background: C.primarySoft, borderRadius: 20, padding: '4px 30px', border: `4px solid ${C.primary}` }}>
        <Tex tex="2r(1)=r(2)" size={62} />
      </Abs>
      {f >= demoAt - 4 && (
        <div style={{ position: 'absolute', left: 840, top: 726, display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, demoAt) }}>
          <Tile kind="g" label="r(1)" />
          <Tile kind="g" label="r(1)" />
          <Tex tex="=" size={56} />
          <Tile kind="p" label="r(2)" w={314} />
        </div>
      )}
      <Abs x={300} y={190} style={{ display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, at(scene, 7, 0.05)) }}>
        <CrossedChip tex="1+1" />
        <span style={{ fontSize: 60, fontWeight: 900, color: RED }}>not allowed</span>
        <Tex tex="\to" size={64} />
        <span style={{ fontSize: 60, fontWeight: 900, color: C.primary }}>5 told us!</span>
      </Abs>
    </>
  );
};

// ---------- sol1-pattern ----------

const Pattern: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stepAt = (n: number) => (n === 1 ? 6 : at(scene, 0, 0.12 + (n - 2) * 0.095));
  return (
    <>
      {range(10).map((i) => {
        const n = i + 1;
        const t = stepAt(n);
        const y = 116 + i * 66;
        return (
          <div key={n}>
            <Abs x={290} y={y + 2} style={{ ...fadeUp(f, t), width: 210, textAlign: 'right' }}>
              <Tex tex={`r(${n})`} size={48} />
            </Abs>
            {range(n).map((j) => {
              const last = j === n - 1 && n > 1;
              const s = pop(f, t + (last ? 4 : 0), 30);
              return <div key={j} style={{ position: 'absolute', left: 530 + j * 62, top: y, width: 56, height: 52, borderRadius: 10, background: GREEN, opacity: ease(f, t, 6) * (last ? 1 : 0.9), transform: `scale(${0.6 + 0.4 * s})`, boxShadow: last ? `0 0 0 5px ${C.amber}` : undefined }} />;
            })}
          </div>
        );
      })}
      <Abs x={1230} y={118} style={{ ...fadeUp(f, at(scene, 0, 0.05)), background: C.violetSoft, borderRadius: 18, padding: '6px 24px' }}>
        <Tex tex="k+1=1+k,\ k\ge 2" size={52} />
      </Abs>
      <Abs x={1230} y={198} style={{ ...fadeUp(f, at(scene, 0, 0.05)), fontSize: 48, fontWeight: 800, color: C.primary }}>allowed</Abs>
      <Abs x={1230} y={300} style={fadeUp(f, at(scene, 1, 0.45))}>
        <Tex tex="r(n)=n\cdot r(1)" size={68} color={C.primary} />
      </Abs>
      <Abs x={1230} y={400} style={fadeUp(f, at(scene, 2, 0.3))}>
        <Tex tex="f(n)=\dfrac{f(1)}{n}" size={64} color={PURP} />
      </Abs>
      <Abs x={1230} y={615} style={fadeUp(f, at(scene, 3, 0.4))}>
        <Tex tex="\dfrac{m}{f(1)}+\dfrac{n}{f(1)}=\dfrac{m+n}{f(1)}" size={50} />
      </Abs>
      <Check x={1230} y={765} start={at(scene, 3, 0.8)}>
        <span style={{ fontSize: 44, fontWeight: 800 }}>flips add</span>
      </Check>
    </>
  );
};

// ---------- sol1-lcm ----------

const POWERS: { p: number; v: number[] }[] = [
  { p: 2, v: [2, 4, 8] },
  { p: 3, v: [3, 9] },
  { p: 5, v: [5] },
  { p: 7, v: [7] },
];

const Lcm: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L6 = at(scene, 6, 0);
  const mainO = 1 - ease(f, L6, 14);
  const hiAt = [at(scene, 3, 0.1), at(scene, 3, 0.4), at(scene, 3, 0.62), at(scene, 3, 0.8)];
  const prodAt = [at(scene, 4, 0.1), at(scene, 4, 0.3), at(scene, 4, 0.5)];
  return (
    <>
      <div style={{ opacity: mainO }}>
        <Abs x={300} y={115} style={fadeUp(f, at(scene, 0, 0.1))}>
          <Tex tex="\dfrac{f(1)}{2},\ \dfrac{f(1)}{3},\ \ldots,\ \dfrac{f(1)}{10}" size={56} />
        </Abs>
        <Abs x={1230} y={135} style={{ ...fadeUp(f, at(scene, 0, 0.6)), display: 'flex', alignItems: 'center', gap: 16 }}>
          <Tick />
          <span style={{ fontSize: 52, fontWeight: 900, color: C.primary }}>all whole</span>
        </Abs>
        <Abs x={300} y={285} style={fadeUp(f, at(scene, 1, 0.15))}>
          <Tex tex="f(1)\text{ is a multiple of }1,2,3,\ldots,10" size={56} />
        </Abs>
        <Abs x={300} y={385} style={fadeUp(f, at(scene, 2, 0.1))}>
          <Tex tex="\text{smallest: the LCM of }1,\ldots,10" size={50} color={PURP} />
        </Abs>
        {POWERS.map((r, i) => {
          const y = 480 + i * 84;
          const hi = ease(f, hiAt[i], 8);
          return (
            <div key={r.p}>
              <div style={{ position: 'absolute', left: 300, top: y, width: 70, height: 70, borderRadius: '50%', background: C.ink, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, at(scene, 2, 0.3 + i * 0.12)) }}>
                <Tex tex={`${r.p}`} size={48} color="#fff" />
              </div>
              {r.v.map((v, j) => {
                const big = j === r.v.length - 1;
                return (
                  <div key={v} style={{ position: 'absolute', left: 400 + j * 120, top: y, width: 100, height: 70, borderRadius: 16, background: big && hi > 0 ? AMB : C.card, boxShadow: '0 3px 10px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + (big ? 0.12 * hi : 0)})`, ...fadeUp(f, at(scene, 2, 0.4 + i * 0.12 + j * 0.05)) }}>
                    <Tex tex={`${v}`} size={50} color={big && hi > 0 ? '#fff' : C.ink} />
                  </div>
                );
              })}
            </div>
          );
        })}
        {/* chips of the biggest powers */}
        <div style={{ position: 'absolute', left: 900, top: 480, display: 'flex', gap: 18 }}>
          {[8, 9, 5, 7].map((v, i) => (
            <div key={v} style={{ width: 100, height: 100, borderRadius: '50%', background: AMB, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, hiAt[i], 8), transform: `scale(${pop(f, hiAt[i], 30)})` }}>
              <Tex tex={`${v}`} size={56} color="#fff" />
            </div>
          ))}
        </div>
        <Abs x={900} y={620} style={fadeUp(f, prodAt[0])}>
          <Tex tex={`8\\times 9${f >= prodAt[1] ? '\\times 5' : ''}${f >= prodAt[2] ? '\\times 7' : ''}${f >= at(scene, 4, 0.72) ? '=2520' : ''}`} size={64} />
        </Abs>
        <Abs x={900} y={715} style={fadeUp(f, at(scene, 5, 0.05))}>
          <Tex tex="f(1)=2520" size={64} color={C.primary} />
        </Abs>
        <Answer x={1700} y={330} value="C" start={at(scene, 5, 0.88)} chime={CHIME} />
        <Confetti x={1700} y={330} start={at(scene, 5, 0.88)} seed={7} />
      </div>
      {f >= L6 - 2 && (
        <div style={{ opacity: ease(f, L6, 14) }}>
          <HookCards
            sym={f >= at(scene, 6, 0.6) ? '>' : '?'}
            symColor={f >= at(scene, 6, 0.6) ? C.primary : C.violet}
            v1={f >= at(scene, 6, 0.05) ? '2520' : undefined}
            v10={f >= at(scene, 6, 0.3) ? '252' : undefined}
          />
          <Abs x={960} y={500} cx style={fadeUp(f, at(scene, 6, 0.75))}>
            <Tex tex="f(1)=10\times f(10)" size={80} color={C.primary} />
          </Abs>
        </div>
      )}
    </>
  );
};

// ---------- sol2 (teamwork) ----------

const Painter: React.FC<{ x: number; y: number; color: string; flip?: boolean; swing: number }> = ({ x, y, color, flip, swing }) => {
  const d = flip ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${d} 1)`}>
      <circle cx={0} cy={-240} r={38} fill="#f2c9a5" />
      <rect x={-36} y={-195} width={72} height={115} rx={24} fill={color} />
      <rect x={-30} y={-90} width={24} height={90} rx={10} fill={C.ink} />
      <rect x={6} y={-90} width={24} height={90} rx={10} fill={C.ink} />
      <g transform={`rotate(${Math.sin(swing / 5) * 8} 30 -170)`}>
        <line x1={30} y1={-170} x2={100} y2={-225} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
        <rect x={84} y={-262} width={64} height={40} rx={10} fill={color} />
      </g>
    </g>
  );
};

const Clock: React.FC<{ x: number; y: number; label: string; color: string }> = ({ x, y, label, color }) => (
  <>
    <circle cx={x} cy={y} r={46} fill={C.card} stroke={color} strokeWidth={8} />
    <line x1={x} y1={y} x2={x} y2={y - 28} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + 20} y2={y + 8} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    <text x={x + 70} y={y + 20} textAnchor="start" fontSize={56} fontWeight={900} fill={color} fontFamily="inherit">{label}</text>
  </>
);

const People: React.FC<{ x: number; y: number; colors: string[]; o: number }> = ({ x, y, colors, o }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, opacity: o }}>
    {colors.map((c, i) => (
      <svg key={i} width={58} height={92} viewBox="-29 -92 58 92">
        <circle cx={0} cy={-70} r={17} fill="#f2c9a5" />
        <rect x={-20} y={-50} width={40} height={50} rx={14} fill={c} />
      </svg>
    ))}
  </div>
);

const Team: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1, 0);
  const L2 = at(scene, 2, 0);
  const L3 = at(scene, 3, 0);
  const L4 = at(scene, 4, 0);
  const L5 = at(scene, 5, 0);
  const L6 = at(scene, 6, 0);
  const walk = ease(f, at(scene, 1, 0.05), 30);
  const paint = ease(f, at(scene, 1, 0.3), 70);
  const fx = (n: string, d: string) => `\\dfrac{${col(BLUE, n)}}{${col(AMB, d)}}`;
  return (
    <>
      <Panel from={4} to={L2}>
        <Stage>
          <rect x={780} y={250} width={360} height={300} rx={14} fill="#e9ecf4" stroke={C.line} strokeWidth={6} />
          <rect x={780} y={250} width={360 * (1 / 3) * paint} height={300} rx={14} fill={GREEN} opacity={0.55} />
          <rect x={780 + 360 - 360 * (2 / 3) * paint} y={250} width={360 * (2 / 3) * paint} height={300} rx={14} fill={PURP} opacity={0.55} />
          <Painter x={460 + walk * 240} y={570} color={GREEN} swing={f} />
          <Painter x={1460 - walk * 240} y={570} color={PURP} flip swing={f + 7} />
          <Clock x={400} y={170} label="6 h" color={GREEN} />
          <Clock x={1400} y={170} label="3 h" color={PURP} />
        </Stage>
        <Abs x={960} y={625} cx style={fadeUp(f, at(scene, 1, 0.45))}>
          <Tex tex={`${fx('6\\times 3', '6+3')}=2\\text{ h}`} size={64} />
        </Abs>
      </Panel>
      <Panel from={L2 + 4} to={L3}>
        <Abs x={300} y={150} style={fadeUp(f, at(scene, 2, 0.05))}>
          <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>two painters: a h and b h</span>
        </Abs>
        <Abs x={300} y={225} style={fadeUp(f, at(scene, 2, 0.05))}>
          <Tex tex={`\\text{together}=${fx('a\\times b', 'a+b')}`} size={64} />
        </Abs>
        <Abs x={300} y={430} style={fadeUp(f, at(scene, 2, 0.4))}>
          <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>our rule, rearranged</span>
        </Abs>
        <Abs x={300} y={505} style={fadeUp(f, at(scene, 2, 0.4))}>
          <Tex tex={`f(m{+}n)=\\dfrac{${col(BLUE, 'f(m)\\,f(n)')}}{${col(AMB, 'f(m)+f(n)')}}`} size={64} />
        </Abs>
                <Abs x={300} y={730} style={{ ...fadeUp(f, at(scene, 2, 0.7)), fontSize: 50, fontWeight: 900 }}>
          <span style={{ color: BLUE }}>product</span> over <span style={{ color: AMB }}>sum</span>
        </Abs>
      </Panel>
      <Panel from={L3 + 4} to={L4}>
        <Abs x={300} y={140} style={fadeUp(f, at(scene, 3, 0.05))}>
          <Tex tex="f(n)=\text{hours for team }n" size={56} />
        </Abs>
        <Abs x={300} y={260} style={fadeUp(f, at(scene, 3, 0.4))}>
          <Tex tex="\text{speed}=\dfrac{1}{\text{time}}=r(n)" size={64} color={C.primary} />
        </Abs>
        <Abs x={300} y={460} style={fadeUp(f, at(scene, 3, 0.7))}>
          <Tex tex="\dfrac{1}{6}+\dfrac{1}{3}=\dfrac{1}{2}" size={72} />
        </Abs>
        <Abs x={1050} y={490} style={{ ...fadeUp(f, at(scene, 3, 0.8)), fontSize: 48, fontWeight: 800, color: C.muted }}>speeds add</Abs>
      </Panel>
      <Panel from={L4 + 4} to={L5}>
        <Abs x={300} y={145} style={fadeUp(f, at(scene, 4, 0.1))}>
          <Tex tex="\text{team }5" size={56} />
        </Abs>
        <People x={560} y={125} colors={range(5).map(() => GREEN)} o={ease(f, at(scene, 4, 0.1), 10)} />
        <Abs x={300} y={300} style={fadeUp(f, at(scene, 4, 0.3))}>
          <Tex tex="=\ \text{team }1+\text{team }4" size={52} />
        </Abs>
        <People x={1200} y={280} colors={[PURP, AMB, AMB, AMB, AMB]} o={ease(f, at(scene, 4, 0.3), 10)} />
        <Abs x={300} y={450} style={fadeUp(f, at(scene, 4, 0.6))}>
          <Tex tex="=\ \text{team }2+\text{team }3" size={52} />
        </Abs>
        <People x={1200} y={430} colors={[PURP, PURP, AMB, AMB, AMB]} o={ease(f, at(scene, 4, 0.6), 10)} />
      </Panel>
      <Panel from={L5 + 4} to={L6}>
        <Abs x={300} y={150} style={fadeUp(f, at(scene, 5, 0.1))}>
          <Tex tex="\text{speed of team }n=n\times\text{speed of team }1" size={52} />
        </Abs>
        <Abs x={300} y={310} style={fadeUp(f, at(scene, 5, 0.4))}>
          <Tex tex="r(n)=n\cdot r(1)" size={72} color={C.primary} />
        </Abs>
        <Abs x={300} y={480} style={fadeUp(f, at(scene, 5, 0.65))}>
          <Tex tex="\text{time}=f(n)=\dfrac{f(1)}{n}" size={72} color={PURP} />
        </Abs>
      </Panel>
      <Panel from={L6 + 4}>
        <Card x={260} y={230} w={1500} h={300} border={C.primary} style={{ textAlign: 'center', paddingTop: 52, whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginBottom: 16 }}>Tip</div>
          <Tex tex={`${col(BLUE, '\\text{product}')}\\text{ over }${col(AMB, '\\text{sum}')}\\ \\to\\ \\text{think teamwork}`} size={64} />
        </Card>
      </Panel>
    </>
  );
};

// ---------- traps ----------

const TrapCard: React.FC<{ head: string; children: React.ReactNode }> = ({ head, children }) => (
  <Card x={300} y={120} w={1500} h={640} border={RED} style={{ padding: '26px 44px' }}>
    <div style={{ display: 'inline-block', background: RED, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 52, fontWeight: 900, marginBottom: 30 }}>{head}</div>
    {children}
  </Card>
);
const TrapRow: React.FC<{ o: number; ok?: boolean; bad?: boolean; note?: React.ReactNode; children: React.ReactNode }> = ({ o, ok, bad, note, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 28, minHeight: 175, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
    <div style={{ flex: 'none' }}>{children}</div>
    {ok && <Tick size={64} />}
    {bad && <Cross size={64} />}
    {note}
  </div>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0.1) => ease(f, at(scene, i, p), 12);
  const note = (s: string, c: string) => <span style={{ fontSize: 48, fontWeight: 900, color: c }}>{s}</span>;
  return (
    <>
      <Panel from={4} to={at(scene, 1, 0)}>
        <TrapCard head="Choice A: 10">
          <TrapRow o={t(0, 0.2)} ok>
            <Tex tex="f(10)=\dfrac{10}{10}=1" size={64} />
          </TrapRow>
          <TrapRow o={t(0, 0.55)} bad note={note('not whole', RED)}>
            <Tex tex="f(3)=\dfrac{10}{3}" size={64} />
          </TrapRow>
        </TrapCard>
      </Panel>
      <Panel from={at(scene, 1, 0) + 4} to={at(scene, 3, 0)}>
        <TrapCard head="Choice B: 1260">
          <TrapRow o={t(1, 0.2)} note={note('4 instead of 8', RED)}>
            <Tex tex={`1260=${col(RED, '4')}\\times 9\\times 5\\times 7`} size={64} />
          </TrapRow>
          <TrapRow o={t(2, 0.2)} bad note={note('not whole', RED)}>
            <Tex tex="f(8)=\dfrac{1260}{8}=157.5" size={64} />
          </TrapRow>
        </TrapCard>
      </Panel>
      <Panel from={at(scene, 3, 0) + 4} to={at(scene, 4, 0)}>
        <TrapCard head="Choice D: 5040">
          <TrapRow o={t(3, 0.2)} ok note={note('it works', C.green)}>
            <Tex tex="5040=2\times 2520" size={64} />
          </TrapRow>
          <TrapRow o={t(3, 0.6)} note={note('but not the smallest', RED)}>
            <Tex tex="5040>2520" size={64} />
          </TrapRow>
        </TrapCard>
      </Panel>
      <Panel from={at(scene, 4, 0) + 4} to={at(scene, 5, 0)}>
        <TrapCard head="Choice E: 3628800">
          <TrapRow o={t(4, 0.2)} ok note={note('it works', C.green)}>
            <Tex tex="3628800=10!=1\times 2\times 3\times\cdots\times 10" size={56} />
          </TrapRow>
          <TrapRow o={t(4, 0.6)} note={note('far from the smallest', RED)}>
            <Tex tex="3628800\gg 2520" size={64} />
          </TrapRow>
        </TrapCard>
      </Panel>
      <Panel from={at(scene, 5, 0) + 4}>
        <TrapCard head="One more trap">
          <TrapRow o={t(5, 0.15)} note={note('not allowed', RED)}>
            <CrossedChip tex="1+1" />
          </TrapRow>
          <TrapRow o={t(5, 0.55)} ok note={note('true, but the rule forbids it', C.ink)}>
            <Tex tex="r(2)=2\,r(1)" size={64} />
          </TrapRow>
        </TrapCard>
      </Panel>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={280} y={130} w={1590} h={560} />
      <Abs x={330} y={160} style={fadeUp(f, 4)}>
        <Tex tex="\text{Same rule, but now } f\text{ on }1,2,\ldots,12" size={56} />
      </Abs>
      <Abs x={330} y={265} style={fadeUp(f, 8)}>
        <Tex tex="m\ne n,\ m+n\le 12" size={56} />
      </Abs>
      <Abs x={330} y={365} style={fadeUp(f, 12)}>
        <Tex tex={RULE} size={58} />
      </Abs>
      <Abs x={330} y={510} style={fadeUp(f, at(scene, 1, 0.05))}>
        <Tex tex="\text{Smallest possible } f(1)\,?" size={68} color={C.violet} />
      </Abs>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = pop(f, at(scene, 2, 0.88), 30);
  const chips: [number, string, boolean][] = [[8, AMB, false], [9, AMB, false], [5, AMB, false], [7, AMB, false], [11, GREEN, true]];
  const prodTex = f >= at(scene, 2, 0.8) ? '8\\times 9\\times 5\\times 7\\times 11=27720' : f >= at(scene, 2, 0.45) ? '8\\times 9\\times 5\\times 7\\times 11' : '8\\times 9\\times 5\\times 7';
  return (
    <>
      <Abs x={300} y={125} style={fadeUp(f, at(scene, 0, 0.3))}>
        <Tex tex="f(n)=\dfrac{f(1)}{n},\quad n=1,2,\ldots,12" size={64} />
      </Abs>
      <div style={{ position: 'absolute', left: 300, top: 320, display: 'flex', gap: 22 }}>
        {chips.map(([v, c, isNew], i) => {
          const st = at(scene, 1, 0.05 + i * 0.12);
          return (
            <div key={v} style={{ position: 'relative', width: 120, height: 120, borderRadius: '50%', background: c, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, st, 8), transform: `scale(${pop(f, st, 30)})` }}>
              <Tex tex={`${v}`} size={64} color="#fff" />
              {isNew && <div style={{ position: 'absolute', top: -34, left: 18, background: C.red, color: '#fff', borderRadius: 999, padding: '0 16px', fontSize: 40, fontWeight: 900 }}>new</div>}
            </div>
          );
        })}
      </div>
      <Abs x={1100} y={335} style={{ ...fadeUp(f, at(scene, 1, 0.65)), opacity: 0.5 * ease(f, at(scene, 1, 0.65), 12) }}>
        <div style={{ background: '#e3e6ee', borderRadius: 20, padding: '8px 30px' }}>
          <Tex tex="12=4\times 3" size={56} color={C.muted} />
        </div>
      </Abs>
      <Abs x={1100} y={450} style={{ ...fadeUp(f, at(scene, 1, 0.75)), fontSize: 44, fontWeight: 800, color: C.muted }}>already covered</Abs>
      {f >= at(scene, 2, 0.05) && (
        <Abs x={300} y={560} style={fadeUp(f, at(scene, 2, 0.05))}>
          <Tex tex={prodTex} size={64} />
        </Abs>
      )}
      <Sequence from={at(scene, 2, 0.88)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <Abs x={1320} y={690} style={{ transform: `scale(${s})`, transformOrigin: 'left top' }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 50px', fontSize: 100, fontWeight: 900, boxShadow: '0 14px 36px rgba(33,196,93,0.35)' }}>27720</div>
        </Abs>
      )}
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: [string, string][] = [
    ['Products and sums tangled? Flip:', '\\dfrac{1}{f(n)}'],
    ['Flips add:', 'f(n)=\\dfrac{f(1)}{n}'],
    ['All whole:', '\\text{LCM}'],
  ];
  return (
    <>
      {rows.map(([t, tex], i) => (
        <div key={i} style={{ position: 'absolute', left: 300, top: 150 + i * 190, display: 'flex', alignItems: 'center', gap: 30, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, i, 0.1)) }}>
          <div style={{ width: 70, height: 70, borderRadius: '50%', background: C.primary, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <span style={{ fontSize: 54, fontWeight: 800 }}>{t}</span>
          <Tex tex={tex} size={62} color={C.violet} />
        </div>
      ))}
      <SignOff start={at(scene, 3, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(10),
  'sol1-flip': Flip,
  'sol1-build': Build,
  'sol1-pattern': Pattern,
  'sol1-lcm': Lcm,
  sol2: Team,
  traps: Traps,
  variant: Variant,
  try2: makePause(12),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the rule, the "m ≠ n" stamp and the r(5) tile rows 1+4 vs 2+3. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<><span style={{ color: C.red }}>1 + 1</span> Is</>, 'Banned!']}>
    <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34 }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex="f(m{+}n)\,\bigl(f(m)+f(n)\bigr)" size={54} /></div>
        <div><Tex tex="=f(m)\,f(n)" size={54} /></div>
      </div>
      <div style={{ transform: 'rotate(-6deg)', border: `8px solid ${C.red}`, borderRadius: 20, padding: '0 24px', background: 'rgba(255,255,255,0.9)' }}>
        <Tex tex="m\ne n" size={72} color={C.red} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {[['g', 'g', 'g', 'p'], ['g', 'p', 'p']].map((r, i) => (
          <div key={i} style={{ display: 'flex', gap: 10 }}>
            {r.map((k, j) => <div key={j} style={{ width: 86, height: 66, borderRadius: 14, background: k === 'g' ? GREEN : PURP }} />)}
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };

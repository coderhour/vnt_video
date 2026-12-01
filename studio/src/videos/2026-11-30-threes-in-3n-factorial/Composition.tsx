import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-11-30-threes-in-3n-factorial';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G3 = C.primary; // threes, coins
const PUR = C.violet; // remainders
const RED = C.red; // traps
const OK = C.green; // correct
const INK = C.ink;
export const CHOICES = ['4', '9', '12', '13', '14'];

const FL = (a: string, b: string) => `\\lfloor ${a}/${b}\\rfloor`;
const FRAC = '\\dfrac{(3n)!}{(n!)^3}';

// ---------- helpers ----------

const Fade: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (b === undefined ? 1 : fadeTo(f, b, 0, 12));
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Parts: React.FC<{ x: number; y: number; parts: [number, string, string?][]; size?: number; center?: boolean; gap?: number }> = ({ x, y, parts, size = 52, center = false, gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, top: y, display: 'flex', justifyContent: center ? 'center' : 'flex-start', alignItems: 'center', gap, whiteSpace: 'nowrap' }}>
      {parts.map(([start, tex, color], i) => (
        <div key={i} style={fadeUp(f, start)}>
          <Tex tex={tex} size={size} color={color ?? INK} />
        </div>
      ))}
    </div>
  );
};

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; center?: boolean }> = ({ x = 0, y, tex, start, size = 52, color, center }) => (
  <Parts x={x} y={y} center={center} size={size} parts={[[start, tex, color]]} />
);

const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number; center?: boolean }> = ({ x, y, start, color, children, size = 44, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', textAlign: center ? 'center' : 'left', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; border?: string; fill?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, border = 'transparent', fill = C.card, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: fill, borderRadius: 28, border: `6px solid ${border}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Coin: React.FC<{ x: number; y: number; d: number; v: string; start: number; color?: string; size?: number }> = ({ x, y, d, v, start, color = G3, size }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y, width: d, height: d, borderRadius: '50%', background: color, color: '#fff', fontSize: size ?? Math.round(d * 0.46), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.15)', ...fadeUp(f, start, 10) }}>
      {v}
    </div>
  );
};

const Qcard: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: 'absolute', left: 100, width: 1720, background: C.card, borderRadius: 32, padding: '22px 52px', fontSize: 52, fontWeight: 700, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', lineHeight: 1.45, ...style }}>{children}</div>
);

// ---------- the balance scale (intro, sol1-ten, thumb) ----------

/** SVG scale, viewBox 800 x 440. tilt > 0: left pan down. `chips` threes on each pan, `q` draws a "?" over each pile. */
const Scale: React.FC<{ w: number; tilt?: number; chips?: number; q?: boolean }> = ({ w, tilt = 0, chips = 0, q = false }) => {
  const t = (tilt * Math.PI) / 180;
  const ex = 300 * Math.cos(t);
  const ey = 300 * Math.sin(t);
  const ends = [
    { x: 400 - ex, y: 110 + ey },
    { x: 400 + ex, y: 110 - ey },
  ];
  return (
    <svg width={w} height={(w * 440) / 800} viewBox="0 0 800 440" style={{ overflow: 'visible' }}>
      <path d="M400 110 L330 400 L470 400 Z" fill="#c9cfdd" />
      <rect x={290} y={396} width={220} height={26} rx={13} fill="#aab2c6" />
      <line x1={400 - ex} y1={110 + ey} x2={400 + ex} y2={110 - ey} stroke="#6b7388" strokeWidth={16} strokeLinecap="round" />
      <circle cx={400} cy={110} r={22} fill="#6b7388" />
      {ends.map((e, k) => {
        const top = e.y + 120;
        return (
          <g key={k}>
            <line x1={e.x} y1={e.y} x2={e.x - 105} y2={top} stroke="#8a91a0" strokeWidth={5} />
            <line x1={e.x} y1={e.y} x2={e.x + 105} y2={top} stroke="#8a91a0" strokeWidth={5} />
            <rect x={e.x - 120} y={top} width={240} height={24} rx={12} fill="#6b7388" />
            {range(chips).map((i) => {
              const rows = [3, 2, 1];
              let r = 0;
              let idx = i;
              while (idx >= rows[r]) {
                idx -= rows[r];
                r += 1;
              }
              const cx = e.x + (idx - (rows[r] - 1) / 2) * 62;
              const cy = top - 27 - r * 50;
              return (
                <g key={i}>
                  <circle cx={cx} cy={cy} r={27} fill={G3} />
                  <text x={cx} y={cy + 12} textAnchor="middle" fontSize={34} fontWeight={900} fill="#fff" style={{ fontFamily: 'inherit' }}>
                    3
                  </text>
                </g>
              );
            })}
            {q && (
              <text x={e.x} y={top - 150} textAnchor="middle" fontSize={96} fontWeight={900} fill={PUR} style={{ fontFamily: 'inherit' }}>
                ?
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- Scene: intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (t: number) => at(scene, 0, t);
  return (
    <>
      <Text x={960} y={100} w={1200} size={84} weight={900} align="center" style={fadeUp(f, 2)}>
        Guess first!
      </Text>
      <Card x={400} y={250} w={500} h={160} start={3} border={G3}>
        <Tex tex="30!" size={120} />
      </Card>
      <Card x={1020} y={250} w={500} h={160} start={3} border={G3}>
        <Tex tex="(10!)^3" size={120} />
      </Card>
      <div style={{ position: 'absolute', left: 960 - 350, top: 400, ...fadeUp(f, l(0.3)) }}>
        <Scale w={700} chips={5} q />
      </div>
      <Tag x={0} y={790} center start={l(0.55)} color={C.amber} size={64}>
        more 3s?
      </Tag>
    </>
  );
};

// ---------- Scene: question ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Pill x={100} y={130} color={PUR} style={{ ...fadeUp(f, 0), fontSize: 38 }}>
        Question
      </Pill>
      <Qcard style={{ top: 215, ...fadeUp(f, 2) }}>
        <div style={{ whiteSpace: 'nowrap' }}>
          <Mark on={L(1, 0.5)}>
            <Tex tex="n!=1\times2\times3\times\cdots\times n" size={56} />
          </Mark>
        </div>
      </Qcard>
      <Qcard style={{ top: 365, height: 250, display: 'flex', alignItems: 'center', gap: 60, whiteSpace: 'nowrap', ...fadeUp(f, 4) }}>
        <Mark on={L(2, 0.5)}>
          <Tex tex={FRAC} size={88} />
        </Mark>
        <div style={{ fontSize: 52 }}>
          <div style={fadeUp(f, 6)}>
            <Mark on={L(3, 0.1)}>
              <Tex tex="1\le n\le100" size={56} />
            </Mark>
          </div>
          <div style={{ marginTop: 10, ...fadeUp(f, 8) }}>
            <Mark on={L(3, 0.4)}>
              <Tex tex="9=\text{largest power of 3 dividing it?}" size={52} />
            </Mark>
          </div>
        </div>
      </Qcard>
      <div style={{ position: 'absolute', left: 100, top: 650, display: 'flex', gap: 22 }}>
        {CHOICES.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, 10 + i * 2, 10), background: C.card, borderRadius: 18, padding: '12px 30px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 36, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <Mark on={L(4, 0.1 + i * 0.15)}>{c}</Mark>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 100, top: 780, display: 'flex', gap: 26, alignItems: 'center', opacity: 0.75, ...fadeUp(f, L(4, 0.2)) }}>
        <Tex tex="30!" size={52} />
        <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>vs</span>
        <Tex tex="(10!)^3" size={52} />
      </div>
    </>
  );
};

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={100} y={130} w={1720} h={170} start={L(0, 0.05)} border={G3}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 50, fontSize: 64, fontWeight: 900 }}>
          <Tex tex="9=3\times3" size={90} />
          <Mark on={L(0, 0.55)}>exactly two 3s</Mark>
        </div>
      </Card>
      <Card x={100} y={330} w={1720} h={260} start={L(1, 0.05)} border={RED}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, fontSize: 56, fontWeight: 900, color: RED }}>
          <Tex tex={`27\\nmid${FRAC}`} size={72} color={RED} />
          <span>not 1, not 3 or more</span>
        </div>
      </Card>
      <Card x={160} y={650} w={1600} h={130} start={L(2, 0.15)} border={PUR}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 52, fontWeight: 900, color: PUR }}>
          Count <Tex tex="n" size={56} color={PUR} /> in <Tex tex="1\ldots100" size={56} color={PUR} /> with exactly two 3s left
        </div>
      </Card>
    </>
  );
};

// ---------- pauses ----------

const makePause = (tex: string, withChoices: boolean, seconds: number, prompt: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={130} y={140} start={4} size={70} tex={tex} />
      <Text x={130} y={430} w={1100} size={46} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      {withChoices && (
        <div style={{ position: 'absolute', left: 130, top: 580, display: 'flex', gap: 22, ...fadeUp(f, 8) }}>
          {CHOICES.map((c, i) => (
            <div key={c} style={{ background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          ))}
        </div>
      )}
      <Countdown scene={scene} seconds={seconds} x={1500} y={560} tick={TICK} />
    </>
  );
};

// ---------- Scene: sol1-count ----------

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tag x={0} y={110} center start={L(0, 0.2)} color={C.muted} size={52}>
        like counting the zeros of a factorial
      </Tag>
      <Parts
        x={0}
        y={330}
        center
        size={64}
        gap={18}
        parts={[
          [L(1, 0.05), 'F=', INK],
          [L(1, 0.1), FL('n', '3'), G3],
          [L(2, 0.05), `+${FL('n', '9')}`, G3],
          [L(2, 0.5), `+${FL('n', '27')}`, G3],
          [L(2, 0.75), `+${FL('n', '81')}`, G3],
        ]}
      />
      <Tag x={0} y={190} center start={L(1, 0.3)} color={G3} size={48}>
        multiples of 3 · of 9 · of 27 · of 81
      </Tag>
      <div style={{ position: 'absolute', left: 960 - 560, top: 450, width: 1120, height: 40, borderLeft: `8px solid ${G3}`, borderRight: `8px solid ${G3}`, borderBottom: `8px solid ${G3}`, borderRadius: '0 0 24px 24px', opacity: ease(f, L(3, 0.1), 14) }} />
      <Tag x={0} y={520} center start={L(3, 0.25)} color={G3} size={64}>
        F = threes in n!
      </Tag>
    </>
  );
};

// ---------- Scene: sol1-top ----------

const SolTop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const items = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '\\cdots', '3n'];
  const mult = (i: number) => i === 2 || i === 5 || i === 8 || i === 10;
  const kOf: Record<number, string> = { 2: '1', 5: '2', 8: '3', 10: 'n' };
  const labels: Record<number, string> = { 2: '3\\cdot1', 5: '3\\cdot2', 8: '3\\cdot3', 10: '3\\cdot n' };
  const bx = (i: number) => 110 + i * 150;
  const fadeOthers = ease(f, L(0, 0.45), 12);
  const move = (k: number) => ease(f, L(1, 0.05) + k * 5, 24);
  const swapped = f >= L(1, 0.45);
  const pile = [0, 1, 2, 3];
  return (
    <>
      {items.map((it, i) => {
        const m = mult(i);
        const op = m ? 1 : 1 - 0.7 * fadeOthers;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: bx(i), top: 120, width: 130, height: 90, borderRadius: 18, background: m && fadeOthers > 0.5 ? 'rgba(12,194,129,0.16)' : C.card, border: `5px solid ${m && fadeOthers > 0.5 ? G3 : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op * ease(f, 2 + i * 2, 8) }}>
              <Tex tex={m && swapped ? kOf[i] : it} size={56} color={m && fadeOthers > 0.5 ? (swapped ? INK : G3) : INK} />
            </div>
            {m && (
              <div style={{ position: 'absolute', left: bx(i), top: 215, width: 130, display: 'flex', justifyContent: 'center', opacity: ease(f, L(0, 0.55) + i * 0.5, 10) * fadeTo(f, L(1, 0.4), 0, 10) }}>
                <Tex tex={labels[i]} size={52} color={G3} />
              </div>
            )}
          </div>
        );
      })}
      {/* chips leave the multiples and land in the pile */}
      {[2, 5, 8, 10].map((i, k) => {
        const p = move(k);
        const tx = 250 + (k % 2) * 80 + (k > 1 ? 40 : 0);
        const ty = 470 + Math.floor(k / 2) * -60 + 60;
        const x = bx(i) + 65 + (tx - bx(i) - 65) * p;
        const y = 150 + (ty - 150) * p;
        return (
          <div key={i} style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: '50%', background: G3, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(1, 0.02) + k * 5, 4) }}>
            3
          </div>
        );
      })}
      {pile.length > 0 && (
        <Tag x={150} y={590} start={L(1, 0.7)} color={G3} size={52}>
          n threes
        </Tag>
      )}
      <Fade a={L(1, 0.5)} b={L(2, 0.05)}>
        <Eq x={0} y={300} center start={L(1, 0.5)} size={60} tex="\text{left: }1\cdot2\cdot3\cdots n" />
      </Fade>
      <Fade a={L(2, 0.05)}>
        <Eq x={0} y={300} center start={L(2, 0.05)} size={60} tex="\text{left: }1\cdot2\cdot3\cdots n\;=\;n!\;\;(\text{holds }F\text{ threes})" />
      </Fade>
      <Card x={900} y={430} w={880} h={110} start={L(2, 0.5)} border={G3}>
        <Tex tex="\text{top: }n+F\text{ threes}" size={58} color={G3} />
      </Card>
      <Card x={900} y={570} w={880} h={110} start={L(3, 0.3)} border={PUR}>
        <Tex tex="\text{bottom: }(n!)^3\to3F" size={58} color={PUR} />
      </Card>
      <Fade a={L(4, 0.1)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 705, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, whiteSpace: 'nowrap' }}>
          <div style={fadeUp(f, L(4, 0.1))}><Tex tex="(n+F)-3F" size={64} /></div>
          <div style={{ padding: '4px 28px', borderRadius: 22, border: `6px solid ${OK}`, ...fadeUp(f, L(4, 0.45)) }}><Tex tex="=\,n-2F" size={64} color={OK} /></div>
        </div>
      </Fade>
    </>
  );
};

// ---------- Scene: sol1-ten ----------

const SolTen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tilt = 9 * ease(f, L(1, 0.55), 30);
  return (
    <>
      <Parts x={0} y={100} center size={60} parts={[[L(0, 0.05), `F=${FL('10', '3')}+${FL('10', '9')}=3+1=4`, G3]]} />
      <Card x={160} y={230} w={560} h={150} start={3} border={G3}>
        <Tex tex="30!" size={96} />
      </Card>
      <Card x={1200} y={230} w={560} h={150} start={3} border={G3}>
        <Tex tex="(10!)^3" size={96} />
      </Card>
      <div style={{ position: 'absolute', left: 160, top: 400, width: 560, textAlign: 'center' }}>
        <Eq y={0} x={0} center start={L(0, 0.55)} size={58} color={G3} tex="10+4=14" />
      </div>
      <div style={{ position: 'absolute', left: 1200, top: 400, width: 560, textAlign: 'center' }}>
        <Eq y={0} x={0} center start={L(1, 0.15)} size={58} color={PUR} tex="3\times4=12" />
      </div>
      <div style={{ position: 'absolute', left: 960 - 280, top: 470, ...fadeUp(f, L(0, 0.5)) }}>
        <Scale w={560} tilt={tilt} />
      </div>
      <Eq x={80} y={640} start={L(1, 0.7)} size={70} color={OK} tex="14-12=2" />
      <div style={{ position: 'absolute', left: 1300, top: 650, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900, color: OK, whiteSpace: 'nowrap', ...fadeUp(f, L(1, 0.82)) }}>
        <svg width={64} height={64} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={OK} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Tex tex="n=10\text{ counts}" size={56} color={OK} />
      </div>
    </>
  );
};

// ---------- Scene: sol1-split ----------

const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cols: { tex: string; label?: string; at: number }[] = [
    { tex: `(n-3${FL('n', '3')})`, label: 'remainder', at: L(2, 0.2) },
    { tex: `(${FL('n', '3')}-3${FL('n', '9')})`, label: 'remainder', at: L(4, 0.2) },
    { tex: `(${FL('n', '9')}-3${FL('n', '27')})`, label: 'remainder', at: L(4, 0.6) },
  ];
  return (
    <>
      <Fade a={0} b={L(2)}>
        <Parts x={0} y={120} center size={52} parts={[[L(0, 0.1), `n-2${FL('n', '3')}-2${FL('n', '9')}-2${FL('n', '27')}-\\cdots`]]} />
        <Eq x={0} y={290} center start={L(1, 0.1)} size={56} tex={`-2${FL('n', '3')}=-3${FL('n', '3')}+${FL('n', '3')}`} color={PUR} />
        <Eq x={0} y={400} center start={L(1, 0.4)} size={56} tex={`-2${FL('n', '9')}=-3${FL('n', '9')}+${FL('n', '9')}`} color={PUR} />
        <Eq x={0} y={510} center start={L(1, 0.65)} size={56} tex={`-2${FL('n', '27')}=-3${FL('n', '27')}+${FL('n', '27')}`} color={PUR} />
        <Tag x={0} y={620} center start={L(1, 0.8)} color={C.muted} size={52}>…and so on</Tag>
      </Fade>
      <Fade a={L(2)}>
        <div style={{ position: 'absolute', left: 60, right: 60, top: 150, display: 'flex', justifyContent: 'center', gap: 22, alignItems: 'flex-start', whiteSpace: 'nowrap' }}>
          {cols.map((c, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 22 }}>
              {i > 0 && <div style={{ ...fadeUp(f, c.at), paddingTop: 4 }}><Tex tex="+" size={56} /></div>}
              <div style={{ textAlign: 'center' }}>
                <div style={fadeUp(f, c.at)}>
                  <Tex tex={c.tex} size={52} color={ease(f, c.at, 10) > 0.5 ? PUR : INK} />
                </div>
                <div style={{ marginTop: 8, fontSize: 48, fontWeight: 900, color: PUR, ...fadeUp(f, c.at + 8) }}>{c.label}</div>
              </div>
            </div>
          ))}
          <div style={fadeUp(f, L(2, 0.1))}><Tex tex="+\cdots" size={56} /></div>
        </div>
        <Tag x={0} y={400} center start={L(3, 0.05)} color={C.muted} size={48}>example: n = 10</Tag>
        <Eq x={0} y={480} center start={L(3, 0.3)} size={66} color={INK} tex="10-3\cdot3=1" />
      </Fade>
      <Card x={160} y={640} w={1600} h={150} start={L(5, 0.2)} border={PUR} fill="rgba(123,97,255,0.08)">
        <div style={{ fontSize: 54, fontWeight: 900, color: PUR }}>threes left = sum of the remainders</div>
      </Card>
    </>
  );
};

// ---------- Scene: sol1-hundred ----------

const SolHundred: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows: { tex: string; r: string; at: number }[] = [
    { tex: '100=3\\cdot33+\\textcolor{#7b61ff}{1}', r: '1', at: L(0, 0.35) },
    { tex: '33=3\\cdot11+\\textcolor{#7b61ff}{0}', r: '0', at: L(1, 0.1) },
    { tex: '11=3\\cdot3+\\textcolor{#7b61ff}{2}', r: '2', at: L(1, 0.55) },
    { tex: '3=3\\cdot1+\\textcolor{#7b61ff}{0}', r: '0', at: L(2, 0.1) },
    { tex: '1=3\\cdot0+\\textcolor{#7b61ff}{1}', r: '1', at: L(2, 0.55) },
  ];
  const y = (i: number) => 150 + i * 112;
  return (
    <>
      <Tag x={900} y={80} start={L(0, 0.4)} color={PUR} size={44}>remainder</Tag>
      {rows.map((r, i) => (
        <div key={i}>
          <Eq x={140} y={y(i)} start={r.at} size={64} tex={r.tex} />
          <div style={{ position: 'absolute', left: 940, top: y(i) - 6, fontSize: 80, fontWeight: 900, color: PUR, ...fadeUp(f, r.at + 8) }}>{r.r}</div>
        </div>
      ))}
      <Eq x={1140} y={290} start={L(3, 0.1)} size={64} tex="1+0+2+0+1=4" color={PUR} />
      <Tag x={1140} y={420} start={L(3, 0.6)} color={G3} size={52}>n = 100: four 3s</Tag>
    </>
  );
};

// ---------- Scene: sol1-list ----------

const SolList: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pw = ['81', '27', '9', '3', '1'];
  const c1 = ['2\\cdot1=2', '2\\cdot3=6', '2\\cdot9=18', '2\\cdot27=54'];
  const sums = ['4', '10', '28', '82', '12', '30', '84', '36', '90', '108'];
  const struck = f >= L(7, 0.35);
  return (
    <>
      <Eq x={0} y={100} center start={L(0, 0.2)} size={52} tex="r_1+r_2+r_3+\cdots=2,\quad r\in\{0,1,2\}" color={PUR} />
      <Card x={100} y={190} w={800} h={110} start={L(1, 0.1)} border={PUR}>
        <div style={{ fontSize: 48, fontWeight: 900, color: PUR }}>one remainder is 2</div>
      </Card>
      <Card x={1020} y={190} w={800} h={110} start={L(1, 0.5)} border={PUR}>
        <div style={{ fontSize: 48, fontWeight: 900, color: PUR }}>two remainders are 1</div>
      </Card>
      {/* place-value strip */}
      <Fade a={L(2, 0.1)}>
        {pw.map((v, i) => (
          <div key={v} style={{ position: 'absolute', left: 430 + i * 180, top: 325, width: 150, height: 90, borderRadius: 20, background: C.card, border: `5px solid ${G3}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: G3, ...fadeUp(f, L(2, 0.2 + i * 0.1), 10) }}>
            {v}
          </div>
        ))}
        <Text x={40} y={350} w={400} size={36} weight={800} color={C.muted}>a remainder counts…</Text>
      </Fade>
      {/* case 1 */}
      {c1.map((t, i) => (
        <Eq key={t} x={140} y={430 + i * 70} start={L(3, 0.1 + i * 0.2)} size={56} tex={t} color={G3} />
      ))}
      <div style={{ position: 'absolute', left: 140, top: 430 + 4 * 70, whiteSpace: 'nowrap', ...fadeUp(f, L(4, 0.1)) }}>
        <Tex tex="\cancel{2\cdot81=162}" size={56} color={RED} />
        <span style={{ fontSize: 44, fontWeight: 900, color: RED, marginLeft: 20 }}>too big</span>
      </div>
      <div style={{ position: 'absolute', left: 560, top: 450, width: 110, height: 110, borderRadius: '50%', background: OK, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(4, 0.5)) }}>
        4
      </div>
      {/* case 2 */}
      {sums.map((s, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const bad = s === '108';
        return (
          <div key={s} style={{ position: 'absolute', left: 1010 + col * 165, top: 440 + row * 100, width: 145, height: 80, borderRadius: 18, background: C.card, border: `5px solid ${bad && struck ? RED : G3}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: bad && struck ? RED : INK, textDecoration: bad && struck ? 'line-through' : 'none', textDecorationThickness: 6, ...fadeUp(f, L(5, 0.15 + i * 0.07), 10) }}>
            {s}
          </div>
        );
      })}
      <Eq x={1010} y={655} start={L(6, 0.4)} size={56} tex="(5\times4)\div2=10" />
      <Fade a={L(7, 0.35)}>
        <Eq x={1010} y={735} start={L(7, 0.35)} size={52} color={RED} tex="81+27=108>100" />
        <div style={{ position: 'absolute', left: 1640, top: 625, width: 110, height: 110, borderRadius: '50%', background: OK, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(7, 0.6)) }}>
          9
        </div>
      </Fade>
    </>
  );
};

// ---------- Scene: sol1-reveal ----------

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = at(scene, 0, 0.93);
  const glow = ease(f, done, 10);
  return (
    <>
      <Parts x={0} y={140} center size={140} gap={26} parts={[[at(scene, 0, 0.05), '4', G3], [at(scene, 0, 0.05), '+'], [at(scene, 0, 0.18), '9', G3], [at(scene, 0, 0.7), '=\\,13', OK]]} />
      <div style={{ position: 'absolute', left: 230, top: 520, display: 'flex', gap: 26 }}>
        {CHOICES.map((c, i) => {
          const d = i === 3;
          return (
            <div key={c} style={{ ...fadeUp(f, 4 + i * 2, 10), background: d && glow > 0.1 ? 'rgba(33,196,93,0.18)' : C.card, border: `6px solid ${d ? `rgba(33,196,93,${glow})` : 'transparent'}`, borderRadius: 22, padding: '14px 36px', fontSize: 64, fontWeight: 900, boxShadow: d ? `0 0 ${40 * glow}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)', opacity: d ? 1 : 1 - 0.55 * glow }}>
              <span style={{ color: C.muted, fontSize: 38, marginRight: 14 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          );
        })}
      </div>
      <Pill x={820} y={700} color={C.green} style={{ ...fadeUp(f, done), fontSize: 52 }}>
        Choice D
      </Pill>
      <Answer x={1590} y={270} value="13" chime={CHIME} start={done} />
      <Confetti x={1590} y={270} start={done} seed={11} />
    </>
  );
};

// ---------- Scene: sol2 ----------

const COINS = [1, 3, 9, 27, 81];
const COUNTS = ['1', '0', '2', '0', '1'];
const THREES = ['0', '1', '4', '13', '40'];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cx = (i: number) => 560 + i * 200;
  return (
    <>
      {COINS.map((v, i) => (
        <Coin key={v} x={cx(i)} y={110} d={130} v={String(v)} start={L(0, 0.15 + i * 0.12)} size={60} />
      ))}
      {/* remainders under the coins (lines 3-4) */}
      <Fade a={L(2, 0.5)} b={L(4)}>
        {COUNTS.map((c, i) => (
          <div key={i} style={{ position: 'absolute', left: cx(i) - 40, top: 255, width: 80, textAlign: 'center', fontSize: 72, fontWeight: 900, color: PUR, ...fadeUp(f, L(2, 0.55 + i * 0.07)) }}>
            {c}
          </div>
        ))}
        <Text x={80} y={270} w={440} size={40} weight={800} color={PUR}>= the remainders!</Text>
      </Fade>
      {/* threes per coin (line 5) */}
      <Fade a={L(4, 0.35)}>
        {THREES.map((c, i) => (
          <div key={i} style={{ position: 'absolute', left: cx(i) - 60, top: 255, width: 120, textAlign: 'center', fontSize: 72, fontWeight: 900, color: G3, ...fadeUp(f, L(4, 0.4 + i * 0.1)) }}>
            {c}
          </div>
        ))}
        <Text x={80} y={270} w={440} size={40} weight={800} color={G3}>threes in a coin</Text>
      </Fade>

      {/* L2: biggest first */}
      <Fade a={L(1)} b={L(2)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 110, height: 110, borderRadius: '50%', background: G3, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(1, 0.2 + i * 0.1)) }}>9</div>
          ))}
          <div style={{ fontSize: 80, fontWeight: 900, color: C.muted, ...fadeUp(f, L(1, 0.5)) }}>→</div>
          <div style={{ width: 130, height: 130, borderRadius: '50%', background: G3, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(1, 0.55)) }}>27</div>
        </div>
        <Tag x={0} y={640} center start={L(1, 0.7)} color={RED} size={52}>biggest first: never 3 of a coin</Tag>
      </Fade>

      {/* L3: 100 in coins */}
      <Fade a={L(2)} b={L(4)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22 }}>
          <div style={fadeUp(f, L(2, 0.1))}><Tex tex="100=" size={80} /></div>
          {[81, 9, 9, 1].map((v, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
              {i > 0 && <Tex tex="+" size={60} />}
              <div style={{ width: 110, height: 110, borderRadius: '50%', background: G3, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(2, 0.2 + i * 0.12)) }}>{v}</div>
            </div>
          ))}
        </div>
        <Tag x={0} y={585} center start={L(2, 0.6)} color={G3} size={52}>four coins</Tag>
      </Fade>
      <Fade a={L(3)} b={L(4)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 710, display: 'flex', justifyContent: 'center', gap: 60 }}>
          <div style={fadeUp(f, L(3, 0.1))}><Tex tex={`${FL('n', '3')}:\\ +3`} size={56} color={G3} /></div>
          <div style={fadeUp(f, L(3, 0.4))}><Tex tex={`${FL('n', '9')}:\\ +1`} size={56} color={G3} /></div>
          <div style={fadeUp(f, L(3, 0.7))}><Tex tex="3+1=4" size={56} color={G3} /></div>
        </div>
      </Fade>

      {/* L5: formula per coin */}
      <Fade a={L(4)} b={L(5)}>
        <Eq x={0} y={470} center start={L(4, 0.1)} size={80} tex="(9-1)\div2=4" color={G3} />
        <Tag x={0} y={640} center start={L(4, 0.6)} color={C.muted} size={48}>each coin: (value − 1) ÷ 2</Tag>
      </Fade>
      {/* L6: n - 2F */}
      <Fade a={L(5)} b={L(6)}>
        <Eq x={0} y={410} center start={L(5, 0.1)} size={70} tex="F=(n-\text{coins})\div2" />
        <Eq x={0} y={570} center start={L(5, 0.55)} size={70} tex="n-2F=\text{coins}" />
        <div style={{ position: 'absolute', left: 960 - 310, top: 550, width: 620, height: 110, border: `6px solid ${OK}`, borderRadius: 22, opacity: ease(f, L(5, 0.75), 12) }} />
      </Fade>
      {/* L7: two coins */}
      <Fade a={L(6)} b={L(7)}>
        <Card x={140} y={430} w={760} h={180} start={L(6, 0.05)} border={G3}>
          <div style={{ fontSize: 48, fontWeight: 900 }}>same coin twice: <span style={{ color: G3 }}>4</span></div>
        </Card>
        <Card x={1020} y={430} w={760} h={180} start={L(6, 0.35)} border={PUR}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <div style={{ fontSize: 48, fontWeight: 900 }}>different: <Tex tex="10-1" size={56} color={PUR} /></div>
            <div style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>(108 too big)</div>
          </div>
        </Card>
        <Eq x={0} y={650} center start={L(6, 0.75)} size={90} color={OK} tex="4+9=13" />
      </Fade>
      <Fade a={L(7)}>
        <Card x={130} y={470} w={1660} h={130} start={L(7, 0.25)} border={PUR} fill="#fff">
          <div style={{ fontSize: 48, fontWeight: 900, color: PUR }}>prime + factorial → coins of that prime (base 3)</div>
        </Card>
      </Fade>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows: { letter: string; value: string; tex: string }[] = [
    { letter: 'A', value: '4', tex: '2,\\ 6,\\ 18,\\ 54\\ \\text{only}' },
    { letter: 'B', value: '9', tex: '\\text{only the different pairs}' },
    { letter: 'C', value: '12', tex: '13-1:\\ \\text{missed }n=2=1+1' },
    { letter: 'E', value: '14', tex: '13+1:\\ \\text{kept }81+27=108>100' },
  ];
  return (
    <>
      {rows.map((r, i) => {
        const y = 120 + i * 160;
        return (
          <div key={r.letter} style={{ position: 'absolute', left: 100, top: y, width: 1720, height: 135, background: 'rgba(239,67,67,0.07)', borderRadius: 28, border: `6px solid ${RED}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', padding: '0 40px', gap: 36, whiteSpace: 'nowrap', ...fadeUp(f, L(i, 0.05)) }}>
            <div style={{ fontSize: 42, fontWeight: 800, color: C.muted, width: 44 }}>{r.letter}</div>
            <div style={{ fontSize: 76, fontWeight: 900, color: RED, width: 130 }}>{r.value}</div>
            <div style={{ opacity: ease(f, L(i, 0.3), 12) }}>
              <Tex tex={r.tex} size={56} color={RED} />
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------- Scene: variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Pill x={120} y={135} color={PUR} style={fadeUp(f, L(0, 0.05))}>
        Your turn!
      </Pill>
      <Qcard style={{ top: 250, height: 330, display: 'flex', alignItems: 'center', gap: 70, whiteSpace: 'nowrap', ...fadeUp(f, L(0, 0.15)) }}>
        <Mark on={L(0, 0.5)}>
          <Tex tex="\dfrac{(2n)!}{(n!)^2}" size={96} />
        </Mark>
        <div>
          <Tex tex="1\le n\le100" size={56} />
          <div style={{ marginTop: 14 }}>
            <Mark on={L(1, 0.3)}>
              <Tex tex="4=\text{largest power of 2 dividing it?}" size={52} />
            </Mark>
          </div>
        </div>
      </Qcard>
    </>
  );
};

// ---------- Scene: variant-answer ----------

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = L(3, 0.93);
  const vals = [1, 2, 4, 8, 16, 32, 64];
  return (
    <>
      <Eq x={110} y={135} start={L(0, 0.15)} size={64} tex="(n+F)-2F=n-F" />
      <Tag x={110} y={250} start={L(0, 0.5)} color={C.muted} size={46}>F = twos in n!</Tag>
      {vals.map((v, i) => (
        <Coin key={v} x={190 + i * 225} y={380} d={130} v={String(v)} start={L(1, 0.1 + i * 0.1)} size={v > 9 ? 52 : 60} />
      ))}
      <Tag x={0} y={530} center start={L(1, 0.7)} color={G3} size={50}>at most one of each coin</Tag>
      <Eq x={110} y={610} start={L(2, 0.15)} size={64} tex="4=2\times2\ \Rightarrow\ \text{two different coins}" />
      <Parts x={110} y={730} size={64} gap={0} parts={[[L(3, 0.1), '(7\\times6)\\div2', PUR], [L(3, 0.88), '{}=21', PUR]]} />
      <Eq x={1000} y={735} start={L(3, 0.5)} size={56} color={OK} tex="64+32=96\le100\ \checkmark" />
      <Answer x={1300} y={215} value="21" chime={CHIME} start={done} />
      <Confetti x={1300} y={215} start={done} seed={13} />
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fade a={0} b={L(1)}>
        <Text x={160} y={130} w={800} size={44} color={C.primary} weight={900} style={fadeUp(f, 4)}>The big idea</Text>
        <Card x={160} y={230} w={1600} h={170} start={L(0, 0.2)} border={PUR} fill="rgba(123,97,255,0.08)">
          <div style={{ fontSize: 54, fontWeight: 900, color: PUR }}>keep dividing n by 3, add the remainders</div>
        </Card>
        <Eq x={0} y={470} center start={L(0, 0.6)} size={72} color={G3} tex={`\\text{sum}=\\text{threes in }${FRAC}`} />
      </Fade>
      <SignOff start={L(1, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(`${FRAC}`, true, 5, 'How many whole numbers n from 1 to 100?'),
  'sol1-count': SolCount,
  'sol1-top': SolTop,
  'sol1-ten': SolTen,
  'sol1-split': SolSplit,
  'sol1-hundred': SolHundred,
  'sol1-list': SolList,
  'sol1-reveal': Reveal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('\\dfrac{(2n)!}{(n!)^2}', false, 5, 'How many whole numbers n from 1 to 100?'),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two factorial cards on a balance, piles of 3s with question marks. No counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['30! vs', <span key="b" style={{ color: C.violet }}>(10!)<sup style={{ fontSize: 60 }}>3</sup>?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ display: 'flex', gap: 24 }}>
        <div style={{ background: C.card, borderRadius: 28, padding: '10px 26px', boxShadow: '0 8px 24px rgba(30,40,80,0.10)', border: `6px solid ${G3}` }}>
          <Tex tex="30!" size={84} />
        </div>
        <div style={{ background: C.card, borderRadius: 28, padding: '10px 26px', boxShadow: '0 8px 24px rgba(30,40,80,0.10)', border: `6px solid ${G3}` }}>
          <Tex tex="(10!)^3" size={84} />
        </div>
      </div>
      <Scale w={600} chips={5} q />
    </div>
  </ThumbFrame>
);

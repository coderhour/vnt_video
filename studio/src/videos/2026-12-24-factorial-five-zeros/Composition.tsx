import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-12-24-factorial-five-zeros';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // works, fives
const VIO = C.violet; // cards, variant
const RED = C.red; // fails, traps
const BLU = C.blue;
const CHOICES = ['0', '1', '4', '5', '6'];

// ---------- helpers ----------

const Fade: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (b === undefined ? 1 : fadeTo(f, b, 0, 12));
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Tex that fades up at `start`; `center` spans the frame. */
const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; center?: boolean }> = ({ x = 0, y, tex, start, size = 56, color, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, top: y, display: 'flex', justifyContent: center ? 'center' : 'flex-start', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color ?? C.ink} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number; center?: boolean }> = ({ x, y, start, color, children, size = 44, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', textAlign: center ? 'center' : 'left', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number }> = ({ x, y, start, color, children, size = 44 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; border?: string; fill?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, border = 'transparent', fill = C.card, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: fill, borderRadius: 28, border: `6px solid ${border}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

/** A coin marked 5 that drops in at `start`. */
const Coin: React.FC<{ x: number; y: number; start: number; size?: number; color?: string }> = ({ x, y, start, size = 54, color = GRN }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y - (1 - Math.min(1, p)) * 80, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', border: '4px solid rgba(255,255,255,0.7)', boxShadow: '0 4px 10px rgba(30,40,80,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, opacity: ease(f, start, 4) }}>
      5
    </div>
  );
};

/** A number tile. */
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; label: React.ReactNode; fill?: string; ink?: string; border?: string; start?: number; size?: number; dashed?: boolean }> = ({ x, y, w = 110, h = 90, label, fill = C.card, ink = C.ink, border = 'transparent', start = 0, size = 48, dashed }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 20, background: fill, border: `5px ${dashed ? 'dashed' : 'solid'} ${border}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: ink, ...fadeUp(f, start) }}>
      {label}
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; size?: number; start: number }> = ({ x, y, size = 70, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: p }} width={size} height={size} viewBox="0 0 70 70">
      <path d="M10 10 L60 60 M60 10 L10 60" stroke={RED} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

/** "zeros at the end" counter card. */
const Counter: React.FC<{ x: number; y: number; value: number; bump: number }> = ({ x, y, value, bump }) => {
  const f = useCurrentFrame();
  const s = 1 + 0.12 * Math.max(0, 1 - (f - bump) / 12) * (f >= bump ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 340, height: 300, background: C.card, borderRadius: 32, border: `6px solid ${GRN}`, boxShadow: '0 8px 24px rgba(30,40,80,0.08)', textAlign: 'center' }}>
      <div style={{ fontSize: 38, fontWeight: 800, color: C.muted, marginTop: 24 }}>zeros at the end</div>
      <div style={{ fontSize: 170, fontWeight: 900, color: GRN, lineHeight: 1.1, transform: `scale(${s})` }}>{value}</div>
    </div>
  );
};

const QUESTION = (
  <>
    <div style={{ whiteSpace: 'nowrap' }}>
      Here <Tex tex="n!=1\times2\times3\times\cdots\times n" size={56} />.
    </div>
    <div style={{ whiteSpace: 'nowrap' }}>
      How many positive integers <Tex tex="n" size={56} /> make <Tex tex="n!" size={56} /> end in exactly 5 zeros?
    </div>
  </>
);

// ---------- Scene: intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const digits = ['7', '3', '9', '1', '4', '2'];
  return (
    <>
      <Text x={960} y={190} w={1500} size={72} weight={900} align="center" style={fadeUp(f, 4)}>
        How many <Tex tex="n!" size={84} /> end like this?
      </Text>
      {digits.map((d, i) => (
        <Tile key={i} x={170 + i * 132} y={400} w={120} h={150} label={d} fill="#e6e8ef" ink={C.muted} size={84} start={8 + i * 3} />
      ))}
      {range(5).map((i) => (
        <Tile key={i} x={170 + (6 + i) * 132} y={400} w={120} h={150} label="0" fill={GRN} ink="#fff" size={84} start={at(scene, 0, 0.3) + i * 5} />
      ))}
    </>
  );
};

// ---------- Scene: question ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={100} y={130} color={VIO} style={{ ...fadeUp(f, 0), fontSize: 38 }}>
        Question
      </Pill>
      <div style={{ position: 'absolute', left: 100, top: 210, width: 1720, background: C.card, borderRadius: 32, padding: '30px 52px', fontSize: 52, fontWeight: 700, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', lineHeight: 1.6, ...fadeUp(f, 4) }}>
        <div style={{ whiteSpace: 'nowrap' }}>
          Here{' '}
          <Mark on={at(scene, 1, 0.3)}>
            <Tex tex="n!=1\times2\times3\times\cdots\times n" size={56} />
          </Mark>
          .
        </div>
        <div style={{ whiteSpace: 'nowrap' }}>
          How many positive integers <Tex tex="n" size={56} /> make <Tex tex="n!" size={56} /> end in{' '}
          <Mark on={at(scene, 2, 0.45)}>exactly 5 zeros</Mark>?
        </div>
      </div>
      <Choices x={170} y={600} items={CHOICES.map((c) => <Tex key={c} tex={c} size={56} />)} start={(i) => at(scene, 3, 0.1 + i * 0.12)} />
    </>
  );
};

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0.1);
  const l2 = at(scene, 2, 0.1);
  return (
    <>
      <Eq center y={170} size={84} start={at(scene, 0, 0.3)} tex="5!=1\times2\times3\times4\times5=120" />
      <Fade a={l1}>
        <Eq center y={360} size={150} start={l1} tex="12{\color{#0cc281}0}" />
        <Chip x={1160} y={400} start={at(scene, 1, 0.4)} color={GRN} size={56}>1 zero</Chip>
      </Fade>
      <Fade a={l2}>
        <Card x={360} y={640} w={1200} h={120} start={l2} border={VIO}>
          <div style={{ fontSize: 54, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>
            how many <Tex tex="n" size={58} />? exactly 5 zeros
          </div>
        </Card>
      </Fade>
    </>
  );
};

// ---------- pauses ----------

const makePause = (withChoices: boolean, body: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1720, background: C.card, borderRadius: 32, padding: '14px 44px', fontSize: 48, fontWeight: 700, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', lineHeight: 1.35, ...fadeUp(f, 4) }}>{body}</div>
      {withChoices && <Choices x={100} y={600} items={CHOICES.map((c) => <Tex key={c} tex={c} size={56} />)} start={() => 8} />}
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </>
  );
};

// ---------- Scene: sol1-fives ----------

const Fives: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fade a={2} b={L(1)}>
        <Eq center y={250} size={100} start={L(0, 0.2)} tex="{\color{#0cc281}0}\ \leftarrow\ 10=2\times{\color{#0cc281}5}" />
        <Tag x={0} center y={470} start={L(0, 0.55)} color={C.amber} size={52}>a zero at the end comes from a ten</Tag>
      </Fade>
      <Fade a={L(1)} b={L(2)}>
        <Text x={150} y={250} w={300} size={52} weight={900} color={BLU} style={fadeUp(f, L(1, 0.05))}>twos</Text>
        <Text x={150} y={400} w={300} size={52} weight={900} color={GRN} style={fadeUp(f, L(1, 0.05))}>fives</Text>
        {range(18).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 420 + i * 44, top: 250, width: 30, height: 64, borderRadius: 8, background: BLU, opacity: ease(f, L(1, 0.1) + i * 1.5, 6) }} />
        ))}
        {range(4).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 420 + i * 44, top: 400, width: 30, height: 64, borderRadius: 8, background: GRN, opacity: ease(f, L(1, 0.4) + i * 3, 6) }} />
        ))}
        <Tag x={0} center y={600} start={L(1, 0.7)} color={C.muted} size={46}>plenty of twos, a few fives</Tag>
      </Fade>
      <Fade a={L(2)}>
        <Coin x={440} y={290} size={150} start={L(2, 0.15)} />
        <Eq x={680} y={300} size={110} start={L(2, 0.3)} tex="\to" />
        <Tile x={900} y={270} w={170} h={190} label="0" fill={GRN} ink="#fff" size={130} start={L(2, 0.4)} />
        <Tag x={0} center y={560} start={L(2, 0.6)} color={GRN} size={56}>one 5 = one zero</Tag>
      </Fade>
    </>
  );
};

// ---------- Scene: sol1-grow ----------

const TX = (n: number) => 100 + ((n - 1) % 10) * 124;
const TY = (n: number) => 150 + Math.floor((n - 1) / 10) * 110;

const Grow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const coinT: Record<number, number> = { 5: L(1, 0.1), 10: L(1, 0.3), 15: L(1, 0.5), 20: L(1, 0.7) };
  const t25 = L(3, 0.35);
  const hop = L(4, 0.3);
  const count = Object.values(coinT).filter((t) => f >= t + 6).length + (f >= hop ? 2 : 0);
  const bump = Math.max(...Object.values(coinT).filter((t) => f >= t + 6), f >= hop ? hop : 0, 0);
  return (
    <>
      {range(30).map((i) => {
        const n = i + 1;
        const has = n in coinT && f >= coinT[n];
        const is25 = n === 25 && f >= L(3);
        return (
          <Tile key={n} x={TX(n)} y={TY(n)} label={n} start={i * 0.6}
            fill={has ? 'rgba(12,194,129,0.16)' : is25 ? C.violetSoft : C.card}
            border={has ? GRN : is25 ? VIO : n >= 21 && n <= 24 && f >= L(2) ? C.line : 'transparent'}
            ink={has ? GRN : is25 ? VIO : C.ink} />
        );
      })}
      {[5, 10, 15, 20].map((n) => <Coin key={n} x={TX(n) + 64} y={TY(n) - 24} start={coinT[n]} />)}
      <Coin x={TX(25) + 20} y={TY(25) - 24} start={t25} />
      <Coin x={TX(25) + 70} y={TY(25) - 24} start={t25 + 14} />
      <Counter x={1480} y={150} value={count} bump={bump} />
      <Fade a={0} b={L(1)}>
        <Tag x={100} y={540} start={L(0, 0.55)} color={C.muted} size={52}>1 to 4: no five yet</Tag>
      </Fade>
      <Fade a={L(2)} b={L(3)}>
        <Tag x={100} y={540} start={L(2, 0.5)} color={C.muted} size={52}>21 to 24: no five, the count stays at 4</Tag>
      </Fade>
      <Fade a={L(3)}>
        <Eq x={100} y={530} size={84} color={VIO} start={L(3, 0.3)} tex="25=5\times5" />
      </Fade>
      <Fade a={L(4)}>
        <Eq x={100} y={680} size={96} color={GRN} start={hop} tex="4+2=6" />
      </Fade>
    </>
  );
};

// ---------- Scene: sol1-count ----------

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = L(3, 0.9);
  const hop = L(4, 0.4);
  const hopP = ease(f, hop, 24);
  const dialX = (v: number) => 260 + (v - 3) * 270;
  return (
    <>
      <Fade a={0} b={L(1)}>
        <div style={{ position: 'absolute', left: 660, top: 200, width: 440, height: 400, borderRadius: '40px 40px 90px 90px', border: `10px solid ${C.muted}`, background: 'rgba(255,255,255,0.7)' }} />
        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => (
          <Coin key={i} x={730 + a * 150} y={400 + b * 90} size={110} start={L(0, 0.15 + i * 0.1)} />
        ))}
        <Tag x={0} center y={650} start={L(0, 0.5)} color={C.muted} size={52}>the coins stay in the jar</Tag>
      </Fade>
      <Fade a={L(1)} b={L(4)}>
        <div style={{ position: 'absolute', left: 150, top: 380, width: 680, height: 90, borderRadius: 24, background: GRN, opacity: 0.9, ...fadeUp(f, L(1, 0.2)) }} />
        <div style={{ position: 'absolute', left: 870, top: 380, width: 780, height: 90, borderRadius: 24, background: VIO, opacity: 0.9, ...fadeUp(f, L(1, 0.6)) }} />
        <Tag x={150} y={490} start={L(1, 0.25)} color={GRN} size={46}>up to 24: at most 4</Tag>
        <Tag x={870} y={490} start={L(1, 0.65)} color={VIO} size={46}>from 25: at least 6</Tag>
        <Card x={540} y={620} w={760} h={120} start={L(2, 0.1)} border={VIO}>
          <div style={{ fontSize: 56, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>
            exactly 5: {f >= L(3, 0.6) ? <span style={{ color: GRN }}>0</span> : '?'}
          </div>
        </Card>
      </Fade>
      <Fade a={L(4)}>
        {[3, 4, 5, 6, 7].map((v) => (
          <div key={v} style={{ position: 'absolute', left: dialX(v), top: 480, width: 190, height: 190, borderRadius: '50%', background: v === 5 ? 'transparent' : C.card, border: `${v === 5 ? 8 : 0}px dashed ${C.muted}`, boxShadow: v === 5 ? 'none' : '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: v === 5 ? C.muted : C.ink, ...fadeUp(f, L(4, 0.05)) }}>
            {v}
          </div>
        ))}
        <div style={{ position: 'absolute', left: dialX(4) + (dialX(6) - dialX(4)) * hopP, top: 480 - Math.sin(Math.PI * hopP) * 120, width: 190, height: 190, boxSizing: 'border-box', borderRadius: '50%', border: `12px solid ${GRN}`, opacity: ease(f, L(4, 0.05), 8) }} />
        <Tag x={0} center y={720} start={hop + 20} color={C.muted} size={48}>it jumps over 5</Tag>
      </Fade>
      <Answer x={1580} y={230} value="A" start={done} chime={CHIME} />
      <Confetti x={1580} y={230} start={done} seed={7} />
    </>
  );
};

// ---------- Scene: sol2 ----------

const FL = (a: string, b: string) => `\\left\\lfloor\\dfrac{${a}}{${b}}\\right\\rfloor`;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fade a={0} b={L(5)}>
        <Eq x={110} y={150} size={60} start={L(0, 0.1)} tex={`\\text{zeros}=\\ {\\color{#0cc281}${FL('n', '5')}}`} />
        <Eq x={760} y={150} size={60} start={L(1, 0.15)} color={VIO} tex={`+\\ ${FL('n', '25')}`} />
        <Tag x={110} y={300} start={L(0, 0.6)} color={GRN} size={48}>the multiples of 5</Tag>
        <Tag x={1300} y={170} start={L(0, 0.35)} color={C.muted} size={48}><Tex tex="\lfloor\ \rfloor" size={52} /> = round down</Tag>
        <Tag x={760} y={300} start={L(1, 0.6)} color={VIO} size={48}>an extra five from each multiple of 25</Tag>
        <Eq x={110} y={400} size={64} start={L(2, 0.3)} tex={`n<25:\\quad\\le 4+0`} />
        <Eq x={110} y={520} size={64} start={L(3, 0.3)} tex={`n\\ge25:\\quad\\ge 5+1`} />
        <Eq x={734} y={520} size={64} start={L(4, 0.1)} color={RED} tex="=6" />
        <div style={{ position: 'absolute', left: 520, top: 628, width: 100, height: 100, borderRadius: '50%', border: `6px solid ${C.muted}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, L(4, 0.2), 8) }}>5</div>
        <Cross x={640} y={643} size={70} start={L(4, 0.5)} />
      </Fade>
      <Fade a={L(5)}>
        <Card x={170} y={190} w={560} h={140} start={L(5, 0.1)} border={VIO}>
          <div style={{ fontSize: 60, fontWeight: 900, color: VIO }}>When? Big <Tex tex="n" size={64} /></div>
        </Card>
        <Eq x={170} y={450} size={64} start={L(5, 0.5)} tex={`\\text{from }125\\text{ on: }+\\ ${FL('n', '125')}`} />
      </Fade>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const Head: React.FC<{ letter: string; value: string; start: number; color?: string }> = ({ letter, value, start, color = RED }) => (
    <Card x={110} y={150} w={330} h={120} start={start} border={color}>
      <div style={{ fontSize: 56, fontWeight: 900, color, whiteSpace: 'nowrap' }}>
        <span style={{ color: C.muted, fontSize: 40 }}>{letter}</span> {value}
      </div>
    </Card>
  );
  return (
    <>
      <Fade a={0} b={L(1)}>
        <Head letter="C" value="4" start={4} />
        <Eq x={560} y={160} size={84} start={L(0, 0.3)} tex="24!\to4\text{ zeros}" />
        <Tag x={110} y={380} start={L(0, 0.6)} color={C.muted} size={52}>a zero count, not how many n</Tag>
      </Fade>
      <Fade a={L(1)} b={L(2)}>
        <Head letter="E" value="6" start={L(1)} />
        <Eq x={560} y={160} size={84} start={L(1, 0.3)} tex="25!\to6\text{ zeros}" />
        <Tag x={110} y={380} start={L(1, 0.6)} color={C.muted} size={52}>again a zero count</Tag>
      </Fade>
      <Fade a={L(2)} b={L(4)}>
        <Head letter="D" value="5" start={L(2)} />
        <Tile x={560} y={150} w={140} h={120} label="25" fill={C.violetSoft} ink={VIO} border={VIO} start={L(2, 0.1)} size={60} />
        <Coin x={600} y={118} size={64} start={L(2, 0.3)} />
        <Tag x={740} y={170} start={L(2, 0.4)} color={RED} size={44}>one coin only (wrong)</Tag>
        <Chip x={1360} y={160} start={L(2, 0.6)} color={RED} size={50}>5 zeros?</Chip>
        {range(5).map((i) => (
          <Tile key={i} x={330 + i * 250} y={400} w={200} h={120} label={25 + i} fill={C.card} border={RED} start={L(3, 0.05 + i * 0.05)} size={64} />
        ))}
        <Tag x={0} center y={560} start={L(3, 0.25)} color={RED} size={52}>25 to 29: 5 values</Tag>
        <Coin x={520} y={650} size={64} start={L(3, 0.7)} color={VIO} />
        <Tag x={620} y={660} start={L(3, 0.72)} color={VIO} size={44}>but 25 brings a second coin!</Tag>
      </Fade>
      <Fade a={L(4)}>
        <Head letter="B" value="1" start={L(4)} />
        <Eq x={560} y={160} size={70} start={L(4, 0.3)} color={RED} tex="\text{each zero count}\to\text{one }n" />
        <Fade a={L(5)}>
          <Card x={170} y={400} w={1400} h={150} start={L(5, 0.1)} border={GRN}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>
              <Tex tex="4\text{ zeros}\to" size={60} color={GRN} />
              {range(5).map((i) => <span key={i} style={{ background: GRN, color: '#fff', borderRadius: 16, padding: '0 14px' }}>{20 + i}</span>)}
            </div>
          </Card>
          <Card x={170} y={600} w={1400} h={140} start={L(5, 0.5)} border={C.muted} fill="rgba(138,145,160,0.08)">
            <div style={{ fontSize: 52, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap' }}>
              <Tex tex="5\text{ zeros}\to" size={60} color={C.muted} /> <span style={{ border: `5px dashed ${C.muted}`, borderRadius: 16, padding: '0 40px' }}>empty</span>
            </div>
          </Card>
        </Fade>
      </Fade>
    </>
  );
};

// ---------- Scene: variant ----------

const VARIANT_BODY = (
  <>
    <div style={{ whiteSpace: 'nowrap' }}>
      How many positive integers <Tex tex="n" size={52} /> make <Tex tex="n!" size={52} /> end
    </div>
    <div style={{ whiteSpace: 'nowrap' }}>
      in <span style={{ color: VIO, fontWeight: 900 }}>16, 17, or 18</span> zeros?
    </div>
  </>
);

// ---------- Scene: variant-answer ----------

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = L(6, 0.9);
  const ns = range(12).map((i) => 69 + i);
  const cnt = (n: number) => (n === 69 ? 15 : n <= 74 ? 16 : n <= 79 ? 18 : 19);
  const colX = (n: number) => 90 + (n - 69) * 144;
  const show = (n: number) => (n <= 74 ? L(2, 0.05 + (n - 69) * 0.05) : n === 75 ? L(3, 0.1) : n <= 79 ? L(4, 0.05 + (n - 76) * 0.04) : L(4, 0.5));
  return (
    <>
      <Fade a={2} b={L(2)}>
        <Eq x={110} y={190} size={84} start={L(0, 0.1)} tex="70\div5=14" />
        <Tile x={810} y={190} w={130} h={110} label="25" fill={C.violetSoft} ink={VIO} border={VIO} start={L(0, 0.5)} size={56} />
        <Tile x={1130} y={190} w={130} h={110} label="50" fill={C.violetSoft} ink={VIO} border={VIO} start={L(0, 0.7)} size={56} />
        <Coin x={870} y={160} size={64} start={L(0, 0.55)} color={VIO} />
        <Coin x={1190} y={160} size={64} start={L(0, 0.75)} color={VIO} />
        <Tag x={810} y={330} start={L(0, 0.8)} color={VIO} size={44}>an extra five at each</Tag>
        <Eq x={110} y={440} size={96} color={GRN} start={L(1, 0.1)} tex="14+2=16" />
        <Eq x={110} y={620} size={72} color={C.muted} start={L(1, 0.55)} tex="69:\ 13+2=15" />
      </Fade>
      <Fade a={L(2)}>
        {ns.map((n) => (
          <div key={n}>
            <Tile x={colX(n)} y={170} w={128} h={96} label={n} size={52} start={show(n) - 6} fill={n >= 75 && n <= 79 ? C.violetSoft : n >= 70 && n <= 74 ? 'rgba(12,194,129,0.16)' : C.card} ink={n >= 75 && n <= 79 ? VIO : n >= 70 && n <= 74 ? GRN : C.ink} />
            <Tile x={colX(n)} y={290} w={128} h={86} label={cnt(n)} size={54} start={show(n)} fill="transparent" ink={C.muted} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: colX(70), top: 420, width: 5 * 144 - 16, height: 22, borderRadius: 11, background: GRN, ...fadeUp(f, L(2, 0.6)) }} />
        <Tag x={colX(70) + 120} y={455} start={L(2, 0.65)} color={GRN} size={50}>5 values</Tag>
        <div style={{ position: 'absolute', left: colX(75), top: 420, width: 5 * 144 - 16, height: 22, borderRadius: 11, background: VIO, ...fadeUp(f, L(4, 0.15)) }} />
        <Tag x={colX(75) + 120} y={455} start={L(4, 0.2)} color={VIO} size={50}>5 values</Tag>
        <Tag x={colX(72)} y={540} start={L(3, 0.55)} color={RED} size={46}>no 17: it jumps from 16 to 18</Tag>
        <Eq center y={640} size={110} start={L(5, 0.1)} tex={done > f ? '5+5=\\,?' : '5+5=\\,10'} color={done > f ? C.ink : GRN} />
      </Fade>
      <Answer x={1620} y={700} value="10" start={done} chime={CHIME} />
      <Confetti x={1620} y={700} start={done} seed={11} />
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fade a={0} b={L(1)}>
        <Text x={960} y={190} w={1200} size={48} color={GRN} weight={900} align="center">The big idea</Text>
        <Card x={260} y={310} w={1400} h={190} start={L(0, 0.15)} border={GRN}>
          <div style={{ fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>the zero count goes <span style={{ color: GRN }}>up</span> only at multiples of 5</div>
        </Card>
      </Fade>
      <Fade a={L(1)} b={L(2)}>
        <Card x={260} y={310} w={1400} h={190} start={L(1, 0.15)} border={VIO}>
          <div style={{ fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>multiples of 25 jump by <span style={{ color: VIO }}>2 or more</span></div>
        </Card>
        <Tag x={0} center y={580} start={L(1, 0.6)} color={C.muted} size={52}>so check your target is really hit</Tag>
      </Fade>
      <SignOff start={L(2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(true, QUESTION),
  'sol1-fives': Fives,
  'sol1-grow': Grow,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: ({ scene }) => {
    const f = useCurrentFrame();
    return <div style={{ position: 'absolute', left: 100, top: 230, width: 1500, background: C.card, borderRadius: 32, padding: '26px 44px', fontSize: 52, fontWeight: 700, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', lineHeight: 1.6, ...fadeUp(f, at(scene, 0, 0.1)) }}>{VARIANT_BODY}</div>;
  },
  try2: makePause(false, VARIANT_BODY),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a long number ending in five zeros, no count, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How many', 'look like', <span key="t" style={{ color: RED }}>this?</span>]}>
    <svg viewBox="0 0 640 400" style={{ width: '100%' }}>
      {['7', '3', '9'].map((d, i) => (
        <g key={i}>
          <rect x={i * 74 + 24} y={100} width={68} height={200} rx={16} fill="#e6e8ef" />
          <text x={i * 74 + 58} y={230} fontSize={110} fontWeight={900} textAnchor="middle" fill={C.muted}>{d}</text>
        </g>
      ))}
      {range(5).map((i) => (
        <g key={i}>
          <rect x={(3 + i) * 74 + 24} y={100} width={68} height={200} rx={16} fill={GRN} />
          <text x={(3 + i) * 74 + 58} y={230} fontSize={110} fontWeight={900} textAnchor="middle" fill="#fff">0</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

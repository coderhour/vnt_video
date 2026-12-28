import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import type { Timeline } from '../../lib/Explainer';
import WORDS from './words.json';

export const SLUG = '2026-12-28-square-plus-one-neighbors-gcd';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // A = n^2+1
const BLU = '#0ea5e9'; // B = (n+1)^2+1
const VIO = C.violet; // the gap 2n+1
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;
const T = String.raw;

const col = (c: string, t: string) => T`{\color{${c}}${t}}`;
const cA = (t: string) => col(GRN, t);
const cB = (t: string) => col(BLU, t);
const cG = (t: string) => col(VIO, t);
const cR = (t: string) => col(RED, t);
const cOK = (t: string) => col(OK, t);

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 60, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
/** A maths row that fades in at the first step's frame; later steps swap the tex in place. */
const TS: React.FC<{ x: number; y: number; steps: [number, string][]; size?: number; color?: string; center?: boolean; out?: number }> = ({ x, y, steps, size = 60, color = INK, center, out }) => {
  const f = useCurrentFrame();
  let cur = steps[0][1];
  for (const [t, tex] of steps) if (f >= t) cur = tex;
  return (
    <H t={steps[0][0]} out={out}>
      <Tx x={x} y={y} tex={cur} size={size} color={color} center={center} />
    </H>
  );
};
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 50, w, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined, textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number; center?: boolean }> = ({ x, y, w, children, border, size = 50, t = 0, out, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '18px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; size?: number; out?: number }> = ({ x, y, ok, t, size, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y }}>
      <Mk ok={ok} size={size} />
    </div>
  </H>
);
const Pill: React.FC<{ x: number; y: number; t: number; color: string; size?: number; children: React.ReactNode; out?: number }> = ({ x, y, t, color, size = 52, children, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '2px 40px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
/** Boxed expression card. */
const Box: React.FC<{ x: number; y: number; tex: string; color: string; size?: number; t?: number; glow?: number }> = ({ x, y, tex, color, size = 84, t = 0, glow }) => {
  const f = useCurrentFrame();
  const g = glow === undefined ? 0 : ease(f, glow, 12);
  const ps = glow === undefined ? 1 : 1 + 0.07 * pulse(f, glow, 26);
  return (
    <H t={t}>
      <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${ps})`, transformOrigin: 'left center', background: C.card, border: `7px solid ${color}`, borderRadius: 26, padding: '8px 40px', whiteSpace: 'nowrap', boxShadow: `0 0 ${46 * g}px ${color}88, 0 8px 30px rgba(30,40,80,0.08)` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </H>
  );
};

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (words.json); skip = which word of the phrase, nth = which match. Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const mkw = (scene: Scene) => (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(scene, i, phrase, skip, off, nth);

// ---------- choices ----------
const CH = [10, 19, 20, 21, 40];
const CW = 280;
const CG = 24;
const ChoiceRow: React.FC<{ x: number; y: number; cw?: number; size?: number; hl?: number[]; reds?: Record<number, number>; glow?: [number, number] }> = ({ x, y, cw = CW, size = 64, hl, reds = {}, glow }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: CG }}>
      {CH.map((c, i) => {
        const rd = reds[i] !== undefined ? ease(f, reds[i], 10) : 0;
        const gl = glow && glow[0] === i ? ease(f, glow[1], 14) : 0;
        const rd2 = hl ? ease(f, hl[i], 8) * (1 - ease(f, hl[i] + 50, 10)) : 0; // "being read" highlight
        return (
          <div key={i} style={{ position: 'relative', width: cw, boxSizing: 'border-box', textAlign: 'center', background: gl > 0 ? `rgba(33,196,93,${0.18 + 0.4 * gl})` : rd > 0 ? `rgba(239,67,67,${0.1 * rd})` : rd2 > 0 ? `rgba(245,159,10,${0.18 * rd2})` : C.card, border: gl > 0 ? `5px solid ${OK}` : rd > 0 ? `5px solid ${RED}` : rd2 > 0 ? `5px solid ${AMB}` : '5px solid transparent', borderRadius: 26, padding: `${size * 0.16}px 0`, fontSize: size, fontWeight: 800, boxShadow: gl > 0 ? `0 0 ${34 * gl}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: Math.max(48, size * 0.8), marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            <span style={{ opacity: 1 - 0.45 * rd }}>{c}</span>
            {rd > 0 && <div style={{ position: 'absolute', left: 24, right: 24, top: '50%', height: 7, borderRadius: 4, background: RED, transform: `scaleX(${rd})`, transformOrigin: 'left' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; nT?: number; exprT?: number; gcdT?: number }> = ({ x, y, w, size = 52, texSize = 84, nT = 1e6, exprT = 1e6, gcdT = 1e6 }) => {
  const f = useCurrentFrame();
  const on = f >= exprT;
  const e1 = on ? cA(T`n^2+1`) : T`n^2+1`;
  const e2 = on ? cB(T`(n+1)^2+1`) : T`(n+1)^2+1`;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div>
        For how many positive integers <i>n</i> with{' '}
        <Mark on={nT}>
          <Tex tex={T`1\le n\le 100`} size={size * 1.05} />
        </Mark>{' '}
        is
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 8, whiteSpace: 'nowrap' }}>
        <Mark on={gcdT}>
          <Tex tex={T`\gcd\big(\,${e1},\ ${e2}\,\big)>1\,?`} size={texSize} />
        </Mark>
      </div>
    </div>
  );
};

// ---------- sol1 furniture ----------
const DBadge: React.FC = () => (
  <div style={{ position: 'absolute', left: 1748, top: 112, width: 112, height: 112, borderRadius: '50%', background: C.card, border: `7px solid ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(245,159,10,0.3)' }}>
    <Tex tex={T`d`} size={72} color={AMB} />
  </div>
);
/** Left column of Solution 1: tiles A and B stay, and the "d divides…" list grows. */
const Left: React.FC<{ items?: [string, number][]; stamp?: number }> = ({ items = [], stamp }) => {
  const f = useCurrentFrame();
  const st = stamp === undefined ? 0 : ease(f, stamp, 12);
  const tile = (y: number, tex: string, c: string) => (
    <div style={{ position: 'absolute', left: 50, top: y, width: 540, height: 100, boxSizing: 'border-box', background: C.card, border: `6px solid ${st > 0 ? OK : c}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={52} color={c} />
      {st > 0 && (
        <div style={{ position: 'absolute', right: -14, top: -22, opacity: st, transform: `scale(${0.6 + 0.4 * st})` }}>
          <Mk ok size={56} />
        </div>
      )}
    </div>
  );
  return (
    <>
      {tile(130, T`A=n^2+1`, GRN)}
      {tile(245, T`B=(n+1)^2+1`, BLU)}
      {items.length > 0 && <div style={{ position: 'absolute', left: 60, top: 372, fontSize: 48, fontWeight: 900, color: C.muted }}>d divides…</div>}
      {items.map(([tex, t], i) => {
        const q = ease(f, t, 12);
        return (
          <div key={i} style={{ position: 'absolute', left: 50, top: 435 + i * 114, opacity: q, transform: `translateX(${(1 - q) * -30}px)`, background: 'rgba(245,159,10,0.14)', border: `5px solid ${AMB}`, borderRadius: 22, padding: '4px 34px', whiteSpace: 'nowrap' }}>
            <Tex tex={tex} size={56} />
          </div>
        );
      })}
    </>
  );
};
const L_GAP = T`d\mid 2n+1`;
const L_N2 = T`d\mid n-2`;
const L_5 = T`d\mid 5`;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const f = useCurrentFrame();
  const colX = [140, 1020];
  const arc = ease(f, w(0, 'share'), 16);
  const tile = (x: number, base: string, val: string, t: number, c: string) => (
    <div style={{ position: 'absolute', left: x, top: 150, width: 760, height: 150, boxSizing: 'border-box', background: C.card, border: `7px solid ${c}`, borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
      <Tex tex={base} size={92} />
      <span style={{ opacity: ease(f, t, 12), whiteSpace: 'nowrap' }}>
        <Tex tex={val} size={92} />
      </span>
    </div>
  );
  const frow = (x: number, pre: string, t: number, t5: number) => (
    <>
      <H t={t}>
        <div style={{ position: 'absolute', left: x + 40, top: 370, whiteSpace: 'nowrap' }}>
          <Tex tex={pre} size={88} />
        </div>
      </H>
      <H t={t5}>
        <div style={{ position: 'absolute', left: x + 40 + 470, top: 362, background: 'rgba(33,196,93,0.2)', border: `6px solid ${OK}`, borderRadius: 24, padding: '2px 26px', width: 150, boxSizing: 'border-box', textAlign: 'center' }}>
          <Tex tex={T`5`} size={88} color={OK} />
        </div>
      </H>
    </>
  );
  return (
    <>
      {tile(colX[0], T`7^2+1`, T`\,=\,50`, w(0, 'fifty'), GRN)}
      {tile(colX[1], T`8^2+1`, T`\,=\,65`, w(0, 'sixty'), BLU)}
      {frow(colX[0], T`50=10\times`, w(0, 'fifty', 0, 10), w(0, 'both'))}
      {frow(colX[1], T`65=13\times`, w(0, 'sixty', 0, 10), w(0, 'both'))}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M 735 485 Q 1165 660 1595 485" fill="none" stroke={OK} strokeWidth={10} strokeLinecap="round" strokeDasharray="1200" strokeDashoffset={1200 * (1 - arc)} />
      </svg>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const hl = [w(3, 'choice a'), w(3, 'choice b'), w(3, 'choice c'), w(3, 'choice d'), w(3, 'choice e')];
  return (
    <>
      <H t={0}>
        <QCard x={110} y={140} w={1700} nT={w(1, 'up to one hundred')} exprT={w(2, 'n squared')} gcdT={w(2, 'greater than one')} />
      </H>
      <H t={0}>
        <ChoiceRow x={212} y={560} size={64} hl={hl} />
      </H>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  return (
    <>
      <H t={w(0, 'the g c d', 0, -6)}>
        <div style={{ position: 'absolute', left: 100, top: 130, background: C.card, borderRadius: 28, padding: '14px 34px', whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <Mark on={w(0, 'bigger than one')}>
            <Tex tex={T`\gcd\big(\,${cA('n^2+1')},\ ${cB('(n+1)^2+1')}\,\big)>1`} size={68} />
          </Mark>
        </div>
      </H>
      <Pill x={1370} y={145} t={w(0, 'share a factor')} color={AMB} size={56}>share a factor</Pill>
      <H t={w(1, 'n equals one')}>
        <Tx x={150} y={330} tex={T`n=1:`} size={80} />
      </H>
      <H t={w(1, 'get two', 1)}>
        <Tx x={470} y={330} tex={cA(T`1^2+1=2`)} size={80} />
      </H>
      <H t={w(1, 'and five')}>
        <Tx x={1000} y={330} tex={cB(T`2^2+1=5`)} size={80} />
      </H>
      <H t={w(1, 'share nothing')}>
        <div style={{ position: 'absolute', left: 470, top: 470, display: 'flex', alignItems: 'center', gap: 30, whiteSpace: 'nowrap' }}>
          <Tex tex={T`\gcd(2,\,5)=1`} size={96} />
        </div>
      </H>
      <MkAt x={1280} y={485} ok={false} t={w(1, 'fails')} size={80} />
      <Tag x={470} y={630} t={w(1, 'fails')} size={56} color={RED}>n = 1 fails</Tag>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={150} w={1350} size={48} texSize={56} />
    <ChoiceRow x={70} y={510} cw={230} size={52} />
    <Countdown scene={scene} seconds={5} x={1645} y={540} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 70, top: 200, background: C.card, borderRadius: 32, padding: '26px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
      <div style={{ fontSize: 56, fontWeight: 800 }}>
        For how many integers <Tex tex={T`1\le n\le 200`} size={56} /> is
      </div>
      <Tex tex={T`\gcd\big(${cA('n^2+4')},\ ${cB('(n+1)^2+4')}\big)>1\,?`} size={62} />
    </div>
    <Countdown scene={scene} seconds={5} x={1645} y={540} tick={TICK} />
  </>
);

// ---------- sol1-rule ----------
const Sol1Rule: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Left />
      <DBadge />
      <H t={w(0, 'call the shared factor d')} out={s(1, 0)}>
        <Tag x={700} y={150} t={0} size={54} color={C.muted}>d = a factor shared by A and B</Tag>
      </H>
      <Card x={650} y={190} w={1050} size={56} t={w(1, 'if d')} border={AMB}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`d\mid a\ \text{and}\ d\mid b`} size={56} /></div>
        <div style={{ whiteSpace: 'nowrap', marginTop: 6 }}><Tex tex={T`\Rightarrow\ d\mid a-b`} size={56} /></div>
        <div style={{ whiteSpace: 'nowrap', marginTop: 6 }}><Tex tex={T`\Rightarrow\ d\mid k\cdot a\ \ (\text{any multiple})`} size={56} /></div>
      </Card>
      <TS x={660} y={530} steps={[[w(2, 'three divides'), T`3\mid 15,\ \ 3\mid 9`]]} size={64} />
      <TS x={660} y={615} steps={[[w(2, 'difference'), T`3\mid 15-9=6`]]} size={64} />
      <TS x={660} y={700} steps={[[w(2, 'thirty'), T`3\mid 2\cdot 15=30`]]} size={64} />
    </>
  );
};

// ---------- sol1-gap ----------
const Sol1Gap: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  return (
    <>
      <Left items={[[L_GAP, w(2, 'divides')]]} />
      <DBadge />
      <TS
        x={660}
        y={130}
        size={60}
        steps={[
          [w(0, 'first expand'), T`${cB('(n+1)^2+1')}=n^2+2n+1+1`],
          [w(0, 'n plus two', 2), T`${cB('(n+1)^2+1')}=n^2+2n+2`],
        ]}
      />
      <TS
        x={660}
        y={265}
        size={60}
        steps={[
          [w(1, 'subtract'), T`(n^2+2n+2)-(n^2+1)`],
          [w(1, 'what\'s left'), T`(\cancel{n^2}+2n+2)-(\cancel{n^2}+1)`],
        ]}
      />
      <TS x={660} y={375} size={64} steps={[[w(1, 'is two', 1), T`=\ ${cG('2n+1')}`]]} />
      <Box x={660} y={520} tex={T`d\mid ${cG('2n+1')}`} color={AMB} size={92} t={w(2, 'two n plus one')} />
      <Tag x={1240} y={545} t={w(2, 'the gap')} size={56} color={VIO}>the gap</Tag>
    </>
  );
};

// ---------- sol1-knock ----------
const Sol1Knock: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  return (
    <>
      <Left items={[[L_GAP, 0], [L_N2, w(2, 'so d divides')], [L_5, w(4, 'so d divides')]]} />
      <DBadge />
      <TS x={660} y={120} size={56} steps={[[w(0, 'double'), T`2${cA('(n^2+1)')}`], [w(0, 'squared plus two', 2), T`2${cA('(n^2+1)')}=2n^2+2`]]} />
      <TS x={660} y={205} size={56} steps={[[w(1, 'multiply'), T`n\,(${cG('2n+1')})`], [w(1, 'is two', 1), T`n\,(${cG('2n+1')})=2n^2+n`]]} />
      <TS
        x={660}
        y={295}
        size={56}
        steps={[
          [w(2, 'subtract'), T`(2n^2+2)-(2n^2+n)`],
          [w(2, 'cancels'), T`(\cancel{2n^2}+2)-(\cancel{2n^2}+n)`],
        ]}
      />
      <TS x={660} y={380} size={56} steps={[[w(2, 'two minus n'), T`=\ 2-n`], [w(2, 'so d divides'), T`=\ 2-n\ \ \Rightarrow\ \ d\mid n-2`]]} />
      <TS x={660} y={480} size={56} steps={[[w(3, 'take'), T`${cG('(2n+1)')}-2(n-2)`]]} />
      <TS
        x={660}
        y={570}
        size={56}
        steps={[
          [w(4, 'two n plus one'), T`=\ 2n+1-2n+4`],
          [w(4, 'plus four', 1), T`=\ \cancel{2n}+1-\cancel{2n}+4`],
          [w(4, 'is five', 1), T`=\ \cancel{2n}+1-\cancel{2n}+4=5`],
        ]}
      />
      <Box x={660} y={680} tex={T`d\mid 5`} color={AMB} size={104} t={w(4, 'so d divides')} glow={w(4, 'so d divides')} />
      <Tag x={1180} y={715} t={w(4, 'divides five', 1)} size={52} color={AMB}>no more n!</Tag>
    </>
  );
};

// ---------- sol1-which ----------
const SX0 = 700;
const SDX = 52;
const sx = (n: number) => SX0 + (n - 1) * SDX;
const Strip: React.FC<{ t0: number; lit: number[]; litT: number[]; out?: number }> = ({ t0, lit, litT, out }) => {
  const f = useCurrentFrame();
  const y = 440;
  const o = ease(f, t0, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {Array.from({ length: 22 }, (_, i) => i + 1).map((n) => {
          const k = lit.indexOf(n);
          const on = k >= 0 && f >= litT[k];
          return <circle key={n} cx={sx(n)} cy={y} r={on ? 14 : 7} fill={on ? OK : '#c9cfdd'} />;
        })}
        {lit.slice(1).map((n, i) => {
          const a = sx(lit[i]);
          const b = sx(n);
          const p = ease(f, litT[i + 1] - 14, 14);
          const mx = (a + b) / 2;
          return <path key={n} d={`M ${a} ${y - 20} Q ${mx} ${y - 140} ${b} ${y - 20}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" strokeDasharray="500" strokeDashoffset={500 * (1 - p)} />;
        })}
      </svg>
      {lit.map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: sx(n) - 60, top: y + 28, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, litT[i], 10) }}>{n}</div>
      ))}
      {lit.slice(1).map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: (sx(lit[i]) + sx(n)) / 2 - 70, top: y - 165, width: 140, textAlign: 'center', fontSize: 50, fontWeight: 900, color: AMB, opacity: ease(f, litT[i + 1] - 4, 10) }}>+5</div>
      ))}
      <div style={{ position: 'absolute', left: sx(1) - 60, top: y + 30, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>1</div>
    </div>
  );
};
const Sol1Which: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Left items={[[L_GAP, 0], [L_N2, 0], [L_5, 0]]} stamp={w(5, 'every one')} />
      <DBadge />
      <TS x={660} y={120} size={64} steps={[[w(0, 'five is prime'), T`5\ \text{is prime},\ d>1\ \Rightarrow\ d=5`]]} />
      <Strip t0={s(1, 0.02)} lit={[2, 7, 12, 17, 22]} litT={[w(1, 'is two', 1), w(1, 'seven'), w(1, 'twelve'), w(1, 'so on'), w(1, 'every five')]} out={s(2, 0)} />
      <TS x={660} y={250} size={60} steps={[[w(2, 'two five', 1), T`n=2:\ \ ${cA('2^2+1')}=5=5\times 1`]]} out={s(3, 0)} />
      <TS x={660} y={350} size={60} steps={[[w(2, 'and ten', 1), T`\phantom{n=2:\ \ }${cB('3^2+1')}=10=5\times 2`]]} out={s(3, 0)} />
      <MkAt x={1610} y={265} ok t={w(2, 'both')} size={64} out={s(3, 0)} />
      <MkAt x={1610} y={365} ok t={w(2, 'multiples')} size={64} out={s(3, 0)} />
      <TS x={660} y={240} size={72} steps={[[w(3, 'write'), T`n=2+5k`]]} />
      <TS x={660} y={375} size={56} steps={[[w(4, 'then'), T`${cA('n^2+1')}=4+20k+25k^2+1`]]} />
      <TS x={660} y={465} size={56} steps={[[w(4, 'is five'), T`=\ 5+5(4k+5k^2)`]]} />
      <TS x={660} y={585} size={56} steps={[[w(4, 'the gap'), T`${cG('2n+1')}=5+10k`]]} />
      <Pill x={1300} y={462} t={w(5, 'so both')} color={OK} size={48}>multiple of 5</Pill>
      <Pill x={1300} y={582} t={w(5, 'multiples')} color={OK} size={48}>multiple of 5</Pill>
    </>
  );
};

// ---------- sol1-count ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const gT = w(3, 'twenty');
  return (
    <>
      <Left items={[[L_GAP, 0], [L_N2, 0], [L_5, 0]]} />
      <DBadge />
      <TS x={660} y={130} size={52} steps={[[w(0, 'starts at zero', 2), T`k=0\ \to\ n=2`]]} />
      <TS x={660} y={210} size={52} steps={[[w(0, 'n equals two', 2, 4), T`k=1\ \to\ n=7`]]} />
      <TS x={660} y={290} size={52} steps={[[w(0, 'n equals two', 2, 14), T`k=2\ \to\ n=12`]]} />
      <TS x={660} y={370} size={52} steps={[[w(0, 'n equals two', 2, 24), T`\vdots`]]} />
      <TS x={1200} y={250} size={52} steps={[[w(1, 'ninety seven'), T`n=97`], [w(1, 'two plus'), T`n=97=2+5\times 19`]]} />
      <H t={w(1, 'nineteen', 0, 12)}>
        <div style={{ position: 'absolute', left: 1200, top: 335, opacity: 0.7, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>
          <Tex tex={T`\text{next: }102>100`} size={50} color={C.muted} />
          <Mk ok={false} size={50} />
        </div>
      </H>
      <TS x={1200} y={450} size={56} steps={[[w(2, 'k runs'), T`k=0,1,\ldots,19`]]} />
      <Pill x={1200} y={545} t={w(2, 'twenty')} color={VIO} size={64}>20 values</Pill>
      <H t={w(3, 'the answer')}>
        <ChoiceRow x={600} y={715} cw={230} size={52} glow={[2, gT]} />
      </H>
      <Chime at={lineEnd(scene, 3)} />
      <Confetti x={1220} y={700} start={gT} seed={7} />
    </>
  );
};

// ---------- sol2-four ----------
const Sol2Four: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const out4 = at(scene, 4, 0);
  return (
    <>
      <Tag x={140} y={135} t={w(0, 'reach five')} size={56} color={C.muted} out={out4}>Goal: reach 5 in one step</Tag>
      <TS x={140} y={215} size={68} steps={[[w(0, 'multiply'), T`4${cA('(n^2+1)')}`], [w(0, 'by four', 1), T`4${cA('(n^2+1)')}=4n^2+4`]]} out={out4} />
      <TS x={140} y={325} size={68} steps={[[w(1, 'take the gap'), T`${cG('(2n+1)')}(2n-1)`], [w(1, 'that\'s four'), T`${cG('(2n+1)')}(2n-1)=4n^2-1`]]} out={out4} />
      <Tag x={1230} y={345} t={w(1, 'take the gap')} size={48} color={VIO} out={out4}>← the gap</Tag>
      <TS
        x={140}
        y={450}
        size={68}
        steps={[
          [w(2, 'so four'), T`4n^2+4=`],
          [w(2, 'product'), T`4n^2+4=${cG('(2n+1)')}(2n-1)`],
          [w(2, 'plus five', 1), T`4n^2+4=${cG('(2n+1)')}(2n-1)+\boxed{5}`],
        ]}
        out={out4}
      />
      <TS
        x={140}
        y={590}
        size={64}
        steps={[
          [w(3, 'd divides'), T`d\mid ${cG('\\text{gap}')}`],
          [w(3, 'product'), T`d\mid ${cG('\\text{gap}')}\ \Rightarrow\ d\mid\text{product}`],
          [w(3, 'leftover'), T`d\mid ${cG('\\text{gap}')}\ \Rightarrow\ d\mid\text{product}\ \Rightarrow\ d\mid 5`],
        ]}
        out={out4}
      />
      <TS x={140} y={130} size={56} color={C.muted} steps={[[out4 + 10, T`4(n^2+1)=${cG('(2n+1)')}(2n-1)+5`]]} />
      <TS x={140} y={225} size={64} steps={[[w(4, 'if five'), T`5\mid ${cG('2n+1')}`]]} />
      <TS x={140} y={310} size={64} steps={[[w(4, 'it divides'), T`\Rightarrow\ 5\mid 4(n^2+1)`]]} />
      <TS x={140} y={405} size={64} steps={[[w(4, 'so also'), T`\Rightarrow\ 5\mid n^2+1`]]} />
      <Tag x={730} y={420} t={w(4, 'so also')} size={48} color={C.muted}>(4 has no factor 5)</Tag>
      <MkAt x={620} y={415} ok t={w(4, 'so also', 0, 16)} size={64} />
      <TS x={140} y={520} size={64} steps={[[w(4, 'so also', 0, 26), T`+\ \text{gap}\ \Rightarrow\ 5\mid (n+1)^2+1`]]} />
      <MkAt x={1050} y={530} ok t={w(4, 'so also', 0, 40)} size={64} />
    </>
  );
};

// ---------- sol2-count ----------
const Sol2Count: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const f = useCurrentFrame();
  const mults = [5, 10, 15, 20, 25];
  const crossT = [0, w(1, 'fifteen', 0, -6), 0, w(1, 'twenty five', 0, -6), 0];
  return (
    <>
      <TS x={140} y={140} size={64} steps={[[w(0, 'five goes'), T`5\mid ${cG('2n+1')}`]]} />
      <TS x={900} y={140} size={64} steps={[[w(0, 'always odd'), T`${cG('2n+1')}\ \text{is odd}`]]} />
      {mults.map((m, i) => {
        const even = m % 2 === 0;
        const cr = even ? ease(f, crossT[i], 10) : 0;
        const gr = !even ? ease(f, w(1, 'and so on'), 10) : 0;
        return (
          <H key={m} t={w(1, 'multiple', 0, i * 3)}>
            <div style={{ position: 'absolute', left: 140 + i * 270, top: 260, width: 230, height: 110, boxSizing: 'border-box', background: gr > 0 ? 'rgba(33,196,93,0.18)' : C.card, border: `6px solid ${gr > 0 ? OK : cr > 0 ? RED : C.line}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, opacity: 1 - 0.5 * cr }}>
              {m}
              {cr > 0 && <div style={{ position: 'absolute', left: 20, right: 20, top: '50%', height: 8, borderRadius: 4, background: RED, transform: `scaleX(${cr})`, transformOrigin: 'left' }} />}
            </div>
          </H>
        );
      })}
      <Tag x={1500} y={280} t={w(1, 'and so on')} size={64} color={C.muted}>…</Tag>
      <TS x={140} y={400} size={62} steps={[[w(2, 'two hundred'), T`2n+1\le 201`]]} />
      <TS x={140} y={490} size={62} steps={[[w(2, 'five times'), T`5\times 39=195\le 201`]]} />
      <TS x={140} y={610} size={62} steps={[[w(3, 'from one'), T`\text{odd numbers: }1,3,5,\ldots,39`]]} />
      <TS x={140} y={710} size={62} steps={[[w(3, 'twenty'), T`(39+1)\div 2=20`]]} />
      <Card x={1160} y={560} w={680} size={48} t={w(4, 'when would')} border={VIO}>
        <span style={{ color: VIO }}>Pick it when</span> the gap is 2n+1: times 4 lines everything up
      </Card>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; value: string; t: number; out?: number }> = ({ letter, value, t, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: 100, top: 135, display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(239,67,67,0.1)', border: `6px solid ${RED}`, borderRadius: 999, padding: '4px 44px 4px 24px', fontSize: 64, fontWeight: 900 }}>
      <span style={{ background: RED, color: '#fff', borderRadius: '50%', width: 76, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</span>
      {value}
    </div>
  </H>
);
const ListCard: React.FC<{ y: number; label: string; color: string; tex: string; t: number }> = ({ y, label, color, tex, t }) => (
  <H t={t}>
    <div style={{ position: 'absolute', left: 100, top: y, background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '10px 36px 14px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ fontSize: 48, fontWeight: 800, color }}>{label}</div>
      <Tex tex={tex} size={64} />
    </div>
  </H>
);
const Traps: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const s = (i: number, t = 0) => at(scene, i, t);
  const gD = s(1, 0);
  const gA = s(3, 0);
  const gE = s(5, 0);
  const gL = s(7, 0);
  return (
    <>
      {/* B 19 */}
      <TrapHead letter="B" value="19" t={0} out={gD} />
      <TS x={100} y={260} size={64} steps={[[w(0, 'forgot'), T`k=1,\,2,\ldots,19\ \to\ 19\ ${cR('\\times')}`]]} out={gD} />
      <Tag x={100} y={370} t={w(0, 'k equals zero')} out={gD} size={52} color={RED}>forgot k = 0 (n = 2)</Tag>
      <Pill x={100} y={480} t={w(0, 'n equals two')} color={OK} size={52} out={gD}>n = 2 counts!</Pill>
      {/* D 21 */}
      <TrapHead letter="D" value="21" t={gD} out={gA} />
      <TS x={100} y={260} size={62} steps={[[w(1, 'over five'), T`(100-2)\div 5=19.6`]]} out={gA} />
      <TS x={100} y={355} size={62} steps={[[w(1, 'up to twenty'), T`\text{round up}\ \to\ 20`]]} out={gA} />
      <TS x={100} y={450} size={62} steps={[[w(1, 'adding'), T`20+1=21\ ${cR('\\times')}`]]} out={gA} />
      <TS x={100} y={575} size={62} steps={[[w(2, 'ninety seven'), T`97=2+5\times 19`]]} out={gA} />
      <TS x={100} y={670} size={62} steps={[[w(2, 'nineteen plus one'), T`${cOK('19+1=20')}`]]} out={gA} />
      <MkAt x={640} y={685} ok t={w(2, 'nineteen plus one', 2)} size={64} out={gA} />
      {/* A 10 */}
      <TrapHead letter="A" value="10" t={gA} out={gE} />
      <TS x={100} y={260} size={62} steps={[[w(3, 'odd multiples'), T`\text{odd multiples of }5\le 100:`]]} out={gE} />
      <TS x={100} y={355} size={62} steps={[[w(3, 'up to one hundred'), T`5,\,15,\,25,\ldots,95\ \to\ 10`]]} out={gE} />
      <Pill x={100} y={470} t={w(4, 'mixes')} color={RED} size={56} out={gE}>n ≠ 2n+1</Pill>
      <TS x={100} y={600} size={62} steps={[[w(4, 'two n plus one'), T`2n+1\le 201\ \ (\text{not }100)`]]} out={gE} />
      {/* E 40 */}
      <TrapHead letter="E" value="40" t={gE} out={gL} />
      <TS x={100} y={260} size={62} steps={[[w(5, 'only checked'), T`\text{checked only }5\mid n^2+1:`]]} out={gL} />
      <TS x={100} y={355} size={62} steps={[[w(5, 'a multiple'), T`n=2,3,7,8,\ldots\ \to\ 40`]]} out={gL} />
      <TS x={100} y={470} size={62} steps={[[w(6, 'n equals three'), T`n=3:`], [w(6, 'ten'), T`n=3:\ \ 3^2+1=10`], [w(6, 'seventeen'), T`n=3:\ \ 3^2+1=10,\ \ 4^2+1=17`]]} out={gL} />
      <TS x={100} y={575} size={62} steps={[[w(6, 'share nothing'), T`\gcd(10,17)=1\ ${cR('\\times')}`]]} out={gL} />
      <Pill x={100} y={690} t={w(6, 'both numbers')} color={AMB} size={52} out={gL}>both need the 5</Pill>
      {/* lucky match */}
      <H t={gL}>
        <div style={{ position: 'absolute', left: 100, top: 135, background: 'rgba(245,159,10,0.14)', border: `6px solid ${AMB}`, borderRadius: 999, padding: '4px 44px', fontSize: 64, fontWeight: 900, color: AMB }}>Lucky match?</div>
      </H>
      <TS x={100} y={262} size={64} steps={[[w(7, 'one hundred'), T`100\div 5=20`]]} />
      <ListCard y={365} label="wrong list" color={RED} tex={T`5,\ 10,\ 15,\ldots,\ 100`} t={w(7, 'that counts')} />
      <ListCard y={575} label="right list" color={OK} tex={T`2,\ 7,\ 12,\ldots,\ 97`} t={w(7, 'wrong list')} />
      <Pill x={840} y={425} t={w(7, 'wrong list')} color={RED} size={48}>none of those n work</Pill>
    </>
  );
};

// ---------- variant ----------
const VariantQ: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  return (
    <>
      <H t={w(0, 'from one')}>
        <div style={{ position: 'absolute', left: 960, top: 150, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 36, whiteSpace: 'nowrap' }}>
          <span style={{ fontSize: 64, fontWeight: 800 }}>For how many integers</span><Tex tex={T`1\le n\le 200`} size={84} /><span style={{ fontSize: 64, fontWeight: 800 }}>is</span>
        </div>
      </H>
      <H t={w(1, 'g c d')}>
        <div style={{ position: 'absolute', left: 960, top: 340, transform: 'translateX(-50%)', background: C.card, borderRadius: 32, padding: '30px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <Tex tex={T`\gcd\big(${cA('n^2+4')},\ ${cB('(n+1)^2+4')}\big)>1\,?`} size={92} />
        </div>
      </H>
      <Tag x={960} y={600} t={w(1, 'bigger than one')} size={56} color={C.muted} center>same idea: a new constant</Tag>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const gT = w(4, 'twelve');
  const pts = [8, 25, 42];
  const ptT = [w(3, 'so n is eight'), w(3, 'twenty five'), w(3, 'forty two')];
  return (
    <>
      <TS x={100} y={130} size={60} steps={[[w(0, 'the gap'), T`\text{gap}=${cG('2n+1')}`]]} />
      <TS
        x={100}
        y={218}
        size={56}
        steps={[
          [w(1, 'double'), T`2(n^2+4)-n(2n+1)`],
          [w(1, 'minus n times'), T`(\cancel{2n^2}+8)-(\cancel{2n^2}+n)`],
        ]}
      />
      <TS x={100} y={306} size={56} steps={[[w(1, 'leaves eight', 1), T`=\ 8-n`], [w(1, 'so d divides'), T`=\ 8-n\ \Rightarrow\ d\mid n-8`]]} />
      <TS x={100} y={400} size={56} steps={[[w(2, 'two n plus one'), T`${cG('(2n+1)')}-2(n-8)`], [w(2, 'is seventeen'), T`${cG('(2n+1)')}-2(n-8)=17`]]} />
      <TS x={100} y={490} size={56} steps={[[w(2, 'seventeen is prime'), T`17\ \text{is prime}\ \Rightarrow\ d=17`]]} />
      <TS x={1040} y={306} size={56} steps={[[w(3, 'sixty eight'), T`8^2+4=68=17\times 4`]]} />
      <TS x={1040} y={400} size={56} steps={[[w(3, 'eighty five'), T`9^2+4=85=17\times 5`]]} />
      <TS x={1040} y={218} size={56} steps={[[w(3, 'check n'), T`n=8:`]]} />
      {pts.map((p, i) => (
        <H key={p} t={ptT[i]}>
          <div style={{ position: 'absolute', left: 100 + i * 300, top: 615, width: 170, height: 90, boxSizing: 'border-box', background: C.card, border: `6px solid ${OK}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: OK }}>{p}</div>
          {i > 0 && <div style={{ position: 'absolute', left: 100 + i * 300 - 109, top: 633, fontSize: 48, fontWeight: 900, color: AMB }}>+17</div>}
        </H>
      ))}
      <Tag x={910} y={625} t={w(3, 'and so on')} size={56} color={C.muted}>…</Tag>
      <TS x={100} y={740} size={58} steps={[[w(4, 'one hundred'), T`195=8+17\times 11`], [w(4, 'eight plus'), T`195=8+17\times 11\ \Rightarrow\ k=0,\ldots,11`]]} />
      <Pill x={1380} y={740} t={gT} color={VIO} size={56}>12 values</Pill>
      <Chime at={lineEnd(scene, 4)} />
      <Confetti x={1400} y={730} start={gT} seed={11} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const steps = [T`n^2+1`, T`2n+1`, T`n-2`, T`5`];
  const x = [180, 560, 940, 1320];
  const w = [260, 260, 260, 220];
  return (
    <>
      {steps.map((t, i) => {
        const p = ease(f, s(0, 0.1 + i * 0.16), 12);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x[i], top: 150, width: w[i], height: 120, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, border: `6px solid ${i === 3 ? AMB : C.line}`, borderRadius: 26, opacity: p, transform: `scale(${0.9 + 0.1 * p})`, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
              <Tex tex={t} size={60} color={i === 3 ? AMB : INK} />
            </div>
            {i < 3 && <div style={{ position: 'absolute', left: x[i] + w[i] + 24, top: 160, fontSize: 80, fontWeight: 900, color: C.muted, opacity: p }}>→</div>}
          </div>
        );
      })}
      <Card x={150} y={340} w={1620} size={50} t={s(0, 0.6)} border={GRN}>
        <span style={{ color: GRN }}>Subtract and combine</span> until a plain number is left
      </Card>
      <Card x={150} y={500} w={1620} size={50} t={s(1, 0.1)} border={VIO}>
        <span style={{ color: VIO }}>The shared factor divides it.</span> Then count.
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-rule': Sol1Rule,
  'sol1-gap': Sol1Gap,
  'sol1-knock': Sol1Knock,
  'sol1-which': Sol1Which,
  'sol1-count': Sol1Count,
  'sol2-four': Sol2Four,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: VariantQ,
  try2: Pause2,
  'variant-answer': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two tiles joined by an arc with a "?" badge, "50 · 65" underneath. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Common', <span key="t" style={{ color: RED }}>Ground?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap' }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 60 }}>
          <div style={{ background: C.card, border: `7px solid ${GRN}`, borderRadius: 28, padding: '10px 28px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)', textAlign: 'center' }}>
            <Tex tex={T`n^2+1`} size={70} color={GRN} />
          </div>
          <div style={{ background: C.card, border: `7px solid ${BLU}`, borderRadius: 28, padding: '10px 28px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)', textAlign: 'center' }}>
            <Tex tex={T`(n+1)^2+1`} size={70} color={BLU} />
          </div>
        </div>
        <svg width={50} height={230} viewBox="0 0 50 230">
          <path d="M 2 45 h 22 v 140 h -22 M 24 115 h 22" fill="none" stroke={AMB} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ width: 100, height: 100, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(245,159,10,0.4)' }}>?</div>
      </div>
      <div style={{ marginTop: 44, fontSize: 60, fontWeight: 900, color: C.muted }}>50 · 65</div>
    </div>
  </ThumbFrame>
);

export type { Scene };

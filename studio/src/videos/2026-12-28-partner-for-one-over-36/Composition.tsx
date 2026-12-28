import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark, Pill } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-partner-for-one-over-36';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // a
const VIO = C.violet; // b
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);

const A_ = '{\\color{#0cc281}a}';
const B_ = '{\\color{#7b61ff}b}';
const EQ100 = `\\dfrac{1}{${A_}}+\\dfrac{1}{${B_}}=\\dfrac{3}{100}`;
const EQ50 = `\\dfrac{1}{${A_}}+\\dfrac{1}{${B_}}=\\dfrac{3}{50}`;
const Q_ = '{\\color{#7b61ff}?}';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for line ${i} of ${s.id}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; `skip` = which word of the phrase, `nth` = which occurrence. Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- helpers ----------
const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 64, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
/** One KaTeX row whose parts (tex, frame) appear one by one; hidden parts keep their room so nothing shifts. */
const Seq: React.FC<{ x: number; y: number; size?: number; color?: string; center?: boolean; parts: [string, number][]; out?: number }> = ({ x, y, size = 64, color = INK, center, parts, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (o <= 0 || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, display: 'flex', alignItems: 'center', transform: center ? 'translateX(-50%)' : undefined, opacity: o }}>
      {parts.map(([tex, t], i) => (
        <span key={i} style={{ opacity: ease(f, t, 10) }}>
          <Tex tex={tex.replace(/^=/, '{}=').replace(/=$/, '={}')} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, w, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined, textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number; center?: boolean }> = ({ x, y, w, children, border, size = 50, t = 0, out, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '18px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; rot?: number }> = ({ x, y, text, color = INK, size = 52, anchor = 'middle', rot }) => (
  <text x={x} y={y} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
    {text}
  </text>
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
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; out?: number; size?: number }> = ({ x, y, ok, t, out, size }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y }}>
      <Mk ok={ok} size={size} />
    </div>
  </H>
);

/** Row of choice chips; `hi` lights one green at time `t`; `reds` outlines wrong chips from the given frames. */
const CHOICES = [6, 12, 13, 24, 25];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; hi?: number; t?: number; reds?: Record<number, number> }> = ({ x, y, size = 50, start = () => 0, hi, t = 0, reds = {} }) => {
  const f = useCurrentFrame();
  const hl = hi !== undefined ? ease(f, t, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.4 }}>
      {CHOICES.map((c, i) => {
        const on = hi === i ? hl : 0;
        const rd = reds[i] !== undefined ? ease(f, reds[i], 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? `rgba(33,196,93,${0.2 + 0.5 * on})` : rd > 0 ? `rgba(239,67,67,${0.1 * rd})` : C.card, border: on > 0 ? `4px solid ${OK}` : rd > 0 ? `4px solid ${RED}` : '4px solid transparent', borderRadius: size * 0.4, padding: `${size * 0.2}px ${size * 0.45}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: Math.max(48, size * 0.7), marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; tex: string; size?: number; border?: string; fill?: string }> = ({ x, y, w, h, tex, size = 56, border = C.line, fill = C.card }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `5px solid ${border}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
    <Tex tex={tex} size={size} color={INK} />
  </div>
);

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; ord?: number; glow?: number; num?: string }> = ({ x, y, w, size = 46, ord = 1e6, glow = -100, num = '100' }) => {
  const f = useCurrentFrame();
  const g = ease(f, glow, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div>
        How many {ord < 1e6 ? <Mark on={ord}>ordered</Mark> : 'ordered'} pairs (<span style={{ color: GRN }}>a</span>, <span style={{ color: VIO }}>b</span>) of positive integers satisfy
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 14 }}>
        <span style={{ background: `rgba(12,194,129,${0.18 * g})`, borderRadius: 14, padding: '10px 14px' }}>
          <Tex tex={num === '100' ? EQ100 : EQ50} size={72} />
        </span>
      </div>
    </div>
  );
};

// ---------- partner rows (intro, sol1-hook) ----------
const PartnerRow: React.FC<{ x: number; y: number; n: number; size: number }> = ({ x, y, n, size }) => <Tx x={x} y={y} tex={`\\dfrac{1}{${n}}+\\dfrac{1}{${Q_}}=\\dfrac{3}{100}`} size={size} center />;

const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <PartnerRow x={860} y={150} n={36} size={100} />
      <PartnerRow x={860} y={470} n={37} size={100} />
      <MkAt x={1480} y={230} ok t={wf(scene, 0, 'one hundred', 1) + 6} size={96} />
      <MkAt x={1480} y={550} ok={false} t={wf(scene, 0, 'thirty seven', 1) + 28} size={96} />
      <Tag x={860} y={780} t={s(0, 0.3)} size={52} color={C.muted} center>
        can you find the partner?
      </Tag>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={0}>
        <QCard x={140} y={190} w={1640} glow={s(2, 0.1)} />
      </H>
      <ChoiceRow x={140} y={600} size={60} start={() => 4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const chip = (x: number, tex: string, t: number) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: x, top: 520, background: C.card, border: `5px solid ${AMB}`, borderRadius: 26, padding: '14px 40px' }}>
        <Tex tex={tex} size={72} />
      </div>
    </H>
  );
  return (
    <>
      <H t={0}>
        <QCard x={140} y={170} w={1640} ord={wf(scene, 0, 'ordered')} />
      </H>
      {chip(420, `(${A_},\\,${B_})`, wf(scene, 0, 'if a and b', 0))}
      {chip(1060, `(${B_},\\,${A_})`, wf(scene, 0, 'swapping'))}
      <H t={wf(scene, 0, 'swapping')}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d="M770 538 L1030 538 M1004 514 L1030 538 L1004 562" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M1030 590 L770 590 M796 566 L770 590 M796 614 L770 590" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </H>
      <Tag x={960} y={690} t={wf(scene, 0, 'new pair')} size={54} color={AMB} center>
        a and b different: 2 pairs
      </Tag>
    </>
  );
};

// ---------- pause cards ----------
const PauseCard: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    <QCard x={90} y={170} w={1240} size={48} ord={-100} num={variant ? '50' : '100'} />
    {!variant && <ChoiceRow x={90} y={650} size={50} />}
    <Countdown scene={scene} seconds={5} x={1590} y={540} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseCard scene={scene} variant />;

// compact reminder equation at the top of solution scenes
const Mini: React.FC<{ num?: string; t?: number }> = ({ num = '100', t = 0 }) => (
  <H t={t}>
    <Tx x={960} y={150} tex={num === '100' ? EQ100 : EQ50} size={56} center />
  </H>
);

// ---------- sol1-limit ----------
const Limit: SceneComponent = ({ scene }) => (
  <>
    <Mini />
    <H t={wf(scene, 0, 'thirty three')}>
      <Tx x={960} y={330} tex="\dfrac{1}{33}>\dfrac{3}{100}" size={110} center />
    </H>
    <H t={wf(scene, 1, 'thirty four')}>
      <Tx x={960} y={680} tex={`${A_}\\ge34,\\;${B_}\\ge34`} size={90} color={OK} center />
    </H>
  </>
);

// ---------- sol1-clear ----------
const CB = (col: string, t: string) => `\\colorbox{${col}}{$${t}$}`;
const Clear: SceneComponent = ({ scene }) => {
  const lg = '#d3f5e7';
  const lv = '#e5dfff';
  return (
    <>
      <H t={at(scene, 0, 0.05)}>
        <Tx x={960} y={170} tex={`${CB(lg, `\\dfrac{1}{${A_}}`)}+${CB(lv, `\\dfrac{1}{${B_}}`)}=\\dfrac{3}{100}`} size={84} center />
      </H>
      <Tag x={1380} y={280} t={wf(scene, 0, 'multiply')} size={52} color={AMB}>
        × 100 × a × b
      </Tag>
      <H t={wf(scene, 1, 'we get')}>
        <Tx x={960} y={490} tex={`${CB(lg, `100${B_}`)}+${CB(lv, `100${A_}`)}=3${A_}${B_}`} size={84} center />
      </H>
      <H t={wf(scene, 2, 'multiply')}>
        <Tx x={960} y={680} tex={`3${A_}\\cdot3${B_}=100\\cdot3${A_}+100\\cdot3${B_}`} size={78} center />
      </H>
      <Tag x={1620} y={702} t={wf(scene, 2, 'multiply')} size={50} color={AMB}>
        × 3
      </Tag>
    </>
  );
};

// ---------- sol1-rect ----------
// area-true schematic: outer 750 x 500; strips 300 thick; corner 300 x 300; unshaded 450 x 200 (same area as the corner)
const X0 = 160;
const X1 = 910;
const Y0 = 180;
const Y1 = 680;
const XS = 460; // left strip right edge
const YS = 380; // bottom strip top edge
const RectFig: React.FC<{ tt: { rect: number; bot: number; left: number; ovl: number; cap: number; glow: number; labs: number } }> = ({ tt }) => {
  const f = useCurrentFrame();
  const pu = 1 + 0.04 * pulse(f, tt.glow, 24);
  return (
    <g>
      <G t={tt.rect}>
        <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="#fff" stroke={INK} strokeWidth={7} />
        <Lbl x={(X0 + X1) / 2} y={Y1 + 44} text="3a" color={GRN} size={56} />
        <Lbl x={X0 - 56} y={(Y0 + Y1) / 2} text="3b" color={VIO} size={56} rot={-90} />
      </G>
      <G t={tt.bot}>
        <rect x={X0} y={YS} width={X1 - X0} height={Y1 - YS} fill={GRN} fillOpacity={0.3} />
        <Lbl x={(XS + X1) / 2} y={(YS + Y1) / 2 + 60} text="100 tall" size={52} />
      </G>
      <G t={tt.left}>
        <rect x={X0} y={Y0} width={XS - X0} height={Y1 - Y0} fill={VIO} fillOpacity={0.3} />
        <Lbl x={(X0 + XS) / 2} y={Y0 + 70} text="100 wide" size={52} />
      </G>
      <G t={tt.ovl}>
        <rect x={X0} y={YS} width={XS - X0} height={Y1 - YS} fill={AMB} fillOpacity={0.35} stroke={AMB} strokeWidth={5} />
      </G>
      <G t={tt.cap}>
        <Lbl x={(X0 + XS) / 2} y={(YS + Y1) / 2 - 24} text="counted" size={48} />
        <Lbl x={(X0 + XS) / 2} y={(YS + Y1) / 2 + 28} text="twice" size={48} />
      </G>
      <g transform={`translate(${(XS + X1) / 2} ${(Y0 + YS) / 2}) scale(${pu}) translate(${-(XS + X1) / 2} ${-(Y0 + YS) / 2})`}>
        <G t={tt.glow}>
          <rect x={XS} y={Y0} width={X1 - XS} height={YS - Y0} fill={AMB} fillOpacity={0.25} stroke={AMB} strokeWidth={9} />
        </G>
      </g>
      <G t={tt.labs}>
        <Lbl x={(XS + X1) / 2} y={Y0 - 38} text="3a − 100" color={GRN} size={50} />
        <Lbl x={X1 + 50} y={(Y0 + YS) / 2} text="3b − 100" color={VIO} size={50} rot={-90} />
      </G>
    </g>
  );
};
const Rect: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = wf(scene, 4, 'unshaded');
  const pc = pulse(f, glow, 30);
  const sq = wf(scene, 5, 'squared');
  const ten = wf(scene, 5, 'ten thousand');
  return (
    <>
      <Stage>
        <RectFig tt={{ rect: wf(scene, 0, 'rectangle'), bot: wf(scene, 1, 'shade'), left: wf(scene, 2, 'shade'), ovl: wf(scene, 3, 'overlap'), cap: wf(scene, 3, 'overlap', 0) + 12, glow, labs: wf(scene, 5, 'three') }} />
        <G t={glow}>
          <Lbl x={(XS + X1) / 2} y={(Y0 + YS) / 2 - 28} text="same as" size={48} color="#b57600" />
          <Lbl x={(XS + X1) / 2} y={(Y0 + YS) / 2 + 28} text="the corner" size={48} color="#b57600" />
        </G>
        <G t={sq}>
          <rect x={X0 + 6} y={YS + 6} width={XS - X0 - 12} height={Y1 - YS - 12} fill="#fdf0d5" />
          <Lbl x={(X0 + XS) / 2} y={(YS + Y1) / 2} text="100²" size={64} />
        </G>
        {pc > 0 && <rect x={X0} y={YS} width={XS - X0} height={Y1 - YS} fill="none" stroke={AMB} strokeWidth={5 + 9 * pc} />}
      </Stage>
      <Tag x={535} y={775} t={wf(scene, 0, 'rectangle')} size={48} color={C.muted} center>
        not to scale
      </Tag>
      <H t={wf(scene, 0, 'area')}>
        <Tx x={1040} y={160} tex={`\\text{area}=3${A_}\\cdot3${B_}`} size={64} />
      </H>
      <H t={wf(scene, 1, 'area')}>
        <Tx x={1040} y={260} tex={`\\text{bottom strip}=100\\cdot3${A_}`} size={56} color={GRN} />
      </H>
      <H t={wf(scene, 2, 'area')}>
        <Tx x={1040} y={345} tex={`\\text{left strip}=100\\cdot3${B_}`} size={56} color={VIO} />
      </H>
      <H t={wf(scene, 3, 'add')}>
        <Tx x={1040} y={450} tex={`100\\cdot3${A_}+100\\cdot3${B_}`} size={56} />
        <Tx x={1040} y={530} tex={`=3${A_}\\cdot3${B_}`} size={56} />
      </H>
      <H t={wf(scene, 5, 'three')}>
        <div style={{ position: 'absolute', left: 1020, top: 635, border: `7px solid ${AMB}`, borderRadius: 24, padding: '14px 26px', background: C.card, whiteSpace: 'nowrap', width: 760, height: 195, boxSizing: 'border-box' }}>
          <Tex tex={`(3${A_}-100)(3${B_}-100)`} size={56} />
        </div>
      </H>
      <Seq x={1050} y={737} size={56} parts={[['=100^2', sq], ['=10{,}000', ten]]} />
    </>
  );
};

// ---------- sol1-remainder ----------
const Remainder: SceneComponent = ({ scene }) => {
  const cut = at(scene, 4, 0);
  const eqk = `(3${A_}-100)(3${B_}-100)=10{,}000`;
  const mult = wf(scene, 1, 'multiple');
  return (
    <>
      <H t={0}>
        <Tx x={960} y={150} tex={eqk} size={64} center />
      </H>
      <Tag x={1560} y={165} t={wf(scene, 0, 'does')} out={at(scene, 1, 0)} size={48} color={AMB}>
        every pair?
      </Tag>
      {/* try 1 */}
      <H t={wf(scene, 1, 'try one', 1)} out={cut}>
        <Tx x={110} y={260} tex="1\times10{,}000" size={64} />
      </H>
      <H t={wf(scene, 1, 'would be one hundred one', 4)} out={cut}>
        <Tx x={720} y={260} tex={`3${A_}=101`} size={64} />
      </H>
      <MkAt x={1080} y={265} ok={false} t={mult} out={cut} size={64} />
      <Tag x={1170} y={270} t={mult} out={cut} size={48} color={RED}>
        not a multiple of 3
      </Tag>
      {/* try 2 */}
      <H t={wf(scene, 2, 'try two', 1)} out={cut}>
        <Tx x={110} y={380} tex="2\times5000" size={64} />
      </H>
      <H t={wf(scene, 2, 'is one hundred two', 3)} out={cut}>
        <Tx x={720} y={380} tex={`3${A_}=102`} size={64} />
      </H>
      <H t={wf(scene, 2, 'thirty four')} out={cut}>
        <Tx x={1180} y={380} tex={`${A_}=34`} size={64} />
      </H>
      <H t={wf(scene, 3, 'three')} out={cut}>
        <Tx x={720} y={490} tex={`3${B_}=5100`} size={64} />
      </H>
      <H t={wf(scene, 3, 'one thousand')} out={cut}>
        <Tx x={1180} y={490} tex={`${B_}=1700`} size={64} />
      </H>
      <MkAt x={1590} y={495} ok t={wf(scene, 3, 'works')} out={cut} size={64} />
      {/* why */}
      <H t={wf(scene, 4, 'our')}>
        <Tx x={960} y={250} tex={`3${A_}=\\text{factor}+100`} size={76} center />
      </H>
      <H t={wf(scene, 4, 'leaves')}>
        <div style={{ position: 'absolute', left: 960, top: 360, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>100 → remainder 1</div>
      </H>
      <H t={wf(scene, 5, 'remainder')}>
        <div style={{ position: 'absolute', left: 110, top: 470, background: OK, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>good factor: remainder 2</div>
      </H>
      <H t={wf(scene, 5, 'then')}>
        <Tx x={1050} y={460} tex="2+1=3" size={76} />
      </H>
      <H t={wf(scene, 6, 'two times two')}>
        <Tx x={110} y={600} tex="2\times2=4\to\text{remainder }1" size={60} />
      </H>
      <H t={wf(scene, 6, 'just')}>
        <Tx x={1000} y={600} tex="10{,}000\to\text{remainder }1" size={60} />
      </H>
      <Card x={380} y={715} w={1160} size={48} t={wf(scene, 7, 'each')} border={OK} center>
        good factor <span style={{ color: OK }}>=</span> one ordered pair
      </Card>
    </>
  );
};

// ---------- sol1-count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = at(scene, 4, 0);
  const z = wf(scene, 4, 'zero');
  const four = wf(scene, 4, 'to four', 1);
  const chipT = (i: number) => z + ((four - z) * i) / 4;
  const colorT = wf(scene, 4, 'three even');
  const cx = (i: number) => 600 + i * 130;
  const CY = [190, 340];
  const rems = [wf(scene, 2, 'two one two one', 0, 0), wf(scene, 2, 'two one two one', 1), wf(scene, 2, 'two one two one', 2), wf(scene, 2, 'two one two one', 3)];
  const q6 = wf(scene, 6, 'twelve');
  return (
    <>
      <H t={wf(scene, 0, 'ten thousand')} out={cut}>
        <Tx x={960} y={140} tex="10{,}000=2^4\times5^4" size={80} center />
      </H>
      <H t={wf(scene, 1, 'primes two', 1)} out={cut}>
        <Box x={300} y={280} w={500} h={110} tex="2\to\text{remainder }2" size={48} border={OK} />
      </H>
      <H t={wf(scene, 1, 'and five')} out={cut}>
        <Box x={1020} y={280} w={500} h={110} tex="5\to\text{remainder }2" size={48} border={OK} />
      </H>
      <H t={wf(scene, 1, 'multiply')} out={cut}>
        <Tx x={960} y={415} tex="2\times5=10\to\text{remainder }1" size={70} center />
      </H>
      {rems.map((t, i) => (
        <H key={i} t={t} out={cut}>
          <div style={{ position: 'absolute', left: 100 + i * 440, top: 520, width: 400, height: 150, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `5px solid ${i % 2 === 0 ? OK : VIO}`, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.25, paddingTop: 12 }}>
            {i + 1} {i === 0 ? 'prime' : 'primes'}
            <div style={{ color: i % 2 === 0 ? OK : VIO }}>remainder {i % 2 === 0 ? 2 : 1}</div>
          </div>
        </H>
      ))}
      <Card x={160} y={710} w={1600} size={50} t={wf(scene, 3, 'divisor')} out={cut} border={OK} center>
        remainder 2 <span style={{ color: OK }}>means</span> an <b>ODD</b> number of primes (with repeats)
      </Card>
      {/* chips for the two powers */}
      <H t={z - 6}>
        <Tx x={100} y={CY[0] + 20} tex="\text{power of }2" size={54} />
        <Tx x={100} y={CY[1] + 20} tex="\text{power of }5" size={54} />
      </H>
      {CY.map((y, r) =>
        rng(5).map((i) => {
          const even = i % 2 === 0;
          const q = pop(f, chipT(i));
          const col = ease(f, colorT, 10);
          if (q <= 0) return null;
          return (
            <div key={`${r}-${i}`} style={{ position: 'absolute', left: cx(i), top: y, width: 112, height: 112, borderRadius: 22, background: col > 0 ? (even ? 'rgba(33,196,93,0.55)' : 'rgba(123,97,255,0.35)') : C.card, border: `4px solid ${col > 0 ? (even ? OK : VIO) : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, transform: `scale(${q})` }}>
              {i}
            </div>
          );
        }),
      )}
      <Tag x={1330} y={250} t={colorT} size={56} color={OK}>
        3 even
      </Tag>
      <Tag x={1330} y={330} t={wf(scene, 4, 'two odd')} size={56} color={VIO}>
        2 odd
      </Tag>
      {/* products */}
      <H t={wf(scene, 5, 'three times two')}>
        <Tx x={140} y={520} tex="\text{power of 2 even, of 5 odd: }3\times2" size={58} color={OK} />
      </H>
      <H t={wf(scene, 5, 'plus')}>
        <Tx x={140} y={610} tex="\text{power of 2 odd, of 5 even: }2\times3" size={58} color={VIO} />
      </H>
      <Seq x={1180} y={725} size={88} color={OK} parts={[['6+6=', wf(scene, 6, 'six')], ['12', q6]]} />
      <ChoiceRow x={100} y={735} size={48} start={() => wf(scene, 6, 'six')} hi={1} t={q6} />
      <Chime at={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- sol1-hook ----------
const Hook: SceneComponent = ({ scene }) => (
  <>
    <PartnerRow x={520} y={170} n={36} size={72} />
    <PartnerRow x={1400} y={170} n={37} size={72} />
    <Seq x={960} y={440} size={68} center parts={[['3\\times36-100', wf(scene, 0, 'three times')], ['=8', wf(scene, 0, 'is eight', 1)], ['=2\\times2\\times2', wf(scene, 0, 'three twos', 1)]]} />
    <MkAt x={1590} y={440} ok t={wf(scene, 0, 'works')} size={72} />
    <Seq x={960} y={580} size={68} center parts={[['3\\times37-100', wf(scene, 1, 'thirty seven')], ['=11', wf(scene, 1, 'eleven')]]} />
    <Tag x={960} y={700} t={wf(scene, 1, 'divide')} size={52} color={RED} center>
      11 does not divide 10,000
    </Tag>
    <MkAt x={1590} y={580} ok={false} t={wf(scene, 1, 'partner')} size={72} />
  </>
);

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CW = 112;
  const CH = 100;
  const GX = 190;
  const GY = 330;
  const t0 = wf(scene, 0, 'ten thousand');
  const t1 = wf(scene, 0, 'twenty five');
  const colFrom = (a: number) => t0 + ((t1 - t0) * a) / 4;
  const flipT = wf(scene, 2, 'flips');
  const colorAt = wf(scene, 2, 'each');
  const leftT = wf(scene, 4, 'left');
  const hiT = wf(scene, 4, 'so one', 1);
  const pairX = (k: number) => GX + k * 2 * CW;
  const brT = [wf(scene, 1, 'zero'), wf(scene, 1, 'and two', 1)];
  return (
    <>
      <H t={t0}>
        <Tx x={GX + (5 * CW) / 2} y={130} tex="\text{power of }2" size={52} center />
      </H>
      <H t={t0}>
        <div style={{ position: 'absolute', left: 78, top: GY + (5 * CH) / 2, transform: 'translate(-50%,-50%) rotate(-90deg)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900 }}>power of 5</div>
      </H>
      {rng(5).map((a) => {
        const q = ease(f, colFrom(a), 10);
        return q > 0 ? (
          <div key={a} style={{ position: 'absolute', left: GX + a * CW, top: GY - 82, width: CW - 8, textAlign: 'center', fontSize: 52, fontWeight: 900, opacity: q, color: a === 4 ? AMB : INK }}>
            {a}
          </div>
        ) : null;
      })}
      {rng(5).map((r) => {
        const q = ease(f, colFrom(r), 10);
        return q > 0 ? (
          <div key={r} style={{ position: 'absolute', left: GX - 62, top: GY + r * CH + 20, width: 48, textAlign: 'center', fontSize: 52, fontWeight: 900, opacity: q }}>
            {r}
          </div>
        ) : null;
      })}
      {rng(5).map((r) =>
        rng(5).map((a) => {
          const q = ease(f, colFrom(a) + r * 1.5, 10);
          const good = (a + r) % 2 === 1;
          const col = ease(f, colorAt, 12);
          const hi = a === 4 && (r === 1 || r === 3) ? pulse(f, hiT, 30) : 0;
          if (q <= 0) return null;
          return (
            <div key={`${r}-${a}`} style={{ position: 'absolute', left: GX + a * CW, top: GY + r * CH, width: CW - 8, height: CH - 8, borderRadius: 12, boxSizing: 'border-box', opacity: q, background: col > 0 ? (good ? `rgba(33,196,93,${0.55 * col})` : `rgba(138,145,160,${0.18 * col})`) : '#fff', border: `3px solid ${col > 0 ? (good ? OK : C.line) : C.line}`, transform: `scale(${1 + 0.1 * hi})` }} />
          );
        }),
      )}
      {/* brackets over columns 0-1 and 2-3 */}
      {[0, 1].map((k) => (
        <H key={k} t={brT[k]}>
          <div style={{ position: 'absolute', left: pairX(k) + 4, top: GY - 16, width: 2 * CW - 16, height: 12, borderRadius: 6, background: [GRN, VIO][k] }} />
        </H>
      ))}
      {/* a pair flips: first row, columns 0 and 1 */}
      <H t={flipT} out={at(scene, 3, 0)}>
        <div style={{ position: 'absolute', left: GX - 8, top: GY - 8, width: 2 * CW + 8, height: CH + 8, border: `6px solid ${INK}`, borderRadius: 16, boxSizing: 'border-box' }} />
      </H>
      {/* column 4 highlight */}
      <H t={leftT}>
        <div style={{ position: 'absolute', left: GX + 4 * CW - 8, top: GY - 90, width: CW + 8, height: 5 * CH + 96, border: `7px solid ${AMB}`, borderRadius: 18, boxSizing: 'border-box' }} />
      </H>
      {/* right panel */}
      <Seq x={1010} y={200} size={72} parts={[['5\\times5', wf(scene, 0, 'five times five')], ['=25', t1]]} />
      <Seq x={1010} y={330} size={72} parts={[['4\\times5', wf(scene, 3, 'four times five')], ['=20', wf(scene, 3, 'twenty')]]} />
      <Seq x={1010} y={430} size={72} color={OK} parts={[['20\\div2', wf(scene, 3, 'half')], ['=10', wf(scene, 3, 'half of them ten', 3)]]} />
      <Seq x={1010} y={525} size={84} color={OK} parts={[['10+2=', wf(scene, 5, 'ten')], ['12', wf(scene, 5, 'twelve')]]} />
      <Card x={1010} y={700} w={830} size={48} t={wf(scene, 6, 'casework')} border={VIO}>
        long casework → pair things up
      </Card>
      <Chime at={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const big = (tex: string, t: number, out: number, y = 330) => (
    <H t={t} out={out}>
      <Tx x={960} y={y} tex={tex} size={96} center />
    </H>
  );
  return (
    <>
      <ChoiceRow x={140} y={170} size={50} reds={{ 0: s(0, 0), 2: s(2, 0), 3: s(3, 0), 4: s(4, 0) }} hi={1} t={s(4, 0.88)} />
      {/* A */}
      {big('12\\div2=6', s(0, 0.25), s(1, 0))}
      <Tag x={960} y={470} t={s(0, 0.5)} out={s(1, 0)} size={54} color={RED} center>
        unordered: order ignored
      </Tag>
      {/* a = b */}
      <H t={wf(scene, 1, 'if a')} out={s(2, 0)}>
        <Tx x={960} y={330} tex={`${A_}=${B_}\\Rightarrow\\text{factor}=\\text{partner}=100`} size={68} center />
      </H>
      <H t={wf(scene, 1, 'remainder')} out={s(2, 0)}>
        <Tx x={960} y={460} tex="100:\ \text{remainder }1" size={64} color={RED} center />
      </H>
      <MkAt x={1380} y={465} ok={false} t={wf(scene, 1, 'remainder')} out={s(2, 0)} size={60} />
      <Tag x={960} y={600} t={wf(scene, 1, 'no pair')} out={s(2, 0)} size={52} color={AMB} center>
        a ≠ b, so every pair comes twice
      </Tag>
      {/* C */}
      <H t={s(2, 0.25)} out={s(3, 0)}>
        <Tx x={960} y={330} tex="\text{remainder }1:\ \text{the bad ones}" size={80} center />
      </H>
      <Tag x={960} y={470} t={s(2, 0.5)} out={s(3, 0)} size={54} color={RED} center>
        counts the wrong divisors
      </Tag>
      {/* D */}
      {big('12\\times2=24', s(3, 0.25), s(4, 0))}
      <Tag x={960} y={470} t={s(3, 0.5)} out={s(4, 0)} size={54} color={RED} center>
        doubling for order
      </Tag>
      <Card x={340} y={600} w={1240} size={54} t={wf(scene, 3, 'but')} out={s(4, 0)} border={OK} center>
        each good factor = one <b>ordered</b> pair
      </Card>
      {/* E */}
      {big('\\text{every divisor}=25', s(4, 0.25), 1e9)}
      <Tag x={960} y={470} t={s(4, 0.5)} size={54} color={RED} center>
        never checking that a is whole
      </Tag>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <H t={0}>
    <QCard x={140} y={230} w={1640} num="50" glow={at(scene, 1, 0.1)} />
  </H>
);

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = at(scene, 5, 0);
  return (
    <>
      <H t={wf(scene, 0, 'one over sixteen')} out={cut}>
        <Tx x={660} y={135} tex="\dfrac{1}{16}>\dfrac{3}{50}" size={72} />
      </H>
      <H t={wf(scene, 0, 'seventeen')} out={cut}>
        <Tx x={1080} y={170} tex={`\\Rightarrow\\;${A_},${B_}\\ge17`} size={72} color={OK} />
      </H>
      <H t={wf(scene, 1, 'same rectangle')} out={cut}>
        <Tx x={960} y={350} tex={`(3${A_}-50)(3${B_}-50)=2500`} size={78} center />
      </H>
      <H t={wf(scene, 2, 'fifty leaves')} out={cut}>
        <Box x={150} y={490} w={620} h={100} tex="50\to\text{remainder }2" size={52} border={VIO} />
      </H>
      <H t={wf(scene, 2, 'remainder one', 1)} out={cut}>
        <div style={{ position: 'absolute', left: 840, top: 490, height: 100, boxSizing: 'border-box', background: OK, color: '#fff', borderRadius: 22, padding: '0 34px', display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${1 + 0.06 * pulse(f, wf(scene, 2, 'remainder one', 1), 30)})`, transformOrigin: 'left center' }}>
          factors: remainder 1
        </div>
      </H>
      <Tag x={1500} y={512} t={wf(scene, 2, 'remainder one', 1)} out={cut} size={48} color={C.muted}>
        (it was 2)
      </Tag>
      <H t={wf(scene, 3, 'two thousand')} out={cut}>
        <Tx x={120} y={625} tex="2500=2^2\times5^4" size={64} />
      </H>
      <H t={wf(scene, 3, 'even')} out={cut}>
        <div style={{ position: 'absolute', left: 900, top: 625, fontSize: 52, fontWeight: 900, color: OK, whiteSpace: 'nowrap' }}>EVEN number of primes</div>
      </H>
      <Seq x={90} y={745} size={56} color={OK} out={cut} parts={[['\\text{even, even: }', wf(scene, 4, 'even with even')], ['2\\times3', wf(scene, 4, 'two times three')], ['=6', wf(scene, 4, 'six')]]} />
      <Seq x={760} y={745} size={56} color={VIO} out={cut} parts={[['\\text{odd, odd: }', wf(scene, 4, 'odd with odd')], ['1\\times2', wf(scene, 4, 'one times two')], ['=2', wf(scene, 4, 'is two', 1)]]} />
      <Seq x={1400} y={737} size={72} out={cut} parts={[['6+2=', wf(scene, 4, 'is two', 1) + 14], ['{\\color{#21c45d}8}', wf(scene, 4, 'eight')]]} />
      <Chime at={lineEnd(scene, 4)} />
      {/* check */}
      <Seq x={960} y={200} size={96} center parts={[['\\dfrac{1}{17}+\\dfrac{1}{850}', wf(scene, 5, 'one over seventeen')], ['=\\dfrac{51}{850}', wf(scene, 5, 'fifty one')], ['=\\dfrac{3}{50}', wf(scene, 5, 'three over fifty')]]} />
      <MkAt x={1630} y={285} ok t={wf(scene, 5, 'three over fifty')} size={80} />
      <H t={wf(scene, 5, 'is fifty one')}>
        <Tx x={960} y={500} tex="\dfrac{1}{17}=\dfrac{50}{850}" size={64} center />
      </H>
      <Tag x={960} y={710} t={cut + 10} size={72} color={OK} center>
        8 ordered pairs
      </Tag>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={150} w={1680} size={56} t={wf(scene, 0, 'clear')} border={GRN}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <span style={{ color: GRN }}>1</span>
          <span>Clear the fractions</span>
        </div>
      </Card>
      <Card x={120} y={340} w={1680} size={56} t={wf(scene, 0, 'rectangle')} border={AMB}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <span style={{ color: AMB }}>2</span>
          <span>Rectangle trick:</span>
          <Tex tex={`(3${A_}-100)(3${B_}-100)=100^2`} size={56} />
        </div>
      </Card>
      <Card x={120} y={530} w={1680} size={56} t={wf(scene, 0, 'remainders')} border={VIO}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <span style={{ color: VIO }}>3</span>
          <span>Remainders pick the pairs</span>
        </div>
      </Card>
      <Tag x={960} y={740} t={s(1, 0.05)} size={52} color={C.muted} center>
        new numbers? check the remainder again
      </Tag>
      <SignOff start={wf(scene, 1, 'happy')} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-limit': Limit,
  'sol1-clear': Clear,
  'sol1-rect': Rect,
  'sol1-remainder': Remainder,
  'sol1-count': Count,
  'sol1-hook': Hook,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the partner equation with a "?" for the missing fraction. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find the', <span key="p" style={{ color: RED }}>Partner</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', whiteSpace: 'nowrap', gap: 50 }}>
      <Tex tex={`\\dfrac{1}{36}+\\dfrac{1}{${Q_}}`} size={96} />
      <Tex tex="=\dfrac{3}{100}" size={96} />
    </div>
  </ThumbFrame>
);

export type { Scene };

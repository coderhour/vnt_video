import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-six-card-stop-game';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN_T = '#119c47';
const RED_T = '#d12d2d';
const VIO_T = '#5b3fe0';
const GREY = '#b5bac6';
const GREEN_SOFT = 'rgba(33,196,93,0.18)';
const RED_SOFT = 'rgba(239,67,67,0.14)';

// ---------- small helpers ----------
const vis = (f: number, a: number, out?: number, dur = 10) => ease(f, a, dur) * (out === undefined ? 1 : 1 - ease(f, out, 10));

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Text that fades up at frame `a` (and out at `out`). */
const Tx: React.FC<{ x: number; y: number; a: number; out?: number; size?: number; weight?: number; color?: string; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({
  x, y, a, out, size = 44, weight = 800, color = C.ink, w = 700, align = 'left', children,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, a, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - ease(f, a, 10)) * 18}px)` }}>
      {children}
    </div>
  );
};

/** KaTeX that fades up at frame `a` (and out at `out`). */
const Fx: React.FC<{ x: number; y: number; a: number; out?: number; tex: string; size?: number; color?: string }> = ({ x, y, a, out, tex, size = 50, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, a, 10)) * 18}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Rounded label chip. */
const Tag: React.FC<{ x: number; y: number; a: number; out?: number; color: string; fill?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, a, out, color, fill = true, size = 36, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, out);
  if (o <= 0) return null;
  const s = Math.min(1.08, pop(f, a));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${s})`, opacity: o, background: fill ? color : C.card, color: fill ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 22px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

// ---------- cards ----------
type Face = { at: number; v: number | string | null }; // v === null: purple back
type CardP = { x: number; y: number; w?: number; h?: number; faces: Face[]; border?: string; grey?: boolean; rot?: number; o?: number; sc?: number; show?: number; borderAt?: number; border2?: string; ns?: number };
const NEVER = -1e9;
const up = (v: number | string): Face[] => [{ at: NEVER, v }];
const down: Face[] = [{ at: NEVER, v: null }];
const flipTo = (a: number, v: number | string, from: number | string | null = null): Face[] => [{ at: NEVER, v: from }, { at: a, v }];

const Card: React.FC<CardP> = ({ x, y, w = 130, h = 182, faces, border, border2, borderAt, grey, rot = 0, o = 1, sc = 1, show, ns }) => {
  const f = useCurrentFrame();
  if (show !== undefined && f < show) return null;
  let k = 0;
  faces.forEach((fc, i) => { if (f >= fc.at) k = i; });
  const cur = faces[k];
  let face = cur;
  let sx = 1;
  if (k > 0) {
    const p = Math.min(1, (f - cur.at) / 12);
    if (p < 0.5) face = faces[k - 1];
    sx = Math.abs(Math.cos(p * Math.PI));
  }
  const s = show !== undefined ? Math.min(1.08, pop(f, show)) : 1;
  const bc = border2 && borderAt !== undefined && f >= borderAt ? border2 : border;
  const back = face.v === null;
  return (
    <div
      style={{
        position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o,
        transform: `rotate(${rot}deg) scale(${sc * s}) scaleX(${sx})`,
        borderRadius: Math.max(8, w * 0.1), boxSizing: 'border-box',
        background: back ? `linear-gradient(135deg, ${C.violet}, ${VIO_T})` : grey ? '#e4e6ec' : C.card,
        border: back ? `${Math.max(3, w * 0.04)}px solid #fff` : `${Math.max(3, w * 0.04)}px solid ${bc ?? '#d4d8e4'}`,
        boxShadow: '0 6px 18px rgba(30,40,80,0.14)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: ns ?? h * 0.62, fontWeight: 900, color: grey ? '#a0a6b4' : C.ink, lineHeight: 1,
      }}
    >
      {back ? (
        <div style={{ position: 'absolute', inset: w * 0.09, borderRadius: Math.max(5, w * 0.06), border: '3px solid rgba(255,255,255,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.5)', fontSize: w * 0.42 }}>◆</div>
      ) : (
        face.v
      )}
    </div>
  );
};

/** KEEP / TOSS chips: neutral grey unless a verdict colour is given. */
const Btn: React.FC<{ x: number; y: number; a: number; out?: number; label: string; color?: string; w?: number; h?: number; size?: number; sc?: number }> = ({ x, y, a, out, label, color, w = 170, h = 80, size = 44, sc = 1 }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, transform: `scale(${sc})`, background: C.card, border: `5px solid ${color ?? GREY}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: color ?? '#6b7280', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {label}
    </div>
  );
};

const CHOICES = ['\\dfrac{19}{4}', '\\dfrac{97}{20}', '\\dfrac{49}{10}', '\\dfrac{197}{40}', '\\dfrac{201}{40}'];
/** The A–E row (never highlights D: the answer badge does that later). */
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; out?: number }> = ({ x, y, start, out }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const o = vis(f, start(i), out);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - ease(f, start(i), 10)) * 18}px)`, background: C.card, borderRadius: 18, padding: '8px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: C.muted, fontSize: 38, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- the "2nd card" rule card ----------
const RuleCard: React.FC<{ x: number; y: number; sc?: number; a: number; out?: number }> = ({ x, y, sc = 1, a, out }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 220, top: y - 100, width: 440, height: 200, opacity: o, transform: `scale(${sc})`, background: C.card, border: `5px solid ${C.violet}`, borderRadius: 24, boxSizing: 'border-box', padding: '10px 24px', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
      <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>2nd card:</div>
      <div style={{ fontSize: 50, fontWeight: 900, color: GREEN_T, whiteSpace: 'nowrap' }}>KEEP 4 · 5 · 6</div>
      <div style={{ fontSize: 50, fontWeight: 900, color: RED_T, whiteSpace: 'nowrap' }}>TOSS 1 · 2 · 3</div>
    </div>
  );
};
const CORNER = { x: 1700, y: 192, sc: 0.78 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const out = ease(f, L(1, 0.35), 24);
  const pulse = ease(f, 40, 10) * (1 - ease(f, L(0, 0.95), 10)) * (0.5 + 0.5 * Math.sin(f * 0.45));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - out, transform: `translateX(${out * 500}px)` }}>
      <Tx x={960} y={110} a={2} w={1600} align="center" size={68} weight={900}>Keep it, or toss it?</Tx>
      {[0, 1, 2].map((i) => <Card key={i} x={1400 + i * 16} y={430 - i * 10} w={200} h={280} faces={down} />)}
      <Card x={960} y={430} w={200} h={280} faces={down} />
      <Card x={1180} y={430} w={200} h={280} faces={down} />
      <Card x={620} y={430} w={260} h={360} faces={up(4)} border={C.violet} />
      <Btn x={535} y={705} a={0} label="KEEP" sc={1 + 0.06 * pulse} />
      <Btn x={705} y={705} a={0} label="TOSS" sc={1 + 0.06 * pulse} />
    </div>
  );
};

// ---------- question ----------
const LockIcon: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => {
  const f = useCurrentFrame();
  const o = vis(f, a);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y, width: 240, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 36, fontWeight: 900, color: GREEN_T }}>
      <svg width={44} height={50} viewBox="0 0 44 50">
        <path d="M11 22 V15 a11 11 0 0 1 22 0 V22" fill="none" stroke={GREEN_T} strokeWidth={6} />
        <rect x={3} y={22} width={38} height={26} rx={6} fill={GREEN_T} />
      </svg>
      must keep
    </div>
  );
};

const CARDX = (i: number) => 960 + (i - 2.5) * 240;
const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      {range(6).map((i) => (
        <Card key={i} x={CARDX(i)} y={220} w={140} h={196} faces={i === 0 ? flipTo(L(2, 0.35), 2) : i === 1 ? flipTo(L(3, 0.2), 3) : down} show={4 + i * 3} />
      ))}
      <Btn x={CARDX(0) - 54} y={370} a={L(2, 0.55)} label="KEEP" w={100} h={56} size={32} />
      <Btn x={CARDX(0) + 54} y={370} a={L(2, 0.55)} label="TOSS" w={100} h={56} size={32} />
      <Btn x={CARDX(1) - 54} y={370} a={L(3, 0.45)} label="KEEP" w={100} h={56} size={32} />
      <Btn x={CARDX(1) + 54} y={370} a={L(3, 0.45)} label="TOSS" w={100} h={56} size={32} />
      <LockIcon x={CARDX(2)} y={346} a={L(3, 0.7)} />
      <Tx x={160} y={420} a={4} w={1600} size={46}>Six cards, numbered 1 to 6, shuffled face down.</Tx>
      <Tx x={160} y={480} a={8} w={1600} size={46}>Turn the top card: keep its number as your score, or toss it.</Tx>
      <Tx x={160} y={540} a={12} w={1600} size={46}>Same choice on card 2. Card 3 must be kept.</Tx>
      <Tx x={160} y={600} a={16} w={1600} size={52} weight={900} color={VIO_T}>
        <Mark on={L(4, 0.3)}>Best expected score = ?</Mark>
      </Tx>
      <ChoiceRow x={330} y={690} start={(i) => 20 + i * 4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const slide = ease(f, L(1, 0.4), 22);
  const shut = ease(f, L(1, 0.45), 22);
  const xs = (i: number) => 280 + i * 190 - (i > 1 ? 190 * shut : 0);
  return (
    <>
      <Tx x={960} y={130} a={L(0, 0.08)} w={1560} align="center" size={50} weight={900} color={VIO_T}>Expected score = average score over many, many games</Tx>
      {range(6).map((i) => {
        const tossed = i === 1;
        const x = tossed ? xs(1) + (1560 - xs(1)) * slide : xs(i);
        return <Card key={i} x={x} y={420} w={120} h={170} faces={flipTo(L(1, 0.05 + i * 0.05), i + 1)} grey={tossed && slide > 0.9} border={tossed && slide > 0.1 ? C.red : undefined} show={0} />;
      })}
      <Tx x={1560} y={530} a={L(1, 0.7)} w={260} align="center" size={40} weight={900} color={RED_T}>tossed: gone for good</Tx>
      <Tx x={680} y={560} a={L(1, 0.8)} w={720} align="center" size={46} weight={900} color={VIO_T}>5 cards left in the deck</Tx>
    </>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tx x={140} y={130} a={6} w={1100} size={54}>Six cards, numbered 1 to 6.</Tx>
      <Tx x={140} y={205} a={14} w={1100} size={54}>Keep or toss card 1, then card 2.</Tx>
      <Tx x={140} y={280} a={22} w={1100} size={54}>Card 3 must be kept.</Tx>
      <Tx x={140} y={365} a={30} w={1100} size={60} weight={900} color={VIO_T}>Best expected score?</Tx>
      {range(6).map((i) => <Card key={i} x={210 + i * 130} y={560} w={100} h={140} faces={down} show={20 + i * 3} />)}
      <ChoiceRow x={120} y={690} start={() => 24} />
      <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
    </>
  );
};

// ---------- second: work backwards ----------
const Second: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const fin = L(7, 0.4);
  const px = 1180;
  const slotOut = fin;
  const left1 = [2, 3, 5, 6];
  const left2 = [1, 2, 4, 5];
  const leftX = [650, 775, 900, 1025];
  const slot = (x: number, label: string, a: number) => (
    <div style={{ position: 'absolute', left: x - 75, top: 265, width: 150, height: 210, boxSizing: 'border-box', border: `5px dashed ${GREY}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: GREY, fontStyle: 'italic', opacity: vis(f, a, slotOut) }}>
      {label}
    </div>
  );
  const xFaces: Face[] = [{ at: NEVER, v: null }, { at: L(4, 0.05), v: 1 }, { at: L(6, 0.1), v: 6 }];
  const yFaces: Face[] = [{ at: NEVER, v: null }, { at: L(3, 0.8), v: 4 }, { at: L(6, 0.1), v: 3 }];
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, slotOut, 10) }}>
        <Tx x={110} y={130} a={L(0, 0.1)} out={L(1, 0.05)} w={900} size={60} weight={900} color={VIO_T}>Start at the end</Tx>
        <div style={{ position: 'absolute', left: 110, top: 245, display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 900, opacity: vis(f, L(0, 0.4), L(1, 0.05)) }}>
          <div style={{ background: C.card, border: `5px solid ${C.green}`, borderRadius: 18, padding: '6px 26px' }}>card 3</div>
          <svg width={110} height={40} viewBox="0 0 110 40"><path d="M104 20 H12 M30 5 L10 20 L30 35" stroke={C.violet} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{ background: C.card, border: `5px solid ${C.violet}`, borderRadius: 18, padding: '6px 26px' }}>card 2</div>
        </div>
        {slot(190, 'x', L(1, 0.15))}
        {slot(400, 'y', L(1, 0.4))}
        <Card x={190} y={370} w={150} h={210} faces={xFaces} border={C.red} show={undefined} o={f >= L(4, 0.05) ? 1 : 0} />
        <Card x={400} y={370} w={150} h={210} faces={yFaces} border={f >= L(6, 0.1) ? C.red : f >= L(5, 0.15) ? C.green : C.violet} o={f >= L(3, 0.7) ? 1 : 0} />
        <Tx x={190} y={490} a={L(1, 0.2)} w={240} align="center" size={38} color={RED_T}>tossed: x</Tx>
        <Tx x={400} y={490} a={L(1, 0.45)} w={240} align="center" size={38} color={VIO_T}>seen: y</Tx>
        <Tag x={190} y={545} a={L(4, 0.1)} out={L(6, 0.05)} color={VIO_T} size={34}>best case</Tag>
        <Tag x={190} y={545} a={L(6, 0.15)} color={RED_T} size={34}>worst case</Tag>
        {leftX.map((x, i) => (
          <Card key={i} x={x} y={370} w={110} h={154} faces={[{ at: NEVER, v: null }, { at: L(4, 0.3 + i * 0.1), v: left1[i] }, { at: L(6, 0.25 + i * 0.08), v: left2[i] }]} show={L(1, 0.7 + i * 0.05)} />
        ))}
        <Tx x={837} y={465} a={L(1, 0.8)} w={520} align="center" size={36} color={C.muted}>the 3rd card is one of these 4</Tx>

        <Fx x={px} y={130} a={L(2, 0.1)} out={L(4, 0)} tex="1+2+3+4+5+6=21" />
        <Fx x={px} y={205} a={L(2, 0.5)} tex="\text{left}=21-x-y" />
        <Tx x={px} y={280} a={L(3, 0.08)} w={600} size={40} color={C.muted}>keep y if</Tx>
        <Fx x={px} y={335} a={L(3, 0.25)} tex="y\ge\dfrac{21-x-y}{4}" color={VIO_T} />

        <Fx x={px} y={475} a={L(4, 0.4)} out={L(6, 0.1)} tex="2+3+5+6=16" />
        <Fx x={px} y={540} a={L(4, 0.75)} out={L(6, 0.1)} tex="\dfrac{16}{4}=4" />
        <Fx x={px} y={475} a={L(6, 0.4)} tex="1+2+4+5=12" />
        <Fx x={px} y={540} a={L(6, 0.75)} tex="\dfrac{12}{4}=3" />
        <Tx x={px} y={690} a={L(5, 0.12)} out={L(6, 0.1)} w={650} size={44} color={GREEN_T}>✓ keep a 4: 4 ≥ 4</Tx>
        <Tx x={px} y={745} a={L(5, 0.55)} out={L(6, 0.1)} w={650} size={44} color={GREEN_T}>✓ a 5 or 6 is even safer</Tx>
        <Tx x={px} y={690} a={L(7, 0.1)} w={650} size={44} color={RED_T}>✓ toss a 3: 3 ≤ 3</Tx>
      </div>
      <RuleCard x={960 + (CORNER.x - 960) * ease(f, L(7, 0.88), 18)} y={440 + (CORNER.y - 440) * ease(f, L(7, 0.88), 18)} sc={1.5 + (CORNER.sc - 1.5) * ease(f, L(7, 0.88), 18)} a={fin + 4} />
    </>
  );
};

// ---------- first: the tree from the hook card ----------
const Edge: React.FC<{ x1: number; y1: number; x2: number; y2: number; a: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, a, color = GREY, w = 6 }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12);
  if (o <= 0) return null;
  return (
    <Stage>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * o} y2={y1 + (y2 - y1) * o} stroke={color} strokeWidth={w} strokeLinecap="round" />
    </Stage>
  );
};

const CH_Y = [250, 375, 500, 625, 750];
const CH_V = [1, 2, 3, 5, 6];
const LEFT: Record<number, number[]> = { 1: [2, 3, 5, 6], 2: [1, 3, 5, 6], 3: [1, 2, 5, 6] };
const FR: Record<number, string> = { 1: '\\dfrac{16}{4}', 2: '\\dfrac{15}{4}', 3: '\\dfrac{14}{4}' };
const First: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const showAt = (v: number) => (v === 1 ? L(2, 0.35) : v === 2 ? L(3, 0.05) : v === 3 ? L(3, 0.5) : L(2, 0.05));
  const stamp = ease(f, L(5, 0.72), 10);
  const cross = ease(f, L(5, 0.55), 10);
  return (
    <>
      <Card x={150} y={470} w={130} h={182} faces={up(4)} border={C.violet} />
      <div style={{ position: 'absolute', left: 150 - 90, top: 470 - 36, width: 180, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.red, border: `7px solid ${C.red}`, borderRadius: 16, background: 'rgba(255,255,255,0.88)', transform: `rotate(-14deg) scale(${1.4 - 0.4 * stamp})`, opacity: stamp }}>TOSS</div>
      <Edge x1={215} y1={440} x2={290} y2={270} a={L(0, 0.35)} color={C.green} />
      <Edge x1={215} y1={500} x2={290} y2={560} a={L(0, 0.5)} color={C.red} />
      <Btn x={410} y={270} a={L(0, 0.4)} label="keep → 4" color={C.green} w={240} h={84} size={46} />
      <Btn x={410} y={560} a={L(0, 0.55)} label="toss → ?" color={C.red} w={240} h={84} size={46} />
      <div style={{ position: 'absolute', left: 280, top: 266, width: 260 * cross, height: 8, background: C.red, borderRadius: 4, transform: 'rotate(-4deg)', transformOrigin: 'left center' }} />
      <Fx x={340} y={612} a={L(1, 0.5)} tex="\dfrac{1}{5}\text{ each}" size={48} color={VIO_T} />
      {CH_V.map((v, k) => {
        const y = CH_Y[k];
        const a = L(1, 0.35 + k * 0.1);
        const kept = v >= 5;
        const col = kept ? C.green : C.red;
        return (
          <div key={v}>
            <Edge x1={530} y1={560} x2={645} y2={y} a={a} color={GREY} w={4} />
            <Card x={690} y={y} w={80} h={112} faces={up(v)} show={a + 6} border={f >= showAt(v) ? col : undefined} />
            {kept && <Tx x={750} y={y - 28} a={showAt(v)} w={300} size={52} weight={900} color={GREEN_T}>keep → {v}</Tx>}
            {!kept && range(4).map((j) => (
              <Card key={j} x={800 + j * 58} y={y} w={50} h={70} faces={up(LEFT[v][j])} show={showAt(v) + j * 3} border={C.violet} ns={42} />
            ))}
            {!kept && <Fx x={1030} y={y - 52} a={showAt(v) + 12} tex={FR[v]} size={48} color={VIO_T} />}
          </div>
        );
      })}
      <RuleCard x={CORNER.x} y={CORNER.y} sc={CORNER.sc} a={0} />
      <Fx x={1150} y={380} a={L(4, 0.35)} tex="\dfrac{1}{5}\left(6{+}5{+}\dfrac{16}{4}{+}\dfrac{15}{4}{+}\dfrac{14}{4}\right)" size={48} />
      <Fx x={1150} y={520} a={L(5, 0.2)} tex="=\dfrac{89}{20}" size={64} color={GREEN_T} />
      <Fx x={1150} y={650} a={L(5, 0.45)} tex="\text{keep: }4=\dfrac{80}{20}" size={52} color={RED_T} />
      <Tx x={1150} y={780} a={L(5, 0.72)} w={560} size={46} weight={900} color={GREEN_T}>toss the 4!</Tx>
    </>
  );
};

// ---------- first-rest: the table (one column per first card) ----------
const FC_X = (c: number) => 380 + (c - 1) * 190;
const FY = { keep: 275, go: 410, best: 545 };
type FCell = { tex: string; a: number };
const FCol: React.FC<{ c: number; keep: FCell; go: FCell; best: FCell; win: { side: 'keep' | 'go'; a: number } }> = ({ c, keep, go, best, win }) => {
  const f = useCurrentFrame();
  const x = FC_X(c);
  const on = f >= win.a;
  const wcol = win.side === 'keep' ? C.green : C.red;
  const wsoft = win.side === 'keep' ? GREEN_SOFT : RED_SOFT;
  const box = (y: number, hi: boolean, soft: string, col: string) => (
    <div style={{ position: 'absolute', left: x - 88, top: y - 64, width: 176, height: 128, borderRadius: 18, boxSizing: 'border-box', background: hi ? soft : C.card, border: `4px solid ${hi ? col : C.line}` }} />
  );
  const cell = (y: number, cl: FCell, color: string) =>
    f >= cl.a ? (
      <div style={{ position: 'absolute', left: x - 88, top: y - 64, width: 176, height: 128, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, cl.a, 10), whiteSpace: 'nowrap' }}>
        <Tex tex={cl.tex} size={48} color={color} />
      </div>
    ) : null;
  return (
    <>
      <Card x={x} y={158} w={62} h={86} faces={up(c)} ns={52} />
      {box(FY.keep, on && win.side === 'keep', GREEN_SOFT, C.green)}
      {box(FY.go, on && win.side === 'go', RED_SOFT, C.red)}
      {box(FY.best, f >= best.a, wsoft, wcol)}
      {cell(FY.keep, keep, on && win.side === 'keep' ? GREEN_T : C.ink)}
      {cell(FY.go, go, on && win.side === 'go' ? RED_T : C.ink)}
      {cell(FY.best, best, win.side === 'keep' ? GREEN_T : RED_T)}
    </>
  );
};

const FirstRest: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const lab = (y: number, t: string) => <Tx x={110} y={y} a={4} w={180} size={34} weight={800} color={C.muted}>{t}</Tx>;
  const D = (n: number) => `\\dfrac{${n}}{20}`;
  return (
    <>
      {lab(135, 'first card')}
      {lab(FY.keep - 22, 'keep now')}
      {lab(FY.go - 22, 'go on (toss)')}
      {lab(FY.best - 22, 'best')}
      <FCol c={1} keep={{ tex: '1', a: L(1, 0.4) }} go={{ tex: D(95), a: L(1, 0.55) }} best={{ tex: D(95), a: L(2, 0.1) }} win={{ side: 'go', a: L(1, 0.6) }} />
      <FCol c={2} keep={{ tex: '2', a: L(1, 0.4) }} go={{ tex: D(94), a: L(1, 0.7) }} best={{ tex: D(94), a: L(2, 0.2) }} win={{ side: 'go', a: L(1, 0.75) }} />
      <FCol c={3} keep={{ tex: '3', a: L(1, 0.4) }} go={{ tex: D(93), a: L(1, 0.85) }} best={{ tex: D(93), a: L(2, 0.3) }} win={{ side: 'go', a: L(1, 0.9) }} />
      <FCol c={4} keep={{ tex: D(80), a: 6 }} go={{ tex: D(89), a: 10 }} best={{ tex: D(89), a: L(2, 0.4) }} win={{ side: 'go', a: 14 }} />
      <FCol c={5} keep={{ tex: D(100), a: L(0, 0.08) }} go={{ tex: D(82), a: L(0, 0.3) }} best={{ tex: D(100), a: L(3, 0.35) }} win={{ side: 'keep', a: L(0, 0.75) }} />
      <FCol c={6} keep={{ tex: D(120), a: L(1, 0.2) }} go={{ tex: '\\text{--}', a: L(1, 0.25) }} best={{ tex: D(120), a: L(2, 0.8) }} win={{ side: 'keep', a: L(1, 0.3) }} />
      <RuleCard x={CORNER.x} y={CORNER.y} sc={CORNER.sc} a={0} />
      <Tx x={1480} y={300} a={L(2, 0.3)} w={400} size={36} weight={800} color={VIO_T}>each first card comes 1 time in 6</Tx>
      <Fx x={100} y={692} a={L(3, 0.62)} tex="120{+}100{+}89{+}95{+}94{+}93=591" size={48} />
      <Fx x={930} y={655} a={L(4, 0.2)} tex="\dfrac{591}{20\cdot 6}=\dfrac{591}{120}" size={52} />
      <Fx x={1310} y={655} a={L(5, 0.2)} tex="\dfrac{591\div 3}{120\div 3}=\dfrac{197}{40}" size={52} color={GREEN_T} />
      <Answer x={1730} y={520} value="D" start={L(5, 1)} chime={CHIME} />
    </>
  );
};

// ---------- deals: all 120 games ----------
const GX = (y: number) => 300 + (y - 1) * 140;
const GY = (x: number) => 205 + (x - 1) * 92;
const Cell: React.FC<{ x: number; y: number; a: number; v: number | string; keep: boolean }> = ({ x, y, a, v, keep }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: GX(y) + 4, top: GY(x), width: 132, height: 84, boxSizing: 'border-box', borderRadius: 14, background: keep ? GREEN_SOFT : C.violetSoft, border: `4px solid ${keep ? C.green : C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: keep ? GREEN_T : VIO_T, opacity: o, transform: `scale(${0.85 + 0.15 * o})` }}>
      {v}
    </div>
  );
};
const Bar: React.FC<{ x: number; a: number; text: string; color: string; soft: string; ink: string }> = ({ x, a, text, color, soft, ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: GX(1) + 4, top: GY(x), width: 840 * o - 8, height: 84, boxSizing: 'border-box', borderRadius: 14, background: soft, border: `4px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: ink, overflow: 'hidden', whiteSpace: 'nowrap' }}>
      {text}
    </div>
  );
};
const DEAL: Record<number, Record<number, number>> = {
  1: { 2: 18, 3: 17, 4: 16, 5: 20, 6: 24 },
  2: { 1: 18, 3: 16, 4: 16, 5: 20, 6: 24 },
  3: { 1: 17, 2: 16, 4: 16, 5: 20, 6: 24 },
  4: { 1: 16, 2: 15, 3: 14, 5: 20, 6: 24 },
};
const Deals: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const fixed = (r: number, ys: number[], a: (j: number) => number) =>
    ys.map((y, j) => <Cell key={`${r}-${y}`} x={r} y={y} a={a(j)} v={DEAL[r][y]} keep={y >= 4} />);
  return (
    <>
      <Tx x={110} y={140} a={4} w={190} size={34} weight={800} color={C.muted}>x ↓ y →</Tx>
      {range(6).map((i) => <Card key={`h${i}`} x={GX(i + 1) + 70} y={168} w={52} h={70} faces={up(i + 1)} ns={44} show={2} />)}
      {range(6).map((i) => <Card key={`r${i}`} x={215} y={GY(i + 1) + 42} w={56} h={78} faces={up(i + 1)} ns={46} show={2} />)}
      {range(6).map((xi) => range(6).map((yi) => {
        const x = xi + 1;
        const y = yi + 1;
        const blank = x === y && x <= 4;
        if (x >= 5 && f >= 0) return null;
        return <div key={`g${x}${y}`} style={{ position: 'absolute', left: GX(y) + 4, top: GY(x), width: 132, height: 84, boxSizing: 'border-box', borderRadius: 14, border: `3px dashed ${blank ? '#eceef3' : C.line}`, background: blank ? '#eef0f5' : 'transparent', opacity: ease(f, 6, 10) }} />;
      }))}
      {[5, 6].map((x) => <div key={x} style={{ position: 'absolute', left: GX(1) + 4, top: GY(x), width: 832, height: 84, borderRadius: 14, border: `3px dashed ${C.line}`, boxSizing: 'border-box', opacity: ease(f, 6, 10) }} />)}

      <Fx x={1170} y={118} a={L(1, 0.5)} tex="6\times5\times4=120" size={54} color={VIO_T} />
      <Tx x={1170} y={190} a={L(1, 0.75)} out={L(2, 0)} w={640} size={36} weight={800} color={C.muted}>all equally likely</Tx>
      <Tx x={1170} y={190} a={L(2, 0.05)} out={L(4, 0)} w={700} size={38} weight={800} color={VIO_T}>each first card: 5 × 4 = 20 games</Tx>
      <Tx x={1170} y={190} a={L(4, 0.05)} out={L(6, 0.15)} w={700} size={38} weight={800} color={VIO_T}>each 2nd card: 4 games</Tx>

      <Bar x={6} a={L(2, 0.3)} text="20 games × 6 = 120" color={C.green} soft={GREEN_SOFT} ink={GREEN_T} />
      <Bar x={5} a={L(2, 0.65)} text="20 games × 5 = 100" color={C.green} soft={GREEN_SOFT} ink={GREEN_T} />
      <Tx x={1170} y={GY(4) - 8} a={L(3, 0.5)} w={700} size={40} weight={900} color={GREEN_T}>keep: 20 × 4 = 80</Tx>
      {fixed(4, [5, 6], (j) => L(4, 0.5 + j * 0.28))}
      {fixed(4, [1, 2, 3], (j) => L(5, 0.3 + j * 0.27))}
      <Tx x={1170} y={GY(4) + 38} a={L(6, 0.2)} w={700} size={40} weight={900} color={VIO_T}>toss: 20+24+16+15+14 = 89</Tx>
      <Tx x={1170} y={GY(5) + 30} a={L(6, 0.65)} out={L(7, 0.05)} w={700} size={42} weight={800} color={C.ink}>89 = top of</Tx>
      <Fx x={1430} y={GY(5) + 12} a={L(6, 0.65)} out={L(7, 0.05)} tex="\dfrac{89}{20}" size={52} color={VIO_T} />

      {([[1, [2, 3, 4, 5, 6], 95, 0.02], [2, [1, 3, 4, 5, 6], 94, 0.33], [3, [1, 2, 4, 5, 6], 93, 0.64]] as [number, number[], number, number][]).map(([r, ys, tot, t0]) => (
        <div key={r}>
          {fixed(r, ys, (j) => L(7, t0 + j * 0.035))}
          <Tx x={1170} y={GY(r) + 14} a={L(7, t0 + 0.2)} w={300} size={52} weight={900} color={VIO_T}>= {tot}</Tx>
        </div>
      ))}
      <Fx x={300} y={766} a={L(7, 0.82)} tex="120{+}100{+}89{+}95{+}94{+}93=591" size={48} />
      <Fx x={1170} y={GY(5) + 10} a={L(8, 0.15)} tex="\dfrac{591}{120}=\dfrac{197}{40}" size={56} color={GREEN_T} />
      <Check a={L(8, 0.6)} x={1640} y={GY(5) + 40} />
    </>
  );
};
const Check: React.FC<{ a: number; x: number; y: number }> = ({ a, x, y }) => {
  const f = useCurrentFrame();
  const sc = Math.min(1.1, pop(f, a));
  if (f < a) return null;
  return (
    <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${sc})` }}>
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- traps ----------
const TrapRow: React.FC<{ y: number; a: number; tag: string; h?: number; pb?: number; extra?: React.ReactNode; children: React.ReactNode }> = ({ y, a, tag, h = 150, pb = 0, extra, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, a);
  return (
    <div style={{ position: 'absolute', left: 90, top: y, width: 1740, height: h, opacity: o, transform: `translateY(${(1 - ease(f, a, 12)) * 20}px)`, background: C.card, border: `5px solid ${C.red}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 30, padding: `0 30px ${pb}px`, boxSizing: 'border-box' }}>
      <div style={{ background: C.red, color: '#fff', borderRadius: 18, fontSize: 48, fontWeight: 900, padding: '4px 22px', whiteSpace: 'nowrap' }}>{tag}</div>
      {children}
      {extra}
    </div>
  );
};
const InRow: React.FC<{ a: number; children: React.ReactNode }> = ({ a, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, a, 10), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22 }}>{children}</div>;
};
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const st = ease(f, L(7, 0.55), 10);
  return (
    <>
      <TrapRow y={120} a={L(0, 0.1)} tag="B  97/20">
        <span style={{ fontSize: 42, fontWeight: 800 }}>keep the first-card 4:</span>
        <InRow a={L(1, 0.1)}><Tex tex="591-89+80=582" size={48} /><Tex tex="\dfrac{582}{120}=\dfrac{97}{20}" size={48} color={RED_T} /></InRow>
      </TrapRow>
      <TrapRow y={290} a={L(2, 0.1)} tag="C  49/10" h={215} pb={70} extra={<div style={{ position: 'absolute', left: 30, bottom: 16, opacity: ease(f, L(3, 0.1), 10), fontSize: 38, fontWeight: 800, whiteSpace: 'nowrap' }}><span style={{ color: GREEN_T }}>keep 4: 16 · 16 · 16</span><span style={{ color: C.muted }}>   vs   </span><span style={{ color: VIO_T }}>toss: 16 · 15 · 14</span><span style={{ color: RED_T }}>   → lose 0 + 1 + 2</span></div>}>
        <span style={{ fontSize: 42, fontWeight: 800 }}>toss a 2nd-card 4 too:</span>
        <InRow a={L(3, 0.6)}><Tex tex="0+1+2=3\text{ lost}" size={48} /></InRow>
        <InRow a={L(4, 0.1)}><Tex tex="\dfrac{588}{120}=\dfrac{49}{10}" size={48} color={RED_T} /></InRow>
      </TrapRow>
      <TrapRow y={520} a={L(5, 0.1)} tag="A  19/4">
        <span style={{ fontSize: 42, fontWeight: 800 }}>forget tossed cards are gone:</span>
        <InRow a={L(6, 0.1)}><Tex tex="\text{fresh deck: each card}=\dfrac{7}{2}" size={48} /><Tex tex="\Rightarrow\dfrac{19}{4}" size={48} color={RED_T} /></InRow>
      </TrapRow>
      <TrapRow y={690} a={L(7, 0.1)} tag="E  201/40">
        <InRow a={L(7, 0.25)}><Tex tex="\dfrac{201}{40}>\dfrac{197}{40}=\text{best plan}" size={48} /></InRow>
        <div style={{ marginLeft: 'auto', border: `7px solid ${C.red}`, color: C.red, borderRadius: 14, fontSize: 52, fontWeight: 900, padding: '0 20px', transform: `rotate(-6deg) scale(${1.5 - 0.5 * st})`, opacity: st, whiteSpace: 'nowrap' }}>IMPOSSIBLE</div>
      </TrapRow>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Tx x={960} y={130} a={4} w={1500} align="center" size={64} weight={900} color={C.violet}>Your turn: a variant</Tx>
      <Tx x={960} y={225} a={L(0, 0.1)} w={1700} align="center" size={52}>Same game, but five cards, numbered 1 to 5.</Tx>
      {range(5).map((i) => (
        <Card key={i} x={960 + (i - 2) * 230} y={500} w={140} h={196} faces={i === 0 ? flipTo(L(1, 0.25), 4) : down} show={L(0, 0.35 + i * 0.1)} border={i === 0 ? C.violet : undefined} />
      ))}
      <Tag x={500} y={625} a={L(1, 0.55)} color={C.violet} size={44}>keep?</Tag>
      <Tx x={960} y={735} a={L(1, 0.3)} w={1700} align="center" size={56} weight={900}>What's the best expected score now?</Tx>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Tx x={140} y={130} a={6} w={1100} size={54}>Five cards, numbered 1 to 5.</Tx>
    <Tx x={140} y={205} a={14} w={1100} size={54}>Same rules as before.</Tx>
    <Tx x={140} y={310} a={22} w={1100} size={60} weight={900} color={VIO_T}>Best expected score?</Tx>
    {range(5).map((i) => <Card key={i} x={230 + i * 160} y={560} w={120} h={168} faces={down} show={18 + i * 3} />)}
    <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const VX = (y: number) => 270 + (y - 1) * 140;
const VY = (x: number) => 270 + (x - 1) * 88;
const VCell: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10);
  if (o <= 0) return null;
  const keep = 3 * y > 15 - x - y;
  const v = Math.max(3 * y, 15 - x - y);
  return (
    <div style={{ position: 'absolute', left: VX(y) + 4, top: VY(x), width: 132, height: 80, boxSizing: 'border-box', borderRadius: 14, background: keep ? GREEN_SOFT : C.violetSoft, border: `4px solid ${keep ? C.green : C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: keep ? GREEN_T : VIO_T, opacity: o, transform: `scale(${0.85 + 0.15 * o})` }}>
      {v}
    </div>
  );
};
const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const rowCells = (x: number, t0: number, i: number) => range(5).map((j) => (j + 1 === x ? null : <VCell key={`${x}${j}`} x={x} y={j + 1} a={L(i, t0 + j * 0.06)} />));
  const badge = Math.min(1.08, pop(f, L(5, 0.88)));
  return (
    <>
      <Fx x={130} y={112} a={L(0, 0.1)} tex="5\times4\times3=60" size={52} color={VIO_T} />
      <Tx x={600} y={124} a={L(0, 0.55)} w={420} size={38} weight={800} color={C.muted}>12 games per first card</Tx>
      <Fx x={1040} y={112} a={L(1, 0.2)} tex="1+2+3+4+5=15" size={52} color={VIO_T} />
      {range(5).map((i) => <Card key={`h${i}`} x={VX(i + 1) + 70} y={236} w={50} h={66} faces={up(i + 1)} ns={42} show={2} />)}
      {range(5).map((i) => <Card key={`r${i}`} x={195} y={VY(i + 1) + 40} w={54} h={74} faces={up(i + 1)} ns={44} show={2} />)}
      {range(5).map((xi) => range(5).map((yi) => {
        const blank = xi === yi && xi < 4;
        if (xi === 4) return null;
        return <div key={`g${xi}${yi}`} style={{ position: 'absolute', left: VX(yi + 1) + 4, top: VY(xi + 1), width: 132, height: 80, boxSizing: 'border-box', borderRadius: 14, border: `3px dashed ${blank ? '#eceef3' : C.line}`, background: blank ? '#eef0f5' : 'transparent', opacity: ease(f, 6, 10) }} />;
      }))}
      <div style={{ position: 'absolute', left: VX(1) + 4, top: VY(5), width: 692, height: 80, borderRadius: 14, border: `3px dashed ${C.line}`, boxSizing: 'border-box', opacity: ease(f, 6, 10) }} />
      <Tx x={130} y={760} a={L(1, 0.5)} w={900} size={38} weight={800} color={C.muted}>keep y if it beats the average of the 3 cards left</Tx>

      {rowCells(1, 0.05, 2)}
      {rowCells(2, 0.35, 2)}
      {rowCells(3, 0.65, 2)}
      {([[1, 50, 12, 0.3], [2, 49, 24, 0.6], [3, 48, 36, 0.9]] as [number, number, number, number][]).map(([r, tt, kk, t0]) => (
        <Tx key={r} x={1000} y={VY(r) + 12} a={L(2, t0)} w={800} size={46} weight={800}>
          <span style={{ color: VIO_T }}>toss {tt}</span> <span style={{ color: C.muted }}>vs</span> <span style={{ color: GREEN_T }}>keep {kk}</span>
        </Tx>
      ))}
      {rowCells(4, 0.35, 3)}
      <Tx x={1000} y={VY(4) + 14} a={L(3, 0.1)} w={300} size={46} weight={900} color={GREEN_T}>KEEP 48</Tx>
      <Fx x={1250} y={VY(4) + 8} a={L(3, 0.4)} tex="\text{toss }10{+}9{+}9{+}15=43" size={46} color={VIO_T} />
      <Bar5 a={L(4, 0.12)} f={f} />
      <Fx x={1060} y={VY(5) + 88} a={L(4, 0.55)} out={L(5, 0.05)} tex="50{+}49{+}48{+}48{+}60=255" size={50} />
      <Fx x={1280} y={640} a={L(5, 0.2)} tex="\dfrac{255}{60}=\dfrac{17}{4}" size={56} color={GREEN_T} />
      {f >= L(5, 0.88) && (
        <div style={{ position: 'absolute', left: 1640, top: 640, width: 220, height: 170, borderRadius: 28, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${badge})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="\dfrac{17}{4}" size={54} color="#fff" />
        </div>
      )}
      <Chime at={L(5, 0.9)} />
    </>
  );
};
const Bar5: React.FC<{ a: number; f: number }> = ({ a, f }) => {
  const o = ease(f, a, 14);
  if (o <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: VX(1) + 4, top: VY(5), width: 692 * o, height: 80, boxSizing: 'border-box', borderRadius: 14, background: GREEN_SOFT, border: `4px solid ${C.green}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: GREEN_T, overflow: 'hidden', whiteSpace: 'nowrap' }}>12 games × 5 = 60</div>
      <Tx x={1000} y={VY(5) + 14} a={a + 8} w={600} size={46} weight={900} color={GREEN_T}>KEEP 60</Tx>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const card = (y: number, a: number, col: string, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 260, top: y, width: 1400, opacity: vis(f, a), transform: `translateY(${(1 - ease(f, a, 12)) * 24}px)`, background: C.card, border: `6px solid ${col}`, borderRadius: 28, padding: '26px 40px', boxSizing: 'border-box', fontSize: 58, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
  return (
    <>
      {card(170, L(0, 0.1), C.violet, <>Work <span style={{ color: VIO_T }}>backwards</span> from the last choice.</>)}
      {card(420, L(1, 0.1), C.green, <>Keep now, or the <span style={{ color: GREEN_T }}>average of going on</span>? Track the cards left.</>)}
      <SignOff start={at(s, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  second: Second,
  first: First,
  'first-rest': FirstRest,
  deals: Deals,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a big face-up 4 with two face-down cards behind it. No answer, no verdict.
const Back: React.FC<{ x: number; y: number; w: number; h: number; rot: number }> = ({ x, y, w, h, rot }) => (
  <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
    <rect x={x} y={y} width={w} height={h} rx={28} fill={C.violet} stroke="#fff" strokeWidth={10} />
    <rect x={x + 22} y={y + 22} width={w - 44} height={h - 44} rx={16} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={6} />
    <text x={x + w / 2} y={y + h / 2 + 4} fontSize={w * 0.45} fontWeight={900} fill="rgba(255,255,255,0.5)" textAnchor="middle" dominantBaseline="central" fontFamily="Nunito">◆</text>
  </g>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Stop', <span key="h">Here<span style={{ color: C.primary }}>?</span></span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Back x={400} y={40} w={230} h={322} rot={14} />
      <Back x={330} y={70} w={230} h={322} rot={5} />
      <g transform="rotate(-6 210 290)">
        <rect x={50} y={30} width={320} height={450} rx={32} fill="#fff" stroke={C.violet} strokeWidth={12} />
        <text x={210} y={262} fontSize={300} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" fontFamily="Nunito">4</text>
      </g>
      {range(5).map((i) => <Back key={i} x={60 + i * 118} y={530} w={84} h={104} rot={0} />)}
    </svg>
  </ThumbFrame>
);

export type { Scene };

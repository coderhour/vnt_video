import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hundred-is-out';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const AMB = '#f5a524';
const AMD = '#b86e00'; // amber for text
const RED = C.red;
const OK = C.green;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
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

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 56, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** Shown from `from` to `to`, hard cut at both ends (no blink between two pictures). */
const Cut: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -INF, to = INF, children }) => {
  const f = useCurrentFrame();
  return f < from || f >= to ? null : <>{children}</>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A number popping into the Venn (local coordinates, centre of the Venn = 0,0). */
const Cnt: React.FC<{ x: number; y: number; at: number; end?: number; size?: number; color: string; children: React.ReactNode }> = ({ x, y, at: a, end = INF, size = 84, color, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, a)})`, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), textShadow: '0 2px 0 rgba(255,255,255,0.7)' }}>
      {children}
    </div>
  );
};

/** The red rubber stamp. */
const Stamp: React.FC<{ x: number; y: number; start?: number; end?: number; text?: string; size?: number; rot?: number; opacity?: number; slam?: boolean }> = ({
  x, y, start = 0, end = INF, text = '× 5', size = 72, rot = -8, opacity = 1, slam = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = slam ? 1 + (1 - Math.min(1, pop(f, start))) * 1.2 : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${p})`, opacity: ease(f, start, 6) * opacity * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      border: `9px solid ${RED}`, color: RED, background: 'rgba(255,255,255,0.88)', borderRadius: 22, padding: '2px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 6px 18px rgba(239,67,67,0.25)' }}>
      {text}
    </div>
  );
};

// ---------- the Venn: two equal circles (never sized by their counts) ----------
// The "fives zone" is everything below CH in both circles: it cuts the left-only part, the lens and the right-only part.
const CH = 55;
const HC = Math.sqrt(230 * 230 - CH * CH); // half width of a circle at the zone's top edge
const LONG: [string, string] = ['multiples of 2', 'multiples of 3'];
type VennProps = {
  cx: number; cy: number; s?: number; start?: number; end?: number;
  labels?: [string, string]; labAt?: [number, number];
  lensAt?: number; flashes?: number[]; ringAt?: number; ringText?: string;
  zoneAt?: number; litL?: number; litR?: number; pieceFlashes?: number[]; leadAt?: number; children?: React.ReactNode;
};
const Venn: React.FC<VennProps> = ({
  cx, cy, s = 1, start = 0, end = INF, labels = ['× 2', '× 3'], labAt = [start, start], lensAt = INF, flashes = [], ringAt = INF, ringText,
  zoneAt = INF, litL = INF, litR = INF, pieceFlashes = [], leadAt = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  const flash = (ts: number[]) => Math.min(1, ts.reduce((a, t) => a + (f >= t && f < t + 16 ? Math.sin((Math.PI * (f - t)) / 16) : 0), 0));
  const lit = [ease(f, litL, 14), ease(f, litR, 14)];
  const zoneW = 800 * ease(f, zoneAt, 30);
  const ringP = ease(f, ringAt, 14);
  const leadP = ease(f, leadAt, 12);
  const off = labels === LONG ? 60 * s : 0;
  const ly = cy - s * 230 - 74 - (ringText ? 26 : 0);
  const side = [{ x: -160, col: GRN }, { x: 160, col: VIO }];
  return (
    <>
      <div style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${s})`, opacity: o }}>
        <svg width={1160} height={640} viewBox="-580 -320 1160 640" style={{ position: 'absolute', left: -580, top: -320, overflow: 'visible' }}>
          <defs>
            {side.map((c, k) => (
              <clipPath key={k} id={`vc${k}`}><circle cx={c.x} cy={0} r={230} /></clipPath>
            ))}
            <clipPath id="vz"><rect x={-400} y={CH} width={zoneW} height={400} /></clipPath>
          </defs>
          {side.map((c, k) => (
            <circle key={k} cx={c.x} cy={0} r={230} fill={c.col} fillOpacity={0.17} />
          ))}
          <g>
            <circle cx={160} cy={0} r={230} fill={AMB} fillOpacity={0.34 * ease(f, lensAt, 14)} clipPath="url(#vc0)" />
            <circle cx={160} cy={0} r={230} fill={AMB} fillOpacity={0.6 * flash(flashes)} clipPath="url(#vc0)" />
          </g>
          {zoneW > 0 && (
            <g clipPath="url(#vz)">
              {side.map((c, k) => <circle key={k} cx={c.x} cy={0} r={230} fill="#fff" fillOpacity={0.8} />)}
              {side.map((c, k) => (
                <circle key={k} cx={c.x} cy={0} r={230} fill={RED} fillOpacity={0.16 + 0.24 * lit[k]} />
              ))}
              <circle cx={160} cy={0} r={230} fill={AMB} fillOpacity={0.95 * flash(pieceFlashes)} clipPath="url(#vc0)" />
            </g>
          )}
          {side.map((c, k) => (
            <circle key={k} cx={c.x} cy={0} r={230} fill="none" stroke={c.col} strokeWidth={9} />
          ))}
          {zoneW > 0 && <line x1={-160 - HC} y1={CH} x2={Math.min(160 + HC, zoneW - 400)} y2={CH} stroke={RED} strokeWidth={9} strokeDasharray="22 12" />}
          {leadP > 0 && (
            <g opacity={leadP}>
              <circle cx={0} cy={106} r={13} fill={RED} stroke="#fff" strokeWidth={5} />
              <line x1={0} y1={106} x2={0} y2={106 + 164 * leadP} stroke={RED} strokeWidth={8} />
            </g>
          )}
          <rect x={-414} y={-254} width={828} height={508} rx={254} fill="none" stroke={OK} strokeWidth={9} strokeDasharray="26 16" opacity={ringP} />
        </svg>
        {ringText && ringP > 0.01 && (
          <div style={{ position: 'absolute', left: 414, top: 0, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * ringP})`, opacity: ringP, background: OK, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 18px rgba(33,196,93,0.35)' }}>{ringText}</div>
        )}
        {children}
      </div>
      {side.map((c, k) => (
        <div key={k} style={{ position: 'absolute', left: cx + (k === 0 ? -1 : 1) * (s * 160 + off), top: ly, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: c.col, opacity: ease(f, labAt[k], 10) * o }}>
          {labels[k]}
        </div>
      ))}
    </>
  );
};

/** Counts inside the Venn: left circle, right circle, lens (name + count), and the two halves of the fives zone. */
const NL: React.FC<{ at: number; n: string }> = ({ at: a, n }) => <Cnt x={-250} y={-30} at={a} color={GRN}>{n}</Cnt>;
const NR: React.FC<{ at: number; n: string }> = ({ at: a, n }) => <Cnt x={250} y={-30} at={a} color={VIO}>{n}</Cnt>;
const NM: React.FC<{ nameAt?: number; name?: string; at?: number; n?: string }> = ({ nameAt = -100, name = '× 6', at: a = INF, n }) => (
  <>
    <Cnt x={0} y={-60} at={nameAt} size={48} color={AMD}>{name}</Cnt>
    <Cnt x={0} y={4} at={a} size={72} color={AMD}>{n}</Cnt>
  </>
);
const NZ: React.FC<{ side: -1 | 1; nameAt?: number; name: string; at?: number; n: string }> = ({ side, nameAt = -100, name, at: a = -100, n }) => (
  <>
    <Cnt x={side * 215 - 60} y={106} at={nameAt} size={50} color={RED}>{name}</Cnt>
    <Cnt x={side * 215 + 74} y={106} at={a} size={72} color={RED}>{n}</Cnt>
  </>
);

// ---------- question card and the five choice chips ----------
const RM: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', margin: '0 -4px', whiteSpace: 'nowrap', fontWeight: 700 }}>{children}</span>
  );
};
const GM = 'rgba(12, 194, 129, 0.2)';
const RMc = 'rgba(239, 67, 67, 0.2)';
const CardBox: React.FC<{ w: number; sz: number; children: React.ReactNode }> = ({ w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 150, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const QCard: React.FC<{ w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ w, sz, m1 = INF, m2 = INF, m3 = INF }) => (
  <CardBox w={w} sz={sz}>
    How many whole numbers from <RM on={m1} color={GM}>1 to 100</RM> are multiples of <RM on={m2} color={GM}>2 or 3</RM> but are <RM on={m3} color={RMc}>not multiples of 5</RM>?
  </CardBox>
);
const VCard: React.FC<{ w: number; sz: number }> = ({ w, sz }) => (
  <CardBox w={w} sz={sz}>How many whole numbers from 1 to 80 are multiples of 3 or 5, but are <span style={{ whiteSpace: 'nowrap' }}>not multiples of 2?</span></CardBox>
);
const CHOICES = ['53', '54', '57', '60', '67'];
type Lit = { i: number; from: number; to?: number };
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; lit?: Lit[] }> = ({ x, y, pulses = [], lit = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const l = lit.some((q) => q.i === i && f >= q.from && f < (q.to ?? INF));
        return (
          <div key={i} style={{ background: l ? 'rgba(239,67,67,0.14)' : C.card, color: C.ink, border: `4px solid ${l ? RED : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ opacity: 0.6, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const NumTile: React.FC<{ x: number; y: number; n: string; color: string; size?: number; rot?: number }> = ({ x, y, n, color, size = 180, rot = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: size * 1.15, height: size, boxSizing: 'border-box', transform: `translate(-50%, -50%) rotate(${rot}deg)`, background: '#fff', border: `9px solid ${color}`, borderRadius: size * 0.16, color, fontSize: size * 0.52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 22px rgba(30,40,80,0.14)' }}>
    {n}
  </div>
);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const inn = wf(scene, 0, 'in'), hund = wf(scene, 0, 'one hundred'), out = wf(scene, 0, 'out'), why = wf(scene, 0, 'can you');
  const GX = 1010;
  const x99 = interpolate(f, [4, inn + 8], [640, 1430], clamp);
  const x100 = interpolate(f, [hund, out, out + 9, out + 18], [330, 868, 700, 640], clamp);
  // the bar stands up for 99, comes down behind it, and stops 100
  const bar = interpolate(f, [inn + 8, inn + 24], [-82, 0], clamp);
  const isIn = f >= inn + 8, isOut = f >= out;
  return (
    <>
      <div style={{ position: 'absolute', left: GX, top: 230, width: 830, height: 560, background: 'rgba(12,194,129,0.12)', border: `6px solid ${GRN}`, borderLeft: 'none', borderRadius: '0 40px 40px 0', boxSizing: 'border-box' }} />
      <NumTile x={x99} y={520} n="99" color={isIn ? GRN : C.ink} />
      <NumTile x={x100} y={520} n="100" color={isOut ? RED : C.ink} rot={interpolate(f, [out, out + 9, out + 18], [0, -9, 0], clamp)} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <g transform={`translate(${GX} 330) rotate(${bar})`}>
          <rect x={-14} y={0} width={28} height={420} rx={14} fill={AMB} />
        </g>
        <circle cx={GX} cy={330} r={30} fill={C.ink} />
        <rect x={GX - 14} y={210} width={28} height={110} rx={10} fill={C.ink} />
        <rect x={GX - 14} y={740} width={28} height={70} rx={10} fill={C.ink} />
      </svg>
      <Label x={1430} y={640} start={inn} size={72} weight={900} color={GRN}>in ✓</Label>
      <Label x={640} y={640} start={out} size={72} weight={900} color={RED}>out ✗</Label>
      <Chip x={640} y={250} center start={why} color={VIO} size={72}>Why?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'fifty-three'), wf(scene, 3, 'fifty-four'), wf(scene, 3, 'fifty-seven'), wf(scene, 4, 'sixty'), wf(scene, 4, 'sixty-seven')];
  return (
    <>
      <QCard w={1180} sz={52} m1={wf(scene, 1, 'from one')} m2={wf(scene, 1, 'two or three')} m3={wf(scene, 2, 'not multiples')} />
      <ChoiceRow x={60} y={480} pulses={pulses} />
      <Venn cx={1560} cy={380} s={0.55} />
      <Stamp x={1560} y={600} size={56} />
    </>
  );
};

// ---------- asked ----------
const Tick: React.FC<{ y: number; start: number; endAt: number; color: string; mark: string; end: string; children: React.ReactNode }> = ({ y, start, endAt, color, mark, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 68, height: 68, borderRadius: 34, background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, endAt, 8) }}>{mark}</div>
      {children}
      <span style={{ color, opacity: ease(f, endAt, 8) }}>→ {end}</span>
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const both = wf(scene, 2, 'both');
  const kick = wf(scene, 1, 'kicked out');
  const cx = 1560, cy = 680, s = 0.55;
  const h = ease(f, kick, 18);
  const on = wf(scene, 1, 'one hundred');
  return (
    <>
      <QCard w={1800} sz={50} />
      <ChoiceRow x={60} y={380} />
      <Tick y={510} start={wf(scene, 0, 'ninety-nine')} endAt={wf(scene, 0, 'in')} color={GRN} mark="✓" end="in">99: 3 yes, 5 no</Tick>
      <Tick y={615} start={on} endAt={kick} color={RED} mark="✗" end="out">100: 2 yes, 5 yes</Tick>
      <Tick y={720} start={wf(scene, 2, 'if two')} endAt={wf(scene, 2, 'counts')} color={AMD} mark="1" end="counts once">6: 2 yes, 3 yes</Tick>
      <Venn cx={cx} cy={cy} s={s} lensAt={both}>
        <Cnt x={245} y={0} at={wf(scene, 0, 'ninety-nine')} size={92} color={VIO}>99</Cnt>
        <Cnt x={0} y={0} at={both} size={92} color={AMD}>6</Cnt>
      </Venn>
      <Stamp x={1210} y={620} size={56} />
      {f >= on && (
        <div style={{ position: 'absolute', left: interpolate(h, [0, 1], [cx - 245 * s, 1210]), top: interpolate(h, [0, 1], [cy, 740]), transform: `translate(-50%, -50%) scale(${pop(f, on)})`, fontSize: 52, fontWeight: 900, color: h > 0 ? RED : GRN }}>100</div>
      )}
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={50} />
    <ChoiceRow x={60} y={380} />
    <Venn cx={600} cy={690} s={0.55} />
    <Stamp x={1070} y={700} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={586} tick={TICK} />
  </>
);
const VLAB: [string, string] = ['× 3', '× 5'];
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={52} />
    <Venn cx={600} cy={640} s={0.6} labels={VLAB} />
    <Stamp x={1070} y={650} size={56} text="× 2" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const VX = 740;
const VY = 495;
const RX = 1300; // right column

const List: SceneComponent = ({ scene }) => {
  const tw = wf(scene, 2, 'twice');
  return (
    <>
      <Venn cx={VX} cy={VY} labels={LONG} lensAt={wf(scene, 2, 'multiples of six')} flashes={[tw, tw + 18]}>
        <NL at={wf(scene, 0, 'fifty multiples')} n="50" />
        <NR at={wf(scene, 1, 'thirty-three multiples')} n="33" />
        <NM nameAt={wf(scene, 2, 'six')} at={wf(scene, 3, 'sixteen')} n="16" />
      </Venn>
      <EqSplit x={RX} y={230} color={GRN} parts={[[T`2`, wf(scene, 0, 'two times')], [T`{}\times 50`, wf(scene, 0, 'fifty')], [T`{}= 100`, wf(scene, 0, 'one hundred')]]} />
      <EqSplit x={RX} y={340} color={VIO} parts={[[T`3`, wf(scene, 1, 'three times')], [T`{}\times 33`, wf(scene, 1, 'thirty-three')], [T`{}= 99`, wf(scene, 1, 'ninety-nine')]]} />
      <EqSplit x={RX} y={450} parts={[[T`50`, wf(scene, 2, 'fifty')], [T`{}+ 33`, wf(scene, 2, 'plus')], [T`{}= 83`, wf(scene, 2, 'eighty-three')]]} />
      <EqSplit x={RX} y={560} color={AMD} parts={[[T`6`, wf(scene, 3, 'six times')], [T`{}\times 16`, wf(scene, 3, 'sixteen')], [T`{}= 96`, wf(scene, 3, 'ninety-six')]]} />
      <EqSplit x={RX} y={670} parts={[[T`83`, wf(scene, 3, 'take')], [T`{}- 16`, wf(scene, 3, 'sixteen away')], [T`{}= 67`, wf(scene, 3, 'sixty-seven')]]} />
    </>
  );
};

/** Pill under the Venn: numbers that sit in both parts of the fives zone, each popping when spoken. */
const Shared: React.FC<{ x: number; y: number; items: [string, number][] }> = ({ x, y, items }) => {
  const f = useCurrentFrame();
  return (
    <Chip x={x} y={y} center soft start={items[0][1]} color={RED} size={52}>
      {items.map(([n, t]) => <span key={n} style={{ opacity: ease(f, t, 6), padding: '0 8px' }}>{n}</span>)}
    </Chip>
  );
};

const Five: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = wf(scene, 0, 'kick');
  const both = wf(scene, 3, 'both');
  const t30 = wf(scene, 3, 'thirty');
  const ten = wf(scene, 1, 'multiple of ten', 2);
  const c10 = wf(scene, 1, 'ten of those');
  const fif = wf(scene, 2, 'multiple of fifteen', 2);
  return (
    <>
      <Venn cx={VX} cy={VY} labels={LONG} lensAt={-100} zoneAt={wf(scene, 0, 'which numbers')} litL={ten} litR={fif} pieceFlashes={[both, both + 18]} leadAt={t30}>
        <NL at={-100} n="50" />
        <NR at={-100} n="33" />
        <NM at={-100} n="16" />
        <NZ side={-1} name="× 10" nameAt={ten} at={c10} n="10" />
        <NZ side={1} name="× 15" nameAt={fif} at={wf(scene, 2, 'six')} n="6" />
      </Venn>
      <Stamp x={interpolate(f, [a1, a1 + 26], [1790, 1420], clamp)} y={185} start={a1} />
      <Label x={1580} y={125} start={a1 + 20} end={at(scene, 1)} size={96} color={RED}>?</Label>
      <Label x={RX} y={270} center={false} start={ten} size={56}>2 and 5 → × 10</Label>
      <EqSplit x={RX} y={345} parts={[[T`10 \times 10 = 100`, c10]]} />
      <Label x={RX} y={440} center={false} start={fif} size={56}>3 and 5 → × 15</Label>
      <EqSplit x={RX} y={515} parts={[[T`15`, wf(scene, 2, 'fifteen times')], [T`{}\times 6`, wf(scene, 2, 'times six')], [T`{}= 90`, wf(scene, 2, 'ninety')]]} />
      <EqSplit x={RX} y={625} color={RED} parts={[[T`10`, wf(scene, 3, 'ten')], [T`{}+ 6`, wf(scene, 3, 'plus')], [T`{}= 16`, wf(scene, 3, 'sixteen')]]} />
      <EqSplit x={RX} y={725} color={RED} parts={[[T`16`, wf(scene, 4, 'so take')], [T`{}- 3`, wf(scene, 4, 'three away')], [T`{}= 13`, wf(scene, 4, 'thirteen')]]} />
      <Shared x={VX} y={735} items={[['30', t30], ['60', wf(scene, 3, 'sixty')], ['90', wf(scene, 3, 'ninety')]]} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  return (
    <>
      <Confetti x={1700} y={690} start={end} seed={7} />
      <Venn cx={VX} cy={VY} start={-100} labels={LONG} lensAt={-100} zoneAt={-100} litL={-100} litR={-100}>
        <NL at={-100} n="50" />
        <NR at={-100} n="33" />
        <NM at={-100} n="16" />
        <NZ side={-1} name="× 10" n="10" />
        <NZ side={1} name="× 15" n="6" />
      </Venn>
      <EqSplit x={RX} y={300} size={72} parts={[[T`67`, wf(scene, 0, 'sixty-seven')], [T`{}- 13`, wf(scene, 0, 'minus')], [T`{}=`, wf(scene, 0, 'leaves')]]} />
      <EqSplit x={RX} y={430} size={110} parts={[[T`54`, wf(scene, 1, 'fifty-four')]]} color={OK} />
      <Chip x={RX} y={620} start={wf(scene, 2, 'choice b')} color={OK} size={64}>B ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: a block of thirty ----------
const kept = (n: number) => (n % 2 === 0 || n % 3 === 0) && n % 5 !== 0;
const TX = 60, TW = 98, TP = 104; // tile left, width, pitch
const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string) => wf(scene, i, p);
  // 21, 24, 27 and 28: speech onsets of the clip (words.json is off there, and "twenty-one" is also in "From twenty-one")
  const on: Record<number, number> = {
    2: w(1, 'two'), 3: w(1, 'three'), 4: w(1, 'four'), 6: w(1, 'six'), 8: w(1, 'eight'), 9: w(1, 'nine'),
    12: w(2, 'twelve'), 14: w(2, 'fourteen'), 16: w(2, 'sixteen'), 18: w(2, 'eighteen'),
    21: L(3) + 74, 22: w(3, 'twenty-two'), 24: L(3) + 155, 26: w(3, 'twenty-six'), 27: L(3) + 238, 28: L(3) + 282,
  };
  const last = L(5);
  const match = w(5, 'match');
  const six = w(5, 'six');
  const repeats = w(0, 'repeats'), reach = w(4, 'three blocks'), x16 = w(4, 'times sixteen');
  const rowY = [165, 255, 345, 465];
  const tile = (n: number, row: number) => {
    const k = kept(n);
    const p = row === 3 ? (k ? ease(f, match, 10) : 0) : k ? ease(f, on[n], 8) : 0;
    const dimAt = row === 3 ? match : lineEnd(scene, row + 1);
    const o = (k ? 1 : 1 - 0.62 * ease(f, dimAt, 12)) * (row === 1 || row === 2 ? 1 - 0.65 * ease(f, last, 12) : 1) * (row === 3 ? ease(f, last, 12) : 1);
    return (
      <div key={n} style={{ position: 'absolute', left: TX + ((n - 1) % 10) * TP, top: rowY[row], width: TW, height: 78, boxSizing: 'border-box', borderRadius: 16, border: `4px solid ${p > 0.5 ? GRN : '#d5dae3'}`, background: '#fff', opacity: o, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: 11, background: GRN, opacity: p }} />
        <span style={{ position: 'relative', color: p > 0.5 ? '#fff' : C.ink }}>{n}</span>
      </div>
    );
  };
  const counts: [string, number, number][] = [['6', w(4, 'six'), 0], ['4', w(4, 'four'), 1], ['6', w(4, 'plus six') + 14, 2], ['6', six, 3]];
  return (
    <>
      {Array.from({ length: 30 }, (_, i) => tile(i + 1, Math.floor(i / 10)))}
      {f >= last && Array.from({ length: 10 }, (_, i) => tile(91 + i, 3))}
      {counts.map(([n, t, r]) => <Label key={r} x={1145} y={rowY[r] + 4} start={t} size={56} weight={900} color={GRN}>{n}</Label>)}
      {/* the whole stretch 1 to 100 as three blocks and a last row */}
      {[0, 1, 2, 3].map((b) => {
        const o = ease(f, b === 3 ? last : repeats + b * 9, 10);
        const g = b === 3 ? ease(f, six, 10) : ease(f, reach + b * 9, 10);
        const x = 60 + b * 380;
        return (
          <div key={b} style={{ position: 'absolute', left: x, top: 575, width: 340, opacity: o }}>
            <div style={{ textAlign: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{b === 3 ? '91 to 100' : `${b * 30 + 1} to ${b * 30 + 30}`}</div>
            <svg width={340} height={102} style={{ display: 'block', marginTop: 6 }}>
              {Array.from({ length: b === 3 ? 10 : 30 }, (_, i) => {
                const k = kept(i + 1);
                const p = { x: 3 + (i % 10) * 34, y: 2 + Math.floor(i / 10) * 34, width: 28, height: 28, rx: 6 };
                return <g key={i}><rect {...p} fill="#d5dae3" />{k && <rect {...p} fill={GRN} opacity={g} />}</g>;
              })}
            </svg>
          </div>
        );
      })}
      {[0, 1, 2].map((b) => <Label key={b} x={230 + b * 380} y={745} start={x16} size={60} weight={900} color={GRN}>16</Label>)}
      <Label x={1370} y={745} start={six} size={60} weight={900} color={GRN}>6</Label>
      <Cut to={L(1)}>
        <EqSplit x={1220} y={200} parts={[[T`30 = 2 \times 15`, w(0, 'two')]]} />
        <EqSplit x={1220} y={300} parts={[[T`30 = 3 \times 10`, w(0, 'three')]]} />
        <EqSplit x={1220} y={400} parts={[[T`30 = 5 \times 6`, w(0, 'five')]]} />
      </Cut>
      <Cut from={L(1)} to={L(4)}>
        <Label x={1220} y={200} center={false} start={L(1)} size={56} color={GRN} weight={900}>keep: × 2 or × 3</Label>
        <Label x={1220} y={300} center={false} start={L(1)} size={56} color={RED} weight={900}>kick out: × 5</Label>
      </Cut>
      <EqSplit x={1220} y={200} parts={[[T`6`, w(4, 'six')], [T`{}+ 4`, w(4, 'four')], [T`{}+ 6`, w(4, 'plus six') + 14], [T`{}= 16`, w(4, 'sixteen')]]} />
      <EqSplit x={1220} y={310} parts={[[T`3`, w(4, 'three times')], [T`{}\times 16`, x16], [T`{}= 48`, w(4, 'forty-eight')]]} />
      <EqSplit x={1220} y={440} size={72} lastColor={OK} parts={[[T`48`, w(5, 'forty-eight')], [T`{}+ 6`, w(5, 'plus six')], [T`{}= 54`, w(5, 'fifty-four')]]} />
    </>
  );
};

// ---------- traps ----------
/** Words on one line, each appearing when it is spoken (the line never shifts). */
const Split: React.FC<{ x: number; y: number; parts: [string, number][] }> = ({ x, y, parts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: 60, fontWeight: 900 }}>
      {parts.map(([t, s]) => <span key={t} style={{ opacity: ease(f, s, 8) }}>{t}</span>)}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const lit: Lit[] = [
    { i: 4, from: wf(scene, 0, 'choice e'), to: L(1) },
    { i: 2, from: L(1), to: L(3) },
    { i: 3, from: L(3), to: L(4) },
    { i: 0, from: L(4) },
  ];
  const BX = 860;
  const v = { cx: 430, cy: 605, s: 0.75, start: -100, lensAt: -100 };
  const Head: React.FC<{ start: number; n: string; nAt: number; children: React.ReactNode }> = ({ start, n, nAt, children }) => (
    <Label x={BX} y={305} center={false} start={start} size={72} weight={900} color={RED}>{children}<span style={{ opacity: ease(f, nAt, 8) }}>: {n}</span></Label>
  );
  return (
    <>
      <ChoiceRow x={60} y={150} lit={lit} />
      <Card x={60} y={270} w={1800} h={560} start={-100} />
      <Cut to={L(1)}>
        <Venn {...v} zoneAt={wf(scene, 0, 'forgets')} />
        <Head start={wf(scene, 0, 'choice e')} n="67" nAt={wf(scene, 0, 'sixty-seven')}>Choice E</Head>
        <Label x={BX} y={450} center={false} start={wf(scene, 0, 'sixty-seven')} size={60} weight={900}>67 = every × 2 or × 3</Label>
        <Label x={BX} y={580} center={false} start={wf(scene, 0, 'forgets')} color={RED} size={60} weight={900}>the fives are still in</Label>
      </Cut>
      <Cut from={L(1)} to={L(3)}>
        <Venn {...v} zoneAt={-100} litL={wf(scene, 1, 'multiples')}>
          {(['fifteen', 'forty-five', 'seventy-five'] as const).map((p, k) => <Cnt key={p} x={108 + k * 100} y={98} at={wf(scene, 2, p)} size={65} color={VIO}>{['15', '45', '75'][k]}</Cnt>)}
        </Venn>
        <Head start={L(1) - 10} n="57" nAt={wf(scene, 1, 'fifty-seven')}>Choice C</Head>
        <Split x={BX} y={430} parts={[['kicks out', wf(scene, 1, 'kicks')], ['only', wf(scene, 1, 'only')], ['× 10', wf(scene, 1, 'ten')]]} />
        <EqSplit x={BX} y={535} size={72} parts={[[T`67 - 10 = 57`, wf(scene, 1, 'ten')]]} />
        <Label x={BX} y={670} center={false} start={wf(scene, 2, 'still')} color={RED} size={60} weight={900}>15, 45 and 75 must go too</Label>
      </Cut>
      <Cut from={L(3)} to={L(4)}>
        <Venn {...v} zoneAt={-100} litL={-100} litR={-100} />
        <Head start={L(3) - 10} n="60" nAt={wf(scene, 3, 'sixty')}>Choice D</Head>
        <Split x={BX} y={430} parts={[['kick out', wf(scene, 3, 'kicking')], ['only', wf(scene, 3, 'only')], ['7?', wf(scene, 3, 'seven')]]} />
        <Strike x={BX - 8} y={468} w={470} start={wf(scene, 3, 'we found')} />
        <EqSplit x={BX} y={535} size={72} parts={[[T`67 - 7 = 60`, wf(scene, 3, 'seven')]]} />
      </Cut>
      <Cut from={L(4)}>
        <Venn {...v} zoneAt={-100} litL={-100} litR={-100} />
        <Head start={L(4) - 10} n="53" nAt={wf(scene, 4, 'fifty-three')}>Choice A</Head>
        <Split x={BX} y={430} parts={[['kick out', wf(scene, 4, 'kicking')], ['14?', wf(scene, 4, 'fourteen')]]} />
        <Strike x={BX - 8} y={468} w={365} start={wf(scene, 4, "that's")} />
        <EqSplit x={BX} y={535} size={72} parts={[[T`67 - 14 = 53`, wf(scene, 4, 'fourteen')]]} />
        <Label x={BX + 400} y={430} center={false} start={wf(scene, 4, "that's")} color={RED} size={60} weight={900}>1 too many</Label>
      </Cut>
      {/* stays up from D into A: the same 13 answers both */}
      <Label x={BX} y={670} center={false} start={wf(scene, 3, 'thirteen')} color={RED} size={60} weight={900}>we found 13 to kick out</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1800} sz={50} />
    <Venn cx={760} cy={600} s={0.8} labels={VLAB} />
    <Stamp x={1400} y={600} start={wf(scene, 1, 'not')} text="× 2" slam />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 5);
  const cx = 680, cy = 475, X = 1230;
  const w = (i: number, p: string) => wf(scene, i, p);
  const t30 = w(3, 'thirty'), both = w(3, 'both');
  const x6 = wf(scene, 2, 'multiples of six', 2), x10 = wf(scene, 2, 'multiples of ten', 2);
  return (
    <>
      <Confetti x={1640} y={740} start={end} seed={5} />
      <Venn cx={cx} cy={cy} labels={VLAB} lensAt={w(1, 'both')} ringAt={w(1, 'thirty-seven')} ringText="37"
        zoneAt={w(2, 'even')} litL={x6} litR={x10} leadAt={t30} pieceFlashes={[both, both + 18]}>
        <NL at={w(0, 'twenty-six')} n="26" />
        <NR at={w(0, 'sixteen')} n="16" />
        <NM name={"×\u200a15"} nameAt={w(1, 'fifteen')} at={w(1, 'five')} n="5" />
        <NZ side={-1} name="× 6" nameAt={x6} at={w(2, 'thirteen')} n="13" />
        <NZ side={1} name="× 10" nameAt={x10} at={w(2, 'eight')} n="8" />
      </Venn>
      <Stamp x={1400} y={185} start={w(2, 'even')} text="× 2" />
      <Cut to={w(1, 'five')}>
        <EqSplit x={X} y={300} color={GRN} parts={[[T`3 \times 26 = 78`, w(0, 'twenty-six')]]} />
        <EqSplit x={X} y={410} color={VIO} parts={[[T`5 \times 16 = 80`, w(0, 'sixteen')]]} />
      </Cut>
      <Cut from={w(1, 'five')} to={at(scene, 2)}>
        <EqSplit x={X} y={410} color={AMD} parts={[[T`15 \times 5 = 75`, w(1, 'five')]]} />
      </Cut>
      <EqSplit x={X} y={300} parts={[[T`26 + 16 - 5`, w(1, 'so the list')], [T`{}= 37`, w(1, 'thirty-seven')]]} />
      <Cut from={at(scene, 2)} to={w(3, 'twenty-one')}>
        <EqSplit x={X} y={510} color={RED} parts={[[T`6 \times 13 = 78`, w(2, 'thirteen')]]} />
        <EqSplit x={X} y={610} color={RED} parts={[[T`10 \times 8 = 80`, w(2, 'eight')]]} />
      </Cut>
      <EqSplit x={X} y={410} color={RED} parts={[[T`13 + 8`, w(3, "that's")], [T`{}= 21`, w(3, 'twenty-one')]]} />
      <EqSplit x={X} y={510} color={RED} parts={[[T`21 - 2`, w(3, 'so kick')], [T`{}= 19`, w(3, 'nineteen')]]} />
      <Shared x={cx} y={735} items={[['30', t30], ['60', w(3, 'sixty')]]} />
      <EqSplit x={X} y={610} size={72} parts={[[T`37`, w(4, 'thirty-seven')], [T`{}- 19`, w(4, 'minus')], [T`{}=`, w(4, 'gives')]]} />
      <EqSplit x={X} y={715} size={96} color={OK} parts={[[T`18`, w(5, 'eighteen')]]} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const ov = wf(scene, 1, 'overlap');
  const lens = wf(scene, 0, 'overlap');
  return (
    <>
      <Cut to={L3}>
        <Venn cx={460} cy={560} s={0.75} lensAt={0} flashes={[lens, lens + 18]} zoneAt={L2} litL={L2} litR={L2} pieceFlashes={[ov, ov + 18]} />
      </Cut>
      <Cut to={L2}>
        <Label x={1330} y={420} start={wf(scene, 0, 'count')} size={64} weight={900} color={GRN}>Count each group,</Label>
        <Label x={1330} y={540} start={wf(scene, 0, 'take')} size={64} weight={900} color={AMD}>take the overlap away once.</Label>
      </Cut>
      <Cut from={L2} to={L3}>
        <Label x={1330} y={420} start={L2 - 10} size={64} weight={900} color={RED}>The kicked out numbers</Label>
        <Label x={1330} y={540} start={ov} size={64} weight={900} color={RED}>can overlap too.</Label>
      </Cut>
      <SignOff start={L3} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-list': List,
  'sol1-five': Five,
  'sol1-answer': Answer1,
  sol2: Blocks,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: the Venn with the red stamp beside it. No counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Fives,', 'Get', <span key="s" style={{ color: RED }}>Out!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <svg width={660} height={620} viewBox="0 0 660 620" style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={225} cy={270} r={165} fill={GRN} fillOpacity={0.2} stroke={GRN} strokeWidth={12} />
        <circle cx={435} cy={270} r={165} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={12} />
      </svg>
      <div style={{ position: 'absolute', left: 190, top: 0, fontSize: 84, fontWeight: 900, color: GRN, transform: 'translateX(-50%)' }}>× 2</div>
      <div style={{ position: 'absolute', left: 470, top: 0, fontSize: 84, fontWeight: 900, color: VIO, transform: 'translateX(-50%)' }}>× 3</div>
      <div style={{ position: 'absolute', left: 480, top: 530, transform: 'translate(-50%, -50%) rotate(-8deg)', border: `13px solid ${RED}`, color: RED, background: '#fff', borderRadius: 28, padding: '0 34px', fontSize: 112, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(239,67,67,0.3)' }}>× 5</div>
    </div>
  </ThumbFrame>
);

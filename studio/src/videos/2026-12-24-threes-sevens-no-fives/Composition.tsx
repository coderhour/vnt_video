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

export const SLUG = '2026-12-24-threes-sevens-no-fives';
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

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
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
const LONG: [string, string] = ['multiples of 3', 'multiples of 7'];
const CLEAN: [string, string] = ['× 3, not × 15', '× 7, not × 35'];
type VennProps = {
  cx: number; cy: number; s?: number; start?: number; end?: number;
  labels?: [string, string]; labAt?: [number, number];
  lensAt?: number; flashes?: number[]; ringAt?: number; ringText?: string;
  zoneAt?: number; litL?: number; litR?: number; pieceFlashes?: number[]; leadAt?: number; cutL?: number; cutR?: number; children?: React.ReactNode;
};
const Venn: React.FC<VennProps> = ({
  cx, cy, s = 1, start = 0, end = INF, labels = ['× 3', '× 7'], labAt = [start, start], lensAt = INF, flashes = [], ringAt = INF, ringText,
  zoneAt = INF, litL = INF, litR = INF, pieceFlashes = [], leadAt = INF, cutL = INF, cutR = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  const flash = (ts: number[]) => Math.min(1, ts.reduce((a, t) => a + (f >= t && f < t + 16 ? Math.sin((Math.PI * (f - t)) / 16) : 0), 0));
  const cut = [ease(f, cutL, 20), ease(f, cutR, 20)];
  const lit = [ease(f, litL, 14), ease(f, litR, 14)];
  const zoneW = 800 * ease(f, zoneAt, 30);
  const ringP = ease(f, ringAt, 14);
  const leadP = ease(f, leadAt, 12);
  const off = labels === LONG || labels === CLEAN ? 60 * s : 0;
  const ly = cy - s * 230 - 74 - (ringText ? 26 : 0);
  const side = [{ x: -160, col: GRN }, { x: 160, col: VIO }];
  return (
    <>
      <div style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${s})`, opacity: o }}>
        <svg width={1160} height={640} viewBox="-580 -320 1160 640" style={{ position: 'absolute', left: -580, top: -320, overflow: 'visible' }}>
          <defs>
            {side.map((c, k) => (
              <g key={k}>
                <clipPath id={`vc${k}`}><circle cx={c.x} cy={0} r={230} /></clipPath>
                <mask id={`vm${k}`} maskUnits="userSpaceOnUse" x={-700} y={-400} width={1400} height={800}>
                  <rect x={-700} y={-400} width={1400} height={800} fill="#fff" />
                  <rect x={-700} y={CH} width={1400} height={400} fill="#000" fillOpacity={cut[k]} />
                </mask>
              </g>
            ))}
            <clipPath id="vz"><rect x={-400} y={CH} width={zoneW} height={400} /></clipPath>
          </defs>
          {side.map((c, k) => (
            <circle key={k} cx={c.x} cy={0} r={230} fill={c.col} fillOpacity={0.17} mask={`url(#vm${k})`} />
          ))}
          {/* the lens is cut as soon as either circle is */}
          <g mask="url(#vm0)"><g mask="url(#vm1)">
            <circle cx={160} cy={0} r={230} fill={AMB} fillOpacity={0.34 * ease(f, lensAt, 14)} clipPath="url(#vc0)" />
            <circle cx={160} cy={0} r={230} fill={AMB} fillOpacity={0.6 * flash(flashes)} clipPath="url(#vc0)" />
          </g></g>
          {zoneW > 0 && (
            <g clipPath="url(#vz)">
              {side.map((c, k) => <circle key={k} cx={c.x} cy={0} r={230} fill="#fff" fillOpacity={0.8 * (1 - cut[k])} />)}
              {side.map((c, k) => (
                <circle key={k} cx={c.x} cy={0} r={230} fill={RED} fillOpacity={(0.16 + 0.24 * lit[k]) * (1 - cut[k])} />
              ))}
              <circle cx={160} cy={0} r={230} fill={AMB} fillOpacity={0.95 * flash(pieceFlashes)} clipPath="url(#vc0)" />
            </g>
          )}
          {side.map((c, k) => (
            <circle key={k} cx={c.x} cy={0} r={230} fill="none" stroke={c.col} strokeWidth={9} mask={`url(#vm${k})`} />
          ))}
          {zoneW > 0 && <line x1={-160 - HC} y1={CH} x2={Math.min(160 + HC, zoneW - 400)} y2={CH} stroke={RED} strokeWidth={9} strokeDasharray="22 12" opacity={1 - Math.min(cut[0], cut[1])} />}
          {side.map((c, k) => (
            <line key={k} x1={c.x - HC} y1={CH} x2={c.x + HC} y2={CH} stroke={c.col} strokeWidth={9} strokeLinecap="round" opacity={cut[k]} />
          ))}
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
const NM: React.FC<{ nameAt?: number; name?: string; at?: number; n?: string }> = ({ nameAt = -100, name = '× 21', at: a = INF, n }) => (
  <>
    <Cnt x={0} y={-68} at={nameAt} size={48} color={AMD}>{name}</Cnt>
    <Cnt x={0} y={4} at={a} size={72} color={AMD}>{n}</Cnt>
  </>
);
const NZ: React.FC<{ side: -1 | 1; nameAt?: number; name: string; at?: number; n: string }> = ({ side, nameAt = -100, name, at: a = -100, n }) => (
  <>
    <Cnt x={side * 215 - 48} y={106} at={nameAt} size={50} color={RED}>{name}</Cnt>
    <Cnt x={side * 215 + 60} y={106} at={a} size={72} color={RED}>{n}</Cnt>
  </>
);

// ---------- question card and the five choice chips ----------
const RM: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', margin: '0 -4px', whiteSpace: 'nowrap', fontWeight: p > 0 ? 800 : 700 }}>{children}</span>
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
    How many whole numbers from <RM on={m1} color={GM}>1 to 1000</RM> are multiples of <RM on={m2} color={GM}>3 or 7</RM>, but <RM on={m3} color={RMc}>not multiples of 5</RM>?
  </CardBox>
);
const VCard: React.FC<{ w: number; sz: number }> = ({ w, sz }) => (
  <CardBox w={w} sz={sz}>How many whole numbers from 1 to 200 are multiples of 2 or 5, but <span style={{ whiteSpace: 'nowrap' }}>not multiples of 3?</span></CardBox>
);
const CHOICES = ['285', '334', '343', '352', '428'];
type Lit = { i: number; from: number; to?: number };
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; lit?: Lit[] }> = ({ x, y, pulses = [], lit = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const l = lit.some((q) => q.i === i && f >= q.from && f < (q.to ?? INF));
        return (
          <div key={i} style={{ background: l ? 'rgba(239,67,67,0.14)' : C.card, color: C.ink, border: `4px solid ${l ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ opacity: 0.6, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Venn cx={920} cy={540} labels={LONG} labAt={[wf(scene, 0, 'threes'), wf(scene, 0, 'sevens')]} />
    <Stamp x={1520} y={330} start={wf(scene, 0, 'five')} slam />
    <Chip x={60} y={160} start={wf(scene, 0, "what's left")} color={VIO}>What's left?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['eighty-five', 'thirty-four', 'forty-three', 'fifty-two', 'twenty-eight'].map((w) => wf(scene, 3, w));
  return (
    <>
      <QCard w={1180} sz={52} m1={wf(scene, 1, 'from one')} m2={wf(scene, 1, 'three or seven')} m3={wf(scene, 2, 'not multiples')} />
      <ChoiceRow x={60} y={480} pulses={pulses} />
      <Venn cx={1560} cy={380} s={0.55} />
      <Stamp x={1560} y={600} size={56} />
    </>
  );
};

// ---------- asked ----------
const Tick: React.FC<{ y: number; start: number; color: string; mark: string; children: React.ReactNode }> = ({ y, start, color, mark, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 68, height: 68, borderRadius: 34, background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{mark}</div>
      {children}
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const both = wf(scene, 1, 'both');
  return (
    <>
      <QCard w={1800} sz={50} />
      <ChoiceRow x={60} y={380} />
      <Tick y={520} start={wf(scene, 0, 'gets in')} color={GRN} mark="✓">3 or 7 divides it → in</Tick>
      <Tick y={630} start={wf(scene, 0, 'kicked out')} color={RED} mark="✗">5 divides it → out</Tick>
      <Tick y={740} start={both} color={AMD} mark="1">both 3 and 7 → counts once</Tick>
      <Venn cx={1360} cy={690} s={0.55} lensAt={both} />
      <Stamp x={1740} y={690} size={56} />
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
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={52} />
    <Venn cx={600} cy={640} s={0.6} labels={['× 2', '× 5']} />
    <Stamp x={1070} y={650} size={56} text="× 3" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const VX = 740;
const VY = 510;
const RX = 1300; // right column

const Three: SceneComponent = ({ scene }) => (
  <>
    <Venn cx={VX} cy={VY} labels={LONG}>
      <NL at={wf(scene, 1, 'three hundred')} n="333" />
    </Venn>
    <EqSplit x={RX} y={300} parts={[[T`3`, wf(scene, 0, 'three times')], [T`{}\times 333`, wf(scene, 0, 'three hundred')], [T`{}= 999`, wf(scene, 0, 'nine hundred')]]} />
  </>
);

const Seven: SceneComponent = ({ scene }) => (
  <>
    <Venn cx={VX} cy={VY} labels={LONG} lensAt={wf(scene, 1, 'middle')}>
      <NL at={-100} n="333" />
      <NR at={wf(scene, 0, 'one hundred forty-two multiples')} n="142" />
      <NM nameAt={wf(scene, 1, 'multiples of twenty-one')} />
    </Venn>
    <EqSplit x={RX} y={300} parts={[[T`7`, wf(scene, 0, 'seven times')], [T`{}\times 142`, wf(scene, 0, 'one hundred')], [T`{}= 994`, wf(scene, 0, 'nine hundred')]]} />
    <Label x={RX} y={440} center={false} start={wf(scene, 1, 'twenty-one')} color={AMD}>first: 21</Label>
  </>
);

const Both: SceneComponent = ({ scene }) => {
  const tw = wf(scene, 1, 'twice');
  return (
    <>
      <Venn cx={VX} cy={VY} labels={LONG} lensAt={-100} flashes={[tw, tw + 18]}>
        <NL at={-100} n="333" />
        <NR at={-100} n="142" />
        <NM at={wf(scene, 0, 'forty-seven numbers')} n="47" />
      </Venn>
      <EqSplit x={RX} y={300} parts={[[T`21`, wf(scene, 0, 'twenty-one')], [T`{}\times 47`, wf(scene, 0, 'forty-seven')], [T`{}= 987`, wf(scene, 0, 'nine hundred')]]} />
      <EqSplit x={RX} y={430} parts={[[T`333`, wf(scene, 1, 'three hundred')], [T`{}+ 142`, wf(scene, 1, 'one hundred')], [T`{}= 475`, wf(scene, 1, 'four hundred')]]} />
      <EqSplit x={RX} y={560} parts={[[T`475`, wf(scene, 2, 'take')], [T`{}- 47`, wf(scene, 2, 'forty-seven')], [T`{}= 428`, wf(scene, 2, 'four hundred')]]} />
    </>
  );
};

const Five: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = wf(scene, 0, 'kick');
  const both = wf(scene, 3, 'both of those');
  const l105 = wf(scene, 3, 'one hundred five');
  const n9 = wf(scene, 4, 'nine multiples');
  return (
    <>
      <Venn cx={VX} cy={VY} labels={LONG} lensAt={-100} zoneAt={wf(scene, 0, 'which numbers')}
        litL={wf(scene, 1, 'fifteen')} litR={wf(scene, 2, 'thirty-five')} pieceFlashes={[both, both + 18]} leadAt={l105}>
        <NL at={-100} n="333" />
        <NR at={-100} n="142" />
        <NM at={-100} n="47" />
        <NZ side={-1} name="× 15" nameAt={wf(scene, 1, 'fifteen')} at={wf(scene, 1, 'sixty-six numbers')} n="66" />
        <NZ side={1} name="× 35" nameAt={wf(scene, 2, 'thirty-five')} at={wf(scene, 2, 'twenty-eight', 0, 0, 1)} n="28" />
      </Venn>
      <Stamp x={interpolate(f, [a1, a1 + 26], [1790, 1420], clamp)} y={200} start={a1} />
      <Label x={1580} y={140} start={a1 + 20} end={wf(scene, 1, 'if three')} size={96} color={RED}>?</Label>
      <Label x={RX} y={280} center={false} start={wf(scene, 1, 'fifteen')} size={56}>3 and 5 → × 15</Label>
      <EqSplit x={RX} y={360} parts={[[T`15`, wf(scene, 1, 'fifteen times')], [T`{}\times 66`, wf(scene, 1, 'sixty-six')], [T`{}= 990`, wf(scene, 1, 'nine hundred')]]} />
      <Label x={RX} y={460} center={false} start={wf(scene, 2, 'thirty-five')} size={56}>7 and 5 → × 35</Label>
      <EqSplit x={RX} y={540} parts={[[T`35`, wf(scene, 2, 'thirty-five times')], [T`{}\times 28`, wf(scene, 2, 'twenty-eight')], [T`{}= 980`, wf(scene, 2, 'nine hundred')]]} />
      <EqSplit x={RX} y={660} parts={[[T`66`, wf(scene, 3, 'sixty-six')], [T`{}+ 28`, wf(scene, 3, 'twenty-eight')], [T`{}= 94`, wf(scene, 3, 'ninety-four')]]} />
      <EqSplit x={RX} y={750} color={RED} parts={[[T`94`, wf(scene, 4, 'so take')], [T`{}- 9`, wf(scene, 4, 'nine away')], [T`{}= 85`, wf(scene, 5, 'eighty-five')]]} />
      <Chip x={VX} y={752} center soft start={l105} end={n9} color={RED} size={48}>105</Chip>
      <Chip x={VX} y={752} center soft start={n9} color={RED} size={48}>× 105: 9 numbers</Chip>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  return (
    <>
      <Venn cx={VX} cy={VY} labels={LONG} lensAt={-100} zoneAt={-100} litL={-100} litR={-100}>
        <NL at={-100} n="333" />
        <NR at={-100} n="142" />
        <NM at={-100} n="47" />
        <NZ side={-1} name="× 15" n="66" />
        <NZ side={1} name="× 35" n="28" />
      </Venn>
      <EqSplit x={RX} y={320} size={72} parts={[[T`428`, wf(scene, 0, 'four hundred')], [T`{}- 85 =`, wf(scene, 0, 'minus')]]} />
      <EqSplit x={RX} y={440} size={96} parts={[[T`343`, wf(scene, 1, 'three hundred')]]} color={OK} />
      <Chip x={RX} y={620} start={wf(scene, 2, 'choice c')} color={OK} size={64}>C ✓</Chip>
      <Confetti x={1600} y={500} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'kick');
  const b = wf(scene, 0, 'each circle');
  const c = wf(scene, 0, 'put');
  const x = interpolate(f, [a, a + 16, b, b + 16, c, c + 20], [240, 680, 680, 1160, 1160, 1580], clamp);
  const y = interpolate(f, [a, a + 16, c, c + 20], [540, 660, 660, 540], clamp);
  return (
    <>
      <Venn cx={920} cy={540} labels={LONG} zoneAt={-100} cutL={a + 16} cutR={b + 16} lensAt={c} />
      <Stamp x={x} y={y} start={a} />
    </>
  );
};

const Clean: SceneComponent = ({ scene }) => (
  <>
    <Venn cx={VX} cy={VY} labels={CLEAN} labAt={[wf(scene, 0, 'multiples of three'), wf(scene, 1, 'multiples of seven')]} cutL={-100} cutR={-100} lensAt={-100}>
      <NL at={wf(scene, 0, 'two hundred')} n="267" />
      <NR at={wf(scene, 1, 'one hundred fourteen')} n="114" />
      <NM nameAt={INF} at={wf(scene, 2, 'thirty-eight')} n="38" />
    </Venn>
    <EqSplit x={RX} y={320} color={GRN} parts={[[T`333`, wf(scene, 0, 'three hundred')], [T`{}- 66`, wf(scene, 0, 'minus')], [T`{}= 267`, wf(scene, 0, 'two hundred')]]} />
    <EqSplit x={RX} y={450} color={VIO} parts={[[T`142`, wf(scene, 1, 'one hundred')], [T`{}- 28`, wf(scene, 1, 'minus')], [T`{}= 114`, wf(scene, 1, 'one hundred fourteen')]]} />
    <Label x={RX} y={580} center={false} start={wf(scene, 2, 'middle')} color={AMD}>the middle:</Label>
    <EqSplit x={RX} y={660} color={AMD} parts={[[T`47`, wf(scene, 2, 'forty-seven')], [T`{}- 9`, wf(scene, 2, 'minus')], [T`{}= 38`, wf(scene, 2, 'thirty-eight')]]} />
  </>
);

const Answer2: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 2);
  const tw = wf(scene, 0, 'twice');
  return (
    <>
      <Venn cx={VX} cy={VY} labels={CLEAN} cutL={-100} cutR={-100} lensAt={-100} flashes={[tw, tw + 18]}>
        <NL at={-100} n="267" />
        <NR at={-100} n="114" />
        <NM nameAt={INF} at={-100} n="38" />
      </Venn>
      <EqSplit x={RX} y={320} parts={[[T`267`, wf(scene, 0, 'two hundred')], [T`{}+ 114`, wf(scene, 0, 'plus')], [T`{}= 381`, wf(scene, 0, 'three hundred')]]} />
      <EqSplit x={RX} y={440} size={72} parts={[[T`381`, wf(scene, 1, 'take')], [T`{}- 38 =`, wf(scene, 1, 'thirty-eight')]]} />
      <EqSplit x={RX} y={550} size={96} color={OK} parts={[[T`343`, wf(scene, 2, 'three hundred')]]} />
      <Confetti x={1600} y={560} start={end} seed={11} />
      <Chime start={end} />
      <Chip x={VX} y={670} center start={wf(scene, 3, 'each circle')} color={GRN} soft size={52}>Finish each circle, then mix</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const lit: Lit[] = [
    { i: 4, from: wf(scene, 0, 'choice e'), to: L(1) },
    { i: 1, from: L(1) + 8, to: L(3) },
    { i: 3, from: L(3) + 8, to: L(5) },
    { i: 0, from: L(5) + 8 },
  ];
  const VXt = 420, VYt = 600;
  const BX = 860;
  const n105 = wf(scene, 2, 'nine multiples');
  const back = wf(scene, 4, 'sneak');
  const R = (from: number, to: number, children: React.ReactNode) => (
    <Win from={from} to={to}>
      <Card x={60} y={270} w={1800} h={560} start={from} end={to} />
      {children}
    </Win>
  );
  return (
    <>
      <ChoiceRow x={60} y={150} lit={lit} />
      {R(L(0), L(1), <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(0)} lensAt={L(0)} zoneAt={wf(scene, 0, 'forgets')} />
        <Label x={BX} y={430} center={false} start={wf(scene, 0, 'four hundred')} size={60} weight={900}>428 = every × 3 or × 7</Label>
        <Label x={BX} y={560} center={false} start={wf(scene, 0, 'forgets')} color={RED} size={60} weight={900}>the fives are still in</Label>
      </>)}
      {R(L(1), L(3), <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(1)} lensAt={L(1)} zoneAt={L(1)} pieceFlashes={[n105, n105 + 18]} />
        <EqSplit x={BX} y={370} size={72} parts={[[T`428 - 94 = 334`, wf(scene, 1, 'ninety-four')]]} />
        <Label x={BX} y={520} center={false} start={n105} color={AMD} size={56} weight={900}>9 multiples of 105: in 94 twice</Label>
        <Label x={BX} y={640} center={false} start={wf(scene, 2, "can't")} color={RED} size={60} weight={900}>can't kick out twice!</Label>
      </>)}
      {R(L(3), L(5), <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(3)} lensAt={L(3)} zoneAt={L(3)} pieceFlashes={[back, back + 18]} />
        <EqSplit x={BX} y={370} size={72} parts={[[T`94 - 9 - 9`, wf(scene, 3, 'nine away')], [T`{}= 76`, wf(scene, 4, 'seventy-six')]]} />
        <EqSplit x={BX} y={500} size={72} parts={[[T`428 - 76 = 352`, wf(scene, 4, 'kicked out')]]} />
        <Label x={BX} y={640} center={false} start={back} color={RED} size={60} weight={900}>9 sneak back in</Label>
      </>)}
      {R(L(5), INF, <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(5)} lensAt={L(5)} zoneAt={L(5)} />
        <EqSplit x={BX} y={370} size={72} parts={[[T`428 - 143 = 285`, wf(scene, 5, 'one hundred')]]} />
        <Label x={BX} y={510} center={false} start={wf(scene, 5, 'one hundred')} size={60} weight={900}>kick out 143?</Label>
        <Strike x={BX - 8} y={548} w={400} start={wf(scene, 5, 'but only')} />
        <Label x={BX} y={640} center={false} start={wf(scene, 5, 'eighty-five', 0, 0, 1)} color={RED} size={60} weight={900}>only 85 to kick out</Label>
      </>)}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1800} sz={50} />
    <Venn cx={760} cy={600} s={0.8} labels={['× 2', '× 5']} />
    <Stamp x={1400} y={600} start={wf(scene, 1, 'not')} text="× 3" slam />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 5);
  const cx = 680, cy = 490, X = 1230;
  const l30 = wf(scene, 3, 'six multiples');
  return (
    <>
      <Venn cx={cx} cy={cy} labels={['× 2', '× 5']} lensAt={wf(scene, 1, 'both')} ringAt={wf(scene, 1, 'one hundred')} ringText="120"
        zoneAt={wf(scene, 2, 'threes')} litL={wf(scene, 2, 'multiples of six')} litR={wf(scene, 2, 'multiples of fifteen')}
        leadAt={l30} pieceFlashes={[l30, l30 + 18]}>
        <NL at={wf(scene, 0, 'one hundred')} n="100" />
        <NR at={wf(scene, 0, 'forty')} n="40" />
        <NM name="× 10" nameAt={wf(scene, 1, 'ten')} at={wf(scene, 1, 'twenty')} n="20" />
        <NZ side={-1} name="× 6" nameAt={wf(scene, 2, 'multiples of six')} at={wf(scene, 2, 'thirty-three')} n="33" />
        <NZ side={1} name="× 15" nameAt={wf(scene, 2, 'multiples of fifteen')} at={wf(scene, 2, 'thirteen')} n="13" />
      </Venn>
      <Stamp x={1400} y={200} start={wf(scene, 2, 'threes')} text="× 3" />
      <EqSplit x={X} y={300} parts={[[T`100 + 40 - 20`, wf(scene, 1, 'so the list')], [T`{}= 120`, wf(scene, 1, 'one hundred')]]} />
      <EqSplit x={X} y={420} end={at(scene, 3)} parts={[[T`6 \times 33 = 198`, wf(scene, 2, 'thirty-three')]]} />
      <EqSplit x={X} y={510} end={at(scene, 3)} parts={[[T`15 \times 13 = 195`, wf(scene, 2, 'thirteen')]]} />
      <EqSplit x={X} y={420} color={RED} parts={[[T`33 + 13`, wf(scene, 3, "that's")], [T`{}= 46`, wf(scene, 3, 'forty-six')]]} />
      <EqSplit x={X} y={510} color={RED} parts={[[T`46 - 6`, wf(scene, 3, 'so kick')], [T`{}= 40`, wf(scene, 3, 'forty')]]} />
      <Chip x={cx} y={752} center soft start={l30} color={RED} size={48}>× 30: 6 numbers</Chip>
      <EqSplit x={X} y={620} size={72} parts={[[T`120`, wf(scene, 4, 'one hundred')], [T`{}- 40 =`, wf(scene, 4, 'minus')]]} />
      <EqSplit x={X} y={720} size={96} color={OK} parts={[[T`80`, wf(scene, 5, 'eighty')]]} />
      <Confetti x={1740} y={740} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const ov = wf(scene, 1, 'overlap');
  return (
    <>
      <Win to={L2}>
        <Venn cx={460} cy={560} s={0.6} lensAt={0} />
        <Label x={1300} y={420} start={wf(scene, 0, 'count')} size={64} weight={900} color={GRN}>Count each group,</Label>
        <Label x={1300} y={540} start={wf(scene, 0, 'take')} size={64} weight={900} color={AMD}>take the overlap away once.</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Venn cx={460} cy={560} s={0.6} lensAt={0} zoneAt={0} pieceFlashes={[ov, ov + 18]} />
        <Label x={1300} y={420} start={wf(scene, 1, 'numbers')} size={64} weight={900} color={RED}>The kicked out numbers</Label>
        <Label x={1300} y={540} start={ov} size={64} weight={900} color={RED}>can overlap too.</Label>
      </Win>
      <SignOff start={L3} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-three': Three,
  'sol1-seven': Seven,
  'sol1-both': Both,
  'sol1-five': Five,
  'sol1-answer': Answer1,
  'sol2-idea': Idea,
  'sol2-clean': Clean,
  'sol2-answer': Answer2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: the Venn with the red stamp beside it. No counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No', <span key="s" style={{ color: RED }}>Fives</span>, 'Allowed!']}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <svg width={660} height={620} viewBox="0 0 660 620" style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={225} cy={270} r={165} fill={GRN} fillOpacity={0.2} stroke={GRN} strokeWidth={12} />
        <circle cx={435} cy={270} r={165} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={12} />
      </svg>
      <div style={{ position: 'absolute', left: 190, top: 0, fontSize: 84, fontWeight: 900, color: GRN, transform: 'translateX(-50%)' }}>× 3</div>
      <div style={{ position: 'absolute', left: 470, top: 0, fontSize: 84, fontWeight: 900, color: VIO, transform: 'translateX(-50%)' }}>× 7</div>
      <div style={{ position: 'absolute', left: 480, top: 530, transform: 'translate(-50%, -50%) rotate(-8deg)', border: `13px solid ${RED}`, color: RED, background: '#fff', borderRadius: 28, padding: '0 34px', fontSize: 112, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(239,67,67,0.3)' }}>× 5</div>
    </div>
  </ThumbFrame>
);

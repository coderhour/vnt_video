import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-glasses-share-drops';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet; // with glasses
const RED = C.red;
const GIRL = '#d6478f';
const BOY = C.blue;
const HAT = '#d97706';
const GREY = '#c6ccd9';
const MET = '#6f7a92';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (tokens as in words.json: lowercase, hyphens kept). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, skip = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/);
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
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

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

// ---------- icons ----------
const Specs: React.FC<{ w: number; color?: string }> = ({ w, color = VIO }) => (
  <svg width={w} height={w * 0.42} viewBox="0 0 100 42" style={{ flexShrink: 0 }}>
    <g fill="none" stroke={color} strokeWidth={8} strokeLinecap="round">
      <circle cx={25} cy={22} r={16} />
      <circle cx={75} cy={22} r={16} />
      <path d="M41 19 Q50 11 59 19" />
    </g>
  </svg>
);
const HatIcon: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 100 60" style={{ flexShrink: 0 }}>
    <path d="M24 44 C24 4 76 4 76 44 Z" fill={HAT} />
    <rect x={4} y={42} width={92} height={13} rx={6.5} fill={HAT} />
  </svg>
);
const KidIcon: React.FC<{ s: number; color: string; specs?: boolean }> = ({ s, color, specs }) => (
  <svg width={s} height={s * 1.2} viewBox="0 0 100 120" style={{ display: 'block' }}>
    <circle cx={50} cy={34} r={29} fill={color} />
    <path d="M8 118 Q8 70 50 70 Q92 70 92 118 Z" fill={color} />
    {specs && (
      <g fill="#fff" stroke={C.ink} strokeWidth={5}>
        <circle cx={37} cy={34} r={11} />
        <circle cx={63} cy={34} r={11} />
        <path d="M48 32 L52 32" />
      </g>
    )}
  </svg>
);
const Lock: React.FC<{ x: number; y: number; s: number; start: number; end?: number; color?: string }> = ({ x, y, s, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={s} height={s * 1.2} viewBox="0 0 100 120" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }}>
      <path d="M26 56 V36 A24 24 0 0 1 74 36 V56" fill="none" stroke={color} strokeWidth={13} />
      <rect x={10} y={52} width={80} height={62} rx={13} fill={color} />
      <circle cx={50} cy={78} r={9} fill="#fff" />
      <rect x={46} y={80} width={8} height={20} rx={4} fill="#fff" />
    </svg>
  );
};

// ---------- question card + choice row (one column so they never overlap) ----------
const CH = ['10', '15', '20', '30', '40'];
const ChoiceRow: React.FC<{ pulses?: number[]; greenAt?: number }> = ({ pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `5px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 28px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? 1 + 0.08 * Math.sin(Math.PI * ease(f, greenAt, 16)) : 1)})`, position: 'relative' }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
            {green && <span style={{ position: 'absolute', right: -24, top: -30, width: 54, height: 54, borderRadius: '50%', background: OK, border: '5px solid #fff', fontSize: 38, lineHeight: '54px', textAlign: 'center' }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const CARD: React.CSSProperties = { boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.36 };
const QBlock: React.FC<{ w: number; m?: (number | undefined)[]; pulses?: number[] }> = ({ w, m = [], pulses }) => {
  const f = useCurrentFrame();
  const mk = (i: number, t: string) => (m[i] === undefined ? <span>{t}</span> : <Mark on={m[i] as number}>{t}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: 128, width: w, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ ...CARD, ...fadeUp(f, 0, 8) }}>
        A group of {mk(0, '60 kids')} is on a trip. Of the girls, {mk(1, '30%')} wear glasses. Of the boys, {mk(2, '60%')} wear glasses. Of the whole group, {mk(3, '40%')} wear glasses. Then some boys who {mk(4, 'do not wear glasses')} join the group, and now {mk(5, '30%')} of the group wears glasses. {mk(6, 'How many boys joined?')}
      </div>
      <div style={fadeUp(f, 0, 8)}>
        <ChoiceRow pulses={pulses} />
      </div>
    </div>
  );
};

// ---------- the facts as a row of cells: label on top, percent below (no lengths, so nothing can be measured) ----------
type CellDef = { w: number; label: React.ReactNode; val: React.ReactNode; color: string; labelAt?: number; valAt?: number; hl?: number; hlEnd?: number; dashed?: boolean; icon?: 'specs' | 'hat' };
const Cells: React.FC<{ x: number; y: number; cells: CellDef[]; arrowBefore: number }> = ({ x, y, cells, arrowBefore }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, alignItems: 'center' }}>
      {cells.map((c, i) => {
        const la = c.labelAt ?? 0;
        const va = c.valAt ?? la;
        const lit = c.hl !== undefined && f >= c.hl && f < (c.hlEnd ?? INF);
        return (
          <div key={i} style={{ display: 'flex', gap: 20, alignItems: 'center', opacity: ease(f, la, 8) }}>
            {i === arrowBefore && <div style={{ width: 50, fontSize: 64, fontWeight: 900, color: MET, textAlign: 'center' }}>→</div>}
            <div style={{ width: c.w, height: 184, boxSizing: 'border-box', background: lit ? '#fff6dc' : '#fff', border: `6px ${c.dashed ? 'dashed' : 'solid'} ${c.color}`, borderRadius: 28, textAlign: 'center', whiteSpace: 'nowrap', paddingTop: 10, transform: `scale(${lit ? 1 + 0.05 * ease(f, c.hl as number, 8) : 1})` }}>
              <div style={{ fontSize: 48, fontWeight: 800, color: c.color, lineHeight: 1.25 }}>{c.label}</div>
              <div style={{ fontSize: c.dashed ? 50 : 72, fontWeight: 900, lineHeight: c.dashed ? '88px' : 1.2, color: C.ink, opacity: ease(f, va, 8), display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
                {c.val}
                {c.icon === 'specs' && <Specs w={84} />}
                {c.icon === 'hat' && <HatIcon w={84} />}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
const trip = (o: Partial<CellDef>[] = []): CellDef[] => ([
  { w: 310, label: 'of the girls', val: '30%', color: GIRL, icon: 'specs' },
  { w: 310, label: 'of the boys', val: '60%', color: BOY, icon: 'specs' },
  { w: 370, label: 'of all 60 kids', val: '40%', color: MET, icon: 'specs' },
  { w: 320, label: '+ ? boys', val: 'no glasses', color: BOY, dashed: true },
  { w: 330, label: 'new group', val: '30%', color: MET, icon: 'specs' },
] as CellDef[]).map((c, i) => ({ ...c, ...(o[i] ?? {}) }));

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const j = wf(scene, 0, 'join');
  const d = wf(scene, 0, 'percent');
  const q = wf(scene, 0, 'how');
  const kids: [number, number, string, boolean][] = [[330, 260, GIRL, true], [480, 230, BOY, false], [630, 260, GIRL, false], [260, 420, BOY, true], [410, 420, GIRL, false], [560, 420, BOY, true], [710, 420, GIRL, false]];
  return (
    <>
      <div style={{ position: 'absolute', left: 170, top: 190, width: 740 + 470 * ease(f, j, 40), height: 420, borderRadius: 210, background: '#fff', border: `6px solid ${GREY}`, boxSizing: 'border-box' }} />
      {kids.map(([x, y, c, g], i) => <div key={i} style={{ position: 'absolute', left: x, top: y }}><KidIcon s={110} color={c} specs={g} /></div>)}
      {range(3).map((i) => {
        const p = ease(f, j - 6 + i * 6, 40);
        return <div key={i} style={{ position: 'absolute', left: 1500 + i * 130 - 600 * p, top: 420 + Math.sin(p * Math.PI * 6) * 8, opacity: ease(f, j - 6 + i * 6, 10) }}><KidIcon s={110} color={BOY} /></div>;
      })}
      <Chip x={1590} y={230} center start={d} color={VIO} size={90}><Specs w={120} color="#fff" />% ↓</Chip>
      <Chip x={960} y={680} center start={q} color={BOY} size={64}>+ ? boys</Chip>
    </>
  );
};

// ---------- question / asked / pause ----------
const Question: SceneComponent = ({ scene }) => {
  const g = wf(scene, 1, 'thirty'), b = wf(scene, 2, 'sixty'), a = wf(scene, 2, 'forty'), n = wf(scene, 3, 'thirty');
  const sixty = wf(scene, 1, 'sixty');
  return (
    <>
      <QBlock w={1800} m={[sixty, g, b, a, wf(scene, 3, 'do not wear'), n, wf(scene, 4, 'how')]} pulses={['ten', 'fifteen', 'twenty', 'thirty', 'forty'].map((w) => wf(scene, 4, w))} />
      <Cells x={60} y={600} arrowBefore={4} cells={trip([
        { labelAt: wf(scene, 1, 'girls'), valAt: g },
        { labelAt: wf(scene, 2, 'boys'), valAt: b },
        { labelAt: sixty, valAt: a },
        { labelAt: wf(scene, 3, 'some'), valAt: wf(scene, 3, 'not') },
        { labelAt: wf(scene, 3, 'now'), valAt: n },
      ])} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const g = wf(scene, 0, 'girls'), b = wf(scene, 0, 'boys'), w = wf(scene, 0, 'whole'), j = wf(scene, 1, 'number');
  return (
    <>
      <QBlock w={1800} m={[undefined, undefined, undefined, undefined, wf(scene, 1, 'none'), undefined, j]} />
      <Cells x={60} y={600} arrowBefore={4} cells={trip([{ hl: g, hlEnd: b }, { hl: b, hlEnd: w }, { hl: w, hlEnd: j }, { hl: j }, { hl: w, hlEnd: j }])} />
    </>
  );
};

const Mini: React.FC<{ color: string; children: React.ReactNode; dashed?: boolean }> = ({ color, children, dashed }) => (
  <div style={{ background: '#fff', border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 999, padding: '2px 18px', fontSize: 48, fontWeight: 900, color, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14 }}>{children}</div>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QBlock w={1240} />
    <div style={{ position: 'absolute', left: 60, top: 735, display: 'flex', gap: 18 }}>
      <Mini color={GIRL}>girls 30% <Specs w={64} /></Mini>
      <Mini color={BOY}>boys 60% <Specs w={64} /></Mini>
      <Mini color={MET}>all 60 kids 40% <Specs w={64} /></Mini>
      <Mini color={BOY} dashed>+ ? boys, now 30% <Specs w={64} /></Mini>
    </div>
    <Countdown scene={scene} seconds={5} x={1590} y={440} tick={TICK} />
  </>
);

// ---------- dots: ten columns, one column = 10% ----------
const DX = 100, DS = 90, DT = 220, DR = 53;
const Dot: React.FC<{ col: number; row: number; color: string; op?: number; s?: number }> = ({ col, row, color, op = 1, s = 1 }) => (
  <div style={{ position: 'absolute', left: DX + col * DS + 22, top: DT + row * DR + 3, width: 46, height: 46, borderRadius: '50%', background: color, opacity: op, transform: `scale(${s})` }} />
);
/** Bracket with a label under columns [0, n). */
const Under: React.FC<{ n: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ n, y, start, end = INF, color = VIO, children }) => (
  <Win from={start} to={end}>
    <div style={{ position: 'absolute', left: DX + 10, top: y, width: n * DS - 20, height: 14, border: `5px solid ${color}`, borderTop: 'none', boxSizing: 'border-box' }} />
    <div style={{ position: 'absolute', left: DX + (n * DS) / 2 - 300, width: 600, top: y + 16, textAlign: 'center', fontSize: 50, fontWeight: 900, lineHeight: 1.2, color, whiteSpace: 'nowrap' }}>{children}</div>
  </Win>
);

const Same: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const nb = wf(scene, 0, 'new');
  const lk = wf(scene, 1, "doesn't");
  const p = ease(f, nb, 26);
  const ten = wf(scene, 2, 'ten'), forty = wf(scene, 2, 'forty', 1), tf = wf(scene, 2, 'twenty-four');
  return (
    <>
      <Win to={L2}>
        <Label x={960} y={170} start={wf(scene, 0, 'what')} size={64} weight={900}>What stays the same?</Label>
        <div style={{ position: 'absolute', left: 160, top: 420, width: 460, height: 150, background: VIO, borderRadius: '24px 0 0 24px', color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, transform: `scale(${1 + 0.05 * Math.sin(Math.PI * ease(f, wf(scene, 1, 'with'), 24))})`, zIndex: 1 }}>
          glasses <Specs w={100} color="#fff" />
        </div>
        <div style={{ position: 'absolute', left: 620, top: 420, width: 620, height: 150, background: GREY, color: C.ink, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>no glasses</div>
        <div style={{ position: 'absolute', left: 1246 + (1 - p) * 260, top: 420, width: 480, height: 150, boxSizing: 'border-box', background: '#fff', border: `6px dashed ${BOY}`, borderRadius: '0 24px 24px 0', color: BOY, fontSize: 52, lineHeight: 1.2, fontWeight: 900, textAlign: 'center', paddingTop: 6, opacity: p }}>+ new boys<div style={{ color: C.ink, opacity: ease(f, wf(scene, 0, "don't"), 8) }}>no glasses</div></div>
        <Lock x={345} y={290} s={90} start={lk} />
        <Label x={390} y={600} start={lk} size={56} weight={900} color={VIO}>doesn't change</Label>
        <Label x={1173} y={600} start={wf(scene, 0, "don't")} size={56} weight={900} color={MET}>only this part grows</Label>
      </Win>
      <Win from={L2 - 8}>
        {range(60).map((i) => {
          const col = Math.floor(i / 6);
          const on = col === 0 ? f >= ten : col < 4 && f >= forty + col * 4;
          return <Dot key={i} col={col} row={i % 6} color={on ? VIO : GREY} op={ease(f, L2 - 8 + col * 2, 8)} />;
        })}
        <Label x={DX + 450} y={150} start={L2 - 8} size={52} weight={900}>60 kids at the start</Label>
        <Under n={1} y={DT + 6 * DR + 8} start={ten} end={forty + 8}>10%</Under>
        <Under n={4} y={DT + 6 * DR + 8} start={forty}>40%</Under>
        <EqSplit x={1080} y={230} size={68} parts={[[T`10\%\text{ of }60`, ten], [T`= 6`, wf(scene, 2, 'six')]]} />
        <EqSplit x={1080} y={370} size={68} lastColor={VIO} parts={[[T`40\%\text{ of }60`, forty], [T`= 24`, tf]]} />
        <Chip x={1080} y={510} start={tf} color={VIO} size={56}>24 kids <Specs w={90} color="#fff" /></Chip>
      </Win>
    </>
  );
};

/** "= ?" until the answer is spoken, then "= n". */
const Unknown: React.FC<{ ans: number; n: number }> = ({ ans, n }) => {
  const f = useCurrentFrame();
  const on = f >= ans;
  return <span style={{ display: 'inline-block', transform: `scale(${on ? 1 + 0.12 * Math.sin(Math.PI * ease(f, ans, 16)) : 1})`, transformOrigin: '0 50%' }}><Tex tex={on ? `= ${n}` : '=\\ ?'} size={76} color={on ? OK : C.ink} /></span>;
};

const Group: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const third = wf(scene, 1, 'third'), eight = wf(scene, 1, 'eight');
  const ten = wf(scene, 2, 'ten'), eighty = wf(scene, 2, 'eighty');
  const ans = wf(scene, 4, 'twenty');
  const m = ease(f, third, 24);
  const BY = DT + 8 * DR + 6;
  return (
    <>
      <Confetti x={400} y={790} start={ans} seed={11} />
      {range(24).map((i) => {
        const a = [Math.floor(i / 6), i % 6], b = [Math.floor(i / 8), i % 8];
        return <Dot key={i} col={a[0] + (b[0] - a[0]) * m} row={a[1] + (b[1] - a[1]) * m} color={VIO} />;
      })}
      {range(56).map((i) => {
        const col = 3 + Math.floor(i / 8);
        return <Dot key={i} col={col} row={i % 8} color={i >= 36 && f >= ans ? BOY : GREY} op={ease(f, ten + (col - 3) * 10, 8)} />;
      })}
      <Lock x={120} y={132} s={62} start={0} />
      <Label x={200} y={142} center={false} start={wf(scene, 0, 'twenty-four')} size={52} weight={900} color={VIO}>still 24 kids</Label>
      <Under n={3} y={BY} start={third + 20}>30%</Under>
      <Label x={DX + 7.75 * DS} y={BY + 16} start={ans} size={50} weight={900} color={BOY}>20 boys joined</Label>
      <EqSplit x={1080} y={150} size={64} parts={[[T`30\%\text{ of the group}`, wf(scene, 0, 'thirty')], [T`= 24`, wf(scene, 0, 'percent')]]} />
      <EqSplit x={1080} y={270} size={64} parts={[[T`10\%\ \to\ 24 \div 3`, third], [T`= 8`, eight]]} />
      <EqSplit x={1080} y={390} size={64} parts={[[T`100\%\ \to\ 10 \times 8`, ten], [T`= 80`, eighty]]} />
      <EqSplit x={1080} y={530} size={76} parts={[[T`80 - 60`, wf(scene, 3, 'eighty')], [<Unknown key="u" ans={ans} n={20} />, wf(scene, 3, 'number')]]} />
      <div style={{ position: 'absolute', left: 850, top: 742, opacity: ease(f, at(scene, 3), 10) }}><ChoiceRow greenAt={ans} /></div>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- extra: the girls and the boys ----------
const Extra: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const T4 = wf(scene, 4, 'there'); // the check mark stays up >= 2 s
  const X = (v: number) => 360 + (v - 30) * 40;
  const NY = 380;
  const g10 = wf(scene, 1, 'ten'), g20 = wf(scene, 1, 'twenty');
  const pt = [
    { v: 30, t: 'girls 30%', c: GIRL, at: L(1) - 8 },
    { v: 40, t: 'group 40%', c: VIO, at: wf(scene, 1, "group's") },
    { v: 60, t: 'boys 60%', c: BOY, at: L(1) - 8 },
  ];
  const up = ease(f, L(3), 16);
  const by = 590 - 420 * up;
  return (
    <>
      <Win to={L(1)}>
        {[{ x: 500, t: 'of the girls', v: '30%', c: GIRL, a: wf(scene, 0, "girls'") }, { x: 1040, t: 'of the boys', v: '60%', c: BOY, a: wf(scene, 0, "boys'") }].map((k) => (
          <div key={k.x} style={{ position: 'absolute', left: k.x, top: 270, width: 380, height: 220, boxSizing: 'border-box', background: '#fff', border: `6px solid ${k.c}`, borderRadius: 30, textAlign: 'center', opacity: ease(f, k.a, 8), color: k.c, fontWeight: 900, fontSize: 52, paddingTop: 16 }}>
            {k.t}<div style={{ fontSize: 88, lineHeight: 1.2, color: C.ink }}>{k.v}</div>
          </div>
        ))}
        <Chip x={960} y={580} center start={wf(scene, 0, "didn't")} color={HAT} size={60}>not used… okay?</Chip>
      </Win>
      <Win from={L(1) - 8} to={L(3)}>
        <div style={{ position: 'absolute', left: X(30), top: NY - 4, width: X(60) - X(30), height: 8, borderRadius: 4, background: GREY }} />
        {[{ a: 30, b: 40, t: '10', s: g10, c: GIRL }, { a: 40, b: 60, t: '20', s: g20, c: BOY }].map((k) => (
          <Win key={k.t} from={k.s}>
            <div style={{ position: 'absolute', left: X(k.a) + 8, top: NY - 66, width: X(k.b) - X(k.a) - 16, height: 34, border: `6px solid ${k.c}`, borderBottom: 'none', boxSizing: 'border-box' }} />
            <div style={{ position: 'absolute', left: (X(k.a) + X(k.b)) / 2 - 100, width: 200, top: NY - 152, textAlign: 'center', fontSize: 64, fontWeight: 900, color: k.c }}>{k.t}</div>
          </Win>
        ))}
        {pt.map((k) => (
          <Win key={k.v} from={k.at}>
            <div style={{ position: 'absolute', left: X(k.v) - 20, top: NY - 20, width: 40, height: 40, borderRadius: '50%', background: k.c }} />
            <div style={{ position: 'absolute', left: X(k.v) - 200, width: 400, top: NY + 32, textAlign: 'center', fontSize: 52, fontWeight: 900, color: k.c }}>{k.t}</div>
          </Win>
        ))}
        <Label x={960} y={500} start={wf(scene, 2, 'twice')} size={52} weight={900}>twice as close to the girls → twice as many girls</Label>
      </Win>
      {/* two girl blocks to one boy block, 20 kids each */}
      <Win from={wf(scene, 2, 'twice', 1)} to={T4}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 360 + i * 400, top: by, width: 392, height: 84, borderRadius: 18, background: i < 2 ? GIRL : BOY }} />
        ))}
        <Label x={756} y={by + 94} start={wf(scene, 2, 'forty')} size={56} weight={900} color={GIRL}>40 girls</Label>
        <Label x={1356} y={by + 94} start={wf(scene, 2, 'twenty')} size={56} weight={900} color={BOY}>20 boys</Label>
      </Win>
      <EqSplit x={756} y={380} center size={62} end={T4} color={GIRL} parts={[[T`30\%\text{ of }40`, L(3) + 14], [T`= 12`, wf(scene, 3, 'twelve')]]} />
      <EqSplit x={1356} y={380} center size={62} end={T4} color={BOY} parts={[[T`60\%\text{ of }20`, wf(scene, 3, 'sixty')], [T`= 12`, wf(scene, 3, 'twelve', 1)]]} />
      <EqSplit x={960} y={530} center size={80} end={T4} color={VIO} parts={[[T`12 + 12`, wf(scene, 3, 'together')], [T`= 24`, wf(scene, 3, 'twenty-four')], [<span key="y" style={{ color: OK, fontSize: 80 }}>✓</span>, wf(scene, 3, 'matches')]]} />
      <Win from={T4 - 8}>
        {[{ x: 200, a: T4 - 20, t: 'there at the start', bg: BOY, dash: false }, { x: 1020, a: wf(scene, 4, 'same'), t: 'joined later', bg: '#fff', dash: true }].map((k) => (
          <div key={k.x} style={{ position: 'absolute', left: k.x, top: 250, width: 700, height: 250, boxSizing: 'border-box', borderRadius: 32, background: k.bg, border: `6px ${k.dash ? 'dashed' : 'solid'} ${BOY}`, color: k.dash ? BOY : '#fff', textAlign: 'center', fontWeight: 900, fontSize: 84, paddingTop: 26, opacity: ease(f, k.a, 8) }}>
            20 boys<div style={{ fontSize: 60 }}>{k.t}</div>
          </div>
        ))}
        <Label x={960} y={580} start={wf(scene, 4, 'chance')} size={60} weight={900} color={MET}>same number, just by chance</Label>
      </Win>
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const low = wf(scene, 4, 'low');
  const rows = [
    { tot: '70', pct: '≈ 34%', v: 'too high', s: wf(scene, 1, 'add'), t: wf(scene, 1, 'twenty-four'), p: wf(scene, 1, 'thirty-four'), e: wf(scene, 1, 'too') },
    { tot: '75', pct: '= 32%', v: 'too high', s: wf(scene, 2, 'add'), t: wf(scene, 2, 'twenty-four'), p: wf(scene, 2, 'thirty-two'), e: wf(scene, 2, 'too') },
    { tot: '80', pct: '= 30%', v: '✓', s: wf(scene, 3, 'add'), t: wf(scene, 3, 'twenty-four'), p: wf(scene, 3, 'thirty'), e: wf(scene, 3, "that's") },
    { tot: '', pct: '', v: 'below 30%: too low', s: wf(scene, 4, 'thirty'), t: INF, p: INF, e: low },
    { tot: '', pct: '', v: 'below 30%: too low', s: wf(scene, 4, 'forty'), t: INF, p: INF, e: low },
  ];
  const list = wf(scene, 0, 'choices');
  return (
    <>
      <Chip x={960} y={132} center start={wf(scene, 0, 'number')} color={VIO} size={54}><Specs w={90} color="#fff" /> 24 every time</Chip>
      {rows.map((r, i) => {
        const y = 240 + i * 98;
        const win = i === 2 && f >= r.e;
        const o = (a: number) => ease(f, a, 8);
        const dim = i > 2 && f >= low;
        return (
          <div key={i} style={{ position: 'absolute', left: 160, top: y, width: 1600, height: 88, boxSizing: 'border-box', background: win ? '#e3f9eb' : '#fff', border: `5px solid ${win ? OK : f >= r.s && f < r.e ? VIO : 'transparent'}`, borderRadius: 22, fontSize: 56, fontWeight: 900, lineHeight: '78px', whiteSpace: 'nowrap', opacity: ease(f, list + i * 4, 8) }}>
            <span style={{ position: 'absolute', left: 36, color: VIO }}>{'ABCDE'[i]}</span>
            <span style={{ position: 'absolute', left: 120, color: dim ? MET : C.ink }}>+{CH[i]} boys</span>
            {r.tot && <span style={{ position: 'absolute', left: 500, opacity: o(r.t) }}>24 out of {r.tot}</span>}
            {r.pct && <span style={{ position: 'absolute', left: 930, opacity: o(r.p) }}>{r.pct}</span>}
            <span style={{ position: 'absolute', left: r.tot ? 1240 : 930, opacity: o(r.e), color: i === 2 ? OK : RED }}>{r.v}</span>
          </div>
        );
      })}
      <Chip x={960} y={744} center start={wf(scene, 5, 'few')} color={VIO} size={52}>few choices + quick tests → test them</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const cards: { l: string; v: string; s: number; x: number; y: number; cross: number; a: [string, number]; b: [string, number] }[] = [
    { l: 'A', v: '10', s: L(0), x: 60, y: 140, cross: wf(scene, 1, "don't"), a: ['40 − 30 = 10', wf(scene, 0, 'forty')], b: ['40% of 60 kids, 30% of 80 kids', wf(scene, 1, 'sixty')] },
    { l: 'B', v: '15', s: L(2), x: 980, y: 140, cross: wf(scene, 2, "isn't"), a: ['24 out of 75 = 32%', wf(scene, 2, 'thirty-two')], b: ['close, but not 30%', wf(scene, 2, "isn't")] },
    { l: 'D', v: '30', s: L(3), x: 60, y: 490, cross: wf(scene, 3, 'not'), a: ['30% is the new percent', wf(scene, 3, 'new')], b: ['not a number of boys', wf(scene, 3, 'not')] },
    { l: 'E', v: '40', s: L(4), x: 980, y: 490, cross: wf(scene, 4, 'question'), a: ['40 girls on the trip', wf(scene, 4, 'girls')], b: ['asked: boys who joined', wf(scene, 4, 'boys')] },
  ];
  return (
    <>
      {cards.map((c) => (
        <div key={c.l}>
          <Card x={c.x} y={c.y} w={880} h={330} start={c.s} />
          <Label x={c.x + 44} y={c.y + 24} center={false} start={c.s} size={72} weight={900} color={RED}>
            {c.l}<span style={{ color: C.ink, marginLeft: 26, position: 'relative' }}>{c.v} boys
              <span style={{ position: 'absolute', left: -8, top: '50%', height: 9, borderRadius: 5, background: RED, width: `${104 * ease(f, c.cross, 10)}%`, opacity: f >= c.cross ? 1 : 0 }} />
            </span>
          </Label>
          <Label x={c.x + 44} y={c.y + 134} center={false} start={c.a[1]} size={60} weight={900}>{c.a[0]}</Label>
          <Label x={c.x + 44} y={c.y + 228} center={false} start={c.b[1]} size={52} weight={900} color={RED}>{c.b[0]}</Label>
        </div>
      ))}
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; a2?: number; a3?: number }> = ({ w, a2 = -20, a3 = -20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 140, width: w, ...CARD, ...fadeUp(f, 0, 8) }}>
      80 kids are at a camp, and 35% of them wear hats. <span style={{ opacity: ease(f, a2, 10) }}>Then some kids without hats join, and now 20% of the group wears hats. </span><span style={{ opacity: ease(f, a3, 10) }}>How many kids joined?</span>
    </div>
  );
};
const camp = (o: Partial<CellDef>[] = []): CellDef[] => ([
  { w: 360, label: 'of 80 kids', val: '35%', color: MET, icon: 'hat' },
  { w: 320, label: '+ ? kids', val: 'no hats', color: BOY, dashed: true },
  { w: 360, label: 'new group', val: '20%', color: MET, icon: 'hat' },
] as CellDef[]).map((c, i) => ({ ...c, ...(o[i] ?? {}) }));
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1800} a2={at(scene, 1)} a3={wf(scene, 1, 'how')} />
    <Cells x={385} y={480} arrowBefore={2} cells={camp([
      { labelAt: wf(scene, 0, 'eighty'), valAt: wf(scene, 0, 'thirty-five') },
      { labelAt: wf(scene, 1, 'some'), valAt: wf(scene, 1, 'without') },
      { labelAt: wf(scene, 1, 'now'), valAt: wf(scene, 1, 'twenty') },
    ])} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1200} />
    <Cells x={60} y={560} arrowBefore={2} cells={camp()} />
    <Countdown scene={scene} seconds={5} x={1600} y={460} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fifth = wf(scene, 1, 'one'), five = wf(scene, 1, 'five');
  const ans = wf(scene, 3, 'sixty');
  const t28 = wf(scene, 0, 'twenty-eight');
  return (
    <>
      <Confetti x={480} y={730} start={ans} seed={5} />
      <EqSplit x={100} y={150} size={64} parts={[[T`10\%\text{ of }80`, 0], [T`= 8`, wf(scene, 0, 'eight')]]} />
      <EqSplit x={800} y={150} size={64} parts={[[T`30\%`, wf(scene, 0, 'thirty')], [T`= 24`, wf(scene, 0, 'twenty-four')]]} />
      <EqSplit x={1330} y={150} size={64} parts={[[T`5\%`, wf(scene, 0, 'five')], [T`= 4`, wf(scene, 0, 'four')]]} />
      <EqSplit x={100} y={256} size={64} parts={[[T`35\%\ \to\ 24 + 4`, wf(scene, 0, "that's")], [T`= 28`, t28], [<HatIcon key="h" w={90} />, t28]]} />
      {range(5).map((i) => {
        const s = i === 0 ? wf(scene, 1, 'twenty-eight') : five + i * 6;
        return (
          <div key={i} style={{ position: 'absolute', left: 100 + i * 344, top: 380, width: 332, height: 100, borderRadius: 18, background: i === 0 ? HAT : GREY, color: i === 0 ? '#fff' : C.ink, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8) }}>
            <span style={{ opacity: i === 0 ? 1 : ease(f, wf(scene, 1, 'twenty-eight', 1), 8) }}>28</span>
          </div>
        );
      })}
      <EqSplit x={100} y={510} size={60} parts={[[T`20\%`, wf(scene, 1, 'twenty')], [T`= \dfrac{1}{5}`, fifth]]} />
      <EqSplit x={800} y={536} size={68} parts={[[T`5 \times 28`, five], [T`= 140`, wf(scene, 1, 'one hundred forty')]]} />
      <EqSplit x={800} y={670} size={76} parts={[[T`140 - 80`, wf(scene, 2, 'eighty')], [<Unknown key="u" ans={ans} n={60} />, wf(scene, 2, 'number')]]} />
      <Chip x={1380} y={672} start={ans} color={OK} size={60}>60 kids ✓</Chip>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const p = ease(f, wf(scene, 0, 'join'), 24);
  const steps: [string, number, string][] = [['same number', L1, VIO], ['new percent', wf(scene, 1, 'percent'), BOY], ['new total', wf(scene, 1, 'build'), OK]];
  return (
    <>
      <div style={{ position: 'absolute', left: 240, top: 300, width: 400, height: 150, background: VIO, borderRadius: '24px 0 0 24px', color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>same</div>
      <div style={{ position: 'absolute', left: 640, top: 300, width: 540, height: 150, background: GREY }} />
      <div style={{ position: 'absolute', left: 1186 + (1 - p) * 200, top: 300, width: 440, height: 150, boxSizing: 'border-box', background: '#fff', border: `6px dashed ${BOY}`, borderRadius: '0 24px 24px 0', color: BOY, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p }}>+ joined</div>
      <Lock x={395} y={172} s={90} start={wf(scene, 0, "doesn't")} />
      <Label x={960} y={490} start={wf(scene, 0, 'look')} size={60} weight={900} color={VIO}>Look for the number that doesn't change</Label>
      {steps.map(([t, s, c], i) => <Chip key={t} x={400 + i * 560} y={630} center start={s} color={c} size={60}>{t}</Chip>)}
      {[1, 2].map((i) => <Label key={i} x={400 + (i - 0.5) * 560} y={634} start={steps[i][1]} size={64} weight={900} color={MET}>→</Label>)}
      <SignOff start={wf(scene, 2, 'dinner')} text="Take care!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-same': Same,
  'sol1-group': Group,
  extra: Extra,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a few kids and an unknown number of new boys. No counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who', 'Walked', <span key="i" style={{ color: RED }}>In?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 20, width: 430, height: 560, borderRadius: 60, background: '#fff', border: `7px solid ${GREY}`, boxSizing: 'border-box' }} />
      {([[45, 60, GIRL, true], [225, 60, BOY, false], [45, 310, BOY, true], [225, 310, GIRL, false]] as [number, number, string, boolean][]).map(([x, y, c, g], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y }}><KidIcon s={165} color={c} specs={g} /></div>
      ))}
      <div style={{ position: 'absolute', left: 450, top: 130, width: 210, height: 340, borderRadius: 40, border: `8px dashed ${BOY}`, boxSizing: 'border-box', background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: BOY, fontSize: 110, fontWeight: 900, lineHeight: 1.1 }}>
        + ?
        <KidIcon s={130} color={BOY} />
      </div>
    </div>
  </ThumbFrame>
);

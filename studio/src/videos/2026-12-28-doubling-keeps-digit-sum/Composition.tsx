import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-doubling-keeps-digit-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.green;
const VIO = C.violet;
const RED = C.red;
const GOLD = '#f2a900';
const GREY = '#d5d9e4';

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const isBig = (d: string) => d >= '5' && d <= '9';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (nth occurrence); throws when it is not spoken. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const mk = (scene: Scene) => (i: number, phrase: string, nth = 0) => wf(scene, i, phrase, nth);

// ---------- helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, start, out, size = 64, color = C.ink }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color = C.muted, size = 48, w, center, children }) => (
  <Fade start={start} out={out} style={{ left: center && w ? x - w / 2 : x, top: y, fontSize: size, fontWeight: 800, color, width: w, textAlign: center ? 'center' : 'left' }}>
    {children}
  </Fade>
);

// a leading operator gets {} so KaTeX spaces it as a binary operator or relation
const tx = (tex: string, size: number, color?: string) => <Tex tex={/^([-+=<>]|\\ge|\\times)/.test(tex) ? `{}${tex}` : tex} size={size} color={color} />;

/** Parts on one baseline, each fading in at its own (spoken) frame. */
const Seq: React.FC<{ parts: [React.ReactNode, number][]; gap?: number }> = ({ parts, gap = 6 }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap, whiteSpace: 'nowrap' }}>
      {parts.map(([n, s], i) => {
        const o = ease(f, s, 8);
        return <span key={i} style={{ display: 'inline-block', opacity: o, transform: `translateY(${(1 - o) * 10}px)` }}>{n}</span>;
      })}
    </span>
  );
};
const SeqAt: React.FC<{ x: number; y: number; parts: [React.ReactNode, number][]; out?: number; size?: number; color?: string; gap?: number }> = ({ x, y, parts, out, size, color, gap }) => (
  <Fade start={parts[0][1]} out={out} style={{ left: x, top: y, fontSize: size, fontWeight: 800, color }}>
    <Seq parts={parts} gap={gap} />
  </Fade>
);

const bTex = '\\textcolor{#7b61ff}{b}';

/** Digits in a string, big ones (5-9) purple. */
const Dg: React.FC<{ s: string }> = ({ s }) => (
  <>
    {s.split('').map((c, i) => (
      <span key={i} style={{ color: isBig(c) ? VIO : C.ink, fontWeight: 900 }}>{c}</span>
    ))}
  </>
);

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; out?: number }> = ({ x, y, ok, start, size = 64, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? GREEN : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

type ChipKind = 'plain' | 'ok' | 'bad' | 'violet' | 'grey';
/** Absolutely positioned chip; x is the left edge, or the centre when w is given. */
const Chip: React.FC<{ x: number; y: number; start: number; out?: number; kind?: ChipKind; size?: number; w?: number; flash?: [number, number]; children: React.ReactNode }> = ({ x, y, start, out, kind = 'plain', size = 52, w, flash, children }) => {
  const f = useCurrentFrame();
  const bg = kind === 'ok' ? GREEN : kind === 'bad' ? RED : kind === 'violet' ? VIO : kind === 'grey' ? '#e6e8ef' : C.card;
  const fg = kind === 'plain' || kind === 'grey' ? C.ink : '#fff';
  const pl = flash ? pulse(f, flash[0], flash[1]) : 0;
  return (
    <Fade start={start} out={out} style={{ left: w ? x - w / 2 : x, top: y, width: w }}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', background: bg, color: fg, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', outline: pl > 0 ? `${6 * pl}px solid ${GOLD}` : undefined, transform: `scale(${1 + 0.06 * pl})` }}>
        {children}
      </div>
    </Fade>
  );
};

// ---------- digit tiles ----------
const TW = 120;
const TH = 140;
const TG = 16;

const Tile: React.FC<{ d: string; x: number; y: number; s?: number; start?: number; out?: number; colored?: boolean; bigAt?: number; dash?: boolean; glow?: [number, number] }> = ({ d, x, y, s = 1, start = -20, out, colored = false, bigAt, dash, glow }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const big = isBig(d);
  const t = !big ? 0 : colored ? 1 : bigAt === undefined ? 0 : ease(f, bigAt, 14);
  const gl = glow ? pulse(f, glow[0], glow[1]) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 20 * s, width: TW * s, height: TH * s, opacity: o, boxSizing: 'border-box', borderRadius: 22 * s, background: C.card, border: `${5 * s}px ${dash ? 'dashed' : 'solid'} ${GREY}`, boxShadow: gl > 0 ? `0 0 ${30 * gl}px ${8 * gl}px ${GOLD}` : '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88 * s, fontWeight: 900, color: t > 0.5 ? VIO : C.ink }}>
      <div style={{ position: 'absolute', inset: -5 * s, borderRadius: 22 * s, background: C.violetSoft, border: `${5 * s}px solid ${VIO}`, opacity: t }} />
      <span style={{ position: 'relative' }}>{d}</span>
    </div>
  );
};

const pitch = (s: number) => (TW + TG) * s;
const rowW = (n: number, s: number) => n * TW * s + (n - 1) * TG * s;

/** A number as a row of tiles. */
const Tiles: React.FC<{ digits: string; x: number; y: number; s?: number; start?: number; stagger?: number; out?: number; colored?: boolean; bigAt?: number; dash?: boolean; glow?: [number, number] }> = ({ digits, x, y, s = 1, start = -20, stagger = 0, out, colored, bigAt, dash, glow }) => (
  <>
    {digits.split('').map((d, i) => (
      <Tile key={i} d={d} x={x + i * pitch(s)} y={y} s={s} start={start + i * stagger} out={out} colored={colored} bigAt={bigAt} dash={dash} glow={glow} />
    ))}
  </>
);

/** "×2" arrow centred at cx. */
const Times2: React.FC<{ cx: number; y: number; start: number; out?: number; w?: number; size?: number }> = ({ cx, y, start, out, w = 180, size = 76 }) => (
  <Fade start={start} out={out} style={{ left: cx - w / 2, top: y, width: w, textAlign: 'center' }}>
    <div style={{ fontSize: size, fontWeight: 900, color: C.muted, lineHeight: 1 }}>×2</div>
    <svg width={w} height={36} viewBox={`0 0 ${w} 36`}>
      <path d={`M10 18 H${w - 20}`} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
      <path d={`M${w - 38} 4 L${w - 10} 18 L${w - 38} 32`} stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </Fade>
);

/** A small "1" hops one place left along an arc, then the red -9 chip lands at the top. */
const Hop: React.FC<{ x1: number; x2: number; y: number; start: number; dur?: number; h?: number; chip?: boolean; out?: number }> = ({ x1, x2, y, start, dur = 26, h = 56, chip = true, out }) => {
  const f = useCurrentFrame();
  const a = ease(f, start - 8, 8);
  const o = a * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const p = ease(f, start, dur);
  const y0 = y - 36;
  const tx0 = x1 + (x2 - x1) * p;
  const ty = y0 - 4 * h * p * (1 - p);
  const mid = (x1 + x2) / 2;
  const chipO = ease(f, start + dur - 4, 8);
  const tokO = 1 - ease(f, start + dur, 6);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }} width={1920} height={1080}>
        <path d={`M${x1} ${y0} Q${mid} ${y0 - 2 * h} ${x2} ${y0}`} stroke={RED} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" fill="none" opacity={0.7} />
      </svg>
      <div style={{ position: 'absolute', left: tx0 - 30, top: ty - 36, width: 60, height: 72, opacity: o * tokO, borderRadius: 14, background: C.card, border: `4px solid ${RED}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>1</div>
      {chip && (
        <div style={{ position: 'absolute', left: mid - 52, top: y0 - h - 78, width: 104, textAlign: 'center', opacity: chipO * o, transform: `scale(${0.8 + 0.2 * chipO})`, background: RED, color: '#fff', borderRadius: 16, fontSize: 48, fontWeight: 900, padding: '2px 0' }}>−9</div>
      )}
    </>
  );
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; label: string; color?: string; out?: number }> = ({ x1, x2, y, start, label, color = C.muted, out }) => (
  <Fade start={start} out={out} style={{ left: x1, top: y, width: x2 - x1 }}>
    <svg width={x2 - x1} height={24} viewBox={`0 0 ${x2 - x1} 24`} style={{ display: 'block' }}>
      <path d={`M2 2 V16 H${x2 - x1 - 2} V2`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <div style={{ textAlign: 'center', fontSize: 48, fontWeight: 900, color }}>{label}</div>
  </Fade>
);

// ---------- question cards ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; start?: number; marks?: [number, number] }> = ({ x = 100, y = 130, w = 1720, size = 54, start = 0, marks = [99999, 99999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      For how many <Mark on={marks[0]}>three-digit</Mark> numbers <Tex tex="N" size={size + 2} />, do <Tex tex="N" size={size + 2} /> and <Tex tex="2N" size={size + 2} /> have <Mark on={marks[1]}>the same sum of digits</Mark>?
    </div>
  );
};

const VCard: React.FC<{ on?: number; x?: number; y?: number; w?: number; size?: number }> = ({ on = 99999, x = 100, y = 190, w = 1720, size = 58 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      For how many three-digit numbers <Tex tex="N" size={size + 2} /> is the digit sum of <Tex tex="2N" size={size + 2} /> exactly <Mark on={on}>9 LESS</Mark> than the digit sum of <Tex tex="N" size={size + 2} />?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; ok?: number; size?: number; lit?: number[] }> = ({ x, y, start, ok, size = 60, lit }) => {
  const f = useCurrentFrame();
  const vals = ['35', '45', '70', '80', '100'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {vals.map((v, i) => {
        const good = ok !== undefined && i === 3 && ease(f, ok, 10) > 0;
        const pl = lit ? pulse(f, lit[i], lit[i] + 40) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: good ? GREEN : C.card, color: good ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', outline: pl > 0 ? `${6 * pl}px solid ${GOLD}` : undefined }}>
            <span style={{ color: good ? '#fff' : C.muted, fontSize: size * 0.8, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
            {good && <Mk x={size * 2.6} y={-30} ok start={ok!} size={56} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scoreboard + pinned rule ----------
const BX = 1430;
const BY = 430;
const Board: React.FC<{ hl?: 1 | 2 | 3; fills?: (number | undefined)[]; rows?: number[]; zero?: boolean; xAt?: number }> = ({ hl, fills = [], rows = [-20, -20, -20, -20], zero = true, xAt }) => {
  const f = useCurrentFrame();
  const data: [string, string, string][] = [
    ['0', '0', ''],
    ['1', '9', '35'],
    ['2', '18', '44'],
    ['3', '27', '1'],
  ];
  return (
    <>
      <Note x={BX} y={BY - 62} start={rows[0]} size={48} color={C.muted}>scoreboard</Note>
      {data.map(([b, s, n], i) => {
        if (i === 0 && !zero) return null;
        const y = BY + 6 + i * 86;
        const sel = hl === i;
        const fill = fills[i];
        const fo = fill === undefined ? 0 : ease(f, fill, 10);
        return (
          <Fade key={i} start={rows[i]} style={{ left: BX, top: y, width: 450, height: 76 }}>
            <div style={{ width: 450, height: 76, boxSizing: 'border-box', background: C.card, border: `5px solid ${sel ? VIO : 'transparent'}`, borderRadius: 18, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: i === 0 ? 0.9 : 1 }}>
              <div style={{ width: 160, paddingLeft: 16, whiteSpace: 'nowrap' }}><span style={{ color: VIO }}>b</span> = {b}</div>
              <div style={{ width: 175, whiteSpace: 'nowrap' }}>s = {s}</div>
              <div style={{ width: 100, textAlign: 'center', fontSize: 54, fontWeight: 900, color: GREEN, opacity: fo, transform: `scale(${0.8 + 0.2 * fo})` }}>{n}</div>
            </div>
            {i === 0 && <Mk x={360} y={8} ok={false} start={xAt ?? rows[0] + 6} size={60} />}
          </Fade>
        );
      })}
    </>
  );
};

const RULE_A = '\\text{sum}(2N)=2\\,\\text{sum}(N)';
const RuleCard: React.FC<{ move?: [number, number]; appear?: number; glow?: [number, number] }> = ({ move, appear = -20, glow }) => {
  const f = useCurrentFrame();
  const m = move ? ease(f, move[0], move[1]) : 1;
  const sc = 1.45 - 0.45 * m;
  const left = 351 + (1040 - 351) * m;
  const top = 330 + (105 - 330) * m;
  const gl = glow ? pulse(f, glow[0], glow[1]) : 0;
  const o = ease(f, appear, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left, top, width: 840, transform: `scale(${sc})`, transformOrigin: 'top left', opacity: o }}>
      <div style={{ background: C.card, border: `6px solid ${VIO}`, borderRadius: 28, padding: '14px 16px 10px', boxShadow: '0 8px 24px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
          <Tex tex={RULE_A} size={56} />
          <div style={{ borderRadius: 14, padding: '2px 8px', background: `rgba(123,97,255,${0.12 + 0.35 * gl})`, boxShadow: gl > 0 ? `0 0 ${34 * gl}px ${8 * gl}px rgba(123,97,255,0.55)` : undefined }}>
            <Tex tex={`-9${bTex}`} size={56} />
          </div>
        </div>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: 4 }}>
          <span style={{ color: VIO }}>b</span> = big digits (5–9)
        </div>
      </div>
    </div>
  );
};

// ---------- pause ----------
const makePause = (kind: 'q' | 'v'): SceneComponent => ({ scene }) => (
  <>
    {kind === 'q' ? (
      <>
        <QCard x={100} y={150} w={1200} size={48} />
        <ChoiceRow x={100} y={530} start={() => -20} size={48} />
      </>
    ) : (
      <VCard x={100} y={190} w={1200} size={48} />
    )}
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const dbl = w(0, 'double');
  const q1 = w(0, 'which');
  const q2 = w(0, 'bigger');
  return (
    <>
      <Fade start={-20} style={{ left: 410, top: 130, width: 1100, textAlign: 'center', fontSize: 120, fontWeight: 900 }}>
        N <span style={{ color: C.muted, fontSize: 90 }}>vs</span> 2N
      </Fade>
      <Tiles digits="234" x={560 - rowW(3, 1) / 2} y={360} />
      <Times2 cx={960} y={380} start={dbl} />
      <Tiles digits="???" x={1360 - rowW(3, 1) / 2} y={360} start={dbl + 6} stagger={5} dash />
      <Chip x={560} y={560} w={430} start={-20} flash={[q1, q1 + 40]}>digit sum: ?</Chip>
      <Chip x={1360} y={560} w={430} start={dbl + 14} flash={[q2, q2 + 40]}>digit sum: ?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const lit = [w(3, 'thirty-five'), w(3, 'forty-five'), w(3, 'seventy'), w(3, 'eighty'), w(3, 'one hundred')];
  return (
    <>
      <QCard x={100} y={140} w={1720} size={54} start={0} marks={[w(1, 'three-digit'), w(2, 'equal')]} />
      <ChoiceRow x={140} y={520} start={(i) => 8 + 4 * i} lit={lit} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  return (
    <>
      <Chip x={960} y={140} w={620} start={-20} size={80}>100 … 999</Chip>
      <Tiles digits="135" x={560 - rowW(3, 1) / 2} y={300} start={w(0, 'one hundred')} stagger={5} />
      <Times2 cx={960} y={320} start={w(0, 'doubles')} />
      <Tiles digits="270" x={1360 - rowW(3, 1) / 2} y={300} start={w(0, 'two hundred')} stagger={5} />
      <Chip x={560} y={500} w={430} start={w(0, 'nine')}>1 + 3 + 5 = 9</Chip>
      <Chip x={1360} y={500} w={430} start={w(0, 'nine') + 6}>2 + 7 + 0 = 9</Chip>
      <Fade start={w(0, 'tie')} style={{ left: 760, top: 630, width: 400, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: GREEN, color: '#fff', borderRadius: 999, padding: '8px 50px', fontSize: 80, fontWeight: 900 }}>tie!</div>
      </Fade>
    </>
  );
};

const DigitRow: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const S = 0.65;
  const X0 = 120;
  const Y0 = 250;
  const px = (i: number) => X0 + i * pitch(S);
  const o2 = at(scene, 1, 0);
  const o3 = at(scene, 2, 0);
  const o4 = at(scene, 3, 0);
  const four = w(0, 'four', 1);
  const seven = w(1, 'seven');
  const fourteen = w(1, 'fourteen');
  const hop = w(2, 'over');
  const one = w(2, 'one', 1);
  const plus = w(3, 'plus');
  const nine = w(3, 'nine');
  return (
    <>
      <Tiles digits="0123456789" x={X0} y={Y0} s={S} start={-20} bigAt={w(1, 'five')} />
      <Bracket x1={px(0)} x2={px(4) + TW * S} y={Y0 + TH * S + 16} start={w(0, 'small')} label="small" />
      <Bracket x1={px(5)} x2={px(9) + TW * S} y={Y0 + TH * S + 16} start={w(1, 'big')} label="big" color={VIO} />
      {/* L1: 4 -> 8 */}
      <Tile d="4" x={1140} y={290} start={four} out={o2} />
      <Times2 cx={1390} y={300} start={four + 8} out={o2} w={170} />
      <Tile d="8" x={1500} y={290} start={w(0, 'eight')} out={o2} />
      {/* L2: 7 -> 14, the 1 slightly raised */}
      <Tile d="7" x={1140} y={290} start={seven} out={o3} bigAt={seven} />
      <Times2 cx={1390} y={300} start={w(1, 'becomes')} out={o3} w={170} />
      <Tile d="1" x={1500} y={262} start={fourteen} out={o3} />
      <Tile d="4" x={1636} y={290} start={fourteen} out={o3} />
      {/* L3: the 1 carries one place left */}
      <Tile d="" x={1330} y={330} dash start={w(2, 'carries')} out={o4} />
      <Tile d="4" x={1480} y={330} start={w(2, 'carries')} out={o4} />
      <Tile d="1" x={1330} y={330} start={hop + 30} out={o4} />
      <Hop x1={1540} x2={1390} y={330} start={hop} dur={30} h={60} chip={false} out={o4} />
      <Eq x={1250} y={560} tex="10 \to 1" size={76} start={one} out={o4} />
      <Chip x={1590} y={565} start={w(2, 'nine')} out={o4} kind="bad" size={56}>−9</Chip>
      {/* L4: 8 + 1 = 9 */}
      <Tile d="8" x={1130} y={330} start={w(3, 'eight')} />
      <Fade start={plus} style={{ left: 1270, top: 340, fontSize: 90, fontWeight: 900, color: C.muted }}>+</Fade>
      <Tile d="1" x={1350} y={350} s={0.75} start={w(3, 'one', 1)} />
      <Fade start={w(3, 'is')} style={{ left: 1465, top: 340, fontSize: 90, fontWeight: 900, color: C.muted }}>=</Fade>
      <Tile d="9" x={1550} y={330} start={nine} />
      <Eq x={1190} y={560} tex="8 + 1 = 9" size={76} start={nine + 6} />
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const o5 = at(scene, 4, 0);
  const X = 120;
  const DY = 440;
  const ten = w(1, 'ten');
  const fifteen2 = w(2, 'fifteen');
  const fifteen3 = w(3, 'fifteen');
  return (
    <>
      {/* L1 */}
      <Tiles digits="345" x={X} y={150} start={w(0, 'three')} stagger={4} colored out={o5} />
      <Chip x={600} y={185} start={w(0, 'sum')} out={o5} size={56}>
        <Seq gap={16} parts={[['digit sum', w(0, 'sum')], ['12', w(0, 'twelve')]]} />
      </Chip>
      {/* L2: the doubles */}
      <Tile d="6" x={X} y={DY} s={0.8} start={w(1, 'six')} out={o5} />
      <Tile d="8" x={X + pitch(1)} y={DY} s={0.8} start={w(1, 'eight')} out={o5} />
      <Tile d="1" x={X + 2 * pitch(1)} y={DY} s={0.8} start={ten} out={o5} />
      <Tile d="0" x={X + 2 * pitch(1) + pitch(0.8)} y={DY} s={0.8} start={ten} out={o5} />
      <SeqAt x={X} y={580} out={o5} size={60} parts={[[tx('6 + 8 + 10', 60), w(1, 'together')], [tx('= 24', 60), w(1, 'twenty-four')], [tx('= 2 \\times 12', 60), w(1, 'twice')]]} />
      {/* L3: the carry */}
      <Hop x1={X + 2 * pitch(1) + 48} x2={X + pitch(1) + 48} y={DY} start={w(2, 'carry')} dur={30} h={44} chip={false} out={o5} />
      <SeqAt x={X} y={690} out={o5} size={72} gap={18} parts={[[tx('24 \\,-', 72), w(2, 'minus')], [tx('9', 72), w(2, 'nine')], [tx('= 15', 72), fifteen2]]} />
      <Chip x={X + 520} y={700} start={w(2, 'nine')} out={o5} kind="bad" size={56}>−9</Chip>
      {/* L4: the check */}
      <Note x={1010} y={290} start={w(3, 'double')} out={o5} size={52}>2 × 345 =</Note>
      <Tiles digits="690" x={1010} y={360} s={0.8} start={w(3, 'six')} stagger={4} out={o5} />
      <Chip x={1010} y={490} start={w(3, 'six', 1)} out={o5} size={56} kind="plain">
        <Seq gap={10} parts={[[tx('6', 56), w(3, 'six', 1)], [tx('+ 9', 56), w(3, 'nine')], [tx('+ 0', 56), w(3, 'zero')], [tx('= 15', 56), fifteen3]]} />
      </Chip>
      <Mk x={1590} y={496} ok start={fifteen3 + 6} size={64} out={o5} />
      {/* L5/L6: the rule card, then pinned top right */}
      <RuleCard appear={w(4, 'rule')} move={[w(5, 'depends'), 28]} glow={[w(5, 'each'), w(5, 'each') + 50]} />
      <Note x={620} y={560} w={1000} center start={w(5, 'each')} size={72} color={VIO}>−9 for each big digit</Note>
      <Fade start={w(5, 'which')} style={{ left: 1260, top: 340, fontSize: 90, fontWeight: 900 }}>
        N <span style={{ color: C.muted, fontSize: 70 }}>vs</span> 2N
      </Fade>
    </>
  );
};

const Equation: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  return (
    <>
      <RuleCard appear={-20} />
      <SeqAt x={120} y={170} size={96} gap={16} parts={[[tx('2s', 96), w(0, 'twice')], [tx(`-9${bTex}`, 96), w(0, 'minus')], [tx('= s', 96), w(0, 'equal')]]} />
      <Note x={120} y={310} start={w(0, 'digit')} size={48}>s = digit sum of N</Note>
      <Eq x={120} y={400} tex={`2s - 9${bTex} - s = s - s`} size={64} start={w(1, 'take')} />
      <Fade start={w(1, 'nine')} style={{ left: 120, top: 520 }}>
        <div style={{ border: `6px solid ${VIO}`, borderRadius: 24, padding: '8px 36px', background: C.violetSoft, display: 'inline-block' }}>
          <Tex tex={`s = 9${bTex}`} size={96} />
        </div>
      </Fade>
      <Board rows={[w(2, 'zero'), w(2, 'one'), w(2, 'two'), w(2, 'three')]} xAt={w(2, 'impossible')} />
      <Note x={120} y={700} start={w(2, 'impossible')} size={48} color={RED}>b = 0 needs s = 0: no three-digit N</Note>
    </>
  );
};

/** First-digit columns: label row + count row. */
const Columns: React.FC<{ y: number; counts: number[]; start: number; end: number; out?: number; head?: string }> = ({ y, counts, start, end, out, head = 'first digit → ways' }) => (
  <>
    <Note x={120} y={y - 56} start={start} out={out} size={48}>{head}</Note>
    {counts.map((c, i) => {
      const s = start + Math.round(((end - start) * i) / (counts.length - 1));
      return (
        <Fade key={i} start={s} out={out} style={{ left: 120 + i * 120, top: y, width: 100, textAlign: 'center' }}>
          <div style={{ fontSize: 56, fontWeight: 900 }}><Dg s={String(i + 1)} /></div>
          <div style={{ fontSize: 64, fontWeight: 900, color: GREEN, background: C.card, borderRadius: 16, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', marginTop: 6 }}>{c}</div>
        </Fade>
      );
    })}
  </>
);

/** Rows of 3-tile numbers, mirrored between the all-small and all-big lists. */
const GS = 0.56;
const GBOX = 6;
const GW = rowW(3, GS) + 2 * GBOX;
const GGAP = 6;
const LX = 316;
const NumGroup: React.FC<{ d: string; i: number; y: number; start: number; out?: number; x0?: number }> = ({ d, i, y, start, out, x0 = LX }) => (
  <>
    <Fade start={start} out={out} style={{ left: x0 + i * (GW + GGAP), top: y - GBOX, width: GW, height: TH * GS + 2 * GBOX, boxSizing: 'border-box', background: C.card, borderRadius: 14, boxShadow: '0 3px 10px rgba(30,40,80,0.08)' }}><div /></Fade>
    <Tiles digits={d} x={x0 + i * (GW + GGAP) + GBOX} y={y} s={GS} start={start} stagger={3} colored out={out} />
  </>
);

const ROW_Y = [230, 330, 430, 530];

const OneBig: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const o3 = at(scene, 2, 0);
  const o5 = at(scene, 4, 0);
  const small2 = ['234', '243', '324', '342', '423', '432'];
  const ends = ['108', '117', '126', '135', '144', '153', '162', '171', '180'];
  const nine = w(2, 'nine');
  const one = w(2, 'one');
  const f45 = w(2, 'forty-five');
  const sixAt = w(4, 'six');
  return (
    <>
      <RuleCard appear={-20} />
      <Board hl={1} fills={[undefined, w(5, 'thirty-five')]} />
      <Note x={120} y={140} start={w(0, 'one')} size={52} color={C.ink}>one big digit:</Note>
      <Note x={560} y={140} start={w(0, 'nine', 0)} size={52} color={C.ink}>s = 9</Note>
      {/* L2: first digit 1 and 2 */}
      <Fade start={w(1, 'add')} out={o3} style={{ left: 120, top: 360, fontSize: 48, fontWeight: 800, display: 'flex', gap: 16, alignItems: 'center' }}>
        <span>first digit 1:</span>
        {ends.map((e, i) => (
          <span key={i}><Dg s={e} /></span>
        ))}
      </Fade>
      <SeqAt x={120} y={450} out={o3} size={52} gap={16} color={GREEN} parts={[['first digit 1:', w(1, 'one')], ['9 ways', w(1, 'nine')]]} />
      <SeqAt x={120} y={540} out={o3} size={52} gap={16} color={GREEN} parts={[[<span key="a" style={{ color: C.ink }}>first digit <Dg s="2" />:</span>, w(1, 'two', 1)], ['8 ways', w(1, 'eight', 1)]]} />
      {/* L3: counts + total */}
      <Columns y={340} counts={[9, 8, 7, 6, 5, 4, 3, 2, 1]} start={nine} end={one} out={o5} />
      <SeqAt x={120} y={540} out={o5} size={72} parts={[[tx('9 + 8 + \\cdots + 1', 72), w(2, 'plus')], [tx('= 45', 72), f45]]} />
      {/* L4: not two big digits */}
      <SeqAt x={120} y={680} out={o5} size={52} gap={16} color={RED} parts={[['two big digits:', w(3, 'two')], [tx('\\ge 10', 56, RED), w(3, 'ten')], ['too much', w(3, 'too')]]} />
      <Mk x={960} y={676} ok={false} start={w(3, 'much') + 6} size={60} out={o5} />
      {/* L5: all-small lists */}
      <Note x={100} y={ROW_Y[0] + 12} start={w(4, 'three')} size={48}>3 orders</Note>
      <NumGroup d="144" i={0} y={ROW_Y[0]} start={w(4, 'four')} />
      <NumGroup d="414" i={1} y={ROW_Y[0]} start={w(4, 'one')} />
      <NumGroup d="441" i={2} y={ROW_Y[0]} start={w(4, 'orders')} />
      <Note x={100} y={ROW_Y[1] + 12} start={sixAt} size={48}>6 orders</Note>
      {small2.map((d, i) => <NumGroup key={d} d={d} i={i % 3} y={ROW_Y[1 + Math.floor(i / 3)]} start={w(4, 'four', 2) + Math.round(((w(4, 'orders', 1) - w(4, 'four', 2)) * i) / 5)} />)}
      {/* L6: plus 333 */}
      <Note x={100} y={ROW_Y[3] + 12} start={w(5, 'three')} size={48}>1 order</Note>
      <NumGroup d="333" i={0} y={ROW_Y[3]} start={w(5, 'three')} />
      <Eq x={120} y={630} tex="3 + 6 + 1 = 10" size={60} start={w(5, 'ten')} />
      <Fade start={w(5, 'all-small')} style={{ left: 640, top: 638, fontSize: 48, fontWeight: 800, color: C.muted }}>all-small</Fade>
      <SeqAt x={120} y={720} size={84} color={GREEN} parts={[[tx('45', 84, GREEN), w(5, 'forty-five')], [tx('- 10', 84, GREEN), w(5, 'minus')], [tx('= 35', 84, GREEN), w(5, 'thirty-five')]]} />
    </>
  );
};

const TwoBig: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const o2 = at(scene, 1, 0);
  const o5 = at(scene, 4, 0);
  const o6 = at(scene, 5, 0);
  const big2 = ['567', '576', '657', '675', '756', '765'];
  const big1 = ['558', '585', '855'];
  return (
    <>
      <RuleCard appear={-20} />
      <Board hl={2} fills={[undefined, -20, w(5, 'forty-four')]} />
      <Note x={120} y={140} start={w(0, 'two')} size={52} color={C.ink}>two big digits:</Note>
      <Note x={600} y={140} start={w(0, 'eighteen')} size={52} color={C.ink}>s = 18</Note>
      {/* L1 */}
      <Fade start={w(0, 'one')} out={o2} style={{ left: 120, top: 360, fontSize: 56, fontWeight: 800, display: 'flex', gap: 30, alignItems: 'center' }}>
        <Seq gap={30} parts={[['first digit 1:', w(0, 'first')], [<Dg key="a" s="189" />, w(0, 'seventeen')], [<Dg key="b" s="198" />, w(0, 'seventeen') + 10], [<span key="c" style={{ color: GREEN }}>→ 2 ways</span>, w(0, 'ways')]]} />
      </Fade>
      {/* L2/L3 */}
      <Columns y={340} counts={[2, 3, 4, 5, 6, 7, 8, 9, 10]} start={w(1, 'each')} end={w(1, 'ten')} out={o5} head="first digit → ways" />
      <SeqAt x={120} y={530} out={o5} size={72} parts={[[tx('2 + 3 + \\cdots + 10', 72), w(2, 'two')], [tx('= 54', 72), w(2, 'fifty-four')]]} />
      {/* L4 */}
      <SeqAt x={120} y={670} out={o5} size={52} gap={16} color={RED} parts={[['one big digit:', w(3, 'one')], [tx('9 + 4 + 4', 56, RED), w(3, 'nine')], [tx('= 17 < 18', 56, RED), w(3, 'seventeen')]]} />
      <Mk x={1130} y={668} ok={false} start={w(3, 'seventeen') + 8} size={60} out={o5} />
      <SeqAt x={120} y={760} out={o5} size={52} gap={16} color={RED} parts={[['no big digit:', w(3, 'no')], [tx('4 + 4 + 4', 56, RED), w(3, 'no') + 10], [tx('= 12 < 18', 56, RED), w(3, 'twelve')]]} />
      <Mk x={1130} y={758} ok={false} start={w(3, 'twelve') + 8} size={60} out={o5} />
      {/* L5: the three all-big sets */}
      <NumGroup d="558" i={0} y={ROW_Y[0]} start={w(4, 'five')} />
      <NumGroup d="567" i={0} y={ROW_Y[1]} start={w(4, 'then')} />
      <NumGroup d="666" i={0} y={ROW_Y[3]} start={w(4, 'and')} />
      {/* L6: all their orders */}
      {big1.slice(1).map((d, i) => <NumGroup key={d} d={d} i={i + 1} y={ROW_Y[0]} start={w(5, 'orders') + 4 * i} />)}
      {big2.slice(1).map((d, i) => <NumGroup key={d} d={d} i={(i + 1) % 3} y={ROW_Y[1 + Math.floor((i + 1) / 3)]} start={w(5, 'orders') + 4 * i + 6} />)}
      <Note x={100} y={ROW_Y[0] + 12} start={o6} size={48}>3 orders</Note>
      <Note x={100} y={ROW_Y[1] + 12} start={o6 + 4} size={48}>6 orders</Note>
      <Note x={100} y={ROW_Y[3] + 12} start={o6 + 8} size={48}>1 order</Note>
      <Eq x={120} y={630} tex="3 + 6 + 1 = 10" size={60} start={w(5, 'ten')} />
      <SeqAt x={120} y={720} size={84} color={GREEN} parts={[[tx('54', 84, GREEN), w(5, 'fifty-four')], [tx('- 10', 84, GREEN), w(5, 'minus')], [tx('= 44', 84, GREEN), w(5, 'forty-four')]]} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const f = useCurrentFrame();
  const eighty = w(1, 'eighty');
  const end = lineEnd(scene, 1);
  const p80 = ease(f, eighty, 8);
  return (
    <>
      <RuleCard appear={-20} />
      <Board hl={3} fills={[undefined, -20, -20, w(0, 'only')]} />
      <Tiles digits="999" x={120} y={190} s={0.8} start={w(0, 'digit sum')} stagger={4} colored />
      <Chip x={277} y={330} w={300} start={w(0, 'twenty-seven')}>sum 27</Chip>
      {/* L2 */}
      <Fade start={w(1, 'thirty-five')} style={{ left: 120, top: 470, display: 'flex', alignItems: 'center', gap: 24 }}>
        <Seq gap={16} parts={[[tx('35', 96), w(1, 'thirty-five')], [tx('+ 44', 96), w(1, 'forty-four')], [tx('+ 1', 96), w(1, 'one')], [tx('=', 96), eighty]]} />
        <span style={{ fontSize: 110, fontWeight: 900, color: GREEN, opacity: p80, transform: `scale(${0.7 + 0.3 * p80})` }}>80</span>
      </Fade>
      <Answer x={1240} y={560} value="80" start={end} chime={CHIME} />
      <Confetti x={1240} y={560} start={end} seed={80} />
      <ChoiceRow x={120} y={690} start={() => -20} ok={w(1, 'choice')} />
    </>
  );
};

const BINW = 520;
const BINY = 220;
const BINH = 340;
const binX = (i: number) => 120 + i * (BINW + 40);

const Nines: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const o2 = at(scene, 1, 0);
  const o3 = at(scene, 2, 0);
  const o4 = at(scene, 3, 0);
  const o5 = at(scene, 4, 0);
  const o9 = at(scene, 8, 0);
  const SB = 0.6;
  const bins = ['sum 9', 'sum 18', 'sum 27'];
  const binAt = [w(4, 'nine', 1), w(4, 'eighteen'), w(4, 'twenty-seven')];
  const f = useCurrentFrame();
  const hopY = 385;
  const three = w(6, 'three');
  return (
    <>
      {/* L1 */}
      <Chip x={400} y={170} w={300} start={w(0, 'number')} out={o2} size={76}><Tex tex="N" size={76} /></Chip>
      <Chip x={1020} y={170} w={720} start={w(0, 'digit')} out={o2} size={64}>digit sum of N</Chip>
      <Fade start={w(0, 'remainder')} out={o2} style={{ left: 400, top: 330, width: 1000, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 64, fontWeight: 900 }}>same remainder ÷ 9</div>
      </Fade>
      {/* L2 */}
      <Eq x={300} y={180} tex="10 = 9 + 1" size={84} start={w(1, 'ten')} out={o3} />
      <Eq x={300} y={320} tex="100 = 99 + 1" size={84} start={w(1, 'one hundred')} out={o3} />
      <Eq x={300} y={460} tex="1000 = 999 + 1" size={84} start={w(1, 'thousand')} out={o3} />
      {/* L3 */}
      <Eq x={240} y={170} tex="N \text{ and } 2N\text{: same remainder}" size={68} start={w(2, 'tie')} out={o4} />
      <Eq x={240} y={300} tex="2N - N = N" size={84} start={w(2, 'difference')} out={o4} />
      <Fade start={w(2, 'multiple')} out={o4} style={{ left: 240, top: 450 }}>
        <div style={{ border: `6px solid ${VIO}`, borderRadius: 24, padding: '8px 36px', background: C.violetSoft, display: 'inline-block' }}>
          <Tex tex="9 \text{ divides } N" size={84} />
        </div>
      </Fade>
      {/* L4 */}
      <SeqAt x={200} y={190} out={o5} size={72} gap={24} parts={[[tx('12 \\times 9,', 72), w(3, 'twelve')], [tx('13 \\times 9,\\; \\ldots,', 72), w(3, 'twelve') + 20], [tx('111 \\times 9', 72), w(3, 'eleven')]]} />
      <Fade start={w(3, 'hundred', 1)} out={o5} style={{ left: 200, top: 360, fontSize: 120, fontWeight: 900, color: C.ink }}>100 <span style={{ fontSize: 80, color: C.muted }}>numbers</span></Fade>
      {/* L5: bins */}
      {bins.map((b, i) => (
        <Fade key={b} start={binAt[i]} out={o9} style={{ left: binX(i), top: BINY, width: BINW, height: BINH }}>
          <div style={{ width: BINW, height: BINH, boxSizing: 'border-box', background: C.card, border: `5px solid ${GREY}`, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.07)', textAlign: 'center', fontSize: 54, lineHeight: 1.2, fontWeight: 900, paddingTop: 6 }}>{b}</div>
        </Fade>
      ))}
      <Fade start={w(4, 'twenty-seven')} out={at(scene, 5, 0)} style={{ left: 120, top: BINY + BINH + 20, width: 1640, textAlign: 'center', fontSize: 52, fontWeight: 800, color: C.muted }}>multiple of 9, at most 9 + 9 + 9</Fade>
      {/* L6: 333 -> 666 in the sum-9 bin */}
      <Tiles digits="333" x={binX(0) + 40} y={306} s={SB} start={w(5, 'three')} stagger={4} out={o9} />
      <Chip x={binX(0) + 370} y={302} start={w(5, 'sum')} out={o9} size={56}>9</Chip>
      <Fade start={w(5, 'doubles')} out={o9} style={{ left: binX(0) + 40, top: 396, lineHeight: 1, fontSize: 48, fontWeight: 900, color: C.muted }}>×2</Fade>
      <Tiles digits="666" x={binX(0) + 40} y={452} s={SB} start={w(5, 'doubles') + 6} stagger={4} out={o9} />
      <Chip x={binX(0) + 370} y={450} start={w(5, 'doubles') + 14} out={o9} size={56}>18</Chip>
      <Chip x={binX(0) + BINW / 2} y={BINY + BINH + 14} w={300} start={w(5, 'doubles') + 24} out={o9} kind="bad" size={48}>misfit</Chip>
      <Fade start={w(5, 'ten')} out={o9} style={{ left: binX(0), top: BINY + BINH + 98, width: BINW, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.ink }}>10 all-small</Fade>
      {/* L7: 666 with three hops in the sum-18 bin */}
      <Tiles digits="666" x={binX(1) + 90} y={hopY} s={SB} start={w(6, 'six')} stagger={4} colored out={o9} />
      {[0, 1, 2].map((i) => (
        <Hop key={i} x1={binX(1) + 90 + i * pitch(SB) + (TW * SB) / 2} x2={binX(1) + 90 + (i - 1) * pitch(SB) + (TW * SB) / 2} y={hopY} start={three + 14 + 14 * i} dur={22} h={28} chip={false} out={o9} />
      ))}
      <Note x={binX(1) + BINW / 2} y={482} w={BINW} center start={w(6, 'carries')} out={o9} color={RED}>3 carries, not 2</Note>
      <Chip x={binX(1) + BINW / 2} y={BINY + BINH + 14} w={300} start={w(6, 'not')} out={o9} kind="bad" size={48}>misfit</Chip>
      <Fade start={w(6, 'ten')} out={o9} style={{ left: binX(1), top: BINY + BINH + 98, width: BINW, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.ink }}>10 more</Fade>
      {/* L8: 999 is the one number in the last bin, and it fits */}
      <Tiles digits="999" x={binX(2) + 90} y={hopY} s={SB} start={w(7, 'right')} stagger={4} colored out={o9} />
      <Mk x={binX(2) + 360} y={hopY + 12} ok start={w(7, 'right') + 14} size={60} out={o9} />
      <SeqAt x={120} y={735} out={o9} size={72} color={GREEN} parts={[[tx('100', 72, GREEN), w(7, 'one hundred')], [tx('- 20', 72, GREEN), w(7, 'twenty')], [tx('= 80', 72, GREEN), w(7, 'eighty')]]} />
      {/* L9 */}
      <Fade start={w(8, 'compare')} style={{ left: 260, top: 330, width: 1400, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: C.card, border: `8px solid ${VIO}`, borderRadius: 36, padding: '30px 56px', fontSize: 76, fontWeight: 900, boxShadow: '0 12px 36px rgba(30,40,80,0.12)', transform: `scale(${1 + 0.02 * pulse(f, w(8, 'think'), w(8, 'think') + 40)})` }}>
          Comparing digit sums?<br />
          <span style={{ color: VIO }}>Think 9 first.</span>
        </div>
      </Fade>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; value: string; why: string; tex?: string; note?: string }> = ({ x, y, start, letter, value, why, tex, note }) => (
  <Fade start={start} style={{ left: x, top: y, width: 840, height: 340 }}>
    <div style={{ width: 840, height: 340, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 30, padding: '14px 32px', boxShadow: '0 8px 24px rgba(30,40,80,0.08)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 72, fontWeight: 900, lineHeight: 1.1 }}>
        <span style={{ color: C.muted, fontSize: 52 }}>{letter}</span>
        <span style={{ color: RED }}>{value}</span>
      </div>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.ink, marginTop: 4 }}>{why}</div>
      {tex && <div style={{ marginTop: 6 }}><Tex tex={tex} size={58} /></div>}
      {note && <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: 4 }}>{note}</div>}
    </div>
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  return (
    <>
      <TrapCard x={100} y={130} start={w(0, 'choice')} letter="A" value="35" why="stopped after one big digit" tex="35 \text{ of the } 80" note="missed 44 and 999" />
      <TrapCard x={980} y={130} start={w(1, 'choice')} letter="B" value="45" why="stopped at digit sum 9" tex="35 + 10 = 45" note="the 10 all-small: no tie" />
      <TrapCard x={100} y={490} start={w(2, 'choice')} letter="C" value="70" why="guessed 35 again" tex="35 + 35 = 70" note="it is 44, plus 1 for 999" />
      <TrapCard x={980} y={490} start={w(3, 'choice')} letter="E" value="100" why="every multiple of 9" tex="80 + 20 = 100" note="the 20 are misfits" />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => <VCard on={wf(scene, 0, 'nine')} />;

const VTable: React.FC<{ rows: { b: string; s: string; ok: boolean; start: number }[] }> = ({ rows }) => (
  <>
    <Note x={BX} y={BY - 62} start={rows[0].start} size={48}>the rule says</Note>
    {rows.map((r, i) => (
      <Fade key={i} start={r.start} style={{ left: BX, top: BY + 6 + i * 86, width: 450, height: 76 }}>
        <div style={{ width: 450, height: 76, boxSizing: 'border-box', background: C.card, borderRadius: 18, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <div style={{ width: 150, paddingLeft: 20 }}><span style={{ color: VIO }}>b</span> = {r.b}</div>
          <div style={{ width: 230 }}>{r.s}</div>
        </div>
        <Mk x={380} y={8} ok={r.ok} start={r.start + 6} size={60} />
      </Fade>
    ))}
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const ans = lineEnd(scene, 5);
  const ten = w(3, 'ten');
  return (
    <>
      <SeqAt x={120} y={130} size={84} gap={16} parts={[[tx('2s', 84), w(0, 'twice')], [tx(`-9${bTex}`, 84), w(0, 'minus')], [tx('= s', 84), w(0, 'equals')], [tx('- 9', 84), w(0, 'minus', 1)]]} />
      <SeqAt x={120} y={250} size={84} gap={16} parts={[[tx('s = 9', 84), w(1, 'nine')], [tx(`(${bTex} - 1)`, 84), w(1, 'one')]]} />
      <VTable rows={[
        { b: '0', s: 'no drop', ok: false, start: w(2, 'nothing') },
        { b: '1', s: 's = 0', ok: false, start: w(2, 'zero') },
        { b: '2', s: 's = 9', ok: false, start: w(3, 'nine') },
        { b: '3', s: 's = 18', ok: true, start: w(4, 'eighteen') },
      ]} />
      {/* L4: two big digits add to ten or more */}
      <SeqAt x={120} y={430} out={at(scene, 4, 0)} size={80} color={RED} parts={[[tx('5 + 5', 80, RED), w(3, 'add')], [tx('= 10', 80, RED), ten], [tx('> 9', 80, RED), w(3, 'too')]]} />
      {/* L5: three big digits, ten all-big numbers */}
      <Note x={120} y={430} start={w(4, 'all-big')} size={52} color={C.ink}>10 all-big</Note>
      <NumGroup d="558" i={0} y={510} x0={120} start={w(4, 'all-big')} />
      <NumGroup d="567" i={1} y={510} x0={120} start={w(4, 'numbers')} />
      <NumGroup d="666" i={2} y={510} x0={120} start={w(4, 'numbers') + 8} />
      <Answer x={1060} y={700} value="10" start={ans} chime={CHIME} />
      <Confetti x={1060} y={700} start={ans} seed={10} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  return (
    <>
      <Fade start={w(0, 'each')} style={{ left: 160, top: 170, width: 1600, textAlign: 'center', fontSize: 112, fontWeight: 900 }}>
        Each carry costs <span style={{ color: RED }}>9</span>
      </Fade>
      <Tile d="" x={700} y={440} s={0.8} dash start={w(0, 'carry')} />
      <Tile d="4" x={846} y={440} s={0.8} start={w(0, 'carry')} />
      <Hop x1={894} x2={748} y={440} start={w(0, 'carry') + 10} dur={30} h={50} chip={false} />
      <Tile d="1" x={700} y={440} s={0.8} start={w(0, 'carry') + 40} />
      <Chip x={1040} y={460} start={w(0, 'nine')} kind="bad" size={60}>−9</Chip>
      <Eq x={560} y={640} tex={`\\text{sum}(2N) = 2\\cdot\\text{sum}(N) - 9${bTex}`} size={64} start={w(0, 'count')} />
      <SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('q'),
  'sol1-digit': DigitRow,
  'sol1-rule': Rule,
  'sol1-equation': Equation,
  'sol1-one-big': OneBig,
  'sol1-two-big': TwoBig,
  'sol1-total': Total,
  sol2: Nines,
  traps: Traps,
  variant: Variant,
  try2: makePause('v'),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: 135 vs 270 hook, neutral tile strips with "?" digit sums. No answer, no carry colour.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['135 vs 270:', <span key="t" style={{ color: RED }}>Tie?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      {['135', '270'].map((d, k) => (
        <div key={d} style={{ position: 'absolute', left: 0, top: k === 0 ? 20 : 400, display: 'flex', alignItems: 'center', gap: 14 }}>
          {d.split('').map((c, i) => (
            <div key={i} style={{ width: 130, height: 156, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `6px solid ${GREY}`, color: C.ink, fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.10)' }}>{c}</div>
          ))}
          <div style={{ marginLeft: 18, background: C.card, border: `6px solid ${GOLD}`, borderRadius: 26, padding: '2px 26px', fontSize: 96, fontWeight: 900, minWidth: 110, textAlign: 'center' }}>?</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, top: 215, width: 420, textAlign: 'center', fontSize: 110, fontWeight: 900, color: C.muted, lineHeight: 1.1 }}>×2 ↓</div>
    </div>
  </ThumbFrame>
);

export type { Scene };

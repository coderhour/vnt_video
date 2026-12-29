import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-lucky-pages-seven-eight';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#cfd5e3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not there. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const bumpAt = (f: number, p: number) => (f >= p && f < p + 26 ? Math.max(0, Math.sin(((f - p) / 26) * Math.PI)) : 0);

// ---------- building blocks ----------
/** A row built piece by piece (KaTeX parts or nodes), each part fading in at its own frame. */
type Part = [string | React.ReactNode, number];
const Build: React.FC<{ x: number; y: number; parts: Part[]; size?: number; gap?: number; end?: number; color?: string }> = ({ x, y, parts, size = 64, gap = 22, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f >= end || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, alignItems: 'center', whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <div key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; h?: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 52, h, color = C.ink, border, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '20px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.28, color, border: border ? `5px solid ${border}` : 'none', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; h?: number; deg?: number }> = ({ x, y, w, start, end = INF, h = 9, deg = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: h, borderRadius: 5, background: RED, transform: `rotate(${deg}deg)`, transformOrigin: '0 50%' }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Page number, each 7 / 8 digit turning team teal at frame `lit` (false: never). */
const Tile: React.FC<{ x: number; y: number; s: string; size?: number; start?: number; end?: number; center?: boolean; lit?: number | false; strike?: number; ring?: number }> = ({ x, y, s, size = 80, start = 0, end = INF, center = false, lit = false, strike, ring }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cw = size * 0.62;
  const total = s.length * cw + size * 0.56;
  const bump = ring === undefined ? 0 : bumpAt(f, ring);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: total, height: size * 1.34, transform: `translateX(${center ? '-50%' : '0'}) scale(${1 + 0.12 * bump})`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', inset: 0, background: '#fff', borderRadius: size * 0.22, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }} />
      <div style={{ position: 'absolute', right: 0, top: 0, width: 0, height: 0, borderStyle: 'solid', borderWidth: `0 ${size * 0.3}px ${size * 0.3}px 0`, borderColor: `transparent ${C.line} transparent transparent`, borderTopRightRadius: size * 0.22 }} />
      {[...s].map((c, i) => {
        const on = lit !== false && f >= lit && (c === '7' || c === '8');
        return (
          <div key={i} style={{ position: 'absolute', left: size * 0.28 + i * cw, top: size * 0.12, width: cw, textAlign: 'center', fontSize: size, lineHeight: `${size * 1.1}px`, fontWeight: 900, color: on ? TEAL : C.ink, textShadow: on ? `0 0 ${size * 0.25}px ${TEAL}66` : 'none' }}>{c}</div>
        );
      })}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -6, top: '50%', width: (total + 12) * ease(f, strike, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-8deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

/** Closed book (cover, page edge, spine). */
const ClosedBook: React.FC<{ cx: number; y: number; w: number; h: number; start?: number; children?: React.ReactNode }> = ({ cx, y, w, h, start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: ease(f, start, 12) }}>
      <div style={{ position: 'absolute', left: cx - w / 2 + 16, top: y + 14, width: w, height: h, borderRadius: '10px 20px 20px 10px', background: '#e7eaf2', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }} />
      <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: h, borderRadius: '10px 20px 20px 10px', background: `linear-gradient(135deg, ${TEAL}, #0aa56d)`, boxShadow: '0 8px 24px rgba(30,40,80,0.18)' }} />
      <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w * 0.1, height: h, borderRadius: '10px 0 0 10px', background: VIO, opacity: 0.85 }} />
      {children}
    </div>
  );
};

/** Choice row; `bad` marks a wrong chip when its frame arrives, `win` lights the right one. */
const CH = ['96', '100', '108', '116', '120'];
const ChoiceRow: React.FC<{ x: number; y: number; lit?: Record<number, number>; bad?: Record<number, number>; win?: number; winAt?: number; size?: number; gap?: number; end?: number; start?: number }> = ({ x, y, lit = {}, bad = {}, win, winAt = INF, size = 60, gap = 20, end = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {CH.map((c, i) => {
        const b = lit[i] !== undefined ? bumpAt(f, lit[i]) : 0;
        const w = win === i && f >= winAt;
        const x2 = bad[i] !== undefined && f >= bad[i];
        return (
          <div key={i} style={{ background: w ? C.green : x2 ? '#fdecec' : C.card, color: w ? '#fff' : x2 ? RED : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: w ? '0 8px 26px rgba(33,196,93,0.45)' : '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${x2 ? RED : b > 0 ? C.primary : 'transparent'}`, transform: `scale(${1 + 0.14 * b + (w ? 0.08 : 0)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: w ? '#fff' : x2 ? RED : C.muted, fontSize: Math.max(48, size * 0.62), marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
            {x2 && <span style={{ marginLeft: 10, fontSize: size * 0.8 }}>✕</span>}
          </div>
        );
      })}
    </div>
  );
};

const Pulse: React.FC<{ at: number; color?: string; children: React.ReactNode }> = ({ at: a, color, children }) => {
  const f = useCurrentFrame();
  return <span style={{ display: 'inline-block', color: color && f >= a ? color : 'inherit', transform: `scale(${1 + 0.3 * bumpAt(f, a)})`, fontWeight: 900 }}>{children}</span>;
};

/** An answer box: empty (dashed) until `v` shows at frame `at`. */
const Slot: React.FC<{ v: string; at: number; size?: number; w?: number }> = ({ v, at: a, size = 90, w = 230 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: w, height: size * 1.35, borderRadius: 20, border: `5px dashed ${f >= a ? TEAL : C.muted}`, background: f >= a ? C.primarySoft : 'transparent', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: TEAL }}>
      {f >= a && <span style={{ transform: `scale(${pop(f, a)})`, display: 'inline-block' }}>{v}</span>}
    </div>
  );
};

// ---------- the question text ----------
const QCard: React.FC<{ pulses?: number[]; w?: number; size?: number; y?: number }> = ({ pulses = [INF, INF, INF, INF], w = 1200, size = 52, y = 170 }) => (
  <Card x={100} y={y} w={w} start={0} size={size}>
    <span style={{ fontWeight: 600 }}>
      A book has pages numbered from <Pulse at={pulses[0]}>1</Pulse> to <span style={{ whiteSpace: 'nowrap' }}><Pulse at={pulses[1]}>300</Pulse>.</span> A page is lucky if its number has a <Pulse at={pulses[2]} color={TEAL}>7</Pulse> or an <Pulse at={pulses[3]} color={TEAL}>8</Pulse> (or both) among its digits. How many pages are lucky?
    </span>
  </Card>
);

// ---------- ten-by-ten grid of endings 00-99 (rows = tens digit, columns = ones digit) ----------
const Grid: React.FC<{ x: number; y: number; cell: number; start: number; end?: number; rows?: [number, number][]; cols?: [number, number][]; crossAt?: number[]; lucky?: number; dead?: number; labels?: [number, number] }> = ({ x, y, cell, start, end = INF, rows = [], cols = [], crossAt = [], lucky = INF, dead = INF, labels }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  const rowAt = (r: number) => rows.find((q) => q[0] === r)?.[1] ?? INF;
  const colAt = (c: number) => cols.find((q) => q[0] === c)?.[1] ?? INF;
  return (
    <div style={{ opacity: o }}>
      {range(100).map((k) => {
        const r = Math.floor(k / 10);
        const c = k % 10;
        const rOn = f >= rowAt(r);
        const cOn = f >= colAt(c);
        const isLucky = (r === 7 || r === 8 || c === 7 || c === 8) && f >= lucky;
        const cAt = (r === 7 || r === 8) && (c === 7 || c === 8) ? crossAt[(r - 7) * 2 + (c - 7)] ?? INF : INF;
        const crossing = f >= cAt;
        let bg = '#fff';
        if (isLucky) bg = TEAL;
        if (rOn && cOn) bg = `linear-gradient(135deg, ${TEAL} 50%, ${VIO} 50%)`;
        else if (rOn) bg = TEAL;
        else if (cOn) bg = VIO;
        if (crossing) bg = AMB;
        if (k === 0 && f >= dead) bg = GREY;
        const b = crossing ? bumpAt(f, cAt) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: x + c * cell, top: y + r * cell, width: cell, height: cell, boxSizing: 'border-box', background: bg, border: `${Math.max(1, cell * 0.04)}px solid ${C.line}`, transform: `scale(${1 + 0.25 * b})`, zIndex: b > 0 || (k === 0 && f >= dead) ? 2 : 0 }}>
            {k === 0 && f >= dead && <div style={{ position: 'absolute', left: '-10%', top: 'calc(50% - 2px)', width: '120%', height: Math.max(3, cell * 0.12), background: RED, transform: 'rotate(45deg)' }} />}
          </div>
        );
      })}
      {labels && f >= labels[0] && range(10).map((c) => (
        <div key={'c' + c} style={{ position: 'absolute', left: x + c * cell, top: y - 62, width: cell, textAlign: 'center', fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, labels[1], 8) }}>{c}</div>
      ))}
      {labels && f >= labels[0] && range(10).map((r) => (
        <div key={'r' + r} style={{ position: 'absolute', left: x - 70, top: y + r * cell, width: 56, height: cell, lineHeight: `${cell}px`, textAlign: 'center', fontSize: 48, fontWeight: 900, color: TEAL, opacity: ease(f, labels[0], 8) }}>{r}</div>
      ))}
    </div>
  );
};

// ---------- Intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (p: string, o = 0) => wf(scene, 0, p, o);
  return (
    <>
      <ClosedBook cx={960} y={190} w={400} h={500} />
      <Label x={960} y={380} start={0} size={100} color="#fff" weight={900}>?</Label>
      <Chip x={960} y={730} center start={w('three hundred')} color={VIO} size={60}>300 pages</Chip>
    </>
  );
};

// ---------- Question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const pul = [w(0, 'one to'), w(0, 'three hundred'), w(1, 'seven'), w(1, 'eight')];
  return (
    <>
      <QCard pulses={pul} />
      <ChoiceRow x={100} y={560} />
      <Chip x={1380} y={190} start={0} color={VIO} size={52}>AMC 8-style</Chip>
      <ClosedBook cx={1620} y={300} w={190} h={260} start={w(0, 'the pages')}>
        <Label x={1590} y={380} start={pul[2]} size={80} color="#fff" weight={900}>7</Label>
        <Label x={1660} y={380} start={pul[3]} size={80} color="#fff" weight={900}>8</Label>
      </ClosedBook>
    </>
  );
};

// ---------- Asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  return (
    <>
      <QCard w={1700} size={48} />
      <ChoiceRow x={100} y={420} size={56} />
      <Tile x={190} y={560} s="17" size={110} start={w(0, 'page seventeen')} lit={w(0, 'is lucky')} />
      <Tile x={600} y={560} s="280" size={110} start={w(0, 'page two hundred eighty')} lit={w(0, 'eighty')} />
      <Tile x={1090} y={560} s="123" size={110} start={w(0, 'page one hundred twenty')} />
      <Tile x={1560} y={560} s="78" size={110} start={w(1, 'page seventy')} lit={w(1, 'both digits')} />
      <Label x={290} y={730} start={w(0, 'is lucky')} size={52} color={TEAL} weight={900}>lucky</Label>
      <Label x={733} y={730} start={w(0, 'eighty')} size={52} color={TEAL} weight={900}>lucky</Label>
      <Label x={1223} y={730} start={w(0, "isn't")} size={52} color={C.muted} weight={900}>not lucky</Label>
      <Chip x={1660} y={730} center start={w(1, 'just one page')} color={TEAL} soft size={52}>1 page</Chip>
    </>
  );
};

// ---------- Pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow x={100} y={560} />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

// ---------- Solution 1: one grid of 100 ----------
const Sol1Grid: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a = (i: number) => at(scene, i, 0);
  const [r7, r8] = sq(scene, 2, 'seven eight');
  const [c7, c8] = sq(scene, 3, 'seven eight');
  const cross = w(4, 'cross');
  const num = sq(scene, 4, 'seventy seven seventy eight eighty seven eighty eight', 'cross');
  const cx = [1040, 1220, 1400, 1580];
  return (
    <>
      <Chip x={960} y={180} center start={0} end={a(1)} color={VIO} size={64}>start small</Chip>
      <Tile x={740} y={330} s="00" size={110} center start={w(0, 'zero zero')} end={a(1)} />
      <Label x={960} y={350} start={w(0, 'up to')} end={a(1)} size={90} weight={900}>…</Label>
      <Tile x={1180} y={330} s="99" size={110} center start={w(0, 'ninety-nine')} end={a(1)} />
      <Label x={960} y={560} start={w(0, 'last two digits')} end={a(1)} size={60} weight={900}>the last two digits</Label>
      <Grid x={330} y={220} cell={56} start={w(1, 'ten by ten')} labels={[w(1, 'each row'), w(1, 'each column')]} rows={[[7, r7], [8, r8]]} cols={[[7, c7], [8, c8]]} crossAt={[num[1], num[3], num[5], num[7]]} />
      <Label x={1040} y={190} start={w(1, 'each row')} size={50} color={TEAL} weight={900} center={false}>rows: tens digit</Label>
      <Label x={1040} y={256} start={w(1, 'each column')} size={50} color={VIO} weight={900} center={false}>columns: ones digit</Label>
      <Chip x={1040} y={340} start={w(2, 'twenty')} color={TEAL} soft size={80}>20</Chip>
      <Chip x={1330} y={340} start={w(3, 'twenty')} color={VIO} soft size={80}>20</Chip>
      <Label x={1040} y={482} start={cross} size={52} color={AMB} weight={900} center={false}>counted twice:</Label>
      {['77', '78', '87', '88'].map((t, k) => (
        <Chip key={t} x={cx[k]} y={556} start={num[2 * k + 1]} color={AMB} soft size={56}>{t}</Chip>
      ))}
      <Build x={1040} y={685} size={76} parts={[[T`20`, w(5, 'twenty')], [T`+\ 20`, w(5, 'plus twenty')], [T`-\ 4`, w(5, 'minus')], [T`=\ 36`, w(5, 'thirty-six')]]} />
    </>
  );
};

// ---------- Solution 1: three copies ----------
const Sol1Three: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a = (i: number) => at(scene, i, 0);
  const [g1, g2, g3] = sq(scene, 0, 'first one two', 'times');
  const gx = [100, 520, 940];
  const gt = [g1, g2, g3];
  const names = ['pages 0–99', '100–199', '200–299'];
  const fill = w(3, 'three times');
  const rev = w(4, 'one hundred eight');
  return (
    <>
      {gx.map((x, k) => (
        <div key={k}>
          <Grid x={x} y={225} cell={30} start={gt[k]} lucky={gt[k] + 10} dead={k === 0 ? w(1, 'zero zero') : INF} />
          <Label x={x + 150} y={160} start={gt[k]} size={48} weight={900}>{names[k]}</Label>
        </div>
      ))}
      <Label x={250} y={540} start={w(1, 'zero zero')} end={a(3)} size={48} color={RED} weight={900}>00 is not a page</Label>
      <Tile x={1450} y={300} s="300" size={110} start={w(2, 'page three hundred')} />
      <Label x={1583} y={490} start={w(2, "isn't lucky")} size={52} color={C.muted} weight={900}>not lucky</Label>
      <Build x={160} y={548} size={84} gap={20} parts={[[T`3 \times 36`, fill], [T`=`, w(3, 'that makes')], [<Slot key="s" v="108" at={rev} size={78} />, w(3, 'that makes')]]} />
      <ChoiceRow x={100} y={690} win={2} winAt={w(4, 'choice c')} />
      <Confetti x={1620} y={690} start={rev} seed={7} />
      <Badge x={1620} y={690} value="108" start={rev} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- digit row and digit slots ----------
const DigitRow: React.FC<{ x: number; y: number; start: number; end?: number; out: [number, number][]; leftAt: number }> = ({ x, y, start, end = INF, out, leftAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {range(10).map((d) => {
        const o = out.find((q) => q[0] === d);
        const dead = o !== undefined && f >= o[1];
        const left = f >= leftAt && !dead;
        return (
          <div key={d} style={{ position: 'absolute', left: x + d * 150, top: y, width: 120, height: 130, borderRadius: 22, background: dead ? '#fdecec' : left ? C.primarySoft : '#fff', border: `5px solid ${dead ? RED : left ? TEAL : C.line}`, boxSizing: 'border-box', textAlign: 'center', lineHeight: '120px', fontSize: 80, fontWeight: 900, color: dead ? RED : C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            {d}
            {dead && o && <div style={{ position: 'absolute', left: 0, top: 94, width: 136 * ease(f, o[1], 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-35deg)', transformOrigin: '0 50%' }} />}
          </div>
        );
      })}
    </div>
  );
};

const Slots: React.FC<{ y: number; start: number; end?: number; shown: string[]; cnt: [string, number][]; boxAt: number[] }> = ({ y, start, end = INF, shown, cnt, boxAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const names = ['hundreds', 'tens', 'ones'];
  return (
    <div style={{ opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {names.map((n, k) => (
        <div key={n}>
          <div style={{ position: 'absolute', left: 380 + k * 360, top: y, width: 240, height: 130, borderRadius: 22, border: `5px dashed ${f >= boxAt[k] ? TEAL : C.muted}`, background: f >= boxAt[k] ? C.primarySoft : 'transparent', boxSizing: 'border-box', textAlign: 'center', lineHeight: '120px', fontSize: 72, fontWeight: 900, color: TEAL }}>{f >= boxAt[k] ? shown[k] : ''}</div>
          <Label x={500 + k * 360} y={y + 140} start={start} size={48} color={C.muted} weight={800}>{n}</Label>
          <Chip x={500 + k * 360} y={y + 205} center start={cnt[k][1]} color={TEAL} soft size={72}>{cnt[k][0]}</Chip>
        </div>
      ))}
    </div>
  );
};

// ---------- Solution 2: count the unlucky ones ----------
const Sol2Dodge: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a = (i: number) => at(scene, i, 0);
  const [d7, d8] = sq(scene, 1, 'seven eight', 'dodge');
  const left8 = w(1, 'leaves eight', 1);
  const [tt, te1, te2, tot] = sq(scene, 4, 'three eight eight hundred');
  const c3 = w(3, 'three choices', 0);
  const c8 = [w(3, 'eight choices'), w(3, 'eight choices') + 10];
  return (
    <>
      <Chip x={960} y={170} center start={0} end={a(1)} color={VIO} size={64}>300 pages</Chip>
      <Chip x={960} y={300} center start={w(0, 'not lucky')} end={a(1)} color={RED} soft size={72}>NOT lucky</Chip>
      <Label x={960} y={450} start={w(0, 'then subtract')} end={a(1)} size={64} weight={900}>count them, then subtract</Label>
      <DigitRow x={225} y={300} start={a(1)} end={a(2)} out={[[7, d7], [8, d8]]} leftAt={left8} />
      <Chip x={960} y={500} center start={left8} end={a(2)} color={TEAL} size={72}>8 left</Chip>
      <Tile x={960} y={230} s="5" size={150} center start={w(2, 'five is')} end={w(2, 'zero zero five') + 8} />
      <Tile x={960} y={230} s="005" size={150} center start={w(2, 'zero zero five')} end={a(3)} />
      <Tile x={560} y={520} s="000" size={90} start={w(2, 'zero to')} end={a(3)} />
      <Label x={900} y={535} start={w(2, 'zero to')} end={a(3)} size={70} weight={900}>to</Label>
      <Tile x={1010} y={520} s="299" size={90} start={w(2, 'ninety-nine')} end={a(3)} />
      <Slots y={220} start={a(3)} shown={['0 1 2', '', '']} cnt={[['3', c3], ['8', c8[0]], ['8', c8[1]]]} boxAt={[c3, c8[0], c8[1]]} />
      <Build x={420} y={600} size={96} gap={20} parts={[[T`3`, tt], [T`\times\ 8`, te1], [T`\times\ 8`, te2], [T`=\ 192`, tot]]} />
      <Label x={960} y={740} start={tot} size={52} weight={900} color={C.muted}>unlucky numbers</Label>
    </>
  );
};

// ---------- Solution 2: fix the ends ----------
const Venn: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ opacity: ease(f, start, 12) }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 220, height: 220, borderRadius: '50%', background: 'rgba(12,194,129,0.55)' }} />
      <div style={{ position: 'absolute', left: x + 130, top: y, width: 220, height: 220, borderRadius: '50%', background: 'rgba(123,97,255,0.50)', mixBlendMode: 'multiply' }} />
    </div>
  );
};

/** Digits 0..N on a short strip: `Tile 0` leaves (struck), the last page joins. */
const Sol2Ends: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a = (i: number) => at(scene, i, 0);
  const drop = w(0, 'drop zero');
  const add = w(0, 'add page');
  const tip = w(2, 'when the things');
  return (
    <>
      <Tile x={300} y={190} s="0" size={110} end={a(1)} strike={w(0, 'drop zero', 1)} />
      <Label x={600} y={200} start={0} end={a(1)} size={90} weight={900}>…</Label>
      <Tile x={700} y={190} s="299" size={110} end={a(1)} />
      <Tile x={1230} y={190} s="300" size={110} start={add} end={a(1)} />
      <Label x={365} y={360} start={drop} end={a(1)} size={52} color={RED} weight={900}>not a page</Label>
      <Label x={1363} y={360} start={add} end={a(1)} size={52} color={TEAL} weight={900}>joins</Label>
      <Chip x={960} y={500} center start={w(0, 'still')} end={a(1)} color={TEAL} soft size={90}>192 unlucky</Chip>
      <Build x={330} y={250} size={110} gap={26} end={tip} parts={[[T`300`, w(1, 'three hundred')], [T`-\ 192`, w(1, 'minus')], [T`=\ 108`, w(1, 'one hundred eight')]]} />
      <ChoiceRow x={330} y={520} win={2} winAt={w(1, 'again')} start={a(1)} end={tip} />
      <Chip x={960} y={170} center start={tip} color={VIO} size={64}>Use it when…</Chip>
      <Venn x={300} y={330} start={w(2, 'overlap')} />
      <Label x={1000} y={360} start={w(2, 'overlap')} size={56} weight={900} center={false} color={TEAL}>the things you want overlap</Label>
      <Label x={1000} y={470} start={w(2, 'quick')} size={56} weight={900} center={false} color={VIO}>the rest are quick to count</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; end?: number; children: React.ReactNode }> = ({ y, start, end, children }) => (
  <Card x={100} y={y} w={1700} h={108} start={start} end={end} border={RED}>{children}</Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a = (i: number) => at(scene, i, 0);
  const bad = { 4: lineEnd(scene, 0) - 14, 3: lineEnd(scene, 1) - 14, 0: lineEnd(scene, 2) - 14, 1: lineEnd(scene, 3) - 14 };
  const lit = { 4: w(0, 'choice e'), 3: w(1, 'choice d'), 0: w(2, 'choice a'), 1: w(3, 'choice b') };
  const Eq = (i: number, parts: Part[], lab: string, at2: number) => (
    <>
      <Build x={30} y={10} size={60} parts={parts} />
      <Label x={800} y={20} start={at2} size={48} center={false} color={RED} weight={800}>{lab}</Label>
    </>
  );
  return (
    <>
      <TrapCard y={150} start={a(0)}>
        {Eq(0, [[T`120`, w(0, 'one hundred twenty')], [T`=\ 3 \times 40`, w(0, 'three times')]], 'pages like 78 counted twice', w(0, 'counted twice'))}
      </TrapCard>
      <TrapCard y={272} start={a(1)}>
        {Eq(1, [[T`116`, w(1, 'one hundred sixteen')], [T`=\ 120 - 4`, w(1, 'get if')]], 'fixed for pages 1 to 100 only', w(1, 'only for'))}
      </TrapCard>
      <TrapCard y={394} start={a(2)}>
        {Eq(2, [[T`96`, w(2, 'ninety-six')], [T`=\ 120 - 12 - 12`, w(2, 'get if')]], '3 × 4 = 12 extras, removed twice', w(2, 'away twice'))}
      </TrapCard>
      <TrapCard y={516} start={a(3)}>
        {Eq(3, [[T`100`, w(3, 'one hundred')], [T`=\ 300 - 200`, w(3, 'two hundred')]], 'but we found 192 unlucky', w(3, 'we found'))}
      </TrapCard>
      <ChoiceRow x={100} y={672} lit={lit} bad={bad} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ pulses?: number[] }> = ({ pulses = [INF, INF, INF, INF] }) => (
  <Card x={150} y={200} w={1150} start={0} size={60}>
    <span style={{ fontWeight: 600 }}>
      A book has pages 1 to <Pulse at={pulses[0]}>200</Pulse>. A page is lucky if its number has a <Pulse at={pulses[1]} color={TEAL}>5</Pulse>, a <Pulse at={pulses[2]} color={TEAL}>6</Pulse> or a <Pulse at={pulses[3]} color={TEAL}>7</Pulse>. How many pages are lucky?
    </span>
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const w = (p: string, o = 0) => wf(scene, 0, p, o);
  return (
    <>
      <VCard pulses={[w('two hundred'), w('five'), w('six'), w('seven')]} />
      <ClosedBook cx={1620} y={290} w={230} h={320} start={w('two hundred')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a = (i: number) => at(scene, i, 0);
  const dz = w(0, 'three digits');
  const left7 = w(0, 'seven are left');
  const [t2, t7a, t7b] = sq(scene, 1, 'two seven seven');
  const rev = w(4, 'one hundred two');
  return (
    <>
      <DigitRow x={225} y={300} start={0} end={a(1)} out={[[5, dz], [6, dz + 8], [7, dz + 16]]} leftAt={left7} />
      <Chip x={960} y={500} center start={left7} end={a(1)} color={TEAL} size={72}>7 left</Chip>
      <Slots y={220} start={a(1)} end={a(2)} shown={['0 1', '', '']} cnt={[['2', t2], ['7', t7a], ['7', t7b]]} boxAt={[w(1, 'zero or one'), t7a, t7b]} />
      <Build x={420} y={600} size={96} gap={20} end={w(2, 'still')} parts={[[T`2`, t2], [T`\times\ 7`, t7a], [T`\times\ 7`, t7b], [T`=\ 98`, w(1, 'ninety-eight')]]} />
      <Tile x={300} y={190} s="0" size={110} start={a(2)} end={a(3)} strike={w(2, 'drop zero', 1)} />
      <Label x={600} y={200} start={a(2)} end={a(3)} size={90} weight={900}>…</Label>
      <Tile x={700} y={190} s="199" size={110} start={a(2)} end={a(3)} />
      <Tile x={1230} y={190} s="200" size={110} start={w(2, 'add page')} end={a(3)} />
      <Chip x={960} y={500} center start={w(2, 'still')} end={a(3)} color={TEAL} soft size={90}>98 unlucky</Chip>
      <Build x={330} y={250} size={110} gap={26} parts={[[T`200`, w(3, 'two hundred')], [T`-\ 98`, w(3, 'minus')], [T`=`, w(3, 'leaves')], [<Slot key="s" v="102" at={rev} w={290} size={110} />, w(3, 'leaves')]]} />
      <Confetti x={1620} y={420} start={rev} seed={5} />
      <Badge x={1620} y={420} value="102" start={rev} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const OpenBook: React.FC<{ w: number; h: number; left: string; right: string; size: number; labels?: boolean }> = ({ w, h, left, right, size }) => {
  const hw = w / 2;
  const dig = (s: string) => [...s].map((c, i) => <span key={i} style={{ color: c === '7' || c === '8' ? TEAL : C.ink, textShadow: c === '7' || c === '8' ? `0 0 ${size * 0.25}px ${TEAL}66` : 'none' }}>{c}</span>);
  return (
    <div style={{ position: 'relative', width: w, height: h + 60 }}>
      <div style={{ position: 'absolute', left: 0, top: 50, width: w, height: h, borderRadius: 34, background: '#d9deea' }} />
      <div style={{ position: 'absolute', left: 10, top: 36, width: hw - 18, height: h, borderRadius: '28px 8px 8px 28px', background: '#fff', boxShadow: '0 8px 24px rgba(30,40,80,0.15)' }} />
      <div style={{ position: 'absolute', left: hw + 8, top: 36, width: hw - 18, height: h, borderRadius: '8px 28px 28px 8px', background: '#fff', boxShadow: '0 8px 24px rgba(30,40,80,0.15)' }} />
      <div style={{ position: 'absolute', left: hw - 4, top: 36, width: 8, height: h, background: '#cfd5e3' }} />
      <div style={{ position: 'absolute', left: 10, top: 36 + h * 0.3, width: hw - 18, textAlign: 'center', fontSize: size, fontWeight: 900 }}>{dig(left)}</div>
      <div style={{ position: 'absolute', left: hw + 8, top: 36 + h * 0.3, width: hw - 18, textAlign: 'center', fontSize: size, fontWeight: 900 }}>{dig(right)}</div>
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a1 = at(scene, 1, 0);
  return (
    <>
      <Card x={160} y={190} w={1600} start={w(0, 'big idea')} end={a1} size={64}>Unwanted ones easier? Count them and <span style={{ color: TEAL }}>subtract</span>.</Card>
      <Chip x={250} y={520} start={w(0, "don't want")} end={a1} color={RED} soft size={60}>count the unwanted</Chip>
      <Label x={960} y={505} start={w(0, 'then subtract')} end={a1} size={90} weight={900}>→</Label>
      <Chip x={1060} y={520} start={w(0, 'then subtract')} end={a1} color={VIO} soft size={60}>subtract</Chip>
      <div style={{ position: 'absolute', left: 580, top: 180 }}>
        <Fade start={w(1, 'first lucky page')}><OpenBook w={760} h={420} left="6" right="7" size={170} /></Fade>
      </div>
      <SignOff start={w(1, 'happy page')} text="Happy page hunting!" />
    </>
  );
};
const Fade: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ opacity: ease(f, start, 12) }}>{children}</div>;
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-grid': Sol1Grid,
  'sol1-three': Sol1Three,
  'sol2-dodge': Sol2Dodge,
  'sol2-ends': Sol2Ends,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: an open book at pages 78 and 79, nothing else (no counts, no grid, no answer).
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Lucky', 'or Not?']}>
    <OpenBook w={640} h={380} left="78" right="79" size={120} />
  </ThumbFrame>
);

export type { Scene };

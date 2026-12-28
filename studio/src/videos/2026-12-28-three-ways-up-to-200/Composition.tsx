import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-ways-up-to-200';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const ODD = C.primary; // odd = green
const OK = C.green;
const EVEN = C.violet; // even = purple
const RED = C.red; // traps
const GOLD = '#f2a900';
const BLUE = '#2f7fe0';
const GREY = '#9aa0b0';
const ODD_SOFT = 'rgba(12,194,129,0.14)';
const RED_SOFT = 'rgba(239,67,67,0.12)';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i. `skip` = which word of the phrase, `nth` = which occurrence. A phrase not found THROWS. */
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

// ---------- helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

/** Full-stage layer that can fade in/out as a whole. */
const Group: React.FC<{ start?: number; out?: number; children: React.ReactNode }> = ({ start, out, children }) => {
  const f = useCurrentFrame();
  const o = (start === undefined ? 1 : ease(f, start, 10)) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, start, out, size = 56, color = C.ink }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
type Part = [string, number, string?];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string }> = ({ x, y, parts, size = 60, color = C.ink, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center' }}>
      {parts.map(([t, s, pc], i) => {
        const c = pc ?? (i === parts.length - 1 && lastColor ? lastColor : color);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={t} size={size} color={c} />
          </span>
        );
      })}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.muted, size = 48, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, fontSize: size, fontWeight: 800, color }}>
    {children}
  </Fade>
);

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Pill badge that fades up at x, y. */
const Badge: React.FC<{ x: number; y: number; start: number; color: string; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 48, out, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </Fade>
);

type ChipKind = 'plain' | 'ok' | 'grey' | 'bad' | 'vio' | 'gold';
const kindColors = (k: ChipKind) => ({
  bg: k === 'ok' ? ODD : k === 'bad' ? RED : k === 'grey' ? '#e6e8ef' : k === 'vio' ? EVEN : k === 'gold' ? GOLD : C.card,
  fg: k === 'ok' || k === 'bad' || k === 'vio' || k === 'gold' ? '#ffffff' : k === 'grey' ? GREY : C.ink,
});
const Chip: React.FC<{ start: number; kind?: ChipKind; to?: ChipKind; toAt?: number; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ start, kind = 'plain', to, toAt, size = 48, style, children }) => {
  const f = useCurrentFrame();
  const a = kindColors(kind);
  const b = kindColors(to ?? kind);
  const g = toAt === undefined ? 0 : ease(f, toAt, 14);
  return (
    <div style={{ ...fadeUp(f, start, 10), background: interpolateColors(g, [0, 1], [a.bg, b.bg]), color: interpolateColors(g, [0, 1], [a.fg, b.fg]), borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...style }}>
      {children}
    </div>
  );
};

const ChipRow: React.FC<{ x: number; y: number; w?: number; gap?: number; children: React.ReactNode }> = ({ x, y, w = 900, gap = 16, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, alignItems: 'center' }}>{children}</div>
);

/** Boxed rule card with a pop. */
const RuleCard: React.FC<{ x: number; y: number; w: number; start: number; children: React.ReactNode }> = ({ x, y, w, start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  const bump = 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - start) / 18)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', opacity: p, transform: `scale(${(0.9 + 0.1 * p) * bump})`, background: ODD_SOFT, border: `7px solid ${ODD}`, borderRadius: 28, padding: '14px 24px', fontSize: 66, fontWeight: 900, boxShadow: '0 12px 36px rgba(12,194,129,0.25)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- block staircase ----------
const gap = 4;
const Cell: React.FC<{ x: number; y: number; sq: number; color: string; start: number }> = ({ x, y, sq, color, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: sq - gap, height: sq - gap, borderRadius: Math.max(4, sq / 8), boxSizing: 'border-box', background: color, opacity: p, transform: `scale(${0.7 + 0.3 * p})` }} />;
};

/** Staircase of rows `rows`, left aligned from (x, y). `starts[r]` = frame row r appears. */
const Stair: React.FC<{ rows: number[]; x: number; y: number; sq: number; color: string; starts: number[] }> = ({ rows, x, y, sq, color, starts }) => (
  <>
    {rows.map((n, r) => Array.from({ length: n }, (_, c) => <Cell key={`${r}-${c}`} x={x + c * sq} y={y + r * sq} sq={sq} color={color} start={starts[r] + c * 2} />))}
  </>
);

/** Finished 3 x 10 rectangle (green 4,5,6 + purple 6,5,4), static, fades in at `start`. */
const MiniRect: React.FC<{ x: number; y: number; sq: number; start: number }> = ({ x, y, sq, start }) => (
  <>
    {[4, 5, 6].map((n, r) => Array.from({ length: 10 }, (_, c) => <Cell key={`${r}-${c}`} x={x + c * sq} y={y + r * sq} sq={sq} color={c < n ? ODD : EVEN} start={start} />))}
  </>
);

// ---------- question cards ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; at1?: number; marks?: [number, number, number]; body?: 'main' | 'variant' }> = ({
  x = 100, y = 120, w = 1720, size = 52, at1 = 0, marks = [99999, 99999, 99999], body = 'main',
}) => {
  const f = useCurrentFrame();
  const o = ease(f, at1, 12);
  const t = (s: string) => <Tex tex={s} size={size + 4} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o }}>
      {body === 'main' ? (
        <>
          A positive integer {t('n')} can be written as a sum of two or more consecutive positive integers in several ways; for example{' '}
          <Mark on={marks[2]}>{t('15 = 7 + 8 = 4 + 5 + 6 = 1 + 2 + 3 + 4 + 5')}</Mark>. How many integers {t('n')} from{' '}
          <Mark on={marks[1]}>{t('1')} to {t('200')}</Mark> can be written in <Mark on={marks[0]}>exactly three ways</Mark>?
        </>
      ) : (
        <>
          How many integers {t('n')} from {t('1')} to {t('150')} can be written as a sum of two or more consecutive positive integers in <b>exactly five ways</b>?
        </>
      )}
    </div>
  );
};

const CHOICES = [53, 57, 59, 61, 66];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; hl?: number; hlAt?: number; size?: number }> = ({ x, y, start, pulse, hl, hlAt = 99999, size = 52 }) => {
  const f = useCurrentFrame();
  const p = ease(f, hlAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((v, i) => {
        const on = hl === i ? p : 0;
        const k = pulse ? Math.min(1, Math.max(0, (f - pulse(i)) / 24)) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: k > 0 && k < 1 ? `0 0 0 6px ${ODD}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.12 * on + 0.08 * Math.sin(k * Math.PI)})` }}>
            <span style={{ color: on > 0 ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const NumCard: React.FC<{ x: number; y: number; n: number; color: string; start: number; size?: number; w?: number; h?: number }> = ({ x, y, n, color, start, size = 220, w = 480, h = 330 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `8px solid ${color}`, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.ink, ...fadeUp(f, start) }}>
      {n}
    </div>
  );
};

const RunRow: React.FC<{ x: number; y: number; start: number; tex: string; color?: string; w?: number; size?: number }> = ({ x, y, start, tex, color = ODD, w = 760, size = 56 }) => (
  <Fade start={start} style={{ left: x, top: y }}>
    <div style={{ width: w, boxSizing: 'border-box', background: C.card, borderLeft: `10px solid ${color}`, borderRadius: 20, padding: '2px 28px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <Tex tex={tex} size={size} />
    </div>
  </Fade>
);

const Intro: SceneComponent = ({ scene }) => {
  const w = (p: string, skip = 0, off = 0) => wf(scene, 0, p, skip, off);
  return (
    <>
      <NumCard x={290} y={130} h={290} n={15} color={ODD} start={-20} />
      <NumCard x={1150} y={130} h={290} n={16} color={EVEN} start={-20} />
      <RunRow x={250} y={436} start={w('positive')} tex="7 + 8" w={560} />
      <RunRow x={250} y={530} start={w('numbers')} tex="4 + 5 + 6" w={560} />
      <RunRow x={250} y={624} start={w('in')} tex="1 + 2 + 3 + 4 + 5" w={560} />
      <Badge x={330} y={730} start={w('ways')} color={ODD} size={56}>3 ways</Badge>
      <Fade start={w('sixteen')} style={{ left: 1110, top: 450, width: 560, height: 180, boxSizing: 'border-box', border: `6px dashed ${EVEN}`, borderRadius: 24, background: 'rgba(123,97,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span />
      </Fade>
      <Fade start={w('not')} style={{ left: 1110, top: 500, width: 560, textAlign: 'center', fontSize: 56, fontWeight: 900, color: EVEN }}>Not even one</Fade>
      <Badge x={1260} y={660} start={w('not')} color={EVEN} size={56}>0 ways</Badge>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = ease(f, 0, 45);
  const wc = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  return (
    <>
      {sh < 1 && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - sh, transform: `scale(${1 - 0.4 * sh})`, transformOrigin: '50% 40%' }}>
          <NumCard x={290} y={130} h={290} n={15} color={ODD} start={-20} />
          <NumCard x={1150} y={130} h={290} n={16} color={EVEN} start={-20} />
        </div>
      )}
      <QCard at1={20} marks={[wc(2, 'exactly'), wc(2, 'from'), wc(1, 'fifteen')]} />
      <ChoiceRow x={100} y={570} start={(i) => 40 + 5 * i} pulse={(i) => wc(3, ['a', 'b', 'c', 'd', 'e'][i])} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const w = (p: string, skip = 0, nth = 0) => wf(scene, 0, p, skip, 0, nth);
  return (
    <>
      <QCard at1={-30} marks={[-30, -30, -30]} />
      <Fade start={w('run')} style={{ left: 100, top: 555, display: 'flex', alignItems: 'center', gap: 30 }}>
        <div style={{ background: C.card, borderRadius: 22, padding: '8px 36px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <Tex tex="7 + 8" size={72} />
        </div>
        <div style={{ fontSize: 54, fontWeight: 800, color: ODD }}>← a run</div>
      </Fade>
      <Fade start={w('two')} style={{ left: 760, top: 555, display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ background: C.card, borderRadius: 22, padding: '8px 36px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <Tex tex="15" size={72} />
        </div>
        <div style={{ width: 64, height: 64, borderRadius: 32, background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</div>
        <div style={{ fontSize: 50, fontWeight: 800, color: RED }}>one number: not a run</div>
      </Fade>
      <ChoiceRow x={100} y={730} start={() => -20} />
      <Badge x={1180} y={730} start={w('exactly')} color={ODD} size={54}>exactly 3 runs</Badge>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={124} w={1150} size={48} at1={-30} marks={[-30, -30, -30]} />
    <ChoiceRow x={100} y={680} start={() => -20} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---- sol1-list ----
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const XL = 100;
  const XR = 980;
  const ax = [1020, 1210, 1400, 1590, 1780]; // 14 .. 18 on the number line
  const ay = 700;
  const hp = ease(f, w(2, 'and'), 24);
  return (
    <>
      <Fade start={w(0, 'fifteen')} style={{ left: XL, top: 130, fontSize: 110, fontWeight: 900, color: ODD }}>15</Fade>
      <RunRow x={XL} y={290} start={w(1, 'seven')} tex="7 + 8" />
      <RunRow x={XL} y={386} start={w(1, 'four')} tex="4 + 5 + 6" />
      <RunRow x={XL} y={482} start={w(1, 'one')} tex="1 + 2 + 3 + 4 + 5" />
      <Badge x={XL} y={600} start={w(1, 'three')} color={ODD} size={64}>3 ways</Badge>

      <Fade start={w(2, 'sixteen')} style={{ left: XR, top: 130, fontSize: 110, fontWeight: 900, color: EVEN }}>16</Fade>
      <RunRow x={XR} y={290} start={w(2, 'seven')} tex="7 + 8 = 15" color={GREY} w={560} size={56} />
      <RunRow x={XR} y={386} start={w(2, 'eight', 0, 0, 1)} tex="8 + 9 = 17" color={GREY} w={560} size={56} />
      <Group start={w(2, 'seven')}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={970} y1={ay} x2={1830} y2={ay} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
          {ax.map((x, i) => (
            <g key={i}>
              <circle cx={x} cy={ay} r={i === 2 ? 20 : 15} fill={i === 2 ? C.card : GREY} stroke={i === 2 ? RED : GREY} strokeWidth={i === 2 ? 8 : 0} />
              <text x={x} y={ay + 78} fontSize={52} fontWeight={900} textAnchor="middle" fill={i === 2 ? RED : C.ink}>{14 + i}</text>
            </g>
          ))}
          <path d={`M ${ax[1]} ${ay - 22} Q ${ax[2]} ${ay - 200} ${ax[3]} ${ay - 22}`} pathLength={1} fill="none" stroke={EVEN} strokeWidth={9} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - hp} />
        </svg>
      </Group>
      <Fade start={w(3, 'skips')} style={{ left: ax[2] - 110, top: ay - 190, fontSize: 48, fontWeight: 900, color: RED, width: 220, textAlign: 'center' }}>skipped!</Fade>
      <Badge x={XR} y={488} start={w(3, 'no')} color={EVEN} size={64}>0 ways</Badge>
    </>
  );
};

// ---- sol1-stair ----
const Stairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const SQ = 60;
  const X0 = 300;
  const Y0 = 300;
  const slideAt = w(1, 'turn');
  const slide = ease(f, slideAt, 40);
  const rot = 180 * slide;
  const tx = (1 - slide) * 560;
  const outline = ease(f, w(2, 'rectangle'), 16);
  const rowAt = [w(0, 'four'), w(0, 'five'), w(0, 'six')];
  return (
    <>
      <Stair rows={[4, 5, 6]} x={X0} y={Y0} sq={SQ} color={ODD} starts={rowAt} />
      {[4, 5, 6].map((n, r) => (
        <Note key={r} x={X0 - 60} y={Y0 + r * SQ - 5} start={rowAt[r]} size={48} color={ODD}>{n}</Note>
      ))}
      {/* purple copy, rotated 180 degrees while it slides in; at the end it sits flush right (rows 6, 5, 4) */}
      {f >= slideAt && (
        <div style={{ position: 'absolute', left: X0 + 4 * SQ, top: Y0, width: 6 * SQ, height: 3 * SQ, opacity: ease(f, slideAt, 8), transform: `translate(${tx - gap * slide}px, ${-gap * slide}px) rotate(${rot}deg)` }}>
          {[4, 5, 6].map((n, r) =>
            Array.from({ length: n }, (_, c) => (
              <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * SQ, top: r * SQ, width: SQ - gap, height: SQ - gap, borderRadius: 8, background: EVEN }} />
            )),
          )}
        </div>
      )}
      {outline > 0 && <div style={{ position: 'absolute', left: X0 - 14, top: Y0 - 14, width: 10 * SQ - gap + 28, height: 3 * SQ - gap + 28, border: `8px solid ${C.ink}`, borderRadius: 14, opacity: outline, boxSizing: 'border-box' }} />}
      <Fade start={w(2, 'three')} style={{ left: 40, top: Y0 + 50, fontSize: 48, fontWeight: 900, width: 200, textAlign: 'center', whiteSpace: 'normal' }}>3 rows</Fade>
      <Fade start={w(2, 'ten')} style={{ left: X0, top: Y0 - 80, width: 10 * SQ, textAlign: 'center', fontSize: 52, fontWeight: 900 }}>10</Fade>
      {['4 + 6', '5 + 5', '6 + 4'].map((t, r) => (
        <Eq key={r} x={X0 + 10 * SQ + 30} y={Y0 + r * SQ - 6} tex={t} size={48} start={w(3, 'first') + 6 * r} color={C.muted} />
      ))}
      <Eq x={1120} y={Y0 - 40} tex="10 = 4 + 6" size={72} start={w(3, 'ten')} />
      <Note x={1120} y={Y0 + 60} start={w(3, 'first')} size={48}>first + last</Note>
      <EqSplit x={X0} y={Y0 + 3 * SQ + 90} size={72} parts={[[T`2 \times 15`, w(3, 'two')], [T`{}= 3 \times 10`, w(3, 'three', 0, -6, 1)]]} />
    </>
  );
};

// ---- sol1-parity ----
const Parity: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const RX = 1330;
  const RY = 150;
  const SQ = 50;
  return (
    <>
      <MiniRect x={RX} y={RY} sq={SQ} start={-20} />
      <Eq x={80} y={120} tex="2n = \text{rows} \times \text{length}" size={56} start={w(0, 'two')} />
      <Eq x={80} y={215} tex="\text{length} = \text{first} + \text{last}" size={52} start={w(1, 'row')} />
      <Eq x={80} y={300} tex="\phantom{\text{length}} = 2 \times \text{first} + (\text{rows} - 1)" size={52} start={w(1, 'two')} />
      <Eq x={80} y={385} tex="10 = 2 \times 4 + (3 - 1)" size={52} start={w(1, 'minus')} color={C.muted} />
      <Eq x={80} y={470} tex="\text{rows} + \text{length} = 2 \times \text{first} + 2 \times \text{rows} - 1" size={50} start={w(2, 'rows')} />
      <Badge x={80} y={560} start={w(2, 'even')} color={ODD} size={52}>even − 1 = odd</Badge>
      <Eq x={640} y={555} tex="3 + 10 = 13" size={56} start={w(2, 'odd')} color={C.muted} />
      <Fade start={w(3, 'odd')} style={{ left: RX - 260, top: RY + 30 }}>
        <div style={{ background: ODD, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 48, fontWeight: 900 }}>3 · odd</div>
      </Fade>
      <Fade start={w(3, 'even')} style={{ left: RX + 150, top: RY + 3 * SQ + 14 }}>
        <div style={{ background: EVEN, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 48, fontWeight: 900 }}>10 · even</div>
      </Fade>
      <Fade start={w(3, 'every')} style={{ left: 80, top: 662, fontSize: 52, fontWeight: 900 }}>One side odd, one side even.</Fade>
      <Eq x={80} y={758} tex="\text{length} = \text{rows} + (2 \times \text{first} - 1) > \text{rows}" size={50} start={w(4, 'plus')} />
      <Eq x={1170} y={762} tex="10 = 3 + 7" size={52} start={w(4, 'minus')} color={C.muted} />
      <Fade start={w(4, 'so')} style={{ left: 900, top: 662, fontSize: 52, fontWeight: 900 }}>
        → <span style={{ color: ODD }}>rows</span> = the short side
      </Fade>
    </>
  );
};

// ---- sol1-pairs ----
const PairRow: React.FC<{ y: number; a: number; b: number; x?: number; aStart: number; grey?: number }> = ({ y, a, b, x = 100, aStart, grey }) => {
  const f = useCurrentFrame();
  const g = grey === undefined ? 0 : ease(f, grey, 10);
  const aOdd = a % 2 === 1;
  const bOdd = b % 2 === 1;
  return (
    <Fade start={aStart} style={{ left: x, top: y, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14 }}>
      <span style={{ color: interpolateColors(g, [0, 1], [aOdd ? ODD : EVEN, GREY]) }}>{a}</span>
      <span style={{ color: C.muted }}>×</span>
      <span style={{ color: interpolateColors(g, [0, 1], [bOdd ? ODD : EVEN, GREY]) }}>{b}</span>
    </Fade>
  );
};

const Pairs: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const pairs30: [number, number, string][] = [
    [1, 30, '15'],
    [2, 15, '7 + 8'],
    [3, 10, '4 + 5 + 6'],
    [5, 6, '1 + 2 + 3 + 4 + 5'],
  ];
  const Y = [200, 285, 370, 455];
  const odd30 = [1, 15, 3, 5];
  const runsOut = w(4, 'the');
  const tablesOut = w(5, 'so');
  const aloneAt = w(1, 'but');
  const checkAt = [w(1, 'each', 0, 0, 1), w(1, 'each', 0, 14, 1), w(1, 'each', 0, 28, 1), w(1, 'each', 0, 42, 1)];
  const ruleAt = w(5, 'odd');
  return (
    <>
      <Group out={tablesOut}>
        <Eq x={100} y={120} tex="2n = 30" size={52} start={w(0, 'now')} />
        <PairRow y={Y[0]} a={1} b={30} aStart={w(0, 'one')} grey={aloneAt} />
        <PairRow y={Y[1]} a={2} b={15} aStart={w(0, 'two')} />
        <PairRow y={Y[2]} a={3} b={10} aStart={w(0, 'three')} />
        <PairRow y={Y[3]} a={5} b={6} aStart={w(0, 'five')} />
        {pairs30.map(([, , run], i) => (
          <Group key={i} start={checkAt[i]} out={i === 0 ? aloneAt : runsOut}>
            <Mk x={350} y={Y[i] + 12} ok start={checkAt[i]} size={56} />
            <Note x={425} y={Y[i] + 2} start={checkAt[i]} color={C.muted} size={52}>→</Note>
            <div style={{ position: 'absolute', left: 500, top: Y[i] + 2, background: C.card, borderLeft: `8px solid ${ODD}`, borderRadius: 16, padding: '2px 18px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <Tex tex={run} size={48} />
            </div>
          </Group>
        ))}
        {/* 1 x 30 is 15 alone, not a run */}
        <Note x={350} y={Y[0] + 6} start={aloneAt} color={GREY} size={48} out={runsOut}>15 alone</Note>

        {/* n = 16 */}
        <Eq x={1040} y={120} tex="2n = 32" size={52} start={w(2, 'thirty')} />
        <PairRow y={Y[0]} a={1} b={32} x={1040} aStart={w(2, 'one')} grey={w(3, "that's")} />
        <PairRow y={Y[1]} a={2} b={16} x={1040} aStart={w(2, 'two')} />
        <PairRow y={Y[2]} a={4} b={8} x={1040} aStart={w(2, 'four')} />
        <Note x={1370} y={Y[0] + 6} start={w(3, "that's")} color={GREY} size={48}>16 alone</Note>
        <Mk x={1290} y={Y[1] + 12} ok={false} start={w(3, 'odd')} size={56} />
        <Mk x={1290} y={Y[2] + 12} ok={false} start={w(3, 'times', 0, 6)} size={56} />
        <Note x={1370} y={Y[1] + 6} start={w(3, 'even')} color={RED} size={48}>even × even</Note>
        <Note x={1370} y={Y[2] + 6} start={w(3, 'even', 0, 8)} color={RED} size={48}>even × even</Note>
        <Badge x={1040} y={460} start={w(3, 'so')} color={EVEN} size={52}>no runs</Badge>

        {/* odd sides become odd divisors */}
        {pairs30.map((_, i) => (
          <Fade key={i} start={w(4, 'odd', 0, 0, 0) + 8 * i} out={w(4, 'of', 0, 0, 1)} style={{ left: 560, top: Y[i] + 6 }}>
            <div style={{ background: ODD, color: '#fff', borderRadius: 16, padding: '2px 22px', fontSize: 50, fontWeight: 900 }}>{odd30[i]}</div>
          </Fade>
        ))}
        <Note x={700} y={Y[1] + 8} start={w(4, 'odd')} color={ODD} size={48} out={w(4, 'of', 0, 0, 1)}>← odd sides</Note>
      </Group>
      <Fade start={w(4, 'divisor')} style={{ left: 100, top: 640, display: 'flex', alignItems: 'center', gap: 18 }}>
        <span style={{ fontSize: 48, fontWeight: 800 }}>odd divisors of 15:</span>
        {[1, 3, 5, 15].map((d) => (
          <div key={d} style={{ background: ODD, color: '#fff', borderRadius: 16, padding: '2px 22px', fontSize: 50, fontWeight: 900 }}>{d}</div>
        ))}
        <Fade start={w(5, 'four')} style={{ position: 'relative', fontSize: 56, fontWeight: 900, color: ODD }}>→ 4</Fade>
      </Fade>
      <RuleCard x={140} y={190} w={1640} start={ruleAt}>
        <div>
          ways = <span style={{ color: ODD }}>odd</span> divisors − 1
        </div>
        <Fade start={w(5, 'three')} style={{ position: 'relative', whiteSpace: 'nowrap', marginTop: 4 }}>
          <Tex tex="15:\ 4 - 1 = 3" size={64} />
        </Fade>
      </RuleCard>
    </>
  );
};

// ---- sol1-shape ----
const Machine: React.FC<{ x: number; y: number; n: number; start: number; color?: string }> = ({ x, y, n, start, color = ODD }) => (
  <Fade start={start} style={{ left: x, top: y }}>
    <div style={{ width: 200, height: 120, background: C.card, border: `6px solid ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{n}</div>
  </Fade>
);

const Shape: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const divs = (ds: number[], starts: number[], kind: ChipKind = 'ok') => ds.map((d, i) => <Chip key={d} start={starts[i]} kind={kind} size={48}>{d}</Chip>);
  return (
    <>
      <EqSplit x={100} y={118} size={64} parts={[[T`3 \text{ ways} + 1`, w(0, 'three')], [T`{}= 4 \text{ odd divisors}`, w(0, 'four')]]} lastColor={ODD} />
      <Machine x={140} y={250} n={60} start={w(1, 'sixty')} color={GREY} />
      <Note x={360} y={266} start={w(1, 'becomes')} size={48} color={EVEN}>÷ 2 →</Note>
      <Machine x={560} y={250} n={30} start={w(1, 'becomes', 0, 6)} color={GREY} />
      <Note x={780} y={266} start={w(1, 'becomes', 0, 12)} size={48} color={EVEN}>÷ 2 →</Note>
      <Machine x={980} y={250} n={15} start={w(1, 'fifteen')} color={ODD} />
      <Note x={1220} y={268} start={w(1, 'odd')} size={52} color={ODD}>odd part = 15</Note>
      {/* p x q */}
      <Fade start={w(2, 'one')} style={{ left: 60, top: 430, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '10px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'normal' }}>
        <Tex tex="p \times q" size={64} />
        <span style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginLeft: 18 }}>two different odd primes</span>
      </Fade>
      <Eq x={100} y={572} tex="15 = 3 \times 5" size={56} start={w(2, 'different')} />
      <ChipRow x={520} y={570} w={420} gap={10}>{divs([1, 3, 5, 15], [w(2, 'primes'), w(2, 'primes', 0, 5), w(2, 'primes', 0, 10), w(2, 'primes', 0, 15)])}</ChipRow>
      {/* p^3 */}
      <Fade start={w(3, 'cubed')} style={{ left: 980, top: 430, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '10px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'normal' }}>
        <Tex tex="p^3" size={64} />
        <span style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginLeft: 18 }}>an odd prime cubed</span>
      </Fade>
      <Eq x={1000} y={572} tex="27 = 3^3" size={56} start={w(3, 'twenty')} />
      <ChipRow x={1380} y={570} w={460} gap={10}>{divs([1, 3, 9, 27], [w(3, 'one'), w(3, 'three'), w(3, 'nine'), w(3, 'twenty', 0, 0, 1)])}</ChipRow>
      {/* red card */}
      <Fade start={w(4, 'three')} style={{ left: 100, top: 688, width: 1720, boxSizing: 'border-box', background: RED_SOFT, border: `6px solid ${RED}`, borderRadius: 26, padding: '8px 30px', display: 'flex', alignItems: 'center', gap: 24 }}>
        <Tex tex="3 \times 3 \times 5 = 45" size={56} />
        {[1, 3, 5, 9, 15, 45].map((d) => (
          <div key={d} style={{ background: RED, color: '#fff', borderRadius: 16, padding: '2px 18px', fontSize: 48, fontWeight: 800 }}>{d}</div>
        ))}
      </Fade>
      <Fade start={w(4, 'six')} style={{ left: 1400, top: 706, fontSize: 52, fontWeight: 900, color: RED, background: C.card, borderRadius: 16, padding: '0 20px' }}>= 6 ✗</Fade>
    </>
  );
};

// ---- sol1-count ----
const R3 = [15, 21, 33, 39, 51, 57, 69, 87, 93, 111, 123, 129, 141, 159, 177, 183];
const R5 = [35, 55, 65, 85, 95, 115, 145, 155, 185];
const R7 = [77, 91, 119, 133, 161];
const R11 = [143, 187];
const PITCH = 112;
const CX0 = 230;

const NumChip: React.FC<{ n: number; x: number; y: number; start: number; s100: number; s50: number; s25: number }> = ({ n, x, y, start, s100, s50, s25 }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 10);
  if (a <= 0) return null;
  const d100 = ease(f, s100, 12);
  const d50 = ease(f, s50, 12);
  const d25 = ease(f, s25, 12);
  let bg = n <= 100 ? interpolateColors(d100, [0, 1], [ODD, EVEN]) : interpolateColors(d100, [0, 1], [ODD, '#e6e8ef']);
  const fg = n <= 100 ? '#fff' : interpolateColors(d100, [0, 1], ['#ffffff', GREY]);
  if (n <= 50) bg = interpolateColors(d50, [0, 1], [bg, GOLD]);
  if (n === 15 || n === 21) bg = interpolateColors(d25, [0, 1], [bg, BLUE]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 100, height: 62, boxSizing: 'border-box', borderRadius: 16, background: bg, color: fg, fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: a, transform: `scale(${0.8 + 0.2 * a})` }}>
      {n}
    </div>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const s100 = w(3, 'most');
  const s50 = w(4, 'fifty');
  const s25 = w(4, 'fifteen');
  const ans = w(5, 'fifty');
  const Y3 = [125, 191];
  const Y5 = 271;
  const Y7 = 345;
  const Y11 = 419;
  const row = (arr: number[], y: (k: number) => number, xk: (k: number) => number, from: number, to: number) =>
    arr.map((n, k) => <NumChip key={n} n={n} x={xk(k)} y={y(k)} start={Math.round(from + (k * (to - from)) / arr.length)} s100={s100} s50={s50} s25={s25} />);
  const lab = (t: string, y: number, start: number) => <Eq x={80} y={y} tex={t} size={56} start={start} />;
  return (
    <>
      {lab('3 \\times', Y3[0] + 2, w(0, 'three'))}
      {row(R3, (k) => Y3[Math.floor(k / 8)], (k) => CX0 + (k % 8) * PITCH, w(0, 'three', 0, 6), w(0, 'hundred'))}
      <Note x={CX0 + 8 * PITCH + 10} y={Y3[0] + 26} start={w(0, 'sixteen')} color={ODD} size={56}>= 16</Note>

      {lab('5 \\times', Y5 - 9, w(1, 'five'))}
      {row(R5, () => Y5, (k) => CX0 + k * PITCH, w(1, 'five', 0, 6), w(1, 'nine'))}
      <Note x={CX0 + 9 * PITCH + 10} y={Y5 - 7} start={w(1, 'nine')} color={ODD} size={56}>= 9</Note>

      {lab('7 \\times', Y7 - 9, w(1, 'seven'))}
      {row(R7, () => Y7, (k) => CX0 + k * PITCH, w(1, 'seven', 0, 4), w(1, 'five', 0, 0, 1))}
      <Note x={CX0 + 5 * PITCH + 10} y={Y7 - 7} start={w(1, 'five', 0, 0, 1)} color={ODD} size={56}>= 5</Note>

      {lab('11 \\times', Y11 - 9, w(1, 'eleven'))}
      {row(R11, () => Y11, (k) => CX0 + k * PITCH, w(1, 'eleven', 0, 4), w(1, 'two'))}
      <Note x={CX0 + 2 * PITCH + 10} y={Y11 - 7} start={w(1, 'two')} color={ODD} size={56}>= 2</Note>

      <EqSplit x={CX0} y={497} size={60} parts={[[T`16 + 9 + 5 + 2`, w(2, 'thirty', 0, -12)], [T`{}= 32`, w(2, 'thirty')]]} />
      <EqSplit x={960} y={497} size={60} parts={[[T`32 + 2 \text{ cubes}`, w(2, 'cubes')], [T`{}= 34`, w(2, 'thirty', 0, 0, 1)]]} />
      <Note x={80} y={577} start={w(2, 'cubes')} size={48}>cubes</Note>
      <NumChip n={27} x={290} y={580} start={w(2, 'twenty')} s100={s100} s50={s50} s25={s25} />
      <NumChip n={125} x={410} y={580} start={w(2, 'one')} s100={s100} s50={s50} s25={s25} />

      <Badge x={980} y={Y7 - 4} start={s100} color={EVEN} size={48}>at most 100</Badge>
      <Badge x={1350} y={Y7 - 4} start={s50} color={GOLD} size={48}>at most 50</Badge>

      <EqSplit
        x={CX0}
        y={645}
        size={80}
        parts={[
          [T`34`, w(3, 'seventeen', 0, -10), ODD],
          [T`{}+ 17`, w(3, 'seventeen'), EVEN],
          [T`{}+ 6`, w(4, 'six'), GOLD],
          [T`{}+ 2`, w(4, 'once'), BLUE],
          [T`{}= 59`, ans, OK],
        ]}
      />
      <Fade start={w(4, 'fifteen')} style={{ left: 1250, top: 592, background: ODD_SOFT, border: `5px solid ${BLUE}`, borderRadius: 22, padding: '2px 26px' }}>
        <Tex tex="15 \times 8 = 120" size={56} />
      </Fade>
      <Fade start={w(4, 'twenty', 0, 0, 0)} style={{ left: 1250, top: 700, background: ODD_SOFT, border: `5px solid ${BLUE}`, borderRadius: 22, padding: '2px 26px' }}>
        <Tex tex="21 \times 8 = 168" size={56} />
      </Fade>
      <ChoiceRow x={100} y={765} start={() => ans - 10} hl={2} hlAt={ans} size={48} />
      <Chime start={lineEnd(scene, 5)} />
      <Confetti x={1700} y={200} start={ans} seed={7} />
    </>
  );
};

// ---- sol2-middle ----
const Tile: React.FC<{ x: number; y: number; w: number; label: string | number; color?: string; start: number; fade?: number; ring?: number; size?: number; labelSwapAt?: number; label2?: string | number; bg2?: string }> = ({
  x, y, w, label, color = ODD, start, fade = 1, ring = 0, size = 64, labelSwapAt, label2, bg2,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const swap = labelSwapAt === undefined ? 0 : ease(f, labelSwapAt, 10);
  const bg = bg2 ? interpolateColors(swap, [0, 1], [color, bg2]) : color;
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: w, boxSizing: 'border-box', borderRadius: 18, background: bg, opacity: p * fade, transform: `scale(${0.8 + 0.2 * p})`, color: '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: ring > 0 ? `${6 * ring}px solid ${GOLD}` : 'none', boxShadow: ring > 0 ? '0 0 0 8px rgba(242,169,0,0.3)' : 'none' }}>
      {swap > 0.5 && label2 !== undefined ? label2 : label}
    </div>
  );
};

const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  // three-tile part (lines 0-1)
  const A = 130;
  const AX = 300;
  const AY = 400;
  const out1 = w(2, 'now');
  const toFives = ease(f, w(1, 'fives'), 8);
  const spread = ease(f, w(1, 'spread'), 16);
  const label = (i: number) => {
    const real = [4, 5, 6][i];
    if (toFives < 0.5) return real; // 4 5 6
    if (spread < 0.5) return 5; // 5 5 5
    return real; // back to 4 5 6 after the unit step
  };
  // fifteen tiles
  const TS = 100;
  const gapT = 14;
  const x0 = (1920 - (15 * TS + 14 * gapT)) / 2 + 20;
  const TY = 430;
  const vals = Array.from({ length: 15 }, (_, i) => i - 6);
  const tilesAt = w(2, 'ones');
  const negAt = w(2, 'negative');
  const relStep = (w(2, 'eight') - negAt - 14) / 14;
  const cancel0 = w(3, 'cancel');
  const cancelAt = (i: number) => cancel0 + 3 * i;
  const zeroAt = w(3, 'zero');
  const sevenAt = w(3, 'seven');
  const skipAt = w(4, 'skip');
  const cx = (i: number) => x0 + i * (TS + gapT) + TS / 2;
  const tileFade = (i: number) => {
    if (i === 6) return 1 - 0.8 * ease(f, zeroAt + 4, 12);
    if (i < 6) return 1 - 0.8 * ease(f, cancelAt(i) + 20, 12);
    if (i <= 12) return 1 - 0.8 * ease(f, cancelAt(12 - i) + 20, 12);
    return 1;
  };
  return (
    <>
      <Group out={out1}>
        <Eq x={160} y={150} tex="4 + 5 + 6 = 3 \times 5" size={84} start={w(0, 'four')} />
        {[0, 1, 2].map((i) => (
          <Tile key={i} x={AX + i * (A + 24)} y={AY} w={A} label={label(i)} start={[w(0, 'four'), w(0, 'five'), w(0, 'six')][i] + 4} ring={i === 1 ? ease(f, w(0, 'five', 0, 0, 1), 10) : 0} />
        ))}
        <Fade start={w(0, 'middle', 0, 0, 1)} style={{ left: AX + (A + 24) - 20, top: AY + A + 18, fontSize: 48, fontWeight: 900, color: GOLD, width: 170, textAlign: 'center' }}>middle</Fade>
        <Note x={AX + 3 * (A + 24) + 40} y={AY + 24} start={w(1, 'fives')} size={52} color={C.ink}>3 fives</Note>
        {spread > 0 && spread < 1 && (
          <div style={{ position: 'absolute', left: AX + A / 2 - 30 + (A + 24) * 2 * spread, top: AY - 100 - 50 * Math.sin(spread * Math.PI), fontSize: 56, fontWeight: 900, color: EVEN }}>−1 → +1</div>
        )}
        <Fade start={w(1, 'out')} style={{ left: AX, top: AY + A + 90, fontSize: 50, fontWeight: 800 }}>
          <span style={{ color: ODD }}>4 + 5 + 6</span> = 15, the same sum
        </Fade>
      </Group>
      {/* fifteen ones */}
      <Group start={w(2, 'now')} out={skipAt}>
        <Eq x={x0} y={150} tex="15 = 15 \times 1" size={64} start={w(2, 'fifteen')} />
        {vals.map((v, i) => (
          <Tile
            key={i}
            x={x0 + i * (TS + gapT)}
            y={TY}
            w={TS}
            label={1}
            label2={v < 0 ? `−${-v}` : v}
            color={ODD}
            bg2={v < 0 ? EVEN : v === 0 ? GREY : ODD}
            labelSwapAt={negAt + Math.round(i * relStep)}
            start={tilesAt - 4 + 2 * i}
            size={v < 0 ? 52 : 56}
            ring={i === 7 ? ease(f, w(2, 'around'), 10) : i === 13 ? ease(f, sevenAt, 10) : i === 14 ? ease(f, w(3, 'eight'), 10) : 0}
            fade={tileFade(i)}
          />
        ))}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = cx(i);
            const b = cx(12 - i);
            const p = ease(f, cancelAt(i), 18);
            const h = 40 + (5 - i) * 26;
            return <path key={i} d={`M ${a} ${TY - 8} C ${a} ${TY - 8 - h * 1.3} ${b} ${TY - 8 - h * 1.3} ${b} ${TY - 8}`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.8 * (1 - ease(f, cancelAt(i) + 20, 12))} />;
          })}
        </svg>
        <Fade start={w(2, 'around')} style={{ left: cx(7) - 130, top: TY + TS + 20, width: 260, textAlign: 'center', fontSize: 48, fontWeight: 900, color: GOLD }}>middle: 1</Fade>
        <Eq x={x0 + 560} y={635} tex="7 + 8 = 15" size={96} start={sevenAt} color={ODD} />
      </Group>
      {/* list of odd divisors */}
      <Group start={skipAt + 10}>
        <Note x={200} y={126} start={skipAt + 10} size={48} color={C.ink}>odd divisors of 15:</Note>
        <ChipRow x={200} y={205} w={900} gap={16}>
          <Chip start={skipAt + 14} kind="ok" to="grey" toAt={w(4, 'alone', 0, -12)}>1</Chip>
          <Chip start={skipAt + 20} kind="ok">3</Chip>
          <Chip start={skipAt + 26} kind="ok">5</Chip>
          <Chip start={skipAt + 32} kind="ok">15</Chip>
        </ChipRow>
        <Note x={620} y={208} start={w(4, 'alone', 0, -12)} size={48} color={RED}>15 alone: not a run</Note>
        {([[3, '4 + 5 + 6', w(4, 'pick')], [5, '1 + 2 + 3 + 4 + 5', w(4, 'write')], [15, '7 + 8', w(4, 'fast')]] as [number, string, number][]).map(([d, run, st], k) => (
          <div key={d}>
            <Fade start={st} style={{ left: 200, top: 350 + 110 * k }}>
              <div style={{ background: ODD, color: '#fff', borderRadius: 18, padding: '4px 24px', fontSize: 52, fontWeight: 800 }}>{d}</div>
            </Fade>
            <Note x={340} y={350 + 110 * k + 2} start={st} color={C.muted} size={52}>→</Note>
            <RunRow x={430} y={350 + 110 * k - 4} start={st} tex={run} w={760} />
          </div>
        ))}
      </Group>
    </>
  );
};

// ---- sol2-tally ----
const Tally: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const COLX = [330, 570, 810, 1050];
  const CW = 220;
  const ROWY = [200, 276, 352, 428, 504, 580];
  const cell = (x: number, y: number, v: number, start: number) => (
    <Fade key={`${y}-${x}`} start={start} style={{ left: x, top: y }}>
      <div style={{ width: CW, height: 66, borderRadius: 14, background: ODD, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
    </Fade>
  );
  const rows: { m: number; at: number; cells: number[] }[] = [
    { m: 15, at: w(0, 'fifteen'), cells: [w(0, 'fifteen', 0, 0, 1), w(0, 'thirty'), w(0, 'sixty'), w(0, 'one')] },
    { m: 21, at: w(1, 'twenty'), cells: [0, 12, 24, 36].map((o) => w(1, 'fits') + o) },
    { m: 27, at: w(1, 'twenty', 0, 0, 1), cells: [0, 8, 16].map((o) => w(1, 'twenty', 0, 0, 1) + 6 + o) },
    { m: 33, at: w(1, 'thirty', 0, 0, 0), cells: [0, 8, 16].map((o) => w(1, 'thirty', 0, 0, 0) + 6 + o) },
    { m: 35, at: w(1, 'thirty', 0, 0, 1), cells: [0, 8, 16].map((o) => w(1, 'thirty', 0, 0, 1) + 6 + o) },
    { m: 39, at: w(1, 'thirty', 0, 0, 2), cells: [0, 8, 16].map((o) => w(1, 'thirty', 0, 0, 2) + 6 + o) },
  ];
  const tableOut = w(2, 'eleven');
  const eleven = [51, 55, 57, 65, 69, 77, 85, 87, 91, 93, 95];
  const seventeen = [111, 115, 119, 123, 125, 129, 133, 141, 143, 145, 155, 159, 161, 177, 183, 185, 187];
  const e0 = w(2, 'fifty', 0, 0, 0);
  const e1 = w(2, 'ninety');
  const s0 = w(2, 'last');
  const s1 = w(2, 'fit', 0, 0, 1);
  return (
    <>
      <Group out={tableOut}>
        <Fade start={w(0, 'now')} style={{ left: 100, top: 120, fontSize: 48, fontWeight: 800, color: C.muted }}>odd part</Fade>
        {['× 1', '× 2', '× 4', '× 8'].map((h, i) => (
          <Fade key={h} start={w(0, 'now')} style={{ left: COLX[i], top: 120, width: CW, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted }}>{h}</Fade>
        ))}
        {rows.map(({ m, at: a, cells }, r) => (
          <div key={m}>
            <Fade start={a} style={{ left: 110, top: ROWY[r] - 3, fontSize: 52, fontWeight: 900 }}>{m}</Fade>
            {[1, 2, 4, 8].filter((k) => m * k <= 200).map((k, c) => cell(COLX[c], ROWY[r], m * k, cells[c]))}
          </div>
        ))}
        <Fade start={w(0, 'numbers')} style={{ left: 1310, top: ROWY[0], fontSize: 48, fontWeight: 900, color: ODD }}>4 numbers</Fade>
        <Fade start={w(1, 'times')} style={{ left: 1310, top: ROWY[1], fontSize: 48, fontWeight: 900, color: ODD }}>4 numbers</Fade>
        <Eq x={1580} y={ROWY[0] + 32} tex="4 + 4 = 8" size={56} start={w(1, 'too')} color={ODD} />
        <Fade start={w(1, 'fit')} style={{ left: 1310, top: ROWY[3], fontSize: 48, fontWeight: 900, color: ODD }}>3 each</Fade>
        <Eq x={1310} y={ROWY[4] - 6} tex="4 \times 3 = 12" size={56} start={w(1, 'three', 0, 0, 1)} color={ODD} />
      </Group>
      <Note x={110} y={120} start={w(2, 'eleven')} size={48} color={C.muted}>odd parts 51 to 95: a double fits, a 4× does not</Note>
      <ChipRow x={110} y={200} w={1300} gap={10}>
        {eleven.map((v, i) => (
          <Chip key={v} start={Math.round(e0 + ((e1 - e0) * i) / 11)} kind="ok" size={48} style={{ width: 100, justifyContent: 'center', padding: '4px 0' }}>{v}</Chip>
        ))}
      </ChipRow>
      <Eq x={1450} y={204} tex="11 \times 2 = 22" size={52} start={w(2, 'twice')} color={ODD} />
      {/* keep the first two counts: L3 adds them */}
      <Eq x={110} y={580} tex="15, 21 \to 4 + 4 = 8 \qquad 27, 33, 35, 39 \to 4 \times 3 = 12" size={56} start={tableOut + 10} color={ODD} />
      <Note x={110} y={330} start={s0} size={48} color={C.muted}>the other odd parts: only themselves</Note>
      <ChipRow x={110} y={400} w={1300} gap={10}>
        {seventeen.map((v, i) => (
          <Chip key={v} start={Math.round(s0 + ((s1 - s0) * i) / 17)} kind="ok" size={48} style={{ width: 100, justifyContent: 'center', padding: '4px 0' }}>{v}</Chip>
        ))}
      </ChipRow>
      <Note x={860} y={474} start={w(2, 'fit', 0, 0, 1)} size={56} color={ODD}>→ 17</Note>
      <EqSplit
        x={230}
        y={690}
        size={88}
        parts={[
          [T`8`, w(3, 'eight'), ODD],
          [T`{}+ 12`, w(3, 'twelve'), ODD],
          [T`{}+ 22`, w(3, 'twenty'), ODD],
          [T`{}+ 17`, w(3, 'seventeen'), ODD],
          [T`{}= 59`, w(3, 'fifty'), OK],
        ]}
      />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ y: number; start: number; head: string; tex: string; note: string; noteAt: number }> = ({ y, start, head, tex, note, noteAt }) => (
  <>
    <Fade start={start} style={{ left: 70, top: y, width: 1780, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 24, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 24, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', height: 94 }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 14, padding: '2px 18px', fontSize: 48, fontWeight: 900 }}>{head}</div>
      <Tex tex={tex} size={56} />
    </Fade>
    <Fade start={noteAt} style={{ left: 640, top: y + 13, fontSize: 48, fontWeight: 800, color: C.muted }}>{note}</Fade>
    <Mk x={1760} y={y + 14} ok={false} start={noteAt} size={64} />
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const detail = (y: number, label: string, ds: number[], from: number, tag: string, tagAt: number) => (
    <Fade start={from} style={{ left: 100, top: y, display: 'flex', alignItems: 'center', gap: 16 }}>
      <Tex tex={label} size={56} />
      {ds.map((d) => (
        <div key={d} style={{ background: RED, color: '#fff', borderRadius: 14, padding: '2px 16px', fontSize: 48, fontWeight: 800 }}>{d}</div>
      ))}
      <Fade start={tagAt} style={{ position: 'relative', fontSize: 52, fontWeight: 900, color: RED, marginLeft: 12 }}>{tag}</Fade>
    </Fade>
  );
  return (
    <>
      <TrapCard y={120} start={w(0, 'choice')} head="B · 57" tex="59 - 2" note="no 120, 168" noteAt={w(0, 'one')} />
      <TrapCard y={230} start={w(1, 'choice')} head="A · 53" tex="57 - 4" note="no 27, 54, 108, 125" noteAt={w(1, 'twenty')} />
      <TrapCard y={340} start={w(2, 'choice')} head="D · 61" tex="59 + 2" note="adds 81, 162" noteAt={w(2, 'eighty')} />
      <TrapCard y={450} start={w(3, 'choice')} head="E · 66" tex="61 + 5" note="adds 105, 135, 165, 189, 195" noteAt={w(3, 'like')} />
      {detail(580, '81:', [1, 3, 9, 27, 81], w(2, 'but'), '5 odd divisors → 4 ways', w(2, 'five'))}
      {detail(690, '105:', [1, 3, 5, 7, 15, 21, 35, 105], w(3, 'but'), '8 odd divisors → 7 ways', w(3, 'eight'))}
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => <QCard x={100} y={250} w={1720} size={64} at1={wf(scene, 0, 'how')} body="variant" />;

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={120} w={1720} size={48} at1={-30} body="variant" />
    <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const ans = w(3, 'nine');
  const grp = (y: number, tex: string, at0: number, chips: [number, number][]) => (
    <>
      <Eq x={100} y={y - 3} tex={tex} size={56} start={at0} />
      {chips.map(([v, st], j) => (
        <Fade key={v} start={st} style={{ left: 330 + j * 185, top: y }}>
          <div style={{ background: ODD, color: '#fff', borderRadius: 18, padding: '2px 24px', fontSize: 56, fontWeight: 900 }}>{v}</div>
        </Fade>
      ))}
    </>
  );
  return (
    <>
      <EqSplit x={100} y={118} size={60} parts={[[T`5 \text{ ways} + 1`, w(0, 'five')], [T`{}= 6 \text{ odd divisors}`, w(0, 'six')]]} lastColor={ODD} />
      <Eq x={1100} y={118} tex="45 = 3^2 \times 5" size={60} start={w(0, 'forty')} color={C.muted} />
      <Eq x={100} y={230} tex="3^5 = 243 > 150" size={60} start={w(1, 'but')} />
      <Mk x={720} y={237} ok={false} start={w(1, 'too')} size={64} />
      <Note x={810} y={234} start={w(1, 'big')} color={RED} size={52}>too big</Note>
      {grp(350, '9 \\times', w(2, 'nine'), [[45, w(2, 'five')], [63, w(2, 'seven')], [99, w(2, 'eleven')], [117, w(2, 'thirteen')]])}
      {grp(445, '25 \\times', w(2, 'twenty'), [[75, w(2, 'three')]])}
      {grp(540, '49 \\times', w(2, 'forty'), [[147, w(2, 'three', 0, 0, 1)]])}
      <Note x={1100} y={440} start={w(2, 'six')} size={84} color={ODD}>6 numbers</Note>
      <Note x={100} y={650} start={w(3, 'double')} size={52} color={C.ink}>doubles:</Note>
      {[[90, w(3, 'ninety')], [126, w(3, 'twenty')], [150, w(3, 'fifty')]].map(([v, st], j) => (
        <Fade key={v} start={st} style={{ left: 330 + j * 185, top: 640 }}>
          <div style={{ background: 'rgba(123,97,255,0.16)', border: `5px solid ${EVEN}`, borderRadius: 18, padding: '0 24px', fontSize: 56, fontWeight: 900 }}>{v}</div>
        </Fade>
      ))}
      <EqSplit x={960} y={640} size={96} parts={[[T`6 + 3`, w(3, "that's")], [T`{}= 9`, ans, OK]]} />
      <Chime start={lineEnd(scene, 3)} />
      <Confetti x={1500} y={700} start={ans} seed={11} />
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  return (
    <>
      <RuleCard x={160} y={150} w={1600} start={w(0, 'sums')}>
        <div style={{ fontSize: 48, color: C.muted }}>sums of two or more consecutive positive integers</div>
        <Fade start={w(0, 'count')} style={{ position: 'relative', whiteSpace: 'nowrap', marginTop: 6 }}>
          ways = <span style={{ color: ODD }}>odd</span> divisors − 1
        </Fade>
      </RuleCard>
      <MiniRect x={620} y={510} sq={68} start={w(0, 'count')} />
      <SignOff start={at(scene, 1, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-list': List,
  'sol1-stair': Stairs,
  'sol1-parity': Parity,
  'sol1-pairs': Pairs,
  'sol1-shape': Shape,
  'sol1-count': Count,
  'sol2-middle': Middle,
  'sol2-tally': Tally,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// ---------- YouTube thumbnail: 15 with its three staircases next to a grid of "?" tiles. No answer, no rule. ----------
const TSQ = 28;
const ThumbStair: React.FC<{ rows: number[] }> = ({ rows }) => (
  <div style={{ position: 'relative', width: 8 * TSQ, height: rows.length * TSQ }}>
    {rows.map((n, r) => Array.from({ length: n }, (_, c) => <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * TSQ, top: r * TSQ, width: TSQ - 4, height: TSQ - 4, borderRadius: 6, background: ODD }} />))}
  </div>
);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span style={{ color: RED }}>Match?</span>]}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ fontSize: 150, fontWeight: 900, lineHeight: 1, color: ODD }}>15</div>
        <ThumbStair rows={[7, 8]} />
        <ThumbStair rows={[4, 5, 6]} />
        <ThumbStair rows={[1, 2, 3, 4, 5]} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 84px)', gap: 10 }}>
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} style={{ width: 84, height: 84, borderRadius: 16, border: `5px dashed ${EVEN}`, background: 'rgba(123,97,255,0.06)', color: EVEN, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };

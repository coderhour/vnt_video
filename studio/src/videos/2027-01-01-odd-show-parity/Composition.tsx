import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop, range } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import type { Line as BaseLine, Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Board } from './boards';
import { COLOR, Nine, Two, Vantee, Zero, type Mood, type Who } from './cast';

export const SLUG = '2027-01-01-odd-show-parity';
type Line = BaseLine & { who: Who; emotion: Mood | null; fx: 'ding' | 'ring' | null; mouth: string; start: number; end: number; i: number };
const NAME: Record<Who, string> = { ZERO: 'Zero', VANTEE: 'Vantee', TWO: 'Two', NINE: 'Nine', FORTYTHREE: '43', ANNOUNCER: 'Announcer' };

// Camera: scale and the studio point it looks at. phone / title = full-screen cards.
const CAM = {
  wide: [1, 960, 450], desk: [1.5, 545, 590], zero: [2.1, 320, 610], zeroT: [2.9, 325, 590], vantee: [2.8, 800, 690], vanteeT: [4.3, 825, 622],
  two: [1.9, 1530, 610], twoT: [2.7, 1535, 570], guest: [1.12, 1190, 470], nine: [1.75, 1190, 650], board: [1.7, 970, 300],
} as const;
type Shot = keyof typeof CAM | 'phone' | 'title';
// One shot per script line, in order; "a>b" cuts to b when the line ends.
const SHOTS = `phone phone phone zero phone zeroT title vantee zero
desk board desk board zero wide
two zero two desk board board board twoT zero board desk board zero two guest two vanteeT guest desk two guest zeroT twoT two wide twoT board
board board zero board two nine vantee nine nine board nine
board two board zero>board board board twoT board two board two zero two phone twoT`.split(/\s+/);
// How the listeners feel from a line on, until they speak or this changes it.
const REACT: Record<number, Partial<Record<Who, Mood>>> = {
  4: { ZERO: 'sad' }, 6: { ZERO: 'calm' }, 14: { TWO: 'happy' }, 16: { TWO: 'happy' }, 18: { TWO: 'calm' }, 20: { TWO: 'calm' }, 21: { TWO: 'fear' }, 24: { ZERO: 'sad', TWO: 'happy' }, 25: { ZERO: 'angry' }, 26: { TWO: 'sad' },
  29: { TWO: 'angry' }, 31: { TWO: 'surprised' }, 33: { TWO: 'calm' }, 39: { TWO: 'fear' }, 41: { TWO: 'sad' }, 43: { TWO: 'fear' }, 47: { TWO: 'angry', ZERO: 'surprised' }, 48: { NINE: 'surprised', ZERO: 'calm' }, 51: { NINE: 'calm' },
  53: { TWO: 'surprised' }, 55: { TWO: 'happy' }, 56: { TWO: 'angry' }, 57: { TWO: 'calm' }, 60: { TWO: 'surprised' }, 64: { TWO: 'calm' },
};
const PHONE: Record<number, [string, string, number]> = {
  0: ['roast.numbers', '', 0], 1: ['roast.numbers', 'Seven says “no offense” and then just keeps going.', 714], 2: ['roast.numbers', 'Eight is just a zero wearing a belt.', 888],
  4: ['roast.numbers', 'Zero is literally nothing.', 9043], 66: ['roast.two', 'Two peaked in second grade.', 22222],
};

const Phone: React.FC<{ i: number; start: number }> = ({ i, start }) => {
  const f = useCurrentFrame() - start;
  const [who, text, likes] = PHONE[i];
  const p = pop(f, -8);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 40%, #4a3a9a, #171030)', alignItems: 'center', paddingTop: 120 }}>
      <div style={{ width: 1380, minHeight: 620, boxSizing: 'border-box', background: '#fff', borderRadius: 56, padding: '52px 70px', color: '#1a1533', transform: `translateY(${(1 - p) * 160}px) rotate(${(1 - p) * 2}deg)`, boxShadow: '0 40px 90px #0008' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          <div style={{ width: 120, height: 120, borderRadius: 60, background: '#1a1533', color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
          <div><div style={{ fontSize: 56, fontWeight: 900 }}>@{who}</div><div style={{ fontSize: 38, fontWeight: 700, color: '#8a84a8' }}>{text ? 'just now' : 'anonymous'}</div></div>
        </div>
        {text ? <div style={{ fontSize: 104, fontWeight: 900, lineHeight: 1.12, margin: '44px 0 36px', textWrap: 'balance' }}>{text}</div>
          : <div style={{ display: 'flex', gap: 110, margin: '70px 0 0 10px' }}>{[['1,024', 'roasts'], ['0', 'apologies'], ['?', 'who runs this']].map(([a, b], k) => <div key={b} style={{ opacity: ease(f, 14 + k * 9, 8) }}><div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1 }}>{a}</div><div style={{ fontSize: 48, fontWeight: 800, color: '#8a84a8' }}>{b}</div></div>)}</div>}
        {text && <div style={{ fontSize: 50, fontWeight: 800, color: '#ef4343' }}>♥ {Math.round(likes * ease(f, 4, 40)).toLocaleString('en-US')}</div>}
      </div>
    </AbsoluteFill>
  );
};

const Title: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame() - start;
  return (
    <AbsoluteFill style={{ background: '#5b3df0', alignItems: 'center', justifyContent: 'center' }}>
      <svg viewBox="-960 -540 1920 1080" style={{ position: 'absolute', inset: 0 }}>{range(16).map((i) => <path key={i} d="M0 0 L1400 -130 L1400 130 Z" fill="#7a5cff" transform={`rotate(${i * 22.5 + f * 0.5})`} />)}</svg>
      <div style={{ position: 'relative', textAlign: 'center', fontSize: 250, fontWeight: 900, lineHeight: 0.92, color: '#fff', marginTop: -130, transform: `scale(${pop(f, -4)}) rotate(-3deg)`, textShadow: '0 14px 0 #2b1a8a' }}>THE <span style={{ color: '#ffd24a' }}>ODD</span><br />SHOW</div>
      <div style={{ position: 'absolute', bottom: 210, fontSize: 84, fontWeight: 900, color: '#fff', opacity: ease(f, 24, 8) }}>with Zero</div>
    </AbsoluteFill>
  );
};

const Studio: React.FC<{ l: Line; shot: keyof typeof CAM; cut: number; mood: (w: Who) => Mood; talk: (w: Who) => number }> = ({ l, shot, cut, mood, talk }) => {
  const f = useCurrentFrame();
  const [s0, x, y] = CAM[shot];
  const s = s0 * (1 + Math.min(200, f - cut) * 0.00022); // a slow push-in on every shot
  const bulbs = range(34);
  const nineIn = l.i >= 47 && l.i <= 52 ? (l.i === 47 ? pop(f, l.start - 4) : 1 - (l.i === 52 ? ease(f, l.start + l.frames, 12) : 0)) : 0;
  const twoIn = l.i >= 15 ? 1 : l.i === 14 ? ease(f, l.start + 18, 22) : 0;
  const look = (me: number) => (l.who === 'ZERO' ? 320 : l.who === 'VANTEE' ? 850 : l.who === 'TWO' ? 1530 : l.who === 'NINE' ? 1170 : 970) < me ? -0.8 : 0.8;
  const act = (w: Who, me: number) => ({ mood: mood(w), mouth: talk(w), look: talk(w) || l.who === w ? 0 : look(me) });
  return (
    <AbsoluteFill style={{ background: '#1b1440', overflow: 'hidden' }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', transformOrigin: '0 0', transform: `translate(${960 - x * s}px, ${450 - y * s}px) scale(${s})` }}>
        <defs>
          <linearGradient id="wall" x2="0" y2="1"><stop stopColor="#2a1f63" /><stop offset="1" stopColor="#43328f" /></linearGradient>
          <linearGradient id="cur"><stop stopColor="#8c1d3f" /><stop offset="0.5" stopColor="#c73060" /><stop offset="1" stopColor="#8c1d3f" /></linearGradient>
        </defs>
        <rect x={-900} y={-600} width={3800} height={1400} fill="url(#wall)" />
        {/* night window: a skyline behind the desk */}
        <g><rect x={90} y={120} width={400} height={350} rx={18} fill="#0e1a44" stroke="#5a48b0" strokeWidth={12} />
          {range(14).map((i) => <circle key={i} cx={115 + (i * 83) % 350} cy={145 + (i * 47) % 130} r={2.5} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f / 20 + i)} />)}
          {[[100, 110], [160, 170], [225, 90], [285, 200], [350, 130], [410, 165]].map(([bx, h], i) => <g key={i}><rect x={bx} y={464 - h} width={62} height={h} fill="#1c2c66" />{range(Math.floor(h / 30)).map((r) => <rect key={r} x={bx + 12 + ((r + i) % 2) * 24} y={476 - h + r * 28} width={13} height={14} fill="#ffd97a" opacity={0.85} />)}</g>)}</g>
        {[-320, 1560].map((cx) => range(6).map((i) => <rect key={cx + i} x={cx + i * 66 + (cx > 0 ? 60 : 0)} y={-600} width={68} height={1400} fill="url(#cur)" />))}
        <rect x={-900} y={800} width={3800} height={900} fill="#241a52" /><ellipse cx={1120} cy={905} rx={760} ry={90} fill="#37297a" />
        {/* the screen */}
        <rect x={536} y={42} width={868} height={498} rx={26} fill="#120c2e" />
        {bulbs.map((i) => { const u = (i / 34) * 2732; const [bx, by] = u < 868 ? [536 + u, 42] : u < 1366 ? [1404, 42 + u - 868] : u < 2234 ? [1404 - (u - 1366), 540] : [536, 540 - (u - 2234)]; return <circle key={i} cx={bx} cy={by} r={8} fill={(i + Math.floor(f / 12)) % 2 ? '#ffd24a' : '#fff3c4'} />; })}
        <svg x={560} y={66} width={820} height={450} viewBox="0 0 820 450"><rect width={820} height={450} fill="#1f1747" /><Board i={l.i} n={l.frames} mouth={talk('FORTYTHREE')} start={l.start} /></svg>
        {/* guest chair and Two */}
        <rect x={1370} y={560} width={320} height={270} rx={60} fill="#2c9c94" /><rect x={1390} y={740} width={280} height={110} rx={30} fill="#37bdb3" />
        <g transform={`translate(${1530 + (1 - twoIn) * 760} ${790 - Math.abs(Math.sin(twoIn * 9)) * (twoIn < 1 ? 50 : 0)})`}><Two {...act('TWO', 1530)} /></g>
        {[1340, 1660].map((ax) => <rect key={ax} x={ax} y={690} width={64} height={180} rx={30} fill="#248580" />)}
        {/* Zero behind the desk */}
        <g transform="translate(320 800)"><Zero {...act('ZERO', 320)} /></g>
        <rect x={60} y={706} width={530} height={190} rx={18} fill="#a8643a" /><rect x={40} y={690} width={570} height={34} rx={14} fill="#c98250" />
        <text x={325} y={830} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={62} fill="#ffe3c2">ODD SHOW</text>
        <g transform="translate(500 690)"><rect x={-24} y={-52} width={48} height={52} rx={8} fill="#fff" /><path d="M24 -42 q22 14 0 30" fill="none" stroke="#fff" strokeWidth={8} /></g>
        {/* Vantee on a stool */}
        <rect x={700} y={846} width={136} height={22} rx={10} fill="#c98250" /><path d="M722 868 L706 960 M814 868 L830 960" stroke="#a8643a" strokeWidth={14} />
        <g transform="translate(770 808) scale(0.72)"><Vantee {...act('VANTEE', 850)} /></g>
        {nineIn > 0 && <g transform={`translate(1170 ${870 + (1 - nineIn) * 620})`}><Nine {...act('NINE', 1170)} /></g>}
      </svg>
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ l: Line }> = ({ l }) => {
  const f = useCurrentFrame();
  if (f < l.start || f > l.start + l.frames + 8) return null;
  return (
    <div style={{ position: 'absolute', left: 130, right: 130, bottom: 36, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: 'rgba(12, 8, 32, 0.88)', borderRadius: 26, padding: '14px 36px 18px', fontSize: 52, fontWeight: 800, lineHeight: 1.22, textAlign: 'center', textWrap: 'balance', color: '#fff' }}>
        <span style={{ color: COLOR[l.who] }}>{NAME[l.who]}: </span>{l.caption}
      </div>
    </div>
  );
};

const EndCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#f6f7fb', alignItems: 'center', justifyContent: 'center', color: '#333', opacity: f >= start ? 1 : 0 }}>
      <div style={{ fontSize: 96, fontWeight: 900, marginBottom: 50 }}>The Odd Show</div><BrandMark size={110} />
    </AbsoluteFill>
  );
};

const Show: React.FC<{ timeline: Timeline }> = ({ timeline }) => {
  const f = useCurrentFrame();
  const L = timeline.scenes.flatMap((s) => s.lines.map((l) => ({ ...(l as Line), start: s.from + l.from }))).map((l, i, all) => ({ ...l, i, end: all[i + 1]?.start ?? timeline.durationInFrames }));
  if (L.length !== SHOTS.length) throw new Error(`${L.length} lines but ${SHOTS.length} shots`);
  const outro = L[L.length - 1].start + L[L.length - 1].frames + 22;
  // A line with a sound owns the frames from its sound on.
  const from = (l: Line) => (l.i === 0 ? 0 : l.start - (l.fx === 'ding' ? 10 : l.fx === 'ring' ? 36 : 2));
  const l = [...L].reverse().find((q) => f >= from(q)) ?? L[0];
  const [first, after] = SHOTS[l.i].split('>') as Shot[];
  const shot = after && f >= l.start + l.frames ? after : first;
  const cut = shot === first ? from(l) : l.start + l.frames;
  const mood = (w: Who): Mood => {
    for (let i = l.i; i >= 0; i--) {
      if (L[i].who === w) return L[i].emotion ?? 'calm';
      if (REACT[i]?.[w]) return REACT[i][w]!;
    }
    return 'calm';
  };
  const talk = (w: Who) => (l.who === w ? Number(l.mouth[f - l.start] ?? 0) : 0);
  return (
    <AbsoluteFill style={{ fontFamily: NUNITO, background: '#171030' }}>
      {shot === 'phone' ? <Phone i={l.i} start={from(l) + (l.i ? 0 : 6)} /> : shot === 'title' ? <Title start={from(l)} /> : <Studio l={l} shot={shot} cut={cut} mood={mood} talk={talk} />}
      <Caption l={l} />
      {f >= outro && <EndCard start={outro} />}
      {/* premount + pauseWhenBuffering: player only, so a clip that loads late never starts late (see lib/Explainer.tsx) */}
      {L.map((q) => <Sequence key={q.i} from={q.start} durationInFrames={q.frames + 2} premountFor={60} name={`voice ${q.i}`}><Audio src={staticFile(q.file)} pauseWhenBuffering /></Sequence>)}
      {L.filter((q) => q.fx).map((q) => <Sequence key={`fx${q.i}`} from={from(q)} durationInFrames={40} premountFor={60}><Audio src={staticFile(`${SLUG}/sfx/${q.fx}.wav`)} volume={0.35} /></Sequence>)}
      {[31, 48].map((i) => <Sequence key={`thud${i}`} from={L[i].start + L[i].frames} durationInFrames={14} premountFor={60}><Audio src={staticFile(`${SLUG}/sfx/thud.wav`)} volume={0.5} /></Sequence>)}
      <Sequence from={from(L[6])} durationInFrames={70} premountFor={60}><Audio src={staticFile(`${SLUG}/sfx/sting.mp3`)} volume={(t) => interpolate(t, [0, 46, 70], [0.3, 0.22, 0], clamp)} /></Sequence>
    </AbsoluteFill>
  );
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Show timeline={timeline} /> : null);

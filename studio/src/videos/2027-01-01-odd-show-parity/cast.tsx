import { Img, staticFile, useCurrentFrame } from 'remotion';
import { NUNITO } from '../../lib/fonts';

export type Mood = 'calm' | 'happy' | 'sad' | 'angry' | 'surprised' | 'fear';
export type Who = 'ZERO' | 'VANTEE' | 'TWO' | 'NINE' | 'FORTYTHREE' | 'ANNOUNCER';
type Act = { mood: Mood; mouth: number; look?: number }; // mouth 0-9 (0 = closed), look -1 left … 1 right
export const COLOR: Record<Who, string> = { ZERO: '#b9a5ff', VANTEE: '#35d8a2', TWO: '#ff8a5c', NINE: '#ffd24a', FORTYTHREE: '#6cc4ff', ANNOUNCER: '#ffffff' };
const INK = '#1a1533';

// brow: [inner y, outer y]; lid = how far the top lid is down; curve: + smile, - frown (closed mouth)
const FACE: Record<Mood, { brow: [number, number]; lid: number; eye: number; pupil: number; curve: number }> = {
  calm: { brow: [0, 0], lid: 0.28, eye: 1, pupil: 1, curve: 3 },
  happy: { brow: [-8, -4], lid: 0, eye: 1.05, pupil: 1.1, curve: 14 },
  sad: { brow: [-12, 6], lid: 0.3, eye: 1, pupil: 1.1, curve: -10 },
  angry: { brow: [12, -8], lid: 0.2, eye: 1, pupil: 0.85, curve: -6 },
  surprised: { brow: [-18, -16], lid: 0, eye: 1.22, pupil: 0.75, curve: 0 },
  fear: { brow: [-16, 0], lid: 0, eye: 1.25, pupil: 0.55, curve: -8 },
};

/** Eyes, brows and mouth around (0, 0), about 120 wide. `my` = mouth distance below the eyes. */
const Face: React.FC<Act & { x: number; y: number; s?: number; my?: number; mx?: number; seed: number; skin: string; line?: string }> = ({ x, y, s = 1, my = 52, mx = 0, seed, mood, mouth, look = 0, skin, line = INK }) => {
  const f = useCurrentFrame();
  const q = FACE[mood];
  const blink = (f + seed * 37) % (95 + seed * 11) < 4;
  const open = mouth / 9;
  const r = 23 * q.eye;
  const shake = mood === 'fear' ? Math.sin(f * 2.1) * 1.6 : 0;
  return (
    <g transform={`translate(${x + shake} ${y}) scale(${s})`}>
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${k * 29} 0)`}>
          <clipPath id={`lid${seed}${k}`}><rect x={-40} y={blink ? r - 3 : -r + q.lid * 2 * r} width={80} height={90} /></clipPath>
          <ellipse rx={r} ry={r} fill={skin} stroke={line} strokeWidth={4} />
          <g clipPath={`url(#lid${seed}${k})`}>
            <ellipse rx={r} ry={r} fill="#fff" stroke={line} strokeWidth={4} />
            <circle cx={look * 9} cy={3} r={10.5 * q.pupil} fill={INK} />
            <circle cx={look * 9 + 3.5} cy={-1} r={3.2} fill="#fff" />
          </g>
          <line x1={-k * 15} x2={k * 19} y1={-r - 13 + q.brow[0]} y2={-r - 13 + q.brow[1]} stroke={line} strokeWidth={7} strokeLinecap="round" />
        </g>
      ))}
      {open > 0.12 ? (
        <g transform={`translate(${mx} ${my})`}>
          <ellipse rx={mood === 'surprised' || mood === 'fear' ? 13 + 5 * open : 23 - 3 * open} ry={4 + 17 * open} fill="#5a1030" stroke={line} strokeWidth={4} />
          <ellipse cy={3 + 9 * open} rx={11} ry={5 * open} fill="#ff6f8f" />
        </g>
      ) : mood === 'surprised' ? <ellipse cx={mx} cy={my} rx={8} ry={10} fill="#5a1030" stroke={line} strokeWidth={4} />
        : <path d={`M${mx - 20} ${my - q.curve / 2} Q${mx} ${my + q.curve} ${mx + 20} ${my - q.curve / 2}`} fill="none" stroke={line} strokeWidth={6} strokeLinecap="round" />}
      {mood === 'fear' && [0, 1].map((i) => {
        const p = ((f + i * 14) % 28) / 28;
        return <path key={i} d="M0 -10 Q8 2 0 7 Q-8 2 0 -10" fill="#8fd8ff" opacity={1 - p} transform={`translate(${(i ? 1 : -1) * (62 + p * 12)} ${-20 + p * 50}) scale(1.3)`} />;
      })}
    </g>
  );
};

/** Two stick arms with round hands: up when scared, happy or surprised. */
const Arms: React.FC<{ color: string; mood: Mood; w: number; y: number; talk: number }> = ({ color, mood, w, y, talk }) => {
  const f = useCurrentFrame();
  const up = mood === 'fear' || mood === 'surprised' ? 1 : mood === 'happy' ? 0.75 : mood === 'angry' ? 0.35 : 0;
  const wave = Math.sin(f / (mood === 'fear' ? 2 : 4)) * (up ? 9 : 3) * (talk ? 1 : 0.25);
  return <>{[-1, 1].map((k) => {
    const hx = k * (w + 46 + up * 14), hy = y + 62 - up * 150 + wave * k;
    return <g key={k}><path d={`M${k * w} ${y} Q${k * (w + 54)} ${y + 24 - up * 24} ${hx} ${hy}`} fill="none" stroke={color} strokeWidth={15} strokeLinecap="round" /><circle cx={hx} cy={hy} r={15} fill={color} /></g>;
  })}</>;
};

const Body: React.FC<{ act: Act; children: React.ReactNode }> = ({ act, children }) => {
  const f = useCurrentFrame();
  const b = 1 + act.mouth * 0.006 + Math.sin(f / 22) * 0.006; // squash and stretch while talking
  return <g transform={`scale(${1 / b} ${b})`}>{children}</g>;
};

// Every character stands on (0, 0) and is drawn upwards.
export const Zero: React.FC<Act> = (a) => (
  <Body act={a}>
    <Arms color="#8f76ef" mood={a.mood} w={112} y={-120} talk={a.mouth} />
    <ellipse cy={-175} rx={122} ry={172} fill={COLOR.ZERO} />
    <ellipse cx={-34} cy={-245} rx={46} ry={70} fill="#fff" opacity={0.18} />
    <ellipse cy={-178} rx={82} ry={116} fill="#2b2158" />
    <Face {...a} x={0} y={-205} s={1.08} seed={1} skin="#7d66d8" line="#d9ceff" />
    <g transform="translate(0 -34)"><path d="M0 0 L-46 -24 L-46 24 Z M0 0 L46 -24 L46 24 Z" fill="#ef4343" /><circle r={11} fill="#b82626" /></g>
  </Body>
);

const Digit: React.FC<{ t: string; color: string; size: number; dark: string }> = ({ t, color, size, dark }) => (
  <>
    <text textAnchor="middle" x={7} y={7} fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={dark} stroke={dark} strokeWidth={26} strokeLinejoin="round">{t}</text>
    <text textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color} stroke={color} strokeWidth={26} strokeLinejoin="round">{t}</text>
  </>
);

export const Two: React.FC<Act> = (a) => (
  <Body act={a}>
    <Arms color="#e86a3a" mood={a.mood} w={92} y={-105} talk={a.mouth} />
    <Digit t="2" color={COLOR.TWO} size={430} dark="#c9522a" />
    <Face {...a} x={6} y={-262} s={1.12} my={60} seed={2} skin="#e86a3a" />
  </Body>
);

export const Nine: React.FC<Act> = (a) => (
  <Body act={a}>
    <Arms color="#e0ac1e" mood={a.mood} w={84} y={-120} talk={a.mouth} />
    <Digit t="9" color={COLOR.NINE} size={380} dark="#c8951a" /><ellipse cy={-186} rx={62} ry={52} fill={COLOR.NINE} />
    <Face {...a} x={0} y={-205} s={1} my={48} seed={3} skin="#e0ac1e" />
  </Body>
);

export const FortyThree: React.FC<Act> = (a) => (
  <Body act={a}>
    <Digit t="43" color={COLOR.FORTYTHREE} size={330} dark="#3a90cc" />
    <Face {...a} x={0} y={-268} s={1.15} my={46} seed={4} skin="#3a90cc" />
  </Body>
);

/** The Vantee logo in a pot: the top leaf is the head, with round glasses, and it is never impressed. */
export const Vantee: React.FC<Act> = (a) => (
  <Body act={a}>
    <foreignObject x={-250} y={-440} width={520} height={520}><Img src={staticFile('brand/logo.svg')} style={{ width: 520, height: 520 }} /></foreignObject>
    <g transform="translate(82 -274)">
      <Face {...a} x={0} y={-8} s={0.82} my={46} seed={5} skin="#22ac80" />
      {[-1, 1].map((k) => <circle key={k} cx={k * 24} cy={-8} r={25} fill="none" stroke={INK} strokeWidth={5} />)}
    </g>
    <path d="M-88 -62 H76 L58 52 H-70 Z" fill="#f4efe6" /><rect x={-98} y={-74} width={184} height={28} rx={10} fill="#fff" />
    <text x={-6} y={22} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={34} fill={INK}>MATH</text>
  </Body>
);

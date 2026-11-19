import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-11-16-friends-sit-together';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREY = '#e9ecef';
const GL = '#cfd4da';
const GR = C.primary;
const OK = C.green;
const RED = C.red;
const AMB = C.amber;

const W = (a: number, b: number, f: number, d = 12) => ease(f, a, d) * (1 - ease(f, b, d)); // fade in at a, out at b
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- geometry: a row of chairs ----------
type G = { x0: number; y: number; s: number };
const px = (g: G, i: number) => g.x0 + i * 192 * g.s; // left edge of chair i
const cx = (g: G, i: number) => px(g, i) + 85 * g.s;
const cy = (g: G) => g.y + 85 * g.s;
const G7: G = { x0: 288, y: 400, s: 1 };
const rowX = (n: number, s: number) => (1920 - ((n - 1) * 192 + 170) * s) / 2;

const Chair: React.FC<{ g: G; i: number; fill?: string; op?: number; dashed?: boolean; stroke?: string }> = ({ g, i, fill = GREY, op = 1, dashed, stroke = GL }) => (
  <g transform={`translate(${px(g, i)} ${g.y}) scale(${g.s})`} opacity={op}>
    <rect width={170} height={170} rx={28} fill={fill} stroke={stroke} strokeWidth={dashed ? 5 : 2} strokeDasharray={dashed ? '14 10' : undefined} />
    <rect x={44} y={26} width={82} height={64} rx={16} fill="#d3d8de" />
    <rect x={34} y={96} width={102} height={26} rx={12} fill="#c4cad2" />
    <rect x={44} y={122} width={12} height={26} rx={5} fill="#c4cad2" />
    <rect x={114} y={122} width={12} height={26} rx={5} fill="#c4cad2" />
  </g>
);

const ChairRow: React.FC<{ g: G; n?: number; nums?: number; flash?: Record<number, number>; flashColor?: string }> = ({ g, n = 7, nums = 1, flash = {}, flashColor = RED }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const a = flash[i] ?? 0;
      return <Chair key={i} g={g} i={i} fill={a > 0 ? `rgba(${flashColor === RED ? '239,67,67' : '245,159,10'},${0.1 + a * 0.38})` : GREY} stroke={a > 0 ? flashColor : GL} />;
    })}
    {nums > 0 &&
      Array.from({ length: n }, (_, i) => (
        <text key={i} x={cx(g, i)} y={g.y + 170 * g.s + (g.s < 0.9 ? 40 : 46)} textAnchor="middle" fontSize={g.s < 0.9 ? 36 : 40} fontWeight={700} fill={C.muted} fontFamily={NUNITO} opacity={nums}>
          {i + 1}
        </text>
      ))}
  </g>
);

const FriendAt: React.FC<{ x: number; y: number; s?: number; L: string; op?: number; ring?: boolean; glow?: number; tone?: string }> = ({ x, y, s = 1, L, op = 1, ring, glow = 0, tone = GR }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    {glow > 0 && <circle cx={85} cy={85} r={96} fill="none" stroke={AMB} strokeWidth={9} opacity={glow} />}
    <circle cx={85} cy={52} r={27} fill={tone} />
    <path d="M26 148 Q26 86 85 86 Q144 86 144 148 Z" fill={tone} />
    <text x={85} y={136} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff" fontFamily={NUNITO}>
      {L}
    </text>
    {ring && (
      <>
        <circle cx={85} cy={85} r={92} fill="none" stroke={RED} strokeWidth={9} />
        <XMark x={150} y={22} r={20} />
      </>
    )}
  </g>
);
const FriendOn: React.FC<{ g: G; i: number; L: string; op?: number; ring?: boolean; glow?: number }> = ({ g, i, L, op, ring, glow }) => (
  <FriendAt x={px(g, i)} y={g.y} s={g.s} L={L} op={op} ring={ring} glow={glow} />
);

const XMark: React.FC<{ x: number; y: number; r?: number; color?: string; op?: number }> = ({ x, y, r = 20, color = RED, op = 1 }) => (
  <g opacity={op} stroke={color} strokeWidth={r * 0.45} strokeLinecap="round">
    <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
    <line x1={x + r} y1={y - r} x2={x - r} y2={y + r} />
  </g>
);

const Dot: React.FC<{ g: G; i: number; op?: number; ring?: boolean }> = ({ g, i, op = 1, ring }) => (
  <g opacity={op}>
    <circle cx={cx(g, i)} cy={cy(g)} r={38 * g.s} fill={GR} />
    {ring && (
      <>
        <circle cx={cx(g, i)} cy={cy(g)} r={62 * g.s} fill="none" stroke={RED} strokeWidth={8} />
        <XMark x={cx(g, i) + 62 * g.s} y={g.y + 12 * g.s} r={18} />
      </>
    )}
  </g>
);

const Link: React.FC<{ g: G; i: number; op?: number }> = ({ g, i, op = 1 }) => (
  <path d={`M${cx(g, i)} ${g.y + 8 * g.s} Q${(cx(g, i) + cx(g, i + 1)) / 2} ${g.y - 50 * g.s} ${cx(g, i + 1)} ${g.y + 8 * g.s}`} fill="none" stroke={OK} strokeWidth={11} strokeLinecap="round" opacity={op} />
);

/** Rounded U-bracket under chairs i..j. */
const Bracket: React.FC<{ g: G; i: number; j: number; op?: number; label?: string; color?: string; dy?: number }> = ({ g, i, j, op = 1, label, color = GR, dy = 66 }) => {
  const x1 = px(g, i) + 6;
  const x2 = px(g, j) + 170 * g.s - 6;
  const y = g.y + 170 * g.s + dy;
  return (
    <g opacity={op}>
      <path d={`M${x1} ${y - 16} V${y} H${x2} V${y - 16}`} fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
      {label && (
        <text x={(x1 + x2) / 2} y={y + 48} textAnchor="middle" fontSize={40} fontWeight={800} fill={color} fontFamily={NUNITO}>
          {label}
        </text>
      )}
    </g>
  );
};

/** Highlight box around a group of k chairs from start index i. */
const Group: React.FC<{ g: G; i: number; k: number; op?: number; color?: string; dashed?: boolean }> = ({ g, i, k, op = 1, color = GR, dashed }) => (
  <rect x={px(g, i) - 10} y={g.y - 12} width={(k - 1) * 192 * g.s + 170 * g.s + 20} height={170 * g.s + 24} rx={32} fill={dashed ? 'none' : C.primarySoft} stroke={color} strokeWidth={9} strokeDasharray={dashed ? '16 12' : undefined} opacity={op} />
);

/** A compact chip: n small squares, `set` (0-based) filled green. */
const Chip: React.FC<{ x: number; y: number; n?: number; set: number[]; sq?: number; gap?: number; op?: number; color?: string; strike?: number; nums?: number }> = ({ x, y, n = 7, set, sq = 52, gap = 6, op = 1, color = GR, strike = 0, nums = 0 }) => (
  <g opacity={op}>
    {Array.from({ length: n }, (_, i) => (
      <g key={i}>
        <rect x={x + i * (sq + gap)} y={y} width={sq} height={sq} rx={sq * 0.2} fill={set.includes(i) ? color : GREY} stroke={set.includes(i) ? color : GL} strokeWidth={2} />
        {nums > 0 && (
          <text x={x + i * (sq + gap) + sq / 2} y={y - 10} textAnchor="middle" fontSize={28} fontWeight={700} fill={C.muted} fontFamily={NUNITO} opacity={nums}>
            {i + 1}
          </text>
        )}
      </g>
    ))}
    {strike > 0 && (
      <g opacity={strike}>
        <line x1={x - 8} y1={y + sq + 8} x2={x + n * (sq + gap) - gap + 8} y2={y - 8} stroke={RED} strokeWidth={9} strokeLinecap="round" />
      </g>
    )}
  </g>
);

/** A mini row of lettered cells (the two hook panels, sol2 examples). */
const MiniRow: React.FC<{ x: number; y: number; cells: (string | null)[]; links?: number[]; ring?: number; sq?: number; gap?: number; op?: number }> = ({ x, y, cells, links = [], ring, sq = 74, gap = 10, op = 1 }) => (
  <g opacity={op}>
    {cells.map((c, i) => (
      <g key={i}>
        <rect x={x + i * (sq + gap)} y={y} width={sq} height={sq} rx={sq * 0.2} fill={GREY} stroke={GL} strokeWidth={2} />
        {c && (
          <>
            <circle cx={x + i * (sq + gap) + sq / 2} cy={y + sq / 2} r={sq * 0.4} fill={GR} />
            <text x={x + i * (sq + gap) + sq / 2} y={y + sq / 2 + sq * 0.19} textAnchor="middle" fontSize={sq * 0.52} fontWeight={900} fill="#fff" fontFamily={NUNITO}>
              {c}
            </text>
          </>
        )}
      </g>
    ))}
    {links.map((i) => (
      <path key={i} d={`M${x + i * (sq + gap) + sq / 2} ${y - 4} Q${x + i * (sq + gap) + sq + gap / 2 + sq / 2 - sq / 2 + sq / 2 - sq / 2} ${y - sq * 0.55} ${x + (i + 1) * (sq + gap) + sq / 2} ${y - 4}`} fill="none" stroke={OK} strokeWidth={8} strokeLinecap="round" />
    ))}
    {ring !== undefined && (
      <>
        <rect x={x + ring * (sq + gap) - 6} y={y - 6} width={sq + 12} height={sq + 12} rx={sq * 0.28} fill="none" stroke={RED} strokeWidth={7} />
        <XMark x={x + ring * (sq + gap) + sq + 4} y={y - 4} r={13} />
      </>
    )}
  </g>
);

/** A domino (two chairs wide) or empty piece at left-top (x, y). */
const Piece: React.FC<{ x: number; y: number; kind: 'D' | 'E'; op?: number; fill?: string; q?: boolean; label?: boolean }> = ({ x, y, kind, op = 1, fill, q, label = true }) => (
  <g opacity={op} transform={`translate(${x} ${y})`}>
    {kind === 'E' ? (
      <rect width={170} height={170} rx={28} fill={fill ?? GREY} stroke={GL} strokeWidth={2} />
    ) : (
      <>
        <rect width={362} height={170} rx={42} fill={fill ?? GR} />
        {q ? (
          <>
            <text x={85} y={92} textAnchor="middle" fontSize={84} fontWeight={900} fill="#fff" fontFamily={NUNITO}>?</text>
            <text x={277} y={92} textAnchor="middle" fontSize={84} fontWeight={900} fill="#fff" fontFamily={NUNITO}>?</text>
          </>
        ) : (
          <>
            <circle cx={85} cy={68} r={24} fill="#fff" />
            <circle cx={277} cy={68} r={24} fill="#fff" />
          </>
        )}
        {label && (
          <text x={181} y={140} textAnchor="middle" fontSize={40} fontWeight={800} fill={fill ? C.ink : '#fff'} fontFamily={NUNITO}>
            pair
          </text>
        )}
      </>
    )}
  </g>
);

// pieces row geometry (sol2): E D E D E, centred
const PW = { E: 170, D: 362 };
const pieceXs = (kinds: ('D' | 'E')[], gap = 16) => {
  const total = kinds.reduce((a, k) => a + PW[k], 0) + (kinds.length - 1) * gap;
  let x = (1920 - total) / 2;
  return kinds.map((k) => {
    const r = { x, k, c: x + PW[k] / 2 };
    x += PW[k] + gap;
    return r;
  });
};

// ---------- html helpers ----------
const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, o = 1, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14) * o, ...style }}>
      {children}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start: number; end?: number; weight?: number; align?: 'left' | 'center'; strike?: number; children: React.ReactNode }> = ({ x, y, w = 900, size = 48, color = C.ink, start, end, weight = 800, align = 'center', strike = 0, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 12) : W(start, end, f);
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)`, textDecoration: strike > 0.5 ? 'line-through' : undefined, textDecorationColor: RED, textDecorationThickness: 7 }}>
      {children}
    </div>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; start: number; end?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 64, start, end, color, center }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 12) : W(start, end, f);
  return (
    <div style={{ position: 'absolute', left: center ? x - 700 : x, top: y, width: center ? 1400 : undefined, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start) }}>
      <svg width={size} height={size} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const Pillbox: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; bg?: string; size?: number; o?: number; children: React.ReactNode }> = ({ x, y, start, end, color = '#fff', bg = C.violet, size = 40, o = 1, children }) => {
  const f = useCurrentFrame();
  const a = end === undefined ? ease(f, start, 12) : W(start, end, f);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: bg, color, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: a * o, transform: `translateY(${(1 - a) * 16}px)` }}>{children}</div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Confetti2: React.FC = () => null;
void Confetti2;

const VALS = ['120', '216', '240', '288', '840'];
/** The answer-choice row. `hl(i)` = 0..1 highlight; `tone(i)` = outline colour. */
const ChoiceRow: React.FC<{ x: number; y: number; fs?: number; show: (i: number) => number; hl?: (i: number) => number; hlColor?: (i: number) => string; tone?: (i: number) => string | undefined; gap?: number }> = ({ x, y, fs = 56, show, hl = () => 0, hlColor = () => GR, tone = () => undefined, gap = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap' }}>
      {VALS.map((v, i) => {
        const h = hl(i);
        const t = tone(i);
        return (
          <div
            key={i}
            style={{
              ...fadeUp(f, show(i), 10),
              background: h > 0 ? `color-mix(in srgb, ${hlColor(i)} ${Math.round(h * 22)}%, #fff)` : C.card,
              border: `5px solid ${h > 0 ? hlColor(i) : t ?? 'transparent'}`,
              borderRadius: 18,
              padding: `6px ${Math.round(fs * 0.34)}px`,
              fontSize: fs,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              transform: `translateY(${(1 - ease(f, show(i), 10)) * 24}px) scale(${1 + 0.07 * h})`,
            }}
          >
            <span style={{ color: C.muted, fontSize: fs * 0.62, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Q7 = 'Four friends sit in a row of seven chairs. Each friend must sit next to at least one of the other friends. How many seatings are possible?';
const Q8 = 'Four friends sit in a row of 8 chairs. Each friend must sit next to at least one of the other friends. How many seatings are possible?';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tL = at(scene, 0, 0.42);
  const tR = at(scene, 0, 0.68);
  const tQ = at(scene, 0, 0.82);
  const wait = [660, 880, 1100, 1320];
  return (
    <Bg>
      <Stage>
        <ChairRow g={G7} nums={0} />
        {['P', 'Q', 'R', 'T'].map((L, k) => (
          <FriendAt key={L} x={wait[k] - 68} y={640} s={0.8} L={L} op={ease(f, 2 + k * 3, 10)} />
        ))}
        <g opacity={ease(f, tL, 14)}>
          <rect x={160} y={140} width={620} height={210} rx={28} fill="#fff" stroke={OK} strokeWidth={5} />
          <text x={470} y={192} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.ink} fontFamily={NUNITO}>everyone has a neighbor</text>
          <MiniRow x={181} y={235} cells={['P', 'Q', null, null, null, 'R', 'T']} links={[0, 5]} />
        </g>
        <g opacity={ease(f, tR, 14)}>
          <rect x={1140} y={140} width={620} height={210} rx={28} fill="#fff" stroke={RED} strokeWidth={5} />
          <text x={1450} y={192} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.ink} fontFamily={NUNITO}>someone alone</text>
          <MiniRow x={1161} y={235} cells={['P', null, 'Q', 'R', 'T', null, null]} links={[2, 3]} ring={0} />
        </g>
      </Stage>
      <Pillbox x={810} y={224} start={tQ} size={36}>Which is more?</Pillbox>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const g: G = { x0: rowX(7, 0.7), y: 405, s: 0.7 };
  const c = [at(scene, 3, 0.12), at(scene, 3, 0.3), at(scene, 3, 0.47), at(scene, 3, 0.66), at(scene, 3, 0.88)];  const f = useCurrentFrame();
  const win = (i: number) => W(c[i], i < 4 ? c[i + 1] : at(scene, 3, 1), f, 8);
  return (
    <Bg>
      <Card x={110} y={135} w={1700} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '18px 30px' }}>
        <Mark on={at(scene, 1, 0.5)}>Four friends</Mark> sit in a row of <Mark on={at(scene, 1, 0.8)}>seven chairs</Mark>.{' '}
        Each friend must sit <Mark on={at(scene, 2, 0.05)}>next to at least one of the other friends</Mark>. How many seatings are possible?
      </Card>
      <Stage>
        <ChairRow g={g} />
      </Stage>
      <ChoiceRow x={445} y={640} show={(i) => at(scene, 3, 0.02 + i * 0.01)} hl={(i) => win(i)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { x0: 288, y: 220, s: 1 };
  const t = (i: number, p: number) => at(scene, i, p);
  // line 3: P and Q swap
  const sw = ease(f, t(2, 0.45), 26);
  const arc = Math.sin(Math.PI * sw) * 70;
  const fl2 = W(t(1, 0.3), t(2, 0), f, 10);
  return (
    <Bg>
      <Stage>
        <ChairRow g={g} flash={{ 2: fl2 }} />
        {/* line 1: neighbours left or right */}
        <g opacity={W(0, t(1, 0), f)}>
          <FriendOn g={g} i={3} L="P" />
          <FriendOn g={g} i={2} L="Q" op={ease(f, t(0, 0.3), 10)} />
          <FriendOn g={g} i={4} L="R" op={ease(f, t(0, 0.62), 10)} />
          <Link g={g} i={2} op={ease(f, t(0, 0.38), 10)} />
          <Link g={g} i={3} op={ease(f, t(0, 0.7), 10)} />
        </g>
        {/* line 2: an empty chair between */}
        <g opacity={W(t(1, 0), t(2, 0), f)}>
          <FriendOn g={g} i={1} L="P" />
          <FriendOn g={g} i={3} L="Q" />
          <XMark x={cx(g, 2)} y={cy(g)} r={26} op={ease(f, t(1, 0.4), 10)} />
        </g>
        {/* line 3: swap */}
        <g opacity={ease(f, t(2, 0), 10)}>
          <FriendAt x={lerp(px(g, 0), px(g, 1), sw)} y={g.y - arc} L="P" />
          <FriendAt x={lerp(px(g, 1), px(g, 0), sw)} y={g.y + arc * 0.0} L="Q" />
          <FriendOn g={g} i={3} L="R" />
          <FriendOn g={g} i={4} L="T" />
          <Link g={g} i={3} />
        </g>
      </Stage>
      <Say x={960} y={470} size={52} color={C.violet} start={t(0, 0.35)} end={t(1, 0)}>left or right</Say>
      <Say x={960} y={470} size={52} color={RED} start={t(1, 0.3)} end={t(2, 0)}>not next to each other</Say>
      <Say x={960} y={470} size={52} color={OK} start={t(2, 0.7)}>new seating!</Say>
      <Card x={610} y={560} w={700} start={t(2, 0.55)} color={OK} style={{ fontSize: 52, fontWeight: 900, textAlign: 'center' }}>
        Count every seating
      </Card>
      <ChoiceRow x={470} y={730} fs={52} show={() => 0} />
    </Bg>
  );
};

// ---------- try1 / try2 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={110} y={140} w={1060} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3 }}>
      {Q7}
    </Card>
    <ChoiceRow x={110} y={500} fs={48} gap={14} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => {
  const g: G = { x0: 110, y: 470, s: 0.55 };
  return (
    <Bg>
      <Card x={110} y={140} w={1060} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3 }}>
        {Q8}
      </Card>
      <Stage>
        <ChairRow g={g} n={8} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </Bg>
  );
};

// ---------- Solution 1: groups ----------
const StepChips: React.FC<{ step2?: number; step1Done?: number; start?: number }> = ({ step2 = 0, step1Done = 0, start = 0 }) => {
  const f = useCurrentFrame();
  const lit = ease(f, step2, 12);
  return (
    <>
      <Pillbox x={100} y={165} start={start} size={38} bg={step1Done > 0 && f >= step1Done ? OK : C.violet}>Step 1: choose 4 chairs</Pillbox>
      <Pillbox x={660} y={165} start={start + 4} size={38} bg={lit > 0.5 ? C.violet : '#b9bfcc'}>Step 2: seat the friends</Pillbox>
    </>
  );
};

const Sol1Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const g = G7;
  const a2 = W(t(1, 0), t(2, 0), f);
  const a3 = W(t(2, 0), t(4, 0), f);
  const fl = W(t(2, 0.55), t(3, 0), f, 8);
  const sh = (i: number) => ease(f, t(4, 0), 16) * (i < 2 ? 1 : ease(f, t(5, 0), 16)) * (1 - 0);
  const cardS = 330;
  const shape = (cxm: number, slots: (number | null)[], bad?: boolean) =>
    slots.map((s, k) => (s === null ? null : <rect key={k} x={cxm - (slots.length * 74) / 2 + k * 74 + 4} y={cardS + 86} width={66} height={66} rx={14} fill={bad && s === 2 ? '#fff' : GR} stroke={bad && s === 2 ? RED : GR} strokeWidth={bad && s === 2 ? 7 : 2} />));
  return (
    <Bg>
      <Stage>
        <g opacity={1 - ease(f, t(4, 0), 12)}>
          <ChairRow g={g} flash={{ 4: fl, 6: fl }} />
          <g opacity={a2}>
            {[0, 1, 4, 5].map((i) => <Dot key={i} g={g} i={i} />)}
            <Bracket g={g} i={0} j={1} label="group" />
            <Bracket g={g} i={4} j={5} label="group" />
          </g>
          <g opacity={a3}>
            {[0, 1, 2].map((i) => <Dot key={i} g={g} i={i} />)}
            <Dot g={g} i={5} ring />
          </g>
        </g>
        {/* shape cards */}
        <g opacity={sh(0)}>
          <rect x={150} y={cardS} width={520} height={330} rx={28} fill="#fff" stroke={OK} strokeWidth={6} />
          {shape(410, [0, 1, 2, 3])}
          <text x={410} y={cardS + 235} textAnchor="middle" fontSize={72} fontWeight={900} fill={C.ink} fontFamily={NUNITO}>4</text>
        </g>
        <g opacity={sh(1)}>
          <rect x={700} y={cardS} width={520} height={330} rx={28} fill="#fff" stroke={OK} strokeWidth={6} />
          {shape(960, [0, 1, null, 3, 4])}
          <text x={960} y={cardS + 235} textAnchor="middle" fontSize={72} fontWeight={900} fill={C.ink} fontFamily={NUNITO}>2 + 2</text>
        </g>
        <g opacity={ease(f, t(5, 0), 16)}>
          <rect x={1250} y={cardS} width={520} height={330} rx={28} fill="#fff" stroke={RED} strokeWidth={6} />
          {shape(1510, [0, 1, 2, null, 4].map((v) => v), false)}
          <rect x={1510 - 185 + 4 * 74 + 4} y={cardS + 86} width={66} height={66} rx={14} fill="#fff" stroke={RED} strokeWidth={7} />
          <text x={1510} y={cardS + 235} textAnchor="middle" fontSize={72} fontWeight={900} fill={C.ink} fontFamily={NUNITO}>3 + 1</text>
          <XMark x={1510} y={cardS + 262 - 150} r={0} />
          <line x1={1300} y1={cardS + 300} x2={1720} y2={cardS + 190} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </g>
      </Stage>
      <StepChips start={t(0, 0.35)} step2={99999} />
      <Say x={960} y={690} size={52} color={RED} start={t(2, 0.5)} end={t(3, 0)}>group of 1 = alone</Say>
      <Card x={1250} y={150} w={570} start={t(3, 0.15)} color={OK} style={{ fontSize: 44, fontWeight: 900, textAlign: 'center', padding: '14px 20px' }}>
        every group: 2 or more
      </Card>
      <div style={{ opacity: ease(f, t(4, 0.1), 10) }}>
        <Tick x={612} y={346} start={t(4, 0.3)} />
        <Tick x={1162} y={346} start={t(4, 0.6)} />
      </div>
    </Bg>
  );
};

// ---------- Solution 1: group of four ----------
const Sol1Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const g = G7;
  const steps = [0.42, 0.55, 0.68, 0.82].map((p) => t(0, p));
  let start = -1;
  steps.forEach((s, k) => {
    if (f >= s) start = k;
  });
  const l2 = f >= t(1, 0);
  const off = ease(f, t(1, 0.3), 6);
  const back = ease(f, t(1, 0.62), 8);
  const chipX = (k: number) => 120 + k * 430;
  const counter = start + 1;
  return (
    <Bg>
      <Stage>
        <ChairRow g={g} />
        <Chair g={g} i={7} dashed op={off * (1 - back)} />
        <text x={cx(g, 7)} y={g.y + 216} textAnchor="middle" fontSize={40} fontWeight={800} fill={RED} fontFamily={NUNITO} opacity={off * (1 - back)}>8</text>
        {!l2 && f >= t(0, 0.3) && <Group g={g} i={Math.max(start, 0)} k={4} />}
        {!l2 && f >= t(0, 0.3) && [0, 1, 2, 3].map((k) => <Dot key={k} g={g} i={Math.max(start, 0) + k} />)}
        {l2 && (
          <g opacity={1 - back}>
            <Group g={g} i={4} k={4} color={RED} />
            {[4, 5, 6].map((k) => <Dot key={k} g={g} i={k} />)}
            <XMark x={cx(g, 7)} y={cy(g)} r={34} op={ease(f, t(1, 0.45), 6)} />
          </g>
        )}
        {l2 && <Group g={g} i={3} k={4} op={back} />}
        {l2 && [3, 4, 5, 6].map((k) => <Dot key={'b' + k} g={g} i={k} op={back} />)}
        {[0, 1, 2, 3].map((k) => (
          <Chip key={k} x={chipX(k)} y={700} set={[k, k + 1, k + 2, k + 3]} op={ease(f, steps[k] + 4, 10)} nums={k === 0 ? 1 : 0} />
        ))}
      </Stage>
      {!l2 && counter > 0 && (
        <div style={{ position: 'absolute', left: 810, top: 215, width: 300, textAlign: 'center', fontSize: 80, fontWeight: 900, color: GR }}>× {counter}</div>
      )}
      <Pillbox x={830} y={215} start={t(1, 0.78)} bg={OK} size={60}>4 ways</Pillbox>
    </Bg>
  );
};

// ---------- Solution 1: two pairs ----------
const chipSlot = (k: number) => ({ x: 125 + (k % 5) * 345, y: 690 + Math.floor(k / 5) * 70 });

const Sol1Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const g = G7;
  const { rows } = { rows: 0 };
  void rows;
  // pair positions per time
  type Pair = [number, number] | null;
  let L: Pair = null;
  let R: Pair = null;
  let line0 = f < t(1, 0);
  if (f >= t(0, 0.05) && line0) {
    L = [0, 1];
    R = f < t(0, 0.55) ? [2, 3] : [3, 4];
  }
  const header = f >= t(4, 0) ? 'left pair 3–4' : f >= t(3, 0) ? 'left pair 2–3' : f >= t(1, 0) ? 'left pair 1–2' : '';
  if (f >= t(1, 0) && f < t(5, 0)) {
    if (f < t(3, 0)) L = [0, 1];
    else if (f < t(4, 0)) L = [1, 2];
    else L = [2, 3];
    if (f >= t(2, 0.2) && f < t(3, 0)) R = f < t(2, 0.45) ? [3, 4] : f < t(2, 0.68) ? [4, 5] : [5, 6];
    else if (f >= t(3, 0.25) && f < t(4, 0)) R = f < t(3, 0.55) ? [4, 5] : [5, 6];
    else if (f >= t(4, 0.4) && f < t(5, 0)) R = [5, 6];
  }
  const four = f >= t(0, 0.3) && f < t(0, 0.52);
  const gap = W(t(0, 0.58), t(1, 0), f, 8) * (0.5 + 0.5 * Math.abs(Math.sin(f * 0.35)));
  // chips: time each appears
  const chips: { set: number[]; at: number }[] = [
    { set: [0, 1, 3, 4], at: t(2, 0.2) },
    { set: [0, 1, 4, 5], at: t(2, 0.45) },
    { set: [0, 1, 5, 6], at: t(2, 0.68) },
    { set: [1, 2, 4, 5], at: t(3, 0.25) },
    { set: [1, 2, 5, 6], at: t(3, 0.55) },
    { set: [2, 3, 5, 6], at: t(4, 0.4) },
  ];
  const fourAt = t(6, 0.35);
  const badge = f >= t(4, 0.55) && f < t(5, 0) ? '1' : f >= t(3, 0.8) && f < t(4, 0) ? '2' : f >= t(2, 0.88) && f < t(3, 0) ? '3' : '';
  return (
    <Bg>
      <Stage>
        <ChairRow g={g} flash={{ 2: line0 ? gap : 0 }} flashColor={AMB} />
        {L && [L[0], L[1]].map((i) => <Dot key={'l' + i} g={g} i={i} />)}
        {R && [R[0], R[1]].map((i) => <Dot key={'r' + i} g={g} i={i} />)}
        {L && <Bracket g={g} i={L[0]} j={L[1]} />}
        {R && !four && <Bracket g={g} i={R[0]} j={R[1]} />}
        {four && <Bracket g={g} i={0} j={3} color={C.violet} />}
        {chips.map((c, k) => {
          const s = chipSlot(k);
          return <Chip key={k} x={s.x} y={s.y} set={c.set} sq={40} gap={5} op={ease(f, c.at, 10)} />;
        })}
        {[0, 1, 2, 3].map((k) => {
          const s = chipSlot(6 + k);
          return <Chip key={'f' + k} x={s.x} y={s.y} set={[k, k + 1, k + 2, k + 3]} sq={40} gap={5} op={ease(f, fourAt + k * 4, 10)} />;
        })}
      </Stage>
      <Say x={960} y={750} w={900} size={0} start={0}>{''}</Say>
      <Say x={960} y={265} size={50} color={C.violet} start={t(0, 0.3)} end={t(0, 0.55)}>that's a group of four</Say>
      <Say x={960} y={265} size={50} color={AMB} start={t(0, 0.62)} end={t(1, 0)}>gap needed</Say>
      {header && (
        <Say x={288} y={190} w={600} size={52} align="left" color={C.violet} start={t(header === 'left pair 1–2' ? 1 : header === 'left pair 2–3' ? 3 : 4, 0)} end={t(5, 0)}>{header}</Say>
      )}
      {badge && <Pillbox x={1500} y={190} start={0} bg={OK} size={60}>{badge}</Pillbox>}
      <TexAt x={300} y={150} tex="3 + 2 + 1 = 6" size={60} start={t(5, 0.3)} end={t(6, 0)} />
      <Say x={960} y={265} size={50} color={C.violet} start={t(5, 0.5)} end={t(6, 0)}>two pairs</Say>
      <TexAt x={300} y={150} tex="4 + 6 = 10" size={60} start={t(6, 0.1)} />
      <div style={{ position: 'absolute', left: 1010, top: 168, border: `6px solid ${OK}`, borderRadius: 24, padding: '4px 24px', fontSize: 48, fontWeight: 900, opacity: ease(f, t(6, 0.7), 12), whiteSpace: 'nowrap' }}>10 sets of chairs</div>
    </Bg>
  );
};

// ---------- Solution 1: seat the people ----------
const Sol1People: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const g = G7;
  const seats = [0, 1, 4, 5];
  const L = ['P', 'Q', 'R', 'T'];
  const times = [0.28, 0.5, 0.7, 0.88].map((p) => t(0, p));
  const labels = ['4 choices', '3', '2', '1'];
  const waitX = [560, 760, 960, 1160];
  const l2 = ease(f, t(1, 0), 10);
  return (
    <Bg>
      <Stage>
        <ChairRow g={g} />
        {seats.map((i) => <Dot key={i} g={g} i={i} op={ease(f, 0, 10) * (1 - ease(f, times[seats.indexOf(i)] + 8, 8))} />)}
        {L.map((l, k) => {
          const m = ease(f, times[k], 18);
          const waiting = f < times[k];
          const glow = f >= (k === 0 ? t(0, 0.18) : times[k - 1] + 12) && waiting ? 0.9 : 0;
          return <FriendAt key={l} x={lerp(waitX[k], px(g, seats[k]), m)} y={lerp(640, g.y, m)} L={l} glow={glow} />;
        })}
      </Stage>
      <StepChips step2={t(0, 0.2)} step1Done={1} />
      {labels.map((lb, k) => (
        <Say key={k} x={cx(g, seats[k])} y={330} w={300} size={lb.length > 1 ? 44 : 56} color={C.violet} start={times[k] - 12} end={t(1, 0)}>{lb}</Say>
      ))}
      <TexAt x={960} y={640} center tex="4 \times 3 \times 2 \times 1 = 24" size={74} start={t(1, 0.2)} end={t(2, 0)} />
      <Say x={960} y={760} size={50} color={C.violet} start={t(1, 0.55)} end={t(2, 0)}>for every set of chairs</Say>
      <div style={{ opacity: 0 * l2 }} />
      <TexAt x={960} y={650} center tex="10 \times 24 = " size={90} start={t(2, 0.05)} />
      <div style={{ position: 'absolute', left: 1100, top: 650 }} />
      <Say x={1215} y={645} w={400} size={104} color={OK} weight={900} start={t(2, 0.6)} align="left">240</Say>
      <Chime at={t(2, 0.97)} />
      <ChoiceRow x={470} y={775} fs={44} gap={14} show={() => t(2, 0)} hl={(i) => (i === 2 ? ease(f, t(2, 0.62), 10) : 0)} hlColor={() => OK} />
    </Bg>
  );
};

// ---------- Solution 2: two pairs ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const g = G7;
  const fr = [1, 2, 4, 5];
  const L = ['P', 'Q', 'R', 'T'];
  const mainOp = 1 - ease(f, t(4, 0.05), 16);
  const kinds: ('D' | 'E')[] = ['E', 'D', 'E', 'D', 'E'];
  const ps = pieceXs(kinds);
  const py = 330;
  const pOp = ease(f, t(4, 0.15), 16);
  const slotLit = (k: number) => (k === 1 || k === 3 ? ease(f, t(5, 0.35), 10) : 0);
  const ringA = W(t(0, 0.15), t(2, 0), f);
  const ringB = W(t(2, 0.05), t(3, 0), f);
  const mx = 770;
  return (
    <Bg>
      <Stage>
        <g opacity={mainOp}>
          <ChairRow g={g} />
          {fr.map((i, k) => <FriendOn key={i} g={g} i={i} L={L[k]} />)}
          <circle cx={cx(g, 1)} cy={cy(g) - 30} r={90} fill="none" stroke={AMB} strokeWidth={10} opacity={ringA} />
          <circle cx={cx(g, 5)} cy={cy(g) - 30} r={90} fill="none" stroke={AMB} strokeWidth={10} opacity={ringB} />
          {/* line 2: left side */}
          <g opacity={ease(f, t(1, 0.25), 12)}>
            <line x1={px(g, 1) - 10} y1={cy(g)} x2={cx(g, 0) + 10} y2={cy(g)} stroke="#9aa1ad" strokeWidth={9} strokeLinecap="round" />
            <path d={`M${cx(g, 0) + 40} ${cy(g) - 24} L${cx(g, 0) + 6} ${cy(g)} L${cx(g, 0) + 40} ${cy(g) + 24}`} fill="none" stroke="#9aa1ad" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            <XMark x={cx(g, 0)} y={g.y + 30} r={20} />
          </g>
          <Link g={g} i={1} op={ease(f, t(1, 0.55), 12)} />
          <Bracket g={g} i={1} j={2} op={ease(f, t(1, 0.8), 12)} />
          {/* line 3 */}
          <g opacity={ease(f, t(2, 0.2), 12)}>
            <line x1={px(g, 5) + 180} y1={cy(g)} x2={cx(g, 6) - 10} y2={cy(g)} stroke="#9aa1ad" strokeWidth={9} strokeLinecap="round" />
            <path d={`M${cx(g, 6) - 40} ${cy(g) - 24} L${cx(g, 6) - 6} ${cy(g)} L${cx(g, 6) - 40} ${cy(g) + 24}`} fill="none" stroke="#9aa1ad" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            <XMark x={cx(g, 6)} y={g.y + 30} r={20} />
          </g>
          <Link g={g} i={4} op={ease(f, t(2, 0.5), 12)} />
          <Bracket g={g} i={4} j={5} op={ease(f, t(2, 0.75), 12)} />
        </g>
        {/* line 4: two more mini rows */}
        <g opacity={W(t(3, 0.2), t(4, 0.05), f)}>
          <MiniRow x={440} y={720} sq={58} gap={6} cells={['P', 'Q', null, 'R', 'T', null, null]} />
          <path d="M446 794 V808 H556 V794" fill="none" stroke={GR} strokeWidth={8} strokeLinecap="round" />
          <path d="M638 794 V808 H748 V794" fill="none" stroke={GR} strokeWidth={8} strokeLinecap="round" />
          <MiniRow x={1070} y={720} sq={58} gap={6} cells={['P', 'Q', 'R', 'T', null, null, null]} />
          <path d="M1076 794 V808 H1186 V794" fill="none" stroke={GR} strokeWidth={8} strokeLinecap="round" />
          <path d="M1204 794 V808 H1314 V794" fill="none" stroke={GR} strokeWidth={8} strokeLinecap="round" />
        </g>
        {/* line 5: pieces */}
        <g opacity={pOp}>
          {ps.map((p, k) => <Piece key={k} x={p.x} y={py + (1 - pOp) * 40} kind={p.k} />)}
          {ps.map((p, k) => (
            <g key={'n' + k} opacity={ease(f, t(5, 0.0), 10)}>
              {slotLit(k) > 0 && <circle cx={p.c} cy={py + 170 + 36} r={30} fill={OK} opacity={slotLit(k)} />}
              <text x={p.c} y={py + 170 + 50} textAnchor="middle" fontSize={40} fontWeight={800} fill={slotLit(k) > 0.5 ? '#fff' : C.muted} fontFamily={NUNITO}>{k + 1}</text>
            </g>
          ))}
        </g>
      </Stage>
      <Say x={960} y={215} size={52} color={C.violet} start={t(3, 0.7)} end={t(4, 0.05)}>always two pairs</Say>
      <Say x={mx - 480} y={715} w={200} size={52} align="left" color={C.ink} start={t(3, 0.35)} end={t(4, 0.05)}>2 + 2</Say>
      <Say x={1000} y={715} w={60} size={52} align="left" color={C.ink} start={t(3, 0.5)} end={t(4, 0.05)}>4</Say>
      <Say x={960} y={560} size={52} color={C.ink} start={t(4, 0.55)} end={t(5, 0.0)}>5 pieces: 2 dominoes + 3 empty</Say>
      <TexAt x={330} y={585} tex={'\\dfrac{5 \\times 4}{2}'} size={78} start={t(5, 0.3)} />
      <Pillbox x={640} y={620} start={t(5, 0.78)} end={t(6, 0)} bg={C.violet} size={40}>order doesn't matter</Pillbox>
      <TexAt x={620} y={610} tex="= 10" size={78} start={t(6, 0.05)} />
      <Tick x={830} y={622} start={t(6, 0.12)} />
      <TexAt x={1000} y={615} tex={'10 \\times 24 = 240'} size={74} start={t(6, 0.62)} color={OK} />
      <Tick x={1580} y={628} start={t(6, 0.75)} />
      <Chime at={t(6, 0.92)} />
      <Card x={780} y={150} w={1040} start={t(7, 0.45)} color={OK} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center', padding: '14px 20px' }}>
        Same pieces every time → line up the pieces
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TINTS = ['#bcd4ff', '#ffe0a8', '#d9cffc', '#bff0dc', '#ffc9c9'];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const g: G = { x0: 288, y: 330, s: 1 };
  const hlw = (i: number) => {
    const r: Record<number, [number, number]> = { 4: [t(0, 0), t(4, 0)], 1: [t(4, 0), t(7, 0)], 3: [t(7, 0), t(9, 0)], 0: [t(9, 0), t(12, 0)] };
    const w = r[i];
    return w ? W(w[0], w[1], f, 10) : 0;
  };
  // E: friends drop in
  const seats = [1, 5, 3, 6];
  const L = ['P', 'Q', 'R', 'T'];
  const ts = [0.25, 0.5, 0.7, 0.88].map((p) => t(0, p));
  const eOn = W(0, t(2, 0), f);
  // panels (L3 / L4)
  const pan = W(t(2, 0), t(4, 0), f);
  const panB = ease(f, t(2, 0), 14) * (1 - ease(f, t(4, 0), 14));
  void panB;
  const pan2 = W(t(2, 0), t(4, 0), f);
  void pan2;
  const showPan = ease(f, t(2, 0), 14) * (1 - ease(f, t(4, 0), 14));
  const showPanLong = ease(f, t(2, 0), 14) * (1 - ease(f, t(4, 0), 14));
  void showPanLong;
  const panOp = showPan;
  void pan;
  // B: ghost group-of-four brackets
  const g2: G = { x0: 288, y: 300, s: 1 };
  const bOn = W(t(4, 0), t(7, 0), f);
  const chipX = (k: number) => 170 + k * 440;
  // sol of lines 8..9
  const dOn = W(t(7, 0), t(8, 0), f);
  const swapOn = W(t(8, 0), t(9, 0), f);
  // A: pieces
  const aOn = W(t(9, 0), t(12, 0), f);
  const kinds: ('D' | 'E')[] = ['E', 'D', 'E', 'D', 'E'];
  const ps = pieceXs(kinds);
  const shuffle = ease(f, t(9, 0.45), 28);
  const order = [2, 4, 0, 3, 1]; // positions after the shuffle
  const pyA = 430;
  return (
    <Bg>
      <Stage>
        {/* line 1-2: no checking */}
        <g opacity={eOn}>
          <ChairRow g={g} />
          {L.map((l, k) => {
            const m = ease(f, ts[k], 14);
            return <FriendOn key={l} g={g} i={seats[k]} L={l} op={m} />;
          })}
        </g>
        {/* panels */}
        <g opacity={panOp}>
          <rect x={150} y={290} width={720} height={500} rx={28} fill="#fff" stroke={OK} strokeWidth={ease(f, t(3, 0.2), 10) > 0.5 ? 4 : 6} />
          <rect x={1050} y={290} width={720} height={500} rx={28} fill="#fff" stroke={ease(f, t(3, 0), 14) > 0.5 ? OK : RED} strokeWidth={ease(f, t(3, 0), 14) > 0.5 ? 12 : 5} />
          <text x={510} y={345} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.ink} fontFamily={NUNITO}>everyone has a neighbor</text>
          <text x={1410} y={345} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.ink} fontFamily={NUNITO}>someone alone</text>
          <MiniRow x={200} y={410} sq={66} gap={8} cells={['P', 'Q', null, null, null, 'R', 'T']} links={[0, 5]} />
          <MiniRow x={1100} y={410} sq={66} gap={8} cells={['P', null, 'Q', 'R', 'T', null, null]} links={[2, 3]} ring={0} />
        </g>
      </Stage>
      {/* B / D / A scenes use their own stage */}
      <Stage>
        <g opacity={bOn}>
          <ChairRow g={g2} flash={{ 6: 0 }} />
          {[0, 1, 2].map((k) => (
            <Chip key={k} x={chipX(k)} y={615} set={[k, k + 1, k + 2, k + 3]} sq={46} gap={6} op={ease(f, t(4, 0.35 + k * 0.12), 10)} />
          ))}
          <Group g={g2} i={Math.min(2, Math.floor(ease(f, t(4, 0.3), 40) * 3))} k={4} op={ease(f, t(4, 0.3), 8) * (1 - ease(f, t(6, 0), 8))} />
          <Chip x={chipX(3)} y={615} set={[3, 4, 5, 6]} sq={46} gap={6} op={ease(f, t(6, 0.25), 10)} color={OK} />
          <Group g={g2} i={3} k={4} color={OK} op={ease(f, t(6, 0.15), 10)} />
          {/* counter under the start chairs 1..4 */}
          {[0, 1, 2, 3].map((k) => (
            <circle key={k} cx={cx(g2, k)} cy={g2.y + 170 + 30} r={30} fill="none" stroke={OK} strokeWidth={6} opacity={ease(f, t(6, 0.35 + k * 0.1), 8)} />
          ))}
        </g>
        <g opacity={dOn + swapOn}>
          {[0, 1, 2, 3].map((k) => <Chip key={'a' + k} x={150 + (k % 2) * 330} y={360 + Math.floor(k / 2) * 90} set={[k, k + 1, k + 2, k + 3]} sq={36} gap={5} op={dOn} strike={ease(f, t(7, 0.3 + k * 0.08), 8)} />)}
          {([[0, 1, 3, 4], [0, 1, 4, 5], [0, 1, 5, 6], [1, 2, 4, 5], [1, 2, 5, 6], [2, 3, 5, 6]] as number[][]).map((s, k) => (
            <Chip key={'b' + k} x={900 + (k % 2) * 430} y={360 + Math.floor(k / 2) * 90} set={s} sq={36} gap={5} op={dOn} />
          ))}
          <g opacity={swapOn}>
            <g transform="translate(0 0)">
              {/* P Q | R T <-> R T | P Q */}
              <MiniRow x={500} y={560} sq={70} gap={8} cells={['P', 'Q', null, 'R', 'T']} />
              <text x={960} y={612} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.violet} fontFamily={NUNITO}>↔</text>
              <MiniRow x={1060} y={560} sq={70} gap={8} cells={['R', 'T', null, 'P', 'Q']} />
            </g>
          </g>
        </g>
        <g opacity={aOn}>
          {ps.map((p, k) => {
            const pos = lerp(0, 0, 0);
            void pos;
            const xs = pieceXs(order.map((o) => kinds[o]));
            const to = xs[order.indexOf(k)];
            const swp = ease(f, t(11, 0.1), 24);
            const mate = k === 0 ? 2 : k === 2 ? 0 : -1;
            const x = mate >= 0 ? lerp(lerp(p.x, to.x, shuffle), lerp(ps[mate].x, xs[order.indexOf(mate)].x, shuffle), swp) : lerp(p.x, to.x, shuffle);
            const q = f >= t(11, 0.62);
            const settle = Math.sin(Math.PI * shuffle) * 0;
            return <Piece key={k} x={x} y={pyA + settle} kind={p.k} fill={TINTS[k]} q={q && p.k === 'D'} label={!(q && p.k === 'D')} />;
          })}
        </g>
      </Stage>
      <ChoiceRow x={110} y={150} show={(i) => at(scene, 0, 0.02 + i * 0.01)} hl={hlw} hlColor={(i) => (i === 2 ? OK : RED)} tone={(i) => (i === 2 ? undefined : RED)} />
      {/* line 1-2 */}
      {L.map((l, k) => (
        <Say key={l} x={cx(g, seats[k])} y={262} w={200} size={56} color={C.ink} start={ts[k]} end={t(2, 0)}>{['7', '6', '5', '4'][k]}</Say>
      ))}
      <Say x={960} y={560} size={50} color={RED} start={t(0, 0.4)} end={t(1, 0.3)}>no rule</Say>
      <TexAt x={960} y={650} center tex="7 \times 6 \times 5 \times 4 = 840" size={76} start={t(1, 0.3)} end={t(2, 0)} />
      {/* lines 3-4: hook answered */}
      <Say x={510} y={560} w={600} size={110} color={OK} weight={900} start={t(2, 0.5)} end={t(4, 0)}>240</Say>
      <TexAt x={1410} y={550} center tex="840 - 240 = 600" size={66} start={t(2, 0.55)} end={t(3, 0.1)} />
      <Say x={1410} y={490} w={600} size={130} color={RED} weight={900} start={t(3, 0.12)} end={t(4, 0)}>600</Say>
      <Say x={1410} y={650} w={600} size={52} color={RED} start={t(3, 0.35)} end={t(4, 0)}>someone alone</Say>
      <Say x={1410} y={225} w={600} size={0} start={0} end={1}>{''}</Say>
      <Pillbox x={1190} y={712} start={t(3, 0.6)} end={t(4, 0)} bg={RED} size={44}>Lonely wins!</Pillbox>
      {/* line 5-7: B */}
      <Say x={960} y={548} size={54} color={RED} start={t(4, 0.4)} end={t(5, 0)}>7 − 4 = 3</Say>
      <Say x={960} y={500} size={0} start={0} end={1}>{''}</Say>
      <TexAt x={288} y={680} tex="3 + 6 = 9" size={54} start={t(5, 0.1)} end={t(6, 0.1)} />
      <TexAt x={288} y={745} tex={'9 \\times 24 = 216'} size={54} start={t(5, 0.55)} end={t(6, 0.1)} />
      <Say x={960} y={536} size={58} color={OK} start={t(6, 0.6)} end={t(7, 0)}>4, not 3</Say>
      {/* line 8-9: D */}
      <Say x={330} y={285} w={500} size={44} color={C.muted} start={t(7, 0.3)} end={t(8, 0)}>skipped</Say>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <Say key={k} x={900 + (k % 2) * 430 + 300} y={346 + Math.floor(k / 2) * 90} w={120} size={44} color={C.violet} start={t(7, 0.55 + k * 0.05)} end={t(8, 0)} align="left">× 2</Say>
      ))}
      <TexAt x={288} y={330} tex="6 \times 2 \times 24 = 288" size={74} start={t(8, 0.1)} end={t(9, 0)} />
      <div style={{ position: 'absolute', left: 362, top: 384, width: 130, height: 9, background: RED, borderRadius: 4, opacity: W(t(8, 0.7), t(9, 0), f) }} />
      <div style={{ position: 'absolute', left: 712, top: 384, width: 240, height: 9, background: RED, borderRadius: 4, opacity: W(t(8, 0.85), t(9, 0), f) }} />
      <Say x={960} y={470} size={50} color={OK} start={t(8, 0.75)} end={t(9, 0)}>24 already swaps them</Say>
      {/* line 10-12: A */}
      <TexAt x={960} y={640} center tex="5 \times 4 \times 3 \times 2 \times 1 = 120" size={74} start={t(10, 0.3)} end={t(11, 0)} />
      <Say x={960} y={640} size={54} color={OK} start={t(11, 0.05)} end={t(12, 0)}>same chairs!</Say>
      <div style={{ position: 'absolute', left: 810, top: 335 }}>
        <svg width={300} height={70} viewBox="0 0 300 70" style={{ opacity: W(t(11, 0), t(12, 0), f) }}>
          <Chip x={0} y={8} set={[1, 2, 4, 5]} sq={34} gap={6} />
        </svg>
      </div>
      {/* line 13 */}
      <Card x={420} y={560} w={1080} start={t(12, 0.35)} color={OK} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.4 }}>
        <div>1. choose the chairs</div>
        <div>2. check the rule</div>
        <div>3. seat the people</div>
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g: G = { x0: rowX(8, 1), y: 470, s: 1 };
  return (
    <Bg>
      <Card x={110} y={140} w={1700} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '18px 30px' }}>
        Four friends sit in a row of <Mark on={at(scene, 0, 0.42)}>8 chairs</Mark>. Each friend must sit next to at least one of the other friends. How many seatings are possible?
      </Card>
      <Stage>
        <ChairRow g={g} n={8} />
      </Stage>
    </Bg>
  );
};

// ---------- variant answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const g: G = { x0: rowX(8, 1), y: 330, s: 1 };
  const kinds: ('D' | 'E')[] = ['E', 'D', 'E', 'E', 'D', 'E'];
  const ps = pieceXs(kinds, 14);
  const py = 300;
  const pOp = W(t(0, 0.45), t(2, 0), f);
  const lit = (k: number) => (k === 1 || k === 4 ? ease(f, t(1, 0.35), 10) : 0);
  const steps = [0.3, 0.45, 0.6, 0.72, 0.85].map((p) => t(2, p));
  let start = -1;
  steps.forEach((s, k) => {
    if (f >= s) start = k;
  });
  const l3 = W(t(2, 0), t(3, 0), f);
  const l4 = ease(f, t(3, 0), 12);
  const ch = (k: number) => 110 + k * 346;
  const pairRows: [number, number][] = [[0, 4], [1, 3], [2, 2], [3, 1]];
  return (
    <Bg>
      <Stage>
        <g opacity={pOp}>
          {ps.map((p, k) => <Piece key={k} x={p.x} y={py + (1 - ease(f, t(0, 0.45), 16)) * 30} kind={p.k} />)}
          {ps.map((p, k) => (
            <g key={'n' + k} opacity={ease(f, t(1, 0), 10)}>
              {lit(k) > 0 && <circle cx={p.c} cy={py + 206} r={30} fill={OK} opacity={lit(k)} />}
              <text x={p.c} y={py + 220} textAnchor="middle" fontSize={40} fontWeight={800} fill={lit(k) > 0.5 ? '#fff' : C.muted} fontFamily={NUNITO}>{k + 1}</text>
            </g>
          ))}
        </g>
        <g opacity={l3}>
          <ChairRow g={g} n={8} />
          {start >= 0 && <Group g={g} i={start} k={4} />}
          {start >= 0 && [0, 1, 2, 3].map((k) => <Dot key={k} g={g} i={start + k} />)}
          {[0, 1, 2, 3, 4].map((k) => <Chip key={k} x={80 + k * 365} y={620} n={8} set={[k, k + 1, k + 2, k + 3]} sq={36} gap={5} op={ease(f, steps[k] + 4, 10)} />)}
        </g>
        <g opacity={l4}>
          {pairRows.map(([k, n], r) => (
            <MiniRow key={r} x={300} y={180 + r * 78} sq={58} gap={6} cells={Array.from({ length: 8 }, (_, i) => (i === k || i === k + 1 ? '' : null)).map((c) => (c === '' ? ' ' : c))} op={ease(f, t(3, 0.1 + r * 0.14), 10)} />
          ))}
        </g>
      </Stage>
      <TexAt x={300} y={165} tex="8 - 4 = 4" size={64} start={t(0, 0.12)} end={t(1, 0)} />
      <Say x={960} y={535} size={52} color={C.ink} start={t(0, 0.7)} end={t(1, 0)}>6 pieces</Say>
      <TexAt x={330} y={600} tex={'\\dfrac{6 \\times 5}{2} = 15'} size={78} start={t(1, 0.3)} end={t(2, 0)} />
      <Say x={1010} y={640} w={600} size={52} align="left" color={OK} start={t(1, 0.7)} end={t(2, 0)}>15 sets of chairs</Say>
      <Pillbox x={1500} y={180} start={t(2, 0.88)} end={t(3, 0)} bg={OK} size={56}>5</Pillbox>
      {pairRows.map(([k, n], r) => (
        <Say key={r} x={820} y={176 + r * 78} w={200} size={52} align="left" color={C.violet} start={t(3, 0.1 + r * 0.14)}>{String(n)}</Say>
      ))}
      <TexAt x={300} y={520} tex="4 + 3 + 2 + 1 = 10" size={60} start={t(3, 0.62)} />
      <TexAt x={300} y={610} tex="5 + 10 = 15" size={60} start={t(3, 0.85)} />
      <Tick x={720} y={620} start={t(3, 0.92)} />
      <TexAt x={300} y={700} tex="15 \times 24 = " size={74} start={t(4, 0.05)} />
      <Say x={760} y={690} w={400} size={92} color={OK} weight={900} align="left" start={t(4, 0.58)}>360</Say>
      <Chime at={t(4, 0.97)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <Bg>
      <Card x={160} y={190} w={1600} start={t(0, 0.1)} color={OK} style={{ fontSize: 56, fontWeight: 800 }}>
        Everyone needs a neighbor → groups of 2 or more.
      </Card>
      <Stage>
        <g opacity={ease(f, t(0, 0.5), 14)}>
          <MiniRow x={160} y={375} sq={64} gap={8} cells={['P', 'Q', null, 'R', 'T', null, null]} links={[0, 3]} />
        </g>
      </Stage>
      <Card x={160} y={520} w={1600} start={t(1, 0.1)} color={C.violet} style={{ fontSize: 56, fontWeight: 800 }}>
        Count the chair sets for each shape, then × the ways to seat the people.
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Pull up a chair!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-groups': Sol1Groups,
  'sol1-four': Sol1Four,
  'sol1-pairs': Sol1Pairs,
  'sol1-people': Sol1People,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: seven chairs, four friends in two pairs, a lonely ghost with a red ring ----------
export const Thumb: React.FC = () => {
  const g: G = { x0: 288, y: 400, s: 1 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Nobody', 'sits', <span key="a" style={{ color: RED }}>alone?</span>]}>
      <svg viewBox="276 240 1368 340" style={{ width: 'calc(100% + 150px)', maxWidth: 'none', flex: 'none', transform: 'translateX(-65px)', height: '100%' }}>
        <ChairRow g={g} nums={0} />
        {[0, 1, 4, 5].map((i, k) => <FriendOn key={i} g={g} i={i} L={['P', 'Q', 'R', 'T'][k]} />)}
        <Link g={g} i={0} />
        <Link g={g} i={4} />
        <g opacity={0.9}>
          <FriendAt x={px(g, 3)} y={g.y - 150} L="?" tone="#9aa1ad" ring />
        </g>
      </svg>
    </ThumbFrame>
  );
};

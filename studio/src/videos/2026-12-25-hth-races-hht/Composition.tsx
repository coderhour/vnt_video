import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-hth-races-hht';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const OR = '#f59e0b'; // Ana / Mia
const PU = '#7b61ff'; // Ben / Leo
const GR = '#94a3b8'; // do-over
const GOLD = '#f7c948';
const TB = '#c3d0e0';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const win = (f: number, a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));

// ---------- coins and patterns ----------
type CO = { o?: number; ring?: string; dash?: boolean; sx?: number };
const Coin: React.FC<{ x: number; y: number; l: string; r?: number } & CO> = ({ x, y, l, r = 45, o = 1, ring, dash, sx = 1 }) => {
  if (o <= 0) return null;
  const h = l === 'H';
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${sx} 1)`}>
      {dash ? (
        <circle r={r} fill="none" stroke={GR} strokeWidth={5} strokeDasharray="10 8" />
      ) : (
        <circle r={r} fill={h ? GOLD : TB} stroke={h ? '#d9a514' : '#9aabc2'} strokeWidth={4} />
      )}
      <text fontSize={r * 1.15} fontWeight={900} fill={C.ink} opacity={dash ? 0.35 : 1} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>
        {l}
      </text>
      {ring && <circle r={r + 9} fill="none" stroke={ring} strokeWidth={7} />}
    </g>
  );
};
const Coins: React.FC<{ cx: number; y: number; ls: string; r?: number; pitch?: number; each?: (i: number) => CO; o?: number }> = ({ cx, y, ls, r = 45, pitch = r * 2.3, each, o = 1 }) => (
  <g opacity={o}>
    {[...ls].map((l, i) => (
      <Coin key={i} x={cx + (i - (ls.length - 1) / 2) * pitch} y={y} l={l} r={r} {...(each?.(i) ?? {})} />
    ))}
  </g>
);
const Face: React.FC<{ x: number; y: number; r: number; color: string }> = ({ x, y, r, color }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={color} />
    <circle cx={x - r * 0.33} cy={y - r * 0.15} r={r * 0.12} fill="#fff" />
    <circle cx={x + r * 0.33} cy={y - r * 0.15} r={r * 0.12} fill="#fff" />
    <path d={`M${x - r * 0.4} ${y + r * 0.25} Q${x} ${y + r * 0.72} ${x + r * 0.4} ${y + r * 0.25}`} stroke="#fff" strokeWidth={r * 0.12} fill="none" strokeLinecap="round" />
  </g>
);
const PatCard: React.FC<{ x: number; y: number; name: string; color: string; pat: string; r?: number; lit?: number; o?: number; each?: (i: number) => CO }> = ({ x, y, name, color, pat, r = 65, lit = 1, o = 1, each }) => {
  const pitch = r * 2.3;
  const cy = y + r * 0.95;
  const w = pitch * pat.length + r * 0.6;
  return (
    <g opacity={o * (0.4 + 0.6 * lit)}>
      <Face x={x} y={y - r * 2.85} r={r * 0.8} color={color} />
      <text x={x} y={y - r * 1.4} fontSize={Math.max(48, r * 0.86)} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>
        {name}
      </text>
      <rect x={x - w / 2} y={cy - r - 14} width={w} height={2 * r + 28} rx={24} fill="none" stroke={color} strokeWidth={6} opacity={lit} />
      <Coins cx={x} y={cy} ls={pat} r={r} pitch={pitch} each={each} />
    </g>
  );
};
const Pizza: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 130 L-95 -110 Q0 -150 95 -110 Z" fill="#fbd38d" stroke="#e0a040" strokeWidth={8} strokeLinejoin="round" />
    <path d="M-95 -110 Q0 -150 95 -110" fill="none" stroke="#d98a2b" strokeWidth={22} strokeLinecap="round" />
    <circle cx={-28} cy={-52} r={20} fill="#e76f51" />
    <circle cx={34} cy={-40} r={20} fill="#e76f51" />
    <circle cx={2} cy={22} r={20} fill="#e76f51" />
  </g>
);
/** Soft window around the last k of n coins in a row (centre cx, pitch). */
const Win: React.FC<{ cx: number; y: number; n: number; k: number; r: number; pitch: number; color: string; fill?: boolean; o?: number }> = ({ cx, y, n, k, r, pitch, color, fill, o = 1 }) => {
  const x1 = cx + ((n - k) - (n - 1) / 2) * pitch - r - 14;
  const x2 = cx + ((n - 1) - (n - 1) / 2) * pitch + r + 14;
  return <rect x={x1} y={y - r - 14} width={x2 - x1} height={2 * r + 28} rx={22} fill={fill ? color + '33' : 'none'} stroke={color} strokeWidth={7} opacity={o} />;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({ x, y, tex, start, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; color: string; start: number; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, color, start, size = 44, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '8px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

// ---------- the map (solution 1) ----------
const NH: [number, number] = [260, 440];
const NHH: [number, number] = [700, 230];
const NHT: [number, number] = [700, 620];
const OBEN: [number, number] = [1140, 230];
const OANA: [number, number] = [1140, 510];
const ODO: [number, number] = [1140, 740];
type P2 = [number, number];
const mk = (a: P2, b: P2) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const e: P2 = [b[0] - (dx / L) * 24, b[1] - (dy / L) * 24];
  return { d: `M${a[0]} ${a[1]} L${e[0]} ${e[1]}`, tip: b, ang: (Math.atan2(dy, dx) * 180) / Math.PI };
};
const EDG = {
  hh: mk([335, 412], [586, 262]),
  ht: mk([335, 470], [586, 598]),
  ben: mk([812, 230], [984, 230]),
  ana: mk([812, 596], [984, 530]),
  doo: mk([812, 644], [984, 722]),
  loop: { d: 'M655 172 C610 85 790 85 745 150', tip: [750, 172] as P2, ang: 95 },
  back: { d: 'M1140 792 V835 H260 V525', tip: [260, 502] as P2, ang: -90 },
};
type Ed = { d: string; tip: P2; ang: number };
const Arr: React.FC<{ e: Ed; prog: number; color?: string; w?: number }> = ({ e, prog, color = C.ink, w = 8 }) =>
  prog <= 0 ? null : (
    <g>
      <path d={e.d} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - prog} />
      {prog > 0.92 && <polygon points="0,0 -30,-16 -30,16" transform={`translate(${e.tip[0]} ${e.tip[1]}) rotate(${e.ang})`} fill={color} />}
    </g>
  );
const Node: React.FC<{ at: P2; ls: string; o?: number; color?: string }> = ({ at: [x, y], ls, o = 1, color = C.line }) => {
  if (o <= 0) return null;
  const w = ls.length * 92 + 34;
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - 55} width={w} height={110} rx={26} fill={C.card} stroke={color} strokeWidth={6} />
      <Coins cx={x} y={y} ls={ls} r={42} pitch={92} />
    </g>
  );
};
const Out: React.FC<{ at: P2; text: string; color: string; o?: number }> = ({ at: [x, y], text, color, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x - 150} y={y - 50} width={300} height={100} rx={26} fill={color} />
      <text x={x} y={y} fontSize={54} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>
        {text}
      </text>
    </g>
  );
const ELbl: React.FC<{ x: number; y: number; l: string; prog: number }> = ({ x, y, l, prog }) => {
  const o = Math.max(0, Math.min(1, (prog - 0.45) * 3));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', display: 'flex', alignItems: 'center', gap: 8, opacity: o, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 52, fontWeight: 900, color: l === 'H' ? '#b8860b' : '#5f7390' }}>{l}</span>
      <Tex tex="\dfrac12" size={52} />
    </div>
  );
};
type MP = {
  hh?: number; tBen?: number; loop?: number; ht?: number; toAna?: number; toDo?: number; back?: number;
  dimHH?: number; hlAna?: number; hlBack?: number; p?: number; hhTag?: number;
  s?: number; ox?: number; oy?: number; o?: number; backDim?: number; extra?: React.ReactNode; extraHtml?: React.ReactNode;
};
const MapFig: React.FC<MP> = ({ hh = 0, tBen = 0, loop = 0, ht = 0, toAna = 0, toDo = 0, back = 0, dimHH = 1, hlAna = 0, hlBack = 0, p = 1, hhTag = 0, s = 1, ox = 0, oy = 0, o = 1, backDim = 1, extra, extraHtml }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${ox}px,${oy}px) scale(${s})`, opacity: o }}>
    <Stage>
      {hlAna > 0 && (
        <g opacity={hlAna * 0.55}>
          <Arr e={EDG.ht} prog={1} color={OR} w={22} />
          <Arr e={EDG.ana} prog={1} color={OR} w={22} />
        </g>
      )}
      {hlBack > 0 && (
        <g opacity={hlBack * 0.55}>
          <Arr e={EDG.ht} prog={1} color={GR} w={22} />
          <Arr e={EDG.doo} prog={1} color={GR} w={22} />
          <Arr e={EDG.back} prog={1} color={GR} w={22} />
        </g>
      )}
      <Node at={NH} ls="H" color={OR} />
      <g opacity={dimHH}>
        <Node at={NHH} ls="HH" o={ease(hh * 30, 0, 12)} color={PU} />
        <Arr e={EDG.hh} prog={hh} />
        <Arr e={EDG.ben} prog={tBen} />
        <Out at={OBEN} text="Ben wins" color={PU} o={ease(tBen * 30, 24, 8)} />
        <Arr e={EDG.loop} prog={loop} />
      </g>
      <Node at={NHT} ls="HT" o={ease(ht * 30, 0, 12)} color={OR} />
      <Arr e={EDG.ht} prog={ht} />
      <Arr e={EDG.ana} prog={toAna} />
      <Out at={OANA} text="Ana wins" color={OR} o={ease(toAna * 30, 24, 8)} />
      <Arr e={EDG.doo} prog={toDo} />
      <Out at={ODO} text="do-over" color={GR} o={ease(toDo * 30, 24, 8)} />
      <g opacity={backDim}>
        <Arr e={EDG.back} prog={back} color={GR} w={9} />
      </g>
      {extra}
    </Stage>
    <div style={{ opacity: dimHH }}>
      <ELbl x={395} y={262} l="H" prog={hh} />
      <ELbl x={898} y={302} l="T" prog={tBen} />
      <ELbl x={865} y={95} l="H" prog={loop} />
    </div>
    <ELbl x={400} y={628} l="T" prog={ht} />
    <ELbl x={880} y={470} l="H" prog={toAna} />
    <ELbl x={845} y={745} l="T" prog={toDo} />
    {back > 0.5 && (
      <div style={{ position: 'absolute', left: 560, top: 797, transform: 'translate(-50%,-50%)', fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: Math.min(1, (back - 0.5) * 3) * backDim }}>
        wait for a new first H
      </div>
    )}
    {p > 0 && (
      <div style={{ position: 'absolute', left: NH[0], top: 330, transform: 'translate(-50%,-50%)', opacity: p }}>
        <Tex tex="p" size={72} color={OR} />
      </div>
    )}
    {hhTag > 0 && (
      <div style={{ position: 'absolute', left: 790, top: 450, transform: 'translate(-50%,-50%)', opacity: hhTag, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <div style={{ background: PU, color: '#fff', borderRadius: 999, padding: '8px 26px', fontSize: 44, fontWeight: 900 }}>Ben is sure to win</div>
        <div style={{ fontSize: 46, fontWeight: 900, color: OR, marginTop: 10 }}>Ana's chance: 0</div>
      </div>
    )}
    {extraHtml}
  </div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1a = ease(f, at(scene, 1, 0.05), 10);
  const l1b = ease(f, at(scene, 1, 0.5), 10);
  const th = ((f - 15) / 60) * 2 * Math.PI;
  const turning = f > 15 && f < 75;
  const c = turning ? Math.cos(th) : 1;
  const cy = 215 - (turning ? Math.sin(Math.PI * ((f - 15) / 60)) * 50 : 0);
  return (
    <>
      <Stage>
        <g opacity={ease(f, 0, 10)}>
          <PatCard x={480} y={420} name="Ana" color={OR} pat="HTH" lit={l1a} />
          <PatCard x={1440} y={420} name="Ben" color={PU} pat="HHT" lit={l1b} />
          <Pizza x={960} y={480} />
          <Coin x={960} y={cy} l={c >= 0 ? 'H' : 'T'} r={62} sx={Math.max(0.06, Math.abs(c))} />
        </g>
      </Stage>
      <Text x={960} y={655} w={900} size={72} weight={900} align="center" style={fadeUp(f, at(scene, 1, 0.45))}>
        Fair race?
      </Text>
    </>
  );
};

const CHOICES = ['\\dfrac14', '\\dfrac13', '\\dfrac38', '\\dfrac12', '\\dfrac23'];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1120, background: C.card, borderRadius: 32, padding: '36px 50px', fontSize: 46, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A fair coin is flipped <Mark on={at(scene, 0, 0.25)}>again and again</Mark>. <Mark on={at(scene, 1, 0.3)}>Ana wins if H, T, H</Mark> appears in a row before H, H, T does. <Mark on={at(scene, 2, 0.3)}>Ben wins if H, H, T</Mark> appears first.{' '}
        <Mark on={at(scene, 3, 0.2)}>What is the probability that Ana wins?</Mark>
      </div>
      <Choices x={100} y={690} start={() => 0} items={CHOICES.map((t) => <Tex key={t} tex={t} size={54} />)} />
      <Stage>
        <PatCard x={1580} y={330} name="Ana" color={OR} pat="HTH" r={42} lit={ease(f, at(scene, 1, 0.1), 10)} />
        <PatCard x={1580} y={640} name="Ben" color={PU} pat="HHT" r={42} lit={ease(f, at(scene, 2, 0.1), 10)} />
      </Stage>
    </>
  );
};

const FLIPS = 'THTTHHHT';
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = FLIPS.length;
  const land = (i: number) => at(scene, 2, 0.04 + i * 0.105);
  const count = range(n).filter((i) => f >= land(i)).length;
  const benWin = f >= land(n - 1) + 6;
  const L = 120;
  const X0 = 200;
  const cx = (i: number) => X0 + i * L;
  const wcx = X0 + ((n - 1) / 2) * L;
  return (
    <>
      <Stage>
        <PatCard x={480} y={300} name="Ana" color={OR} pat="HTH" r={42} />
        <PatCard x={1440} y={300} name="Ben" color={PU} pat="HHT" r={42} />
        <g opacity={ease(f, at(scene, 1, 0.1), 10)}>
          <Coin x={330} y={480} l="H" r={60} />
          <Coin x={760} y={480} l="T" r={60} />
        </g>
        <g opacity={ease(f, at(scene, 1, 0.4), 12)}>
          <path d="M150 700 H1800" stroke={C.line} strokeWidth={10} strokeLinecap="round" />
          <polygon points="1830,700 1800,684 1800,716" fill={C.line} />
        </g>
        {range(n).map((i) => {
          const p = ease(f, land(i), 8);
          return p <= 0 ? null : <Coin key={i} x={cx(i)} y={700 - (1 - p) * 40} l={FLIPS[i]} r={50} o={p} />;
        })}
        {count >= 3 && <Win cx={X0 + ((count - 1) / 2) * L - (count - 3) * 0 + 0} y={700} n={count} k={3} r={50} pitch={L} color={benWin ? PU : GR} fill={benWin} />}
      </Stage>
      <Text x={410} y={435} w={300} size={52} weight={800} style={fadeUp(f, at(scene, 1, 0.1))}>heads</Text>
      <Text x={840} y={435} w={300} size={52} weight={800} style={fadeUp(f, at(scene, 1, 0.1))}>tails</Text>
      <Text x={1130} y={595} w={700} size={56} weight={900} color={PU} style={{ opacity: benWin ? 1 : 0 }}>
        Ben wins this one
      </Text>
    </>
  );
};

const makePause = (seconds: number, q: string, a: [string, string, string], b: [string, string, string], choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <PatCard x={330} y={290} name={a[0]} color={OR} pat={a[1]} r={42} />
        <PatCard x={900} y={290} name={b[0]} color={PU} pat={b[1]} r={42} />
      </Stage>
      <Text x={80} y={500} w={1200} size={54} weight={800} style={fadeUp(f, 6)}>{q}</Text>
      {choices && <Choices x={80} y={640} start={() => 0} items={CHOICES.map((t) => <Tex key={t} tex={t} size={54} />)} />}
      <Countdown scene={scene} seconds={seconds} x={1560} y={520} tick={TICK} />
    </>
  );
};

const Sol1Start: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const p0 = 1 - ease(f, l1, 10);
  const fadeT = ease(f, at(scene, 1, 0.45), 12);
  const mv = ease(f, at(scene, 1, 0.6), 30);
  const hx = lerp(910, NH[0], mv);
  const hy = lerp(520, NH[1], mv);
  const hr = lerp(55, 42, mv);
  const lineO = ease(f, l1, 10) * (1 - ease(f, l2, 8));
  return (
    <>
      <Stage>
        <g opacity={p0}>
          <g opacity={ease(f, 0, 10)}>
            <text x={420} y={260} fontSize={56} fontWeight={900} fill={OR} textAnchor="end" dominantBaseline="central" fontFamily={NUNITO}>Ana</text>
            <text x={420} y={470} fontSize={56} fontWeight={900} fill={PU} textAnchor="end" dominantBaseline="central" fontFamily={NUNITO}>Ben</text>
            <Coins cx={680} y={260} ls="HTH" r={55} pitch={130} each={(i) => (i === 0 ? { ring: C.primary, o: 1 } : { o: 1 - 0.55 * ease(f, at(scene, 0, 0.4), 8) })} />
            <Coins cx={680} y={470} ls="HHT" r={55} pitch={130} each={(i) => (i === 0 ? { ring: C.primary, o: 1 } : { o: 1 - 0.55 * ease(f, at(scene, 0, 0.4), 8) })} />
          </g>
        </g>
        <g opacity={lineO}>
          {range(3).map((i) => (
            <Coin key={i} x={520 + i * 130} y={520} l="T" r={55} o={1 - fadeT} />
          ))}
        </g>
        {f >= l1 && f < l2 + 1 && <Coin x={hx} y={hy} l="H" r={hr} />}
        <Node at={NH} ls="H" color={OR} o={ease(f, at(scene, 1, 0.85), 10)} />
        {/* the very start vs the first-H box */}
        <g opacity={ease(f, at(scene, 2, 0.12), 12)}>
          <rect x={850} y={385} width={220} height={110} rx={26} fill={C.card} stroke={C.line} strokeWidth={6} />
          <text x={960} y={440} fontSize={52} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>start</text>
          <text x={610} y={440} fontSize={110} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>=</text>
        </g>
      </Stage>
      <Text x={1300} y={250} w={700} size={52} weight={900} color={C.primary} align="center" style={{ ...fadeUp(f, at(scene, 0, 0.45)), opacity: ease(f, at(scene, 0, 0.45), 10) * p0 }}>
        both start with H
      </Text>
      <div style={{ position: 'absolute', left: 960, top: 335, transform: 'translate(-50%,-50%)' }}>
        <div style={fadeUp(f, at(scene, 2, 0.12))}><Tex tex="p" size={72} color={OR} /></div>
      </div>
      <div style={{ position: 'absolute', left: NH[0], top: 330, transform: 'translate(-50%,-50%)' }}>
        <div style={fadeUp(f, at(scene, 2, 0.5))}><Tex tex="p" size={72} color={OR} /></div>
      </div>
      <Text x={960} y={525} w={700} size={48} weight={800} color={C.muted} align="center" style={fadeUp(f, at(scene, 2, 0.3))}>
        Ana's chance
      </Text>
    </>
  );
};

const HHs = ['HH', 'HHT', 'HHH', 'HHHHT'];
const Sol1HH: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const li = f < a(1) ? 0 : f < a(2) ? 1 : f < a(3) ? 2 : 3;
  const row = HHs[li];
  const RX = 1595;
  const RY = 470;
  const pitch = li === 3 ? 100 : 104;
  const r = 46;
  const n = row.length;
  return (
    <>
      <MapFig hh={ease(f, a(0, 0.05), 28)} tBen={ease(f, a(1, 0.3), 24)} loop={ease(f, a(2, 0.55), 24)} hhTag={ease(f, a(3, 0.5), 12)} />
      <Stage>
        <g key={li} opacity={ease(f, li === 0 ? a(0, 0.25) : a(li), 10)}>
          <Coins cx={RX} y={RY} ls={row} r={r} pitch={pitch} />
          {li === 0 && <Win cx={RX} y={RY} n={n} k={2} r={r} pitch={pitch} color={C.ink} />}
          {li === 1 && <Win cx={RX} y={RY} n={n} k={3} r={r} pitch={pitch} color={PU} fill />}
          {li === 2 && <Win cx={RX} y={RY} n={n} k={2} r={r} pitch={pitch} color={C.ink} />}
          {li === 3 && <Win cx={RX} y={RY} n={n} k={3} r={r} pitch={pitch} color={PU} fill />}
        </g>
      </Stage>
      <Text x={RX} y={325} w={500} size={44} weight={800} color={C.muted} align="center" style={fadeUp(f, a(0, 0.25))}>flips so far</Text>
      {li === 1 && (
        <Text x={RX} y={560} w={500} size={56} weight={900} color={PU} align="center" style={fadeUp(f, a(1, 0.5))}>
          Ben wins!
        </Text>
      )}
    </>
  );
};

const Sol1HT: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const li = f < a(1) ? 0 : f < a(2) ? 1 : f < a(3) ? 2 : 3;
  const RX = 1595;
  const RY = 310;
  const rowO = (1 - ease(f, a(3, 0.05), 10));
  const slotFill = ease(f, a(1, 0.1), 8);
  const third: CO & { l: string } =
    li === 0 ? { l: 'H', dash: true } : li === 1 ? { l: 'H', o: slotFill } : { l: 'T' };
  return (
    <>
      <MapFig
        hh={1} tBen={1} loop={1} dimHH={0.4}
        ht={ease(f, a(0, 0.05), 26)} toAna={ease(f, a(1, 0.1), 24)} toDo={ease(f, a(2, 0.15), 24)} back={ease(f, a(3, 0.15), 40)}
        extraHtml={
          <>
            <div style={{ position: 'absolute', left: 195, top: 700, transform: 'translate(-50%,-50%)', opacity: ease(f, a(3, 0.55), 10) }}>
              <Tex tex="p" size={72} color={OR} />
            </div>
          </>
        }
      />
      <Stage>
        <g opacity={ease(f, a(0, 0.3), 10) * rowO}>
          <Coin x={RX - 115} y={RY} l="H" r={46} />
          <Coin x={RX} y={RY} l="T" r={46} o={li >= 2 ? 1 : 1} />
          {li === 0 && <Coin x={RX + 115} y={RY} l="H" r={46} dash />}
          {li === 1 && <Coin x={RX + 115} y={RY} l="H" r={46} o={0.25 + 0.75 * slotFill} />}
          {li === 1 && <Win cx={RX} y={RY} n={3} k={3} r={46} pitch={115} color={OR} fill o={slotFill} />}
          {li >= 2 && <Coin x={RX + 115} y={RY} l="T" r={46} />}
          {li >= 2 && <rect x={RX - 115 - 60} y={RY - 60} width={350} height={120} rx={22} fill="rgba(255,255,255,0.55)" />}
        </g>
      </Stage>
      <Text x={RX} y={372} w={520} size={44} weight={800} color={C.muted} align="center" style={{ ...fadeUp(f, a(2, 0.3)), opacity: ease(f, a(2, 0.3), 10) * rowO }}>
        no H to build on
      </Text>
      <Eq x={1340} y={445} start={a(1, 0.55)} tex="\dfrac12 \times \dfrac12 = \dfrac14" />
      <Eq x={1340} y={690} start={a(4, 0.45)} tex="\dfrac12 \times \dfrac12 = \dfrac14" />
    </>
  );
};

const Pill2: React.FC<{ x: number; y: number; color: string; o: number; children: React.ReactNode }> = ({ x, y, color, o, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: 38, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );

const Sol1Eq: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const shrink = ease(f, 0, 22);
  const end5 = ease(f, a(5, 0.02), 12);
  const mv = ease(f, a(1, 0.05), 24);
  const L = 1 - end5;
  return (
    <>
      <MapFig
        hh={1} tBen={1} loop={1} ht={1} toAna={1} toDo={1} back={1} dimHH={0.45}
        s={lerp(1, 0.6, shrink)} ox={lerp(0, 10, shrink)} oy={lerp(0, 110, shrink)} o={L}
        hlAna={win(f, a(0, 0.15), a(0, 0.5))} hlBack={win(f, a(0, 0.5), a(1, 0))}
      />
      <div style={{ opacity: L }}>
        <Pill2 x={lerp(1020, 1020, mv)} y={lerp(150, 380, mv)} color={OR} o={ease(f, a(0, 0.2), 10)}>right away</Pill2>
        <Pill2 x={1325} y={lerp(240, 380, mv)} color={GR} o={ease(f, a(0, 0.55), 10)}>after a do-over</Pill2>
        <Eq x={880} y={170} start={a(1, 0.1)} size={64} tex="p = \dfrac14 + \dfrac14 \times p" />
        <Eq x={880} y={440} start={a(2, 0.1)} size={60} tex="4p = 1 + p" />
        <Eq x={880} y={535} start={a(3, 0.1)} size={60} tex="3p = 1" />
        <Eq x={880} y={640} start={a(4, 0.45)} size={68} color={C.green} tex="p = \dfrac13" />
        <Answer x={1700} y={620} value="B" start={a(4, 0.9)} chime={CHIME} />
      </div>
      <Stage>
        <g opacity={ease(f, a(5, 0.08), 12)}>
          <rect x={480} y={380} width={360} height={150} fill={OR} />
          <rect x={840} y={380} width={360} height={150} fill={PU} />
          <rect x={1200} y={380} width={360} height={150} fill={PU} />
          <path d="M840 380 V530 M1200 380 V530" stroke="#fff" strokeWidth={8} />
          <rect x={480} y={380} width={1080} height={150} rx={6} fill="none" stroke={C.ink} strokeWidth={6} />
        </g>
      </Stage>
      <Text x={660} y={300} w={400} size={60} weight={900} color={OR} align="center" style={fadeUp(f, a(5, 0.12))}>Ana</Text>
      <Text x={1200} y={300} w={400} size={60} weight={900} color={PU} align="center" style={fadeUp(f, a(5, 0.3))}>Ben</Text>
      <Eq x={620} y={570} start={a(5, 0.15)} size={80} color={OR} tex="\dfrac13" />
      <Eq x={1160} y={570} start={a(5, 0.35)} size={80} color={PU} tex="\dfrac23" />
    </>
  );
};

// ---------- solution 2 ----------
const CX = [290, 737, 1183, 1630];
const PAIRS = ['HH', 'HT', 'TH', 'TT'];
const FourCards: React.FC<{ land: number[]; litAt: number; benAt: number; anaAt: number; doAt: number; coverAt?: number; pulseAt?: number }> = ({ land, litAt, benAt, anaAt, doAt, coverAt, pulseAt }) => {
  const f = useCurrentFrame();
  const lit = ease(f, litAt, 10);
  const pulse = pulseAt === undefined ? 0 : ease(f, pulseAt, 10) * (0.6 + 0.4 * Math.sin((f - pulseAt) / 5));
  return (
    <>
      <Stage>
        {CX.map((x, i) => {
          const p = ease(f, land[i], 12);
          if (p <= 0) return null;
          const strip = i < 2 ? { at: benAt, c: PU, t: 'Ben' } : i === 2 ? { at: anaAt, c: OR, t: 'Ana' } : { at: doAt, c: GR, t: 'do-over' };
          const so = ease(f, strip.at, 10);
          return (
            <g key={i} opacity={p} transform={`translate(0 ${(1 - p) * -40})`}>
              <rect x={x - 190} y={170} width={380} height={470} rx={30} fill={C.card} stroke={C.line} strokeWidth={6} />
              {i === 2 && pulse > 0 && <rect x={x - 198} y={162} width={396} height={486} rx={34} fill="none" stroke={OR} strokeWidth={6 + 10 * pulse} opacity={0.5 + 0.5 * pulse} />}
              <Coins cx={x} y={440} ls={'H' + PAIRS[i]} r={45} pitch={105} each={(k) => (k === 0 ? { o: 0.3 + 0.7 * lit } : {})} />
              {i < 2 && <rect x={x - 105 - 60} y={440 - 59} width={105 + 120} height={118} rx={22} fill="none" stroke={C.ink} strokeWidth={6} opacity={ease(f, benAt - 12, 8)} />}
              <rect x={x - 160} y={540} width={320} height={74} rx={37} fill={so > 0 ? strip.c : C.card} opacity={1} stroke={C.line} strokeWidth={so > 0 ? 0 : 4} />
              {so > 0 && (
                <text x={x} y={577} fontSize={50} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" opacity={so} fontFamily={NUNITO}>
                  {strip.t}
                </text>
              )}
              {i === 3 && coverAt !== undefined && (
                <g opacity={ease(f, coverAt, 12)}>
                  <rect x={x - 190} y={170} width={380} height={470} rx={30} fill="#e9edf3" opacity={0.98} />
                  <text x={x} y={430} fontSize={56} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>covered</text>
                </g>
              )}
            </g>
          );
        })}
      </Stage>
      {CX.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: 285, transform: 'translate(-50%,-50%)', opacity: ease(f, land[i] + 6, 10) * (i === 3 && coverAt !== undefined ? 1 - ease(f, coverAt, 12) : 1) }}>
          <Tex tex="\dfrac14" size={60} />
        </div>
      ))}
    </>
  );
};

const Sol2Cards: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const l1 = a(1, 0.1);
  return (
    <>
      <Stage>
        <g opacity={ease(f, 8, 10) * (1 - ease(f, l1, 10))}>
          <Coin x={820} y={420} l="H" r={65} />
          <Coin x={960} y={420} l="?" r={65} dash />
          <Coin x={1100} y={420} l="?" r={65} dash />
        </g>
      </Stage>
      <Text x={960} y={250} w={900} size={52} weight={800} color={C.muted} align="center" style={{ ...fadeUp(f, 12), opacity: ease(f, 12, 10) * (1 - ease(f, l1, 10)) }}>
        the next two flips
      </Text>
      <FourCards land={[a(1, 0.2), a(1, 0.38), a(1, 0.58), a(1, 0.76)]} litAt={a(2, 0.05)} benAt={a(2, 0.45)} anaAt={a(3, 0.05)} doAt={a(3, 0.55)} />
      <Tag x={CX[0]} y={690} color={PU} start={a(2, 0.55)} size={40}>wins at the next T</Tag>
    </>
  );
};

const Sol2Shares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const gridO = 1 - ease(f, a(3, 0), 10);
  const sq = range(64).map((k) => {
    const r = Math.floor(k / 8);
    const c = k % 8;
    const stages: [number, string][] = [];
    if (r < 4) stages.push([a(0, 0.35), PU]);
    else if (r < 6) stages.push([a(0, 0.68), OR]);
    else {
      stages.push([a(1, 0.05), GR]);
      if (r === 6) stages.push([a(1, 0.5), PU]);
      else if (c < 4) stages.push([a(1, 0.55), OR]);
    }
    return { r, c, k, stages };
  });
  return (
    <>
      <Stage>
        <g opacity={gridO}>
          {sq.map(({ r, c, k, stages }) => {
            const o0 = ease(f, a(0, 0.02) + (k % 8) * 1 + r * 2, 8);
            return (
              <g key={k} opacity={o0}>
                <rect x={160 + c * 72} y={190 + r * 72} width={64} height={64} rx={8} fill="#e3e6ee" />
                {stages.map(([s, col], j) => (
                  <rect key={j} x={160 + c * 72} y={190 + r * 72} width={64} height={64} rx={8} fill={col} opacity={ease(f, s, 8)} />
                ))}
              </g>
            );
          })}
        </g>
      </Stage>
      <div style={{ opacity: gridO }}>
        <Text x={860} y={270} w={360} size={56} weight={900} color={PU} style={fadeUp(f, a(0, 0.4))}>Ben 32</Text>
        <Text x={860} y={500} w={360} size={56} weight={900} color={OR} style={fadeUp(f, a(0, 0.72))}>Ana 16</Text>
        <Text x={860} y={650} w={360} size={56} weight={900} color={GR} style={fadeUp(f, a(1, 0.1))}>do-over 16</Text>
        <Text x={1250} y={545} w={500} size={40} weight={800} color={C.muted} style={fadeUp(f, a(1, 0.5))}>of the 16 do-overs:</Text>
        <Text x={1250} y={595} w={400} size={50} weight={900} color={PU} style={fadeUp(f, a(1, 0.58))}>8 Ben</Text>
        <Text x={1250} y={655} w={400} size={50} weight={900} color={OR} style={fadeUp(f, a(1, 0.7))}>4 Ana</Text>
        <Text x={1250} y={715} w={400} size={50} weight={900} color={GR} style={fadeUp(f, a(1, 0.82))}>4 replay</Text>
        <Eq x={1250} y={170} start={a(2, 0.15)} size={60} tex="32 : 16" />
        <Pill2 x={1660} y={205} color={PU} o={ease(f, a(2, 0.25), 10)}>2 for 1</Pill2>
        <Eq x={1250} y={290} start={a(2, 0.55)} size={60} tex="8 : 4" />
        <Pill2 x={1660} y={325} color={PU} o={ease(f, a(2, 0.65), 10)}>2 for 1</Pill2>
      </div>
      <FourCards land={[a(3, 0.02), a(3, 0.04), a(3, 0.06), a(3, 0.08)]} litAt={a(3, 0)} benAt={a(3, 0)} anaAt={a(3, 0)} doAt={a(3, 0)} coverAt={a(3, 0.35)} pulseAt={a(4, 0)} />
      <div style={{ opacity: ease(f, a(5, 0.02), 10) < 1 ? 1 - ease(f, a(5, 0), 10) : 0 }}>
        <Check x={560} y={695} start={a(4, 0.3)}>
          Ana's chance <Tex tex="\dfrac13" size={72} />
        </Check>
      </div>
      <Sequence from={a(4, 0.92)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Icons f={f} a1={a(5, 0.05)} a2={a(5, 0.5)} show={ease(f, a(5, 0), 10)} />
    </>
  );
};

const Icons: React.FC<{ f: number; a1: number; a2: number; show: number }> = ({ f, a1, a2, show }) =>
  show <= 0 ? null : (
    <>
      <div style={{ position: 'absolute', inset: 0, background: C.bg, opacity: show }} />
      <Stage>
        <g opacity={ease(f, a1, 10)}>
          {range(4).map((i) => (
            <rect key={i} x={380 + i * 70} y={340} width={56} height={90} rx={10} fill={i === 3 ? '#e9edf3' : C.card} stroke={i === 3 ? C.line : OR} strokeWidth={6} />
          ))}
        </g>
      </Stage>
      <Text x={520} y={470} w={500} size={64} weight={900} align="center" style={fadeUp(f, a1)}>cards</Text>
      <Text x={520} y={560} w={500} size={44} weight={700} color={C.muted} align="center" style={fadeUp(f, a1 + 6)}>every do-over goes back to the same spot</Text>
      <div style={{ position: 'absolute', left: 1400, top: 360, transform: 'translate(-50%,-50%)' }}>
        <div style={fadeUp(f, a2)}><Tex tex="p = \dfrac14 + \dfrac14 \times p" size={52} /></div>
      </div>
      <Text x={1400 - 250} y={470} w={500} size={64} weight={900} align="center" style={fadeUp(f, a2)}>equations</Text>
      <Text x={1400 - 250} y={560} w={500} size={44} weight={700} color={C.muted} align="center" style={fadeUp(f, a2 + 6)}>when it doesn't</Text>
    </>
  );

// ---------- traps ----------
const TrapCard: React.FC<{ o: number; letter: string; tex: string; children?: React.ReactNode }> = ({ o, letter, tex, children }) =>
  o <= 0 ? null : (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 620, top: 120, width: 1260, height: 670, background: C.card, border: `6px solid ${C.red}`, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <div style={{ position: 'absolute', left: 660, top: 176, background: C.red, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 900 }}>Choice {letter}</div>
      <div style={{ position: 'absolute', left: 970, top: 215, transform: 'translateY(-50%)' }}>
        <Tex tex={tex} size={56} color={C.red} />
      </div>
      {children}
    </div>
  );

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const oD = win(f, 0, a(2, 0) - 4);
  const oA = win(f, a(2, 0), a(3, 0) - 4);
  const oC = win(f, a(3, 0), a(5, 0) - 4);
  const oE = ease(f, a(5, 0), 10);
  const crossO = ease(f, a(2, 0.3), 10) * (1 - ease(f, a(3, 0), 8));
  const t5050 = ease(f, a(3, 0.5), 10);
  const struck = ease(f, a(4, 0.45), 10);
  const backHl = ease(f, a(4, 0.5), 10);
  const glow = ease(f, a(5, 0.3), 10) * (0.6 + 0.4 * Math.sin(f / 5));
  return (
    <>
      <MapFig
        hh={1} tBen={1} loop={1} ht={1} toAna={1} toDo={1} back={1} s={0.42} ox={20} oy={150}
        backDim={1 - 0.7 * crossO} hlBack={backHl * 0.7}
        extra={
          <>
            <g opacity={crossO}>
              <path d="M1000 700 L1280 780 M1280 700 L1000 780" stroke={C.red} strokeWidth={18} strokeLinecap="round" />
            </g>
            {t5050 > 0 && (
              <g opacity={t5050}>
                <text x={1140} y={660} fontSize={66} fontWeight={900} fill={C.red} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>50–50?</text>
                <path d="M1000 660 H1280" stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={struck} />
              </g>
            )}
          </>
        }
      />
      {/* D */}
      <TrapCard o={oD} letter="D" tex="\dfrac12">
        <div style={{ opacity: oD }}>
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <g opacity={1 - ease(f, a(1, 0), 8)}>
            <text x={690} y={345} fontSize={52} fontWeight={900} fill={OR} dominantBaseline="central" fontFamily={NUNITO} opacity={ease(f, a(0, 0.3), 10)}>Ana</text>
            <Coins cx={990} y={345} ls="HTH" r={42} pitch={92} o={ease(f, a(0, 0.3), 10)} />
            <text x={690} y={510} fontSize={52} fontWeight={900} fill={PU} dominantBaseline="central" fontFamily={NUNITO} opacity={ease(f, a(0, 0.55), 10)}>Ben</text>
            <Coins cx={990} y={510} ls="HHT" r={42} pitch={92} o={ease(f, a(0, 0.55), 10)} />
            </g>
            <g opacity={ease(f, a(1, 0.1), 10)}>
              <Coins cx={800} y={400} ls="HH" r={42} pitch={92} />
            </g>
            <g opacity={ease(f, a(1, 0.55), 10)}>
              <Coins cx={800} y={560} ls="HT" r={42} pitch={92} />
            </g>
          </svg>
          <Eq x={1180} y={290} start={a(0, 0.35)} out={a(1, 0)} size={52} tex="\dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac18" />
          <Eq x={1180} y={455} start={a(0, 0.6)} out={a(1, 0)} size={52} tex="\dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac18" />
          <Text x={930} y={400} w={900} size={50} weight={900} color={PU} style={fadeUp(f, a(1, 0.15))}>→ only Ben can win</Text>
          <Text x={930} y={560} w={900} size={50} weight={900} color={OR} style={fadeUp(f, a(1, 0.6))}>→ Ana wins, or a do-over</Text>
          <Text x={930} y={620} w={900} size={40} weight={700} color={C.muted} style={fadeUp(f, a(1, 0.75))}>(and then she might still lose)</Text>
        </div>
      </TrapCard>
      {/* A */}
      <TrapCard o={oA} letter="A" tex="\dfrac14">
        <Eq x={680} y={330} start={a(2, 0.25)} size={72} tex="p = \dfrac14 + \dfrac14 \times p" out={a(2, 0.55)} />
        <Eq x={680} y={330} start={a(2, 0.55)} size={72} tex="p = \dfrac14 + \cancel{\dfrac14 \times p}" />
        <Text x={680} y={540} w={1100} size={52} weight={900} color={C.red} style={fadeUp(f, a(2, 0.6))}>no do-overs: she can win later!</Text>
      </TrapCard>
      {/* C */}
      <TrapCard o={oC} letter="C" tex="\dfrac38">
        <Pill2 x={820} y={340} color={GR} o={ease(f, a(3, 0.3), 10)}>do-over</Pill2>
        <Text x={970} y={305} w={700} size={60} weight={900} color={C.red} style={fadeUp(f, a(3, 0.5))}>
          <span style={{ position: 'relative' }}>
            50–50?
            <span style={{ position: 'absolute', left: 0, right: 0, top: '52%', height: 8, background: C.red, borderRadius: 4, opacity: struck }} />
          </span>
        </Text>
        <Eq x={680} y={440} start={a(4, 0.08)} size={64} tex="\dfrac14 + \dfrac12 \times \dfrac14 = \dfrac38" />
        <Text x={680} y={620} w={1100} size={50} weight={900} color={C.muted} style={fadeUp(f, a(4, 0.6))}>a do-over is the same unfair race again</Text>
      </TrapCard>
      {/* E */}
      <TrapCard o={oE} letter="E" tex="\dfrac23">
        <Stage>
          <rect x={700} y={400} width={300} height={130} fill={OR} />
          <rect x={1000} y={400} width={300} height={130} fill={PU} opacity={0.75 + 0.25 * glow} />
          <rect x={1300} y={400} width={300} height={130} fill={PU} opacity={0.75 + 0.25 * glow} />
          <path d="M1000 400 V530 M1300 400 V530" stroke="#fff" strokeWidth={8} />
          <rect x={1000 - 6 * glow} y={400 - 6 * glow} width={600 + 12 * glow} height={130 + 12 * glow} rx={6} fill="none" stroke={PU} strokeWidth={8} opacity={glow} />
        </Stage>
        <Text x={850} y={330} w={400} size={52} weight={900} color={OR} align="center" style={fadeUp(f, a(5, 0.5))}>Ana's chance</Text>
        <Text x={1300} y={550} w={600} size={56} weight={900} color={PU} align="center" style={fadeUp(f, a(5, 0.3))}>Ben's chance</Text>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VQ = 'A fair coin is flipped again and again. Mia wins if H, T, T, H comes up in a row first. Leo wins if H, H, T comes up in a row first. What is the probability that Mia wins?';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1100, background: C.card, borderRadius: 32, padding: '36px 50px', fontSize: 46, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A fair coin is flipped again and again. <Mark on={at(scene, 0, 0.3)}>Mia wins if H, T, T, H</Mark> comes up in a row first. <Mark on={at(scene, 1, 0.3)}>Leo wins if H, H, T</Mark> comes up in a row first.{' '}
        <Mark on={at(scene, 2, 0.2)}>What is the probability that Mia wins?</Mark>
      </div>
      <Stage>
        <PatCard x={1580} y={360} name="Mia" color={OR} pat="HTTH" r={42} lit={ease(f, at(scene, 0, 0.3), 10)} />
        <PatCard x={1580} y={650} name="Leo" color={PU} pat="HHT" r={42} lit={ease(f, at(scene, 1, 0.3), 10)} />
      </Stage>
      <span style={{ display: 'none' }}>{VQ}</span>
    </>
  );
};

const RY = [180, 365, 525, 670];
const RS = ['HH', 'HTTH', 'HTH', 'HTTT'];
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const st = [a(0, 0.35), a(1, 0.2), a(2, 0.15), a(3, 0.1)];
  const rowFade = [1, 1, 1 - ease(f, a(3, 0.75), 10), 1 - ease(f, a(3, 0.75), 10)];
  const blk = (i: number) => (i < 4 ? a(4, 0.35 + i * 0.1) : a(4, 0.78));
  return (
    <>
      <Stage>
        {RS.map((ls, i) => {
          const o = ease(f, st[i] - 12, 10) * rowFade[i];
          const cx = 170 + ((ls.length - 1) / 2) * 100;
          return (
            <g key={i}>
              <Coins cx={cx} y={RY[i]} ls={ls} r={42} pitch={100} o={o} each={(k) => (k === 0 ? { o: 0.3 } : i === 2 && k === 2 ? { ring: C.primary } : {})} />
            </g>
          );
        })}
        {range(5).map((i) => {
          const p = ease(f, blk(i), 10);
          const cnt = ease(f, a(5, 0.1 + i * 0.12), 8);
          return (
            p > 0 && (
              <g key={i} opacity={p}>
                <rect x={170 + i * 116} y={680} width={100} height={90} rx={14} fill={i < 4 ? PU : OR} />
                <text x={170 + i * 116 + 50} y={726} fontSize={56} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" opacity={cnt} fontFamily={NUNITO}>
                  {i + 1}
                </text>
              </g>
            )
          );
        })}
      </Stage>
      <Pill2 x={880} y={RY[0]} color={PU} o={ease(f, st[0], 10)}>Leo</Pill2>
      <Eq x={980} y={RY[0] - 55} start={st[0]} size={56} tex="\dfrac12" />
      <Pill2 x={880} y={RY[1]} color={OR} o={ease(f, st[1], 10)}>Mia</Pill2>
      <Eq x={980} y={RY[1] - 55} start={st[1]} size={56} tex="\dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac18" />
      <Pill2 x={880} y={RY[2]} color={GR} o={ease(f, st[2], 10) * rowFade[2]}>do-over</Pill2>
      <Pill2 x={880} y={RY[3]} color={GR} o={ease(f, st[3], 10) * rowFade[3]}>do-over</Pill2>
      <Text x={170 + 100 - 60} y={RY[2] + 52} w={340} size={38} weight={800} color={C.primary} style={{ ...fadeUp(f, st[2] + 10), opacity: ease(f, st[2] + 10, 10) * rowFade[2] }}>new first H</Text>
      <Eq x={170} y={485} start={a(4, 0.05)} size={52} tex="\dfrac12 = \dfrac48" />
      <Text x={170} y={785} w={470} size={44} weight={900} color={PU} style={fadeUp(f, a(4, 0.5))}>Leo: 4 shares</Text>
      <Text x={690} y={785} w={300} size={44} weight={900} color={OR} style={fadeUp(f, a(4, 0.8))}>Mia: 1</Text>
      <Check x={820} y={635} start={a(5, 0.5)}>
        Mia's chance <Tex tex="\dfrac15" size={72} />
      </Check>
      <Sequence from={a(5, 0.92)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---------- recap ----------
const LONG = 'TTHTTHTTTHTTHH';
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const dimIt = ease(f, a(0, 0.5), 14);
  const lineO = 1 - ease(f, a(1, 0), 10);
  const cardsO = ease(f, a(1, 0), 10) * (1 - ease(f, a(2, 0), 10));
  const finO = ease(f, a(2, 0.05), 10);
  const slide = ease(f, a(2, 0.35), 30);
  return (
    <>
      <Stage>
        <g opacity={lineO}>
          <Coins cx={960} y={400} ls={LONG} r={45} pitch={116} each={(i) => ({ o: i >= LONG.length - 2 ? 1 : 1 - 0.88 * dimIt })} />
          <Win cx={960} y={400} n={LONG.length} k={2} r={45} pitch={116} color={C.ink} o={dimIt} />
        </g>
        <g opacity={finO}>
          <PatCard x={480} y={420} name="Ana" color={OR} pat="HTH" lit={0.7} />
          <PatCard x={1440} y={420} name="Ben" color={PU} pat="HHT" lit={1} />
          <Pizza x={lerp(960, 1440, slide)} y={lerp(480, 715, slide)} s={lerp(1, 0.55, slide)} />
        </g>
      </Stage>
      <div style={{ opacity: cardsO }}>
        <FourCards land={[0, 0, 0, 0]} litAt={0} benAt={0} anaAt={0} doAt={0} coverAt={0} />
      </div>
      <Tag x={1440} y={830} color={PU} start={a(2, 0.7)} size={44}>more likely</Tag>
      <SignOff start={a(3, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, 'What is the probability that Ana wins?', ['Ana', 'HTH', ''], ['Ben', 'HHT', ''], true),
  'sol1-start': Sol1Start,
  'sol1-hh': Sol1HH,
  'sol1-ht': Sol1HT,
  'sol1-eq': Sol1Eq,
  'sol2-cards': Sol2Cards,
  'sol2-shares': Sol2Shares,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, 'What is the probability that Mia wins?', ['Mia', 'HTTH', ''], ['Leo', 'HHT', ''], false),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two pattern rows, no odds, no hint who is ahead.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['A Fair', <span style={{ color: C.red }}>Race?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <rect x={30} y={40} width={620} height={190} rx={34} fill={C.card} stroke={OR} strokeWidth={12} />
      <Coins cx={340} y={135} ls="HTH" r={70} pitch={165} />
      <text x={340} y={320} fontSize={92} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>VS</text>
      <rect x={30} y={410} width={620} height={190} rx={34} fill={C.card} stroke={PU} strokeWidth={12} />
      <Coins cx={340} y={505} ls="HHT" r={70} pitch={165} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
void fadeTo;

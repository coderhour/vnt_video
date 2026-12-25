import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ann-turns-at-cone';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // Ann
const PUR = '#7b61ff'; // Ben
const RED = '#ef4343';
const OK = C.green;
const ORANGE = '#f59f0a';
const X0 = 240; // start line
const SC = 12; // px per metre (14.4 in the variant)
const X = (m: number, sc = SC, x0 = X0) => x0 + sc * m;
const pos = (v: number, t: number, d = 120) => (v * t <= d ? v * t : 2 * d - v * t); // out and back (see verify.py)
const lin = (f: number, a: number, b: number, p: number, q: number) => interpolate(f, [a, b], [p, q], clamp);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------- pieces ----------
const Road: React.FC<{ ya: number; g?: number; x0?: number; sc?: number; d?: number }> = ({ ya, g = 110, x0 = X0, sc = SC, d = 120 }) => {
  const xc = x0 + sc * d;
  const mid = ya + g / 2;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
      <rect x={x0 - 40} y={ya - 65} width={xc - x0 + 110} height={g + 130} rx={30} fill="#e4e8f3" />
      <rect x={x0 - 8} y={ya - 65} width={16} height={g + 130} fill="#fff" />
      <polygon points={`${xc},${mid - 48} ${xc - 36},${mid + 44} ${xc + 36},${mid + 44}`} fill={ORANGE} />
      <rect x={xc - 26} y={mid + 8} width={52} height={14} fill="#fff" />
      <rect x={xc - 44} y={mid + 44} width={88} height={12} rx={6} fill="#c27d00" />
    </svg>
  );
};

/** dashed out-and-back arrow round the cone, drawn over the whole road */
const Loop: React.FC<{ ya: number; g?: number; x0?: number; xc: number; start: number; o?: number }> = ({ ya, g = 110, x0 = X0, xc, start, o = 85 }) => {
  const f = useCurrentFrame();
  const t = ya - o;
  const b = ya + g + o;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, start, 14) }} viewBox="0 0 1920 1080">
      <path d={`M ${x0 + 30} ${t} L ${xc + 40} ${t} C ${xc + 190} ${t} ${xc + 190} ${b} ${xc + 40} ${b} L ${x0 + 80} ${b}`} fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" strokeDasharray="26 18" />
      <polygon points={`${x0 + 30},${b} ${x0 + 85},${b - 34} ${x0 + 85},${b + 34}`} fill={C.ink} />
    </svg>
  );
};

const Dot: React.FC<{ x: number; y: number; color: string; label: string; o?: number; w?: number }> = ({ x, y, color, label, o = 1, w = 150 }) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: y - 38, width: w, height: 76, borderRadius: 38, background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(30,40,80,0.2)', opacity: o }}>
      {label}
  </div>
);

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 160, size = 56, color = C.ink, out }) => {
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

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 160, y, w = 1500, start, out, border, children, size = 46 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 48 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

/** horizontal bracket under/over a stretch of road with a label */
const Brace: React.FC<{ xa: number; xb: number; y: number; label: string; start: number; color?: string; out?: number; up?: boolean }> = ({ xa, xb, y, label, start, color = C.ink, out, up }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const d = up ? -1 : 1;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }} viewBox="0 0 1920 1080">
        <path d={`M ${xa} ${y} v ${14 * d} H ${xb} v ${-14 * d}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: (xa + xb) / 2 - 150, top: up ? y - 80 : y + 22, width: 300, textAlign: 'center', fontSize: 52, fontWeight: 900, color, opacity: o, whiteSpace: 'nowrap' }}>{label}</div>
    </>
  );
};

const Clock: React.FC<{ t: number; start: number; out?: number }> = ({ t, start, out }) => (
  <Chip x={1450} y={130} start={start} out={out} color={C.ink} size={56}>{Math.round(t)} s</Chip>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 88 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CHS = ['48', '72', '80', '96', '120'];
const ChoiceRow: React.FC<{ y: number; start: number; x?: number; size?: number; red?: number[]; hi?: number }> = ({ y, start, x = 160, size = 64, red = [], hi = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHS.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 8, 10), background: red.includes(i) ? RED : i === hi ? OK : C.card, color: red.includes(i) || i === hi ? '#fff' : C.ink, borderRadius: 20, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 80, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={14} strokeLinecap="round">
      <line x1={x - s / 2} y1={y - s / 2} x2={x + s / 2} y2={y + s / 2} />
      <line x1={x + s / 2} y1={y - s / 2} x2={x - s / 2} y2={y + s / 2} />
    </g>
  );

const Bar: React.FC<{ x: number; w: number; y: number; color: string; start: number; h?: number; out?: number }> = ({ x, w, y, color, start, h = 44, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return <rect x={x} y={y} width={w} height={h} rx={10} fill={color} opacity={o} />;
};

const L = (ya: number, g = 110) => [ya, ya + g] as const; // lane y of Ann, Ben

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [ya, yb] = L(425);
  return (
    <>
      <Road ya={ya} />
      <Loop ya={ya} xc={X(120)} start={4} />
      <Dot x={X0} y={ya} color={GRN} label="Ann" />
      <Dot x={X0} y={yb} color={PUR} label="Ben" />
      <div style={{ position: 'absolute', left: 860, top: ya + 55 - 90 + Math.sin(f / 12) * 8, width: 200, height: 180, borderRadius: 40, background: C.card, boxShadow: '0 8px 30px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color: PUR, opacity: ease(f, c(0, 0.5), 12) }}>?</div>
      <Stage>{null}</Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const [ya, yb] = L(450, 100);
  return (
    <>
      <Card y={122} w={1640} start={4} size={40}>
        <Mark on={c(1, 0.3)}>Ann and Ben start together at a line and run along a straight road to a cone 120 meters away.</Mark>{' '}
        <Mark on={c(2, 0.15)}>Each runs around the cone at once and runs back along the same road.</Mark>{' '}
        <Mark on={c(3, 0.1)}>Ann runs 6 meters per second and Ben runs 4 meters per second.</Mark>{' '}
        <Mark on={c(4, 0.1)}>How many meters from the line is Ben when Ann passes him on her way back?</Mark>
      </Card>
      <Road ya={ya} g={100} />
      <Loop ya={ya} g={100} xc={X(120)} start={c(2, 0.3)} o={76} />
      <Brace xa={X0} xb={X(120)} y={645} label="120 m" start={c(1, 0.6)} />
      <Dot x={X0} y={ya} color={GRN} label="Ann" />
      <Dot x={X0} y={yb} color={PUR} label="Ben" />
      <Chip x={350} y={ya - 33} start={c(3, 0.3)} color={GRN}>6 m/s →</Chip>
      <Chip x={350} y={yb - 33} start={c(3, 0.7)} color={PUR}>4 m/s →</Chip>
      <ChoiceRow y={756} start={c(5, 0.05)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const [ya, yb] = L(250, 100);
  return (
    <>
      <Road ya={ya} g={100} />
      <Dot x={X0} y={ya} color={GRN} label="Ann" />
      <Dot x={X0} y={yb} color={PUR} label="Ben" />
      <Card x={160} y={460} w={730} start={c(0, 0.25)} size={46} border={GRN}>
        <span style={{ color: GRN, fontWeight: 900 }}>◀ Ann</span> is already heading back
      </Card>
      <Card x={930} y={460} w={730} start={c(0, 0.6)} size={46} border={PUR}>
        <span style={{ color: PUR, fontWeight: 900 }}>Ben ▶</span> is still heading out
      </Card>
      <Card x={160} y={590} w={1500} start={c(1, 0.2)} size={52} border={ORANGE}>Ben's distance from the line = ?</Card>
      <ChoiceRow y={730} start={2} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; q: string; ch?: boolean; d: number; a: number; b: number; sc: number }> = ({ scene, q, ch, d, a, b, sc }) => {
  const f = useCurrentFrame();
  const x0 = 160;
  const [ya, yb] = L(ch ? 480 : 380, 100);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 125, width: 1600, textAlign: 'center', fontSize: 50, fontWeight: 800, ...fadeUp(f, 6) }}>{q}</div>
      {ch && <ChoiceRow y={260} start={10} x={300} />}
      <Road ya={ya} g={100} x0={x0} sc={sc} d={d} />
      <Dot x={x0} y={ya} color={GRN} label="Ann" w={130} />
      <Dot x={x0} y={yb} color={PUR} label="Ben" w={130} />
      <Chip x={x0 + 100} y={ya - 80} start={14} color={GRN} size={44}>{a} m/s →</Chip>
      <Chip x={x0 + 100} y={yb + 38} start={18} color={PUR} size={44}>{b} m/s →</Chip>
      <Brace xa={x0} xb={x0 + sc * d} y={yb + 110} label={`${d} m`} start={14} />
      <Countdown scene={scene} seconds={5} x={1390} y={ch ? 595 : 620} tick={TICK} />
      <Stage>{null}</Stage>
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} q="How far from the line is Ben when Ann passes him?" ch d={120} a={6} b={4} sc={6} />;
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} q="Cone 100 m away. Ann 5 m/s, Ben 3 m/s. How far from the line is Ben when Ann passes him?" d={100} a={5} b={3} sc={7} />;

const Turn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [ya, yb] = L(300);
  const t = lin(f, c(0, 0.1), c(0, 0.92), 0, 20);
  return (
    <>
      <Road ya={ya} />
      <Dot x={X(pos(6, t))} y={ya} color={GRN} label="Ann" />
      <Dot x={X(pos(4, t))} y={yb} color={PUR} label="Ben" />
      <Clock t={t} start={c(0, 0.05)} />
      <Eq y={560} start={c(1, 0.35)} tex={'\\dfrac{120}{6}=20\\text{ s}'} />
      <Eq x={600} y={575} start={c(2, 0.45)} tex={'20\\times4=80'} />
      <Chip x={X(80) - 270} y={yb - 33} start={c(2, 0.6)} color={PUR} size={52}>80 m</Chip>
      <Brace xa={X(80)} xb={X(120)} y={535} label="40 m" start={c(3, 0.7)} color={RED} />
      <Eq y={720} start={c(3, 0.45)} tex={'120-80=40'} />
      <Stage>{null}</Stage>
    </>
  );
};

const Close: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [ya, yb] = L(300);
  const t = lin(f, c(4, 0.1), c(4, 0.9), 20, 24);
  const bx = X(80);
  const pcs = ease(f, c(1, 0.3), 12) * (1 - ease(f, c(1, 0.75), 12));
  const shrink = ease(f, c(1, 0.75), 16);
  const barA = bx + 48 * shrink; // left end after losing Ben's 4 m
  const barB = X(120) - 72 * shrink; // right end after losing Ann's 6 m
  return (
    <>
      <Road ya={ya} />
      <Dot x={X(pos(6, t))} y={ya} color={GRN} label={f >= c(0, 0.3) ? '◀ Ann' : 'Ann'} w={f >= c(0, 0.3) ? 190 : 150} />
      <Dot x={X(pos(4, t))} y={yb} color={PUR} label="Ben" />
      <Chip x={1380} y={130} start={c(0, 0.3)} color={GRN} out={c(1, 0)}>Ann turns!</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
        <rect x={barA} y={520} width={barB - barA} height={44} rx={10} fill="#b8bdca" opacity={ease(f, 3, 10) * (1 - ease(f, c(4, 0.05), 10))} />
        <rect x={bx} y={520} width={48} height={44} rx={10} fill={PUR} opacity={pcs} />
        <rect x={X(120) - 72} y={520} width={72} height={44} rx={10} fill={GRN} opacity={pcs} />
      </svg>
      <div style={{ position: 'absolute', left: bx, top: 570, width: 48, textAlign: 'center', fontSize: 52, fontWeight: 900, color: PUR, opacity: pcs }}>4</div>
      <div style={{ position: 'absolute', left: X(120) - 72, top: 570, width: 72, textAlign: 'center', fontSize: 52, fontWeight: 900, color: GRN, opacity: pcs }}>6</div>
      <Eq y={585} start={c(1, 0.8)} tex={'6+4=10'} />
      <Eq y={690} start={c(2, 0.3)} tex={'\\dfrac{40}{10}=4\\text{ s}'} />
      <Eq x={780} y={620} start={c(3, 0.3)} tex={'4\\times4=16'} />
      <Eq x={780} y={740} start={c(4, 0.15)} out={c(5, 0)} tex={'80+16=\\ ?'} />
      <Eq x={780} y={740} start={c(5, 0.1)} tex={`80+16={\\color{${OK}}96}`} />
      <Chip x={1260} y={585} start={c(5, 0.2)} color={OK}>Choice D</Chip>
      <Badge x={1680} y={730} value="96 m" start={c(5, 0.1)} size={76} />
      <Chime start={Math.max(0, c(5, 0.8))} />
      <Stage>{null}</Stage>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [ya, yb] = L(300);
  const xm = X(96);
  const ben = ease(f, c(1, 0.05), c(1, 0.4) - c(1, 0.05));
  const ann = ease(f, c(1, 0.45), c(1, 0.95) - c(1, 0.45));
  const slide = ease(f, c(2, 0.2), 30);
  const aOut = ya - 18;
  const aBack = ya + 22;
  const annPath = `M ${X0} ${aOut} H ${X(120)} A 20 20 0 0 1 ${X(120)} ${aBack} H ${xm}`;
  return (
    <>
      <Road ya={ya} />
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
        <path d={`M ${X0} ${yb} H ${xm}`} pathLength={1} fill="none" stroke={PUR} strokeWidth={16} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ben} opacity={ben > 0 ? 1 : 0} />
        <path d={annPath} pathLength={1} fill="none" stroke={GRN} strokeWidth={16} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ann} opacity={ann > 0 ? 1 : 0} />
        {/* her trip back, slid below the road to join Ben's trip out */}
        <rect x={X0} y={520} width={xm - X0} height={44} rx={10} fill={PUR} opacity={ease(f, c(2, 0.15), 14) * (1 - ease(f, c(3, 0), 0.01))} />
        <rect x={xm} y={aBack - 8 + (520 - aBack + 8) * slide} width={X(120) - xm} height={16 + 28 * slide} rx={10} fill={GRN} opacity={ease(f, c(2, 0.15), 8) * (1 - ease(f, c(3, 0), 0.01))} />
        <Bar x={X0} w={xm - X0} y={520} color={PUR} start={c(3, 0)} />
        <Bar x={xm} w={X(120) - xm} y={520} color={GRN} start={c(3, 0)} />
        <Bar x={X0} w={X(120) - X0} y={600} color={GRN} start={c(3, 0.45)} />
      </svg>
      <Dot x={xm} y={ya} color={GRN} label="Ann" o={ease(f, c(1, 0.9), 10)} />
      <Dot x={xm} y={yb} color={PUR} label="Ben" o={ease(f, c(1, 0.9), 10)} />
      <Chip x={160} y={130} start={c(0, 0.35)} out={c(1, 0)} color={C.ink} size={44}>everything they've both run</Chip>
      <Eq y={690} start={c(3, 0.55)} out={c(4, 0)} tex={'2\\times120=240'} />
      <Eq y={690} start={c(4, 0.25)} tex={'\\dfrac{240}{10}=24\\text{ s}'} out={c(6, 0)} />
      <Eq x={900} y={715} start={c(5, 0.3)} tex={`4\\times24={\\color{${OK}}96}`} out={c(6, 0)} />
      <Chip x={1290} y={720} start={c(5, 0.75)} color={OK} out={c(6, 0)}>matches!</Chip>
      <Card x={160} y={690} w={1500} start={c(6, 0.35)} size={46} border={PUR}>Pick this when you only need the passing point</Card>
      <Stage>{null}</Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [ya, yb] = L(330);
  const w = (i: number, j = i + 1) => win(f, c(i, 0), j > 5 ? undefined : c(j, 0));
  const t2 = lin(f, c(1, 0.15), c(1, 0.9), 20, 24);
  const tA = lin(f, c(4, 0.5), c(4, 0.8), 0, 12);
  const reds = [f >= c(0, 0.2) ? 2 : -1, f >= c(2, 0.2) ? 4 : -1, f >= c(3, 0.2) ? 0 : -1, f >= c(5, 0.2) ? 1 : -1].filter((v) => v >= 0);
  return (
    <>
      <ChoiceRow y={125} start={3} red={reds} size={56} />
      <Road ya={ya} />
      {/* C 80: frozen at 20 s, then Ben keeps going */}
      <div style={{ opacity: w(0, 2) }}>
        <Dot x={X(pos(6, f < c(1, 0) ? 20 : t2))} y={ya} color={GRN} label={f < c(1, 0) ? 'Ann' : '◀ Ann'} w={f < c(1, 0) ? 150 : 190} />
        <Dot x={X(pos(4, f < c(1, 0) ? 20 : t2))} y={yb} color={PUR} label="Ben" />
        <Clock t={f < c(1, 0) ? 20 : t2} start={c(0, 0.1)} />
        <Chip x={160} y={575} start={c(0, 0.45)} color={RED} size={52}>80 m: Ann just reached the cone</Chip>
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, c(1, 0.2), 10) }} viewBox="0 0 1920 1080">
          <circle cx={X(80)} cy={yb} r={52} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="14 10" />
        </svg>
        <Chip x={160} y={680} start={c(1, 0.35)} color={PUR} size={52}>Ben keeps running</Chip>
      </div>
      {/* E 120: the cone */}
      <div style={{ opacity: w(2) }}>
        <Dot x={X(96)} y={ya} color={GRN} label="◀ Ann" w={190} />
        <Dot x={X(96)} y={yb} color={PUR} label="Ben" />
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, c(2, 0.3), 10) }} viewBox="0 0 1920 1080">
          <circle cx={X(120)} cy={ya + 55} r={90} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="14 10" />
        </svg>
        <Chip x={160} y={575} start={c(2, 0.4)} color={RED} size={52}>120 m is the cone</Chip>
        <Chip x={160} y={680} start={c(2, 0.7)} color={PUR} size={52}>Ben isn't there yet</Chip>
      </div>
      {/* A 48: one road length, not two */}
      <div style={{ opacity: w(3) }}>
        <Dot x={X0} y={ya} color={GRN} label="Ann" />
        <Dot x={X0} y={yb} color={PUR} label="Ben" />
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
          <Bar x={X0} w={X(120) - X0} y={560} color={GRN} start={c(3, 0.2)} />
          <Bar x={X0} w={X(120) - X0} y={650} color="#d3d7e3" start={c(3, 0.55)} />
          <g opacity={ease(f, c(3, 0.5), 10)}><Cross x={960} y={582} s={70} /></g>
        </svg>
        <Chip x={X(120) - 420} y={725} start={c(3, 0.6)} color={RED} size={48}>one road is too short</Chip>
      </div>
      {/* A 48 working + B 72 */}
      <div style={{ opacity: w(4, 6) }}>
        <Dot x={X(pos(6, tA))} y={ya} color={GRN} label="Ann" />
        <Dot x={X(pos(4, tA))} y={yb} color={PUR} label="Ben" />
        <Eq y={590} start={c(4, 0.05)} tex={'\\dfrac{120}{10}=12\\text{ s}'} />
        <Eq x={900} y={615} start={c(4, 0.3)} out={c(5, 0)} tex={'4\\times12=48'} />
        <Eq x={900} y={615} start={c(5, 0.1)} tex={'6\\times12=72'} />
        <Chip x={X(48) - 60} y={525} start={c(4, 0.6)} color={PUR} size={48}>48 m</Chip>
        <Chip x={X(72) - 60} y={525} start={c(5, 0.5)} color={GRN} size={48}>72 m</Chip>
        <Chip x={160} y={755} start={c(4, 0.75)} color={RED} size={48}>Ann isn't even at the cone</Chip>
      </div>
      <Stage>{null}</Stage>
    </>
  );
};

const VSC = 14.4;
const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const [ya, yb] = L(300);
  return (
    <>
      <Road ya={ya} sc={VSC} d={100} />
      <Loop ya={ya} xc={X(100, VSC)} start={c(1, 0.2)} />
      <Brace xa={X0} xb={X(100, VSC)} y={ya + 110 + 85 + 25} label="100 m" start={c(0, 0.3)} />
      <Dot x={X0} y={ya} color={GRN} label="Ann" />
      <Dot x={X0} y={yb} color={PUR} label="Ben" />
      <Chip x={350} y={ya - 33} start={c(0, 0.6)} color={GRN}>5 m/s →</Chip>
      <Chip x={350} y={yb - 33} start={c(0, 0.82)} color={PUR}>3 m/s →</Chip>
      <Card x={160} y={640} w={1500} start={c(2, 0.2)} size={52} border={PUR}>
        <Mark on={c(2, 0.25)}>How far from the line is Ben when Ann passes him?</Mark>
      </Card>
      <Stage>{null}</Stage>
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [ya, yb] = L(640);
  const t = lin(f, c(3, 0.05), c(3, 0.8), 0, 25);
  const xm = X(75, VSC);
  const k = ease(f, c(3, 0.05), c(3, 0.8) - c(3, 0.05));
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
        <Bar x={X0} w={X(100, VSC) - X0} y={150} color="#b8bdca" start={c(0, 0.2)} />
        <Bar x={X0} w={X(100, VSC) - X0} y={220} color="#b8bdca" start={c(0, 0.45)} />
        <Bar x={X0} w={xm - X0} y={150} color={PUR} start={c(3, 0.1)} />
        <Bar x={xm} w={X(100, VSC) - xm} y={150} color={GRN} start={c(3, 0.1)} />
        <Bar x={X0} w={X(100, VSC) - X0} y={220} color={GRN} start={c(3, 0.1)} />
      </svg>
      <Eq y={300} start={c(0, 0.65)} tex={'2\\times100=200'} />
      <Eq x={880} y={300} start={c(1, 0.1)} tex={'5+3=8'} />
      <Eq y={400} start={c(1, 0.5)} tex={'\\dfrac{200}{8}=25\\text{ s}'} />
      <Eq x={880} y={450} start={c(2, 0.25)} out={c(3, 0)} tex={'3\\times25=\\ ?'} />
      <Eq x={880} y={450} start={c(3, 0.1)} tex={`3\\times25={\\color{${OK}}75}`} />
      <Road ya={ya} sc={VSC} d={100} />
      <Dot x={X(pos(5, t, 100), VSC)} y={ya} color={GRN} label="Ann" />
      <Dot x={X(pos(3, t, 100), VSC)} y={yb} color={PUR} label="Ben" />
      <Badge x={1700} y={425} value="75 m" start={c(3, 0.75)} size={80} />
      <Chime start={Math.max(0, c(3, 0.9))} />
      <Stage>{null}</Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [ya, yb] = L(250);
  const cl = ease(f, c(0, 0.3), c(0, 0.85) - c(0, 0.3));
  const bx = X(80);
  return (
    <>
      <Road ya={ya} />
      <Dot x={bx} y={yb} color={PUR} label="Ben" />
      <Dot x={X(120)} y={ya} color={GRN} label="◀ Ann" w={190} />
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
        <rect x={bx + 150 * 0 + 48 * cl} y={460} width={Math.max(0, X(120) - bx - 120 * cl)} height={44} rx={10} fill="#b8bdca" opacity={ease(f, c(0, 0.1), 10) * (1 - ease(f, c(1, 0), 10))} />
        <Bar x={X0} w={X(96) - X0} y={620} color={PUR} start={c(1, 0.2)} />
        <Bar x={X(96)} w={X(120) - X(96)} y={620} color={GRN} start={c(1, 0.2)} />
        <Bar x={X0} w={X(120) - X0} y={700} color={GRN} start={c(1, 0.5)} />
      </svg>
      <Chip x={160} y={520} start={c(0, 0.4)} out={c(1, 0)} color={C.ink} size={50}>gap, then add the speeds</Chip>
      <Chip x={1150} y={525} start={c(1, 0.8)} color={C.ink} size={50}>the road, twice</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the turnaround!" />
      <Stage>{null}</Stage>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-turn': Turn,
  'sol1-close': Close,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Where Do They Pass?", the road with the cone, "120 m", both runners at the line, out-and-back arrow, "?". No passing spot, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where', 'Do They', <span style={{ color: RED }}>Pass?</span>]}>
    <svg viewBox="0 0 660 620" style={{ width: '100%', height: '100%' }}>
      <rect x={10} y={220} width={640} height={230} rx={30} fill="#e4e8f3" />
      <rect x={72} y={220} width={12} height={230} fill="#fff" />
      <polygon points="570,262 535,370 605,370" fill={ORANGE} />
      <rect x={550} y={338} width={40} height={14} fill="#fff" />
      <path d="M 100 170 L 590 170 C 665 170 665 500 590 500 L 130 500" fill="none" stroke={C.ink} strokeWidth={14} strokeLinecap="round" strokeDasharray="30 20" />
      <polygon points="95,500 140,470 140,530" fill={C.ink} />
      <rect x={20} y={254} width={130} height={70} rx={35} fill={GRN} />
      <text x={85} y={290} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="central">Ann</text>
      <rect x={20} y={346} width={130} height={70} rx={35} fill={PUR} />
      <text x={85} y={382} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="central">Ben</text>
      <text x={330} y={338} fill={PUR} fontFamily={NUNITO} fontWeight={900} fontSize={170} textAnchor="middle" dominantBaseline="central">?</text>
      <path d="M 82 120 v -14 H 570 v 14" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      <text x={326} y={60} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central">120 m</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };

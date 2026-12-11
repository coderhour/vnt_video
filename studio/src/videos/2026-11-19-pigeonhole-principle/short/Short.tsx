import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AMB, BLU, BLU_D, Chime, GRN, GRN_D, Kid, SLUG, VIO, cl, pulse, tK, tM, tN } from '../parts';

export { SLUG };

// Formula short, ~40 s: hook (12 empty months + 13 kids in a queue) -> proof (12 kids seated, kid 13 has nowhere new, the formula)
// -> use (Example 1: ones digits, 10 holes, 10 x 1 + 1 = 11) -> reveal (= frame 0).
// Every number is in the long video's verify.py (12 months, 13 kids, ones digits 0-9, 10*1+1 = 11).

const FONT = NUNITO;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const T = {
  badge: 'AMC 8 · Core Formula',
  kids13: '13 kids',
  months12: '12 months',
  hookQ: 'Two MUST share a month?',
  seated: (n: number) => `${n} kids seated`,
  most: (n: number) => `most in a month: ${n}`,
  full: 'full',
  worst: 'worst case, plus one',
  useTitle: 'Picks from 1 to 30',
  useQ: 'Same ones digit?',
  holes10: '10 holes',
  cta: undefined as string | undefined,
};

type Pt = [number, number];
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const hop = (f: number, t0: number, a: Pt, b: Pt, d = 22, lift = 0) => {
  const p = ease(f, t0, d);
  return { x: a[0] + (b[0] - a[0]) * p, y: a[1] + (b[1] - a[1]) * p - lift * Math.sin(p * Math.PI), moving: f >= t0 && f < t0 + d, started: f >= t0, done: f >= t0 + d };
};

// ---------- month grid (4 x 3) ----------
const BW = 190;
const BH = 150;
const GX0 = 90;
const GY0 = 580;
const boxLT = (m: number): Pt => [GX0 + (BW + 16) * (m % 4), GY0 + (BH + 16) * Math.floor(m / 4)];
const slot = (m: number, i: number): Pt => {
  const [l, t] = boxLT(m);
  return [l + 50 + 90 * i, t + 104];
};
const qp = (j: number): Pt => [168 + 62 * j, 1160];
const hover = (m: number): Pt => [slot(m, 0)[0], 534];

const Header: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{T.badge}</div>
  </div>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

const Boxes: React.FC<{ amber?: (m: number) => number; flash?: (m: number) => number; full?: (m: number) => number }> = ({ amber, flash, full }) => (
  <>
    {range(12).map((m) => {
      const [l, t] = boxLT(m);
      const a = amber?.(m) ?? 0;
      const fl = flash?.(m) ?? 0;
      const fu = full?.(m) ?? 0;
      return (
        <g key={m}>
          <rect x={l} y={t} width={BW} height={BH} rx={18} fill="#fff" />
          <rect x={l} y={t} width={BW} height={BH} rx={18} fill={C.violetSoft} stroke={VIO} strokeWidth={4} />
          {fl > 0 && <rect x={l} y={t} width={BW} height={BH} rx={18} fill={VIO} opacity={0.3 * fl} />}
          {a > 0 && <rect x={l - 6 * a} y={t - 6 * a} width={BW + 12 * a} height={BH + 12 * a} rx={22} fill="none" stroke={AMB} strokeWidth={4 + 6 * a} opacity={a} />}
          <text x={l + 80} y={t + 34} fontFamily={FONT} fontWeight={900} fontSize={42} fill={VIO} textAnchor="middle" dominantBaseline="central">
            {MONTHS[m]}
          </text>
          {fu > 0 && (
            <g opacity={fu}>
              <rect x={l + BW - 58} y={t + 8} width={52} height={30} rx={15} fill={VIO} />
              <text x={l + BW - 32} y={t + 23} fontFamily={FONT} fontWeight={900} fontSize={22} fill="#fff" textAnchor="middle" dominantBaseline="central">
                {T.full}
              </text>
            </g>
          )}
        </g>
      );
    })}
  </>
);

const Title: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, textAlign: 'center', lineHeight: 1.1 }}>
    <div style={{ fontSize: 84, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
      <span style={{ color: GRN_D }}>{T.kids13}</span>, <span style={{ color: VIO }}>{T.months12}</span>
    </div>
    <div style={{ fontSize: 56, fontWeight: 900, color: AMB, marginTop: 8 }}>{T.hookQ}</div>
  </div>
);

const Fig0: React.FC = () => (
  <>
    <Title />
    <Svg>
      <Boxes />
      {range(12).map((j) => (
        <Kid key={j} x={qp(j)[0]} y={qp(j)[1]} r={26} />
      ))}
      <Kid x={qp(12)[0]} y={qp(12)[1]} r={26} color={BLU} />
    </Svg>
  </>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 300px">
      <Fig0 />
    </PushIn>
  </>
);

// ---------------------------------------------------------------------------------
const Pill: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
);

const Center: React.FC<{ y: number; start: number; out?: number; children: React.ReactNode }> = ({ y, start, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...s, opacity: op }}>{children}</div>
  );
};

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  // kids 1-12 into slot 0, one per month
  const t0 = w(0, 0.22);
  const st = Math.max(3, Math.min(6, Math.floor((scene.lines[0].frames * 0.6) / 12)));
  const seat = range(12).map((m) => hop(f, t0 + st * m, qp(m), slot(m, 0), 22, 70));
  // kid 13: up to Jan, then Feb, then along the top row, then drops into Jun
  const tUp = w(1, 0.02);
  const tJan = w(1, 0.2);
  const tFeb = w(1, 0.42);
  const tSw = w(1, 0.62);
  const tDrop = w(2, 0.1);
  const up = hop(f, tUp, qp(12), hover(0), 30, 80);
  const toFeb = hop(f, tFeb, hover(0), hover(1), 10);
  const sw = hop(f, tSw, hover(1), hover(3), 24);
  const drop = hop(f, tDrop, hover(3), slot(5, 1), 26, 60);
  let k13: Pt = qp(12);
  let moving13 = false;
  if (f >= tDrop) { k13 = [drop.x, drop.y]; moving13 = drop.moving; }
  else if (f >= tSw) { k13 = [sw.x, sw.y]; moving13 = sw.moving; }
  else if (f >= tFeb) { k13 = [toFeb.x, toFeb.y]; moving13 = toFeb.moving; }
  else if (f >= tUp) { k13 = [up.x, up.y]; moving13 = up.moving; }
  const landed = tDrop + 26;
  const reach = (m: number) => tSw + 2 * m;
  const fullO = (m: number) => ease(f, reach(m), 6) * (1 - ease(f, tDrop - 2, 8));
  const flashO = (m: number) => ease(f, reach(m), 5) * (1 - ease(f, reach(m) + 14, 10));
  const nSeated = seat.filter((s) => s.done).length + (f >= landed ? 1 : 0);
  const most = f >= landed ? 2 : seat[0].done ? 1 : 0;
  const tF = w(3, 0.42);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {[3, 7, 11].map((m) => <Sfx key={m} at={t0 + st * m + 20} src={SFX.click} volume={0.25} />)}
      <Sfx at={tSw} src={SFX.whoosh} volume={0.25} />
      <Sfx at={tDrop - 8} src={SFX.riser} volume={0.2} />
      <Chime at={landed} v={0.2} />
      <Header />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 380, display: 'flex', justifyContent: 'center', gap: 18 }}>
        <Pill color={GRN_D}>{T.seated(nSeated)}</Pill>
        <Pill color={most >= 2 ? AMB : VIO}>{T.most(most)}</Pill>
      </div>
      <Svg>
        <Boxes amber={(m) => (m === 5 ? pulse(f, landed, 50) : 0)} flash={flashO} full={fullO} />
        {range(12).map((m) => (
          <Kid key={m} x={seat[m].started ? seat[m].x : qp(m)[0]} y={seat[m].started ? seat[m].y : qp(m)[1]} r={26} moving={seat[m].moving} />
        ))}
        <Kid x={k13[0]} y={k13[1]} r={26} color={BLU} moving={moving13} />
      </Svg>
      <Center y={1105} start={w(2, 0.45)} out={tF - 6}>
        <Tex tex={`12+${cl(BLU, '1')}=13`} size={100} />
      </Center>
      <Center y={1085} start={tF}>
        <Tex tex={`${tN('N')}=${tK('k')}(${tM('m')}-1)${cl(BLU, '+1')}`} size={88} />
      </Center>
      <Center y={1245} start={w(3, 0.12)}>
        <div style={{ background: '#fff', color: AMB, border: `5px solid ${AMB}`, borderRadius: 999, padding: '4px 30px', fontSize: 46, fontWeight: 900 }}>{T.worst}</div>
      </Center>
    </>
  );
};

// ---------------------------------------------------------------------------------
const UW = 150;
const ulT = (c: number): Pt => [125 + 170 * (c % 5), 570 + 170 * Math.floor(c / 5)];
const uslot = (c: number, i: number): Pt => {
  const [l, t] = ulT(c);
  return [l + 42 + 66 * i, t + 102];
};

const Tok: React.FC<{ x: number; y: number; n: string; color?: string; s?: number }> = ({ x, y, n, color = GRN, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={30} fill={color} fillOpacity={0.9} stroke={color === BLU ? BLU_D : GRN_D} strokeWidth={3} />
    <text fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff" textAnchor="middle" dominantBaseline="central">
      {n}
    </text>
  </g>
);

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const tBox = (c: number) => w(0, 0.4) + 3 * c;
  const tTok = (n: number) => w(1, 0.3) + 4 * n; // n = 0..9 -> pick n+1
  const tBlue = w(2, 0.12);
  const blue = hop(f, tBlue, [540, 1010], uslot(3, 1), 24, 50);
  const hit = w(2, 0.9);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {[0, 4, 8].map((n) => <Sfx key={n} at={tTok(n)} src={SFX.click} volume={0.25} />)}
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={hit} />
      <Header />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, textAlign: 'center', lineHeight: 1.1, opacity: ease(f, 0, 8) }}>
        <div style={{ fontSize: 76, fontWeight: 900, color: C.ink }}>{T.useTitle}</div>
        <div style={{ fontSize: 54, fontWeight: 900, color: AMB, marginTop: 8 }}>{T.useQ}</div>
      </div>
      <Svg>
        {range(10).map((c) => {
          const o = ease(f, tBox(c), 8);
          if (o <= 0) return null;
          const [l, t] = ulT(c);
          const a = c === 3 ? pulse(f, tBlue + 24, 50) : 0;
          return (
            <g key={c} opacity={o}>
              <rect x={l} y={t} width={UW} height={150} rx={16} fill={C.violetSoft} stroke={VIO} strokeWidth={4} />
              {a > 0 && <rect x={l - 6 * a} y={t - 6 * a} width={UW + 12 * a} height={150 + 12 * a} rx={20} fill="none" stroke={AMB} strokeWidth={4 + 6 * a} opacity={a} />}
              <text x={l + UW / 2} y={t + 32} fontFamily={FONT} fontWeight={900} fontSize={44} fill={VIO} textAnchor="middle" dominantBaseline="central">
                {c}
              </text>
            </g>
          );
        })}
        {range(10).map((n) => {
          const s = pop(f, tTok(n));
          if (f < tTok(n)) return null;
          const box = (n + 1) % 10;
          const [x, y] = uslot(box, 0);
          return <Tok key={n} x={x} y={y} n={String(n + 1)} s={Math.min(1.15, s)} />;
        })}
        {blue.started && <Tok x={blue.x} y={blue.y} n="23" color={BLU} s={blue.moving ? 1.12 : 1} />}
      </Svg>
      <Center y={915} start={w(0, 0.82)} out={w(1, 0.0)}>
        <Pill color={VIO}>{T.holes10}</Pill>
      </Center>
      <Center y={915} start={w(1, 0.62)} out={w(2, 0.4)}>
        <Tex tex={`${tK('10')}\\cdot 1=10`} size={96} />
      </Center>
      <Center y={915} start={w(2, 0.5)}>
        <Tex tex={`${tK('10')}\\cdot 1${cl(BLU, '+1')}=11`} size={96} />
      </Center>
      <AnsChip x={540} y={1130} value="11" start={hit} />
      <Confetti x={540} y={1130} start={hit + 8} seed={5} />
    </>
  );
};

const AnsChip: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 190 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {value}
    </div>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Fig0 />
      <div style={{ opacity: 1 - ease(f, scene.frames - 12, 8) }}>
        <CtaPill start={at(scene, 0)} y={1565} text={T.cta} />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge={T.badge} captions="words" music={MUSIC} /> : null;

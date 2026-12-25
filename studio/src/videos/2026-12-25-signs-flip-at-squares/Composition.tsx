import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-signs-flip-at-squares';
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);

const MIN = C.violet; // minus
const PLS = C.primary; // plus
const AMB = C.amber;
const GREY = '#e3e6ee';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sgn = (k: number) => (Math.floor(Math.sqrt(k)) % 2 === 0 ? 1 : -1);
const col = (s: number) => (s < 0 ? MIN : PLS);
const lab = (k: number, s: number) => `${s < 0 ? '−' : '+'}${k}`;
const CH = ['−990', '−890', '−790', '720', '890'];
const SUM = '\\sum_{k=1}^{100}(-1)^{\\lfloor\\sqrt{k}\\rfloor}\\,k';
const SUM40 = '\\sum_{k=1}^{\\textcolor{#f59f0a}{40}}(-1)^{\\lfloor\\sqrt{k}\\rfloor}\\,k';

/** The result stays invisible (but keeps its width) until the voice says it. */
const reveal = (left: string, result: string, on: boolean) => (on ? `${left} ${result}` : `${left} \\textcolor{transparent}{${result}}`);

// ---------- pieces ----------
const Tile: React.FC<{ x: number; y: number; label: React.ReactNode; fill?: string; color?: string; w?: number; h?: number; size?: number; o?: number; sc?: number; ring?: string; dash?: boolean }> = ({
  x, y, label, fill = GREY, color = '#fff', w = 96, h = w, size = 42, o = 1, sc = 1, ring, dash,
}) => (
  <div
    style={{
      position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 18,
      background: dash ? 'transparent' : fill, border: dash ? `4px dashed ${C.muted}` : undefined, color, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size, fontWeight: 900, opacity: o, transform: `scale(${sc})`, boxShadow: ring ? `0 0 0 7px ${ring}` : undefined, whiteSpace: 'nowrap',
    }}
  >
    {label}
  </div>
);

/** A grey tile `k` that turns into a signed colour tile as p goes 0 -> 1. plain: no sign in the label. */
const SignTile: React.FC<{ k: number; x: number; y: number; s: number; p: number; w?: number; size?: number; o?: number; sc?: number; ring?: string; plain?: boolean }> = ({ k, x, y, s, p, w, size, o = 1, sc, ring, plain }) => (
  <>
    <Tile x={x} y={y} w={w} size={size} label={k} color={C.muted} o={o * (1 - p)} sc={sc} />
    <Tile x={x} y={y} w={w} size={size} label={plain ? k : lab(k, s)} fill={col(s)} o={o * p} sc={sc} ring={ring} />
  </>
);

/** Highlight sweep behind children. */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ position: 'relative', display: 'inline-block', padding: '0 10px' }}>
      <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: C.primarySoft, borderRadius: 14 }} />
      <span style={{ position: 'relative' }}>{children}</span>
    </span>
  );
};

const Chips: React.FC<{ x: number; y: number; start?: (i: number) => number; green?: number; red?: Record<number, number>; size?: number }> = ({ x, y, start = () => 0, green, red = {}, size = 44 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((v, i) => {
        const g = green !== undefined && i === 1 && f >= green;
        const r = red[i] !== undefined && f >= red[i];
        return (
          <div
            key={i}
            style={{
              ...fadeUp(f, start(i), 10), background: g ? C.green : r ? C.red : C.card, color: g || r ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap',
            }}
          >
            <span style={{ opacity: 0.6, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; o?: number; children?: React.ReactNode }> = ({ x, y, w, h, border, o = 1, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: border ? `6px solid ${border}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o }}>{children}</div>
);

/** Centred maths line at (cx, y). */
const Eq: React.FC<{ cx: number; y: number; tex: string; size?: number; color?: string; start: number; o?: number }> = ({ cx, y, tex, size = 64, color = C.ink, start, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 900, width: 1800, top: y, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; o?: number; color?: string }> = ({ x1, x2, y, o = 1, color = C.muted }) => (
  <path d={`M ${x1} ${y} v 18 H ${x2} v -18`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);

const Block: React.FC<{ x: number; y: number; w: number; h: number; s: number; label: string; o?: number; end?: React.ReactNode }> = ({ x, y, w, h, s, label, o = 1 }) => (
  <div style={{ position: 'absolute', left: x + 3, top: y, width: w - 6, height: h, borderRadius: 14, background: col(s), color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>{label}</div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sg = ['−', '+', '−', '+'];
  const X = [640, 790, 940, 1090, 1240, 1390];
  const turn = (i: number) => ease(f, at(scene, 1, 0.45 + i * 0.09), 12);
  const r2 = ease(f, at(scene, 1, 0), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 125, textAlign: 'center' }}>
        <Tex tex={SUM} size={100} />
      </div>
      <div style={{ position: 'absolute', left: 120, top: 385, ...fadeUp(f, 6, 10), color: C.muted }}>
        <Tex tex={'(-1)^{k}'} size={72} />
      </div>
      {sg.map((s, i) => (
        <Tile key={i} x={X[i]} y={420} w={110} size={70} label={s} fill={GREY} color={C.ink} sc={pop(f, at(scene, 0, 0.6 + i * 0.12))} o={f >= at(scene, 0, 0.6 + i * 0.12) ? 1 : 0} />
      ))}
      <div style={{ position: 'absolute', left: 100, top: 665, opacity: r2 }}>
        <Tex tex={'(-1)^{\\lfloor\\sqrt{k}\\rfloor} k'} size={56} />
      </div>
      {[1, 2, 3].map((k, i) => (
        <SignTile key={k} k={k} x={X[i]} y={700} w={110} size={60} s={-1} p={turn(i)} o={r2} />
      ))}
      {[4, 5, 6].map((k, i) => (
        <Tile key={k} x={X[i + 3]} y={700} w={110} size={60} label="?" color={C.muted} o={r2} />
      ))}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={130} w={1720} h={690}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', ...fadeUp(f, 0) }}>
          <Hl on={at(scene, 1, 0.1)}>
            <Tex tex={SUM} size={110} />
          </Hl>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 235, display: 'flex', justifyContent: 'center', gap: 40, fontSize: 46, fontWeight: 700, alignItems: 'center', ...fadeUp(f, 4) }}>
          <Hl on={at(scene, 0, 0.25)}>k goes from 1 to 100</Hl>
          <Hl on={at(scene, 0, 0.65)}>
            sign: <Tex tex={'(-1)^{\\lfloor\\sqrt{k}\\rfloor}'} size={60} />
          </Hl>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontSize: 46, fontWeight: 700, ...fadeUp(f, 8) }}>
          <Hl on={at(scene, 2, 0.2)}>
            <Tex tex={'\\lfloor y\\rfloor'} size={56} /> = the greatest integer less than or equal to <Tex tex="y" size={56} />
          </Hl>
        </div>
      </Card>
      <Chips x={160} y={660} start={(i) => 12 + i * 3} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tp = ease(f, at(scene, 2, 0.3), 14);
  const pill = (bg: string, tex: string, start: number, x: number) => (
    <div style={{ position: 'absolute', left: x, top: 150, background: bg, color: '#fff', borderRadius: 999, padding: '12px 44px', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={60} />
    </div>
  );
  return (
    <>
      {pill(PLS, '(-1)^{\\text{even}} = +1', at(scene, 0, 0.1), 160)}
      {pill(MIN, '(-1)^{\\text{odd}} = -1', at(scene, 0, 0.5), 1000)}
      <Eq cx={900} y={330} tex={'k=7:\\ \\sqrt{7}\\approx 2.65,\\ \\lfloor\\sqrt{7}\\rfloor=2'} size={66} start={at(scene, 1, 0.3)} />
      <Eq cx={900} y={440} tex={'2^2 = 4 \\le 7 < 9 = 3^2'} size={54} color={C.muted} start={at(scene, 1, 0.75)} />
      <Eq cx={900} y={570} tex={'(-1)^{2} = +1\\ \\to\\ +7'} size={72} start={at(scene, 2, 0.1)} />
      <Tile x={1720} y={400} w={150} size={80} label="7" color={C.muted} o={ease(f, at(scene, 1, 0.3), 10) * (1 - tp)} />
      <Tile x={1720} y={400} w={150} size={80} label="+7" fill={PLS} o={tp * ease(f, at(scene, 1, 0.3), 10)} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', justifyContent: 'center', ...fadeUp(f, at(scene, 3, 0.15)) }}>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '14px 50px', fontSize: 54, fontWeight: 900 }}>find every sign, then add</div>
      </div>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={60} y={130} w={1180} h={640}>
        <div style={{ position: 'absolute', left: 50, top: 30 }}>
          <Tex tex={SUM} size={96} />
        </div>
        <div style={{ position: 'absolute', left: 50, top: 250, fontSize: 44, fontWeight: 700, color: C.muted }}>
          <Tex tex={'\\lfloor y\\rfloor'} size={52} /> rounds <Tex tex="y" size={52} /> down
        </div>
      </Card>
      <Chips x={100} y={560} size={42} />
      <Text x={1560} y={110} w={460} size={50} align="center" style={fadeUp(f, 6)}>
        What is the sum?
      </Text>
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

const cx1 = (k: number) => 210 + 100 * (k - 1);
const SolSigns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ks = Array.from({ length: 16 }, (_, i) => i + 1);
  const turn = (k: number) => {
    if (k <= 3) return ease(f, at(scene, 0, 0.5 + 0.1 * (k - 1)), 10);
    if (k <= 8) return ease(f, at(scene, 1, 0.3 + 0.1 * (k - 4)), 10);
    if (k <= 15) return ease(f, at(scene, 2, 0.35 + 0.07 * (k - 9)), 10);
    return 0;
  };
  const fl = (k: number) => {
    const g = Math.floor(Math.sqrt(k));
    return g === 1 ? at(scene, 0, 0.1) : g === 2 ? at(scene, 1, 0.05) : g === 3 ? at(scene, 2, 0.05) : at(scene, 3, 0.1);
  };
  const cut = ease(f, at(scene, 3, 0.1), 12);
  const blocks: [number, number, string][] = [[160, 460, 'block 1'], [460, 960, 'block 2'], [960, 1660, 'block 3']];
  return (
    <>
      <div style={{ position: 'absolute', left: 30, top: 556, opacity: ease(f, 6, 10) }}>
        <Tex tex={'\\lfloor\\sqrt{k}\\rfloor'} size={48} color={C.muted} />
      </div>
      {ks.map((k) => (
        <SignTile key={k} k={k} x={cx1(k)} y={480} s={sgn(k)} p={turn(k)} o={ease(f, 0, 10)} />
      ))}
      {ks.map((k) => {
        const g = Math.floor(Math.sqrt(k));
        return (
          <Text key={k} x={cx1(k)} y={555} w={60} size={52} weight={900} align="center" color={k === 16 ? C.muted : col(sgn(k))} style={{ opacity: ease(f, fl(k) + (k % 3), 8) }}>
            {g}
          </Text>
        );
      })}
      <Eq cx={cx1(6)} y={270} tex={'\\sqrt{4}=2'} size={68} start={at(scene, 1, 0.05)} o={1 - ease(f, at(scene, 2, 0), 8)} />
      <Eq cx={cx1(12)} y={270} tex={'\\sqrt{9}=3'} size={68} start={at(scene, 2, 0.05)} o={1 - ease(f, at(scene, 3, 0), 8)} />
      <Stage>
        {[460, 960, 1660].map((x) => (
          <line key={x} x1={x} y1={395} x2={x} y2={680} stroke={C.ink} strokeWidth={6} strokeDasharray="14 10" opacity={cut} />
        ))}
        {blocks.map(([a, b], i) => (
          <Bracket key={i} x1={a + 8} x2={b - 8} y={690} o={ease(f, at(scene, 3, 0.45 + 0.12 * i), 10)} />
        ))}
      </Stage>
      {[1, 4, 9, 16].map((k, i) => (
        <Eq key={k} cx={cx1(k)} y={345} tex={`${i + 1}^2`} size={52} color={C.ink} start={at(scene, 3, 0.2 + 0.05 * i)} />
      ))}
      {blocks.map(([a, b, t], i) => (
        <Text key={t} x={(a + b) / 2} y={725} w={300} size={46} weight={800} align="center" color={i % 2 === 0 ? MIN : PLS} style={{ opacity: ease(f, at(scene, 3, 0.45 + 0.12 * i), 10) }}>
          {t}
        </Text>
      ))}
    </>
  );
};

const SolBlocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ks = [9, 10, 11, 12, 13, 14, 15];
  const X = (i: number) => 510 + 150 * i;
  const pairs = [[0, 6, 210], [1, 5, 140], [2, 4, 70]];
  const t = (j: number) => at(scene, 1, 0.1 + 0.3 * j);
  const l3 = ease(f, at(scene, 3, 0), 10);
  const hot = (i: number) => (pairs.some(([a, b], j) => (i === a || i === b) && f >= t(j)) ? AMB : undefined);
  const mid = ease(f, at(scene, 2, 0.25), 12);
  return (
    <>
      {ks.map((k, i) => (
        <Tile key={k} x={X(i)} y={420} w={116} size={58} label={k} fill={MIN} ring={i === 3 && mid > 0.5 ? AMB : hot(i)} sc={i === 3 ? 1 + 0.3 * mid : 1} o={ease(f, i * 2, 8)} />
      ))}
      <div style={{ position: 'absolute', left: 180, top: 175, background: MIN, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 46, fontWeight: 900, ...fadeUp(f, at(scene, 0, 0.4)) }}>7 numbers</div>
      <Stage>
        {pairs.map(([a, b, d], j) => {
          const p = ease(f, t(j), 14) * (1 - l3);
          return <path key={j} d={`M ${X(a)} 485 Q ${(X(a) + X(b)) / 2} ${485 + 2 * d} ${X(b)} 485`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" opacity={p} />;
        })}
      </Stage>
      {pairs.map(([, , d], j) => (
        <Text key={j} x={960} y={485 + d + 8} w={400} size={48} weight={900} align="center" color={AMB} style={{ opacity: ease(f, t(j) + 8, 10) * (1 - l3) }}>
          = 24
        </Text>
      ))}
      <Eq cx={800} y={170} tex={'24 \\div 2 = 12'} size={68} start={at(scene, 2, 0.1)} />
      <Eq cx={1450} y={170} tex={'7 \\times 12 = 84'} size={80} color={C.green} start={at(scene, 2, 0.6)} />
      <div style={{ position: 'absolute', left: 260, top: 560, width: 1400, textAlign: 'center', ...fadeUp(f, at(scene, 3, 0.15)) }}>
        <div style={{ display: 'inline-block', background: C.card, border: `6px solid ${C.primary}`, borderRadius: 30, padding: '24px 60px', fontSize: 64, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          block total = <span style={{ color: MIN }}>how many</span> × <span style={{ color: AMB }}>middle</span>
        </div>
      </div>
    </>
  );
};

const TB: [number, string, number, number, number, string][] = [
  [1, '1–3', 3, 2, 6, '3 × 2'], [2, '4–8', 5, 6, 30, '5 × 6'], [3, '9–15', 7, 12, 84, '7 × 12'], [4, '16–24', 9, 20, 180, '9 × 20'], [5, '25–35', 11, 30, 330, '11 × 30'],
  [6, '36–48', 13, 42, 546, '13 × 42'], [7, '49–63', 15, 56, 840, '15 × 56'], [8, '64–80', 17, 72, 1224, '17 × 72'], [9, '81–99', 19, 90, 1710, '19 × 90'],
];
const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (m: number) => 330 + 170 * (m - 1);
  const rows = { head: 142, from: 236, many: 336, mid: 436, tot: 536, sub: 616 };
  const tManyMid = (m: number) => (m === 1 ? at(scene, 0, 0.15) : m === 2 ? at(scene, 0, 0.45) : m === 3 ? at(scene, 0, 0.7) : at(scene, 1, 0.5 + 0.08 * (m - 4)));
  const tMid = (m: number) => (m === 1 ? at(scene, 0, 0.2) : m === 2 ? at(scene, 0, 0.5) : m === 3 ? at(scene, 0, 0.75) : at(scene, 2, 0.5 + 0.08 * (m - 4)));
  const tTot = (m: number) => ({ 1: at(scene, 0, 0.3), 2: at(scene, 0, 0.6), 3: at(scene, 0, 0.85), 4: at(scene, 3, 0.15), 5: at(scene, 3, 0.6), 6: at(scene, 4, 0.25), 7: at(scene, 4, 0.5), 8: at(scene, 4, 0.75), 9: at(scene, 5, 0.5) }[m] as number);
  const lit = ease(f, at(scene, 5, 0.1), 12);
  const cell = (x: number, y: number, t: number, txt: React.ReactNode, size: number, color: string = C.ink, weight = 800) => (
    <div style={{ position: 'absolute', left: x - 82, top: y, width: 164, textAlign: 'center', fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', wordSpacing: -5, ...fadeUp(f, t, 10) }}>{txt}</div>
  );
  const lbls: [string, number][] = [['block', rows.head + 6], ['from–to', rows.from + 4], ['how many', rows.many + 4], ['middle', rows.mid + 4], ['total', rows.tot + 4]];
  const stripShow = ease(f, at(scene, 0, 0.1), 10) * (1 - ease(f, at(scene, 1, 0), 8));
  const strip = (nums: number[], mids: number, cx: number, color: string) =>
    nums.map((n, i) => <Tile key={n} x={cx + (i - (nums.length - 1) / 2) * 80} y={775} w={72} size={48} label={n} fill={color} ring={i === mids ? AMB : undefined} o={stripShow} />);
  return (
    <>
      <Stage>
        {TB.map(([m]) => (
          <rect key={m} x={X(m) - 82} y={130} width={164} height={560} rx={20} fill={m % 2 ? C.violetSoft : C.primarySoft} opacity={ease(f, 0, 10)} />
        ))}
        <rect x={X(9) - 86} y={126} width={172} height={568} rx={22} fill="none" stroke={AMB} strokeWidth={8} opacity={lit} />
      </Stage>
      {lbls.map(([t, y]) => (
        <Text key={t} x={20} y={y} w={220} size={36} weight={800} color={C.muted}>
          {t}
        </Text>
      ))}
      {TB.map(([m, ft, many, mid, tot, sub]) => (
        <div key={m}>
          {cell(X(m), rows.head, 2 + m, m, 56, m % 2 ? MIN : PLS, 900)}
          {cell(X(m), rows.from, 4 + m, ft, 46)}
          {cell(X(m), rows.many, tManyMid(m), many, 56)}
          {cell(X(m), rows.mid, tMid(m), mid, 56)}
          {cell(X(m), rows.tot, tTot(m), tot, 60, m === 9 && lit > 0.5 ? C.green : C.ink, 900)}
          {cell(X(m), rows.sub, tTot(m) + 4, sub, 44, C.ink, 700)}
        </div>
      ))}
      {strip([1, 2, 3], 1, 400, MIN)}
      {strip([4, 5, 6, 7, 8], 2, 900, PLS)}
      <Eq cx={1000} y={715} tex={'(m+1)^2 - m^2 = 2m+1'} size={56} start={at(scene, 1, 0.2)} o={1 - ease(f, at(scene, 2, 0), 8)} />
      <Eq cx={1000} y={715} tex={'m^2 \\xrightarrow{\\;+\\,m\\;} m^2+m = m(m+1)'} size={56} start={at(scene, 2, 0.1)} />
    </>
  );
};

const SolPairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (i: number) => 150 + 180 * i;
  const tots = TB.map((r) => r[4]);
  const pr = [0, 2, 4, 6];
  const l6 = at(scene, 6, 1);
  const l5t = ease(f, at(scene, 5, 0.6), 12);
  return (
    <>
      <Chips x={660} y={125} size={40} green={l6} />
      {tots.map((t, i) => {
        const s = i % 2 ? 1 : -1;
        return <Tile key={i} x={X(i)} y={340} w={160} h={90} size={46} label={lab(t, s)} fill={col(s)} o={ease(f, i * 2, 8)} />;
      })}
      <Tile x={1790} y={340} w={160} h={90} size={46} label="100" color={C.muted} o={ease(f, at(scene, 5, 0.1), 10) * (1 - l5t)} ring={AMB} />
      <Tile x={1790} y={340} w={160} h={90} size={46} label="+100" fill={PLS} o={l5t} ring={AMB} />
      <Stage>
        {pr.map((i, j) => (
          <Bracket key={i} x1={X(i) - 70} x2={X(i + 1) + 70} y={395} o={ease(f, at(scene, 0, 0.3 + 0.15 * j), 10)} />
        ))}
      </Stage>
      {[['30-6=24', 1, 0], ['180-84=96', 1, 1], ['546-330=216', 2, 2], ['1224-840=384', 2, 3]].map(([tx, l, j], k) => (
        <Eq key={k} cx={(X(pr[j as number]) + X(pr[j as number] + 1)) / 2} y={(j as number) % 2 === 0 ? 435 : 495} tex={tx as string} size={50} start={at(scene, l as number, (j as number) % 2 === 0 ? 0.2 : 0.6)} />
      ))}
      <Eq cx={960} y={585} tex={'24 + 96 + 216 + 384 = 720'} size={72} start={at(scene, 3, 0.15)} o={1 - 0.6 * ease(f, at(scene, 4, 0), 10) - 0.4 * ease(f, at(scene, 5, 0.1), 10)} />
      <Eq cx={960} y={690} tex={'720 - 1710 = -990'} size={72} start={at(scene, 4, 0.55)} o={1 - ease(f, at(scene, 6, 0.1), 8)} />
      <Eq cx={960} y={690} tex={reveal('-990 + 100', '= -890', f >= at(scene, 6, 0.45))} size={80} color={C.green} start={at(scene, 6, 0.3)} />
      <Eq cx={900} y={590} tex={'100 = 10^2,\\ \\lfloor\\sqrt{100}\\rfloor = 10\\ \\to\\ +100'} size={54} start={at(scene, 5, 0.3)} />
      <Eq cx={1790} y={225} tex={'10^2'} size={52} start={at(scene, 5, 0.15)} />
      <Answer x={1680} y={640} value="B" start={l6} chime={CHIME} />
    </>
  );
};

const SolMatch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X3 = (i: number) => 510 + 150 * i;
  const X2 = (i: number) => 660 + 150 * i;
  const slide = ease(f, at(scene, 0, 0.1), 24);
  const l3 = ease(f, at(scene, 3, 0), 10);
  const l4 = ease(f, at(scene, 4, 0), 10);
  const gone = 1 - l4;
  const o1 = ease(f, 0, 8) * gone;
  const ends = ease(f, at(scene, 2, 0.15), 12);
  const struck = f >= at(scene, 5, 0.8);
  return (
    <>
      <div style={{ opacity: gone }}>
        {[9, 10, 11, 12, 13, 14, 15].map((k, i) => (
          <Tile key={k} x={X3(i)} y={300} w={116} size={58} label={k} fill={MIN} ring={i === 3 && slide > 0.9 ? AMB : (i === 0 || i === 6) && ends > 0.5 ? AMB : undefined} o={o1} />
        ))}
        {[4, 5, 6, 7, 8].map((k, i) => (
          <Tile key={k} x={X2(i)} y={lerp(700, 540, slide)} w={116} size={58} label={k} fill={PLS} ring={i === 2 && slide > 0.9 ? AMB : undefined} o={slide} />
        ))}
        <Stage>
          {[0, 1, 2, 3, 4].map((i) => {
            const p = ease(f, at(scene, 1, 0.1 + 0.12 * i), 10);
            return (
              <g key={i} opacity={p}>
                <line x1={X2(i)} y1={480} x2={X2(i)} y2={362} stroke={AMB} strokeWidth={6} />
                <rect x={X2(i) + 12} y={400} width={96} height={52} rx={14} fill="#fff" />
                <text x={X2(i) + 60} y={439} fontSize={44} fontWeight={900} textAnchor="middle" fill={AMB}>+6</text>
              </g>
            );
          })}
        </Stage>
      </div>
      <Eq cx={600} y={650} tex={'5 \\times 6 = 30'} size={64} start={at(scene, 1, 0.8)} o={gone * (1 - l3)} />
      <Eq cx={1300} y={650} tex={'9 + 15 = 24'} size={64} start={at(scene, 2, 0.5)} o={gone * (1 - l3)} />
      <Eq cx={900} y={630} tex={'30 + 24 = 54'} size={72} start={at(scene, 3, 0.15)} o={gone} />
      <Eq cx={900} y={715} tex={'54 = 6 \\times 9 = 6 \\times 3^2'} size={72} color={C.green} start={at(scene, 3, 0.5)} o={gone} />
      <Eq cx={1560} y={660} tex={'84 - 30 = 54'} size={50} color={C.muted} start={at(scene, 3, 0.7)} o={gone} />
      <Card x={60} y={190} w={470} o={ease(f, at(scene, 4, 0.05), 10)}>
        <div style={{ padding: '20px 34px', fontSize: 54, fontWeight: 800, lineHeight: 1.35 }}>
          <span style={{ color: MIN }}>m = 3:</span>
          <br />5 numbers,
          <br />6 bigger
        </div>
      </Card>
      <Eq cx={1200} y={190} tex={'\\text{block } m-1:\\ 2m-1 \\text{ numbers}'} size={56} start={at(scene, 4, 0.15)} />
      <Eq cx={1200} y={320} tex={'\\text{middles: } m(m+1)-(m-1)m = 2m'} size={56} start={at(scene, 4, 0.5)} />
      <div style={{ position: 'absolute', left: 560, top: 450, whiteSpace: 'nowrap', fontSize: 56, ...fadeUp(f, at(scene, 5, 0.1)) }}>
        <Tex tex={'\\text{matches: } (2m-1)\\cdot 2m = 4m^2'} size={56} />
        <span style={{ color: C.red }}>
          <Tex tex={struck ? '\\,\\cancel{-2m}' : '\\,-2m'} size={56} />
        </span>
      </div>
      <div style={{ position: 'absolute', left: 560, top: 570, whiteSpace: 'nowrap', fontSize: 56, ...fadeUp(f, at(scene, 5, 0.35)) }}>
        <Tex tex={'\\text{ends: } m^2+(m^2+2m) = 2m^2'} size={56} />
        <span style={{ color: C.red }}>
          <Tex tex={struck ? '\\,\\cancel{+2m}' : '\\,+2m'} size={56} />
        </span>
      </div>
      <Eq cx={1000} y={700} tex={'\\text{together: } 6m^2'} size={80} color={C.green} start={at(scene, 5, 0.6)} />
    </>
  );
};

const SolAll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (i: number) => 160 + 175 * i;
  const l6 = ease(f, at(scene, 6, 0.15), 12);
  const l5 = at(scene, 5, 1);
  const pr = [1, 3, 5, 7];
  return (
    <>
      <Text x={60} y={235} w={500} size={40} weight={800} color={C.muted} style={fadeUp(f, 0)}>
        block number
      </Text>
      {Array.from({ length: 9 }, (_, i) => (
        <Tile key={i} x={X(i)} y={330} w={150} h={90} size={56} label={i + 1} fill={col(i % 2 ? 1 : -1)} o={ease(f, i * 2, 8)} />
      ))}
      <Tile x={1790} y={330} w={150} h={90} size={56} label="100" fill={PLS} ring={AMB} o={ease(f, 20, 8)} />
      <Stage>
        {pr.map((i, j) => (
          <Bracket key={i} x1={X(i) - 70} x2={X(i + 1) + 70} y={395} o={ease(f, at(scene, 0, 0.3 + 0.15 * j), 10)} />
        ))}
        <Bracket x1={X(0) - 70} x2={X(0) + 70} y={395} o={ease(f, at(scene, 2, 0.1), 10)} />
      </Stage>
      {[3, 5, 7, 9].map((n, j) => (
        <Eq key={n} cx={(X(pr[j]) + X(pr[j] + 1)) / 2} y={440} tex={`-6\\cdot ${n}^2`} size={52} color={MIN} start={at(scene, 1, 0.1 + 0.15 * j)} />
      ))}
      <Eq cx={960} y={640} tex={'+\\,\\text{block } 2 - \\text{block } 3 = 30 - 84 = -54'} size={52} start={at(scene, 1, 0.65)} o={1 - ease(f, at(scene, 3, 0), 8)} />
      <Eq cx={300} y={525} tex={'-6 = -6\\cdot 1^2'} size={52} color={MIN} start={at(scene, 2, 0.3)} />
      <Eq cx={1000} y={540} tex={'1 + 9 + 25 + 49 + 81 = 165'} size={60} start={at(scene, 3, 0.2)} />
      <Eq cx={1000} y={640} tex={'-6 \\times 165 = -990'} size={64} start={at(scene, 4, 0.3)} />
      <Eq cx={1000} y={740} tex={reveal('-990 + 100', '= -890', f >= at(scene, 5, 0.69))} size={72} color={C.green} start={at(scene, 5, 0.3)} />
      <Answer x={1680} y={680} value="B" start={l5} chime={CHIME} />
      <div style={{ position: 'absolute', left: 150, top: 120, width: 1620, textAlign: 'center', opacity: l6 }}>
        <div style={{ display: 'inline-block', background: C.card, border: `6px solid ${C.primary}`, borderRadius: 30, padding: '12px 44px', fontSize: 54, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          many blocks → match and use <Tex tex="6m^2" size={60} />
        </div>
      </div>
    </>
  );
};

const Slot: React.FC<{ x: number; y: number; label: string; o?: number }> = ({ x, y, label, o = 1 }) => <Tile x={x} y={y} w={250} h={110} size={52} label={label} color={C.muted} dash o={o} />;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const card = (i: number) => ease(f, l(i, 0.05), 10) * (i < 3 ? 1 - ease(f, l(i + 1, 0.05), 8) : 1);
  return (
    <>
      <Chips x={480} y={135} size={40} green={0} red={{ 0: l(0, 0.1), 2: l(1, 0.1), 3: l(2, 0.1), 4: l(3, 0.1) }} />
      <Card x={160} y={260} w={1600} h={500} border={C.red} o={card(0)} />
      <Eq cx={800} y={320} tex={'720 - 1710 = -990'} size={90} color={C.red} start={l(0, 0.1)} o={card(0)} />
      <Slot x={1430} y={370} label="+100" o={ease(f, l(0, 0.5), 10) * card(0)} />
      <Text x={960} y={540} w={1600} size={56} weight={900} color={C.red} align="center" style={{ opacity: ease(f, l(0, 0.6), 10) * card(0) }}>the last number is missing</Text>

      <Card x={160} y={260} w={1600} h={500} border={C.red} o={card(1)} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', whiteSpace: 'nowrap', opacity: card(1) }}>
        <Tex tex={'-990 + 100\\ '} size={90} />
        <span style={{ color: C.red }}>
          <Tex tex={'+\\,100'} size={90} />
        </span>
        <Tex tex={'\\ = -790'} size={90} />
      </div>
      <Text x={960} y={540} w={1600} size={56} weight={900} color={C.red} align="center" style={{ opacity: ease(f, l(1, 0.6), 10) * card(1) }}>100 counted twice</Text>

      <Card x={160} y={260} w={1600} h={500} border={C.red} o={card(2)} />
      <Eq cx={960} y={320} tex={'24 + 96 + 216 + 384 = 720'} size={84} color={C.red} start={l(2, 0.1)} o={card(2)} />
      <Slot x={700} y={540} label="−1710" o={ease(f, l(2, 0.5), 10) * card(2)} />
      <Slot x={1020} y={540} label="+100" o={ease(f, l(2, 0.65), 10) * card(2)} />
      <Text x={1190} y={510} w={500} size={52} weight={900} color={C.red} style={{ opacity: ease(f, l(2, 0.7), 10) * card(2) }}>left out</Text>

      <Card x={160} y={260} w={1600} h={500} border={C.red} o={card(3)} />
      <Eq cx={960} y={320} tex={'+1\\ +2\\ +3\\ -4\\ -5\\ -6\\ \\cdots'} size={90} color={C.red} start={l(3, 0.05)} o={card(3)} />
      <Eq cx={960} y={500} tex={'\\lfloor\\sqrt{1}\\rfloor = 1,\\ \\text{odd} \\to -1'} size={70} start={l(3, 0.45)} o={card(3)} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={200} w={1720} h={450}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontSize: 50, fontWeight: 700, ...fadeUp(f, 0) }}>Same sign rule, but k stops at 40</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center', ...fadeUp(f, 6) }}>
          <Hl on={at(scene, 0, 0.55)}>
            <Tex tex={SUM40} size={120} />
          </Hl>
        </div>
      </Card>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={60} y={170} w={1180} h={470}>
        <div style={{ position: 'absolute', left: 50, top: 40, fontSize: 46, fontWeight: 700, color: C.muted }}>Same sign rule, k stops at 40</div>
        <div style={{ position: 'absolute', left: 50, top: 150 }}>
          <Tex tex={SUM40} size={96} />
        </div>
      </Card>
      <Text x={1560} y={110} w={460} size={50} align="center" style={fadeUp(f, 6)}>
        What is the sum?
      </Text>
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const N = [3, 5, 7, 9, 11];
  const x0 = 260;
  const ends = [3, 8, 15, 24, 35];
  const xs = N.reduce<number[]>((a, n) => [...a, a[a.length - 1] + 40 * n], [x0]);
  const strip = 1 - ease(f, at(scene, 3, 0), 10);
  const l3 = ease(f, at(scene, 3, 0.05), 12);
  const hl = ease(f, at(scene, 3, 0.4), 12);
  return (
    <>
      <div style={{ opacity: strip }}>
        {N.map((n, i) => (
          <div key={i}>
            <Block x={xs[i]} y={290} w={40 * n} h={100} s={i % 2 ? 1 : -1} label={String(i + 1)} o={ease(f, at(scene, 0, 0.1 + 0.12 * i), 10)} />
            <Text x={xs[i + 1] - 30} y={220} w={160} size={48} weight={800} align="center" color={C.ink} style={{ opacity: ease(f, at(scene, 0, 0.15 + 0.12 * i), 10) }}>
              {ends[i]}
            </Text>
          </div>
        ))}
        <Stage>
          <line x1={xs[5]} y1={270} x2={xs[5]} y2={420} stroke={C.ink} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, at(scene, 0, 0.7), 10)} />
          <Bracket x1={xs[0] + 6} x2={xs[1] - 6} y={410} o={ease(f, at(scene, 1, 0.1), 10)} />
          <Bracket x1={xs[1] + 6} x2={xs[3] - 6} y={410} o={ease(f, at(scene, 1, 0.3), 10)} />
          <Bracket x1={xs[3] + 6} x2={xs[5] - 6} y={410} o={ease(f, at(scene, 1, 0.5), 10)} />
        </Stage>
        <Eq cx={xs[5] + 120} y={200} tex={'36 = 6^2'} size={50} start={at(scene, 0, 0.7)} />
        <Eq cx={(xs[0] + xs[1]) / 2} y={470} tex={'-6\\cdot 1^2'} size={52} color={MIN} start={at(scene, 1, 0.2)} />
        <Eq cx={(xs[1] + xs[3]) / 2} y={470} tex={'-6\\cdot 3^2'} size={52} color={MIN} start={at(scene, 1, 0.4)} />
        <Eq cx={(xs[3] + xs[5]) / 2} y={470} tex={'-6\\cdot 5^2'} size={52} color={MIN} start={at(scene, 1, 0.6)} />
        <Eq cx={960} y={600} tex={'1 + 9 + 25 = 35'} size={64} start={at(scene, 2, 0.1)} />
      </div>
      <Eq cx={960} y={700} tex={'-6 \\times 35 = -210'} size={72} color={MIN} start={at(scene, 2, 0.5)} o={1 - l3} />
      <Eq cx={960} y={580} tex={'-6 \\times 35 = -210'} size={60} color={MIN} start={at(scene, 3, 0.05)} o={0.55} />
      {[36, 37, 38, 39, 40].map((k, i) => (
        <Tile key={k} x={660 + 150 * i} y={300} w={116} size={52} label={`+${k}`} fill={PLS} sc={i === 2 ? 1 + 0.3 * hl : 1} ring={i === 2 && hl > 0.5 ? AMB : undefined} o={l3 * ease(f, at(scene, 3, 0.05 + 0.08 * i), 8)} />
      ))}
      <Eq cx={960} y={450} tex={'5 \\times 38 = 190'} size={72} color={C.green} start={at(scene, 3, 0.6)} o={1} />
      <Eq cx={960} y={700} tex={reveal('-210 + 190', '= -20', f >= at(scene, 4, 0.77))} size={80} color={C.green} start={at(scene, 4, 0.1)} o={1} />
      <Answer x={1640} y={540} value="−20" start={at(scene, 4, 1)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const N = [3, 5, 7, 9, 11];
  const xs = N.reduce<number[]>((a, n) => [...a, a[a.length - 1] + 40 * n], [260]);
  const sq = [1, 4, 9, 16, 25];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 140, textAlign: 'center', ...fadeUp(f, 0) }}>
        <Tex tex={'\\lfloor\\sqrt{k}\\rfloor'} size={110} />
      </div>
      {N.map((n, i) => (
        <div key={i}>
          <Block x={xs[i]} y={340} w={40 * n} h={100} s={i % 2 ? 1 : -1} label={String(i + 1)} o={ease(f, at(scene, 0, 0.15 + 0.12 * i), 10)} />
          <Text x={xs[i]} y={455} w={80} size={50} weight={800} align="center" style={{ opacity: ease(f, at(scene, 0, 0.2 + 0.12 * i), 10) }}>
            {sq[i]}
          </Text>
        </div>
      ))}
      <Check x={480} y={570} start={at(scene, 1, 0.1)}>add in blocks</Check>
      <Check x={480} y={650} start={at(scene, 1, 0.4)}>pair neighbors</Check>
      <Check x={480} y={730} start={at(scene, 1, 0.7)}>check the end</Check>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-signs': SolSigns,
  'sol1-blocks': SolBlocks,
  'sol1-table': SolTable,
  'sol1-pairs': SolPairs,
  'sol2-match': SolMatch,
  'sol2-all': SolAll,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the sum and the first signs, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Plus or', <span key="m" style={{ color: C.red }}>Minus?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <Tex tex={SUM} size={74} />
      <div style={{ display: 'flex', gap: 14 }}>
        {[1, 2, 3].map((k) => (
          <div key={k} style={{ width: 120, height: 120, borderRadius: 18, background: MIN, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{`−${k}`}</div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        {['? 4', '? 5'].map((t) => (
          <div key={t} style={{ width: 120, height: 120, borderRadius: 18, background: GREY, color: C.muted, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
        ))}
        <div style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>…</div>
        <div style={{ width: 170, height: 120, borderRadius: 18, background: GREY, color: C.muted, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>? 100</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };

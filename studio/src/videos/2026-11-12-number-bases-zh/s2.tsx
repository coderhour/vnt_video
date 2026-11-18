import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Odo, Big, Chart, type Col, Chime, Click, Eq, F, GRN, Mk, Say, Tag, Toks, type TokS, VIO, AMB, BLU, num, tB, tD, tP, tV, tR, wheelsFrom, win, TICK } from './parts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ZH_FONT } from '../../lib/fonts';

const T = (scene: Scene, i: number, t: number) => at(scene, i, t);
const PAUSE = <span style={{ fontFamily: ZH_FONT }}>暂停，试一试<span style={{ color: C.primary }}>！</span></span>;

const Card: React.FC<{ x: number; y: number; w: number; start: number; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, w, start, out, children, size = 68 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, padding: '26px 44px', background: C.card, borderRadius: 34, boxShadow: '0 8px 30px rgba(30,40,80,0.09)', fontSize: size, fontWeight: 800, lineHeight: 1.25, ...s, opacity: o }}>
      {children}
    </div>
  );
};

// =====================================================================================
// Example 1: 2026 into base 8
export const Ex1: SceneComponent = ({ scene }) => (
  <Card x={260} y={300} w={1400} start={4} size={84}>
    把 <span style={{ color: GRN }}>2026</span> 写成<span style={{ color: VIO }}>八</span>进制。
    <br />
    它的各位数字之和是多少？
  </Card>
);

const RY = (i: number) => 215 + 90 * i; // ladder row tops
const RX = 900; // remainder column centre
const CH_X = 1100;
const CH_Y = 430;

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rem = [2, 5, 7, 3];
  const remAt = [T(scene, 1, 0.88), T(scene, 2, 0.4), T(scene, 2, 0.9), T(scene, 3, 0.3)];
  const land = [0.55, 0.65, 0.75, 0.85].map((t) => T(scene, 3, t)); // 3 7 5 2 -> columns 0..3
  const fly = (k: number) => F(f, land[k] - 18, 18); // k = 0 -> digit 3 (rem index 3)
  const order = [3, 2, 1, 0]; // column c takes rem[order[c]]
  const cols: Col[] = [0, 1, 2, 3].map((c) => ({
    boxAt: T(scene, 3, 0.3),
    headAt: [T(scene, 4, 0.56), T(scene, 4, 0.7), T(scene, 4, 0.82), T(scene, 4, 0.92)][c],
    head: ['512', '64', '8', '1'][c],
    tag: c === 0 ? '8^3' : c === 1 ? '8^2' : undefined,
    tagAt: c === 0 ? T(scene, 4, 0.56) : T(scene, 4, 0.7),
    tagOut: c === 0 ? T(scene, 4, 0.76) : T(scene, 4, 0.88),
    slot: true,
    digit: String(rem[order[c]]),
    digitAt: land[c],
    prod: ['1536', '448', '40', '2'][c],
    prodAt: [T(scene, 5, 0.12), T(scene, 5, 0.34), T(scene, 5, 0.55), T(scene, 5, 0.72)][c],
  }));
  const rowTok = (i: number, a: number, parts: TokS[]) => <Toks key={i} y={RY(i)} x={120} toks={parts} size={60} />;
  const arrowO = F(f, T(scene, 3, 0.4), 10);
  const chipO = F(f, T(scene, 3, 0.05), 10);
  void chipO;
  return (
    <>
      <Tag x={120} y={118} start={T(scene, 0, 0.5)} color={VIO} size={46}>化成八进制 → 8 个一捆</Tag>
      {rowTok(0, 0, [
        { tex: '2026 \\div 8 =', at: T(scene, 1, 0.02) },
        { tex: '253', at: T(scene, 1, 0.55) },
        { tex: `\\ \\text{余}\\ ${tD('2')}`, at: T(scene, 1, 0.85) },
      ])}
      {rowTok(1, 0, [
        { tex: '253 \\div 8 =', at: T(scene, 2, 0.02) },
        { tex: '31', at: T(scene, 2, 0.2) },
        { tex: `\\ \\text{余}\\ ${tD('5')}`, at: T(scene, 2, 0.4) },
      ])}
      {rowTok(2, 0, [
        { tex: '31 \\div 8 =', at: T(scene, 2, 0.5) },
        { tex: '3', at: T(scene, 2, 0.7) },
        { tex: `\\ \\text{余}\\ ${tD('7')}`, at: T(scene, 2, 0.9) },
      ])}
      <Tag x={120} y={RY(3) + 6} start={T(scene, 3, 0.05)} color={GRN} size={50}>3 {'<'} 8：停，余 3</Tag>
      {/* remainder column */}
      {rem.map((r, i) => {
        const o = F(f, remAt[i], 10);
        const col = order.indexOf(i); // column this remainder flies to
        const p = fly(col);
        const tx = CH_X + col * 184 + 80;
        const ty = CH_Y + 75;
        const sx = RX;
        const sy = RY(i) + 38;
        const x = sx + (tx - sx) * p;
        const y = sy + (ty - sy) * p;
        const gone = F(f, land[col] + 2, 4);
        return (
          <div key={i} style={{ position: 'absolute', left: x - 40, top: y - 45, width: 80, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64 + 36 * p, fontWeight: 900, color: AMB, opacity: o * (1 - gone), pointerEvents: 'none' }}>
            {r}
          </div>
        );
      })}
      {arrowO > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: arrowO * (1 - F(f, T(scene, 3, 0.95), 8)) }}>
          <line x1={1000} y1={RY(3) + 60} x2={1000} y2={RY(0) + 20} stroke={AMB} strokeWidth={9} strokeLinecap="round" />
          <path d={`M ${975} ${RY(0) + 52} L 1000 ${RY(0) + 18} L ${1025} ${RY(0) + 52}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <Say x={780} y={590} start={T(scene, 3, 0.45)} w={300} size={42} color={C.muted}>从下往上读</Say>
      <Chart
        x={CH_X}
        y={CH_Y}
        cols={cols}
        arrows={[
          { at: T(scene, 4, 0.7), label: '×8' },
          { at: T(scene, 4, 0.82), label: '×8' },
          { at: T(scene, 4, 0.92), label: '×8' },
        ]}
      />
      <Toks y={140} x={CH_X + 120} toks={[{ tex: num('3752', 8), at: land[3] }]} size={96} />
      <Toks y={730} cx={1330} toks={[
        { tex: '1536', at: T(scene, 5, 0.12) },
        { tex: '+ 448', at: T(scene, 5, 0.34) },
        { tex: '+ 40', at: T(scene, 5, 0.55) },
        { tex: '+ 2', at: T(scene, 5, 0.72) },
        { tex: `= ${tV('2026')}`, at: T(scene, 5, 0.9) },
      ]} size={64} />
      <Mk x={1775} y={736} ok start={T(scene, 5, 0.96)} />
      <Toks y={650} x={120} toks={[
        { tex: `${tD('3')} + ${tD('7')} + ${tD('5')} + ${tD('2')}`, at: T(scene, 6, 0.3) },
        { tex: '=', at: T(scene, 6, 0.8) },
      ]} size={72} />
      <Big x={720} y={640} start={T(scene, 6, 0.88)} size={72}>17</Big>
      <Chime at={T(scene, 6, 0.97)} />
      <Click at={T(scene, 3, 0.55)} v={0.15} />
    </>
  );
};

// =====================================================================================
// Example 2: same number of digits in base 4 and 5
const CHOICES = ['46', '50', '53', '56', '63'];
const Choices2: React.FC<{ y: number; start: number; x?: number; grey?: number[]; greyAt?: number[]; rightAt?: number; tags?: Record<number, { text: string; at: number; dy?: number }>; size?: number }> = ({ y, start, x = 330, greyAt, rightAt, tags, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CHOICES.map((c, i) => {
        const g = greyAt?.[i] === undefined ? 0 : ease(f, greyAt[i], 8);
        const r = i === 2 && rightAt !== undefined ? ease(f, rightAt, 8) : 0;
        return (
          <div key={c} style={{ position: 'relative', ...fadeUp(f, start + i * 3, 10), background: r > 0 ? C.green : g > 0 ? '#d9dce4' : C.card, color: r > 0 ? '#fff' : g > 0 ? '#8e94a3' : C.ink, borderRadius: 18, padding: '10px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {tags?.[i] && (
              <div style={{ position: 'absolute', left: -40, right: -40, top: size * 1.55 + (tags[i].dy ?? 0), textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, tags[i].at, 8) }}>{tags[i].text}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const Q2: React.FC<{ s1: number; s2: number; dim?: number }> = ({ s1, s2 }) => (
  <>
    <Card x={100} y={170} w={1260} start={s1} size={64}>
      小于 <b>100</b> 的正整数
    </Card>
    <Card x={100} y={330} w={1260} start={s2} size={64}>
      在<span style={{ color: VIO }}>四</span>进制和<span style={{ color: VIO }}>五</span>进制里位数一样的，有多少个？
    </Card>
  </>
);

export const Ex2: SceneComponent = ({ scene }) => (
  <>
    <Q2 s1={T(scene, 0, 0.2)} s2={T(scene, 1, 0.1)} />
    <Choices2 y={560} x={100} start={T(scene, 2, 0.25)} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Q2 s1={0} s2={0} />
    <Choices2 y={560} x={100} start={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={620} tick={TICK} label={PAUSE} />
  </>
);

// Figure B
const NX = (n: number) => 230 + 14 * (n - 1);
const cutX = (n: number) => NX(n) - 7; // cut between n-1 and n
const EDGE0 = NX(1) - 7;
const EDGE1 = NX(99) + 7;
const Y4 = 380;
const Y5 = 480;
const BARH = 50;
const SEG4 = [[1, 4], [4, 16], [16, 64], [64, 100]];
const SEG5 = [[1, 5], [5, 25], [25, 100]];
const shade = (k: number) => ['rgba(123,97,255,0.16)', 'rgba(123,97,255,0.34)', 'rgba(123,97,255,0.55)', 'rgba(123,97,255,0.78)'][k];

const Seg: React.FC<{ y: number; segs: number[][]; at: number[]; f: number }> = ({ y, segs, at: ats, f }) => (
  <g>
    <rect x={EDGE0} y={y} width={EDGE1 - EDGE0} height={BARH} rx={8} fill="#eceef5" />
    {segs.map(([a, b], k) => {
      const x0 = a === 1 ? EDGE0 : cutX(a);
      const x1 = b === 100 ? EDGE1 : cutX(b);
      const o = ease(f, ats[k], 8);
      return (
        <g key={k} opacity={o}>
          <rect x={x0} y={y} width={x1 - x0} height={BARH} fill={shade(k)} stroke="#fff" strokeWidth={2} />
          {x1 - x0 >= 40 && (
            <text x={(x0 + x1) / 2} y={y + BARH / 2 + 1} fill={k >= 2 ? '#fff' : C.ink} fontSize={40} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{k + 1}</text>
          )}
        </g>
      );
    })}
  </g>
);

const Band: React.FC<{ a: number; b: number; f: number; start: number; color?: string; dash?: boolean; h?: [number, number]; fill?: number }> = ({ a, b, f, start, color = C.green, dash, h = [Y4 - 14, Y5 + BARH + 14], fill = 0.2 }) => {
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const x0 = a === 1 ? EDGE0 : cutX(a);
  const x1 = b >= 99 ? EDGE1 : cutX(b + 1);
  return <rect x={x0} y={h[0]} width={x1 - x0} height={h[1] - h[0]} rx={8} fill={dash ? 'none' : color} fillOpacity={fill} stroke={color} strokeWidth={dash ? 6 : 5} strokeDasharray={dash ? '12 8' : undefined} opacity={o} />;
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => T(scene, i, k);
  const c4 = [t(1, 0.15), t(1, 0.28), t(1, 0.42)]; // cuts 4, 16, 64
  const c5 = [t(1, 0.6), t(1, 0.75)]; // cuts 5, 25
  const lab = (x: number, y: number, tex: string, o: number, anchor: 'start' | 'end' | 'middle' = 'middle') => {
    const w = 360;
    const left = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    return (
      <div style={{ position: 'absolute', left, width: w, top: y, display: 'flex', justifyContent: anchor === 'start' ? 'flex-start' : anchor === 'end' ? 'flex-end' : 'center', opacity: o, whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={46} color={C.ink} />
      </div>
    );
  };
  const hatchO = F(f, t(4, 0.6), 12);
  const iconEv: [number, number][] = [[0, 0], [t(0, 0.4), 9]];
  return (
    <>
      <Tag x={330} y={118} start={t(0, 0.3)} out={t(2, 0.0)} color={VIO} size={46}>每到一个乘方，多一位</Tag>
      <div style={{ opacity: F(f, t(0, 0.35)) * (1 - F(f, t(2, 0.0), 10)) }}>
        <Odo cx={1640} cy={165} chs={wheelsFrom(3, 3, iconEv)} w={64} h={84} pitch={76} fs={54} />
      </div>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <defs>
          <pattern id="hatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={14} height={14} fill="#eef0f5" />
            <rect width={5} height={14} fill="#b9bfcc" />
          </pattern>
        </defs>
        <text x={EDGE0 - 10} y={Y4 + 26} fill={VIO} fontSize={44} fontWeight={900} textAnchor="end" dominantBaseline="central" fontFamily="inherit" opacity={0}>四进制</text>
        <Seg y={Y4} segs={SEG4} at={[c4[0], c4[0], c4[1], c4[2]]} f={f} />
        <Seg y={Y5} segs={SEG5} at={[c5[0], c5[0], c5[1]]} f={f} />
        {/* axis */}
        <line x1={EDGE0} y1={610} x2={EDGE1} y2={610} stroke="#94a3b8" strokeWidth={4} />
        {[1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 99].map((n) => (
          <g key={n}>
            <line x1={NX(n)} y1={602} x2={NX(n)} y2={618} stroke="#94a3b8" strokeWidth={4} />
            <text x={NX(n)} y={652} fill={C.muted} fontSize={36} fontWeight={800} textAnchor="middle" fontFamily="inherit">{n}</text>
          </g>
        ))}
        {/* cut ticks */}
        {[4, 16, 64].map((n, i) => (
          <line key={n} x1={cutX(n)} x2={cutX(n)} y1={Y4 - 16} y2={Y4} stroke={VIO} strokeWidth={5} opacity={ease(f, c4[i], 8)} />
        ))}
        {[5, 25].map((n, i) => (
          <line key={n} x1={cutX(n)} x2={cutX(n)} y1={Y5 + BARH} y2={Y5 + BARH + 16} stroke={VIO} strokeWidth={5} opacity={ease(f, c5[i], 8)} />
        ))}
        <line x1={1700} x2={1700} y1={Y5 + BARH} y2={Y5 + BARH + 16} stroke="#a0a6b4" strokeWidth={5} strokeDasharray="6 5" opacity={ease(f, t(1, 0.9), 8)} />
        {/* overlap bands */}
        <Band a={1} b={3} f={f} start={t(2, 0.2)} />
        <Band a={5} b={15} f={f} start={t(3, 0.1)} />
        <Band a={25} b={63} f={f} start={t(4, 0.1)} />
        {/* mismatch stretches hatched grey */}
        <g opacity={hatchO}>
          {[[4, 4], [16, 24], [64, 99]].map(([a, b], i) => {
            const x0 = cutX(a);
            const x1 = b >= 99 ? EDGE1 : cutX(b + 1);
            return <rect key={i} x={x0} y={Y4 - 14} width={x1 - x0} height={Y5 + BARH + 14 - (Y4 - 14)} fill="url(#hatch)" opacity={0.35} />;
          })}
        </g>
        {/* red ghost bands (choice D) */}
        <Band a={1} b={4} f={f} start={t(8, 0.3)} color={C.red} dash h={[Y4 - 24, Y5 + BARH + 24]} />
        <Band a={5} b={16} f={f} start={t(8, 0.45)} color={C.red} dash h={[Y4 - 24, Y5 + BARH + 24]} />
        <Band a={25} b={64} f={f} start={t(8, 0.6)} color={C.red} dash h={[Y4 - 24, Y5 + BARH + 24]} />
        {/* choice E: every number up to 63 */}
        <rect x={EDGE0} y={598} width={cutX(64) - EDGE0} height={24} rx={10} fill={C.red} fillOpacity={0.25} stroke={C.red} strokeWidth={5} strokeDasharray="12 8" opacity={ease(f, t(9, 0.35), 10)} />
        <text x={EDGE0 - 14} y={Y4 + 26} fill={VIO} fontSize={42} fontWeight={900} textAnchor="end" dominantBaseline="central" fontFamily="inherit" opacity={ease(f, t(1, 0.05), 8)}>四进制</text>
        <text x={EDGE0 - 14} y={Y5 + 26} fill={VIO} fontSize={42} fontWeight={900} textAnchor="end" dominantBaseline="central" fontFamily="inherit" opacity={ease(f, t(1, 0.05), 8)}>五进制</text>
      </svg>
      {/* labels */}
      {lab(cutX(4), Y4 - 76, `4 = ${num('10', 4)}`, F(f, c4[0], 8), 'end')}
      {lab(cutX(16), Y4 - 76, `16 = ${num('100', 4)}`, F(f, c4[1], 8), 'start')}
      {lab(cutX(64), Y4 - 76, `64 = ${num('1000', 4)}`, F(f, c4[2], 8), 'middle')}
      {lab(cutX(5), Y5 + 66, `5 = ${num('10', 5)}`, F(f, c5[0], 8), 'start')}
      {lab(cutX(25), Y5 + 66, `25 = ${num('100', 5)}`, F(f, c5[1], 8), 'start')}
      <div style={{ position: 'absolute', left: 1500, width: 380, top: Y5 + 62, textAlign: 'right', color: '#a0a6b4', opacity: F(f, t(1, 0.9), 8), lineHeight: 1.1 }}>
        <Tex tex={`125 = ${num('1000', 5)}`} size={46} color="#a0a6b4" />
        <div style={{ fontSize: 40, fontWeight: 800 }}>超过 99</div>
      </div>
      {/* results row */}
      <Tag x={150} y={705} start={t(2, 0.75)} color={C.green} size={52}>1–3: 3</Tag>
      <Toks y={700} x={470} toks={[{ tex: '15 - 5 + 1', at: t(3, 0.45) }, { tex: `= ${tV('11')}`, at: t(3, 0.88) }]} size={64} />
      <Toks y={700} x={1100} toks={[{ tex: '63 - 25 + 1', at: t(4, 0.4) }, { tex: `= ${tV('39')}`, at: t(4, 0.88) }]} size={64} />
      <Toks y={785} cx={960} toks={[{ tex: '3 + 11 + 39', at: t(5, 0.1) }, { tex: `= ${tV('53')}`, at: t(5, 0.85) }]} size={80} out={t(6, 0.0)} />
      <Chime at={t(5, 0.97)} />
      <div style={{ opacity: F(f, t(5, 0.0), 10) }}>
        <Choices2
          y={118}
          x={420}
          start={t(5, 0.0)}
          size={46}
          rightAt={t(5, 0.85)}
          greyAt={[t(7, 0.55), t(6, 0.55), undefined as unknown as number, t(8, 0.2), t(9, 0.15)]}
          tags={{ 0: { text: '99 − 53', at: t(7, 0.65) }, 1: { text: '11 + 39', at: t(6, 0.65) }, 3: { text: '4 + 12 + 40', at: t(8, 0.25) }, 4: { text: '1 到 63：全部', at: t(9, 0.2), dy: 48 } }}
        />
      </div>
      <Mk x={1500} y={801} ok start={t(5, 0.93)} out={t(6, 0.0)} />
    </>
  );
};

// =====================================================================================
// Example 3: reversed digits
const Sq: React.FC<{ x: number; y: number; size?: number; s: string; o?: number; glow?: number; color?: string }> = ({ x, y, size = 120, s, o = 1, glow = 0, color = AMB }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size * 0.2, background: '#fff', border: `6px solid ${glow > 0 ? AMB : color}`, boxShadow: glow > 0 ? `0 0 ${34 * glow}px rgba(245,159,10,${0.9 * glow})` : '0 6px 18px rgba(30,40,80,0.10)', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, color, opacity: o }}>
    {s}
  </div>
);
const sub = (b: number | string) => `{}_{${tB(String(b))}}`;

const Ex3Cards: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const a = pause ? 0 : T(scene, 0, 0.2);
  const a2 = pause ? 0 : T(scene, 1, 0.1);
  const rev = pause ? 1 : F(f, T(scene, 1, 0.35), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 190, top: 205, opacity: F(f, a), fontSize: 100, fontWeight: 900, color: GRN }}>N =</div>
      {['x', 'y', 'z'].map((s, i) => <Sq key={s} x={470 + i * 150} y={210} s={s} o={F(f, a + i * 4)} />)}
      <div style={{ position: 'absolute', left: 925, top: 215, opacity: F(f, a + 8) }}><Tex tex={sub(6)} size={110} /></div>
      {['z', 'y', 'x'].map((s, i) => <Sq key={s} x={470 + i * 150} y={470} s={s} o={F(f, a2 + i * 4)} />)}
      <div style={{ position: 'absolute', left: 925, top: 475, opacity: F(f, a2 + 8) }}><Tex tex={sub(11)} size={110} /></div>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: rev }}>
        {[[0, 2], [1, 1], [2, 0]].map(([a1, b1], i) => {
          const x1 = 470 + a1 * 150 + 60;
          const x2 = 470 + b1 * 150 + 60;
          const ang = Math.atan2(128, x2 - x1);
          const h = (q: number) => `${x2 - 24 * Math.cos(ang + q)} ${462 - 24 * Math.sin(ang + q)}`;
          return (
            <g key={i} stroke={VIO} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1={x1} y1={340} x2={x2} y2={462} strokeDasharray="2 12" />
              <path d={`M ${h(0.5)} L ${x2} 462 L ${h(-0.5)}`} />
            </g>
          );
        })}
      </svg>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 770, textAlign: 'center', fontSize: 54, fontWeight: 800, color: C.muted, opacity: pause ? 1 : F(f, T(scene, 0, 0.55)) }}>x、y、z 是数字</div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 640, textAlign: 'center', fontSize: 96, fontWeight: 900, color: GRN, opacity: pause ? 1 : F(f, T(scene, 1, 0.8)) }}>N = ?</div>
    </>
  );
};

export const Ex3: SceneComponent = ({ scene }) => <Ex3Cards scene={scene} />;
export const Try3: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: -150, top: 0, width: 1920, height: 1080 }}>
      <Ex3Cards scene={scene} pause />
    </div>
    <Countdown scene={scene} seconds={5} x={1560} y={620} tick={TICK} label={PAUSE} />
  </>
);

const C1X = 70;
const C1Y = 270;
const C2Y = 580;
const RGX = 760;

const dg = (f: number, steps: [number, string][]) => {
  let s = steps[0][1];
  steps.forEach(([t, v]) => {
    if (f >= t) s = v;
  });
  return s;
};

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => T(scene, i, k);
  const zFill = t(5, 0.88);
  const fill = t(7, 0.78);
  const chk = t(9, 0.5);
  const d1 = [dg(f, [[0, 'x'], [fill, '4']]), dg(f, [[0, 'y'], [fill, '4']]), dg(f, [[0, 'z'], [zFill, '1']])];
  const d2 = [dg(f, [[0, 'z'], [zFill, '1']]), dg(f, [[0, 'y'], [fill, '4']]), dg(f, [[0, 'x'], [fill, '4']])];
  const heads1 = ['36', '6', '1'];
  const heads2 = ['121', '11', '1'];
  const hT1 = [t(1, 0.04), t(1, 0.12), t(1, 0.2)];
  const hT2 = [t(1, 0.5), t(1, 0.57), t(1, 0.64)];
  const c1: Col[] = heads1.map((h, i) => ({
    head: h, headAt: hT1[i], boxAt: 0, digit: d1[i], digitAt: 0, slot: true,
    tag: i === 0 ? '6^2' : undefined, tagAt: hT1[0], tagOut: t(1, 0.3),
    prod: ['144', '24', '1'][i], prodAt: [t(8, 0.1), t(8, 0.35), t(8, 0.6)][i],
  }));
  const c2: Col[] = heads2.map((h, i) => ({
    head: h, headAt: hT2[i], boxAt: 0, digit: d2[i], digitAt: 0, slot: true,
    tag: i === 0 ? '11^2' : undefined, tagAt: hT2[0], tagOut: t(1, 0.78),
    prod: ['121', '44', '4'][i], prodAt: [t(10, 0.1), t(10, 0.35), t(10, 0.6)][i],
  }));
  const glow = (t0: number) => ease(f, t0, 8) * (1 - ease(f, t0 + 40, 14));
  const outA = t(3, 0.0);
  const outB = t(4, 0.0);
  const outAll = t(8, 0.0);
  const outP = t(6, 0.0);
  const outD = t(5, 0.0);
  const R = (y: number, tex: string, start: number, out?: number, size = 56, bg = false) => <Eq x={RGX} y={y} start={start} out={out} tex={tex} size={size} bg={bg} />;
  const L = (c: string) => tD(c);
  return (
    <>
      <Chart x={C1X} y={C1Y} cols={c1} bw={130} bh={120} digSize={86} prodSize={52} headSize={50} />
      <div style={{ position: 'absolute', left: 530, top: C1Y + 20, opacity: 1 }}><Tex tex={sub(6)} size={100} /></div>
      <Chart x={C1X} y={C2Y} cols={c2} bw={130} bh={120} digSize={86} prodSize={52} headSize={50} />
      <div style={{ position: 'absolute', left: 530, top: C2Y + 20 }}><Tex tex={sub(11)} size={100} /></div>
      <Eq x={RGX} y={130} start={0} tex={`${tV('N')} = ?`} size={72} out={t(8, 0.8)} />
      <Big x={RGX} y={118} start={t(8, 0.85)} size={72}>N = 169</Big>
      {R(230, `${tV('N')} = ${tP('36')}${L('x')} + ${tP('6')}${L('y')} + ${L('z')}`, t(1, 0.45), outB)}
      {R(315, `${tV('N')} = ${tP('121')}${L('z')} + ${tP('11')}${L('y')} + ${L('x')}`, t(1, 0.97), outB)}
      {R(410, `${tP('36')}${L('x')} + ${tP('6')}${L('y')} + ${L('z')} = ${tP('121')}${L('z')} + ${tP('11')}${L('y')} + ${L('x')}`, t(2, 0.1), outB, 56)}
      {R(495, `${tP('36')}${L('x')} - ${L('x')} = ${tP('121')}${L('z')} - ${L('z')} + ${tP('11')}${L('y')} - ${tP('6')}${L('y')}`, t(2, 0.35), outB, 56)}
      {R(580, `35${L('x')} = 120${L('z')} + 5${L('y')}`, t(2, 0.62), outB)}
      {R(665, `7${L('x')} = 24${L('z')} + ${L('y')}`, t(3, 0.6), t(7, 0.0))}
      <Tag x={RGX} y={230} start={t(4, 0.1)} out={outD} color={AMB} size={46}>六进制的数字 ≤ 5</Tag>
      {R(320, `7${L('x')} \\le 35`, t(4, 0.7), outD)}
      <Tag x={RGX} y={230} start={t(5, 0.25)} out={outP} color={VIO} size={46}>z 是首位 → z ≠ 0</Tag>
      {R(320, `7${L('x')} = 24${L('z')} + ${L('y')} \\ge 24${L('z')}`, t(5, 0.35), outP)}
      <Eq x={RGX} y={410} start={t(5, 0.6)} out={outP} tex={`${tR(`z = 2: 24 \\cdot 2 = 48 > 35`)}`} size={52} />
      <Mk x={RGX + 760} y={415} ok={false} start={t(5, 0.68)} out={outP} />
      <Eq x={RGX} y={500} start={zFill} out={outP} tex={`${L('z')} = 1`} size={64} />
      {R(740, `7${L('x')} = 24 + ${L('y')}`, t(6, 0.42), t(7, 0.0))}
      <NumStrip scene={scene} />
      {R(540, `${L('x')} = 28 \\div 7 = 4`, t(7, 0.2), outAll)}
      {R(630, `${L('y')} = 28 - 24 = 4`, t(7, 0.45), outAll)}
      <Tag x={RGX} y={720} start={fill} out={outAll} color={GRN} size={56}>
        <Tex tex="441_{6}" size={60} color="#fff" />
      </Tag>
      <Toks y={490} x={RGX} toks={[
        { tex: '144', at: t(8, 0.1) },
        { tex: '+ 24', at: t(8, 0.35) },
        { tex: '+ 1', at: t(8, 0.6) },
        { tex: `= ${tV('169')}`, at: t(8, 0.85) },
      ]} size={72} />
      <Chime at={t(8, 0.97)} />
      <Toks y={620} x={RGX} toks={[
        { tex: '121', at: t(10, 0.1) },
        { tex: '+ 44', at: t(10, 0.35) },
        { tex: '+ 4', at: t(10, 0.6) },
        { tex: `= ${tV('169')}`, at: t(10, 0.85) },
      ]} size={72} />
      <Mk x={1470} y={635} ok start={t(10, 0.93)} />
      <GlowAll f={f} t0={t(8, 0.85)} />
      <span style={{ display: 'none' }}>{glow(0) + chk}</span>
    </>
  );
};

const GlowAll: React.FC<{ f: number; t0: number }> = ({ f, t0 }) => {
  const o = ease(f, t0, 8) * (1 - ease(f, t0 + 50, 20));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 60, top: 258, width: 460, height: 134, borderRadius: 28, boxShadow: `0 0 0 6px rgba(245,159,10,${o}), 0 0 50px rgba(245,159,10,${o * 0.6})`, pointerEvents: 'none' }} />;
};

const NumStrip: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => T(scene, i, k);
  const ns = [24, 25, 26, 27, 28, 29];
  const circ = ease(f, t(6, 0.88), 10);
  const out = 1 - ease(f, t(8, 0.0), 10);
  return (
    <div style={{ position: 'absolute', left: RGX, top: 400, display: 'flex', gap: 22, opacity: out }}>
      {ns.map((n, i) => {
        const o = ease(f, t(6, 0.6 + i * 0.02), 8);
        const hit = n === 28 ? circ : 0;
        return (
          <div key={n} style={{ position: 'relative', width: 96, height: 96, borderRadius: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: hit > 0 ? '#fff' : C.ink, background: hit > 0 ? C.green : C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: o, transform: `scale(${1 + 0.1 * hit})` }}>
            {n}
          </div>
        );
      })}
    </div>
  );
};
void [win];

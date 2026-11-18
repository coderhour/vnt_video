import { useCurrentFrame } from 'remotion';
import { fadeUp } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import { ChipT, F, HBrace, PRow, SLATE, T, TexAt, VBrace } from './figs';
import { Chime, Chips, TICK, VIO, pulse, tBl, tN, tP, type ChipState } from './parts';

const TX = (s: string) => <Tex tex={s} size={46} />;
const QCard: React.FC<{ x?: number; y?: number; w?: number; children: React.ReactNode }> = ({ x = 900, y = 130, w = 900, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '22px 34px', fontSize: 44, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

// ============================================================================================
// Example 1: Figure E1, the band between a 100-square and a 50-square (5 px per unit)
// ============================================================================================
const EX = 300;
const EY = 780; // bottom
const E1: React.FC<{ line?: number; fill?: number; grey?: number; greyOut?: number; glow?: number; b100?: number; b50?: number }> = ({ line = 1, fill = 0, grey = 0, greyOut = 0, glow = 0, b100 = 0, b50 = 0 }) => {
  return (
    <>
      <Stage>
        <rect x={EX} y={EY - 500} width={500} height={500} fill={`rgba(245,159,10,${0.3 * fill})`} stroke={fill > 0 ? C.amber : SLATE} strokeWidth={fill > 0 ? 5 : 4} opacity={line} strokeDasharray={fill > 0 ? undefined : '14 10'} />
        <rect x={EX} y={EY - 250} width={250} height={250} fill={`rgba(100,116,139,${0.55 * grey * (1 - greyOut)})`} stroke={SLATE} strokeWidth={4} opacity={grey} />
        <rect x={EX + 2} y={EY - 248} width={246} height={246} fill={`rgba(246,247,251,${greyOut})`} stroke={C.amber} strokeWidth={4 * greyOut} opacity={grey} />
        {glow > 0 && <rect x={EX - 6} y={EY - 506} width={512} height={512} fill="none" stroke={C.green} strokeWidth={9} opacity={glow} />}
        <HBrace x0={EX} x1={EX + 500} y={EY - 512} color={C.ink} o={b100} />
        <VBrace y0={EY - 250} y1={EY} x={EX - 14} color={SLATE} o={b50} />
      </Stage>
      <TexAt x={EX + 250} y={EY - 575} tex="100" size={60} o={b100} />
      <TexAt x={EX - 90} y={EY - 125} tex="50" size={56} o={b50} color={SLATE} />
    </>
  );
};

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      
      <QCard x={900} y={250} w={880}>
        <Mark on={at(scene, 0, 0.4)}>从 {TX('101')} 到 {TX('199')} 的所有奇数之和</Mark>是多少？
      </QCard>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const PX = 900;
  const ys = [250, 335, 415, 500, 585, 665, 750];
  const reveal = a(4, 0.8);
  const greyFadeAt = a(4, 0.04);
  const band = F(f, reveal, 10);
  const pop = Math.min(1, Math.max(0, (f - reveal) / 8));
  return (
    <>
      <E1
        line={F(f, a(2, 0.02), 14)}
        fill={F(f, a(2, 0.4), 20)}
        grey={F(f, a(3, 0.05), 16)}
        greyOut={F(f, greyFadeAt, 16)}
        glow={pulse(f, reveal + 4, reveal + 26)}
        b100={F(f, a(2, 0.12), 10)}
        b50={F(f, a(3, 0.3), 10) * (1 - F(f, greyFadeAt, 10))}
      />
      <TexAt x={PX + 400} y={150} tex={`101 + 103 + \\cdots + 199 = \\,?`} size={52} color={C.muted} o={F(f, 4, 10)} />
      <ChipT x={PX} y={ys[0] - 6} start={a(0, 0.17)} bg={VIO} tex="n^2" size={52} />
      <ChipT x={PX + 190} y={ys[0] - 6} start={a(0, 0.4)} bg={C.amber}>从 1 开始</ChipT>
      <PRow x={PX} y={ys[1]} size={54} parts={[[`2${tN('n')} - 1`, a(1, 0.15)], [`= 199`, a(1, 0.55)]]} />
      <PRow x={PX} y={ys[2]} size={54} parts={[[`${tN('n')} = 100`, a(1, 0.8)]]} />
      <PRow x={PX} y={ys[3]} size={54} parts={[[`1 + 3 + \\cdots + 199`, a(2, 0.1)], [`= 100^2`, a(2, 0.45)], [`= ${tP('10000')}`, a(2, 0.72)]]} />
      <PRow x={PX} y={ys[4]} size={54} parts={[[`2${tN('n')} - 1 = 99`, a(3, 0.3)], [`\\Rightarrow ${tN('n')} = 50`, a(3, 0.5)]]} />
      <PRow x={PX} y={ys[5]} size={54} parts={[[`1 + 3 + \\cdots + 99`, a(3, 0.6)], [`= 50^2`, a(3, 0.74)], [`= ${tP('2500')}`, a(3, 0.86)]]} />
      <PRow x={PX} y={ys[6]} size={54} parts={[[`10000 - 2500`, a(4, 0.1)], [`= ${tP('7500')}`, reveal]]} />
      {pop > 0 && (
        <div style={{ position: 'absolute', left: EX + 250, width: 250, top: EY - 500 + 70, display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * pop})`, opacity: pop }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '2px 30px', fontSize: 84, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>7500</div>
        </div>
      )}
      <Confetti x={EX + 380} y={EY - 380} start={reveal + 4} seed={5} />
      <Chime at={a(4, 0.95)} />
      <div style={{ display: 'none' }}>{band}</div>
    </>
  );
};

// ============================================================================================
// Example 2: odd squares
// ============================================================================================
const TIL_X = 160;
const TIL_PITCH = 158;
const TIL_Y = [175, 250];
const Tiles: React.FC<{ amber?: number; relabel?: (k: number) => number; allOn?: number }> = ({ amber = 0, relabel = () => 0, allOn = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 20 }, (_, i) => {
        const v = i + 1;
        const even = v % 2 === 0;
        const col = i % 10;
        const row = Math.floor(i / 10);
        const rl = even ? relabel(v / 2) : 0;
        const am = even ? amber : 0;
        return (
          <div
            key={v}
            style={{
              position: 'absolute',
              left: TIL_X + col * TIL_PITCH,
              top: TIL_Y[row],
              width: 148,
              height: 66,
              borderRadius: 16,
              background: am > 0 ? `rgba(245,159,10,${0.28 * am})` : C.card,
              border: `3px solid ${am > 0 ? C.amber : C.line}`,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: (even ? 1 - 0.45 * (1 - am) : 1) * allOn * F(f, 6 + i * 2, 8),
              whiteSpace: 'nowrap',
            }}
          >
            <div style={{ position: 'absolute', opacity: 1 - rl }}>
              <Tex tex={`${v}^2`} size={52} />
            </div>
            <div style={{ position: 'absolute', opacity: rl }}>
              <Tex tex={`4\\cdot ${v / 2}^2`} size={44} />
            </div>
          </div>
        );
      })}
    </>
  );
};
const CH = ['385', '969', '1330', '1771', '2870'];
const CHX = 100;
const CHY = 330;

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const items: ChipState[] = CH.map((label, i) => ({ label, start: i < 3 ? at(scene, 1, 0.1 + i * 0.28) : at(scene, 2, 0.1 + (i - 3) * 0.4) }));
  return (
    <>
      <div style={{ position: 'absolute', left: 560, top: 62, display: 'flex', alignItems: 'center', gap: 50, whiteSpace: 'nowrap', ...fadeUp(f, 0) }}>
        <Tex tex="1^2 + 3^2 + 5^2 + \cdots + 19^2 = \,?" size={60} />
      </div>
      <Tiles />
      <Chips x={CHX} y={CHY} items={items} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 560, top: 62, display: 'flex', alignItems: 'center', gap: 50, whiteSpace: 'nowrap' }}>
      <Tex tex="1^2 + 3^2 + 5^2 + \cdots + 19^2 = \,?" size={60} />
    </div>
    <Tiles />
    <Chips x={CHX} y={CHY} items={CH.map((label) => ({ label, start: -99 }))} />
    <Countdown scene={scene as Scene} seconds={5} x={1600} y={640} tick={TICK} label={<span style={{ fontFamily: ZH_FONT }}>暂停，试一试！</span>} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const ans = a(5, 0.8);
  const amber = F(f, a(0, 0.55), 12);
  const relabel = (k: number) => F(f, a(2, 0.6) + (k - 1) * 5, 8);
  const n = (s: string) => s;
  const frac = (ff: number) => {
    const v = (t: string, s: number) => (ff >= s ? t : `{\\color{transparent}${t}}`);
    return `1^2 + \\cdots + 20^2 = \\dfrac{${v('20', a(1, 0.28))}\\cdot${v('21', a(1, 0.4))}\\cdot${v('41', a(1, 0.55))}}{${v('6', a(1, 0.7))}} ${ff >= a(1, 0.84) ? `= ${tP('2870')}` : '{\\color{transparent}= 2870}'}`;
  };
  const frac2 = (ff: number) => {
    const v = (t: string, s: number) => (ff >= s ? t : `{\\color{transparent}${t}}`);
    return `\\dfrac{${v('10', a(4, 0.06))}\\cdot${v('11', a(4, 0.15))}\\cdot${v('21', a(4, 0.24))}}{${v('6', a(4, 0.3))}} ${ff >= a(4, 0.4) ? `= ${tP('385')}` : '{\\color{transparent}= 385}'}`;
  };
  const items: ChipState[] = CH.map((label, i) => ({ label, start: -99, right: i === 2 ? ans : undefined, dim: i === 4 ? a(6, 0.05) : i === 0 ? a(6, 0.55) : i === 1 ? a(7, 0.1) : i === 3 ? a(7, 0.55) : undefined }));
  const tags: Record<number, { text: string; start: number }> = {
    4: { text: '没减偶数', start: a(6, 0.1) },
    0: { text: '1² … 10²', start: a(6, 0.6) },
    1: { text: '加到 17²', start: a(7, 0.15) },
    3: { text: '加到 21²', start: a(7, 0.6) },
  };
  return (
    <>
      <div style={{ position: 'absolute', left: 560, top: 62, display: 'flex', alignItems: 'center', gap: 50, whiteSpace: 'nowrap' }}>
        <Tex tex="1^2 + 3^2 + 5^2 + \cdots + 19^2 = \,?" size={60} />
      </div>
      <Tiles amber={amber} relabel={relabel} />
      <ChipT x={1430} y={104} start={a(0, 0.7)} bg={C.amber}>全部 − 偶数</ChipT>
      <Chips x={CHX} y={CHY} items={items} tags={tags} />
      <PRow x={100} y={472} size={50} parts={[[`1^2 + \\cdots + 20^2`, a(1, 0.0)]]} fn={frac} />
      <PRow x={100} y={604} size={50} parts={[[`4^2 = 4 \\times 2^2`, a(2, 0.55)]]} out={a(3, 0.0)} />
      <PRow x={760} y={604} size={50} parts={[[`(2k)^2 = 4k^2`, a(2, 0.85)]]} out={a(3, 0.0)} />
      <PRow x={100} y={604} size={50} parts={[[`2^2 + 4^2 + \\cdots + 20^2`, a(3, 0.0)], [`= 4`, a(3, 0.3)], [`(1^2 + \\cdots + 10^2)`, a(3, 0.45)]]} />
      <PRow x={100} y={715} size={50} parts={[[`x`, a(4, 0.06)]]} fn={frac2} />
      <PRow x={590} y={727} size={50} parts={[[`4 \\times 385`, a(4, 0.62)], [`= ${tP('1540')}`, a(4, 0.9)]]} />
      <PRow x={1130} y={700} size={56} parts={[[`2870 - 1540`, a(5, 0.15)], [`= ${tP('1330')}`, ans]]} />
      <Chime at={a(5, 0.97)} />
      <Confetti x={950} y={790} start={ans + 4} seed={11} />
      <div style={{ display: 'none' }}>{n('')}</div>
    </>
  );
};

void [T, tBl, TX];

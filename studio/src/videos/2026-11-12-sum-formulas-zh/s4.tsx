import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { CARD_TEX, CFig, ChipT, F, HBrace, NEUT, OFig, PRow, RFig, SLATE, T, TexAt, VBrace, cardAll, progTex } from './figs';
import { Chime, Chips, Mk, PINK, Say, TICK, VIO, pulse, tBl, tN, tP, type ChipState } from './parts';

// ============================================================================================
// Example 3: rows of odd numbers
// ============================================================================================
const ROWS = [[1], [3, 5], [7, 9, 11], [13, 15, 17, 19]];
const PCX = 700;
const PY = [390, 455, 520, 585];
const BOX_X = 300;
const BOX_Y = 710;
const CH3 = ['100', '1000', '1331', '2025', '3025'];

const Q3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 114, width: 1720, background: C.card, borderRadius: 28, padding: '8px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0), fontSize: 40, fontWeight: 600, lineHeight: 1.3 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <span>把奇数排成一行行：</span>
        <Tex tex="1 \;\mid\; 3,\,5 \;\mid\; 7,\,9,\,11 \;\mid\; \cdots" size={46} />
      </div>
      <div>第 k 行有 k 个数。第 10 行的和是多少？</div>
    </div>
  );
};

const Pyramid: React.FC<{ rowAt: (r: number) => number; boxes?: number; merge?: number; pink?: number; dimRows?: number }> = ({ rowAt, boxes = 0, merge = 0, pink = 0, dimRows = 0 }) => {
  const f = useCurrentFrame();
  const gap = 10 * (1 - merge);
  return (
    <>
      {ROWS.map((row, r) => {
        const o = F(f, rowAt(r), 10);
        return (
          <div key={r}>
            <div style={{ position: 'absolute', left: 120, width: 100, top: PY[r], textAlign: 'center', fontSize: 52, fontWeight: 900, color: VIO, opacity: o }}>{r + 1}</div>
            {row.map((v, i) => (
              <div key={v} style={{ position: 'absolute', left: PCX + (i - (row.length - 1) / 2) * 100 - 50, width: 100, top: PY[r], textAlign: 'center', fontSize: 54, fontWeight: 800, opacity: o * (1 - 0.6 * dimRows) }}>{v}</div>
            ))}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: PCX - 50, width: 100, top: 626, textAlign: 'center', fontSize: 54, fontWeight: 900, color: C.muted, opacity: F(f, rowAt(3) + 10, 10) * (1 - 0.6 * dimRows) }}>⋮</div>
      <div style={{ position: 'absolute', left: 120, width: 100, top: BOX_Y + 6, textAlign: 'center', fontSize: 52, fontWeight: 900, color: VIO, opacity: boxes }}>10</div>
      {boxes > 0 && (
        <>
          <div style={{ position: 'absolute', left: BOX_X, top: BOX_Y, width: 790, height: 70, borderRadius: 12, border: `3px solid ${PINK}`, boxSizing: 'border-box', opacity: merge * pink }} />
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} style={{ position: 'absolute', left: BOX_X + i * (70 + gap + 9 * merge), top: BOX_Y, width: 70 + 9 * merge, height: 70, borderRadius: 12, background: pink > 0 ? `rgba(224,69,139,${0.2 * pink})` : NEUT, border: `${3 * (1 - merge)}px solid ${pink > 0 ? PINK : SLATE}`, opacity: boxes, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: C.muted }}>
              <span style={{ opacity: 1 - merge }}>?</span>
            </div>
          ))}
          <div style={{ position: 'absolute', left: BOX_X, width: 790, top: BOX_Y, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: PINK, opacity: merge * pink }}>1000</div>
        </>
      )}
    </>
  );
};

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const items: ChipState[] = CH3.map((label, i) => ({ label, start: a(2, 0.1 + i * 0.18) }));
  return (
    <>
      <Q3 />
      <Chips x={100} y={254} items={items} />
      <Pyramid rowAt={(r) => [a(0, 0.3), a(0, 0.5), a(0, 0.75), a(0, 0.97)][r]} boxes={F(f, a(1, 0.55), 10)} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Q3 />
    <Chips x={100} y={254} items={CH3.map((label) => ({ label, start: -99 }))} />
    <Pyramid rowAt={() => -99} boxes={1} />
    <Countdown scene={scene as Scene} seconds={5} x={1560} y={640} tick={TICK} label={<span style={{ fontFamily: ZH_FONT }}>暂停，试一试！</span>} />
  </>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const ans = a(3, 0.78);
  const PX = 1180;
  const braceAll = F(f, a(1, 0.1), 10) * (1 - F(f, a(2, 0.0), 8));
  const brace9 = F(f, a(2, 0.1), 10);
  const merge = F(f, a(3, 0.55), 20);
  const fadeP = 1 - F(f, a(4, 0.0), 12);
  const items: ChipState[] = CH3.map((label, i) => ({
    label,
    start: -99,
    right: i === 1 ? ans : undefined,
    dim: i === 0 ? a(6, 0.5) : i === 3 ? a(7, 0.1) : i === 4 ? a(7, 0.55) : i === 2 ? a(8, 0.6) : undefined,
  }));
  const tags: Record<number, { text: string; start: number }> = {
    0: { text: '10²', start: a(6, 0.55) },
    3: { text: '第 1–9 行', start: a(7, 0.15) },
    4: { text: '第 1–10 行', start: a(7, 0.6) },
    2: { text: '11³ · 第 11 行', start: a(8, 0.1) },
  };
  const row2 = F(f, a(4, 0.45), 10);
  return (
    <>
      <Q3 />
      <Chips x={100} y={254} items={items} tags={tags} />
      <Pyramid rowAt={() => -99} boxes={1} merge={merge} pink={F(f, a(3, 0.45), 12)} dimRows={F(f, a(2, 0.1), 10) * (1 - F(f, a(3, 0.0), 10))} />
      <Stage>
        <VBrace y0={385} y1={BOX_Y + 70} x={1125} color={VIO} dir={1} o={braceAll * fadeP} />
        <VBrace y0={385} y1={680} x={1125} color={C.muted} dir={1} o={brace9 * fadeP} />
      </Stage>
      <ChipT x={PX} y={290} start={a(1, 0.15)} bg={VIO} out={a(2, 0.0)}>前 55 个奇数</ChipT>
      <ChipT x={PX} y={290} start={a(2, 0.1)} bg={C.muted} out={a(3, 0.0)}>第 1–9 行：前 45 个</ChipT>
      <div style={{ opacity: fadeP }}>
        <PRow x={PX} y={375} size={46} parts={[[`1 + 2 + \\cdots + 10`, a(0, 0.35)], [`= ${tBl('T_{10}')}`, a(0, 0.6)], [`= ${tBl('55')}`, a(0, 0.84)]]} />
        <PRow x={PX} y={450} size={50} parts={[[`${tBl('55')}^2`, a(1, 0.55)], [`= ${tP('3025')}`, a(1, 0.8)]]} />
        <PRow x={PX} y={525} size={50} parts={[[`${tBl('T_9')}`, a(2, 0.3)], [`= ${tBl('45')}`, a(2, 0.4)]]} />
        <PRow x={PX} y={600} size={50} parts={[[`${tBl('45')}^2`, a(2, 0.6)], [`= ${tP('2025')}`, a(2, 0.88)]]} />
        <PRow x={PX} y={690} size={50} parts={[[`3025 - 2025`, a(3, 0.25)], [`= ${tP('1000')}`, ans]]} />
      </div>
      <PRow x={PX} y={400} size={54} parts={[[`1000`, a(4, 0.0)], [`= 10^3`, a(4, 0.15)]]} out={a(5, 0.0)} />
      <PRow x={PX} y={500} size={54} parts={[[`3 + 5`, a(4, 0.5)], [`= 8 = 2^3`, a(4, 0.75)]]} out={a(5, 0.0)} />
      <div style={{ opacity: row2 }} />
      <PRow x={PX - 60} y={372} size={48} parts={[[`\\text{第 } k \\text{ 行} = {\\color{#3c83f6}T_k^2} - {\\color{#3c83f6}T_{k-1}^2} = k^3`, a(5, 0.35)]]} />
      <Stage>
        <g opacity={F(f, a(5, 0.45), 12)}>
          <CFig ox={1250} oy={770} u={32} grid={0.2} glowK={4} glow={pulse(f, a(5, 0.7), a(5, 0.98))} />
        </g>
      </Stage>
      <Chime at={a(3, 0.97)} />
      <Confetti x={700} y={745} start={ans + 4} seed={3} />
    </>
  );
};

// ============================================================================================
// Traps
// ============================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const t1 = 1 - F(f, a(2, 0.0), 12);
  const t2 = F(f, a(2, 0.0), 12);
  const odd = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
  const strike = F(f, a(1, 0.06), 10);
  return (
    <>
      <div style={{ opacity: t1 }}>
        <ChipT x={100} y={140} start={a(0, 0.0)} bg={C.red} size={54}>陷阱1：n 是项数</ChipT>
        {odd.map((v, i) => {
          const col = i % 5;
          const row = Math.floor(i / 5);
          const hl = i === 9 ? F(f, a(1, 0.4), 10) : 0;
          return (
            <div key={v}>
              <div style={{ position: 'absolute', left: 100 + col * 195, top: 245 + row * 330, width: 175, textAlign: 'center', fontSize: 54, fontWeight: 900, color: VIO, opacity: F(f, a(0, 0.5) + i * 3, 8) }}>{i + 1}</div>
              <div style={{ position: 'absolute', left: 100 + col * 195, top: 315 + row * 330, width: 175, height: 135, borderRadius: 24, background: hl > 0 ? `rgba(245,159,10,${0.28 * hl})` : C.card, border: `4px solid ${hl > 0 ? C.amber : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, opacity: F(f, a(0, 0.5) + i * 3, 8) }}>{v}</div>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 1210, top: 250, opacity: F(f, a(1, 0.1), 10) }}>
          <PRow x={0} y={0} size={54} parts={[[`1 + 3 + \\cdots + 19`, a(1, 0.1)], [`= 19^2`, a(1, 0.1)]]} color={C.red} />
          <div style={{ position: 'absolute', left: 0, top: 36, height: 8, width: `${strike * 100}%`, background: C.red, borderRadius: 4 }} />
        </div>
        <Mk x={1130} y={250} ok={false} start={a(1, 0.12)} />
        <PRow x={1210} y={390} size={54} parts={[[`2${tN('n')} - 1 = 19`, a(1, 0.5)], [`\\Rightarrow ${tN('n')} = 10`, a(1, 0.6)]]} />
        <PRow x={1210} y={520} size={54} parts={[[`\\text{和}`, a(1, 0.78)], [`= ${tN('10')}^2 = ${tP('100')}`, a(1, 0.86)]]} />
        <Mk x={1130} y={525} ok start={a(1, 0.9)} />
      </div>
      <div style={{ opacity: t2 }}>
        <ChipT x={100} y={140} start={a(2, 0.0)} bg={C.red} size={54}>陷阱2：平方的和 ≠ 和的平方</ChipT>
        <PRow x={100} y={270} size={64} parts={[[`(1 + 2 + 3 + 4)^2`, a(3, 0.1)], [`= ${tBl('10')}^2`, a(3, 0.5)], [`= ${tP('100')}`, a(3, 0.88)]]} />
        <PRow x={100} y={400} size={64} parts={[[`1^2 + 2^2 + 3^2 + 4^2`, a(4, 0.05)], [`= ${tP('30')}`, a(4, 0.22)]]} />
        <PRow x={100} y={530} size={64} parts={[[`1^3 + 2^3 + 3^3 + 4^3`, a(4, 0.5)], [`= ${tP('100')}`, a(4, 0.85)]]} />
        <PRow x={100} y={680} size={60} parts={[[`1^2 + \\cdots + 4^2 \\ne (1 + \\cdots + 4)^2`, a(4, 0.3)]]} color={C.red} />
        <Stage>
          <g opacity={F(f, a(4, 0.45), 14)}>
            <CFig ox={1260} oy={780} u={52} grid={0.25} />
          </g>
        </Stage>
        <TexAt x={1520} y={218} tex={`${tBl('10')} \\times ${tBl('10')}`} size={56} o={F(f, a(4, 0.5), 10)} />
      </div>
    </>
  );
};

// ============================================================================================
// Summary
// ============================================================================================
const SY = (i: number) => 192 + i * 158;
const REMIND = ['101 到 199：100² − 50²', '奇数平方和：全部 − 偶数', '第 10 行：55² − 45²'];

const TriPic: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    {Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: r + 1 }, (_, c) => (
        <g key={`${r}-${c}`}>
          <circle cx={x + (c - r / 2) * 34} cy={y + r * 29} r={15} fill="rgba(33,196,93,0.2)" stroke={C.green} strokeWidth={2.5} />
          <text x={x + (c - r / 2) * 34} y={y + r * 29 + 1} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={900} fill={C.green}>9</text>
        </g>
      )),
    )}
  </g>
);

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 116, display: 'flex', justifyContent: 'center', opacity: F(f, a(0, 0.1), 10) * (1 - F(f, a(1, 0.0), 8)) }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 46, fontWeight: 900 }}>从 1 开始 · n = 项数</div>
      </div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ opacity: F(f, a(0, 0.12 + i * 0.1), 10) }}>
          <div style={{ position: 'absolute', left: 60, top: SY(i), width: 1800, height: 150, background: C.card, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
          <div style={{ position: 'absolute', left: 240, top: SY(i), height: 150, display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 800, color: C.muted }}>{CARD_TEX[i].name}</div>
          <div style={{ position: 'absolute', left: 600, top: SY(i), height: 150, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
            <Tex tex={progTex(cardAll(i), 1e9)} size={54} />
          </div>
        </div>
      ))}
      <Stage>
        <g opacity={F(f, a(0, 0.3), 10)}><RFig ox={100} oy={SY(0) + 125} u={22} copy={false} /></g>
        <g opacity={F(f, a(0, 0.4), 10)}><OFig ox={98} oy={SY(1) + 125} u={27} layers={4} /></g>
        <g opacity={F(f, a(0, 0.5), 10)}><TriPic x={150} y={SY(2) + 28} /></g>
        <g opacity={F(f, a(0, 0.6), 10)}><CFig ox={100} oy={SY(3) + 125} u={11} grid={0} /></g>
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 112, display: 'flex', justifyContent: 'center', gap: 34 }}>
        {REMIND.map((t, i) => (
          <div key={t} style={{ background: [VIO, '#0cc281', C.blue][i], color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap', opacity: F(f, a(1, 0.2 + i * 0.28), 10) }}>{t}</div>
        ))}
      </div>
      <SignOff start={a(2, 0.6)} text="继续数下去吧！" tagline="你的家庭 AI 教练" />
    </>
  );
};

void [ease, HBrace, OFig, RFig, T, PRow, Say, Chime, ChipT];

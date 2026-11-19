import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  AnsChip, BarGroup, Bracket, Bad, Chip, ChoiceRow, Cup, Good, Lbl, MED, MED_SOFT, MEAN, MEAN_SOFT, OK, PITCH, QCard, RED, SAT, SAT_SOFT, SORTED, TICK, Tabs, Tile, TileRow, TexChip, TexRow, TextRow, Travel, VALS, WinD, bump, hop, lerp, tilesAt, weekSlot,
} from './parts';

export const TX = 80; // tile row left
export const TY = 398; // tile row top
export const RX = 1080; // right column
const MEAN_TEX = '\\text{mean}=\\dfrac{80+s}{6}';

// ---------------- intro ----------------
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const b1 = pop(f, s(0, 0.6), 30);
  const b2 = pop(f, s(1, 0.4), 30);
  return (
    <>
      <Stage>
        <BarGroup ox={40} oy={700} k={2.3} sat="dashed" satPulse={bump(f, s(0, 0.55), 24)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1010, top: 170, display: 'flex', alignItems: 'center', gap: 26, ...fadeUp(f, 0, 12) }}>
        <div style={{ background: MEAN, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 72, fontWeight: 900 }}>mean</div>
        <div style={{ fontSize: 84, fontWeight: 900, color: C.ink }}>=</div>
        <div style={{ background: MED, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 72, fontWeight: 900 }}>median</div>
      </div>
      {b1 > 0 && (
        <div style={{ position: 'absolute', left: 1010, top: 400, background: OK, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 70, fontWeight: 900, transform: `scale(${b1})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>2 Saturdays ✓</div>
      )}
      {b2 > 0 && (
        <div style={{ position: 'absolute', left: 1010, top: 560, background: RED, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 70, fontWeight: 900, transform: `scale(${b2})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>½ cup? ✗</div>
      )}
    </>
  );
};

// ---------------- question ----------------
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const ts = [0.22, 0.38, 0.52, 0.68, 0.84].map((t) => s(1, t));
  return (
    <>
      <Stage>
        <BarGroup ox={40} oy={700} k={2.3} sat="dashed" pulse={(i) => bump(f, ts[i], 20)} satPulse={bump(f, s(2, 0.45), 26)} />
      </Stage>
      <TextRow x={110} y={150} start={2} size={52} color={C.ink} weight={900}>
        Jo&apos;s lemonade sales
      </TextRow>
      <QCard x={1000} y={120} w={860} size={40} start={0} m={[s(2, 0.4), s(3, 0.3), s(4, 0.1)]} />
      <ChoiceRow x={1000} y={708} start={(i) => 4 + i * 2} pulse={(i) => s(4, 0.55 + i * 0.05)} size={50} gap={12} />
    </>
  );
};

// ---------------- asked ----------------
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const dim = 1 - 0.92 * ease(f, s(1, 0.1), 14);
  const sOn = ease(f, s(1, 0.1), 10);
  return (
    <>
      <Stage>
        <BarGroup ox={40} oy={700} k={2.3} sat={sOn > 0.5 ? 's' : 'dashed'} satPulse={bump(f, s(1, 0.35), 26)} />
      </Stage>
      <TextRow x={110} y={150} start={-30} size={52} color={C.ink} weight={900}>
        Jo&apos;s lemonade sales
      </TextRow>
      <QCard x={1000} y={120} w={860} size={40} start={-30} o={dim} />
      <ChoiceRow x={1000} y={708} start={() => -30} size={50} gap={12} o={dim} />
      <div style={{ position: 'absolute', left: 1040, top: 220, ...fadeUp(f, s(1, 0.1)) }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 18, background: SAT_SOFT, border: `5px solid ${SAT}`, borderRadius: 999, padding: '6px 34px', fontSize: 54, fontWeight: 900 }}>
          <span style={{ color: SAT, fontStyle: 'italic' }}>s</span> = whole number, unknown
        </div>
      </div>
      <div style={{ position: 'absolute', left: 1040, top: 380, width: 800, background: C.card, border: `6px solid ${MEAN}`, borderRadius: 30, padding: '20px 40px', fontSize: 56, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 10px 30px rgba(30,40,80,0.08)', ...fadeUp(f, s(2, 0.12)) }}>
        Find every <span style={{ color: SAT, fontStyle: 'italic' }}>s</span> with <span style={{ color: MEAN }}>mean</span> = <span style={{ color: MED }}>median</span>, then add them.
        <div style={{ marginTop: 10, fontSize: 64, color: C.blue }}>sum = ?</div>
      </div>
    </>
  );
};

// ---------------- try yourself ----------------
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <BarGroup ox={30} oy={640} k={1.75} sat="dashed" valSize={46} daySize={36} tickSize={40} />
    </Stage>
    <QCard x={720} y={120} w={680} size={36} start={-30} />
    <ChoiceRow x={720} y={640} start={() => -30} size={42} gap={8} />
    <Countdown scene={scene} seconds={5} x={1640} y={480} tick={TICK} />
  </>
);

// ---------------- shared left column for the case scenes ----------------
type CaseLeftProps = {
  active: number;
  tabStart: number[];
  tabState?: ('none' | 'bad' | 'good')[];
  w: number;
  sLabel?: string;
  sO?: number;
  ring?: number;
  bracketStart?: number;
  medTex?: string;
  medStart?: number;
  medColor?: string;
  meanTex?: string;
  sc?: number;
};
export const CaseLeft: React.FC<CaseLeftProps> = ({ active, tabStart, tabState, w, sLabel = 's', sO = 1, ring = 0, bracketStart = 9999, medTex, medStart = 9999, meanTex = MEAN_TEX, sc = 1 }) => (
  <>
    <Tabs x={TX} y={120} active={active} start={tabStart} state={tabState} />
    <TexChip x={TX} y={204} start={-30} tex={meanTex} color={MEAN} bg={MEAN_SOFT} size={66} />
    <TileRow x={TX} y={TY} tiles={tilesAt(SORTED, w, sLabel, sO, sc)} ring={ring} />
    <Bracket x={TX} y={TY + TILE_H_PAD} start={bracketStart} />
    {medTex && <TexChip x={TX} y={TY + 170} start={medStart} tex={medTex} color={MED} bg={MED_SOFT} size={66} />}
  </>
);
const TILE_H_PAD = 130;

export const Found: React.FC<{ text: string; start: number; end?: number }> = ({ text, start, end }) => (
  <Chip x={TX} y={758} start={start} end={end} color={OK} bg={C.card} size={50}>
    {text}
  </Chip>
);

// ---------------- setup: sort and split into cases ----------------
const RANK = [1, 3, 0, 4, 2]; // sorted position of Mon..Fri

export const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const sortT = s(0, 0.36);
  const e = ease(f, sortT, 26);
  const w = hop(f, [[0, 5], [s(3, 0.14), 0], [s(3, 0.3), 2], [s(3, 0.46), 5]]);
  const tileO = ease(f, s(0, 0.12), 10);
  const pulses = [0.54, 0.63, 0.72, 0.81, 0.9].map((t) => bump(f, s(0, t), 20));
  const tiles: Tile[] = VALS.map((v, j) => ({
    key: `v${j}`,
    label: String(v),
    slot: lerp(j, weekSlot(RANK[j], w), e),
    kind: 'grey',
    o: tileO,
    sc: 1 + 0.14 * pulses[RANK[j]] * (1 - ease(f, s(1, 0), 8)),
  }));
  const sOn = ease(f, s(3, 0.06), 10);
  tiles.push({ key: 's', label: 's', slot: w, kind: 'amber', o: sOn, sc: 1 });
  const ring = ease(f, s(2, 0.0), 10);
  const graphO = 1 - ease(f, s(0, 0.1), 16);
  return (
    <>
      <Stage>
        <BarGroup ox={40} oy={700} k={2.3} sat="dashed" o={graphO} />
      </Stage>
      <Tabs x={TX} y={120} active={-1} start={[s(3, 0.7), s(3, 0.78), s(3, 0.86)]} />
      <TexChip x={TX} y={204} start={s(1, 0.55)} tex={MEAN_TEX} color={MEAN} bg={MEAN_SOFT} size={66} />
      <TileRow x={TX} y={TY} tiles={tiles} ring={ring} empty={ease(f, s(0, 0.1), 10)} sSlotDash={1 - sOn} />
      <Bracket x={TX} y={TY + TILE_H_PAD} start={s(2, 0.05)} />
      <TextRow x={TX} y={TY + 180} start={s(2, 0.2)} size={46} color={MED} weight={900} end={s(3, 0.12)}>
        median = halfway between 3rd and 4th
      </TextRow>
      <TexRow x={RX} y={196} tex="11+14+15+20+20=80" start={s(1, 0.1)} size={50} />
      <TextRow x={RX} y={300} start={s(1, 0.3)} size={48} color={MUTED2}>
        add all six, then divide by 6
      </TextRow>
    </>
  );
};
const MUTED2 = '#8a91a0';

// ---------------- case 1: s <= 14 ----------------
export const CaseSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const w = hop(f, [[0, 5], [s(0, 0.32), 0], [s(0, 0.7), 1], [s(3, 0.5), 0]]);
  const solved = f >= s(3, 0.5);
  return (
    <>
      <CaseLeft active={0} tabStart={[-30, -30, -30]} w={w} sLabel={solved ? '7' : 's'} ring={ease(f, s(1, 0.05), 10)} bracketStart={s(1, 0.05)} medTex="\text{median}=\dfrac{14+15}{2}=14.5" medStart={s(1, 0.4)} />
      <TexRow x={RX} y={196} tex="\dfrac{80+s}{6}=14.5" start={s(2, 0.45)} size={72} />
      <Travel x={RX + 560} y1={330} y2={395} start={s(3, 0.05)} tex="\times 6" />
      <TexRow x={RX} y={395} tex="80+s=87" start={s(3, 0.2)} size={72} />
      <TexRow x={RX} y={510} tex="s=7" start={s(3, 0.5)} size={84} box={OK} />
      <TexChip x={RX} y={700} start={s(3, 0.78)} tex="7 \le 14 \ \checkmark" color={OK} bg="#fff" size={60} />
      <Found text="found: 7" start={s(3, 0.93)} />
    </>
  );
};

// ---------------- case 2: 14 <= s <= 20 ----------------
export const CaseMid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const w = hop(f, [[0, 5], [s(0, 0.3), 2], [s(0, 0.68), 3]]);
  const bad = ease(f, s(6, 0.5), 10);
  return (
    <>
      <CaseLeft active={1} tabStart={[-30, -30, -30]} tabState={bad > 0.5 ? ['none', 'bad', 'none'] : undefined} w={w} ring={ease(f, s(1, 0.1), 10)} bracketStart={s(1, 0.1)} medTex="\text{median}=\dfrac{s+15}{2}" medStart={s(2, 0.3)} />
      <TextRow x={TX + 695} y={TY + 222} start={s(2, 0.65)} size={42} color={SAT} weight={900}>
        moves with s
      </TextRow>
      <TexRow x={RX} y={130} tex="\dfrac{80+s}{6}=\dfrac{s+15}{2}" start={s(3, 0.35)} size={70} />
      <Travel x={RX + 640} y1={190} y2={300} start={s(4, 0.1)} tex="\times 6" />
      <TexRow x={RX} y={300} tex="6\cdot\dfrac{s+15}{2}=3(s+15)" start={s(4, 0.2)} size={56} color={MUTED2} />
      <TexRow x={RX} y={432} tex="80+s=3s+45" start={s(4, 0.6)} size={72} />
      <Travel x={RX + 640} y1={440} y2={515} start={s(5, 0.1)} tex="-s,\ -45" />
      <TexRow x={RX} y={545} tex="35=2s" start={s(5, 0.6)} size={72} />
      <TexRow x={RX} y={655} tex="s=17.5" start={s(6, 0.4)} size={84} color={RED} />
      <Stage>
        <Bad x={1560} y={718} o={ease(f, s(6, 0.5), 8)} />
        <Cup x={1740} y={700} o={ease(f, s(6, 0.55), 10)} />
      </Stage>
      <TextRow x={1420} y={560} start={s(6, 0.6)} size={46} color={RED} weight={900}>
        half a cup?
      </TextRow>
      <Found text="found: 7" start={-30} />
    </>
  );
};

// ---------------- case 3: s >= 20 ----------------
export const CaseBig: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const w = hop(f, [[0, 3], [s(0, 0.4), 5]]);
  const solved = f >= s(3, 0.35);
  return (
    <>
      <CaseLeft active={2} tabStart={[-30, -30, -30]} w={w} sLabel={solved ? '25' : 's'} ring={ease(f, s(1, 0.05), 10)} bracketStart={s(1, 0.05)} medTex="\text{median}=\dfrac{15+20}{2}=17.5" medStart={s(1, 0.4)} />
      <TexRow x={RX} y={196} tex="6\times17.5=105" start={s(2, 0.28)} size={72} />
      <TexRow x={RX} y={330} tex="80+s=105" start={s(2, 0.62)} size={72} />
      <TexRow x={RX} y={470} tex="s=25" start={s(3, 0.35)} size={84} box={OK} />
      <TexChip x={RX} y={640} start={s(3, 0.68)} tex="25 \ge 20 \ \checkmark" color={OK} bg="#fff" size={60} />
      <Found text="found: 7" start={-30} end={s(3, 0.88)} />
      <Found text="found: 7, 25" start={s(3, 0.9)} />
    </>
  );
};

// ---------------- answer: check both, add ----------------
const CheckView: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; i: number; sv: string; total: string; div: string; w: number; medTex: string; meanTex: string; sLabel: string }> = ({ scene, i, sv, total, div, w, medTex, meanTex, sLabel }) => {
  const f = useCurrentFrame();
  const s = (j: number, t: number) => at(scene, j, t);
  return (
    <>
      <TextRow x={TX} y={124} start={s(i, 0.02)} size={52} color={SAT} weight={900}>
        {`Check s = ${sv}`}
      </TextRow>
      <TexChip x={TX} y={204} start={s(i, 0.45)} tex={meanTex} color={MEAN} bg={MEAN_SOFT} size={66} />
      <TileRow x={TX} y={TY} tiles={tilesAt(SORTED, w, sLabel)} ring={ease(f, s(i, 0.55), 10)} />
      <Bracket x={TX} y={TY + TILE_H_PAD} start={s(i, 0.55)} />
      <TexChip x={TX} y={TY + 170} start={s(i, 0.62)} tex={medTex} color={MED} bg={MED_SOFT} size={66} />
      <TexRow x={RX} y={220} tex={`${sv}+80=${total}`} start={s(i, 0.18)} size={72} />
      <TexRow x={RX} y={360} tex={div} start={s(i, 0.4)} size={72} color={MEAN} />
      <Stage>
        <Good x={RX + 50} y={560} o={ease(f, s(i, 0.86), 10)} s={36} />
      </Stage>
      <TextRow x={RX + 130} y={522} start={s(i, 0.86)} size={56} color={OK} weight={900}>
        mean = median
      </TextRow>
    </>
  );
};

export const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const w1 = 0;
  const w2 = hop(f, [[0, 0], [s(1, 0.1), 5]]);
  const lab2 = f < s(1, 0.1) ? '7' : '25';
  const v1o = fadeTo(f, s(1, 0), 0, 8);
  const v2o = ease(f, s(1, 0), 8) * fadeTo(f, s(2, 0), 0, 10);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: v1o }}>
        <CheckView scene={scene} i={0} sv="7" total="87" div="87\div6=14.5" w={w1} sLabel="7" meanTex="\text{mean}=\dfrac{87}{6}=14.5" medTex="\text{median}=\dfrac{14+15}{2}=14.5" />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: v2o }}>
        <CheckView scene={scene} i={1} sv="25" total="105" div="105\div6=17.5" w={w2} sLabel={lab2} meanTex="\text{mean}=\dfrac{105}{6}=17.5" medTex="\text{median}=\dfrac{15+20}{2}=17.5" />
      </div>
      <WinD from={s(2, 0)}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 200, textAlign: 'center', ...fadeUp(f, s(2, 0.08)) }}>
          <Tex tex="7+25" size={130} />
          <span style={{ opacity: ease(f, s(2, 0.58), 10), display: 'inline-block', marginLeft: 26 }}>
            <Tex tex="=32" size={130} color={OK} />
          </span>
        </div>
        <ChoiceRow x={575} y={470} start={(k) => s(2, 0.12) + k * 3} size={64} gap={16} hi={3} hiStart={s(2, 0.8)} />
        <Confetti x={960} y={560} start={s(2, 0.92)} seed={11} />
      </WinD>
      <AnsChip x={960} y={640} start={s(2, 0.92)} size={80}>
        Answer: D ✓
      </AnsChip>
    </>
  );
};

export { Lbl };

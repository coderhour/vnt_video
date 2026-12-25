import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Chip, G, Sv, TRow } from '../2026-11-19-red-marble-which-bag/bits';
import { Card, ChoiceChip, ChoiceRow, Eq, Fade, Say } from '../2026-11-19-red-marble-which-bag/parts';

export const SLUG = '2026-12-24-three-heads-which-coin';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const FAIR = '#3b82f6';
const FAIR2 = '#6aa6fb';
const TWO = '#0cc281';
const LOAD = '#7b61ff';
const GREY = '#9aa3ad';
const ERR = C.red;
const AMB = C.amber;
const RY = [260, 430, 600];
const FR = ['\\dfrac{3}{4}', '\\dfrac{29}{36}', '\\dfrac{353}{396}', '\\dfrac{9}{10}', '1'];

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Scene-relative frame where `needle` starts in line i (character share of the line's speech; the tail is silence). */
const W = (scene: Scene, i: number, needle: string, off = 0) => {
  const line = scene.lines[i];
  const t = line.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const k = t.toLowerCase().indexOf(needle.toLowerCase());
  if (k < 0) throw new Error(`"${needle}" not in line ${i}: ${t}`);
  return line.from + Math.round((k / t.length) * line.frames * 0.9) + off;
};
const endV = (scene: Scene, i: number, off = -6) => scene.lines[i].from + scene.lines[i].frames + off;

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- pieces ----------
const Coin: React.FC<{ x: number; y: number; r: number; color: string; txt: string; fs?: number; o?: number; glow?: number; dash?: boolean; s?: number; dot?: boolean }> = ({ x, y, r, color, txt, fs, o = 1, glow = 0, dash, s = 1, dot }) => {
  if (o < 0.01) return null;
  const f = fs ?? r * 0.9;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0.01 && <circle r={r + 14} fill="none" stroke={AMB} strokeWidth={10} opacity={glow} />}
      <circle r={r} fill={dash ? '#fff' : color} stroke={dash ? color : 'rgba(0,0,0,0.18)'} strokeWidth={dash ? 8 : 4} strokeDasharray={dash ? '16 12' : undefined} />
      <text y={f * 0.35} x={dot ? -r * 0.12 : 0} textAnchor="middle" fontSize={f} fontWeight={900} fill={dash ? color : '#fff'}>{txt}</text>
      {dot && <circle cx={r * 0.5} cy={r * 0.42} r={r * 0.14} fill="#fff" opacity={0.9} />}
    </g>
  );
};

const gl = (f: number, t: number, hold = 50) => ease(f, t, 8) * (1 - ease(f, t + hold, 12));

const Strip: React.FC<{ x: number; y: number; tiles: string; color: string; starts?: number[]; dimT?: number; ring?: number; o?: number; tile?: number; gap?: number }> = ({ x, y, tiles, color, starts, dimT = 0, ring = 0, o = 1, tile = 96, gap = 10 }) => {
  const f = useCurrentFrame();
  if (o < 0.01) return null;
  return (
    <g opacity={o}>
      {[...tiles].map((ch, i) => {
        const p = starts ? ease(f, starts[i], 8) : 1;
        const tx = x + i * (tile + gap);
        const ty = y - tile / 2;
        const H = ch === 'H';
        return (
          <g key={i}>
            <rect x={tx} y={ty} width={tile} height={tile} rx={tile * 0.18} fill="#fff" stroke="#cbd2de" strokeWidth={4} strokeDasharray="10 8" />
            {p > 0.01 && (
              <g opacity={H ? p : p * (1 - 0.75 * dimT)}>
                <rect x={tx} y={ty} width={tile} height={tile} rx={tile * 0.18} fill={H ? color : '#fff'} stroke={H ? color : GREY} strokeWidth={5} />
                <text x={tx + tile / 2} y={ty + tile * 0.7} textAnchor="middle" fontSize={tile * 0.6} fontWeight={900} fill={H ? '#fff' : GREY}>{ch}</text>
              </g>
            )}
            {H && ring > 0.01 && <rect x={tx - 6} y={ty - 6} width={tile + 12} height={tile + 12} rx={tile * 0.22} fill="none" stroke={AMB} strokeWidth={8} opacity={ring} />}
          </g>
        );
      })}
    </g>
  );
};

type RowDef = { y: number; color: string; tiles: string; name: string; txt: string; dot?: boolean };
const ROWS: RowDef[] = [
  { y: RY[0], color: FAIR, tiles: 'HHTT', name: 'fair', txt: 'H|T' },
  { y: RY[1], color: TWO, tiles: 'HHHH', name: 'two-headed', txt: 'H|H' },
  { y: RY[2], color: LOAD, tiles: 'HHHT', name: 'loaded', txt: 'H', dot: true },
];

const Qc: React.FC<{ x: number; y: number; w: number; size: number; text: React.ReactNode }> = ({ x, y, w, size, text }) => (
  <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>{text}</Card>
);

const Choices: React.FC<{ x: number; y: number; size: number; start?: (i: number) => number }> = ({ x, y, size, start = () => -10 }) => (
  <ChoiceRow x={x} y={y} size={size} gap={18} start={(i) => Math.max(0, start(i))} items={FR.map((c, i) => <Tex key={i} tex={c} size={size} />)} />
);

const Badge: React.FC<{ x: number; y: number; start: number; tex: string; tag?: string; w?: number; fs?: number }> = ({ x, y, start, tex, tag, w = 520, fs = 68 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 100, width: w, height: 200, borderRadius: 48, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      <Tex tex={tex} size={fs} color="#fff" />
      {tag && <span style={{ fontSize: 60, fontWeight: 900, background: 'rgba(255,255,255,0.25)', borderRadius: 18, padding: '4px 22px' }}>{tag}</span>}
    </div>
  );
};

const Frame: React.FC<{ a: number; b?: number; x: number; y: number; w: number; h: number }> = ({ a, b, x, y, w, h }) => (
  <Fade a={a} b={b}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 32, border: `7px solid ${ERR}`, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
  </Fade>
);

/** Open box with coins in rows (left of question scenes). */
const BoxCoins: React.FC<{ names: { c: string; txt: string; label: string; dot?: boolean; gauge?: boolean }[]; glows?: number[] }> = ({ names, glows = [] }) => (
  <Sv>
    <path d="M80 250 L80 800 Q80 822 102 822 L618 822 Q640 822 640 800 L640 250" fill="rgba(255,255,255,0.7)" stroke="#b79a6b" strokeWidth={10} strokeLinejoin="round" />
    {names.map((n, i) => {
      const y = 340 + i * 170;
      return (
        <g key={i}>
          <Coin x={180} y={y} r={62} color={n.c} txt={n.txt} fs={n.txt.length > 1 ? 44 : 60} glow={glows[i] ?? 0} dot={n.dot} />
          <text x={270} y={y + (n.gauge ? 0 : 14)} fontSize={44} fontWeight={900} fill={n.c}>{n.label}</text>
          {n.gauge && (
            <g>
              <rect x={270} y={y + 20} width={240} height={20} rx={10} fill="#e3e6ee" />
              <rect x={270} y={y + 20} width={180} height={20} rx={10} fill={n.c} />
            </g>
          )}
        </g>
      );
    })}
  </Sv>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ts = [W(scene, 0, 'three'), W(scene, 0, 'times'), W(scene, 0, 'in a row')];
  const t1 = W(scene, 1, 'next flip');
  const tm = W(scene, 1, 'more');
  return (
    <Bg>
      <Sv>
        <Coin x={480} y={430} r={150} color={GREY} txt="?" fs={200} />
        {[860, 1110, 1360].map((x, i) => {
          const p = ease(f, ts[i] - 8, 14);
          return <Coin key={x} x={x} y={430 - 130 * (1 - p)} r={95} color={GREY} txt="H" o={p} />;
        })}
        <G a={t1}>
          <Coin x={1610} y={430} r={95} color={GREY} txt="?" dash s={1 + 0.05 * Math.sin(f / 4)} />
          <polygon points="1610,300 1580,338 1640,338" fill={C.green} />
        </G>
      </Sv>
      <Chip x={1610} y={225} center start={tm} color={C.violet}>more likely</Chip>
    </Bg>
  );
};

// ---------- question ----------
const QTEXT = (mark: number) => (
  <>
    A box holds three coins. One is a fair coin. One has heads on both sides. One lands heads with probability 3/4. One coin is picked at random and flipped three times. It lands heads each time. What is the probability that{' '}
    <Mark on={mark}>the next flip of the same coin is heads</Mark>?
  </>
);
const QN = [
  { c: FAIR, txt: 'H|T', label: 'fair' },
  { c: TWO, txt: 'H|H', label: 'two-headed' },
  { c: LOAD, txt: 'H', label: 'heads 3/4', dot: true, gauge: true },
];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tF = W(scene, 0, 'One is a fair');
  const tT = at(scene, 1, 0.02);
  const tL = W(scene, 1, 'And one');
  const tQ = W(scene, 2, 'One coin');
  const rise = ease(f, tQ, 24);
  const hs = [0, 1, 2].map((i) => ease(f, W(scene, 2, 'It lands') + i * 10, 8));
  return (
    <Bg>
      <Qc x={700} y={150} w={1150} size={38} text={QTEXT(W(scene, 3, 'next flip'))} />
      <BoxCoins names={QN} glows={[gl(f, tF), gl(f, tT), gl(f, tL)]} />
      <Sv>
        <Coin x={360} y={330 - 140 * rise} r={55} color={GREY} txt="?" o={rise} />
        {hs.map((p, i) => <Coin key={i} x={480 + i * 70} y={190} r={30} color={GREY} txt="H" o={p} />)}
      </Sv>
      <Choices x={700} y={650} size={46} start={(i) => (i < 2 ? W(scene, 4, i === 0 ? 'Choice A' : 'Choice B') : W(scene, 5, `Choice ${'ABCDE'[i]}`))} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tk = W(scene, 1, "We don't know");
  const tH = W(scene, 1, 'three heads');
  const tC = W(scene, 1, 'clue');
  const tW = W(scene, 2, 'We want');
  return (
    <Bg>
      <Sv>
        <Coin x={280} y={470} r={110} color={GREY} txt="?" fs={150} />
        {[0, 1, 2].map((i) => <Coin key={i} x={1000 + i * 130} y={470} r={55} color={GREY} txt="H" o={ease(f, tH + i * 8, 8)} />)}
        <G a={tW}>
          <line x1={1340} y1={470} x2={1430} y2={470} stroke={C.ink} strokeWidth={8} strokeDasharray="14 10" />
          <Coin x={1540} y={470} r={75} color={GREY} txt="H?" dash fs={70} />
        </G>
      </Sv>
      <Chip x={470} y={370} start={tk} color={FAIR}>fair?</Chip>
      <Chip x={470} y={460} start={tk + 8} color={TWO}>two-headed?</Chip>
      <Chip x={470} y={550} start={tk + 16} color={LOAD}>heads 3/4?</Chip>
      <Chip x={1130} y={330} center start={tC} color={C.violet}>H H H = clue</Chip>
      <Chip x={1540} y={600} center start={tW} color={C.ink}>same coin</Chip>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Qc x={100} y={150} w={1100} size={36} text={QTEXT(-1000)} />
    <Choices x={100} y={650} size={46} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </Bg>
);

// ---------- shared rows ----------
const RowCoins: React.FC<{ o?: number; names?: boolean; loadedName?: string; nameAt?: number; sx?: number }> = ({ o = 1, names = true, loadedName = 'loaded', sx = 230 }) => (
  <Sv>
    {ROWS.map((r, i) => (
      <g key={i} opacity={o}>
        <Coin x={150} y={r.y} r={54} color={r.color} txt={r.txt} fs={r.txt.length > 1 ? 38 : 56} dot={r.dot} />
        {names && <text x={sx} y={r.y + 86} fontSize={40} fontWeight={900} fill={r.color}>{i === 2 ? loadedName : r.name}</text>}
      </g>
    ))}
  </Sv>
);

// ---------- sol1-dice ----------
const S1Dice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tS = W(scene, 1, 'Swap');
  const tFair = W(scene, 2, 'two heads');
  const tTwo = W(scene, 2, 'The two-headed');
  const tLoad = W(scene, 3, 'three heads');
  const tName = W(scene, 3, 'loaded');
  const st = (t: number) => [0, 1, 2, 3].map((i) => t + i * 9);
  const swap = ease(f, tName, 10);
  return (
    <Bg>
      <Sv>
        {ROWS.map((r, i) => (
          <g key={i} opacity={ease(f, -10, 10)}>
            <Coin x={150} y={r.y} r={54} color={r.color} txt={r.txt} fs={r.txt.length > 1 ? 38 : 56} dot={r.dot} />
          </g>
        ))}
        {ROWS.map((r, i) => (
          <Strip key={i} x={230} y={r.y} tiles={r.tiles} color={r.color} starts={st([tFair, tTwo, tLoad][i])} o={ease(f, tS + i * 8, 10)} />
        ))}
        {[0, 1].map((i) => <text key={i} x={230} y={ROWS[i].y + 86} fontSize={40} fontWeight={900} fill={ROWS[i].color}>{ROWS[i].name}</text>)}
        <text x={230} y={ROWS[2].y + 86} fontSize={40} fontWeight={900} fill={LOAD} opacity={1 - swap}>heads 3/4</text>
        <text x={230} y={ROWS[2].y + 86} fontSize={40} fontWeight={900} fill={LOAD} opacity={swap}>loaded</text>
      </Sv>
      <Chip x={230} y={125} start={tS} color={C.ink}>4-sided die</Chip>
      <Eq x={700} y={RY[0] - 44} start={tFair + 36} tex={'\\dfrac{2}{4}=\\dfrac{1}{2}'} size={56} />
      <Eq x={700} y={RY[1] - 44} start={tTwo + 36} tex={'\\dfrac{4}{4}=1'} size={56} />
      <Eq x={700} y={RY[2] - 44} start={tLoad + 36} tex={'\\dfrac{3}{4}'} size={56} />
      <Chip x={960} y={585} start={W(scene, 3, "chances haven't")} color={C.green}>same chances ✓</Chip>
    </Bg>
  );
};

// ---------- sol1-three ----------
const CNT = ['8', '64', '27'];
const S1Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = W(scene, 2, 'keep only');
  const dim = ease(f, t2, 16);
  const tR = [W(scene, 3, 'two heads'), W(scene, 4, 'never'), W(scene, 5, 'three heads')];
  const tE = [W(scene, 3, 'Two times two'), W(scene, 4, 'It keeps'), W(scene, 5, 'Three times')];
  const tP = [W(scene, 3, 'is eight'), W(scene, 4, 'sixty-four'), W(scene, 5, 'twenty-seven')];
  const ringOf = (i: number) => ease(f, tR[i], 8) * (1 - ease(f, [at(scene, 4, 0), at(scene, 5, 0), at(scene, 6, 0)][i], 10));
  const tex = ['2\\times2\\times2=', '4\\times4\\times4=', '3\\times3\\times3='];
  return (
    <Bg>
      <RowCoins names={false} />
      <Sv>
        {ROWS.map((r, i) => (
          <g key={i}>
            <Strip x={230} y={r.y} tiles={r.tiles} color={r.color} dimT={dim} ring={ringOf(i)} />
            <text x={230} y={r.y + 86} fontSize={40} fontWeight={900} fill={r.color}>{r.name}</text>
          </g>
        ))}
      </Sv>
      <TRow x={700} y={110} start={at(scene, 0, 0.4)} tex={'4\\times4\\times4='} post="64" postAt={W(scene, 0, 'sixty-four')} postColor={C.ink} size={56} />
      <Say x={1190} y={124} start={W(scene, 0, 'sixty-four')} size={46} color={C.ink}>results per die</Say>
      {ROWS.map((r, i) => {
        return (
          <div key={i}>
            <Say x={1300} y={r.y - 46} start={W(scene, 1, 'Each die') + i * 10} end={tP[i]} size={72} color={GREY} weight={900}>64</Say>
            <Say x={1300} y={r.y - 46} start={tP[i]} size={80} color={r.color} weight={900}>{CNT[i]}</Say>
            <TRow x={700} y={r.y - 44} start={tE[i]} tex={tex[i]} post={CNT[i]} postAt={tP[i]} postColor={r.color} size={56} />
          </div>
        );
      })}
      <Chip x={700} y={690} start={W(scene, 1, 'equally likely')} end={t2} color={C.ink}>all equally likely</Chip>
      <Chip x={700} y={690} start={t2} end={W(scene, 6, 'Eight plus')} color={C.violet}>keep only H H H</Chip>
      <TRow x={700} y={745} start={W(scene, 6, 'Eight plus')} tex={'8+64+27='} post="99" postAt={W(scene, 6, 'ninety-nine')} postColor={C.ink} size={60} />
      <Say x={1320} y={760} start={W(scene, 6, 'results that fit')} size={46} color={C.ink}>fit the clue</Say>
    </Bg>
  );
};

// ---------- sol1-four ----------
const TW = [FAIR, TWO, LOAD];
const S1Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tB = W(scene, 0, 'Those');
  const tG = [W(scene, 2, 'Which ones'), W(scene, 3, 'For the'), W(scene, 4, 'For the')];
  const tE = [W(scene, 2, 'eight times'), W(scene, 3, 'sixty-four times'), W(scene, 4, 'twenty-seven times')];
  const tP = [W(scene, 2, 'sixteen'), W(scene, 3, 'two hundred'), W(scene, 4, 'eighty-one')];
  const tex = ['8\\times2=', '64\\times4=', '27\\times3='];
  const post = ['16', '256', '81'];
  const tEnd = endV(scene, 6);
  return (
    <Bg>
      <RowCoins names={false} />
      <Chip x={700} y={140} start={at(scene, 0, 0)} color={C.violet}>H H H</Chip>
      <Sv>
        {ROWS.map((r, i) => {
          const o = ease(f, tB + i * 8, 12);
          const g = ease(f, tG[i], 8);
          return (
            <g key={i}>
              <Strip x={230} y={r.y} tiles={r.tiles} color={r.color} dimT={1} />
              <text x={230} y={r.y + 86} fontSize={40} fontWeight={900} fill={r.color}>{r.name}</text>
              <g opacity={o}>
                {[...r.tiles].map((ch, k) => {
                  const ty = r.y - 80 + k * 42;
                  const H = ch === 'H';
                  return (
                    <g key={k}>
                      <line x1={800} y1={r.y} x2={900} y2={ty + 19} stroke={H && g > 0.1 ? AMB : '#b9c0cc'} strokeWidth={H && g > 0.1 ? 6 : 3} />
                      <rect x={900} y={ty} width={84} height={38} rx={8} fill={H ? r.color : '#fff'} stroke={H ? (g > 0.1 ? AMB : r.color) : GREY} strokeWidth={H && g > 0.1 ? 6 : 3} />
                      <text x={942} y={ty + 29} textAnchor="middle" fontSize={30} fontWeight={900} fill={H ? '#fff' : GREY}>{ch}</text>
                    </g>
                  );
                })}
              </g>
            </g>
          );
        })}
      </Sv>
      {ROWS.map((r, i) => (
        <div key={i}>
          <Say x={700} y={r.y - 40} start={-5} size={64} color={r.color} weight={900}>{CNT[i]}</Say>
          <TRow x={1010} y={r.y - 36} start={tE[i]} tex={tex[i]} post={post[i]} postAt={tP[i]} postColor={r.color} size={56} />
        </div>
      ))}
      <TRow x={120} y={735} start={W(scene, 1, 'Ninety-nine')} tex={'99\\times4='} post="396" postAt={W(scene, 1, 'three hundred')} postColor={C.ink} size={52} />
      <TRow x={700} y={735} start={W(scene, 5, 'Sixteen plus')} tex={'16+256+81='} post="353" postAt={W(scene, 5, 'is three hundred')} postColor={C.ink} size={52} />
      <Badge x={1600} y={745} start={W(scene, 6, 'three hundred fifty')} tex={'\\dfrac{353}{396}'} tag="C" w={500} fs={60} />
      <Confetti x={1600} y={745} start={tEnd} seed={7} />
      <Chime at={tEnd} />
    </Bg>
  );
};

// ---------- sol2-weights ----------
const BARW = [64, 512, 216];
const Bars: React.FC<{ x: number; t: number; glow?: number; labels?: boolean }> = ({ x, t, glow = 0, labels = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 22);
  return (
    <>
      <Sv>
        {ROWS.map((r, i) => (
          <g key={i} opacity={Math.min(1, p * 3)}>
            <rect x={x} y={r.y - 32} width={BARW[i] * p} height={64} rx={16} fill={r.color} stroke={i === 1 ? AMB : 'none'} strokeWidth={i === 1 ? 8 * glow : 0} />
          </g>
        ))}
      </Sv>
      {labels && ROWS.map((r, i) => <Say key={i} x={x + BARW[i] + 22} y={r.y - 36} start={t + 20} size={52} color={r.color} weight={900}>{CNT[i]}</Say>)}
    </>
  );
};

const S2W: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tB = W(scene, 4, 'The coins');
  const col2 = ['8', '64', '27'];
  const names = ['fair', 'two-headed', 'loaded (3/4)'];
  return (
    <Bg>
      <Sv>
        {ROWS.map((r, i) => <Coin key={i} x={150} y={r.y} r={54} color={r.color} txt={r.txt} fs={r.txt.length > 1 ? 38 : 56} dot={r.dot} />)}
      </Sv>
      {ROWS.map((r, i) => <Say key={i} x={230} y={r.y - 26} start={-5} size={40} color={r.color} weight={900}>{names[i]}</Say>)}
      <Fade a={-1} b={tB}>
        <TRow x={700} y={RY[0] - 75} start={W(scene, 1, 'one over eight')} tex={'\\left(\\dfrac{1}{2}\\right)^3=\\dfrac{1}{8}'} size={56} />
        <TRow x={700} y={RY[1] - 36} start={W(scene, 1, 'and one for')} tex={'1^3=1'} size={56} />
        <TRow x={700} y={RY[2] - 75} start={W(scene, 2, 'three over four')} tex={'\\left(\\dfrac{3}{4}\\right)^3='} post={'\\dfrac{27}{64}'} postAt={W(scene, 2, 'twenty-seven')} postColor={C.ink} size={56} />
        {ROWS.map((r, i) => (
          <div key={i} style={{ position: 'absolute', left: 1300, top: r.y - 52, opacity: ease(f, W(scene, 3, 'Put all') + i * 8, 10) }}>
            <Tex tex={`\\to\\dfrac{\\color{${r.color}}{\\mathbf{${col2[i]}}}}{64}`} size={56} />
          </div>
        ))}
      </Fade>
      <Chip x={700} y={125} start={tB} color={C.ink}>start: equal chances</Chip>
      <Bars x={700} t={tB} glow={ease(f, W(scene, 5, 'favorite'), 10)} />
      <TRow x={700} y={735} start={W(scene, 4, 'They add up')} tex={'8+64+27='} post="99" postAt={W(scene, 4, 'ninety-nine')} postColor={C.ink} size={60} />
      <Chip x={1380} y={390} start={W(scene, 5, 'favorite')} color={TWO}>favorite, not certain</Chip>
    </Bg>
  );
};

// ---------- sol2-average ----------
const S2A: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tx = ['8\\times\\dfrac{1}{2}=', '64\\times1=', '27\\times\\dfrac{3}{4}='];
  const post = ['4', '64', '20\\tfrac{1}{4}'];
  const tS = [W(scene, 1, 'Eight times'), W(scene, 1, 'Sixty-four'), W(scene, 2, 'Twenty-seven')];
  const tP = [W(scene, 1, 'is four'), W(scene, 1, 'is sixty-four'), W(scene, 2, 'is twenty')];
  const t4 = W(scene, 4, 'Multiply');
  const t5 = W(scene, 5, 'Pick this');
  return (
    <Bg>
      <Sv>
        {ROWS.map((r, i) => (
          <g key={i}>
            <rect x={120} y={r.y - 32} width={BARW[i]} height={64} rx={16} fill={r.color} />
            <text x={120 + BARW[i] / 2} y={r.y + 16} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fff">{CNT[i]}</text>
          </g>
        ))}
      </Sv>
      <Fade a={-1} b={t4}>
        <Say x={760} y={100} start={at(scene, 0, 0.3)} size={46} color={C.ink}>weight × chance of heads</Say>
        {ROWS.map((r, i) => <TRow key={i} x={760} y={i === 1 ? r.y - 36 : r.y - 75} start={tS[i]} tex={tx[i]} post={post[i]} postAt={tP[i]} postColor={r.color} size={56} />)}
        <TRow x={760} y={700} start={W(scene, 3, 'Together')} tex={'4+64+20\\tfrac{1}{4}='} post={'88\\tfrac{1}{4}'} postAt={W(scene, 3, 'eighty-eight')} postColor={C.ink} size={56} />
        <TRow x={1480} y={680} start={W(scene, 3, 'out of')} tex={'\\dfrac{88\\frac{1}{4}}{99}'} size={56} />
      </Fade>
      <Fade a={t4} b={t5}>
        <TRow x={760} y={380} start={t4} tex={'\\dfrac{88\\frac{1}{4}\\times4}{99\\times4}='} post={'\\dfrac{353}{396}'} postAt={W(scene, 4, 'three hundred fifty')} postColor={C.ink} size={64} />
        <Say x={1560} y={410} start={W(scene, 4, 'again')} size={90} color={C.green} weight={900}>✓</Say>
      </Fade>
      <Card x={760} y={380} w={900} start={t5} style={{ fontSize: 44, fontWeight: 800, padding: '10px 30px' }}>like fractions → weigh the coins</Card>
      <Card x={760} y={490} w={900} start={t5 + 20} style={{ fontSize: 44, fontWeight: 800, padding: '10px 30px' }}>like counting → dice</Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const Fx = { x: 200, y: 160, w: 1520, h: 640 };
  const tE = W(scene, 5, 'thirty-five');
  return (
    <Bg>
      {/* A */}
      <Frame a={-5} b={L(2)} {...Fx} />
      <ChoiceChip x={250} y={190} letter="A" value="3/4" start={L(0)} end={L(2)} />
      <Fade a={W(scene, 0, 'treats')} b={L(2)}>
        <Eq x={480} y={330} start={W(scene, 0, 'treats')} tex={'\\dfrac{\\frac{1}{2}+1+\\frac{3}{4}}{3}=\\dfrac{3}{4}'} size={64} />
      </Fade>
      <Chip x={480} y={580} start={W(scene, 1, 'BEFORE')} end={L(2)} color={ERR}>before any flips</Chip>
      <Sv>
        <G a={W(scene, 1, 'throws')} b={L(2)}>
          {[0, 1, 2].map((i) => <Coin key={i} x={1300 + i * 120} y={440} r={48} color={GREY} txt="H" />)}
          <line x1={1230} y1={500} x2={1650} y2={380} stroke={ERR} strokeWidth={12} strokeLinecap="round" />
        </G>
      </Sv>
      {/* B */}
      <Frame a={L(2)} b={L(4)} {...Fx} />
      <ChoiceChip x={250} y={190} letter="B" value="29/36" start={L(2)} end={L(4)} />
      <Chip x={700} y={200} start={W(scene, 2, 'only one')} end={L(4)} color={ERR}>only one H used</Chip>
      <Sv>
        <G a={W(scene, 3, 'One head')} b={L(4)}>
          {ROWS.map((r, i) => (
            <Strip key={i} x={240} y={340 + i * 150} tiles={r.tiles} color={r.color} tile={64} gap={8} />
          ))}
        </G>
      </Sv>
      {ROWS.map((r, i) => (
        <Fade key={i} a={-1} b={L(4)}>
          <TRow x={580} y={340 + i * 150 - 40} start={W(scene, 3, 'One head')} tex={['2', '4', '3'][i]} post={['\\times\\dfrac{1}{2}=1', '\\times1=4', '\\times\\dfrac{3}{4}=2\\tfrac{1}{4}'][i]} postAt={W(scene, 3, 'The average')} postColor={C.ink} size={48} color={r.color} />
        </Fade>
      ))}
      <Fade a={-1} b={L(4)}>
        <Eq x={1010} y={300} start={W(scene, 3, 'The average')} tex={'1+4+2\\tfrac{1}{4}=7\\tfrac{1}{4}'} size={52} />
        <Eq x={1010} y={450} start={W(scene, 3, 'divided by')} tex={'\\dfrac{7\\frac{1}{4}}{9}=\\dfrac{29}{36}'} size={52} />
      </Fade>
      {/* E */}
      <Frame a={L(4)} b={L(6)} {...Fx} />
      <ChoiceChip x={250} y={190} letter="E" value="1" start={L(4)} end={L(6)} />
      <Sv>
        <G a={L(4) + 6} b={L(6)}>
          <Coin x={450} y={440} r={100} color={TWO} txt="H|H" fs={72} />
        </G>
      </Sv>
      <Chip x={620} y={420} start={W(scene, 4, 'must be')} end={L(6)} color={ERR}>must be two-headed?</Chip>
      <Fade a={-1} b={L(6)}>
        <Eq x={620} y={560} start={tE - 20} tex={'\\color{#3b82f6}{8}+\\color{#7b61ff}{27}=35'} size={64} />
        <Say x={1090} y={575} start={W(scene, 5, 'of our')} size={46} color={C.ink}>of 99 are other coins</Say>
      </Fade>
      {/* D */}
      <Frame a={L(6)} {...Fx} />
      <ChoiceChip x={250} y={190} letter="D" value="9/10" start={L(6)} />
      <Eq x={480} y={340} start={W(scene, 6, 'rounded')} tex={'\\dfrac{353}{396}=0.891\\ldots\\approx0.9'} size={64} />
      <Chip x={480} y={600} start={W(scene, 7, 'close')} color={ERR}>rounded, not exact</Chip>
    </Bg>
  );
};

// ---------- variant ----------
const VN = [
  { c: FAIR, txt: 'H|T', label: 'fair 1' },
  { c: FAIR2, txt: 'H|T', label: 'fair 2' },
  { c: TWO, txt: 'H|H', label: 'two-headed' },
];
const VTEXT = (
  <>A box holds two fair coins and one two-headed coin. One coin is picked at random and flipped twice. It lands heads both times. What is the probability that the next flip of the same coin is heads?</>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tQ = W(scene, 1, 'Pick one');
  const tH = W(scene, 1, 'Both flips');
  const tN = W(scene, 1, "What's the chance");
  return (
    <Bg>
      <Qc x={700} y={150} w={1150} size={38} text={VTEXT} />
      <BoxCoins names={VN} glows={[gl(f, W(scene, 0, 'two fair')), gl(f, W(scene, 0, 'two fair')), gl(f, W(scene, 0, 'one two-headed'))]} />
      <Sv>
        <Coin x={800} y={700} r={60} color={GREY} txt="?" fs={80} o={ease(f, tQ, 10)} />
        {[0, 1].map((i) => <Coin key={i} x={960 + i * 120} y={700} r={46} color={GREY} txt="H" o={ease(f, tH + i * 10, 8)} />)}
        <G a={tN}>
          <line x1={1260} y1={700} x2={1330} y2={700} stroke={C.ink} strokeWidth={8} strokeDasharray="14 10" />
          <Coin x={1420} y={700} r={55} color={GREY} txt="H?" dash fs={56} />
        </G>
      </Sv>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Qc x={700} y={150} w={740} size={36} text={VTEXT} />
    <BoxCoins names={VN} />
    <Countdown scene={scene} seconds={5} x={1680} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VT = ['HT', 'HT', 'HH'];
const VC = [FAIR, FAIR2, TWO];
const VR = [['HH', 'HT', 'TH', 'TT'], ['HH', 'HT', 'TH', 'TT'], ['HH', 'HH', 'HH', 'HH']];
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tS = W(scene, 0, 'Two sides');
  const tM = W(scene, 0, 'give each');
  const t1 = W(scene, 1, 'Each fair');
  const tCnt = [W(scene, 1, 'one heads-heads'), W(scene, 1, 'one heads-heads', 8), W(scene, 1, 'two-headed coin')];
  const t2 = W(scene, 2, 'Heads again');
  const t3 = at(scene, 3, 0);
  const cnt = ['1', '1', '4'];
  const w2 = ['1\\times1=', '1\\times1=', '4\\times2='];
  const p2 = ['1', '1', '8'];
  const fade = 1 - ease(f, t3, 10);
  return (
    <Bg>
      <div style={{ position: 'absolute', inset: 0, opacity: fade }}>
        <TRow x={520} y={110} start={tM} tex={'2\\times2='} post="4" postAt={W(scene, 0, 'four results')} postColor={C.ink} size={56} />
        <Say x={830} y={120} start={tM} size={44} color={C.ink}>results per coin</Say>
        <Sv>
          {VN.map((r, i) => <Coin key={i} x={150} y={RY[i]} r={54} color={VC[i]} txt={r.txt} fs={38} />)}
          {VN.map((r, i) => <Strip key={i} x={230} y={RY[i]} tiles={VT[i]} color={VC[i]} o={ease(f, tS + i * 8, 10)} />)}
          {VN.map((r, i) => <text key={i} x={230} y={RY[i] + 86} fontSize={40} fontWeight={900} fill={VC[i]}>{r.label}</text>)}
          {VR.map((row, i) =>
            row.map((res, k) => {
              const o = ease(f, tM + k * 6 + i * 3, 8) * (res === 'HH' ? 1 : 1 - 0.8 * ease(f, t1, 12));
              return <Strip key={`${i}-${k}`} x={520 + k * 134} y={RY[i]} tiles={res} color={VC[i]} tile={52} gap={6} o={o} ring={res === 'HH' ? ease(f, t1, 10) : 0} />;
            }),
          )}
        </Sv>
        {VN.map((r, i) => (
          <div key={i}>
            <Say x={1130} y={RY[i] - 44} start={tCnt[i]} end={t2} size={72} color={VC[i]} weight={900}>{cnt[i]}</Say>
            <TRow x={1130} y={RY[i] - 36} start={t2} tex={w2[i]} post={p2[i]} postAt={W(scene, 2, 'plus eight')} postColor={VC[i]} size={52} />
          </div>
        ))}
      </div>
      <TRow x={120} y={745} start={t1 + 30} tex={'1+1+4='} post="6" postAt={W(scene, 1, 'six')} postColor={C.ink} size={56} />
      <TRow x={600} y={745} start={W(scene, 2, 'One more')} tex={'6\\times2='} post="12" postAt={W(scene, 2, 'twelve')} postColor={C.ink} size={56} />
      <TRow x={1000} y={745} start={t2} tex={'1+1+8='} post="10" postAt={W(scene, 2, 'which is ten')} postColor={C.ink} size={56} />
      <Badge x={960} y={400} start={W(scene, 3, 'Ten over')} tex={'\\dfrac{10}{12}=\\dfrac{5}{6}'} w={760} fs={72} />
      <Chime at={endV(scene, 3)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = W(scene, 0, 'The coin');
  const tA = W(scene, 0, 'They change');
  const a = ease(f, tA, 18);
  return (
    <Bg>
      <Sv>
        <Coin x={300} y={430} r={110} color={GREY} txt="?" fs={150} o={ease(f, -10, 10)} />
        {[0, 1, 2].map((i) => <Coin key={i} x={520 + i * 120} y={430} r={46} color={GREY} txt="H" o={ease(f, t0 + 10 + i * 8, 8)} />)}
        <G a={tA}>
          <line x1={880} y1={430} x2={880 + 90 * a} y2={430} stroke={C.green} strokeWidth={12} strokeLinecap="round" />
          <polygon points="990,430 955,405 955,455" fill={C.green} opacity={a} />
        </G>
        {[330, 430, 530].map((y, i) => (
          <rect key={i} x={1030} y={y - 30} width={BARW[i] * ease(f, tA + 10, 20)} height={60} rx={16} fill={TW[i]} />
        ))}
      </Sv>
      {[330, 430, 530].map((y, i) => <Say key={i} x={1030 + BARW[i] + 20} y={y - 34} start={tA + 30} size={50} color={TW[i]} weight={900}>{CNT[i]}</Say>)}
      <Say x={1030} y={225} start={tA} size={44} color={C.ink}>weights of the coins</Say>
      <Card x={260} y={650} w={1400} start={at(scene, 1, 0.1)} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center' }}>keep what fits the clue → count what comes next</Card>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-dice': S1Dice,
  'sol1-three': S1Three,
  'sol1-four': S1Four,
  'sol2-weights': S2W,
  'sol2-average': S2A,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 Practice"
    lines={[<span key="a" style={{ color: LOAD }}>Which</span>, <span key="b">Coin</span>, <span key="c">Is It?</span>]}
  >
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      {[120, 340, 560].map((x) => (
        <g key={x}>
          <circle cx={x} cy={100} r={86} fill={GREY} stroke="#6b7280" strokeWidth={12} />
          <text x={x} y={133} textAnchor="middle" fontSize={96} fontWeight={900} fill="#fff">H</text>
        </g>
      ))}
      <text x={340} y={340} textAnchor="middle" fontSize={150} fontWeight={900} fill={C.ink}>?</text>
      <Coin x={120} y={510} r={92} color={FAIR} txt="H|T" fs={64} />
      <Coin x={340} y={510} r={92} color={TWO} txt="H|H" fs={64} />
      <Coin x={560} y={510} r={92} color={LOAD} txt="H" fs={100} dot />
    </svg>
  </ThumbFrame>
);

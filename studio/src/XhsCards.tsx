import { AbsoluteFill, Img, staticFile } from 'remotion';
import { BrandMark } from './lib/Brand';
import { ZH_FONT } from './lib/fonts';
import { C } from './lib/theme';

// Xiaohongshu image notes (图文), 3:4 cards: cover, one card per formula video (its 总结 frame, public/xhs/<slug>.png,
// rendered by tools/xhs_cards.py), a discussion card. Registered as `xhs-<note>-<nn>`; render all with tools/xhs_cards.py.
// No domain, no link (Brand CN rules); the logo stays.
// Optional: top = image crop offset (default -62); tag replaces the card's "n/k" chip and its cover number; todo = a "本周" line; no slug = a checklist card (list).
type Item = { slug?: string; name: string; q: string; trap: string; tag?: string; todo?: string; list?: string[]; top?: number; img?: string };  // img: a public/xhs/ app screenshot (no URL in it)
type Note = { id: string; chip: string; title: React.ReactNode[]; sub: string; items: Item[]; quiz: { q: string; choices: string[] }; ask: string };

const hl = (t: string) => <span style={{ color: C.primary }}>{t}</span>;

export const XHS_NOTES: Note[] = [
  {
    id: 'amc8-9-formulas',
    chip: 'AMC 8 核心公式',
    title: [<>AMC 8 最常考的</>, <>{hl('9')} 个公式</>],
    sub: '每个都配一道「一看就错」的题',
    items: [
      { slug: '2026-11-11-distance-rate-time-zh', name: '路程 = 速度 × 时间', q: '去程每小时30，回程每小时60，平均速度是45吗？', trap: '平均速度 = 总路程 ÷ 总时间，不是速度的平均数' },
      { slug: '2026-11-11-percent-change-zh', name: '百分比与百分比变化', q: '先涨20%，再降20%，回到原价了吗？', trap: '连续变化要相乘，每次都按变化前的量来算' },
      { slug: '2026-11-11-ratio-parts-zh', name: '比和比例', q: '男女比 3 : 5，一共40人，男生几个？', trap: '3 : 5 是男比女，男生占全班 3/8，不是 3/5' },
      { slug: '2026-11-11-mean-sum-zh', name: '平均数与总和', q: '4次考试平均75，再考1次平均提高2分，这次考了多少？', trap: '人数不同的两组，平均数不能直接再平均' },
      { slug: '2026-11-11-pythagorean-theorem-zh', name: '勾股定理', q: '为什么两个小正方形加起来正好等于大正方形？', trap: 'c 永远是最长边；没有直角，就不能用' },
      { slug: '2026-11-11-triangle-area-zh', name: '三角形面积', q: '同底、夹在同样两条平行线之间，哪个三角形更大？', trap: '高要和底垂直，它可以落在三角形外面' },
      { slug: '2026-11-12-angle-sums-zh', name: '内角和与外角和', q: '六边形内角和是 6 × 180° 吗？', trap: 'n 边形内角和 (n − 2) × 180°，外角和永远 360°' },
      { slug: '2026-11-12-arcs-and-sectors-zh', name: '弧长和扇形', q: '1/4 块披萨的周长，只是饼边的 1/4 吗？', trap: '扇形周长 = 弧长 + 两条半径' },
      { slug: '2026-11-12-circle-area-circumference-zh', name: '圆的面积和周长', q: '绳子绕地球一圈，加长多少能处处离地1英尺？', trap: '圆环面积是 π(R² − r²)，不是 π(R − r)²' },
    ],
    quiz: { q: '一件衣服先涨价20%，再降价20%，现在是原价的多少？', choices: ['A. 100%', 'B. 96%', 'C. 104%', 'D. 80%'] },
    ask: '你觉得哪个公式最难？还漏了哪个？',
  },
  {
    id: 'amc8-8-weeks',
    chip: 'AMC 8 冲刺',
    title: [<>AMC 8 最后 {hl('8')} 周</>, <>每周只练一件事</>],
    sub: '1月22日考试 · 照着练，不慌',
    items: [
      { tag: '第1周 · 11/30–12/6', slug: '2026-11-12-divisibility-rules-zh', name: '整除规律', todo: '本周：真题里的整除、数字和题', q: '742 打乱成 427，相减一定是 9 的倍数吗？', trap: '判断 4 要看最后两位：14 末位是 4，却不是 4 的倍数' },
      { tag: '第2周 · 12/7–12/13', slug: '2026-11-12-divisor-count-zh', name: '因数个数', todo: '本周：分解质因数，一个都不用列', q: '100 和 96，谁的因数更多？', trap: '每个指数先加 1 再相乘：100 = 2² × 5²，有 3 × 3 = 9 个' },
      { tag: '第3周 · 12/14–12/20', slug: '2026-11-12-units-digits-zh', name: '个位数字的循环', todo: '本周：超大的幂、星期几问题', q: '7 的 100 次方，个位数字是几？', trap: '指数除以 4，余 0 表示循环的最后一个，不是第一个' },
      { tag: '第4周 · 12/21–12/27', slug: '2026-11-12-multiplication-principle-zh', name: '乘法原理', todo: '本周：搭配、密码、组数题', q: '3 件衬衫、3 条裤子、3 顶帽子、3 双鞋，能搭几套？', trap: '三位数首位不能是 0：9 × 10 × 10 = 900，不是 1000' },
      { tag: '第5周 · 12/28–1/3', slug: '2026-11-12-inclusion-exclusion-zh', name: '容斥原理', todo: '本周：韦恩图、“或”字计数题', q: '30 人都养狗或猫，20 人养狗、15 人养猫，几个人两种都养？', trap: '“既是 4 又是 6 的倍数”是 12 的倍数，不是 24 的倍数' },
      { tag: '第6周 · 1/4–1/10', slug: '2026-11-12-probability-complement-zh', name: '概率与对立事件', todo: '本周：硬币、骰子、“至少一个”', q: '掷两个骰子，至少一个 6 的概率是 1/6 + 1/6 吗？', trap: '“至少一个”就反过来数：1 − 25/36 = 11/36' },
      { tag: '第7周 · 1/11–1/17', slug: '2026-11-12-similar-triangles-zh', top: -25, name: '相似三角形', todo: '本周：影子、平行线、蝴蝶结图形', q: '6 英尺的人影长 4 英尺，影长 18 英尺的树有多高？', trap: '边长变 2 倍，面积是 4 倍，不是 2 倍' },
      { tag: '第8周 · 1/18–1/22', name: '模考冲刺', q: '最后几天，还要学新东西吗？', trap: '最后一周不学新题，只练节奏和回看陷阱',
        list: ['每天 1 套真题，严格 40 分钟计时', '先做 1–15 题，卡住 1 分钟就跳过', '把错题按这 7 周的专题分类，再看一遍陷阱', '不会的题也要选一个：答错不扣分', '1月22日 17:00 开考，提前到考点'] },
    ],
    quiz: { q: '掷两个骰子，至少出现一个 6 的概率是多少？', choices: ['A. 1/3', 'B. 11/36', 'C. 1/6', 'D. 25/36'] },
    ask: '孩子现在练到第几周了？',
  },
  {
    id: 'amc8-6-weeks-checklist',
    chip: 'AMC 8 倒计时',
    title: [<>AMC 8 最后 {hl('6')} 周</>, <>照着清单练</>],
    sub: '1月22日考试 · 先诊断，再练',
    items: [
      { tag: '第0步 · 先诊断', name: '错题分 4 类', q: '第一次模考只有 8 分，还要不要报名？', trap: '不计时重做一遍：能做对的，就不是“不会”',
        list: ['① 不会：这个知识点还没学过', '② 看错题：会做，但读错了问的是什么', '③ 算错：方法对了，计算出错', '④ 没时间：后面的题没来得及做'] },
      { tag: '第1周 · 12/10–12/16', name: '一套低压力真题', q: '第一套真题要不要计时？', trap: '别急着刷第二套：先分类，才知道练什么',
        list: ['选一套往年真题，先不计时，做完为止', '对答案，每道错题标上 ①②③④', '① 多、又分散在很多专题：需要系统学（报班或学习计划）', '②③④ 多：在家认真复盘就能改'] },
      { tag: '第2–5周 · 12/17–1/13', name: '每周一套计时卷', q: '要不要每天做一套模拟题？', trap: '只刷不复盘，错的还是那几类',
        list: ['周末：1 套真题，严格 40 分钟计时', '当天订正，错题再分 4 类', '工作日：每天 15–20 分钟，练最多的那类', '复盘的时间要比做题的时间长', '元旦休息两天没关系，别在考前练烦了'] },
      { tag: '练法 · 4 类错题', name: '每类错题，各有练法', q: '错题本越抄越厚，分数却不涨？', trap: '答错不扣分：最后 2 分钟，空题都选一个',
        list: ['① 不会：一次只学一个专题，配 5 道题', '② 看错题：圈出“求什么”，看清单位', '③ 算错：每一步都写下来，算完代回去验算', '④ 没时间：卡住就圈起来跳过，最后回头'] },
      { tag: '重点 · 第1–15题', name: '先稳住前 15 题', q: '要不要专攻最后 5 道难题？', trap: '',
        list: ['每题 1 分：第 7 题和第 24 题一样值钱', '8 分的孩子，先去前面找看错和算错的题', '前 15 题稳了，再往第 16–25 题走'] },
      { tag: '第6周 · 1/14–1/22', name: '不学新题', q: '最后一周，还要冲新专题吗？', trap: '',
        list: ['可以再做 1–2 套计时卷，每套都要复盘', '其余时间只看自己的错题清单', '考前一晚早点睡，比多做一套更有用', '按考点通知的时间提前到场'] },
    ],
    quiz: { q: '孩子第一次模考，错得最多的是哪一类？', choices: ['A. 不会', 'B. 看错题', 'C. 算错', 'D. 没时间'] },
    ask: '发个字母，我帮你看下一步先练什么',
  },
  {
    id: 'amc8-0999-debate',
    chip: 'AMC 8 · 你站哪边',
    title: [<>0.999… {hl('=')} 1 ？</>],
    sub: '9 无限循环下去，到底等不等于 1',
    items: [
      { tag: '选A · 小于 1', name: '永远差一点点', q: '0.9、0.99、0.999…，后面再多 9，离 1 不是总差一点吗？', trap: '',
        list: ['1 − 0.999… = 0.000…1，最后总有个 1', '无限接近 1，但永远到不了', '小数点后全是 9，凭什么变成整数？'] },
      { tag: '选B · 等于 1', name: '一点都不差', q: '1/3 = 0.333…，那 3 × 0.333… 等于几？', trap: '',
        list: ['设 x = 0.999…，10x = 9.999…，相减得 9x = 9', '两个不同的数之间总能塞进别的数，0.999… 和 1 之间能塞进谁？', '“0.000…1”：无限个 0 之后，那个 1 写在第几位？'] },
      { tag: '考点 · AMC 8', slug: '2026-11-19-repeating-decimals-zh', name: '循环小数化分数', q: '0.272727… 化成分数是多少？', trap: '循环 2 位就除以 99：27/99 = 3/11，不是 27/100' },
    ],
    quiz: { q: '0.999…（9 无限循环）等于 1 吗？', choices: ['A. 小于 1', 'B. 等于 1'] },
    ask: '你站哪边？把理由也写上',
  },
  {
    id: 'amc8-built-my-own',
    chip: 'AMC 8 家长日记',
    title: [<>刷 AMC 8 找资料</>, <>找到{hl('崩溃')}😭</>],
    sub: '干脆自己写了个刷题网站',
    items: [
      { tag: '崩溃现场', name: '资料一大堆，刷哪套？', q: '网上的 PDF 存了几十个，孩子到底该从哪开始？', trap: '',
        list: ['卷子只有答案，没有讲解', '讲解要么太跳步，要么孩子看不懂', '孩子错了，我也说不清错在哪', '同一类题，换个数字又错'] },
      { tag: '踩坑 1', name: '先诊断，再刷题', img: 'app-check.png', q: '一上来就整套整套地刷？', trap: '8 分和 18 分的孩子，该练的完全不一样' },
      { tag: '踩坑 2', name: '错题先看「为什么错」', img: 'app-explain.png', q: '对完答案就翻篇？', trap: '只看答案不看思路，换个数字还会错' },
      { tag: '踩坑 3', name: '一次只练一个专题', img: 'app-path.png', q: '每天什么题都做一点？', trap: '什么都练一点 = 什么都没练透' },
    ],
    quiz: { q: '孩子准备 AMC 8，你最头疼的是？', choices: ['A. 找不到题', 'B. 讲不清', 'C. 反复错', 'D. 没计划'] },
    ask: '想让孩子试试的，评论「练习」',
  },
];

const Frame: React.FC<{ children: React.ReactNode; brand?: boolean }> = ({ children, brand = true }) => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: ZH_FONT, color: C.ink, alignItems: 'center', padding: '80px 60px 60px', gap: brand ? 40 : 30 }}>
    {children}
    <div style={{ flex: 1 }} />
    {brand && <BrandMark size={64} />}
  </AbsoluteFill>
);
const Chip: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = C.violet }) => (
  <div style={{ background: bg, color: '#fff', borderRadius: 999, padding: '12px 36px', fontSize: 44, fontWeight: 800 }}>{children}</div>
);
const Box: React.FC<{ children: React.ReactNode; color: string; bg: string }> = ({ children, color, bg }) => (
  <div style={{ width: '100%', boxSizing: 'border-box', background: bg, color, borderRadius: 24, padding: '26px 34px', fontSize: 42, fontWeight: 800, lineHeight: 1.35 }}>{children}</div>
);

export const XhsCard: React.FC<{ note: number; card: number }> = ({ note, card }) => {
  const n = XHS_NOTES[note];
  const k = n.items.length;
  if (card === 0)
    return (
      <Frame>
        <Chip>{n.chip}</Chip>
        <div style={{ textAlign: 'center', fontSize: 120, fontWeight: 900, lineHeight: 1.2 }}>{n.title.map((l, i) => <div key={i}>{l}</div>)}</div>
        <div style={{ fontSize: 50, fontWeight: 800, color: C.muted }}>{n.sub}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22, marginTop: 20 }}>
          {n.items.map((it, i) => (
            <div key={i} style={{ background: C.card, borderRadius: 20, padding: '16px 26px', fontSize: 40, fontWeight: 800, boxShadow: '0 4px 14px rgba(0,0,0,0.06)' }}>
              <span style={{ color: C.violet }}>{it.tag?.split(' ')[0] ?? i + 1}</span> {it.name}
            </div>
          ))}
        </div>
      </Frame>
    );
  if (card > k)
    return (
      <Frame>
        <Chip bg={C.primary}>考考你</Chip>
        <div style={{ textAlign: 'center', fontSize: 72, fontWeight: 900, lineHeight: 1.3 }}>{n.quiz.q}</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, width: '100%' }}>
          {n.quiz.choices.map((c) => (
            <div key={c} style={{ background: C.card, borderRadius: 24, padding: '30px 0', textAlign: 'center', fontSize: 64, fontWeight: 900, boxShadow: '0 4px 14px rgba(0,0,0,0.06)' }}>{c}</div>
          ))}
        </div>
        <div style={{ fontSize: 56, fontWeight: 900, color: C.primary, marginTop: 20 }}>评论区打字母，我每条都回 👇</div>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{n.ask}</div>
      </Frame>
    );
  const it = n.items[card - 1];
  return (
    <Frame brand={false}>
      <Chip>{it.tag ?? `${n.chip} · ${card}/${k}`}</Chip>
      <div style={{ fontSize: 96, fontWeight: 900 }}>{it.name}</div>
      {it.todo && <div style={{ fontSize: 44, fontWeight: 800, color: C.violet, marginTop: -20 }}>{it.todo}</div>}
      <Box color={C.blue} bg="rgba(60,131,246,0.10)">🤔 {it.q}</Box>
      {it.list && (
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 20 }}>
          {it.list.map((t, i) => (
            <div key={i} style={{ background: C.card, borderRadius: 20, padding: '22px 30px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(0,0,0,0.06)' }}>
              <span style={{ color: C.primary }}>✓</span> {t}
            </div>
          ))}
        </div>
      )}
      {/* 960 px wide = half scale: crop the 1080 frame's chip row and the logo (y 124…894) */}
      {it.slug && <div style={{ width: '100%', height: 385, overflow: 'hidden', borderRadius: 24, boxShadow: '0 6px 20px rgba(0,0,0,0.08)', flexShrink: 0 }}>
        <Img src={staticFile(`xhs/${it.slug}.png`)} style={{ width: '100%', marginTop: it.top ?? -62 }} />
      </div>}
      {it.img && <div style={{ width: '100%', overflow: 'hidden', borderRadius: 24, boxShadow: '0 6px 20px rgba(0,0,0,0.10)', border: '2px solid rgba(0,0,0,0.06)', flexShrink: 0 }}>
        <Img src={staticFile(`xhs/${it.img}`)} style={{ width: '100%', display: 'block' }} />
      </div>}
      {it.trap && <Box color={C.red} bg="rgba(239,67,67,0.08)">⚠️ {it.slug ? '最容易错：' : ''}{it.trap}</Box>}
      {it.slug && <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>主页合集有完整讲解：证明 + 3 道题</div>}
    </Frame>
  );
};

export interface RouteSection {
  heading: string;
  body: string[];
}

export interface RouteInfo {
  slug: string;
  name: string;
  shortName: string;
  keyword: string;
  summary: string;
  architecture: string;
  peakStability: string;
  costTier: string;
  bestFor: string[];
  limitations: string[];
  hops: string[];
  deepSections: RouteSection[];
}

export const ROUTES: RouteInfo[] = [
  {
    slug: 'relay',
    name: '中转梯子（国内入口转发）',
    shortName: '中转梯子',
    keyword: '中转梯子',
    summary: '通过国内云服务商或独立中转机接收用户流量，再经优化通道或公网转发至海外落地节点，显著改善跨网丢包与晚高峰抖动。',
    architecture: '用户本地 → 国内中转入口 → 跨境通道 → 海外落地节点 → 目标网站',
    peakStability: '中高（取决于入口带宽与跨境段质量）',
    costTier: '中等',
    bestFor: ['跨运营商访问', '日常高频办公', '降低直连丢包'],
    limitations: ['入口节点单点故障会影响整条链路', '部分廉价中转仍会在晚高峰限速'],
    hops: ['本地终端', '国内中转入口', '跨境段', '海外落地'],
    deepSections: [
      {
        heading: '为什么国内中转能明显改善体验？',
        body: [
          '普通家庭宽带直接连接海外服务器时，数据包要穿过运营商普通民用国际出口，晚上八点半到十一点半丢包率经常飙到 5% 以上，TCP 协议一旦检测到丢包就会疯狂降速重传。',
          '中转梯子的思路很直接：先让你在省内或邻近城市连上一台国内中转机（延迟通常只有 15～40ms，几乎零丢包），再由中转机通过更稳的跨境通道把数据转交给香港、日本、新加坡或美国落地机。这样一来，本地到入口这段最容易出问题的链路被彻底稳住了。',
        ],
      },
      {
        heading: '怎么分辨“真中转”还是“拉胯中转”？',
        body: [
          '千万别只看客户端里测出来的 TCP Ping。很多中转节点 TCP Ping 只有 25ms，其实测的只是“你家到国内中转机”的距离。真正靠谱的验货方式是在晚上 21:00 跑一次 URL-Test（HTTP 真连接测试），并实际打开 YouTube 1080P/4K 或拉一次 GitHub 仓库，看持续吞吐稳不稳。',
          '如果你正在找性价比高的中转主力，可以参考我们 2026 实测核验榜前几名：光年梯（89 元/年小包，优惠码 GNT80）、极连云（96 元/年，优惠码 JLY888）以及快狸（灵狸 35 元 250G，优惠码 kl888）。',
        ],
      },
    ],
  },
  {
    slug: 'bgp',
    name: 'BGP梯子（多线智能路由入口）',
    shortName: 'BGP梯子',
    keyword: 'BGP梯子',
    summary: '在入口侧接入电信、联通、移动等多家运营商的 BGP 路由协议，自动为用户匹配最短或最稳定的接入路径。',
    architecture: '用户本地（任意运营商） → BGP 多线入口 → 转发/专线 → 海外落地',
    peakStability: '高（三网接入均衡，单线波动可自动收敛）',
    costTier: '中高',
    bestFor: ['多运营商家庭/团队环境', '移动/联通/电信混合用户', '低抖动连接'],
    limitations: ['BGP 仅优化入口段，跨境段仍需关注是否搭配专线或优质国际线路'],
    hops: ['三网用户', 'BGP多线入口', '跨境链路', '海外落地'],
    deepSections: [
      {
        heading: 'BGP 多线入口对电信、联通、移动用户意味着什么？',
        body: [
          '国内宽带最大的痛点之一就是“跨网互访慢”。如果你家里办的是移动宽带，连到一个只有电信单线接入的入口，数据包得先跨网绕路，延迟直接翻倍。',
          'BGP（边界网关协议）入口机房同时拉了电信、联通、移动三条甚至更多运营商的线路，并通过同一个 IP 向外广播。不管你手机用移动 5G、家里用电信光纤、公司用联通宽带，BGP 路由都会自动把你引到最顺畅的那条接入路径上，单条线路出故障还能自动切换。',
        ],
      },
      {
        heading: '选购 BGP 梯子的避坑提醒',
        body: [
          '记住一个技术常识：BGP 解决的是「你家 → 国内入口」这一段的顺畅度，至于「国内入口 → 海外落地」稳不稳，还要看跨境段用的是普通公网还是专线。所以真正好用的高性价比方案，通常是「国内多线 BGP 入口 + 优质跨境中转/专线」的组合。',
        ],
      },
    ],
  },
  {
    slug: 'direct',
    name: '直连梯子（公网直连海外节点）',
    shortName: '直连梯子',
    keyword: '直连梯子',
    summary: '用户设备直接与海外代理服务器建立加密连接，不经过国内中转机，架构简单、成本最低，但高度依赖运营商国际出口质量。',
    architecture: '用户本地 → 运营商普通国际出口 → 海外代理节点 → 目标网站',
    peakStability: '低至中（晚高峰 20:00-23:30 易受公网拥塞影响）',
    costTier: '低（便宜梯子常见方案）',
    bestFor: ['轻量文本查询', '预算敏感用户', '搭配优质直连线路（如 CN2 GIA / 9929 / CMI）'],
    limitations: ['普通直连在晚高峰延迟飙升且丢包明显', 'IP 暴露在公网直连环境下更依赖协议伪装'],
    hops: ['本地终端', '公网国际出口', '海外落地'],
    deepSections: [
      {
        heading: '直连梯子到底能不能买？分两种情况看',
        body: [
          '很多人一听“直连”就摇头，其实直连也分三六九等：普通廉价机房直连（走电信 163 普通出口）在晚高峰确实容易卡成 PPT；但如果是优化回程直连（比如电信 CN2 GIA、联通 AS9929、移动 CMI），哪怕不经过国内中转，晚高峰体验也能非常不错。',
          '不过对普通消费者来说，便宜直连最大的风险是“白天跑分很漂亮，晚上九点打不开”。如果你只用来白天查资料、偶尔收发邮件，便宜直连没问题；如果晚上需要稳定办公、开会、写代码或看 4K 视频，建议直接上 BGP 中转或专线优化方案。',
        ],
      },
      {
        heading: '直连环境下的协议选择',
        body: [
          '直连节点直接暴露在公网环境中，对协议抗干扰能力要求更高。如果使用直连梯子，优先选择支持 VLESS + Reality 或 Hysteria2 的现代协议，并搭配 Clash Verge Rev（Mihomo 内核）或 sing-box 客户端。',
        ],
      },
    ],
  },
  {
    slug: 'iplc',
    name: 'IPLC梯子（国际私有租用线路）',
    shortName: 'IPLC梯子',
    keyword: 'IPLC梯子',
    summary: '基于物理层/二层点对点跨境私有专线，流量在运营商内部私有通道传输，不经过公网国际出口拥塞节点，延迟与稳定性表现突出。',
    architecture: '用户本地 → 国内专线入口 → IPLC 跨境内网专线 → 海外出口落地',
    peakStability: '极高（晚高峰基本不受公网拥塞干扰）',
    costTier: '高',
    bestFor: ['远程开发与 SSH', '低延迟语音/视频会议', '对晚高峰稳定性有刚性需求的用户'],
    limitations: ['带宽成本高，套餐单价通常高于普通中转', '部分服务会对 IPLC 节点设置更高流量倍率'],
    hops: ['本地终端', '国内专线入口', 'IPLC私有专线', '海外落地'],
    deepSections: [
      {
        heading: '为什么 IPLC 专线在晚高峰依然稳如老狗？',
        body: [
          '打个形象的比方：普通公网直连就像晚上六点挤进市区免费高速，全城车都在堵；而 IPLC（International Private Leased Circuit）相当于企业单独租了一条点对点的地下专用隧道（比如深港 IPLC、沪日 IPLC），外面的公网堵成一锅粥，隧道里面依然一路畅通。',
          '正因为不走民用公网国际出口，IPLC 的延迟抖动（Jitter）极低，敲 SSH 命令不卡顿，开 Zoom/Teams 会议不掉帧，是重度开发者和远程办公人群的刚需。',
        ],
      },
      {
        heading: '警惕虚假“全节点 IPLC”宣传',
        body: [
          '真实 IPLC 跨境专线带宽按 Mbps 计费，成本非常昂贵。如果某家梯子卖 9.9 元一个月还号称“无限流量全节点 IPLC”，用脚趾头想都知道不可能。靠谱的服务商通常会把 IPLC/IEPL 作为核心节点，并明确标注流量倍率（如 1x 或 2x）。',
        ],
      },
    ],
  },
  {
    slug: 'iepl',
    name: 'IEPL梯子（国际以太网专线）',
    shortName: 'IEPL梯子',
    keyword: 'IEPL梯子',
    summary: '基于以太网二层传输的国际专线，相比传统 IPLC 具备更高的带宽弹性与更低的封装开销，是当前高端稳定梯子的主流跨境承载方案。',
    architecture: '用户本地 → 国内 BGP 入口 → IEPL 二层以太网专线 → 海外落地节点',
    peakStability: '极高（低抖动、高吞吐、全时段稳定）',
    costTier: '高',
    bestFor: ['高吞吐下载与流媒体', 'AI 工具高频调用', '企业级与重度开发者'],
    limitations: ['成本高昂，需警惕将普通中转虚假宣传为 IEPL 的情况'],
    hops: ['本地终端', 'BGP入口', 'IEPL以太网专线', '海外落地'],
    deepSections: [
      {
        heading: 'IEPL 和 IPLC 到底有什么区别？',
        body: [
          '很多文章把 IPLC 和 IEPL 混着叫，对普通用户而言两者的实际体验几乎一致（都是极稳的跨境内网专线）。技术层面的区别在于：传统 IPLC 多基于 SDH/MSTP 物理层电路，带宽扩容不够灵活；而 IEPL（International Ethernet Private Line）基于二层以太网传输，封装开销更低、带宽弹性更大、更适合现代高并发互联网流量。',
          '目前市面上绝大多数主打“高端专线”的梯子，底层实际采购的都是广港 IEPL、深港 IEPL 或沪日 IEPL，搭配国内多线 BGP 入口，兼顾三网低延迟与晚高峰高吞吐。',
        ],
      },
    ],
  },
];

export interface IpSection {
  heading: string;
  body: string[];
}

export interface IpTypeInfo {
  slug: string;
  name: string;
  shortName: string;
  keyword: string;
  summary: string;
  whoisFeature: string;
  riskProfile: string;
  typicalUse: string[];
  caveats: string[];
  deepSections: IpSection[];
}

export const IP_TYPES: IpTypeInfo[] = [
  {
    slug: 'native',
    name: '原生IP梯子（Native IP）',
    shortName: '原生IP',
    keyword: '原生IP梯子',
    summary: 'IP 地址的注册国家/地区（WHOIS / RIR 归属地）与服务器物理所在机房位置一致，而非通过广播迁移过来的跨区 IP。',
    whoisFeature: 'RIR 注册地 = 服务器实际物理机房所在地',
    riskProfile: '低至中（仍属于数据中心 ASN，但地区识别更准确）',
    typicalUse: ['流媒体地区库识别', '本地化电商与内容服务', '减少地区误判'],
    caveats: ['原生 IP 不等于住宅 IP，多数原生 IP 依然属于 IDC 机房段'],
    deepSections: [
      {
        heading: '为什么很多人买了“原生 IP”还是会被风控？',
        body: [
          '这是梯子圈最大的概念混淆之一。“原生”只说明这个 IP 的户口本（WHOIS 注册国家）和它现在住的机房在同一个国家，不是从别的国家广播迁过来的“广播 IP”。',
          '它解决的是地区识别准确的问题（比如日本机房配日本原生 IP，不会被某些网站误判成美国或新加坡），但它本质上大概率依然属于数据中心机房 IP（Hosting ASN）。如果同一段原生 IP 被几百个用户同时拿去高频刷 AI 或抢购，风控系统照样会弹人机验证。',
        ],
      },
    ],
  },
  {
    slug: 'home',
    name: '家宽IP梯子（家庭宽带 IP）',
    shortName: '家宽IP',
    keyword: '家宽IP梯子',
    summary: '由当地居民宽带运营商（ISP）直接分配给家庭用户的宽带出口 IP，ASN 类型为 ISP 而非数据中心（Hosting）。',
    whoisFeature: 'ASN 归属当地民用宽带运营商（如 Comcast、NTT、HKT）',
    riskProfile: '低（在风控系统中更接近普通居民网络特征）',
    typicalUse: ['高风控账号注册与维护', 'AI 服务风控排查', '严格限制机房 IP 的地区流媒体'],
    caveats: ['家庭宽带上行带宽有限，多人共享时速度波动大', '真实家宽成本高，市面上常出现冒充现象'],
    deepSections: [
      {
        heading: '普通人有必要专门花高价买“家宽 IP”吗？',
        body: [
          '说句大实话：90% 的日常上网、写代码、刷 YouTube、甚至正常聊 ChatGPT/Claude，根本用不着花大价钱买独享家宽 IP。',
          '真正需要家宽 IP 的，通常是做海外 TikTok 直播、跨境电商多店铺防关联、或者注册极度敏感的海外银行/金融账号的从业者。而且真实家宽上行带宽天生不如机房大，如果拿共享家宽去刷 4K 视频，反而容易卡顿。',
        ],
      },
    ],
  },
  {
    slug: 'residential',
    name: '住宅IP梯子（Residential IP）',
    shortName: '住宅IP',
    keyword: '住宅IP梯子',
    summary: '归属于 ISP 住宅地址池的 IP，包含动态住宅与静态住宅（ISP 代理）两类，强调 IP 属性数据库中的「Residential」标签。',
    whoisFeature: 'IP 情报库标注为 Residential / ISP，非 Datacenter',
    riskProfile: '低（但若被大量用户共享滥用，纯净度仍会下降）',
    typicalUse: ['跨境电商与社媒运营', '降低 CAPTCHA 触发频率', '地区化内容访问'],
    caveats: ['IP 纯净度比单纯的「住宅标签」更重要；过度共享的住宅 IP 同样会被风控'],
    deepSections: [
      {
        heading: '怎么看懂“双 ISP 住宅 IP”和 IP 纯净度？',
        body: [
          'IP 情报库（如 IPinfo、MaxMind、Scamalytics）通常会同时检查 IP 的 ASN 归属和公司组织类型，两者都标注为 ISP 时常被称为“双 ISP”。',
          '但比标签更重要的是「历史行为记录（纯净度）」。一个干净的独享机房 IP，实际风控表现往往好过一个被成百上千台爬虫轮番轰炸过的共享住宅 IP。',
        ],
      },
    ],
  },
  {
    slug: 'static',
    name: '静态IP梯子（固定独享/半独享 IP）',
    shortName: '静态IP',
    keyword: '静态IP梯子',
    summary: '出口 IP 地址长期固定不变，不会随拨号或节点轮换频繁变更，适合需要稳定登录环境与固定白名单的业务场景。',
    whoisFeature: '出口 IP 长期固定，可为机房静态 IP 或静态住宅 ISP IP',
    riskProfile: '取决于是否独享以及所属 ASN 类型',
    typicalUse: ['固定 IP 白名单访问', '长期登录的海外账号与开发后台', '避免频繁异地登录风控'],
    caveats: ['若为多人共享静态 IP，单人违规可能连带影响同 IP 其他用户'],
    deepSections: [
      {
        heading: '固定出口 IP 对账号安全有多重要？',
        body: [
          '不管是 Claude、OpenAI 还是海外支付与电商后台，风控模型最讨厌的一件事就是“账号一小时内从东京瞬移到伦敦又瞬移到洛杉矶”。哪怕你用的是常规梯子，只要在客户端规则里把重要账号长期固定在同一个低负载节点上，就能大幅降低异地登录触发封控的概率。',
        ],
      },
    ],
  },
];

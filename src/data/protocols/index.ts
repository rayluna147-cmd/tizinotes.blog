export interface ProtocolInfo {
  slug: string;
  name: string;
  shortName: string;
  keyword: string;
  yearEra: string;
  encryption: string;
  transport: string;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  recommendedClients: string[];
}

export const PROTOCOLS: ProtocolInfo[] = [
  {
    slug: 'ss',
    name: 'Shadowsocks (SS) 协议',
    shortName: 'SS',
    keyword: 'SS梯子',
    yearEra: '经典轻量代理协议（现代以 AEAD / 2022 加密为主）',
    encryption: 'AES-128/256-GCM、ChaCha20-IETF-Poly1305、2022-blake3',
    transport: 'TCP / UDP',
    summary: '设计简洁、性能开销极低的加密代理协议。在中转与 IPLC/IEPL 专线梯子中被广泛采用，配合现代 AEAD 与 SS-2022 加密具备高吞吐优势。',
    strengths: ['客户端支持度最广', 'CPU 占用极低，适合路由器与低功耗设备', '在专线/中转环境下吞吐效率极高'],
    weaknesses: ['直连公网环境下特征相对明显，不建议旧版非 AEAD 加密直连'],
    recommendedClients: ['Clash Verge', 'Shadowrocket', 'V2RayN', 'v2rayNG', 'sing-box'],
  },
  {
    slug: 'ssr',
    name: 'ShadowsocksR (SSR) 协议',
    shortName: 'SSR',
    keyword: 'SSR梯子',
    yearEra: '历史分支协议（已停止官方维护）',
    encryption: '早期流加密与自定义混淆/协议插件',
    transport: 'TCP / UDP',
    summary: '曾在 Shadowsocks 基础上引入协议与混淆插件的历史分支。目前生态已基本退出主流，仅少量老旧梯子或特定兼容场景保留。',
    strengths: ['兼容部分历史客户端与老旧订阅'],
    weaknesses: ['长期停止维护', '部分现代内核（如 sing-box）已不默认推荐或逐步弃用', '安全性落后于现代 TLS/AEAD 方案'],
    recommendedClients: ['Shadowrocket', 'Clash Meta (Mihomo)', 'V2RayN'],
  },
  {
    slug: 'v2ray',
    name: 'V2Ray 协议体系（VMess / VLESS）',
    shortName: 'V2Ray',
    keyword: 'V2Ray梯子',
    yearEra: '模块化现代代理平台（VMess / VLESS + Reality）',
    encryption: 'VMess AEAD / VLESS（依赖 TLS 或 Reality）',
    transport: 'TCP、WebSocket、gRPC、HTTPUpgrade、QUIC',
    summary: 'V2Ray（及其衍生核心 Xray）构建了高度模块化的代理生态。VMess 兼容性广，而 VLESS 搭配 XTLS-Reality 在直连抗干扰场景表现突出。',
    strengths: ['传输层灵活，可伪装为标准 HTTPS/WebSocket/gRPC 流量', 'VLESS + Reality 无需自备域名即可实现强伪装', '生态活跃，客户端全面支持'],
    weaknesses: ['VMess 对系统时间同步敏感（误差超过 90 秒易连接失败）', '配置参数较多，新手手动排查门槛略高'],
    recommendedClients: ['V2RayN', 'v2rayNG', 'Clash Verge', 'Shadowrocket', 'sing-box'],
  },
  {
    slug: 'trojan',
    name: 'Trojan 协议',
    shortName: 'Trojan',
    keyword: 'Trojan梯子',
    yearEra: '基于标准 TLS 伪装的主流代理协议',
    encryption: '完全复用标准 TLS 1.2 / 1.3 加密',
    transport: 'TCP over TLS / WebSocket / gRPC',
    summary: '通过将代理流量直接封装在标准 HTTPS (TLS) 握手与传输中，未授权探测会被回落至真实网页，兼顾伪装性与较高转发效率。',
    strengths: ['伪装逻辑自然，直接复用 TLS', '性能开销低于传统 VMess + TLS 双重加密', '绝大多数现代梯子与客户端原生支持'],
    weaknesses: ['服务端需配置有效域名与 TLS 证书', '在部分极端 QoS 环境下受限于 TCP 拥塞控制'],
    recommendedClients: ['Clash Verge', 'Shadowrocket', 'Quantumult X', 'Stash', 'V2RayN', 'sing-box'],
  },
  {
    slug: 'sing-box',
    name: 'sing-box 通用代理核心',
    shortName: 'sing-box',
    keyword: 'sing-box梯子',
    yearEra: '新一代统一代理内核（支持多协议与现代传输）',
    encryption: '按所选协议（SS-2022、VLESS Reality、Hysteria2、TUIC 等）',
    transport: 'TCP、UDP、QUIC、TUN 虚拟网卡',
    summary: 'sing-box 是面向全平台的现代通用代理平台，统一整合了 Shadowsocks、VMess、VLESS、Trojan、Hysteria2、TUIC 等协议，并以高效的 JSON 规则与 TUN 架构著称。',
    strengths: ['原生支持 Hysteria2 / TUIC / Reality 等新一代协议', '跨平台统一配置（Windows/Mac/Linux/iOS/Android）', '内存与并发性能优秀'],
    weaknesses: ['原生 JSON 配置与 Clash YAML 订阅不直接通用，需转换或使用支持 sing-box 的订阅'],
    recommendedClients: ['sing-box 官方客户端', 'Clash Verge (兼容参考)', 'Shadowrocket (协议兼容)'],
  },
];

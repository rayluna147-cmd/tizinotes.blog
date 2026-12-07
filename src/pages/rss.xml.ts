import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { SITE } from '../data/site';

export async function GET(context: { site?: URL }) {
  const articles = await getCollection('articles');
  const guides = await getCollection('guides');
  const knowledge = await getCollection('knowledge');
  const research = await getCollection('research');

  const items = [
    ...articles.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      link: `/articles/${p.id}/`,
      pubDate: new Date(p.data.updatedDate),
    })),
    ...guides.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      link: `/guides/${p.id}/`,
      pubDate: new Date(p.data.updatedDate),
    })),
    ...knowledge.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      link: `/knowledge/${p.id}/`,
      pubDate: new Date(p.data.updatedDate),
    })),
    ...research.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      link: `/research/${p.id}/`,
      pubDate: new Date(p.data.updatedDate),
    })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: `${SITE.brandEn}｜${SITE.brandZh} — 2026梯子推荐与网络技术研究`,
    description: SITE.homeSeo.description,
    site: context.site ?? SITE.domain,
    items,
    customData: '<language>zh-cn</language>',
  });
}

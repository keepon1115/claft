import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/seo';
import { issues } from '@/lib/monthlyData';
import { getAllStudentSlugs } from '@/lib/studentData';
import { getPublishedPosts } from '@/lib/notion';
import { BLOG_CATEGORIES, monthOf } from '@/lib/blogTaxonomy';

// 公開している静的ルート。
// (hidden) / admin / author / api は意図的に除外（robots でも disallow）。
const STATIC_PATHS = [
  '/',
  '/about',
  '/courses',
  '/contact',
  '/company',
  '/privacy',
  '/tokushoho',
  '/blog',
  '/news',
  '/monthly',
  '/monthly/1st-anniversary',
  '/monthly/kanji-2027',
  '/student-story',
  '/claft-hope',
  '/career',
  '/pbl',
  '/jibun-craft',
  // マイクラコース非表示中: '/minecraft',
  '/english-steam',
  '/keepon-lab',
  '/play-claft',
  '/asia-steam-camp',
  '/futurecraft',
  '/futurecraft/Exhibition',
  '/futurecraft/Exhibition2611',
  '/futurecraft/Exhibition-game',
  '/futurecraft/Presentation',
  '/futurecraft/RobotPresentation',
  '/festa',
  '/festa/2611',
  '/yononaka',
  '/yononaka/jugyo-repo',
  '/yononaka/ai-robot',
  '/yononaka/kyoshitsu',
  '/mujinto',
  '/sensors',
  '/sensors/puzzle',
  '/sensors/mini',
  '/sensors/shirei',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticUrls: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: absoluteUrl(path),
    lastModified: now,
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : 0.7,
  }));

  const monthlyUrls: MetadataRoute.Sitemap = issues.map((i) => ({
    url: absoluteUrl(`/monthly/${i.slug}`),
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  const storyUrls: MetadataRoute.Sitemap = getAllStudentSlugs().map((slug) => ({
    url: absoluteUrl(`/student-story/${slug}`),
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  // ブログ記事（Notion未接続なら空配列）。
  const posts = await getPublishedPosts();
  const blogUrls: MetadataRoute.Sitemap = posts.map((p) => ({
    url: absoluteUrl(`/blog/${p.slug}`),
    lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
    changeFrequency: 'weekly',
    priority: p.pillar ? 0.8 : 0.7,
  }));

  // ブログのカテゴリページ（記事が1本以上あるものだけ＝薄いページを出さない）。
  const categoryUrls: MetadataRoute.Sitemap = BLOG_CATEGORIES.filter((c) =>
    posts.some((p) => p.category === c.name)
  ).map((c) => ({
    url: absoluteUrl(`/blog/category/${c.slug}`),
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.6,
  }));

  // 月別アーカイブ。
  const months = [...new Set(posts.map((p) => monthOf(p.publishedAt)).filter(Boolean))];
  const archiveUrls: MetadataRoute.Sitemap = months.map((m) => ({
    url: absoluteUrl(`/blog/archive/${m}`),
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.4,
  }));

  return [...staticUrls, ...monthlyUrls, ...storyUrls, ...blogUrls, ...categoryUrls, ...archiveUrls];
}

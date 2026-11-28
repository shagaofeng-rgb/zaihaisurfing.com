import {notFound, permanentRedirect} from 'next/navigation';
import type {EditorialSearchParams} from '@/lib/editorialPagination';
import {canonicalNewsPath, resolveNewsArticle} from '@/lib/newsFeed';

export const dynamic = 'force-dynamic';

export default async function NewsArticleRedirectPage({
  params,
  searchParams
}: {
  params: Promise<{slug: string}>;
  searchParams: Promise<EditorialSearchParams>;
}) {
  const {slug} = await params;
  const article = await resolveNewsArticle(slug);
  if (!article) notFound();
  permanentRedirect(canonicalNewsPath(article.slug, await searchParams));
}

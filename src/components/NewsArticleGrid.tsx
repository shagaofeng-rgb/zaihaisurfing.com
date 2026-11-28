import {Link} from '@/i18n/navigation';
import type {NewsArticle} from '@/lib/news';
import {editorialPagination, EDITORIAL_PAGE_SIZES, type EditorialSearchParams} from '@/lib/editorialPagination';

type NewsArticleGridProps = {
  articles: NewsArticle[];
  basePath: string;
  articleBasePath?: string;
  searchParams?: EditorialSearchParams;
};

function hrefFor(basePath: string, page: number, perPage: number) {
  const params = new URLSearchParams();
  if (page > 1) params.set('page', String(page));
  if (perPage !== EDITORIAL_PAGE_SIZES[0]) params.set('perPage', String(perPage));
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

function articleHref(basePath: string, slug: string) {
  return `${basePath.replace(/\/$/, '')}/${slug}`;
}

export function NewsArticleGrid({articles, basePath, articleBasePath = basePath, searchParams}: NewsArticleGridProps) {
  const {page, perPage, totalPages} = editorialPagination(articles.length, searchParams);
  const start = (page - 1) * perPage;
  const visibleArticles = articles.slice(start, start + perPage);

  return (
    <>
      <div className="news-list-toolbar" aria-label="News list controls">
        <p>{articles.length} articles | Page {page} of {totalPages}</p>
        <form action={basePath}>
          <label htmlFor="news-per-page">Per page</label>
          <select id="news-per-page" name="perPage" defaultValue={String(perPage)}>
            {EDITORIAL_PAGE_SIZES.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <button type="submit">Apply</button>
        </form>
      </div>
      <div className="news-grid">
        {visibleArticles.map((article) => (
          <Link href={articleHref(articleBasePath, article.slug)} className="news-card" key={article.slug}>
            <img src={article.hero} alt={article.heroAlt} loading="lazy" />
            <div>
              <time dateTime={article.date}>{article.date}</time>
              <h3>{article.title}</h3>
              <p>{article.excerpt}</p>
              <span>{article.category} | {article.readTime} | {article.sources.length} cited sources</span>
            </div>
          </Link>
        ))}
      </div>
      {totalPages > 1 ? (
        <nav className="news-pagination" aria-label="News pagination">
          <Link className={page <= 1 ? 'is-disabled' : ''} href={hrefFor(basePath, Math.max(1, page - 1), perPage)} aria-disabled={page <= 1}>Previous</Link>
          <div>
            {Array.from({length: totalPages}, (_, index) => index + 1)
              .filter((item) => item === 1 || item === totalPages || Math.abs(item - page) <= 2)
              .map((item, index, items) => (
                <span key={item}>
                  {index > 0 && item - items[index - 1] > 1 ? <span className="news-pagination-gap">...</span> : null}
                  <Link className={item === page ? 'is-active' : ''} href={hrefFor(basePath, item, perPage)} aria-current={item === page ? 'page' : undefined}>{item}</Link>
                </span>
              ))}
          </div>
          <Link className={page >= totalPages ? 'is-disabled' : ''} href={hrefFor(basePath, Math.min(totalPages, page + 1), perPage)} aria-disabled={page >= totalPages}>Next</Link>
        </nav>
      ) : null}
    </>
  );
}

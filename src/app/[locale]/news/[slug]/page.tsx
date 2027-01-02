import type {Metadata} from 'next';
import {notFound, permanentRedirect} from 'next/navigation';
import {setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {Link} from '@/i18n/navigation';
import {ArticleContents, EditorialContent} from '@/components/EditorialContent';
import {englishOnlyEditorialMetadata} from '@/lib/metadata';
import type {EditorialSearchParams} from '@/lib/editorialPagination';
import {canonicalNewsPath, getAllNewsSlugs, resolveNewsArticle} from '@/lib/newsFeed';
import {siteUrl} from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  return (await getAllNewsSlugs()).map((slug) => ({slug}));
}

type NewsArticlePageProps = {
  params: Promise<{locale: Locale; slug: string}>;
  searchParams: Promise<EditorialSearchParams>;
};

async function getArticleForPage({params, searchParams}: NewsArticlePageProps) {
  const {locale, slug} = await params;
  const article = await resolveNewsArticle(slug);
  if (!article) notFound();
  if (locale !== 'en' || article.slug !== slug) {
    permanentRedirect(canonicalNewsPath(article.slug, await searchParams));
  }
  return article;
}

export async function generateMetadata(props: NewsArticlePageProps): Promise<Metadata> {
  const article = await getArticleForPage(props);
  const imageUrl = article.hero.startsWith('http') ? article.hero : `${siteUrl}${article.hero}`;
  return englishOnlyEditorialMetadata('en', `/news/${article.slug}`, `${article.title} | ZAIHAI News`, article.excerpt, {
    url: imageUrl,
    width: 1200,
    height: 630,
    alt: article.heroAlt
  });
}

export default async function NewsArticlePage(props: NewsArticlePageProps) {
  const article = await getArticleForPage(props);
  setRequestLocale('en');

  const imageUrl = article.hero.startsWith('http') ? article.hero : `${siteUrl}${article.hero}`;
  const primarySource = article.sources[0];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.date,
    dateModified: article.updatedAt,
    image: [imageUrl],
    author: {'@type': 'Organization', name: 'ZAIHAI SURFING'},
    publisher: {'@type': 'Organization', name: 'ZAIHAI SURFING'},
    mainEntityOfPage: `${siteUrl}/en/news/${article.slug}`,
    articleSection: article.category,
    keywords: article.tags.join(', '),
    citation: article.sources.map((source) => source.url)
  };

  return (
    <main className="interior-page design-news news-detail-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}} />
      <section className="news-detail-hero">
        <div className="news-hero-copy">
          <Link href="/news" className="news-back-link">All news</Link>
          <p className="news-kicker">{article.category}</p>
          <h1>{article.title}</h1>
          <p className="news-deck">{article.excerpt}</p>
          <div className="news-meta">
            <time dateTime={article.date}><b>Published</b>{article.date}</time>
            <span><b>Reading time</b>{article.readTime}</span>
            <span><b>Updated</b>{article.updatedAt}</span>
          </div>
          <ul className="news-topic-list" aria-label="Article topics">
            {article.tags.slice(0, 3).map((tag) => <li key={tag}>{tag}</li>)}
          </ul>
        </div>
        <figure className="news-hero-figure">
          <div className="news-hero-media">
            <img src={article.hero} alt={article.heroAlt} />
          </div>
          <figcaption>
            Image/source material: <a href={article.imageCredit.sourceUrl} target="_blank" rel="noreferrer">{article.imageCredit.publisher}</a>. {article.imageCredit.note}
          </figcaption>
        </figure>
      </section>
      <div className="news-reading-layout">
        <aside className="news-reading-rail" aria-label="Article information">
          <div className="news-rail-card">
            <p className="news-rail-label">News brief</p>
            <dl>
              <div>
                <dt>Category</dt>
                <dd>{article.category}</dd>
              </div>
              <div>
                <dt>Original source</dt>
                <dd><a href={primarySource?.url ?? article.imageCredit.sourceUrl} target="_blank" rel="noreferrer">{primarySource?.name ?? 'Verified source'}</a></dd>
              </div>
              <div>
                <dt>Published</dt>
                <dd>{article.date}</dd>
              </div>
              <div>
                <dt>Updated</dt>
                <dd>{article.updatedAt}</dd>
              </div>
            </dl>
          </div>
          <ArticleContents sections={article.body} />
        </aside>
        <article className="news-article">
          <ArticleContents sections={article.body} mobile />
          <div className="source-note">
            <strong>Editorial disclaimer</strong>
            <p>{article.editorialDisclaimer}</p>
          </div>
          <section className="key-takeaways" id="key-takeaways">
            <p className="section-kicker">At a glance</p>
            <h2>Key Takeaways</h2>
            <ul>{article.keyTakeaways.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <EditorialContent sections={article.body} />
          {article.slug === "x1-pro-electric-surfboard-battery-change-dock" && <a style={{display:"inline-flex",alignItems:"center",justifyContent:"center",maxWidth:"100%",minHeight:44,margin:"14px 0",padding:"10px 16px",borderRadius:6,background:"#104866",color:"#fff",fontWeight:600,lineHeight:1.45,textAlign:"center",whiteSpace:"normal",textDecoration:"none"}} href={"/en/contact?product=x1-pro#inquiry-form"}>{"Discuss an X1 Pro club demo"}</a>}
          {article.slug === "rage-shark-x-lakeside-rental-route" && <a style={{display:"inline-flex",alignItems:"center",justifyContent:"center",maxWidth:"100%",minHeight:44,margin:"14px 0",padding:"10px 16px",borderRadius:6,background:"#104866",color:"#fff",fontWeight:600,lineHeight:1.45,textAlign:"center",whiteSpace:"normal",textDecoration:"none"}} href={"/en/contact?product=rage-shark-x#inquiry-form"}>{"Ask about a Rage Shark X demo"}</a>}
          {article.slug === "electric-surfboard-x1-return-lessons" && <a style={{display:"inline-flex",alignItems:"center",justifyContent:"center",maxWidth:"100%",minHeight:44,margin:"14px 0",padding:"10px 16px",borderRadius:6,background:"#104866",color:"#fff",fontWeight:600,lineHeight:1.45,textAlign:"center",whiteSpace:"normal",textDecoration:"none"}} href={"/en/contact?product=x1#inquiry-form"}>{"Ask about an X1 trial board"}</a>}
          {article.slug === "electric-surfboard-club-turning-demo" && <a style={{display:"inline-flex",alignItems:"center",justifyContent:"center",maxWidth:"100%",minHeight:44,margin:"14px 0",padding:"10px 16px",borderRadius:6,background:"#104866",color:"#fff",fontWeight:600,lineHeight:1.45,textAlign:"center",whiteSpace:"normal",textDecoration:"none"}} href={"/en/contact?product=x1-pro#inquiry-form"}>{"Discuss an X1 Pro club demo"}</a>}
          {article.slug === "wave-pool-electric-surfboard-demo-area" && <a style={{display:"inline-flex",alignItems:"center",justifyContent:"center",maxWidth:"100%",minHeight:44,margin:"14px 0",padding:"10px 16px",borderRadius:6,background:"#104866",color:"#fff",fontWeight:600,lineHeight:1.45,textAlign:"center",whiteSpace:"normal",textDecoration:"none"}} href={"/en/contact#inquiry-form"}>{"Discuss an X1 demonstration order"}</a>}
          {article.slug === "electric-surfboard-demo-wetsuit-size-mix" && <div><p><Link href="/products/x1">See the X1 rental option</Link></p><a style={{display:"inline-flex",alignItems:"center",justifyContent:"center",maxWidth:"100%",minHeight:44,margin:"14px 0",padding:"10px 16px",borderRadius:6,background:"#104866",color:"#fff",fontWeight:600,lineHeight:1.45,textAlign:"center",whiteSpace:"normal",textDecoration:"none"}} href={"/en/contact#inquiry-form"}>{"Discuss a dealer order"}</a></div>}
          {article.productFit ? <section className="product-fit-box">
            <p className="section-kicker">Editorial context</p>
            <h2>Industry relevance</h2>
            <p>{article.productFit}</p>
            {article.slug === 'electric-surfboard-weather-credit' && <Link href="/products/x1">View the X1 electric surfboard</Link>}{article.slug === 'electric-surfboard-deck-stance-photo' && <Link href="/products/x1-pro">View the X1 Pro electric surfboard</Link>}{article.slug === 'beach-patrol-dates-electric-surfboard-hire' && <Link href="/products/x1">View the X1 electric surfboard</Link>}{article.slug === 'electric-surfboard-surf-experience-demo' && <Link href="/products/x1-pro">View the X1 Pro electric surfboard</Link>}{article.slug === 'electric-surfboard-booking-shore-exposure' && <Link href="/products/x1">View the X1 electric surfboard</Link>}{article.slug === 'electric-surfboard-hotel-enquiry-count' && <Link href="/products/x1-pro">View the X1 Pro electric surfboard</Link>}{article.slug === 'electric-surfboard-storage-rack-board-bag' && <Link href="/products/x1-pro">View the X1 Pro electric surfboard</Link>}{article.slug === 'electric-surfboard-demo-wetsuit-size-mix' && <Link href="/products/x1-pro">View the X1 Pro electric surfboard</Link>}{article.slug === 'wave-pool-electric-surfboard-demo-area' && <Link href="/products/x1">View the X1 electric surfboard</Link>}{article.slug === 'electric-surfboard-club-turning-demo' && <Link href="/products/x1-pro">View the X1 Pro electric surfboard</Link>}{article.slug === 'electric-surfboard-x1-return-lessons' && <Link href="/products/x1">View the X1 electric surfboard</Link>}{article.slug === 'rage-shark-x-lakeside-rental-route' && <Link href="/products/rage-shark-x">View the Rage Shark X electric go-kart boat</Link>}{article.slug === 'x1-pro-electric-surfboard-battery-change-dock' && <Link href="/products/x1-pro">View the X1 Pro electric surfboard</Link>}{['sup-or-electric-surfboard-rental-menu', 'electric-surfboard-resort-demo-slots', 'electric-surfboard-guest-launch-map'].includes(article.slug) && <Link href="/products/x1-pro">View the X1 Pro electric surfboard</Link>}
          </section> : null}
          <section id="sources">
            <p className="section-kicker">Verification</p>
            <h2>Sources and attribution</h2>
            <ul className="source-list">
              {article.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noreferrer">Original source: {source.name}: {source.title}</a>
                  <p>Original publication date: {source.publishedDate}. Site access date: {source.accessedDate}. {source.note}</p>
                </li>
              ))}
              <li>
                <a href={article.imageCredit.sourceUrl} target="_blank" rel="noreferrer">Image source: {article.imageCredit.publisher}</a>
                <p>Image URL: {article.imageCredit.imageUrl}. Accessed: {article.imageCredit.accessedDate}. {article.imageCredit.note}</p>
              </li>
            </ul>
          </section>
        </article>
      </div>
    </main>
  );
}

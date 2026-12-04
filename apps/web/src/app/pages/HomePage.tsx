import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BaseLayout } from '../components/BaseLayout';
import { diarySummaries } from '../../generated/diary';
import { DiaryCard, formatDotDate } from '../../features/diary/components/DiaryCard';
import { withBase } from '../../site/site-url';

const HOMEPAGE_DIARY_LIMIT = 9;

function formatChineseDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (match) {
    return `${match[1]} 年 ${Number(match[2])} 月 ${Number(match[3])} 日`;
  }
  return formatDotDate(dateStr);
}

function resolveCoverUrl(id: string, cover?: string): string | undefined {
  if (!cover) return undefined;
  if (/^(?:[a-z][\w+.-]*:|\/\/)/i.test(cover)) return cover;
  return withBase(cover.startsWith('/') ? cover : `/diary/${id}/${cover.replace(/^\.\//, '')}`);
}

export function HomePage() {
  const [isDiaryExpanded, setIsDiaryExpanded] = useState(false);

  const [featuredEntry, ...restEntries] = diarySummaries;
  const visibleGridEntries = isDiaryExpanded
    ? restEntries
    : restEntries.slice(0, Math.max(0, HOMEPAGE_DIARY_LIMIT - 1));
  const hasMoreDiaryArticles = diarySummaries.length > HOMEPAGE_DIARY_LIMIT;
  const featuredCoverUrl = featuredEntry
    ? resolveCoverUrl(featuredEntry.id, featuredEntry.cover)
    : undefined;

  return (
    <BaseLayout>
      <section className="home-cover shell" aria-labelledby="hero-title">
        <div className="home-cover__grid">
          <div className="home-masthead">
            <div>
              <p className="home-masthead__kicker">叶厉为 · 技术日记</p>
              <h1 className="home-masthead__title" id="hero-title">
                学过的、做过的，都记在这里
              </h1>
              <p className="home-masthead__lead">
                主要写计算机视觉、后端开发，还有正在学的 Rust 和 Go。多是工作和学习时的随手记录：改了什么，卡在哪儿，后来怎么解决的。
              </p>
            </div>
            <dl className="journal-stats">
              <div className="journal-stats__item">
                <dt>已经写了</dt>
                <dd>{diarySummaries.length} 篇</dd>
              </div>
              <div className="journal-stats__item">
                <dt>最近更新</dt>
                <dd>{featuredEntry ? formatChineseDate(featuredEntry.publishedAt) : '还没有'}</dd>
              </div>
            </dl>
          </div>

          {featuredEntry ? (
            <article className="featured-entry">
              <div>
                {featuredCoverUrl && (
                  <div className="featured-entry__image">
                    <img src={featuredCoverUrl} alt="" width="1600" height="900" loading="eager" />
                  </div>
                )}
                <div className="featured-entry__meta">
                  <span className="featured-entry__badge">最新一篇</span>
                  <time dateTime={featuredEntry.publishedAt}>
                    {formatDotDate(featuredEntry.publishedAt)}
                  </time>
                  <span>约 {featuredEntry.readingMinutes} 分钟</span>
                </div>
                <h2 className="featured-entry__title">
                  <Link to={`/diary/${featuredEntry.id}/`}>{featuredEntry.title}</Link>
                </h2>
                <p className="featured-entry__excerpt">{featuredEntry.description}</p>
              </div>
              <div className="featured-entry__footer">
                <span className="featured-entry__words">
                  全文约 {featuredEntry.wordCount.toLocaleString('zh-CN')} 字
                </span>
                <span className="featured-entry__cta" aria-hidden="true">
                  阅读全文 →
                </span>
              </div>
            </article>
          ) : (
            <div className="empty-state">
              <p className="empty-state__title">还没有发布日记</p>
              <p className="empty-state__desc">第一篇还在写。</p>
            </div>
          )}
        </div>
      </section>

      {visibleGridEntries.length > 0 && (
        <section
          className="shell content-section section-rule"
          aria-labelledby="latest-title"
        >
          <header className="section-head">
            <div>
              <p className="eyebrow">接着往前翻</p>
              <h2 id="latest-title">近期日记</h2>
            </div>
            <Link className="section-head__link" to="/diary/">
              全部日记 →
            </Link>
          </header>
          <div className="post-grid" id="homepage-diary-grid">
            {visibleGridEntries.map((entry, index) => (
              <DiaryCard key={entry.id} entry={entry} index={index} wide={index < 2} />
            ))}
          </div>
          {hasMoreDiaryArticles && (
            <div className="diary-toggle-wrap">
              <button
                className="diary-toggle"
                type="button"
                aria-controls="homepage-diary-grid"
                aria-expanded={isDiaryExpanded}
                onClick={() => setIsDiaryExpanded((expanded) => !expanded)}
              >
                {isDiaryExpanded ? '收起日记 ↑' : '展开更多日记 ↓'}
              </button>
            </div>
          )}
        </section>
      )}

      <section
        className="shell content-section section-rule home-about-band"
        aria-labelledby="home-about-title"
      >
        <div>
          <p className="eyebrow">关于作者</p>
          <h2 className="home-about-band__title" id="home-about-title">
            我是谁，为什么写
          </h2>
        </div>
        <div className="home-introduction__content">
          <p>
            我是叶厉为，做计算机视觉，也做工程开发。写日记主要是怕忘：当时怎么想的、为什么那样改，过几个月回头再看，往往最有用。最近在学 Rust 和 Go。
          </p>
          <div className="home-introduction__links">
            <Link to="/about/">关于我 →</Link>
            <Link to="/guestbook/">去留言板 →</Link>
          </div>
        </div>
      </section>
    </BaseLayout>
  );
}

import { Link } from 'react-router-dom';
import type { DiarySummary } from '../diary-types';
import { withBase } from '../../../site/site-url';

export function formatDotDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (match) {
    return `${match[1]}.${match[2]}.${match[3]}`;
  }
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}.${month}.${day}`;
}

export function DiaryCard({
  entry,
  index,
  wide = false,
}: {
  entry: DiarySummary;
  index: number;
  wide?: boolean;
}) {
  const { cover } = entry;
  let coverUrl = cover;
  if (cover && !/^(?:[a-z][\w+.-]*:|\/\/)/i.test(cover)) {
    coverUrl = withBase(
      cover.startsWith('/') ? cover : `/diary/${entry.id}/${cover.replace(/^\.\//, '')}`,
    );
  }

  return (
    <article className={`post-card${wide ? ' post-card--wide' : ''}`}>
      {entry.cover && (
        <div className="post-card__image">
          <img
            src={coverUrl}
            alt=""
            width="1600"
            height="900"
            loading={index > 1 ? 'lazy' : 'eager'}
          />
        </div>
      )}
      <div className="post-card__body">
        <div className="post-card__meta">
          <time dateTime={entry.publishedAt}>{formatDotDate(entry.publishedAt)}</time>
          <span className="post-card__reading">约 {entry.readingMinutes} 分钟</span>
        </div>
        <h3>
          <Link to={`/diary/${entry.id}/`}>{entry.title}</Link>
        </h3>
        <p>{entry.description}</p>
      </div>
    </article>
  );
}

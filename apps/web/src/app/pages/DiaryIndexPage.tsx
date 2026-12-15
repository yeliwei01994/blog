import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BaseLayout } from '../components/BaseLayout';
import { diarySummaries } from '../../generated/diary';
import type { DiarySummary } from '../../features/diary/diary-types';
import { formatDotDate } from '../../features/diary/components/DiaryCard';
import { classifyDiariesByTome, TOME_DEFINITIONS, type Tome } from '../../features/library/library-engine';

const volumes = classifyDiariesByTome(diarySummaries);

function getEntryYear(dateStr: string): string {
  const match = /^(\d{4})/.exec(dateStr);
  if (match) return match[1];
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? '其他' : String(parsed.getUTCFullYear());
}

function formatMonthDay(dateStr: string): string {
  const match = /^\d{4}-(\d{2})-(\d{2})$/.exec(dateStr);
  if (match) return `${match[1]}.${match[2]}`;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  return `${month}.${day}`;
}

export function DiaryIndexPage() {
  const [query, setQuery] = useState('');
  const [volume, setVolume] = useState<Tome['id'] | null>(null);
  const trimmedQuery = query.trim();

  const totalWordCount = useMemo(
    () => diarySummaries.reduce((sum, entry) => sum + entry.wordCount, 0),
    [],
  );

  const filteredEntries = useMemo(() => {
    const entries = volume ? volumes[volume] : diarySummaries;
    if (!trimmedQuery) return entries;
    const tokens = trimmedQuery.toLowerCase().split(/\s+/).filter(Boolean);
    return entries.filter((entry) => {
      const searchable = `${entry.title} ${entry.description} ${entry.publishedAt} ${formatDotDate(entry.publishedAt)}`.toLowerCase();
      return tokens.every((token) => searchable.includes(token));
    });
  }, [trimmedQuery, volume]);

  const yearGroups = useMemo(() => {
    const groups: { year: string; entries: DiarySummary[] }[] = [];
    for (const entry of filteredEntries) {
      const year = getEntryYear(entry.publishedAt);
      const last = groups[groups.length - 1];
      if (last && last.year === year) {
        last.entries.push(entry);
      } else {
        groups.push({ year, entries: [entry] });
      }
    }
    return groups;
  }, [filteredEntries]);

  return (
    <BaseLayout
      title="日记归档"
      description="叶厉为的全部日记，按年份排列，可以按标题、摘要或日期查找。"
    >
      <header className="page-hero shell">
        <div>
          <p className="eyebrow">ARCHIVE</p>
          <h1>日记归档</h1>
          <p className="page-hero__desc">
            一共 {diarySummaries.length} 篇，约 {totalWordCount.toLocaleString('zh-CN')} 字。想找哪篇，可以搜标题、摘要或日期。
          </p>
        </div>

        <div className="archive-controls">
          <label className="visually-hidden" htmlFor="diary-archive-search">
            搜索日记
          </label>
          <div className="archive-search">
            <svg
              className="archive-search__icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.6-3.6" />
            </svg>
            <input
              id="diary-archive-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="比如 Rust、Docker 或 2026-08"
              autoComplete="off"
            />
            {trimmedQuery.length > 0 && (
              <button
                type="button"
                className="archive-search__clear"
                onClick={() => setQuery('')}
                aria-label="清空搜索"
              >
                清空
              </button>
            )}
          </div>
          <p className="archive-status" aria-live="polite">
            {trimmedQuery || volume
              ? `找到 ${filteredEntries.length} 篇`
              : `共 ${diarySummaries.length} 篇，按年份排列`}
          </p>
        </div>
      </header>

      <div className="shell tome-filter" role="group" aria-label="按卷筛选">
        <button type="button" aria-pressed={!volume} onClick={() => setVolume(null)}>ALL</button>
        {TOME_DEFINITIONS.map(({ id, title }) => (
          <button key={id} type="button" aria-pressed={volume === id} onClick={() => setVolume(id)}>
            {title}
          </button>
        ))}
      </div>
      <section className="shell content-section" aria-label="按年份排列的日记">
        {yearGroups.length > 0 ? (
          <div className="archive-timeline">
            {yearGroups.map((group) => (
              <section
                className="archive-year"
                key={group.year}
                aria-labelledby={`archive-year-${group.year}`}
              >
                <header className="archive-year__header">
                  <h2 className="archive-year__title" id={`archive-year-${group.year}`}>
                    {group.year}
                    <span>年</span>
                  </h2>
                  <span className="archive-year__count">共 {group.entries.length} 篇</span>
                </header>

                <ol className="archive-list">
                  {group.entries.map((entry) => (
                    <li className="archive-item" key={entry.id}>
                      <time className="archive-item__date" dateTime={entry.publishedAt}>
                        {formatMonthDay(entry.publishedAt)}
                      </time>
                      <div className="archive-item__main">
                        <h3 className="archive-item__title">
                          <Link to={`/diary/${entry.id}/`}>{entry.title}</Link>
                        </h3>
                        <p className="archive-item__desc">{entry.description}</p>
                      </div>
                      <span className="archive-item__meta">约 {entry.readingMinutes} 分钟</span>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        ) : (
          <div className="empty-state" role="status">
            <h2 className="empty-state__title">
              {trimmedQuery ? `没有找到和「${trimmedQuery}」相关的日记` : '本卷暂无日记'}
            </h2>
            <p className="empty-state__desc">
              换个词试试，比如 Rust、Docker、MySQL，或者直接输入日期 2026-08。
            </p>
            <button type="button" className="button-secondary" onClick={() => {
              setQuery('');
              setVolume(null);
            }}>
              看全部日记
            </button>
          </div>
        )}
      </section>
    </BaseLayout>
  );
}

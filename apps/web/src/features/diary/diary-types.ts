export interface DiaryHeading {
  depth: 2 | 3 | 4 | 5;
  slug: string;
  text: string;
}

export interface DiarySummary {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt?: string;
  cover?: string;
  draft: boolean;
  wordCount: number;
  readingMinutes: number;
}

export interface DiaryArticle extends DiarySummary {
  html: string;
  headings: DiaryHeading[];
}

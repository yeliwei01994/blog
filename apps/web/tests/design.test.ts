import fs from 'node:fs';
import { describe, expect, it } from 'vitest';

const globalCss = fs.readFileSync('src/styles/global.css', 'utf8');
const editorialCss = fs.readFileSync('src/styles/editorial.css', 'utf8');

function ruleBody(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`);
  expect(start, `missing rule for ${selector}`).toBeGreaterThanOrEqual(0);
  return css.slice(start, css.indexOf('}', start));
}

describe('warm paper design system', () => {
  it('defines semantic paper, ink and accent tokens', () => {
    for (const token of [
      '--color-paper:',
      '--color-surface:',
      '--color-surface-subtle:',
      '--color-ink:',
      '--color-muted:',
      '--color-border:',
      '--color-accent:',
      '--color-accent-soft:',
      '--color-moss:',
      '--font-display:',
      '--font-body:',
      '--font-mono:',
      '--radius-card:',
      '--shadow-card:',
    ]) {
      expect(globalCss).toContain(token);
    }
  });

  it('overrides the palette for the dark theme', () => {
    const dark = ruleBody(globalCss, '[data-theme="dark"]');
    expect(dark).toContain('--color-paper:');
    expect(dark).toContain('--color-ink:');
    expect(dark).toContain('--color-accent:');
    expect(dark).toContain('--shadow-card:');
  });

  it('keeps visible focus and honours reduced motion', () => {
    expect(ruleBody(globalCss, ':focus-visible')).toContain('outline: 2px solid var(--color-accent)');
    const reduced = globalCss.slice(globalCss.indexOf('@media (prefers-reduced-motion: reduce)'));
    expect(reduced).toContain('animation-duration: 0.01ms !important');
    expect(reduced).toContain('transition-duration: 0.01ms !important');
  });
});

describe('editorial reading layout', () => {
  it('draws a fixed reading progress bar driven by a CSS variable', () => {
    const progress = ruleBody(editorialCss, '.reading-progress');
    expect(progress).toContain('position: fixed');
    expect(progress).toContain('scaleX(var(--reading-progress, 0))');
    expect(progress).toContain('pointer-events: none');
  });

  it('lays the article out as body plus sticky table of contents', () => {
    const shell = ruleBody(editorialCss, '.article-reading-shell');
    expect(shell).toContain('display: grid');
    expect(shell).toContain('grid-template-columns: minmax(0, 47rem) minmax(13.5rem, 16.5rem)');
    expect(ruleBody(editorialCss, '.toc')).toContain('position: sticky');
    expect(editorialCss).toContain('.toc a[aria-current="location"]');
    expect(editorialCss).toMatch(/@media \(max-width: 960px\)[\s\S]*\.article-reading-shell \{\s*grid-template-columns: 1fr;/);
  });

  it('styles paper code windows with copy feedback and line numbers', () => {
    expect(editorialCss).toContain('.article-body .code-window {');
    expect(editorialCss).toContain('.code-window__header');
    expect(editorialCss).toContain('.code-window__dots');
    expect(editorialCss).toContain('.code-window__language');
    expect(ruleBody(editorialCss, '.code-copy.is-copied')).toContain('var(--color-moss)');
    expect(ruleBody(editorialCss, '.code-line')).toContain('counter-increment: code-line');
    expect(ruleBody(editorialCss, '.code-line::before')).toContain('user-select: none');
  });

  it('offers a quiet loading placeholder and a back link in the article header', () => {
    expect(editorialCss).toContain('.article-loading {');
    expect(editorialCss).toContain('.article-loading__line {');
    expect(editorialCss).toContain('.article-back {');
    expect(ruleBody(editorialCss, '.article-header h1')).toContain('text-wrap: balance');
  });
});

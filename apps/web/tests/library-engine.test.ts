import { expect, it } from 'vitest';
import { diarySummaries } from '../src/generated/diary';
import { classifyDiariesByTome, TOME_DEFINITIONS, mapNormalizedToViewport } from '../src/features/library/library-engine';
import hotspots from '../src/features/library/tomes-hotspots.json';

it('pairs volumes with the rendered rectangles in order', () => {
  expect(TOME_DEFINITIONS.map(t => t.id)).toEqual(hotspots.map(t => t.id));
  expect(hotspots).toHaveLength(5);
});

it('assigns every published entry exactly once across five populated volumes', () => {
  const groups = classifyDiariesByTome(diarySummaries);
  const ids = Object.values(groups).flat().map(entry => entry.id);
  expect(ids.length).toBeGreaterThanOrEqual(35);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.sort()).toEqual(diarySummaries.map(entry => entry.id).sort());
  for (const tome of TOME_DEFINITIONS) expect(groups[tome.id].length).toBeGreaterThan(0);
});

it('projects the same centered cover crop as the canvas', () => {
  expect(mapNormalizedToViewport({ x: 0, y: 0, width: 1, height: 1 }, 900, 900))
    .toEqual({ left: -350, top: 0, width: 1600, height: 900 });
});

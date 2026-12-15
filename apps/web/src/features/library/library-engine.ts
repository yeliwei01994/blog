import type { DiarySummary } from '../diary/diary-types';

export const TOME_DEFINITIONS = [
  { id: 'Tome_Vision', title: '视觉算法', label: 'VOL. I · VISION', intro: '疲劳评估、目标检测、跟踪与工业视觉' },
  { id: 'Tome_Systems', title: '系统与架构', label: 'VOL. II · SYSTEMS', intro: '服务设计、数据存储与工程实践' },
  { id: 'Tome_RustGo', title: 'Rust & React', label: 'VOL. III · RUST & WEB', intro: 'Rust 系统编程、TypeScript 与前端工程' },
  { id: 'Tome_AI', title: 'Agent 与深度学习', label: 'VOL. IV · AGENTS & DL', intro: 'Agent 工作流、模型推理与深度学习实验' },
  { id: 'Tome_FieldNotes', title: '排障手记', label: 'VOL. V · FIELD NOTES', intro: '踩坑记录、环境配置与零散笔记' },
] as const;

export type Tome = typeof TOME_DEFINITIONS[number];

function match(text: string): Tome['id'] | undefined {
  if (/视觉|疲劳|目标检测|跟踪|yolo|vision|视频事件/i.test(text)) return 'Tome_Vision';
  if (/rust|react|typescript|前端|浏览器|网页设计/i.test(text)) return 'Tome_RustGo';
  if (/agent|\bai\b|模型|深度学习|推理|智问/i.test(text)) return 'Tome_AI';
  if (/架构|项目结构|服务器|数据结构|网关|数据库|docker|nginx|redis|sql|api|graph engineering/i.test(text)) return 'Tome_Systems';
}

export function classifyDiariesByTome(entries: readonly DiarySummary[]) {
  const groups: Record<Tome['id'], DiarySummary[]> = {
    Tome_Vision: [], Tome_Systems: [], Tome_RustGo: [], Tome_AI: [], Tome_FieldNotes: [],
  };
  for (const entry of entries) {
    groups[match(entry.title) ?? match(entry.description ?? '') ?? 'Tome_FieldNotes'].push(entry);
  }
  for (const group of Object.values(groups)) {
    group.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }
  return groups;
}

export function mapNormalizedToViewport(
  rect: { x: number; y: number; width: number; height: number },
  width: number, height: number, aspect = 16 / 9,
) {
  const h = Math.max(height, width / aspect);
  const w = h * aspect;
  return {
    left: (width - w) / 2 + rect.x * w, top: (height - h) / 2 + rect.y * h,
    width: rect.width * w, height: rect.height * h,
  };
}

// 줄 수 한도 검사 공용 로직. 의존성 없이 Node 내장 모듈만 사용한다.
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

export const CONFIG_REL_PATH = '.claude/line-limits.json';

export function projectDir(input) {
  return process.env.CLAUDE_PROJECT_DIR || input?.cwd || process.cwd();
}

export function loadConfig(root) {
  const file = path.join(root, CONFIG_REL_PATH);
  const cfg = JSON.parse(readFileSync(file, 'utf8'));
  return {
    warnRatio: cfg.warnRatio ?? 0.8,
    maxLineLength: cfg.maxLineLength ?? 0,
    exclude: (cfg.exclude ?? []).map(globToRegExp),
    rules: (cfg.rules ?? []).map((r) => ({ ...r, re: globToRegExp(r.glob) })),
  };
}

// 지원 문법: **, *, ?, {a,b}
export function globToRegExp(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') {
      const slash = glob[i + 2] === '/';
      re += slash ? '(?:.*/)?' : '.*';
      i += slash ? 2 : 1;
    } else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else if (c === '{') {
      const end = glob.indexOf('}', i);
      const alts = glob
        .slice(i + 1, end)
        .split(',')
        .map(escapeRe);
      re += `(?:${alts.join('|')})`;
      i = end;
    } else re += escapeRe(c);
  }
  return new RegExp(`^${re}$`);
}

function escapeRe(s) {
  return s.replace(/[.+^${}()|[\]\\]/g, '\\$&');
}

export function toRelative(root, filePath) {
  const abs = path.resolve(root, filePath);
  return path.relative(root, abs).split(path.sep).join('/');
}

// 파일에 적용되는 규칙. 검사 대상이 아니면 null.
export function ruleFor(cfg, rel) {
  if (rel.startsWith('..')) return null;
  if (cfg.exclude.some((re) => re.test(rel))) return null;
  return cfg.rules.find((r) => r.re.test(rel)) ?? null;
}

export function countLines(text) {
  if (!text) return 0;
  const parts = text.split('\n');
  if (parts[parts.length - 1] === '') parts.pop();
  return parts.length;
}

export function countLongLines(text, maxLen) {
  if (!text || !maxLen) return 0;
  return text.split('\n').filter((l) => l.length > maxLen).length;
}

export function readIfExists(abs) {
  return existsSync(abs) ? readFileSync(abs, 'utf8') : null;
}

// 도구 입력으로 바뀐 뒤의 파일 내용을 계산한다. 계산할 수 없으면 null.
export function projectedContent(toolName, toolInput, before) {
  if (toolName === 'Write') return toolInput.content ?? '';
  const edits =
    toolName === 'MultiEdit' ? (toolInput.edits ?? []) : toolName === 'Edit' ? [toolInput] : null;
  if (!edits || before === null) return null;
  let text = before;
  for (const e of edits) {
    if (!e.old_string || !text.includes(e.old_string)) return null;
    text = e.replace_all
      ? text.split(e.old_string).join(e.new_string ?? '')
      : text.replace(e.old_string, () => e.new_string ?? '');
  }
  return text;
}

// 한 파일의 상태를 평가한다. level: ok | warn | over
export function evaluate(cfg, rule, text) {
  const lines = countLines(text);
  const max = rule.maxLines;
  const warnAt = Math.ceil(max * cfg.warnRatio);
  const level = lines > max ? 'over' : lines >= warnAt ? 'warn' : 'ok';
  const isMarkdown = rule.glob.endsWith('.md');
  const longLines = isMarkdown ? 0 : countLongLines(text, cfg.maxLineLength);
  return { lines, max, warnAt, level, longLines, percent: Math.round((lines / max) * 100) };
}

export function readStdinJson() {
  try {
    const raw = readFileSync(0, 'utf8');
    return raw.trim() ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function emit(obj) {
  process.stdout.write(JSON.stringify(obj));
}

export const SPLIT_GUIDE = [
  '다시 작업하는 방법:',
  '1. 파일을 책임(역할)별로 나눠 새 모듈로 옮긴다. 예: 씬 → 씬 + 시스템/헬퍼, 큰 컴포넌트 → 하위 컴포넌트, 데이터 표 → src/data/*.json.',
  '2. 원래 파일은 조립(import·연결)만 남긴다. 순수 계산 로직은 src/core/ 로 뺀다.',
  '3. 줄 합치기, 한 줄에 여러 문장 쓰기, 포맷 무시, 주석/공백 삭제처럼 줄 수만 줄이는 우회는 금지.',
  `4. 한도(${CONFIG_REL_PATH})를 올리거나 exclude 에 추가하는 것은 사용자 승인 없이 금지.`,
].join('\n');

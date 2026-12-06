#!/usr/bin/env node
// PreToolUse(Write|Edit|MultiEdit): 저장되기 전에 결과 줄 수를 계산해 한도 초과면 차단(deny)하고
// 다시 작업하라는 지시를 Claude 에게 주입한다.
import path from 'node:path';
import {
  projectDir,
  loadConfig,
  toRelative,
  ruleFor,
  readIfExists,
  projectedContent,
  evaluate,
  countLines,
  countLongLines,
  readStdinJson,
  emit,
  SPLIT_GUIDE,
} from './lib/line-limits.mjs';

const input = readStdinJson();
const toolInput = input.tool_input ?? {};
const filePath = toolInput.file_path;
if (!filePath) process.exit(0);

const root = projectDir(input);
const cfg = loadConfig(root);
const rel = toRelative(root, filePath);
const rule = ruleFor(cfg, rel);
if (!rule) process.exit(0);

const before = readIfExists(path.resolve(root, filePath));
const after = projectedContent(input.tool_name, toolInput, before);
if (after === null) process.exit(0); // 계산 불가(예: old_string 없음) → 도구가 스스로 실패하게 둔다

const result = evaluate(cfg, rule, after);
const beforeLines = before === null ? 0 : countLines(before);
const beforeLong = before === null ? 0 : countLongLines(before, cfg.maxLineLength);

// 이미 넘친 파일을 줄이는 수정은 허용한다(점진적으로 고칠 수 있게).
const growsOverLimit = result.level === 'over' && result.lines > beforeLines;
const addsLongLines = result.longLines > beforeLong;

if (!growsOverLimit && !addsLongLines) process.exit(0);

const problems = [];
if (growsOverLimit) {
  problems.push(
    `- ${rel}: 이 변경을 적용하면 ${result.lines}줄이 됩니다. 한도는 ${result.max}줄(${result.percent}%)입니다.`,
  );
}
if (addsLongLines) {
  problems.push(
    `- ${rel}: ${cfg.maxLineLength}자를 넘는 줄이 ${result.longLines}개가 됩니다(이전 ${beforeLong}개). 줄을 합쳐 한도를 피하는 것은 금지입니다.`,
  );
}

const reason = [
  '[줄 수 한도 차단] 이 변경은 저장되지 않았습니다. 같은 내용을 그대로 다시 시도하지 마세요.',
  ...problems,
  '',
  SPLIT_GUIDE,
  '',
  '먼저 분리 계획(새 파일 이름과 옮길 내용)을 정한 뒤, 새 파일을 만들고 원래 파일을 줄이는 순서로 다시 작업하세요.',
].join('\n');

emit({
  hookSpecificOutput: {
    hookEventName: 'PreToolUse',
    permissionDecision: 'deny',
    permissionDecisionReason: reason,
  },
});

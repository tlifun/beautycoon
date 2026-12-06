#!/usr/bin/env node
// PostToolUse(Write|Edit|MultiEdit): 저장된 파일이 한도의 80% 이상이면 경고를 Claude 에게 주입한다.
// 한도를 넘었다면(다른 경로로 저장된 경우 등) 즉시 줄이라고 block 사유를 붙인다.
import path from 'node:path';
import {
  projectDir,
  loadConfig,
  toRelative,
  ruleFor,
  readIfExists,
  evaluate,
  readStdinJson,
  emit,
  SPLIT_GUIDE,
} from './lib/line-limits.mjs';

const input = readStdinJson();
const filePath = input.tool_input?.file_path;
if (!filePath) process.exit(0);

const root = projectDir(input);
const cfg = loadConfig(root);
const rel = toRelative(root, filePath);
const rule = ruleFor(cfg, rel);
if (!rule) process.exit(0);

const text = readIfExists(path.resolve(root, filePath));
if (text === null) process.exit(0);

const r = evaluate(cfg, rule, text);

if (r.level === 'over') {
  emit({
    decision: 'block',
    reason: [
      `[줄 수 한도 초과] ${rel} 이(가) ${r.lines}줄로 한도 ${r.max}줄을 넘었습니다(${r.percent}%).`,
      '다음 작업으로 넘어가기 전에 이 파일부터 나누세요.',
      '',
      SPLIT_GUIDE,
    ].join('\n'),
  });
} else if (r.level === 'warn') {
  emit({
    hookSpecificOutput: {
      hookEventName: 'PostToolUse',
      additionalContext: [
        `[줄 수 경고] ${rel}: ${r.lines}/${r.max}줄(${r.percent}%). 경고선 ${r.warnAt}줄을 넘었습니다.`,
        `남은 여유는 ${r.max - r.lines}줄입니다. 기능을 더 넣기 전에 어떻게 나눌지 먼저 정하고,`,
        '새 기능은 새 파일에 작성하세요.',
      ].join(' '),
    },
  });
}

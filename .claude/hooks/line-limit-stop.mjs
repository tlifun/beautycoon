#!/usr/bin/env node
// Stop: 작업을 끝내려 할 때 git 에서 바뀐/새 파일을 모두 검사한다.
// Bash 등으로 저장해 Write/Edit 훅을 거치지 않은 파일도 여기서 잡힌다.
// 한도 초과 파일이 있으면 끝내지 못하게 막고(block) 다시 작업하라고 지시한다.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
  projectDir,
  loadConfig,
  ruleFor,
  readIfExists,
  evaluate,
  readStdinJson,
  emit,
  SPLIT_GUIDE,
} from './lib/line-limits.mjs';

// 무한 반복 방지: 같은 세션에서 연속으로 막는 최대 횟수(이후엔 사용자에게 알리고 멈춘다).
const MAX_CONSECUTIVE_BLOCKS = 3;

const input = readStdinJson();
const root = projectDir(input);
const cfg = loadConfig(root);

function changedFiles() {
  try {
    const out = execFileSync('git', ['status', '--porcelain', '-z', '--untracked-files=all'], {
      cwd: root,
      encoding: 'utf8',
    });
    return out
      .split('\0')
      .filter((e) => e.length > 3 && e[0] !== 'D' && e[1] !== 'D')
      .map((e) => e.slice(3));
  } catch {
    return [];
  }
}

const violations = [];
for (const rel of changedFiles()) {
  const rule = ruleFor(cfg, rel);
  if (!rule) continue;
  const text = readIfExists(path.join(root, rel));
  if (text === null) continue;
  const r = evaluate(cfg, rule, text);
  if (r.level === 'over') violations.push(`- ${rel}: ${r.lines}/${r.max}줄 (${r.percent}%)`);
}

const counterFile = path.join(tmpdir(), `claude-line-limit-${input.session_id ?? 'default'}.count`);

if (violations.length === 0) {
  if (existsSync(counterFile)) rmSync(counterFile);
  process.exit(0);
}

const count = existsSync(counterFile) ? Number(readFileSync(counterFile, 'utf8')) || 0 : 0;
if (count >= MAX_CONSECUTIVE_BLOCKS) {
  rmSync(counterFile);
  emit({
    systemMessage: `줄 수 한도를 넘은 파일이 아직 남아 있습니다(${MAX_CONSECUTIVE_BLOCKS}회 재작업 요청 후 중단):\n${violations.join('\n')}`,
  });
  process.exit(0);
}
writeFileSync(counterFile, String(count + 1));

emit({
  decision: 'block',
  reason: [
    '[줄 수 한도 차단] 아직 작업을 끝낼 수 없습니다. 아래 파일이 한도를 넘었습니다:',
    ...violations,
    '',
    SPLIT_GUIDE,
    '',
    '모든 파일을 한도 안으로 나눈 뒤에 작업을 마치세요.',
  ].join('\n'),
});

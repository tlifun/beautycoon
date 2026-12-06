#!/usr/bin/env node
// PostToolUse(Write|Edit|MultiEdit): 기존 도구(Prettier, ESLint)로 저장한 파일을 정리·검사한다.
// 도구가 아직 설치되지 않았으면(npm install 전) 조용히 건너뛴다.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { projectDir, toRelative, readStdinJson, emit } from './lib/line-limits.mjs';

const PRETTIER_EXT = /\.(ts|tsx|js|mjs|cjs|jsx|json|css|html|md|ya?ml)$/;
const ESLINT_EXT = /\.(ts|tsx|js|mjs|cjs|jsx)$/;
const SKIP = /^(node_modules|dist|coverage|android|ios)\//;

const input = readStdinJson();
const filePath = input.tool_input?.file_path;
if (!filePath) process.exit(0);

const root = projectDir(input);
const rel = toRelative(root, filePath);
if (rel.startsWith('..') || SKIP.test(rel) || !existsSync(path.join(root, rel))) process.exit(0);

// Windows 에서는 node_modules/.bin 의 .cmd 파일을 셸 없이 실행할 수 없다. 그래서 패키지
// package.json 의 bin 항목(JS 파일)을 찾아 지금 실행 중인 node 로 직접 돌린다(macOS·Linux·Windows 공통).
function binScript(pkg) {
  const pkgDir = path.join(root, 'node_modules', pkg);
  const manifest = path.join(pkgDir, 'package.json');
  if (!existsSync(manifest)) return null;
  const { bin } = JSON.parse(readFileSync(manifest, 'utf8'));
  const entry = typeof bin === 'string' ? bin : bin?.[pkg];
  return entry ? path.join(pkgDir, entry) : null;
}

const run = (script, args) =>
  spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8', timeout: 60_000 });

const prettier = binScript('prettier');
if (PRETTIER_EXT.test(rel) && prettier) {
  run(prettier, ['--write', '--log-level', 'warn', rel]);
}

const eslint = binScript('eslint');
if (ESLINT_EXT.test(rel) && eslint) {
  const res = run(eslint, ['--fix', '--format', 'stylish', rel]);
  if (res.status === 1) {
    const out = (res.stdout || '').trim().slice(0, 4000);
    emit({
      hookSpecificOutput: {
        hookEventName: 'PostToolUse',
        additionalContext: `[ESLint] ${rel} 에 자동으로 고칠 수 없는 문제가 남았습니다. 규칙을 끄지 말고 코드를 고치세요.\n${out}`,
      },
    });
  }
}

#!/usr/bin/env node
// PostToolUse(Write|Edit|MultiEdit): 기존 도구(Prettier, ESLint)로 저장한 파일을 정리·검사한다.
// 도구가 아직 설치되지 않았으면(npm install 전) 조용히 건너뛴다.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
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

const bin = (name) => path.join(root, 'node_modules', '.bin', name);
const run = (name, args) =>
  spawnSync(bin(name), args, { cwd: root, encoding: 'utf8', timeout: 60_000 });

if (PRETTIER_EXT.test(rel) && existsSync(bin('prettier'))) {
  run('prettier', ['--write', '--log-level', 'warn', rel]);
}

if (ESLINT_EXT.test(rel) && existsSync(bin('eslint'))) {
  const res = run('eslint', ['--fix', '--format', 'stylish', rel]);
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

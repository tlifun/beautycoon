#!/usr/bin/env node
// PreToolUse(Write|Edit|MultiEdit): 비밀 파일은 막고, 규칙·훅 설정 변경은 사용자 확인을 받는다.
import { projectDir, toRelative, globToRegExp, readStdinJson, emit } from './lib/line-limits.mjs';

const DENY = [
  '**/.env',
  '**/.env.*',
  '**/*.keystore',
  '**/*.jks',
  '**/*.p12',
  '**/*.p8',
  '**/*.mobileprovision',
  '**/service-account*.json',
].map(globToRegExp);

// Claude 가 스스로 규칙을 느슨하게 만들지 못하도록, 이 파일들은 사람이 승인해야 바뀐다.
const ASK = [
  '.claude/line-limits.json',
  '.claude/settings.json',
  '.claude/hooks/**',
  'eslint.config.js',
].map(globToRegExp);

const input = readStdinJson();
const filePath = input.tool_input?.file_path;
if (!filePath) process.exit(0);

const rel = toRelative(projectDir(input), filePath);
const isExample = /\.example$/.test(rel);

if (!isExample && DENY.some((re) => re.test(rel))) {
  emit({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: `[보호 파일] ${rel} 은(는) 비밀값/서명 파일이라 Claude 가 쓰지 않습니다. 필요한 값은 .env.example 에 키 이름만 적고 사용자에게 요청하세요.`,
    },
  });
} else if (ASK.some((re) => re.test(rel))) {
  emit({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'ask',
      permissionDecisionReason: `${rel} 은(는) 코드 품질 규칙·훅 설정입니다. 바꾸려면 사용자 승인이 필요합니다.`,
    },
  });
}

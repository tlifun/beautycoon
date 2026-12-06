#!/usr/bin/env node
// SessionStart: 어느 환경(로컬 CLI, 데스크톱, 웹/클라우드)에서 세션을 열어도 같은 도구가 준비되게 한다.
// - Node 버전이 package.json engines 보다 낮으면 알린다.
// - node_modules 가 없으면 npm ci 로 설치한다(없으면 포맷·린트 훅이 조용히 건너뛰기 때문).
// 출력(stdout 텍스트)은 Claude 가 읽는 세션 시작 메모로 들어간다. 실패해도 세션은 계속된다.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { projectDir, readStdinJson } from './lib/line-limits.mjs';

const input = readStdinJson();
const root = projectDir(input);
const notes = [];

const pkgFile = path.join(root, 'package.json');
const pkg = existsSync(pkgFile) ? JSON.parse(readFileSync(pkgFile, 'utf8')) : {};
const wantMajor = Number(/(\d+)/.exec(pkg.engines?.node ?? '')?.[1] ?? 0);
const haveMajor = Number(process.versions.node.split('.')[0]);
if (wantMajor && haveMajor < wantMajor) {
  notes.push(
    `[환경] Node ${process.versions.node} 이 실행 중이지만 이 저장소는 Node ${wantMajor} 이상이 필요합니다. ` +
      '빌드·Capacitor 작업 전에 사용자에게 Node 업데이트를 안내하세요.',
  );
}

const hasLock = existsSync(path.join(root, 'package-lock.json'));
if (hasLock && !existsSync(path.join(root, 'node_modules'))) {
  // npm 은 Windows 에서 npm.cmd 이므로 셸을 통해 실행해야 한다.
  const res = spawnSync('npm', ['ci', '--no-audit', '--no-fund'], {
    cwd: root,
    encoding: 'utf8',
    shell: process.platform === 'win32',
    timeout: 280_000,
  });
  notes.push(
    res.status === 0
      ? '[환경] node_modules 가 없어서 npm ci 로 의존성을 설치했습니다.'
      : `[환경] npm ci 실패(코드 ${String(res.status)}). 직접 npm ci 를 실행하고 원인을 확인하세요.\n` +
          (res.stderr || res.error?.message || '').slice(-1500),
  );
}

if (notes.length) process.stdout.write(notes.join('\n') + '\n');

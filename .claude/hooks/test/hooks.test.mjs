// 훅 스크립트를 실제로 실행해 경고·차단이 동작하는지 확인한다.  실행: npm run test:hooks
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import {
  mkdtempSync,
  mkdirSync,
  copyFileSync,
  writeFileSync,
  readFileSync,
  rmSync,
  existsSync,
  symlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOOKS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(HOOKS, '..', '..');
let root;

const lines = (n, prefix = 'const a = 1;') =>
  Array.from({ length: n }, () => prefix).join('\n') + '\n';

function runHook(script, input) {
  const res = spawnSync('node', [path.join(HOOKS, script)], {
    input: JSON.stringify({ cwd: root, session_id: 'test', ...input }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: root },
    encoding: 'utf8',
  });
  assert.equal(res.status, 0, res.stderr);
  return res.stdout.trim() ? JSON.parse(res.stdout) : null;
}

const write = (rel, content) =>
  runHook('line-limit-pre.mjs', {
    tool_name: 'Write',
    tool_input: { file_path: path.join(root, rel), content },
  });

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'hooks-test-'));
  mkdirSync(path.join(root, '.claude'));
  copyFileSync(
    path.join(REPO, '.claude/line-limits.json'),
    path.join(root, '.claude/line-limits.json'),
  );
  mkdirSync(path.join(root, 'src'));
  rmSync(path.join(tmpdir(), 'claude-line-limit-test.count'), { force: true });
});

test('PreToolUse: 한도(300줄) 이하 Write 는 통과', () => {
  assert.equal(write('src/a.ts', lines(300)), null);
});

test('PreToolUse: 301줄 Write 는 deny + 재작업 지시 주입', () => {
  const out = write('src/a.ts', lines(301));
  assert.equal(out.hookSpecificOutput.permissionDecision, 'deny');
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /줄 수 한도 차단/);
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /다시 작업/);
});

test('PreToolUse: Edit 결과가 한도를 넘으면 deny', () => {
  writeFileSync(path.join(root, 'src/b.ts'), lines(299) + 'MARK\n');
  const out = runHook('line-limit-pre.mjs', {
    tool_name: 'Edit',
    tool_input: {
      file_path: path.join(root, 'src/b.ts'),
      old_string: 'MARK',
      new_string: 'x\ny\nz',
    },
  });
  assert.equal(out.hookSpecificOutput.permissionDecision, 'deny');
});

test('PreToolUse: 이미 넘친 파일을 줄이는 Edit 는 허용', () => {
  writeFileSync(path.join(root, 'src/c.ts'), lines(310) + 'A\nB\n');
  const out = runHook('line-limit-pre.mjs', {
    tool_name: 'Edit',
    tool_input: { file_path: path.join(root, 'src/c.ts'), old_string: 'A\nB\n', new_string: '' },
  });
  assert.equal(out, null);
});

test('PreToolUse: 줄 합치기 우회(160자 초과 줄 추가)는 deny', () => {
  const out = write('src/d.ts', 'const x = "' + 'a'.repeat(200) + '";\n');
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /160자/);
});

test('PreToolUse: 테스트 파일은 400줄까지, 제외 경로는 검사 안 함', () => {
  assert.equal(write('src/a.test.ts', lines(400)), null);
  assert.equal(write('node_modules/x/index.js', lines(5000)), null);
  assert.equal(write('src/types.d.ts', lines(5000)), null);
});

test('PostToolUse: 80% 이상(240줄)이면 경고 주입, 미만이면 조용함', () => {
  const post = (n) => {
    writeFileSync(path.join(root, 'src/e.ts'), lines(n));
    return runHook('line-limit-post.mjs', {
      tool_name: 'Write',
      tool_input: { file_path: path.join(root, 'src/e.ts') },
    });
  };
  assert.equal(post(239), null);
  assert.match(post(240).hookSpecificOutput.additionalContext, /줄 수 경고.*240\/300/);
  assert.equal(post(320).decision, 'block');
});

test('Stop: git 에 바뀐 파일이 한도를 넘으면 종료 차단, 3회 후 사용자 알림으로 전환', () => {
  execFileSync('git', ['init', '-q'], { cwd: root });
  writeFileSync(path.join(root, 'src/big.ts'), lines(350));
  for (let i = 0; i < 3; i++) {
    assert.equal(runHook('line-limit-stop.mjs', { stop_hook_active: i > 0 }).decision, 'block');
  }
  const last = runHook('line-limit-stop.mjs', { stop_hook_active: true });
  assert.match(last.systemMessage, /남아 있습니다/);
  writeFileSync(path.join(root, 'src/big.ts'), lines(10));
  assert.equal(runHook('line-limit-stop.mjs', {}), null);
});

test('protect-files: .env 는 deny, 훅 설정은 ask, 일반 파일은 통과', () => {
  const p = (rel) =>
    runHook('protect-files.mjs', {
      tool_name: 'Write',
      tool_input: { file_path: path.join(root, rel) },
    });
  assert.equal(p('.env').hookSpecificOutput.permissionDecision, 'deny');
  assert.equal(p('.env.example'), null);
  assert.equal(p('.claude/line-limits.json').hookSpecificOutput.permissionDecision, 'ask');
  assert.equal(p('src/main.ts'), null);
});

test('settings.json: 모든 훅은 셸 없이(node + args) 실행해 macOS·Linux·Windows 에서 같게 동작', () => {
  const settings = JSON.parse(readFileSync(path.join(REPO, '.claude/settings.json'), 'utf8'));
  const hooks = Object.values(settings.hooks).flatMap((groups) => groups.flatMap((g) => g.hooks));
  assert.ok(hooks.length > 0);
  for (const h of hooks) {
    assert.equal(h.command, 'node', JSON.stringify(h));
    assert.equal(h.args.length, 1);
    assert.match(h.args[0], /^\$\{CLAUDE_PROJECT_DIR\}\/\.claude\/hooks\/[\w-]+\.mjs$/);
    assert.ok(existsSync(path.join(REPO, h.args[0].replace('${CLAUDE_PROJECT_DIR}/', ''))));
  }
});

test('format-lint: 설치된 Prettier 를 셸 없이 찾아 실행해 파일을 정리', (t) => {
  if (!existsSync(path.join(REPO, 'node_modules', 'prettier'))) return t.skip('npm ci 전');
  symlinkSync(path.join(REPO, 'node_modules'), path.join(root, 'node_modules'), 'junction');
  writeFileSync(path.join(root, 'src/messy.json'), '{"a":1,\n"b":[1,2]}');
  runHook('format-lint.mjs', {
    tool_name: 'Write',
    tool_input: { file_path: path.join(root, 'src/messy.json') },
  });
  assert.equal(
    readFileSync(path.join(root, 'src/messy.json'), 'utf8'),
    '{ "a": 1, "b": [1, 2] }\n',
  );
});

test('session-setup: 의존성이 이미 있으면 아무것도 하지 않고 조용히 끝남', () => {
  writeFileSync(path.join(root, 'package.json'), JSON.stringify({ engines: { node: '>=1' } }));
  writeFileSync(path.join(root, 'package-lock.json'), '{}');
  mkdirSync(path.join(root, 'node_modules'));
  assert.equal(runHook('session-setup.mjs', { source: 'startup' }), null);
});

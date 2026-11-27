import { createHmac } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const { HOOK_URL: url, HOOK_SECRET: secret, GITHUB_REPOSITORY: repository } = process.env;
if (!url && !secret) {
   console.log('Webhook disabled. Use the stable sync URL with automatic polling or configure both webhook secrets.');
   process.exit(0);
}
if (!url || !secret) throw new Error('Both Greasy Fork webhook secrets are required');
const git = (...args) => execFileSync('git', args, { cwd: process.argv[2], encoding: 'utf8' }).trim();
const [after, before = '0'.repeat(40)] = git('rev-list', '--parents', '-n', '1', 'HEAD').split(' ');
const modified = git('ls-files').split('\n');
const html = `https://github.com/${repository}`;
const body = JSON.stringify({
   ref: 'refs/heads/twitter-ninja-dist', before, after,
   repository: { html_url: html, clone_url: `${html}.git` },
   commits: [{ id: after, message: git('log', '-1', '--format=%s'), modified }],
});
const response = await fetch(url, {
   method: 'POST', redirect: 'error', signal: AbortSignal.timeout(120000),
   headers: {
      'Content-Type': 'application/json', 'X-GitHub-Event': 'push',
      'X-Hub-Signature': `sha1=${createHmac('sha1', secret).update(body).digest('hex')}`,
   }, body,
});
if (!response.ok) throw new Error(`Greasy Fork HTTP ${response.status}`);
const result = await response.json();
if (!Array.isArray(result.updated_failed) || result.updated_failed.length || !Array.isArray(result.updated_scripts) || !result.updated_scripts.length) {
   throw new Error('Greasy Fork did not confirm a successful update; verify the script and localized sync URLs.');
}
console.log('Greasy Fork confirmed sync.');

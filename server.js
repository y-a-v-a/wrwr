import Koa from 'koa';
import Router from '@koa/router';
import bodyParser from 'koa-bodyparser';
import serve from 'koa-static';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const VARIANTS = new Set(['wrwr', 'wrwr-full']);

let callSeq = 0;

function ts() {
  return new Date().toISOString().replace('T', ' ').replace('Z', '');
}

function log(id, ...parts) {
  console.log(`[${ts()}] [#${id}]`, ...parts);
}

function runRewriter(variant, text, id) {
  return new Promise((resolve, reject) => {
    const script = join(__dirname, 'bin', variant);
    const t0 = process.hrtime.bigint();
    log(id, `spawn ${variant} (input: ${text.length} chars, ${text.split(/\s+/).filter(Boolean).length} words)`);
    const child = spawn(script, [], { stdio: ['pipe', 'pipe', 'pipe'] });
    log(id, `child pid=${child.pid} — invoking claude CLI → Anthropic API`);

    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => {
      stderr += d;
      const line = d.toString().trimEnd();
      if (line) log(id, `[${variant} stderr] ${line}`);
    });
    child.on('error', (err) => {
      log(id, `spawn error: ${err.message}`);
      reject(err);
    });
    child.on('close', (code) => {
      const ms = Number((process.hrtime.bigint() - t0) / 1_000_000n);
      if (code === 0) {
        log(id, `done in ${ms}ms — output ${stdout.length} chars`);
        resolve(stdout);
      } else {
        log(id, `exited code=${code} after ${ms}ms`);
        reject(new Error(`${variant} exited with code ${code}: ${stderr.trim()}`));
      }
    });

    child.stdin.write(text);
    child.stdin.end();
  });
}

const app = new Koa();
const router = new Router();

router.post('/process', async (ctx) => {
  const id = ++callSeq;
  const { text, variant } = ctx.request.body ?? {};
  log(id, `POST /process variant=${variant} from ${ctx.ip}`);
  if (typeof text !== 'string' || !text.trim()) {
    log(id, 'rejected: empty text');
    ctx.status = 400;
    ctx.body = { error: 'text is required' };
    return;
  }
  if (!VARIANTS.has(variant)) {
    log(id, `rejected: bad variant "${variant}"`);
    ctx.status = 400;
    ctx.body = { error: `variant must be one of: ${[...VARIANTS].join(', ')}` };
    return;
  }
  try {
    const output = await runRewriter(variant, text, id);
    ctx.body = { output };
  } catch (err) {
    log(id, `error: ${err.message}`);
    ctx.status = 500;
    ctx.body = { error: err.message };
  }
});

app.use(bodyParser({ jsonLimit: '2mb', textLimit: '2mb' }));
app.use(router.routes()).use(router.allowedMethods());
app.use(serve(join(__dirname, 'public')));

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`wrwr-web listening on http://localhost:${port}`);
});

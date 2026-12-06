import { spawn } from 'node:child_process';
const [command = 'dev', ...args] = process.argv.slice(2);
const demo = command === 'dev' || args.includes('--demo');
const child = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', command, ...args.filter(a => a !== '--demo')], {
  stdio: 'inherit', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', DEMO_MODE: String(demo) },
});
child.on('exit', code => process.exit(code ?? 1));

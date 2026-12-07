import { spawn } from 'node:child_process';
const [command = 'dev', ...args] = process.argv.slice(2);
const demo = command === 'dev' || args.includes('--demo');
const child = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', command, ...args.filter(a => a !== '--demo')], {
  stdio: 'inherit', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', DEMO_MODE: String(demo) },
});
child.on('exit', code => {
  if (code || command !== 'build') process.exit(code ?? 1);
  else {
    const index = spawn(process.execPath, ['scripts/index-search.mjs', demo ? 'dist-demo' : 'dist'], { stdio: 'inherit' });
    index.on('exit', result => {
      if(result)process.exit(result);
      const manifest=spawn(process.execPath,['scripts/ratings-manifest.mjs',demo?'dist-demo':'dist'],{stdio:'inherit'});
      manifest.on('exit',result=>process.exit(result??1));
    });
  }
});

import * as esbuild from 'esbuild';

esbuild.build({
  entryPoints: ['index.js'],
  bundle: true,
  format: 'iife',         // self-executing for browser
  globalName: 'DomToSvgBundle',
  platform: 'browser',
  target: ['es2017'],
  outfile: 'out/to-devtools.js',
  // minify: true,
}).catch(() => process.exit(1));


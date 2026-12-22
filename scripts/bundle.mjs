import { build } from 'esbuild';
export async function bundle(outfile) {
  await build({
    entryPoints:['renderers/museum-renderer.js'], outfile,
    bundle:true, format:'esm', platform:'browser', target:'es2022',
    minify:true, legalComments:'eof'
  });
}

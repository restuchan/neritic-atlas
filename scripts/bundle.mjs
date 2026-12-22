import { build } from 'esbuild';
import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
export async function bundle(outfile) {
  const decoderDir=join(dirname(outfile),'draco');
  await mkdir(decoderDir,{recursive:true});
  for (const file of ['draco_wasm_wrapper.js','draco_decoder.wasm','draco_decoder.js']) {
    await copyFile(join('node_modules/three/examples/jsm/libs/draco/gltf',file),join(decoderDir,file));
  }
  await build({
    entryPoints:['renderers/museum-renderer.js'], outfile,
    bundle:true, format:'esm', platform:'browser', target:'es2022',
    minify:true, legalComments:'eof'
  });
}

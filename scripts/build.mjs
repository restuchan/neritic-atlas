import { cp, mkdir, rm } from 'node:fs/promises';
import { bundle } from './bundle.mjs';

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('src', 'dist', { recursive: true });
await bundle('dist/museum-renderer.js');
console.log('Neritic Atlas built in dist/');

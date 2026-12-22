import { bundle } from './bundle.mjs';
await bundle('src/museum-renderer.js');
await import('./serve.mjs');

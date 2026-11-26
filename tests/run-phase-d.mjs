import {build} from 'esbuild';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
await build({entryPoints:['tests/phase-d.test.ts'],outfile:'tests/.phase-d.test.mjs',bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'warning'});
await import(pathToFileURL(resolve('tests/.phase-d.test.mjs')).href);

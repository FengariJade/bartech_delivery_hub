import {build} from 'esbuild';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const output='tests/.phase-c.test.mjs';
await build({entryPoints:['tests/phase-c.test.ts'],outfile:output,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'warning'});
await import(pathToFileURL(resolve(output)).href);

vendor/typescript.min.js: TypeScript 6.0.3 compiler (lib/typescript.js minified with esbuild), Apache-2.0, see TYPESCRIPT-LICENSE.txt.
vendor/ts-libs.json: the TypeScript lib .d.ts files for ES2022 + DOM (comments removed), same licence.
Loaded only on pages with TypeScript.

vendor/three.min.js: three.js r187 (npm three@0.187.0, `export * from 'three'` bundled and minified with esbuild as one ES module), MIT, see THREE-LICENSE.txt.
Loaded only on pages with the live 3D packet model (Level 5).

vendor/sql-wasm.js, vendor/sql-wasm.wasm: sql.js 1.17.0 (npm sql.js, dist/), SQLite 3.54.1 compiled to WebAssembly, MIT, see SQLJS-LICENSE.txt; SQLite itself is in the public domain.
Loaded by databases/worker.js, only when a page with SQL runs a query.

vendor/mingo.min.js: mingo 7.2.8 (npm mingo, dist/), the query language of MongoDB in JavaScript, MIT, see MINGO-LICENSE.txt. It is not MongoDB itself.
Loaded by databases/mongo-worker.js, only when a page runs a query on documents.

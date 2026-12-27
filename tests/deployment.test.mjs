import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Workers configuration publishes only explicit public assets using custom domain',()=>{
 const cfg=JSON.parse(read('wrangler.jsonc'));
 assert.equal(cfg.name,'lyricspocket');
 assert.equal(cfg.assets.directory,'.');
 assert.equal(cfg.workers_dev,false);
 assert.equal(cfg.preview_urls,false);
 assert.deepEqual(cfg.routes,[{pattern:'lyricspocket.masato-lab.com',custom_domain:true}]);
 const ignores=read('.assetsignore');
 assert.ok(ignores.startsWith('/*\n'));
 for(const file of ['index.html','manifest.webmanifest','sw.js','icon-192.png','icon-512.png'])assert.ok(ignores.includes('!/'+file+'\n'));
 for(const file of ['.git','wrangler.jsonc','tests/','.github/'])assert.ok(!ignores.includes('!/'+file));
});
test('new and legacy frontend use their corresponding translation routes',()=>{
 const declaration=read('index.html').match(/const TRANSLATE_PROXY_BASE = [\s\S]*?;/)[0];
 for(const [hostname,url] of [['lyricspocket.masato-lab.com','https://lyricspocket-translate.masato-lab.com/get'],['masato-nasu.github.io','https://lyricspocket-translate.1bitexist.workers.dev/get']])
   assert.equal(vm.runInNewContext(declaration+'\nTRANSLATE_PROXY_BASE',{location:{hostname}}),url);
 const manifest=JSON.parse(read('manifest.webmanifest'));
 assert.equal(manifest.start_url,'./');
 assert.equal(manifest.scope,'./');
});

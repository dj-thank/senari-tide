// Initial schema only. Never execute a remote database command.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const files=['0000_needy_whiplash','0001_abandoned_marauders','0002_senari_crossings'];
const sql=files.map(k=>readFileSync('drizzle/'+k+'.sql','utf8')).join('\n')
 .replace(/CREATE (TABLE|INDEX) /g,'CREATE $1 IF NOT EXISTS ');
mkdirSync('.wrangler',{recursive:true});
writeFileSync('.wrangler/initial.sql',sql);
const result=spawnSync(process.execPath,['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js',
 'd1','execute','DB','--local','--config','dist/server/wrangler.json','--persist-to','.wrangler/state','--file','.wrangler/initial.sql'],{stdio:'inherit'});
process.exitCode=result.status??1;

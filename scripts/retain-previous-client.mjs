// Old HTML, including the document already loading when a deployment
// switches, must still resolve its original hashed stylesheet and chunks.
// Keep their dependencies as a set. Never overwrite a current asset.
import {readFileSync,writeFileSync,existsSync,readdirSync,mkdirSync} from "node:fs";
import {resolve,dirname,relative} from "node:path";
// The pre-co-op v19 document still requests these four missing assets.
// Its page and layout imports must stay paired with their original CSS.
for(const version of ['v19','v20','v21','v23','v24','v25']){
  const root=resolve('scripts/client-'+version+'/static');
  if(!existsSync(root))continue;
  for(const file of readdirSync(root,{recursive:true,withFileTypes:true})){
    if(!file.isFile())continue;
    const from=resolve(file.parentPath,file.name);
    const target=resolve('dist/client/_next/static',relative(root,from));
    const old=readFileSync(from);
    mkdirSync(dirname(target),{recursive:true});
    if(!existsSync(target))writeFileSync(target,old,{flag:'wx'});
    else if(!readFileSync(target).equals(old))throw Error('Entry asset conflict: '+file.name);
  }
}

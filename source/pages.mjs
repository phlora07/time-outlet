import {cpSync,readFileSync,writeFileSync,readdirSync,rmSync,renameSync} from 'node:fs'
const root='/time-outlet'
for(const file of readdirSync('dist',{recursive:true})){
 if(!/\.(html|js)$/.test(file))continue
 const src=readFileSync('dist/'+file,'utf8')
 const result=src.replace(/(["'`])\/(?=(?:appointment|journal|catalog|questions|workshop|watch|contacts|favorites|search|collection|dials|maisons)\/|3230\.jpg)/g,'$1'+root+'/').replaceAll('href="/"','href="'+root+'/"')
 writeFileSync('dist/'+file,result)
}
writeFileSync('dist/.nojekyll','')
rmSync('../docs',{recursive:true,force:true})
renameSync('dist','../docs')
for(const name of readdirSync('../docs')) cpSync('../docs/'+name,'../'+name,{recursive:true})

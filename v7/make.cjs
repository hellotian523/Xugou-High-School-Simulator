const fs=require('node:fs')
const path=require('node:path')
const crypto=require('node:crypto')
const esbuild=require('esbuild')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const out=path.resolve(process.argv[2]||path.join(__dirname,'index.html'))
const temp=out+'.'+crypto.randomUUID()+'.tmp'
const bundle=esbuild.buildSync({
  entryPoints:[path.join(__dirname,'game.js')],
  nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean),
  loader:{'.jpg':'dataurl','.png':'dataurl','.hdr':'binary','.glb':'binary'},
  platform:'browser',write:false,bundle:true,minify:true,legalComments:'inline',
  format:'iife',target:'es2022'
}).outputFiles[0].text
const licenses=[
  fs.readFileSync(path.resolve(path.dirname(require.resolve('three')),'../LICENSE'),'utf8'),
  read('../assets/EZ-Tree-LICENSE.txt'),
  'PBR textures and skies: Poly Haven (CC0), https://polyhaven.com/',
  'Land outlines: Natural Earth (public domain), https://www.naturalearthdata.com/'
].join('\n')
const html=read('shell.html.in').replace('/* APP_STYLE */',()=>read('style.css'))
  .replace('/* APP_SCRIPT */',()=>'/*\n'+licenses+'\n*/\n'+bundle)
fs.writeFileSync(temp,html,{flag:'wx'})
try {
  if(fs.statSync(temp).size!==Buffer.byteLength(html))throw Error('Incomplete build')
  fs.linkSync(temp,out)
  console.log(out,Buffer.byteLength(html))
}finally{fs.unlinkSync(temp)}

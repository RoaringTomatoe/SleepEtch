import {build} from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))
const {outputFiles}=await build({absWorkingDir:process.cwd(),entryPoints:['main.jsx'],bundle:true,write:false,minify:true,legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'},loader:{'.css':'text','.webp':'dataurl'},target:'chrome89'})
let licenses=''
for(const name of Object.keys(JSON.parse(fs.readFileSync('package-lock.json')).packages)){
 if(!name||/esbuild/.test(name)||!fs.existsSync(name))continue
 const license=fs.readdirSync(name).find(f=>/^license(\.\w+)?$/i.test(f))
 if(license)licenses+='\n'+name.slice(13)+'\n'+fs.readFileSync(name+'/'+license,'utf-8')
}
const output=outputFiles[0].text+'\n/*'+licenses.replaceAll('*/','* /')+'*/'
fs.writeFileSync('../app/src/main/assets/motion.js',output.replace(/<\/script/gi,'<\\/script'))

import fs from 'node:fs'
const files={}
for(const key of fs.readdirSync('public',{recursive:true}))if(fs.statSync('public/'+key).isFile())files[key.replaceAll('\\','/')]=fs.readFileSync('public/'+key,'base64')
fs.mkdirSync('dist/server',{recursive:true})
fs.mkdirSync('dist/.openai/drizzle',{recursive:true});fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
fs.copyFileSync('drizzle/0000_counts.sql','dist/.openai/drizzle/0000_counts.sql')
fs.writeFileSync('dist/server/index.js','const files='+JSON.stringify(files)+';\n'+fs.readFileSync('worker.mjs','utf8'))

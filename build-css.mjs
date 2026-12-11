import { compile } from '/opt/npm-tools/node_modules/tailwindcss/dist/lib.mjs';
import fs from 'node:fs'; import path from 'node:path';
const root='/opt/npm-tools/node_modules/tailwindcss/';
const html=fs.readFileSync(process.argv[2],'utf8');
const cands=new Set(html.match(/[^\s"'`<>=(){};,]+/g)||[]);
const input=`@layer theme, base, components, utilities;
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/preflight.css" layer(base);
@import "tailwindcss/utilities.css" layer(utilities);
@layer base { *, ::after, ::before, ::backdrop { border-color: #e5e7eb; } }`;
const c=await compile(input,{base:root,loadStylesheet:async(id,base)=>{
  const f=id==='tailwindcss'?root+'index.css':id.startsWith('tailwindcss/')?root+id.slice(12):path.resolve(base,id);
  return {path:f,base:path.dirname(f),content:fs.readFileSync(f,'utf8')};}});
fs.writeFileSync(process.argv[3],c.build([...cands]));

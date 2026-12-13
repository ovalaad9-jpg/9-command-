import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const tailwindEntry = fileURLToPath(import.meta.resolve('tailwindcss'));
const root = path.resolve(path.dirname(tailwindEntry), '..') + path.sep;
const { compile } = await import(pathToFileURL(path.join(root, 'dist/lib.mjs')));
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

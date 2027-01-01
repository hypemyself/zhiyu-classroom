import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = fileURLToPath(new URL('../',import.meta.url));
const docs = join(root,'docs');
const out = join(docs,'assets');
const source = join(root,'src');
const read = (dir,file) => readFile(join(dir,file),'utf8');
const digest = value => createHash('sha256').update(value).digest('hex').slice(0,12);
const styles = [
  'lib/katex.min.css','lib/github-dark.min.css','style.css',
  'v2.css','lab.css','guide.css','dictate.css','campus21.css','plot7a.css','plot7b.css','tongji7.css',
  'campus3.css','workshop.css','wordplus.css','eighth.css','bookcase.css'
];
const scripts = [
  'lib/lucide.min.js','lib/katex.min.js','lib/highlight.min.js','app.js','exam.js','guide.js','lab.js',
  'extra.js','study.js','words.js','plot7a.js','plot7b.js','tongji7.js','wordplus.js',
  'practice.js','spatial.js','workshop.js','campus3.js','eighth.js'
];
const data = [
  'python','java','c','cpp','math','english','e8a','e8b','e8c','e8d','pickA','pickB','pickC','pickD',
  'teachA','teachB','teachC','teachD','lower','tasksA','tasksB','tasksC','plus8','tongji7','papers'
];

const cssParts = await Promise.all(styles.map(async file => {
  const contents = await read(docs,file);
  return contents.replace(/url\(\s*(['"]?)(?!https?:|data:|\/|#)([^)'"]+)\1\s*\)/g,(_,quote,path)=>
    `url(${quote}../${file.startsWith('lib/')?'lib/':''}${path.trim()}${quote})`
  );
}));
cssParts.push(await read(source,'home.css'));
const css = cssParts.join('\n');
const js = (await Promise.all(scripts.map(async file => {
  const contents = (await read(docs,file)).replace(/^\/\/[#@] sourceMappingURL=.*$/gm,'');
  return `/* ${file} */\n${contents}\n;`;
}))).join('\n');
const courses = Object.fromEntries(await Promise.all(data.map(async id =>
  [id,JSON.parse(await read(docs,`data/${id}.json`))]
)));
const courseData = JSON.stringify(courses);
const escapeHtml = value => String(value??'').replace(/[&<>"']/g,c=>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]
);
const catalog = Object.entries({python:'Python',java:'Java',c:'C 语言',cpp:'C++',math:'高等数学',english:'英语四六级'})
  .flatMap(([key,label]) => courses[key].map(book => {
    const tongji=book.id==='tongji';
    const target=tongji?'tj8':book.id;
    const title=tongji?'同济大学《高等数学》':book.title;
    const edition=tongji?'第八版 · 上下册':book.edition;
    return `<article class="book panel start-book" data-course-subject="${key}">
      <div><small>${label} · ${escapeHtml(edition)}</small><h3><a href="#/book/${escapeHtml(target)}">${escapeHtml(title)}</a></h3></div>
      <p>${escapeHtml(book.desc)}</p><div class="space"></div>
      <a class="btn" href="#/book/${escapeHtml(target)}">课程目录</a>
    </article>`;
  })).join('\n');
const assets = {'site.css':css,'site.js':js,'courses.json':courseData};
const url = name => `assets/${name}?v=${digest(assets[name])}`;
const start = (await read(source,'start.js'))
  .replace('__SCRIPT_URL__',url('site.js'))
  .replace('__DATA_URL__',url('courses.json'));
const html = (await read(source,'index.html'))
  .replace('__STYLE_URL__',url('site.css'))
  .replace('__HOME_CONTENT__',(await read(source,'home.html')).trim())
  .replace('__CATALOG_CONTENT__',() => catalog)
  .replace('__START_CODE__',() => start.trim());

await mkdir(out,{recursive:true});
await Promise.all([
  ...Object.entries(assets).map(([name,value]) => writeFile(join(out,name),value)),
  writeFile(join(docs,'index.html'),html)
]);
for(const [name,contents] of Object.entries({'index.html':html,...assets})){
  console.log(`${name}: ${Buffer.byteLength(contents)} bytes, ${gzipSync(contents).length} bytes compressed`);
}

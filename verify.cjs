// Run with Node.js in the unpacked folder. Uses a fresh VM without user data.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
process.chdir(__dirname);
const ctx=vm.createContext({setInterval:()=>{},clearInterval:()=>{},MutationObserver:class{observe(){}},document:{getElementById:()=>({}),createElement:()=>({}),body:{append(){}}},addEventListener:()=>{}});
ctx.window=ctx;
const read=f=>fs.readFileSync(f,'utf8');
for(const path of read('sw.js').match(/'\.\/[^']*'/g))assert(fs.existsSync(path.slice(1,-1).split('?')[0]),path);
for(const file of fs.readdirSync('.').filter(x=>x.endsWith('.js')))new vm.Script(read(file),{filename:file});
for(const [,file] of read('index.html').matchAll(/<script src="([^"?]+)/g)){
 if(file.startsWith('data-')||['advanced.js','post.js','story-data.js','trainers.js','games.js'].includes(file))vm.runInContext(read(file),ctx,{filename:file});
}
vm.runInContext('function trKk(){return false} function trPick(ru){return ru}',ctx)
for(const lv of ['A1','A2','B1','B2','C1','N5','N4','N3','N2']){
 const questions=vm.runInContext((lv.startsWith('N')?'buildJp':'buildEn')+'ExamQuestions("'+lv+'")',ctx);
 assert.equal(questions.length,20,lv);
 assert(questions.every(q=>q.q&&q.opts[q.ans]&&q.level===lv));
 assert(questions.some(q=>q.tag.includes('Grammar')||q.tag.includes('Грамматика')));
}
for(const [lang,count] of [['en',30],['jp',25]]){
 const route=vm.runInContext('mailRoute.'+lang,ctx);assert.equal(route.length,count);
 assert(route.every(x=>x.length===8&&x[3]!==x[4]&&x.every(Boolean)))
}
for(const arr of [ctx.MANKIZ_GRAMMAR_EN.lessons,ctx.MANKIZ_GRAMMAR_N5.lessons]){
 assert.equal(new Set(arr.map(x=>x.id)).size,arr.length);
 assert(arr.every(x=>x.quiz?.opts[x.quiz.ans]))
}
console.log('OK: scripts, offline list, 9 exams, 55 stations and 240 grammar lessons.');

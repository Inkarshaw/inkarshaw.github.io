import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(p,'utf8');
const code=read('assets/js/pyq-retired-route.js');
function go(kind,id){let target=null;const nodes={status:{},reference:{}};vm.runInNewContext(code,{document:{currentScript:{dataset:{kind}},getElementById:id=>nodes[id]},location:{search:'?paper='+encodeURIComponent(id),replace:u=>{target=u}},URLSearchParams,URL,fetch:()=>Promise.reject(Error('offline'))});return {target,nodes};}
const papers=JSON.parse(read('data/quizzes/original-paper-practice.json')).papers;
for(const p of papers){const {target}=go('original',p.id);assert.ok(target&& !target.includes('pyq-original-paper'));if(p.year===2024&&p.exam==='Group IV')assert.equal(target,'tnpsc-g4-typed-review.html?year=2024');}
assert.match(go('booklet','not-typed').nodes.status.textContent,/retired/);
for(const path of ['pyq-original-paper.html','pyq-cds-source.html','pyq-retired-booklet.html']){assert.ok(!read(path).includes('<iframe'));assert.match(read(path),/pyq-retired-route\.js/);}
const catalogue=JSON.parse(read('data/quizzes/pyq-booklets.json')).entries;const window={};vm.runInNewContext(read('assets/js/pyq-paper-cards.js'),{window});const cards=window.pyqPapers(catalogue);assert.ok(cards.every(c=>!c.booklet||c.questionText));assert.ok(cards.some(c=>c.questionText));
for(const y of [2022,2025])assert.match(read('tnusrb-si-'+y+'-response-checker.html'),new RegExp('tnusrb-si-'+y+'-quiz.html'));
assert.match(read('group4-diagnostic.html'),/href="tnpsc-g4-typed-review\.html\?year=2024&amp;diagnostic=group4"/);
assert.match(read('assets/js/tnpsc-g4-typed-review.js'),/deadline,onlyTyped/);
console.log('PASS typed-only migration: all legacy TNPSC papers route to text, PDF-only catalog rows suppressed, SI routes retired');

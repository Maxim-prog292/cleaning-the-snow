const {test}=require('node:test'),assert=require('node:assert/strict');
const {scenes,Selection}=require('../scene');

test('a late image load cannot replace the scene chosen afterwards',()=>{
 const selection=new Selection(),first=selection.request('cabin'),second=selection.request('village');
 assert.equal(selection.commit(second),true);
 assert.equal(selection.commit(first),false);
 assert.equal(selection.current.id,'village');
});
test('an unavailable scene leaves the pending valid choice intact',()=>{
 const selection=new Selection(),valid=selection.request('winter-train');
 assert.equal(selection.request('missing'),null);
 assert.equal(selection.commit(valid),true);
 assert.equal(selection.current.id,'winter-train');
});
test('six distinct scenes and their thumbnails belong to this repository',()=>{
 assert.equal(scenes.length,6);assert.equal(new Set(scenes.map(s=>s.id)).size,6);
 assert.equal(new Set(scenes.map(s=>s.file)).size,6);
 assert.ok(scenes.every(s=>s.file.startsWith('assets/scenes/')&&s.file.endsWith('.webp')&&s.thumb.startsWith('assets/scenes/')&&s.thumb.endsWith('_thumb.webp')));
});

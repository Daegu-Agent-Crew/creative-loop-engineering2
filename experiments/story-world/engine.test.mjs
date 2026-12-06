import test from 'node:test';import assert from 'node:assert/strict';import {replay,append,consequence} from './engine.mjs';
const read=i=>({id:'read'+i,type:'read',episode:i});
test('zero-choice spectator reaches all three endings',()=>assert.deepEqual(replay([read(0),read(1),read(2)]).complete,[0,1,2]));
test('same log yields same state; duplicate is idempotent',()=>{const e=read(0);assert.deepEqual(replay([e,e]),replay([e]));});
test('conflicting duplicate fails',()=>assert.throws(()=>replay([read(0),{...read(0),type:'choose',choice:'lantern'}])));
test('choices have distinct future consequences',()=>{const a=replay([{id:'x',type:'choose',episode:0,choice:'lantern'},read(0)]);const b=replay([read(0)]);assert.notEqual(consequence(a)[0],consequence(b)[0]);});
test('cannot alter closed or already chosen episode',()=>{assert.throws(()=>append([read(0)],{id:'y',type:'choose',episode:0,choice:'lantern'}));assert.throws(()=>replay([{id:'x',type:'choose',episode:0,choice:'lantern'},{id:'y',type:'choose',episode:0,choice:'footprints'}]));});
test('invalid choice and episode skip rejected',()=>{assert.throws(()=>replay([read(2)]));assert.throws(()=>replay([{id:'x',type:'choose',episode:0,choice:'win'}]));});

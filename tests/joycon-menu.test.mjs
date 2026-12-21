import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {joyInput} from '../game/joyconInput.js';
import {joyBluetooth} from '../game/joyBluetooth.js';

// The game packs the controller into the same script as the other inputs.
const source=readFileSync(new URL('../game/joycon.js',import.meta.url),'utf8').replace(/^export const /m,'const ');
function menu(navigator){
  const side=id=>({dataset:{side:id},setAttribute(){}});
  const buttons=[side(''),side('L'),side('R')],events={};
  const nodes={joyPanel:{dataset:{},querySelectorAll:()=>buttons,addEventListener(){},showModal(){this.open=true}}};
  const $=id=>nodes[id]??={style:{}};
  const link=runInNewContext(source+'\njoyLink',{
    $,joyInput,joyBluetooth,navigator,handset:{stop(){}},
    visitorRecords:{getItem:()=>'{"side":"R"}',setItem(){}},
    window:{addEventListener:(name,cb)=>{events[name]=cb}}
  });
  link.start();
  return {$,link,events,buttons};
}

test('opening settings and choosing a side never request a device until the connect click',async()=>{
  let requests=0;
  const {$,link,events,buttons}=menu({bluetooth:{async requestDevice(){
    requests++;
    throw Object.assign(new Error(),{name:'NotFoundError'});
  }}});
  assert.equal(link.ready,false);
  assert.equal($('joyConnect').hidden,true);
  $('joySetup').onclick();
  buttons[1].onclick();
  events.pageshow();
  assert.equal(requests,0);
  assert.equal($('joyConnect').disabled,false);
  $('joyConnect').onclick();
  assert.equal(requests,1);
  assert.equal($('joyConnect').disabled,true);
  await Promise.resolve();
  assert.equal(link.ready,false);
  assert.equal($('joyConnect').disabled,false);
  assert.match($('joyStatus').textContent,/キャンセル/);
  buttons[0].onclick();
  assert.equal($('joyConnect').hidden,true);
  events.pagehide();
  events.pageshow();
  assert.equal(requests,1);
});

test('without Web Bluetooth the user can leave Joy-Con disabled',()=>{
  const {$,link,buttons}=menu({});
  $('joySetup').onclick();
  buttons[2].onclick();
  assert.match($('joyStatus').textContent,/Web Bluetooth/);
  assert.equal($('joyConnect').disabled,true);
  buttons[0].onclick();
  assert.equal(link.ready,false);
  assert.equal($('joyGrid').hidden,true);
});

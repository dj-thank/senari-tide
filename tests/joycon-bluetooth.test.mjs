import test from 'node:test';
import assert from 'node:assert/strict';
import {joyBluetooth as ble} from '../game/joyBluetooth.js';
import {setTimeout as wait} from 'node:timers/promises';

test('Web Bluetooth reports match the common report fixture on both sides',()=>{
  const v=new DataView(new ArrayBuffer(63));
  const b=new Uint8Array(v.buffer);
  b.set([52,18,1,255,136,66,130]);
  b.set([171,92,3,1,248,255],10);
  b.set([0,16,0,240,1,0,255,127,0,128,255,255],48);
  const l=ble.decode('L',v),r=ble.decode('R',v);
  assert.equal(ble.decode('L',new DataView(new ArrayBuffer(62))),null);
  assert.deepEqual(l.buttons,['Up','ZL']);
  assert.deepEqual(r.buttons,['A','ZR','Plus','C']);
  assert.deepEqual(l.stickRaw,[3243,53]);
  assert.deepEqual(r.stickRaw,[2049,4095]);
  assert.equal(l.counter,0x11234);
  assert.deepEqual(l.accel,[1,-1,1/4096]);
  assert.ok(Math.abs(l.gyro[0]-2000)<1e-8);
  assert.deepEqual([...ble.pulse(100,15).slice(0,7)],[0,95,135,17,39,17,113]);
  assert.deepEqual([...ble.pulse(0,17).slice(0,7)],[0,81,135,1,32,17,0]);
});

test('user initiated BLE session initializes, reads, rumbles, stops and disconnects',async()=>{
  const device=new EventTarget(),input=new EventTarget(),writes=[],pulses=[],readings=[],errors=[];
  input.startNotifications=async()=>{};
  input.value=new DataView(new ArrayBuffer(63));
  const service={async getCharacteristic(id){
    if(id.endsWith('7fd2'))return input;
    if(id.startsWith('649d'))return {async writeValueWithoutResponse(b){writes.push([...b])}};
    assert.ok(id.startsWith('fa19'));
    return {async writeValueWithoutResponse(b){pulses.push(b)}};
  }};
  device.gatt={connected:true,connect:async()=>({getPrimaryService:async()=>service}),disconnect(){this.connected=false}};
  const s=ble.session('R',x=>readings.push(x),x=>errors.push(x));
  const pairing=s.pair({async requestDevice(opts){
    assert.equal(opts.filters[0].manufacturerData[0].dataPrefix[5],102);
    return device;
  }},()=>{});
  while(writes.length<2&&!errors.length)await wait(10);
  input.dispatchEvent(new Event('characteristicvaluechanged'));
  assert.deepEqual(writes, [2,4].map(sub=>[12,145,1,sub,0,4,0,0,255,0,0,0]));
  assert.equal(readings.length,1);
  s.send({cmd:'rumble',strength:85,ms:58});
  await wait(130);
  assert.deepEqual(pulses[0],ble.pulse(85,0));
  assert.deepEqual(pulses.at(-1),ble.pulse(0,pulses.length-1));
  s.close();
  input.dispatchEvent(new Event('characteristicvaluechanged'));
  assert.equal(readings.length,1);
  assert.equal(device.gatt.connected,false);
  assert.deepEqual(errors,[]);
  await pairing;
});
test('chooser cancellation allows retry without a connection',async()=>{
  const messages=[];
  const s=ble.session('L',assert.fail,x=>messages.push(x));
  await s.pair({requestDevice:async()=>{throw new DOMException('cancel','NotFoundError')}},assert.fail);
  assert.match(messages[0],/キャンセル/);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {joyBluetooth} from '../game/joyBluetooth.js';
import {joyInput} from '../game/joyconInput.js';

// Independent encoder. Rotate about the vertical, crossing a selector
// boundary, changing the quaternion sign, and wrapping the device clock.
function packet(side,tick,angle,format=224){
 const v=new DataView(new ArrayBuffer(63)),base=side==='R'?16:15;
 v.setUint8(base-1,40);
 v.setUint8(2,36);v.setUint8(3,192);
 v.setUint8(5,1);v.setUint8(6,248);v.setUint8(7,255);
 const put=(i,n,x)=>{
   for(let j=0;j<n;j++)if((x>>j)&1){
     const at=base+((i+j)>>3);v.setUint8(at,v.getUint8(at)|(1<<((i+j)%8)));
   }
 };
 put(0,12,tick);put(20,8,format);put(128,14,4096);
 const a=angle*Math.PI/360,q=[Math.cos(a),0,0,-Math.sin(a)];
 const k=Math.abs(q[0])>Math.abs(q[3])?0:3;
 put(34,2,k);
 for(let i=1;i<=3;i++)put(37+(i-1)*21,21,Math.round((1+q[(k+i)%4]/q[k])*2097151/2));
 return v;
}
for(const side of ['L','R'])test('native '+side+' controls, clock wrap, sign and full turns',()=>{
 const unpack=joyBluetooth.sideDecoder(side),m=joyInput.motion(),cfg=joyInput.settings(side);
 const aim={x:.5,y:.5};
 let t=4000;
 function drive(angle,step=15){
   t+=step;
   const d=unpack(packet(side,t,angle,step===15?224:240));
   assert.deepEqual(d.buttons,[cfg.map.center,cfg.map.fire,'SR','SL']);
   assert.deepEqual(d.stickRaw,[2049,4095]);
   assert.deepEqual(d.accel,[0,0,1]);
   m.sample(d,false,false);m.apply(aim,16/9,cfg);
 }
 for(let i=0;i<75;i++)drive(0);
 assert.ok(m.calibrated);
 assert.equal(unpack(packet(side,t,0)),null);
 m.clear();drive(15,30);
 assert.ok(Math.abs(m.angles[0]-15)<.001);
 for(let i=2;i<=48;i++)drive(i*15,i%4?15:30);
 assert.ok(Math.abs(aim.x-.5)<.0001&&Math.abs(aim.y-.5)<.0001);
 assert.equal(unpack(packet(side,23,10,0)),null);
});
test('Web Bluetooth prefers integrated side input and releases it on close',async()=>{
 const device=new EventTarget(),input=new EventTarget(),common=new EventTarget(),readings=[];
 input.uuid='cc1bbbb5-7354-4d32-a716-a81cb241a32a';
 let notifications=0,enabled;
 input.startNotifications=async()=>{notifications++};
 const commands={async writeValueWithoutResponse(bytes){if(bytes[3]===4)enabled=true}};
 const service={async getCharacteristic(id){
   return id===input.uuid?input:id.endsWith('7fd2')?common:commands;
 }};
 device.gatt={connected:true,connect:async()=>({getPrimaryService:async()=>service}),disconnect(){this.connected=false}};
 const session=joyBluetooth.session('L',d=>readings.push(d),assert.fail);
 const pairing=session.pair({requestDevice:async()=>device},()=>{});
 for(let i=0;i<200&&!enabled;i++)await new Promise(r=>setTimeout(r,10));
 assert.equal(notifications,1);
 for(let i=0;i<2;i++){
   input.value=packet('L',i*15,i);
   input.dispatchEvent(new Event('characteristicvaluechanged'));
 }
 assert.equal(readings.length,2);
 assert.equal(readings[1].step,15);
 session.close();
 assert.equal(device.gatt.connected,false);
 await pairing;
});

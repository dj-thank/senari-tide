import test from 'node:test';
import assert from 'node:assert/strict';
import {joyInput} from '../game/joyconInput.js';

for (const side of ['L','R']) {
  test(side+' keeps fixed buttons even with a stored custom layout', () => {
    const {map} = joyInput.settings(side);
    const trigger = side === 'L' ? 'ZL' : 'ZR';
    assert.equal(map.fire, trigger);
    assert.equal(map.center,side==='L'?'Left':'Y');
    assert.ok(Object.isFrozen(map));
    assert.deepEqual(joyInput.settings(side,{map:{...map,fire:map.ok,ok:trigger}}).map,map);
    const p = joyInput.pad();
    const report = (...buttons) => p.read({buttons, stickRaw:[2048,2048]});
    report(trigger);
    assert.equal(p.frame(map).buttons[7].pressed, false, 'requires a release after resume');
    report();
    report(trigger);
    report();
    assert.equal(p.frame(map).buttons[7].pressed, true, 'captures short taps');
    assert.equal(p.frame(map).buttons[7].pressed, false);
    report(trigger, map.fine);
    for (let i=0; i<4; i++) {
      const pad = p.frame(map);
      assert.equal(pad.buttons[7].pressed, true);
      assert.equal(pad.buttons[6].pressed, true);
    }
    p.clear();
    assert.equal(p.frame(map).buttons[7].pressed, false);
    report();
    p.read({buttons:[], stickRaw:[750,2050]});
    assert.equal(p.frame(map).axes[0], -1);
    p.read({buttons:[], stickRaw:[2048,750]});
    assert.equal(p.frame(map,true).axes[0], 1);
    assert.equal(p.frame(map,false).axes[0], 0, 'menu navigation must not trigger a dodge');
  });
}

test('settings are validated and independent', () => {
  const right = joyInput.settings('R', {gain:-1, strength:500, map:{fire:'ZL',center:'<i>'}});
  assert.deepEqual(right, joyInput.settings('R'));
  assert.throws(()=>{right.map.fire='A'},TypeError);
  assert.equal(joyInput.settings('R').map.fire, 'ZR');
});

function calibrated(accel=[0,0,1], end=1000) {
  const sensor = joyInput.motion();
  const bias = [.7,-.4,1.2];
  function sample(counter, rates=[0,0,0], fine=false) {
    sensor.sample({counter, gyro:rates.map((r,i)=>r+bias[i]), accel}, fine);
  }
  sample(1,[17,0,0]);
  for(let i=39; i>=0; --i) {
    assert.ok(!sensor.calibrated);
    sample(end-15*i);
  }
  assert.ok(sensor.calibrated);
  function position(opts={}) {
    const p={x:.5,y:.5};
    sensor.apply(p, 2, joyInput.settings('R',opts));
    return p;
  }
  return {sample, position, sensor};
}

test('stationary bias, pitch up, yaw right and high-precision mode', () => {
  const {sample, position, sensor} = calibrated();
  sample(1015);
  assert.deepEqual(position(), {x:.5,y:.5});
  // From rest to peak rate and back, including both ramp halves.
  sample(1035,[110,0,-110]);
  sample(1055);
  const normal=position();
  assert.ok(Math.abs(normal.x-.525)<.001&&Math.abs(normal.y-.45)<.002);
  sample(1075,[110,0,-110],true);
  sample(1095,[0,0,0],true);
  const fine=position({flipX:true,flipY:true,gain:200});
  assert.ok(Math.abs(fine.x-.48)<.001&&Math.abs(fine.y-.54)<.003);
  sensor.clear();
  sample(1500,[180,0,180]);
  assert.deepEqual(position(), {x:.5,y:.5});
  sensor.calibrate();
  assert.equal(sensor.calibrated,false);
});

test('roll compensation, 24-bit clock wrap, stale data and screen edges', () => {
  const {sample, position} = calibrated([1,0,0],0xfffffa);
  sample(14,[-110,0,-110]);
  sample(34);
  const p=position();
  assert.ok(Math.abs(p.x-.525)<.001&&Math.abs(p.y-.45)<.002);
  sample(180,[500,0,500]);
  assert.deepEqual(position(), {x:.5,y:.5});
  sample(220,[1000,0,1000]);
  assert.deepEqual(position(), {x:0,y:1});
});

test('recoil and impact are distinct, with user-adjustable amplitude', () => {
  const recoil=joyInput.feedback('shot',1,100),impact=joyInput.feedback('hurt',1,100);
  assert.ok(recoil.strength >= 80 && impact.strength === 100);
  assert.ok(impact.ms > 3*recoil.ms);
  assert.equal(joyInput.feedback('hurt',2,50).strength,50);
  assert.ok(joyInput.feedback('hurt',2,100).ms > impact.ms);
  assert.equal(joyInput.feedback('spray',1,100),null);
});

test('resting bias changes do not accumulate over ten minutes',()=>{
  const {sample,position}=calibrated();
  for(let i=1;i<=40000;i++)sample(1000+15*i,[.45,0,-.65]);
  const p=position();
  assert.ok(Math.abs(p.x-.5)<.005&&Math.abs(p.y-.5)<.005);
  for(let i=40001;i<=40101;i++)sample(1000+15*i,[.45,0,-.65]);
  assert.deepEqual(position(),{x:.5,y:.5});
});

test('slow tracking and recoil do not retrain the zero rate',()=>{
  const {sensor,sample,position}=calibrated();
  for(let i=1;i<=200;i++)sample(1000+i*15,[0,0,-2]);
  assert.ok(position().x>.56);
  for(let i=201;i<=500;i++)sensor.sample({counter:1000+i*15,gyro:[.7,-.4,2],accel:[0,0,1]},false,true);
  position();
  sample(1000+501*15);position(); // finish the previous rate interval
  for(let i=502;i<=535;i++)sample(1000+i*15);
  assert.deepEqual(position(),{x:.5,y:.5});
});

test('moving past edges and back preserves alignment until explicitly centered',()=>{
  const {sensor}=calibrated();
  const aim={x:.5,y:.5},cfg=joyInput.settings('R');
  let time=1000;
  function move(velocity,frames){
    for(let i=0;i<frames;i++){
      sensor.sample({counter:time+=15,gyro:[velocity+.7,-.4,1.2-velocity],accel:[0,0,1]},false,true);
      sensor.apply(aim,1,cfg);
    }
  }
  move(100,27);
  assert.deepEqual(aim,{x:1,y:0});
  move(-100,27);move(0,1);
  assert.ok(Math.abs(aim.x-.5)<1e-8&&Math.abs(aim.y-.5)<1e-8);
  move(-100,27);
  sensor.clear();aim.x=aim.y=.5;
  move(0,2);
  assert.deepEqual(aim,{x:.5,y:.5});
});

test('yaw stays consistent when the controller is pitched up',()=>{
  const {sample,position}=calibrated([0,.6,.8]);
  sample(1020,[0,-66,-88]);sample(1040);
  assert.ok(Math.abs(position().x-.525)<1e-8);
});

// Smooth, closed paths. Convert the analytical motion of the grip to
// body-frame rates and gravity. No controller samples are bundled.
function sweep(i,turn=28,lift=15,roll=48){
 const t=i*.015,w=2*Math.PI/3,rad=Math.PI/180;
 const phase=w*Math.max(0,Math.min(6,t-1));
 const rate=t<=1||t>=7?0:w;
 const pitch=lift*rad*Math.sin(phase)**2;
 const twist=roll*rad*Math.sin(phase);
 const yawRate=turn*rate*Math.cos(phase);
 const pitchRate=lift*rate*Math.sin(phase*2);
 const rollRate=roll*rate*Math.cos(phase);
 const accel=[-Math.sin(twist)*Math.cos(pitch),Math.sin(pitch),Math.cos(twist)*Math.cos(pitch)];
 const gyro=[pitchRate*Math.cos(twist),rollRate,pitchRate*Math.sin(twist)]
   .map((v,k)=>v-yawRate*accel[k]+[.1,.45,.09][k]);
 return {counter:i*15,gyro,accel,buttons:[]};
}

function replay(make,{turn=28,lift=15,roll=48,skip=false,rumble=false,fine=false}={}){
  const m=make(),aim={x:.5,y:.5},cfg=joyInput.settings('R');
  let max=0;
  for(let i=0;i<=530;i++){
    if(skip&&i%16===1)continue;
    m.sample(sweep(i,turn,lift,roll),fine&&i>=135&&i<205,rumble&&i>=65&&i<=460);
    m.apply(aim,16/9,cfg);
    max=Math.max(max,Math.abs(aim.x-.5));
  }
  assert.ok(max>.1,'the reticle must actually move');
  return Math.hypot((aim.x-.5)*44*16/9,(aim.y-.5)*44);
}
test('closed yaw, pitch and roll path returns to center',()=>{
  for(const options of [{},{skip:true},{rumble:true},{fine:true},{turn:82,lift:0,roll:0},{turn:20,lift:0,roll:60}]){
    assert.ok(replay(joyInput.motion,options)<.1,JSON.stringify(options));
  }
});

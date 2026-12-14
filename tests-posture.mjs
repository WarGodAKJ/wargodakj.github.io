// Run with node --experimental-default-type=module tests-posture.mjs
import {strict as assert} from "node:assert";
import {posture} from "./posture.js";

const rad = Math.PI/180;
const near = (a,b) => assert(Math.abs(a-b)<1e-7, a+' differs from '+b);
const neutral = posture(0,0);
const reference = neutral.states.fl;
near(reference.commands[0],90);
near(reference.commands[1],115);
near(reference.commands[2],65);
assert(posture(-5,0).states.fl.shift > 0);
assert(posture(0,5).states.rr.shift > 0);
assert.deepEqual(posture(-20,20,true).states.fr.commands,[90,45,135]);

// Reverse the calibrated nominal mapping and use forward kinematics.
// A pose change should leave each contact at its original world point.
for(let a=-50;a<=50;a++) for(let b=-50;b<=50;b++){
  const {p,r,states} = posture(a/10,b/10);
  assert(Math.abs(p)+Math.abs(r)<=5+1e-9);
  const cp=Math.cos(p*rad),sp=Math.sin(p*rad),cr=Math.cos(r*rad),sr=Math.sin(r*rad);
  for(const [key,{commands}] of Object.entries(states)){
    const [hip,thigh,knee]=commands;
    const sign=key[1]==='l'?1:-1;
    const hx=key[0]==='f'?142.5:-142.5;
    const rot=(90-hip)*sign*1.5*rad;
    const t=(thigh-90)*sign*1.5*rad;
    const k=(-10+(knee-90)*sign*1.5)*rad;
    const down=105*Math.cos(t)+140*Math.cos(t+k);
    const x=hx-105*Math.sin(t)-140*Math.sin(t+k);
    const y=sign*(67.5+37*Math.cos(rot)+down*Math.sin(rot));
    const z=37*Math.sin(rot)-down*Math.cos(rot);
    near(cp*x-sp*sr*y-sp*cr*z,hx-reference.x);
    near(cr*y-sr*z,sign*104.5);
    near(sp*x+cp*sr*y+cp*cr*z,-reference.down);
    assert(commands.every(c=>c>=45&&c<=135));
  }
}
console.log('10,201 pitch/roll combinations passed, all four contacts fixed.');

// Static targets from WarGodAKJ/SpotMicro, firmware/experiments/ik_balance.
// Positive inputs represent rear-high and right-high errors. Output is the
// opposing body pose (front-up, left-up). No IMU dynamics or PWM offsets.
export const legs = { fl:'Front left', fr:'Front right', rl:'Rear left', rr:'Rear right' };
const rad = Math.PI/180;
const upper = 105, lower = 140, offset = 37;
const thigh = 37.5*rad, knee = -47.5*rad;
const reach = upper*Math.sin(thigh)+lower*Math.sin(thigh+knee);
const height = upper*Math.cos(thigh)+lower*Math.cos(thigh+knee);

function solve(key,p,r) {
  const side = key[1] === 'l' ? 1 : -1;
  const hx = key[0] === 'f' ? 142.5 : -142.5;
  const hy = side*67.5;
  const X = hx-reach, Y = hy+side*offset, Z = -height;
  const cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r);
  const x = hx-(cp*X+sp*Z);
  const y = side*(-sp*sr*X+cr*Y+cp*sr*Z-hy);
  const z = sp*cr*X+sr*Y-cp*cr*Z;
  const down = Math.sqrt(y*y+z*z-offset*offset);
  const hip = Math.atan2(y,z)-Math.atan2(offset,down);
  const q2 = -Math.acos((x*x+down*down-upper*upper-lower*lower)/(2*upper*lower));
  const q1 = Math.atan2(x,down)-Math.atan2(lower*Math.sin(q2),upper+lower*Math.cos(q2));
  return {
    commands:[90-side*hip/rad/1.5,90+side*q1/rad/1.5,90+side*(q2/rad+10)/1.5],
    x,down,shift:height-z
  };
}

export function posture(pitch,roll,legacy=false) {
  const limit = legacy ? 20 : 5;
  const scale = limit/Math.max(limit,Math.abs(pitch)+Math.abs(roll));
  const p = pitch*scale, r = roll*scale;
  const states = {};
  for(const key of Object.keys(legs)) {
    if(!legacy) states[key] = solve(key,p*rad,r*rad);
    else {
      const side = key[1] === 'l' ? 1 : -1;
      const shift = (key[0] === 'f' ? -p : p)-side*r;
      const bend = side*(25+shift);
      states[key] = {commands:[90,90+bend,90-bend],shift};
    }
  }
  return {scale,p,r,states};
}

import {createSpotScene, drawSpotModel} from './spot-illustration.js';
import {legs, posture} from './posture.js';

document.querySelectorAll('[data-leg-mixer]').forEach((panel,index) => {
  panel.innerHTML = `
    <div class="board">
      <div class="mode-switch" role="group" aria-label="Control method">
        <button data-mode="ik" aria-pressed="true">Inverse kinematics</button>
        <button data-mode="v3" aria-pressed="false">Earlier v3</button>
      </div>
      ${createSpotScene(index)}
      <div class="key"><span>Shorter</span><span>Longer</span><span>Neutral</span></div>
    </div>
    <div class="tilt-controls">
      <h3>Tilt the board</h3>
      <div class="tilt-presets">
        <button data-preset="-1,0">Front up</button><button data-preset="0,1">Right up</button>
        <button data-preset="-1,1">Front right up</button><button data-preset="0,0">Reset ↺</button>
      </div>
      <label><span>Front up</span><output></output><span>Rear up</span><input aria-label="Front to rear tilt request" type="range" min="-5" max="5" value="0" step="0.1"></label>
      <label><span>Left up</span><output></output><span>Right up</span><input aria-label="Left to right tilt request" type="range" min="-5" max="5" value="0" step="0.1"></label>
      <p data-reaction role="status"></p>
    </div>
    <div class="readout">
      <label>Follow a leg <select>${Object.entries(legs).map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}</select></label>
      ${['Hip','Thigh','Knee'].map(label=>`<div>${label}<strong></strong></div>`).join('')}
    </div>
    <details><summary>How the angles are calculated</summary>
      <p data-formula></p><p data-equation></p>
      <p>Each value is a nominal servo command before calibration offsets. The sliders set correction requests. The drawing shows static joint positions. It omits sensor filtering, time response and loading. These are commands, so they cannot tell us the actual board angle.</p>
    </details>`;
  const one = s => panel.querySelector(s);
  const all = s => [...panel.querySelectorAll(s)];
  const [pitch,roll] = all('input');
  const leg = one('select');
  let legacy = false;
  const deg = n => n.toFixed(1)+'°';
  function update() {
    const {scale,p,r,states} = posture(+pitch.value,+roll.value,legacy);
    const key = leg.value, current = states[key];
    drawSpotModel(one('svg'),states);
    for(const group of all('[data-drawn-leg]')) group.classList.toggle('tracked',group.dataset.drawnLeg===key);
    all('.readout strong').forEach((el,i) => el.textContent=deg(current.commands[i]));
    all('output').forEach((el,i)=>{
      const value = Number([pitch,roll][i].value);
      el.textContent = value===0 ? 'Level' : (value<0?'← ':'')+deg(Math.abs(value))+(value>0?' →':'');
    });
    one('[data-reaction]').textContent = legs[key]+(Math.abs(current.shift)<0.05?' stays at its starting height.':current.shift>0?' shortens as the board rises.':' extends toward the lower side.');
    one('[data-formula]').textContent = 'Pitch and roll share a '+(legacy?20:5)+'° limit. Scale = '+scale.toFixed(3)+' ×. After scaling, pitch = '+deg(p)+' and roll = '+deg(r)+'.';
    one('[data-equation]').textContent = legacy ?
      'Leg correction = '+(key[0]==='f'?'−':'')+'pitch '+(key[1]==='l'?'−':'+')+' roll = '+deg(current.shift)+'. Add this to the 25° crouch and mirror the thigh and knee commands on opposite sides.' :
      'For the fixed foot target, x = '+current.x.toFixed(1)+' mm rearward and d = '+current.down.toFixed(1)+' mm down in the leg plane. The knee angle is −acos[(x² + d² − 105² − 140²) / (2 × 105 × 140)]. Joint angles then convert to mirrored servo commands.';
  }
  panel.oninput = update;
  leg.onchange = update;
  for(const button of all('[data-preset]')) button.onclick = () => {
    const [x,y] = button.dataset.preset.split(',');
    pitch.value = x*pitch.max;
    roll.value = y*roll.max;
    update();
  };
  for(const button of all('[data-mode]')) button.onclick = () => {
    legacy = button.dataset.mode==='v3';
    all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    for(const input of [pitch,roll]){
      const ratio = input.value/input.max;
      input.max = legacy?20:5;
      input.min = -input.max;
      input.value = ratio*input.max;
    }
    update();
  };
  update();
});

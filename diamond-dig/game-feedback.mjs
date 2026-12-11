import {allowAmbientWebAudio} from './ambient-audio.mjs?_previewAsset=2';
// No automatic sound, no fallback to interruptive playback.
export function motionEnabled(settings, env=globalThis) {
  return settings?.motion !== false && !env.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
}
export function vibrate(settings, pattern, env=globalThis) {
  if (!settings?.vibration) return false;
  try { return env.navigator?.vibrate?.(pattern) === true; } catch { return false; }
}
export function createGameAudio(env=globalThis) {
  let context;
  let generation=0;
  const active=new Set();
  function stop() {
    generation++;
    for (const tone of active) { try {tone.stop();} catch {} }
    active.clear();
  }
  async function play(settings, notes, {gap=.075, duration=.16, volume=.045}={}) {
    if (!settings?.sound || !env.AudioContext) { stop(); return false; }
    if (!Array.isArray(notes) || !notes.length || notes.length>32 || notes.some(n=>!Number.isFinite(n)||n<20||n>20000) || !Number.isFinite(gap)||gap<0||gap>1||!Number.isFinite(duration)||duration<.04||duration>1||!Number.isFinite(volume)||volume<=.001||volume>.1) return false;
    stop();
    const ticket=generation;
    try {
      if (!allowAmbientWebAudio(env.navigator,{requireAmbient:true})) return false;
      context ??= new env.AudioContext();
      await context.resume();
      if (ticket!==generation || !settings.sound || !allowAmbientWebAudio(env.navigator,{requireAmbient:true})) return false;
      for (const [i,n] of notes.entries()) {
        const start=context.currentTime+i*gap;
        const tone=context.createOscillator(), gain=context.createGain();
        tone.type='sine';tone.frequency.value=n;
        gain.gain.setValueAtTime(.001,start);
        gain.gain.exponentialRampToValueAtTime(volume,start+.02);
        gain.gain.exponentialRampToValueAtTime(.001,start+duration);
        tone.connect(gain);gain.connect(context.destination);
        active.add(tone);
        tone.onended=()=>{active.delete(tone);tone.disconnect();gain.disconnect();};
        tone.start(start);tone.stop(start+duration+.01);
      }
      return true;
    } catch { stop(); return false; }
  }
  return {play,stop};
}

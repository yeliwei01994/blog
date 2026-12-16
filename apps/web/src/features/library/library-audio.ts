type Cue = 'ignite' | 'extinguish' | 'chime' | 'paper' | 'summon';

function buildSoundscape(ctx: AudioContext) {
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const fire = ctx.createGain();
  fire.gain.value = 0;
  fire.connect(master);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  function filtered(buffer: AudioBuffer, frequency: number, loop = false) {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    source.connect(filter);
    return { source, filter };
  }

  // Bake irregular, short ember bursts into a loop so ambience needs no JS timers.
  const embers = ctx.createBuffer(1, ctx.sampleRate * 11, ctx.sampleRate);
  const crackle = embers.getChannelData(0);
  for (let i = 0; i < crackle.length;) {
    const decay = ctx.sampleRate * (.002 + Math.random() * .009);
    const peak = .2 + Math.random() * .8;
    for (let j = 0; j < 6 * decay && i + j < crackle.length; j++) {
      crackle[i + j] += samples[j] * peak * Math.exp(-j / decay);
    }
    i += Math.ceil(ctx.sampleRate * (.04 + Math.random() * .36));
  }
  const sparks = filtered(embers, 1750, true);
  sparks.filter.connect(fire);
  sparks.source.start();
  const hall = filtered(noise, 94, true);
  hall.filter.Q.value = 2;
  const rumble = ctx.createGain();
  rumble.gain.value = .14;
  hall.filter.connect(rumble).connect(master);
  hall.source.start();

  function envelope(start: number, peak: number, attack: number, duration: number) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(peak, start + attack);
    gain.gain.exponentialRampToValueAtTime(.00001, start + duration);
    gain.connect(master);
    return gain;
  }

  function sweep(start: number, from: number, to: number, peak: number, duration: number) {
    const { source, filter } = filtered(noise, from);
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(to, start + duration);
    filter.connect(envelope(start, peak, duration * .23, duration));
    source.start(start, Math.random() * 2);
    source.stop(start + duration);
  }

  function tone(start: number, hz: number, peak: number, duration: number) {
    const osc = ctx.createOscillator();
    osc.frequency.value = hz;
    osc.connect(envelope(start, peak, .035, duration));
    osc.start(start);
    osc.stop(start + duration);
  }

  return {
    master,
    setFires(count: number) {
      fire.gain.setTargetAtTime(count * .016, ctx.currentTime, .13);
    },
    play(cue: Cue) {
      const now = ctx.currentTime;
      if (cue === 'ignite') sweep(now, 160, 1450, .17, .76);
      else if (cue === 'extinguish') sweep(now, 4600, 800, .075, .34);
      else if (cue === 'chime') {
        [293.66, 440, 523.25, 884].forEach((hz, i) => tone(now + i * .055, hz, .032 / (1 + i), 3.8));
      } else {
        const summon = cue === 'summon';
        tone(now, summon ? 73.42 : 110, .036, summon ? 1.8 : .9);
        for (let i = 0; i < (summon ? 5 : 3); i++) {
          sweep(now + i * .094, 650 + i * 170, 3800, summon ? .04 : .066, summon ? .64 : .29);
        }
      }
    },
  };
}

export function createLibraryAudio(initialFires: number) {
  let context: AudioContext | undefined;
  let sound: ReturnType<typeof buildSoundscape> | undefined;
  let fires = initialFires;
  function close() {
    sound?.master.disconnect();
    sound = undefined;
    void context?.close().catch(() => {});
    context = undefined;
  }
  return {
    async enable() {
      if (typeof window === 'undefined' || !window.AudioContext) return false;
      try {
        const ctx = context = new window.AudioContext();
        await ctx.resume();
        if (context !== ctx) return false;
        sound = buildSoundscape(ctx);
        sound.setFires(fires);
        sound.master.gain.setTargetAtTime(1, ctx.currentTime, .12);
        return true;
      } catch {
        close();
        return false;
      }
    },
    close,
    setFires(count: number) {
      fires = count;
      sound?.setFires(count);
    },
    play(cue: Cue) { sound?.play(cue); },
  };
}

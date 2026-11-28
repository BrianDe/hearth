// The ambient track uses native media playback. Web Audio adds short, synchronized
// snaps when a spark bursts or a log lands, on browsers that support it.
function createHearthSound(player, button) {
  let fire = 'oak';
  let requested = false;
  let attempt = 0;
  let effects = null;
  let noise = null;

  function show(label, playing = false) {
    button.querySelector('span').textContent = label;
    button.querySelector('use').setAttribute('href', playing ? '#sound' : '#mute');
    button.setAttribute('aria-pressed', String(playing));
  }

  function stop(label = 'Enable sound') {
    requested = false;
    attempt++;
    player.pause();
    show(label);
  }

  function start() {
    const current = ++attempt;
    if (player.dataset.fire !== fire || player.error) {
      player.dataset.fire = fire;
      player.src = 'fire-' + fire + '.mp3';
    }
    show('Starting…');
    player.play().catch(() => {
      if (attempt === current) stop('Retry sound');
    });
  }

  function prepareEffects() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!effects) {
      effects = new Context();
      noise = effects.createBuffer(1, Math.ceil(effects.sampleRate * .12), effects.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    effects.resume().catch(() => {});
  }

  button.addEventListener('click', () => {
    if (requested) {
      stop();
      return;
    }
    requested = true;
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch {}
    start();
    try { prepareEffects(); } catch {}
  });

  player.addEventListener('playing', () => {
    if (requested && !player.paused) show('Sound on', true);
  });
  player.addEventListener('pause', () => {
    if (requested && player.paused && !document.hidden) stop();
  });
  player.addEventListener('error', () => {
    if (requested && player.error) stop('Retry sound');
  });
  document.addEventListener('visibilitychange', () => {
    if (!requested) return;
    if (document.hidden) {
      attempt++;
      player.pause();
    } else {
      start();
      effects?.resume().catch(() => {});
    }
  });

  function select(type) {
    if (fire === type) return;
    fire = type;
    if (requested && !document.hidden) start();
  }

  function pop(volume) {
    if (!requested || player.paused || effects?.state !== 'running' || !noise) return;
    const t = effects.currentTime;
    const source = effects.createBufferSource();
    const filter = effects.createBiquadFilter();
    const gain = effects.createGain();
    source.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.value = 1100 + Math.random() * 3200;
    gain.gain.setValueAtTime(.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume * .5, t + .003);
    gain.gain.exponentialRampToValueAtTime(.0001, t + .055);
    source.connect(filter).connect(gain).connect(effects.destination);
    source.start(t);
    source.stop(t + .06);
    source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
  }

  return {select, pop};
}

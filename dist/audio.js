// The ambient track uses native media playback. Web Audio adds short, synchronized
// snaps when a spark bursts or a log lands, on browsers that support it.
function createHearthSound(player, button) {
  let fire = 'oak';
  let requested = false;
  let attempt = 0;
  let effects = null;
  let crackle = null;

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
      player.src = fireTracks[fire];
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
      const pcm = atob(woodCracklePCM);
      crackle = effects.createBuffer(1, pcm.length / 2, 32000);
      const samples = crackle.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        const value = pcm.charCodeAt(i * 2) | (pcm.charCodeAt(i * 2 + 1) << 8);
        samples[i] = (value >= 32768 ? value - 65536 : value) / 32768;
      }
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
    if (!requested || player.paused || effects?.state !== 'running' || !crackle) return;
    const source = effects.createBufferSource();
    const gain = effects.createGain();
    source.buffer = crackle;
    source.playbackRate.value = .86 + Math.random() * .22;
    gain.gain.value = volume * (fire === 'banked' ? .4 : .8) * player.volume;
    source.connect(gain).connect(effects.destination);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.start();
  }

  return {select, pop};
}

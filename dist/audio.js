// The ambient track uses native media playback. Web Audio adds short, synchronized
// snaps when a spark bursts or a log lands, on browsers that support it.
function createHearthSound(player, button, surf) {
  const beachTrack = 'beach-surf.mp4?v=beach-sound-1';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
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

  function showSurf() {
    return fire === 'beach' && !reducedMotion.matches;
  }

  function audibleMedia() {
    return showSurf() ? surf : player;
  }

  // On the beach the picture and sound share a media clock, including at the loop.
  // Reduced-motion playback uses the same soundtrack through the audio element.
  function syncPlayback() {
    const current = ++attempt;
    const visible = !document.hidden;
    const moving = showSurf() && visible;
    const audible = requested && visible;
    surf.muted = !(moving && audible);
    if (!moving) {
      surf.pause();
      surf.classList.remove('running');
    }
    if (!audible || moving) player.pause();
    if (moving && !surf.hasAttribute('src')) surf.src = beachTrack;

    if (!audible) {
      if (moving) surf.play().catch(() => {});
      return;
    }

    const media = audibleMedia();
    if (media === player && (player.dataset.fire !== fire || player.error)) {
      player.dataset.fire = fire;
      player.src = fire === 'beach' ? beachTrack : (sceneArt[fire].sound || fireTracks[fire]);
    }
    show('Starting…');
    media.play().then(() => {
      if (current === attempt && !media.paused) show('Sound on', true);
    }).catch(() => {
      if (current === attempt) stop('Retry sound');
    });
  }

  function stop(label = 'Enable sound') {
    requested = false;
    syncPlayback();
    show(label);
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
    syncPlayback();
    try { prepareEffects(); } catch {}
  });

  surf.addEventListener('playing', () => {
    surf.classList.toggle('running', showSurf() && !surf.paused);
  });
  surf.addEventListener('error', () => surf.classList.remove('running'));

  for (const media of [player, surf]) {
    media.addEventListener('pause', () => {
      if (requested && media === audibleMedia() && media.paused && !document.hidden) stop();
    });
    media.addEventListener('error', () => {
      if (requested && media === audibleMedia() && media.error) stop('Retry sound');
    });
  }
  reducedMotion.addEventListener('change', syncPlayback);
  document.addEventListener('visibilitychange', () => {
    syncPlayback();
    if (requested && !document.hidden) effects?.resume().catch(() => {});
  });

  function select(type) {
    if (fire === type) return;
    fire = type;
    syncPlayback();
  }

  function setVolume(value) {
    surf.volume = value;
    player.volume = value;
  }

  function pop(volume) {
    if (!requested || audibleMedia().paused || effects?.state !== 'running' || !crackle) return;
    const source = effects.createBufferSource();
    const gain = effects.createGain();
    source.buffer = crackle;
    source.playbackRate.value = .86 + Math.random() * .22;
    gain.gain.value = volume * (fire === 'banked' ? .4 : .8) * audibleMedia().volume;
    source.connect(gain).connect(effects.destination);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.start();
  }

  return {select, setVolume, pop};
}

(() => {
  const trigger = document.getElementById('share');
  const close = document.getElementById('share-close');
  const main = document.querySelector('main');
  const link = document.getElementById('share-url');
  const copy = document.getElementById('copy-link');
  const send = document.getElementById('send-link');
  const status = document.getElementById('share-status');

  // The URL fragment and CSS reveal the code immediately, including before scripts load.
  function syncFocus() {
    const open = location.hash === '#share-qr';
    const wasOpen = main.inert;
    main.inert = open;
    if (open) {
      copy.textContent = 'Copy link';
      status.textContent = '';
      status.classList.add('sr');
      close.focus({preventScroll:true});
    } else if (wasOpen) {
      trigger.focus({preventScroll:true});
    }
  }
  window.addEventListener('hashchange', syncFocus);
  syncFocus();
  document.addEventListener('keydown', event => {
    if (event.key === ' ' && (event.target === trigger || event.target === close)) {
      event.preventDefault();
      event.target.click();
    }
    if (event.key === 'Escape' && location.hash === '#share-qr') {
      event.preventDefault();
      close.click();
    }
    if (event.key === 'Tab' && location.hash === '#share-qr') {
      const last = send.hidden ? copy : send;
      if (event.shiftKey && document.activeElement === close) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        close.focus();
      }
    }
  });

  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(link.href);
      copy.textContent = 'Copied';
      status.textContent = 'Fireplace link copied.';
    } catch {
      status.classList.remove('sr');
      status.textContent = 'Press and hold the fireplace address to copy the link.';
      link.focus();
    }
  });
  if (typeof navigator.share === 'function') {
    send.hidden = false;
    send.addEventListener('click', async () => {
      try {
        await navigator.share({title: 'Hearth', url: link.href});
      } catch (error) {
        if (error.name !== 'AbortError') {
          status.classList.remove('sr');
          status.textContent = 'Use Copy link to share the fireplace.';
        }
      }
    });
  }
})();

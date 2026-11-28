(() => {
  const dialog = document.getElementById('share-dialog');
  const link = document.getElementById('share-url');
  const copy = document.getElementById('copy-link');
  const send = document.getElementById('send-link');
  const status = document.getElementById('share-status');

  document.getElementById('share').addEventListener('click', () => {
    copy.textContent = 'Copy link';
    status.textContent = '';
    dialog.showModal();
  });
  document.getElementById('share-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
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
  dialog.addEventListener('close', () => status.classList.add('sr'));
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

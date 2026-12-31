(() => {
  const music = document.getElementById('home-music');
  const toggle = document.getElementById('music-toggle');
  music.volume = 0.3;
  toggle.hidden = false;

  function updateControl(label, playing = false) {
    toggle.classList.toggle('playing', playing);
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }

  function stopListening() {
    document.removeEventListener('click', retry);
    document.removeEventListener('pointerdown', retry);
    document.removeEventListener('touchend', retry);
    document.removeEventListener('keydown', retry);
  }

  function retry(event) {
    if (toggle.contains(event.target) || event.repeat || event.isComposing) return;
    if (event.type === 'keydown' && (event.ctrlKey || event.metaKey || event.altKey || event.key === 'Escape')) return;
    play();
  }

  async function play() {
    try {
      await music.play();
    } catch (error) {
      if (error.name === 'NotAllowedError') {
        document.addEventListener('click', retry);
        document.addEventListener('pointerdown', retry);
        document.addEventListener('touchend', retry);
        document.addEventListener('keydown', retry);
      } else if (error.name !== 'AbortError') {
        updateControl('重試播放音樂');
      }
    }
  }

  music.addEventListener('playing', () => {
    stopListening();
    updateControl('暫停音樂', true);
  });
  music.addEventListener('pause', () => {
    updateControl('播放音樂');
  });
  toggle.addEventListener('click', () => {
    stopListening();
    if (music.paused) play();
    else music.pause();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) play();
  });
  play();
})();

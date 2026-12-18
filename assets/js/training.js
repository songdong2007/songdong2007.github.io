(function () {
  'use strict';
  const links = document.getElementById('photo-links');
  const photos = Array.from(links.querySelectorAll('a'), link => link.href);
  links.hidden = true;
  const photo = document.getElementById('album-image');
  const caption = document.getElementById('album-caption');
  const counter = document.getElementById('album-counter');
  let current = 0;
  function movePhoto(step) {
    current = (current + step + photos.length) % photos.length;
    photo.parentElement.href = photo.src = photos[current];
    photo.alt = document.querySelector('h1').textContent + '，第' + (current + 1) + '張照片';
    caption.textContent = '第' + (current + 1) + '張，共' + photos.length + '張';
    counter.textContent = (current + 1) + ' / ' + photos.length;
  }
  document.getElementById('album-prev').addEventListener('click', function () { movePhoto(-1); });
  document.getElementById('album-next').addEventListener('click', function () { movePhoto(1); });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      movePhoto(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  document.querySelector('.album-controls').hidden = false;
})();

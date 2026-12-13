(function() {
  'use strict';


  const dialogElement = document.querySelector('.round-modal');
  const scrollButton = document.querySelector('.scroller-modal');

  if (!dialogElement || !scrollButton) return;

  dialogElement.addEventListener('scroll', () => {
    if (dialogElement.scrollTop > 150) {
      scrollButton.classList.add('scroller-modal-visible');
    } else {
      scrollButton.classList.remove('scroller-modal-visible');
    }
  });

  scrollButton.addEventListener('click', (event) => {
    event.stopPropagation();

    dialogElement.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}());

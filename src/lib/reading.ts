const current = document.querySelector<HTMLElement>('[data-story]')?.dataset.story;
const save = document.querySelector<HTMLButtonElement>('#save-story');
const message = document.querySelector<HTMLElement>('#storage-error');

function syncReading() {
  try {
    if (current && save) {
      localStorage.setItem('zhaoxi:read:' + current, '1');
      save.setAttribute('aria-pressed', String(localStorage.getItem('zhaoxi:saved:' + current) === '1'));
      save.hidden = false;
    }
    document.querySelectorAll<HTMLElement>('[data-entry]').forEach((link) => {
      link.classList.toggle('was-read', localStorage.getItem('zhaoxi:read:' + link.dataset.entry) === '1');
    });
  } catch {
    if (message) message.hidden = false;
  }
}

if (save && current) {
  save.addEventListener('click', () => {
    const key = 'zhaoxi:saved:' + current;
    try {
      if (localStorage.getItem(key) === '1') localStorage.removeItem(key);
      else localStorage.setItem(key, '1');
      syncReading();
    } catch {
      if (message) message.hidden = false;
    }
  });
}
syncReading();
window.addEventListener('pageshow', syncReading);
window.addEventListener('storage', syncReading);

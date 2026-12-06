(async () => {
  const picker = document.querySelector('[data-bank-picker]');
  if (!picker) return;
  const search = picker.querySelector('input');
  const list = picker.querySelector('[data-bank-list]');
  const empty = picker.querySelector('[data-bank-empty]');
  const transferId = new URL(document.getElementById('sbp-link').href).pathname.split('/').pop();
  const normalize = text => text.toLocaleLowerCase('ru').replace(/[\s-]+/g, '');

  try {
    const response = await fetch('/games/pillow-arena/sbp-banks.json');
    if (!response.ok) return;
    const entries = Object.entries(await response.json());
    const links = entries.map(([name, value]) => {
      const url = new URL(value.url);
      if (!(url.protocol === 'https:' || /^bank\d{12}:$/.test(url.protocol)) ||
          !url.pathname.endsWith('/' + transferId)) throw new Error('Invalid bank link');
      const link = document.createElement('a');
      link.textContent = name;
      link.href = url.href;
      link.rel = 'noreferrer';
      return link;
    });
    if (!links.length) return;
    list.replaceChildren(...links);
    search.addEventListener('input', () => {
      const needle = normalize(search.value);
      for (const link of links) link.hidden = !normalize(link.textContent).includes(needle);
      empty.hidden = links.some(link => !link.hidden);
    });
    picker.hidden = false;
  } catch {
    // The official directory and the original QR remain available.
  }
})();

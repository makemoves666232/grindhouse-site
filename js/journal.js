/* All stories, photographs and destinations remain available without scripts. */
(function () {
  'use strict';
  const tools = document.querySelector('.tools');
  if (tools) {
    const entries = Array.from(document.querySelectorAll('.library [data-topic]'));
    const buttons = Array.from(tools.querySelectorAll('[data-filter]'));
    const input = document.getElementById('find-entry');
    const count = document.getElementById('matches');
    const empty = document.getElementById('empty-results');
    const notes = document.getElementById('field-notes');
    const jump = document.getElementById('note-link');
    const back = document.querySelector('.back-filters');
    const slug = town => town.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const townFromUrl = () => {
      if (!notes) return '';
      const town = new URLSearchParams(location.search).get('town');
      return buttons.find(button => slug(button.dataset.filter) === town)?.dataset.filter || '';
    };
    let topic = townFromUrl();
    const choose = next => {
      topic = next;
      if (notes) {
        const url = new URL(location.href);
        if (next) url.searchParams.set('town', slug(next));
        else url.searchParams.delete('town');
        if (url.hash && url.hash !== '#browse') url.hash = 'browse';
        history.replaceState(history.state, '', url);
      }
      refresh();
    };
    const refresh = () => {
      const words = input.value.toLowerCase().trim().split(/\s+/);
      let visible = 0;
      for (const card of entries) {
        const text = [card.dataset.topic, card.textContent, card.querySelector('img')?.alt].join(' ').toLowerCase();
        card.hidden = Boolean(topic && card.dataset.topic !== topic) || !words.every(word => text.includes(word));
        if (!card.hidden) visible++;
      }
      count.textContent = visible + ' of ' + entries.length + (notes ? ' projects' : ' guides');
      if (notes) {
        notes.hidden = jump.hidden = !notes.querySelector('.work-note:not([hidden])');
        back.hidden = visible < 4;
      }
      empty.hidden = visible > 0;
      for (const button of buttons) button.setAttribute('aria-pressed', String(topic === button.dataset.filter));
    };
    buttons.forEach(button => button.addEventListener('click', () => choose(button.dataset.filter)));
    window.addEventListener('pageshow', () => { topic = townFromUrl(); refresh(); });
    input.addEventListener('input', refresh);
    empty.querySelector('button').addEventListener('click', () => {
      input.value = '';
      choose('');
      input.focus();
    });
    refresh();
    tools.hidden = false;
  }
  const photos = Array.from(document.querySelectorAll('[data-photo]'));
  const viewer = document.getElementById('viewer');
  if (!photos.length || !viewer || typeof viewer.showModal !== 'function') return;
  const frame = viewer.querySelector('.enlarged');
  const caption = document.getElementById('photo-caption');
  const original = document.getElementById('original');
  let current = 0;
  function display(index) {
    current = (index + photos.length) % photos.length;
    const link = photos[current];
    const picture = new Image();
    picture.src = original.href = link.href;
    picture.alt = link.querySelector('img').alt;
    frame.replaceChildren(picture);
    const counter = photos.length > 1 ? (current + 1) + ' / ' + photos.length + ' · ' : '';
    caption.textContent = counter + link.closest('figure').querySelector('figcaption').textContent;
  }
  photos.forEach((link, i) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    display(i);
    viewer.showModal();
  }));
  viewer.querySelectorAll('[data-step]').forEach(button => {
    button.hidden = photos.length === 1;
    button.addEventListener('click', () => display(current + Number(button.dataset.step)));
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') display(current + 1);
    if (event.key === 'ArrowLeft') display(current - 1);
  });
  document.getElementById('close-photo').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer && !viewer.matches(':hover')) viewer.close();
  });
})();

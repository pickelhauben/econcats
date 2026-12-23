// The World of Economics in the site's glass style (src/glass/glass.js). On the overview, the introduction sits on glass.
// Longer text never does: it goes under the map, or in the solid panel once something is open.
import { bend, scenery } from '../glass/glass.js';

export function glassSkin(root) {
  root.classList.add('we-glass');
  root.insertAdjacentHTML('afterbegin', `<div class="we-back scene-back">${scenery()}</div>`);
  let stop;
  return {
    onDraw(panel, view) {
      stop?.(); stop = null;
      if (view !== 'home') return;
      const head = panel.querySelector('.we-head'), body = panel.querySelector('.we-body'), caption = document.createElement('div');
      caption.className = 'we-caption glass';
      body.before(caption);
      caption.append(head, ...[...body.children].slice(0, 3)); // the introduction, its button and the note
      body.classList.add('we-more');
      ['tabindex', 'role', 'aria-label'].forEach((a) => body.removeAttribute(a)); // it no longer scrolls on its own
      // Each heading and what follows it becomes one column.
      let group;
      [...body.children].forEach((n) => { if (n.tagName === 'H3') { group = document.createElement('section'); n.before(group); } group.append(n); });
      stop = bend(caption);
    },
  };
}

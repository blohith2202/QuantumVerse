/** ds-card.js - shows the Double-Slit card in place of the Bloch Sphere Challenges card. */
const leaf = (root, test) => [...root.querySelectorAll('*')].find((e) => !e.children.length && test(e.textContent.trim()));

function swap() {
  const main = document.querySelector('main');
  if (!main) return;
  const title = leaf(main, (t) => t === 'Bloch Sphere Challenges');
  if (!title) return;
  let card = title.parentElement;
  const findBtn = (c) => [...c.querySelectorAll('a, button')].find((b) => /go to challenges/i.test(b.textContent));
  while (card && card !== main && !findBtn(card)) card = card.parentElement;
  if (!card || card === main) return;

  const icon = leaf(card, (t) => t.includes('\uD83C\uDFAF'));
  const desc = leaf(card, (t) => t.startsWith('Steer a qubit'));
  const chip1 = leaf(card, (t) => t === '9 challenges');
  const chip2 = leaf(card, (t) => t === 'Beginner to Advanced');
  const old = findBtn(card);

  title.textContent = 'Double-Slit Experiment';
  if (icon) icon.textContent = '\uD83C\uDF0A';
  if (desc) desc.textContent = 'Fire particles through two slits and watch interference fringes appear.';
  if (chip1) chip1.textContent = 'Intermediate';
  if (chip2) {
    chip2.textContent = '3D lab';
    const extra = chip2.cloneNode(true);
    extra.textContent = 'Which-path';
    chip2.after(extra);
  }

  const open = [...main.querySelectorAll('a, button')].find((b) => /open experiment/i.test(b.textContent));
  const link = document.createElement('a');
  link.href = 'doubleslit.html';
  link.className = (open || old).className;
  link.textContent = 'Open experiment \u2192';
  link.style.textDecoration = 'none';
  old.replaceWith(link);
}

swap();
new MutationObserver(swap).observe(document.body, { childList: true, subtree: true });
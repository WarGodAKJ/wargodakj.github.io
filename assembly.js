const views = {
  assembled: ['te-osfp-test-module.png', 'Assembled OSFP 224G test module'],
  exploded: ['te-osfp-exploded-view.png', 'Exploded view of the OSFP housing, pull tab, board and fasteners']
};

for (const panel of document.querySelectorAll('[data-assembly]')) {
  panel.innerHTML = `
    <div role="group" aria-label="OSFP assembly view">
      <button type="button" data-view="assembled">Assembled</button>
      <button type="button" data-view="exploded">Exploded</button>
    </div>
    <a target="_blank" rel="noopener"><img alt=""></a>`;
  const link = panel.querySelector('a');
  const image = panel.querySelector('img');
  const buttons = panel.querySelectorAll('button');
  function show(view) {
    const [file,description] = views[view];
    link.href = new URL('assets/'+file,import.meta.url).href;
    image.src = link.href;
    image.alt = description;
    for (const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.view===view));
  }
  for (const button of buttons) button.onclick = () => show(button.dataset.view);
  show('exploded');
}

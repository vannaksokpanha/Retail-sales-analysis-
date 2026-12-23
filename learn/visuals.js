window.drawLesson = (el, id, step) => {
  el.replaceChildren();
  if (['normal', 'qq', 'clt', 'shapiro'].includes(id)) return window.drawDistribution(el, id, step);
  if (['store', 'center', 'spread', 'iqr', 'zscore'].includes(id)) return window.drawBasics(el, id, step);
  return window.drawAnalysis(el, id, step);
};

window.labUI = (el, label, min, max, initial, render) => {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:12px;margin:18px auto;max-width:560px;text-align:center;';

  const out = document.createElement('div');
  out.style.cssText = 'width:100%;';

  const row = document.createElement('label');
  row.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;max-width:100%;font-size:14px;color:#7a4a1e;';

  const name = document.createElement('span');
  name.textContent = label;
  name.style.cssText = 'text-align:center;';

  const controls = document.createElement('div');
  controls.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;max-width:100%;';

  const input = document.createElement('input');
  input.type = 'range';
  input.min = min;
  input.max = max;
  input.value = initial;
  input.step = 1;
  input.style.cssText = 'flex:0 1 220px;width:220px;max-width:100%;min-width:0;accent-color:#e8730c;';

  const value = document.createElement('strong');
  value.style.cssText = 'color:#e8730c;min-width:2.5em;display:inline-block;';

  const update = () => {
    value.textContent = input.value;
    out.innerHTML = render(+input.value);
  };
  input.addEventListener('input', update);

  controls.append(input, value);
  row.append(name, controls);
  wrap.append(out, row);
  el.append(wrap);
  update();
  return input;
};

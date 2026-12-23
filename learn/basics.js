window.drawBasics = function (el, id, step) {
  const wrap = document.createElement('div');
  wrap.style.maxWidth = '560px';
  el.appendChild(wrap);

  if (id === 'store') {
    const img = document.createElement('img');
    img.src = 'store.svg';
    img.alt = 'Shop';
    img.style.cssText = 'width:100%;max-height:340px;display:block';
    wrap.appendChild(img);
    wrap.insertAdjacentHTML('beforeend',
      '<p style="margin:8px 0;font-size:13px;color:#7a4a1e">Example item: $100 price, fixed $75 cost</p>');
    window.labUI(wrap, 'Discount (%)', 0, 50, 10, function (d) {
      const sales = 100 - d;
      const profit = sales - 75;
      const tag = function (bg, fg, text) {
        return '<span style="display:inline-block;padding:6px 14px;border-radius:999px;background:' + bg +
          ';color:' + fg + ';font-weight:600;font-size:14px">' + text + '</span>';
      };
      return '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px">' +
        tag('#dbeafe', '#1e3a8a', 'Sales $' + sales) +
        tag('#dcfce7', '#166534', 'Profit $' + profit) +
        tag('#ffedd5', '#9a3412', 'Discount ' + d + '%') +
        '</div>';
    });
    return;
  }

  if (id === 'zscore') {
    window.labUI(wrap, 'Profit', -1000, 1000, 300, function (p) {
      const z = ((p - 28.66) / 234.26).toFixed(2);
      return '<strong>Profit:</strong> $' + p + ' &nbsp; <strong>Z-score:</strong> ' + z +
        '<br><small>Mean = 28.66, SD = 234.26, z = (x - mean) / SD</small>';
    });
    return;
  }

  const values = [10, 20, 30, 40];
  wrap.innerHTML = '<div id="bars-" data-id="' + id + '"></div><div class="calc"></div>';
  const barBox = wrap.querySelector('div');
  const calc = wrap.querySelector('.calc');

  function renderX(x) {
    const all = values.concat(x);
    const sorted = all.slice().sort(function (a, b) { return a - b; });
    const mean = (all.reduce(function (a, b) { return a + b; }, 0) / 5).toFixed(1);
    const median = sorted[2];
    const max = Math.max.apply(null, all);
    barBox.innerHTML = all.map(function (v, i) {
      const h = Math.round((v / max) * 140);
      const color = (i === 4) ? '#e07a5f' : '#4a7fb5';
      return '<div style="display:inline-block;width:44px;margin:4px;text-align:center;vertical-align:bottom">' +
        '<div style="height:' + h + 'px;background:' + color + ';border-radius:3px 3px 0 0"></div>' +
        '<div style="font-size:12px">' + v + '</div></div>';
    }).join('');
    calc.innerHTML = '<p><strong>Mean:</strong> ' + mean + ' &nbsp; <strong>Median:</strong> ' + median + '</p>' +
      '<p><strong>Q1</strong> = 20 &nbsp; <strong>Q3</strong> = 40 &nbsp; <strong>IQR</strong> = 20 &nbsp; ' +
      '<strong>Upper fence</strong> = Q3 + 1.5&times;IQR = 70</p>' +
      (x > 70 ? '<p style="color:#c0392b"><strong>' + x + ' is above 70 &rarr; outlier.</strong></p>' : '');
  }

  window.labUI(wrap, '5th toy sale (X)', 40, 200, 40, renderX);
};

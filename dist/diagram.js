// 図の移動と拡大縮小。等倍（枠の幅いっぱい）以下のときは、1本指のスワイプをページのスクロールに任せる。
// 等倍より小さくすると枠の高さも縮む。「全体表示」は、図の全体が一画面に収まる大きさにする。
(() => {
  const MAX_SCALE = 4;

  function setup(figure) {
    const stage = figure.querySelector('.diagram-stage');
    const image = stage.querySelector('img');
    const picture = stage.querySelector('picture');
    const bar = figure.querySelector('.diagram-bar');
    const controls = figure.querySelector('.diagram-controls');
    const button = name => controls.querySelector(`[data-zoom="${name}"]`);
    const pointers = new Map();
    let scale = 1, x = 0, y = 0;

    function fitScale() {
      const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const room = innerHeight - header - bar.offsetHeight - 24;
      return Math.min(1, Math.max(.25, room / (picture.offsetHeight || 1)));
    }
    const minScale = () => Math.min(.5, fitScale());

    function apply() {
      const min = minScale();
      const fit = fitScale();
      scale = Math.min(MAX_SCALE, Math.max(min, scale));
      const { offsetWidth: width, offsetHeight: height } = picture;
      if (scale < 1) {
        x = width * (1 - scale) / 2;
        y = 0;
        stage.style.height = `${height * scale + picture.offsetTop * 2}px`;
      } else {
        x = Math.min(0, Math.max(width * (1 - scale), x));
        y = Math.min(0, Math.max(height * (1 - scale), y));
        stage.style.height = '';
      }
      picture.style.transform = scale === 1 ? '' : `translate(${x}px, ${y}px) scale(${scale})`;
      figure.classList.toggle('is-zoomed', scale > 1);
      for (const [name, off] of [['out', scale === min], ['reset', scale === fit], ['in', scale === MAX_SCALE]]) button(name).setAttribute('aria-disabled', off);
      if (scale > 1) stage.tabIndex = 0;
      else stage.removeAttribute('tabindex');
    }

    // (cx, cy) の位置にある点を動かさずに拡大縮小する。
    function zoom(next, cx = stage.clientWidth / 2, cy = stage.clientHeight / 2) {
      next = Math.min(MAX_SCALE, Math.max(minScale(), next));
      // 縮小と拡大の途中で等倍をまたぐときは、いったん等倍に止める。
      if (Math.abs(next - 1) < .04) next = 1;
      x = cx - (cx - x) * next / scale;
      y = cy - (cy - y) * next / scale;
      scale = next;
      apply();
    }

    const at = event => ({ x: event.clientX, y: event.clientY });
    const local = point => {
      const box = stage.getBoundingClientRect();
      return { x: point.x - box.left, y: point.y - box.top };
    };
    const span = () => {
      const [a, b] = [...pointers.values()];
      return { distance: Math.hypot(a.x - b.x, a.y - b.y), ...local({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }) };
    };

    stage.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      pointers.set(event.pointerId, at(event));
      if (scale > 1 || pointers.size > 1) stage.setPointerCapture(event.pointerId);
    });
    stage.addEventListener('pointermove', event => {
      const before = pointers.get(event.pointerId);
      if (!before) return;
      // 等倍のまま図の外で離すと pointerup が届かないので、ボタンが離れていれば操作を終える。
      if (event.pointerType === 'mouse' && !event.buttons) { pointers.delete(event.pointerId); return; }
      const previous = pointers.size === 2 ? span() : null;
      const now = at(event);
      pointers.set(event.pointerId, now);
      if (previous) {
        const current = span();
        x += current.x - previous.x;
        y += current.y - previous.y;
        zoom(scale * current.distance / (previous.distance || 1), current.x, current.y);
      } else if (pointers.size === 1 && scale > 1) {
        x += now.x - before.x;
        y += now.y - before.y;
        const wanted = y;
        apply();
        // 図の端まで動かしたら、残りはページのスクロールに回す。
        if (event.pointerType !== 'mouse' && wanted !== y) scrollBy({ top: y - wanted, behavior: 'instant' });
      }
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      stage.addEventListener(type, event => pointers.delete(event.pointerId));
    }
    stage.addEventListener('keydown', event => {
      const move = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[event.key];
      if (!move || scale <= 1) return;
      const before = [x, y];
      x += move[0];
      y += move[1];
      apply();
      if (x !== before[0] || y !== before[1]) event.preventDefault();
    });
    // 通常のホイールはページのスクロールに使う。Ctrl併用とトラックパッドのピンチだけを拡大縮小にする。
    stage.addEventListener('wheel', event => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      const point = local(at(event));
      zoom(scale * Math.exp(-event.deltaY * .01), point.x, point.y);
    }, { passive: false });
    // 枠の高さが変わっても、押したボタンが指の下から動かないようにする。
    const step = factor => {
      const before = bar.getBoundingClientRect().top;
      zoom(scale * factor);
      scrollBy({ top: bar.getBoundingClientRect().top - before, behavior: 'instant' });
    };
    button('in').addEventListener('click', () => step(1.5));
    button('out').addEventListener('click', () => step(1 / 1.5));
    button('reset').addEventListener('click', () => {
      scale = fitScale();
      x = y = 0;
      apply();
      const box = figure.getBoundingClientRect();
      if (box.top < 0 || box.bottom > innerHeight) figure.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    const reset = () => { scale = 1; x = y = 0; apply(); };
    addEventListener('resize', () => apply(), { passive: true });
    image.addEventListener('load', reset);

    figure.classList.add('is-ready');
    controls.hidden = false;
    apply();
  }

  document.querySelectorAll('.diagram').forEach(setup);
})();

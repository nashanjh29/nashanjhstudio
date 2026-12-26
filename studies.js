(() => {
  const reduce = () => document.documentElement.hasAttribute('data-reduce') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const group of document.querySelectorAll('.study-switch')) {
    const buttons = [...group.querySelectorAll('.study-pick button')];
    for (const button of buttons) {
      button.addEventListener('click', () => {
        for (const choice of buttons) {
          choice.setAttribute('aria-pressed', String(choice === button));
          document.getElementById(choice.getAttribute('aria-controls')).hidden = choice !== button;
        }
        // Keep both the choices and the start of the illustration in view.
        const dialog = group.closest('dialog');
        const offset = group.getBoundingClientRect().top - dialog.querySelector('.b-sticky').getBoundingClientRect().bottom;
        if (offset < 0 || offset > dialog.clientHeight * .32) {
          dialog.scrollBy({top: offset - 16, behavior: reduce() ? 'instant' : 'smooth'});
        }
      });
    }
  }

  const stage = document.querySelector('.kiosk-stage');
  const canvas = stage.querySelector('canvas');
  const still = stage.querySelector('img');
  const controls = document.querySelector('.kiosk-toolbar');
  const model = document.querySelector('.kiosk-details a[download]');
  // This GLB has two unlit triangle lists. The first has flat vertex colours,
  // the second is a textured screen. No external viewer or GPU is required.
  async function kiosk() {
    const response = await fetch(model.href);
    if (!response.ok) throw new Error('Kiosk unavailable');
    const buffer = await response.arrayBuffer();
    const length = new DataView(buffer).getUint32(12, true);
    const glb = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, length)));
    function view(index, Type = Float32Array) {
      const v = glb.bufferViews[index];
      return new Type(buffer, 28 + length + (v.byteOffset || 0), v.byteLength / Type.BYTES_PER_ELEMENT);
    }
    const [body, screen] = glb.meshes.map(mesh => mesh.primitives[0].attributes);
    const read = index => view(glb.accessors[index].bufferView);
    const frame = read(body.POSITION), rgb = read(body.COLOR_0);
    const face = read(screen.POSITION), uv = read(screen.TEXCOORD_0);
    const vertices = new Float32Array(frame.length + face.length);
    vertices.set(frame);
    vertices.set(face, frame.length);
    const projected = new Float32Array(vertices.length);
    const png = glb.images[0];
    const bitmap = new Image();
    const url = URL.createObjectURL(new Blob([view(png.bufferView, Uint8Array)], {type:png.mimeType}));
    try {
      bitmap.src = url;
      await bitmap.decode();
    } finally { URL.revokeObjectURL(url); }
    const scratch = document.createElement('canvas');
    const tw = scratch.width = bitmap.naturalWidth, th = scratch.height = bitmap.naturalHeight;
    const tex = scratch.getContext('2d');
    tex.drawImage(bitmap, 0, 0);
    const pixels = new Uint32Array(tex.getImageData(0, 0, tw, th).data.buffer);
    const colors = new Uint8ClampedArray(4 * frame.length / 9);
    for (let n = 0, j = 0; n < frame.length; n += 9, j += 4) {
      for (let c = 0; c < 3; ++c) colors[j+c] = 255 * Math.pow(rgb[n+c], 1/2.2);
      colors[j+3] = 255;
    }
    const paint = new Uint32Array(colors.buffer);
    const ctx = canvas.getContext('2d');
    let yaw = .55, pitch = .24;
    let image, depth, rgba, animation, settle;
    // Use a small depth buffer while turning. Sharpen the still view on release.
    function draw(moving = false) {
      const w = Math.min(moving ? 600 : 1500, Math.max(360, Math.round(stage.clientWidth * (moving ? 1 : 2))));
      const h = Math.round(w * .8);
      if (!image || w !== image.width) {
        canvas.width = w; canvas.height = h;
        image = ctx.createImageData(w, h);
        rgba = new Uint32Array(image.data.buffer);
        depth = new Float32Array(w * h);
      }
      depth.fill(-Infinity);
      rgba.fill(0);
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);
      // Keep the feet in frame, including at oblique views from above.
      const radius = .564 * Math.abs(sy) + .322 * Math.abs(cy);
      const scale = h * Math.min(.67, .474/(.614*cx + radius*Math.abs(sx)));
      const p = projected;
      for (let i = 0; i < vertices.length; i += 3) {
        const x = vertices[i], y = vertices[i+1] - .61, z = vertices[i+2] + .132;
        const forward = -sy*x + cy*z;
        p[i] = w/2 + (cy*x + sy*z)*scale;
        p[i+1] = h/2 - (cx*y - sx*forward)*scale;
        p[i+2] = sx*y + cx*forward;
      }
      for (let i = 0; i < p.length; i += 9) {
        const ax = p[i], ay = p[i+1], az = p[i+2];
        const bx = p[i+3]-ax, by = p[i+4]-ay, bz = p[i+5]-az;
        const cx = p[i+6]-ax, cy = p[i+7]-ay, cz = p[i+8]-az;
        const area = bx*cy - by*cx;
        if (Math.abs(area) < .001) continue;
        const x0 = Math.max(0, Math.ceil(ax + Math.min(0,bx,cx)));
        const x1 = Math.min(w-1, Math.floor(ax + Math.max(0,bx,cx)));
        const y0 = Math.max(0, Math.ceil(ay + Math.min(0,by,cy)));
        const y1 = Math.min(h-1, Math.floor(ay + Math.max(0,by,cy)));
        const color = paint[i/9], t = (i-frame.length)/3*2;
        const du = cy/area, dv = -by/area;
        for (let y = y0; y <= y1; y++) {
          let u = ((x0-ax)*cy - (y-ay)*cx)/area;
          let v = ((y-ay)*bx - (x0-ax)*by)/area;
          for (let k = y*w+x0, end = y*w+x1; k <= end; k++, u+=du, v+=dv) {
            if (u < -.00001 || v < -.00001 || u+v > 1.00001) continue;
            const z = az + u*bz + v*cz;
            if (z <= depth[k]) continue;
            depth[k] = z;
            if (t < 0) rgba[k] = color;
            else {
              const tx = (1-u-v)*uv[t] + u*uv[t+2] + v*uv[t+4];
              const ty = (1-u-v)*uv[t+1] + u*uv[t+3] + v*uv[t+5];
              rgba[k] = pixels[Math.round(ty*(th-1))*tw + Math.round(tx*(tw-1))];
            }
          }
        }
      }
      ctx.putImageData(image, 0, 0);
    }
    function rotate(y, x, preset = '') {
      cancelAnimationFrame(animation);
      clearTimeout(settle);
      yaw = y; pitch = Math.max(-.32, Math.min(.72,x));
      for (const b of controls.querySelectorAll('button')) {
        b.setAttribute('aria-pressed',String(b.dataset.view === preset));
      }
      animation = requestAnimationFrame(() => draw(true));
      settle = setTimeout(() => draw(), 140);
    }
    function setView(name) {
      const views = {front:[0,0], side:[Math.PI/2,0], reset:[.55,.24]};
      rotate(...views[name],name);
    }
    let drag;
    canvas.addEventListener('pointerdown',event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = {x:event.clientX, y:event.clientY, yaw, pitch};
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove',event => {
      if (!drag || !canvas.hasPointerCapture(event.pointerId)) return;
      rotate(drag.yaw + (event.clientX - drag.x)*.012, drag.pitch + (event.clientY - drag.y)*.007);
    });
    canvas.addEventListener('lostpointercapture',() => {drag = null;});
    canvas.addEventListener('keydown',event => {
      const delta = {ArrowLeft:[-.22,0], ArrowRight:[.22,0], ArrowUp:[0,.1], ArrowDown:[0,-.1]}[event.key];
      if (event.key === 'Home') setView('reset');
      else if (delta) rotate(yaw + delta[0], pitch + delta[1]);
      else return;
      event.preventDefault();
    });
    for (const b of controls.querySelectorAll('button')) b.addEventListener('click',() => setView(b.dataset.view));
    draw();
    canvas.hidden = controls.hidden = false;
    still.hidden = true;
    const dialog = stage.closest('dialog');
    if ('ResizeObserver' in window) {
      let width = stage.clientWidth;
      new ResizeObserver(() => {
        if (stage.clientWidth === width || !stage.clientWidth) return;
        width = stage.clientWidth;
        requestAnimationFrame(() => { if (dialog.open && !drag) draw(); });
      }).observe(stage);
    }
    if (!reduce()) {
      const start = performance.now();
      function turn(now) {
        const t = reduce() || !dialog.open ? 1 : Math.min(1, (now-start)/1350);
        yaw = .55 + .54*(1-t)**3;
        draw(t < 1);
        if (t < 1) animation = requestAnimationFrame(turn);
      }
      animation = requestAnimationFrame(turn);
    }
  }
  // The original render and GLB download also work without an online viewer.
  const start = () => kiosk().catch(() => {
    still.hidden = false;
    canvas.hidden = controls.hidden = true;
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        start();
      }
    }, {root:stage.closest('dialog'), rootMargin:'140px'});
    observer.observe(stage);
  } else start();
})();

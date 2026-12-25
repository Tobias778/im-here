{
  const { nut, banNhap } = window.NOI_DUNG;
  const $ = s => document.querySelector(s);
  const home = $(".home"), player = $(".player"), controls = $(".controls"), sheet = $("dialog");
  const time = $(".time"), status = $(".status"), toggle = $(".toggle");
  const audio = new Audio();
  audio.preload = "auto";
  let group = 0, track = 0, wantPlay = false, shown = home, failed = false;

  // Khối vẽ tay: mặt trước nối với đáy ở phía sau. Khi nhấn, mặt trước lùi về phía đáy
  // và cả khối được vẽ lại, nên các cạnh luôn khớp nhau.
  function makeBlock(button, w, h, sx, sy, step) {
    const vx = 3 - sx, vy = sy - 2; // hướng từ mặt trước tới đáy
    let hatch = "";
    for (let y = sy + 14; y < h - 4; y += step) hatch += `M3.5 ${y + 5}L${sx - 1} ${y - 9}`;
    for (let x = sx + 4; x < w - sx - 10; x += step * 1.25) hatch += `M${x} ${h - 3}L${x + 9} ${h - sy + 2}`;
    button.insertAdjacentHTML("afterbegin", `<svg class="block" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <path class="body"/><path class="hatch" d="${hatch}"/><path class="face"/></svg>`);
    const body = button.querySelector(".body"), face = button.querySelector(".face"), label = button.querySelector(".on-face");
    const draw = depth => {
      const dx = vx * depth * .6, dy = vy * depth * .6;
      const f = (x, y) => (x + dx).toFixed(1) + " " + (y + dy).toFixed(1);
      body.setAttribute("d", `M${f(sx, 10)}L${sx + vx} ${10 + vy}L${sx + 1 + vx} ${h - sy + 1 + vy}L${w - 4 + vx} ${h - sy - 3 + vy}L${f(w - 4, h - sy - 3)}Z`);
      face.setAttribute("d", `M${f(sx, 10)}Q${f(w * .45, 3)} ${f(w - 2, 2)}Q${f(w - 6, h * .5)} ${f(w - 4, h - sy - 3)}Q${f(w * .5, h - sy - 4)} ${f(sx + 1, h - sy + 1)}Q${f(sx - 2, h * .5)} ${f(sx, 10)}Z`);
      label.style.transform = `translate(${dx / w * 100}%,${dy / h * 100}%)`;
    };
    let depth = 0, goal = 0, raf = 0, release;
    const step1 = () => {
      depth += Math.sign(goal - depth) * Math.min(.25, Math.abs(goal - depth));
      draw(depth);
      raf = depth === goal ? 0 : requestAnimationFrame(step1);
    };
    const go = g => { goal = g; if (!raf) raf = requestAnimationFrame(step1); };
    const down = () => { clearTimeout(release); go(1); };
    const up = () => { clearTimeout(release); release = setTimeout(go, 90, 0); };
    button.addEventListener("pointerdown", down);
    ["pointerup", "pointercancel", "pointerleave", "keyup", "blur"].forEach(k => button.addEventListener(k, up));
    button.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") down(); });
    draw(0);
  }

  nut.forEach((n, i) => {
    const b = document.createElement("button");
    b.className = "slab";
    b.innerHTML = '<span class="on-face"></span>';
    b.firstChild.textContent = n.ten;
    makeBlock(b, 300, 90, 22, 13, 10);
    b.onclick = () => { location.hash = "nghe-" + (i + 1); };
    $(".choices").append(b);
  });
  const slabs = [...controls.querySelectorAll(".slab")];
  slabs.forEach(b => {
    makeBlock(b, 118, 100, 19, 13, 12);
    b.insertAdjacentHTML("afterbegin",
      '<svg class="trail" viewBox="0 0 150 60" preserveAspectRatio="none" aria-hidden="true"><path d="M8 6Q70 2 128 7M0 30Q80 25 148 31M10 54Q60 50 112 55"/></svg>');
  });

  // Swoosh: ba nút lao từ phải sang trái, kéo theo vệt bút. Vẽ từng khung hình bằng
  // JavaScript để chạy giống nhau trên Safari iPhone và các trình duyệt khác.
  // Máy đang bật "Giảm chuyển động" thì chỉ trượt nhẹ một đoạn ngắn.
  let swooshRaf = 0;
  function swoosh(done) {
    cancelAnimationFrame(swooshRaf);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const far = calm ? 56 : innerWidth, wait = 200, gap = 120, long = calm ? 450 : 750;
    let t0 = 0;
    const frame = now => {
      t0 = t0 || now;
      let busy = false;
      slabs.forEach((b, i) => {
        const p = Math.min(1, Math.max(0, (now - t0 - wait - i * gap) / long)), q = p - 1;
        const x = calm ? -q * -q * far : -(q * q * (2.1 * q + 1.1)) * far; // vượt qua một chút rồi dừng
        b.style.transform = p < 1 ? `translate3d(${x.toFixed(1)}px,0,0)` : "";
        b.style.opacity = calm && p < 1 ? p : "";
        const tail = b.querySelector(".trail");
        tail.style.opacity = calm || p === 1 ? 0 : Math.min(1, 2 * (1 - p));
        tail.style.transform = `scaleX(${Math.max(.05, 1 - p)})`;
        if (p < 1) busy = true;
      });
      if (busy) swooshRaf = requestAnimationFrame(frame); else done();
    };
    frame(performance.now());
  }

  const clock = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  const say = text => { if (status.textContent !== text) status.textContent = text; };
  const paint = () => {
    const on = !audio.paused;
    player.classList.toggle("playing", on);
    toggle.setAttribute("aria-label", on ? "Tạm dừng" : "Phát");
  };

  function load(i) {
    const list = nut[group].audio;
    track = (i + list.length) % list.length;
    failed = false;
    audio.src = list[track];
    time.textContent = "0:00";
    say(`Lời nhắn ${track + 1} trên ${list.length}`);
    if ("mediaSession" in navigator && window.MediaMetadata)
      navigator.mediaSession.metadata = new MediaMetadata({ title: nut[group].ten, artist: "I'm here" });
    if (wantPlay) play();
  }
  function play() {
    wantPlay = true;
    if (failed) return load(track);
    audio.play().catch(e => {
      if (e.name === "AbortError") return; // đổi bài khi bài cũ chưa kịp phát
      wantPlay = false; paint();
      if (e.name === "NotAllowedError") say("Bấm nút phát để nghe.");
    });
  }
  function pause() { wantPlay = false; audio.pause(); }
  const next = () => load(track + 1);
  // Đã nghe quá 3 giây thì quay về đầu bài, chưa thì lùi về bài trước
  const prev = () => { if (audio.currentTime > 3) audio.currentTime = 0; else load(track - 1); };

  toggle.onclick = () => audio.paused ? play() : pause();
  $(".next").onclick = next;
  $(".prev").onclick = prev;
  audio.onplay = audio.onpause = paint;
  audio.ontimeupdate = () => { time.textContent = clock(audio.currentTime); };
  audio.onended = () => {
    if (track < nut[group].audio.length - 1) next();
    else { wantPlay = false; load(0); paint(); }
  };
  audio.onerror = () => {
    if (!audio.getAttribute("src")) return;
    failed = true; wantPlay = false; paint();
    say("Chưa mở được lời nhắn này. Kiểm tra mạng rồi bấm phát lại, hoặc chuyển sang lời kế tiếp.");
  };
  if ("mediaSession" in navigator) {
    const m = navigator.mediaSession;
    [["play", play], ["pause", pause], ["nexttrack", next], ["previoustrack", prev]]
      .forEach(([k, f]) => { try { m.setActionHandler(k, f); } catch {} });
  }

  // Chuyển màn hình theo địa chỉ, nên nút Back của điện thoại cũng dùng được
  let timer;
  function route(first) {
    const m = /^#nghe-(\d+)$/.exec(location.hash), i = m ? m[1] - 1 : -1;
    const to = nut[i] ? player : home;
    pause();
    if (to === player) { group = i; load(0); }
    if (to === shown && !first) return;
    const from = shown;
    shown = to;
    clearTimeout(timer);
    from.classList.add("out");
    timer = setTimeout(() => {
      from.hidden = true;
      to.hidden = false;
      to.classList.add("out");
      // Chỉ chuyển focus khi nút đã đứng yên, nếu không Safari sẽ cuộn tới nút đang ở ngoài màn hình
      if (to === player) swoosh(() => { if (!first && !player.contains(document.activeElement)) toggle.focus({ preventScroll: true }); });
      else { cancelAnimationFrame(swooshRaf); if (!first) $(".choices").children[group].focus({ preventScroll: true }); }
      to.offsetWidth; // ép trình duyệt vẽ lại để hiệu ứng mờ dần chạy
      to.classList.remove("out");
    }, first ? 0 : 350);
  }
  addEventListener("hashchange", () => route());
  $(".back").onclick = () => { location.hash = ""; };
  $(".draft").hidden = !banNhap;

  document.querySelectorAll(".help").forEach(b => b.onclick = () => { pause(); sheet.showModal(); sheet.scrollTop = 0; });
  $(".close").onclick = () => sheet.close();
  sheet.onclick = e => { if (e.target === sheet) sheet.close(); };
  if (location.hash) route(true);
}

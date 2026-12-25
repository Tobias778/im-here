{
  const { nut, banNhap } = window.NOI_DUNG;
  const $ = s => document.querySelector(s);
  const home = $(".home"), player = $(".player"), controls = $(".controls"), sheet = $("dialog");
  const time = $(".time"), status = $(".status"), toggle = $(".toggle");
  const audio = new Audio();
  audio.preload = "auto";
  let group = 0, track = 0, wantPlay = false, shown = home, failed = false;

  // Khối vẽ tay: mặt trước, cạnh trái và cạnh dưới có gạch chéo như bản phác thảo
  const block = (w, h, sx, sy, step) => {
    let hatch = "";
    for (let y = sy + 14; y < h - 4; y += step) hatch += `M3 ${y + 5}L${sx - 1} ${y - 9}`;
    for (let x = sx + 4; x < w - 16; x += step * 1.25) hatch += `M${x} ${h - 4}L${x + 9} ${h - sy + 3}`;
    return `<svg class="block" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <path d="M${sx} 10L4 ${sy + 8}L2 ${h - 2}L${w - 9} ${h - 5}L${w - 3} ${h - sy - 5}Z"/><path class="hatch" d="${hatch}"/>
      <path class="face" d="M${sx} 10Q${w * .45} 3 ${w - 2} 2Q${w - 6} ${h * .5} ${w - 4} ${h - sy - 3}Q${w * .5} ${h - sy - 4} ${sx + 1} ${h - sy + 1}Q${sx - 2} ${h * .5} ${sx} 10Z"/></svg>`;
  };

  nut.forEach((n, i) => {
    const b = document.createElement("button");
    b.className = "slab";
    b.innerHTML = block(300, 90, 22, 13, 10) + '<span class="on-face"></span>';
    b.lastChild.textContent = n.ten;
    b.onclick = () => { location.hash = "nghe-" + (i + 1); };
    $(".choices").append(b);
  });
  controls.querySelectorAll(".slab").forEach((b, i) => {
    b.style.setProperty("--i", i);
    b.insertAdjacentHTML("afterbegin", block(118, 100, 19, 13, 12) +
      '<svg class="trail" viewBox="0 0 150 60" preserveAspectRatio="none" aria-hidden="true"><path d="M8 6Q70 2 128 7M0 30Q80 25 148 31M10 54Q60 50 112 55"/></svg>');
  });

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
    controls.classList.remove("swoosh");
    from.classList.add("out");
    timer = setTimeout(() => {
      from.hidden = true;
      to.hidden = false;
      to.classList.add("out");
      if (to === player) controls.classList.add("swoosh");
      to.offsetWidth; // ép trình duyệt vẽ lại để hiệu ứng mờ dần chạy
      to.classList.remove("out");
      if (!first) (to === player ? toggle : $(".choices").children[group]).focus({ preventScroll: true });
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

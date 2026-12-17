/* 실시간 상담 위젯 목업 — 화면과 움직임만 본다. 실제 전송은 없고 답장은 정해 둔 문구다.
   ?device=phone 은 같은 화면을 390×844 틀 안에 띄운다. */
(() => {
  const qs = new URLSearchParams(location.search);
  const embed = qs.get("embed") === "1";
  const narrow = () => matchMedia("(max-width: 600px)").matches;
  const phone = qs.get("device") === "phone" && !embed && !narrow();   // 실제 휴대폰에서는 틀 없이 바로 보여 준다
  const $ = (s, r = document) => r.querySelector(s);

  /* 문구는 채팅 링크 페이지(한국어)와 랜딩 채팅에서 쓰는 글을 따랐다 */
  const COPY = {
    brand: "뷰티블라썸",
    title: "실시간 상담",
    status: "온라인 상담",
    launcher: "실시간 상담",
    hello: ["안녕하세요, 뷰티블라썸입니다 🌸", "무엇이든 편하게 물어보세요"],
    ask: "어떤 시술이 궁금하세요?",
    treatments: ["울쎄라", "써마지", "리쥬란", "보톡스", "필러", "아직 모르겠어요"],
    start: "대화 시작",
    or: "메신저로 문의하기",
    hint: "확인하는 대로 답변드립니다",
    greet: "안녕하세요, 뷰티블라썸🌸입니다.\n온라인 상담을 이용해 주셔서 감사합니다😊",
    placeholder: "메시지를 입력해 주세요",
    send: "보내기",
    privacy: "보내 주신 내용은 상담 답변을 위해 저장됩니다.",
    privacyLink: "개인정보처리방침",
    reply: "문의 주셔서 감사합니다.\n확인하는 대로 안내드리겠습니다 🌸",
    replyTag: "목업용 자동 문구",
    interest: "관심 시술",
    close: "닫기",
  };
  const MSGR = [["kakao", "카카오톡"], ["line", "LINE"], ["whatsapp", "WhatsApp"]];
  const ICON_X = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg>';
  const ICON_SEND = '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M3.4 20.4 21.6 12 3.4 3.6 3.3 10l12 2-12 2z"/></svg>';
  /* 버튼 픽토그램 두 가지(기본은 헤드셋). ?icon=note 로 종이비행기를 본다 */
  const ICONS = {
    headset: ["헤드셋", '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4.2 14v-2.3a7.8 7.8 0 0 1 15.6 0V14"/><path d="M19.6 17.6c0 2-1.7 3.2-4.2 3.2"/><g fill="#fff" stroke="none"><rect x="2.4" y="11.8" width="5" height="7.4" rx="2.3"/><rect x="16.6" y="11.8" width="5" height="7.4" rx="2.3"/><rect x="10.6" y="19" width="5.6" height="3.6" rx="1.8"/></g></svg>'],
    note: ["종이비행기", '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M21.7 2.5c.4-.3 1 .1.9.6l-3 17.6c-.1.6-.7.9-1.2.6l-5-2.4-2.6 3.3c-.5.6-1.4.3-1.4-.5v-4.6l9.3-11.2L7.300 15.600 1.900 13.300c-.7-.3-.7-1.200-.100-1.600z"/></svg>'],
  };
  const icon = qs.get("icon") === "note" ? "note" : "headset";

  /* ── 목업 조작 띠 ── */
  if (!embed) {
    const bar = $("#proto-bar");
    const btn = (attr, on, label) => `<button type="button" ${attr} aria-pressed="${on}">${label}</button>`;
    bar.innerHTML = `${btn('data-dev="pc"', !phone, "PC")}${btn('data-dev="phone"', phone, "휴대폰")}<span class="sep"></span>${Object.entries(ICONS).map(([k, [n]]) => btn(`data-icon="${k}"`, k === icon, n)).join("")}<span class="sep"></span><button type="button" data-replay>다시 보기</button>`;
    bar.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      const q = new URLSearchParams(), dev = b.dataset.dev || (phone ? "phone" : "pc"), ic = b.dataset.icon || icon;
      if (dev === "phone") q.set("device", "phone");
      if (ic === "note") q.set("icon", "note");
      if (b.dataset.dev || b.dataset.icon) location.href = `?${q}`;
      else { scrollTo(0, 0); location.reload(); }
    });
  } else document.body.classList.add("is-embed");

  /* ── 휴대폰 틀로 보기: 같은 화면을 390×844 안에 띄운다 ── */
  if (phone) {
    document.body.classList.add("is-phone");
    const f = document.createElement("iframe");
    f.className = "phone-frame"; f.title = "휴대폰 화면"; f.src = `?embed=1&icon=${icon}`;
    document.body.append(f);
    const fit = () => f.style.setProperty("--fit", Math.min(1, (innerHeight - 96) / 868).toFixed(3));
    fit(); addEventListener("resize", fit);
    return;
  }

  /* ── 위젯 ── */
  const stage = $("#stage");
  stage.innerHTML = `
    <button class="bbw-launcher" data-press type="button">${ICONS[icon][1]}<b>${COPY.launcher}</b></button>
    <div class="bbw-scrim"></div>
    <section class="bbw-panel" role="dialog" aria-label="${COPY.brand} ${COPY.title}">
      <header class="bbw-head">
        <i class="bbw-mini" aria-hidden="true"></i>
        <i class="bbw-heart" aria-hidden="true"></i>
        <h2>${COPY.brand} <b>${COPY.title}</b></h2>
        <p class="bbw-status"><i></i>${COPY.status}</p>
        <button class="bbw-x clay-round clay-round--sm" data-press type="button" aria-label="${COPY.close}">${ICON_X}</button>
      </header>
      <i class="bbw-cloud bbw-cloud--l" aria-hidden="true"></i><i class="bbw-cloud bbw-cloud--r" aria-hidden="true"></i>
      <div class="bbw-stagebox"><div class="bbw-char"><img src="assets/character.webp" alt=""></div></div>
      <div class="bbw-card">
        <div class="bbw-view" data-view="hello">
          <p class="bbw-greet"><b>${COPY.hello[0]}</b><span>${COPY.hello[1]}</span></p>
          <p class="bbw-q">${COPY.ask}</p>
          <div class="bbw-chips">${COPY.treatments.map((t) => `<button class="clay-chip" data-press type="button" aria-pressed="false">${t}</button>`).join("")}</div>
          <button class="clay-btn" data-press data-act="start" type="button">${COPY.start}</button>
          <div class="bbw-or">${COPY.or}</div>
          <div class="bbw-msgr">${MSGR.map(([k, n]) => `<button class="clay-round" data-press type="button" aria-label="${n}"><img src="assets/${k}.webp" alt=""></button>`).join("")}</div>
          <p class="bbw-hint">${COPY.hint}</p>
        </div>
        <div class="bbw-view" data-view="chat" hidden>
          <div class="bbw-msgs" aria-live="polite"></div>
          <form class="bbw-compose" autocomplete="off">
            <input type="text" name="text" maxlength="500" placeholder="${COPY.placeholder}" aria-label="${COPY.placeholder}">
            <button class="clay-btn bbw-send" data-press type="submit" aria-label="${COPY.send}">${ICON_SEND}</button>
          </form>
          <p class="bbw-privacy">${COPY.privacy} <u>${COPY.privacyLink}</u></p>
        </div>
      </div>
    </section>`;

  const panel = $(".bbw-panel"), launcher = $(".bbw-launcher"), scrim = $(".bbw-scrim");
  const char = $(".bbw-char"), msgs = $(".bbw-msgs"), form = $(".bbw-compose"), input = form.elements.text, sendBtn = $(".bbw-send");
  const view = { hello: $('[data-view="hello"]'), chat: $('[data-view="chat"]') };
  let picked = "";
  /* ── 누르는 느낌: 닿은 자리에 자국을 남기고, 아주 짧게 눌러도 눌림이 보이게 최소 시간을 준다 ── */
  const downAt = new WeakMap();
  const press = (el, x, y) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--px", `${(((x - r.left) / r.width) * 100).toFixed(1)}%`);
    el.style.setProperty("--py", `${(((y - r.top) / r.height) * 100).toFixed(1)}%`);
    el.classList.add("is-down"); downAt.set(el, performance.now());
    if (navigator.vibrate) navigator.vibrate(8);   // 안드로이드에서는 짧은 진동도 준다
  };
  const lift = (el) => {
    const wait = Math.max(0, 110 - (performance.now() - (downAt.get(el) || 0)));
    setTimeout(() => el.classList.remove("is-down"), wait);
  };
  const liftAll = () => document.querySelectorAll("[data-press].is-down").forEach(lift);
  document.addEventListener("pointerdown", (e) => { const el = e.target.closest("[data-press]"); if (el) press(el, e.clientX, e.clientY); });
  addEventListener("pointerup", liftAll); addEventListener("pointercancel", liftAll); addEventListener("blur", liftAll);
  document.addEventListener("pointerout", (e) => { const el = e.target.closest && e.target.closest("[data-press].is-down"); if (el && !el.contains(e.relatedTarget)) lift(el); });
  document.addEventListener("keydown", (e) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat && e.target.matches("[data-press]")) { const r = e.target.getBoundingClientRect(); press(e.target, r.left + r.width / 2, r.top + r.height / 2); }
  });
  document.addEventListener("keyup", liftAll);

  /* 캐릭터 그림의 가로세로 비율을 그림에서 읽어 자리 크기를 맞춘다 */
  const charImg = $("img", char);
  const fitChar = () => { if (charImg.naturalWidth) char.style.setProperty("--char-ar", `${charImg.naturalWidth} / ${charImg.naturalHeight}`); };
  charImg.addEventListener("load", fitChar); fitChar();

  const hop = () => { char.classList.remove("is-hop"); void char.offsetWidth; char.classList.add("is-hop"); };

  /* ── 버튼과 창 ── 창이 열려 있는 동안 버튼은 숨는다 */
  let ready = false, isOpen = false;
  const place = () => launcher.classList.toggle("is-in", ready && !isOpen);

  /* ── 스크롤을 따라 내려오는 느낌(PC) ──
     화면을 내리면 버튼이 본문에 살짝 끌려 올라갔다가 제자리로 미끄러져 내려온다.
     낮은 화면에서 제목 둘째 줄과 높이가 겹칠 때만 글자를 피해 오른쪽으로 조금 비켜선다 */
  const TITLE = { top: 500, bottom: 616 };   // 배경 그림에서 잰 제목 둘째 줄의 위아래(px)
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let lastY = scrollY, lag = 0, raf = 0, at = 0;
  const dodge = () => {
    const bottom = innerHeight - 112, top = bottom - launcher.offsetHeight;
    const hit = !narrow() && top < TITLE.bottom - scrollY && bottom > TITLE.top - scrollY;
    launcher.style.setProperty("--dx", hit ? "36px" : "0px");
  };
  const glide = (now) => {
    lag *= Math.exp(-Math.max(0, Math.min(now - at, 50)) / 130); at = now;   // 시간 기준이라 모니터 주사율이 달라도 속도가 같다
    if (Math.abs(lag) < 0.3) lag = 0;
    launcher.style.setProperty("--lag", `${lag.toFixed(1)}px`);
    raf = lag ? requestAnimationFrame(glide) : 0;
  };
  addEventListener("scroll", () => {
    const d = scrollY - lastY; lastY = scrollY; dodge();
    if (narrow() || still.matches) return;
    lag = Math.max(-46, Math.min(5, lag - d * 0.35));   // 아래로는 5px 까지만: 검은 띠와 겹치지 않게
    if (!raf) { at = performance.now(); raf = requestAnimationFrame(glide); }
  }, { passive: true });
  addEventListener("resize", dodge); dodge();

  function open() {
    const b = launcher.getBoundingClientRect();
    panel.style.transformOrigin = `${b.left + b.width / 2 - panel.offsetLeft}px ${b.top + b.height / 2 - panel.offsetTop}px`;   // 버튼 자리에서 커진다
    void panel.offsetWidth;
    isOpen = true; place();
    panel.classList.add("is-open");
    scrim.classList.toggle("is-on", narrow());
    setTimeout(hop, 620);
  }
  function close() { isOpen = false; panel.classList.remove("is-open"); scrim.classList.remove("is-on"); place(); }
  launcher.addEventListener("click", open);
  $(".bbw-x").addEventListener("click", close);
  scrim.addEventListener("click", close);
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  /* ── 인사 화면 ── */
  $(".bbw-chips").addEventListener("click", (e) => {
    const chip = e.target.closest(".clay-chip"); if (!chip) return;
    const on = chip.getAttribute("aria-pressed") !== "true";
    document.querySelectorAll(".clay-chip").forEach((c) => c.setAttribute("aria-pressed", "false"));
    chip.setAttribute("aria-pressed", String(on));
    picked = on ? chip.textContent : "";
    if (on) hop();
  });
  $('[data-act="start"]').addEventListener("click", () => {
    hop();
    setTimeout(() => {
      panel.classList.add("is-chat");
      view.hello.hidden = true; view.chat.hidden = false;
      if (picked) note(COPY.interest, picked);
      staffSay(COPY.greet, 900);
      if (!narrow()) setTimeout(() => input.focus({ preventScroll: true }), 700);
    }, 220);
  });

  /* ── 대화 화면(정해 둔 문구로만 답한다) ── */
  const toBottom = () => { msgs.scrollTop = msgs.scrollHeight; };
  function note(label, value) { const n = document.createElement("div"); n.className = "bbw-note"; n.append(`${label} · `); const b = document.createElement("b"); b.textContent = value; n.append(b); msgs.append(n); toBottom(); }
  function row(who, text, tag) {
    const r = document.createElement("div"); r.className = `bbw-row bbw-row--${who}`;
    if (who === "them") r.append(document.createElement("i"));
    const b = document.createElement("div"); b.className = "bbw-bubble"; b.textContent = text;
    if (tag) { const s = document.createElement("small"); s.textContent = tag; b.append(s); }
    r.append(b); msgs.append(r); toBottom(); return r;
  }
  function staffSay(text, delay, tag) {
    const t = document.createElement("div"); t.className = "bbw-row bbw-row--them";
    t.innerHTML = '<i></i><div class="bbw-bubble bbw-typing"><span></span><span></span><span></span></div>';
    msgs.append(t); toBottom();
    setTimeout(() => { t.remove(); row("them", text, tag); }, delay);
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim(); if (!text) return;
    row("me", text); input.value = "";
    sendBtn.classList.remove("is-fly"); void sendBtn.offsetWidth; sendBtn.classList.add("is-fly");
    setTimeout(() => staffSay(COPY.reply, 1300, COPY.replyTag), 500);
  });

  setTimeout(() => { ready = true; place(); }, 600);
})();

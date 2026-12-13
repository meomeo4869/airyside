/* Cảnh bầu trời nền cho sảnh: cực quang, đảo nổi, mây trôi, sao lấp lánh, ánh sáng đi theo con trỏ.
   Tất cả hình vẽ tự tạo bằng SVG/CSS, không dùng hình ảnh của game. */
(function () {
  if (!document.body.classList.contains('lobby-layout')) return;
  var s = document.createElement('div'); s.id = 'skyScene'; s.setAttribute('aria-hidden', 'true');
  var st = [];
  for (var i = 0; i < 70; i++) st.push((Math.random() * 100).toFixed(1) + 'vw ' + (Math.random() * 100).toFixed(1) + 'vh 0 ' + (Math.random() < 0.2 ? 1 : 0) + 'px rgba(255,255,255,' + (0.4 + Math.random() * 0.6).toFixed(2) + ')');
  s.innerHTML = '<div class="aur a1"></div><div class="aur a2"></div><div class="stars" style="box-shadow:' + st.join(',') + '"></div>' +
    '<div class="cld c1"></div><div class="cld c2"></div><div class="cld c3"></div>' +
    '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="isG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b7bd8"/><stop offset=".28" stop-color="#4b4296"/><stop offset="1" stop-color="#1a1f55"/></linearGradient>' +
    '<symbol id="isl" viewBox="0 0 220 150"><path d="M8 52 Q60 28 110 34 Q165 28 212 52 Q190 66 170 72 Q150 118 110 142 Q70 118 50 72 Q30 66 8 52Z" fill="url(#isG)"/>' +
    '<path d="M8 52 Q60 28 110 34 Q165 28 212 52 Q160 46 110 48 Q60 46 8 52Z" fill="#b3a6f5" opacity=".55"/>' +
    '<path d="M96 38 L96 18 M96 22 Q108 15 113 24" stroke="#cdb8ff" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="96" cy="14" r="5.5" fill="#ffd479"/><circle cx="96" cy="14" r="11" fill="#ffd479" opacity=".25"/></symbol></defs></svg>' +
    '<svg class="isl i1" viewBox="0 0 220 150"><use href="#isl"/></svg><svg class="isl i2" viewBox="0 0 220 150"><use href="#isl"/></svg><svg class="isl i3" viewBox="0 0 220 150"><use href="#isl"/></svg>' +
    '<div id="skyGlow"></div>';
  document.body.insertBefore(s, document.body.firstChild);
  var cont = document.querySelector('.navbar-capsule-container');
  if (cont) {
    var tg = document.createElement('button'); tg.id = 'navToggle'; tg.type = 'button'; tg.setAttribute('aria-expanded', 'false'); tg.setAttribute('aria-label', 'Mở menu');
    tg.innerHTML = '<span>✨</span><b>Menu</b>'; cont.appendChild(tg);
    tg.onclick = function (e) { e.stopPropagation(); tg.setAttribute('aria-expanded', cont.classList.toggle('open')); };
    cont.addEventListener('click', function (e) { if (e.target.closest('.nav-item, .btn-nav-order')) cont.classList.remove('open'); });
    document.addEventListener('click', function (e) { if (!cont.contains(e.target)) cont.classList.remove('open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cont.classList.remove('open'); });
  }
  var glow = document.getElementById('skyGlow');
  if ((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !(window.matchMedia && matchMedia('(pointer: fine)').matches)) { glow.style.display = 'none'; return; }
  var tx = 0, ty = 0, raf = 0;
  addEventListener('pointermove', function (e) {
    tx = e.clientX; ty = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0; glow.style.transform = 'translate(' + (tx - 180) + 'px,' + (ty - 180) + 'px)';
      s.style.setProperty('--px', (tx / innerWidth - 0.5).toFixed(3)); s.style.setProperty('--py', (ty / innerHeight - 0.5).toFixed(3));
    });
  }, { passive: true });
})();

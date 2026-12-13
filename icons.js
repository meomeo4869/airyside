/* Bộ icon Airyside: thay emoji bằng icon SVG nét mảnh, đồng bộ màu theo chữ. Tự áp dụng cho cả nội dung tạo động. */
(function () {
  var P = {
    cloud: 'M7 18a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 8.5 4.75 4.75 0 0 1 17.5 18z',
    spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8z',
    bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
    flower: 'M12 3a3 3 0 0 1 0 6 3 3 0 0 1 0-6zM12 15a3 3 0 0 1 0 6 3 3 0 0 1 0-6zM3 12a3 3 0 0 1 6 0 3 3 0 0 1-6 0zM15 12a3 3 0 0 1 6 0 3 3 0 0 1-6 0z',
    lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
    receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
    box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
    chat: 'M4 5h16v11H9l-5 4z',
    bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
    tag: 'M3 12V3h9l9 9-9 9zM7.5 7.5h.01',
    doc: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7',
    mega: 'M4 10v4h3l7 4V6l-7 4zM18 9a4 4 0 0 1 0 6',
    mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
    card: 'M3 6h18v12H3zM3 10h18',
    ban: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM6 6l12 12',
    users: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M17 11a2.5 2.5 0 1 0 0-5M17 14a5 5 0 0 1 4 5',
    globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    plus: 'M12 5v14M5 12h14',
    done: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    check: 'M5 12l5 5 9-10',
    send: 'M4 12l16-8-6 16-3-6z',
    cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
    camera: 'M4 8h4l2-3h4l2 3h4v11H4zM12 11a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    heart: 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z',
    edit: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
    trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
    wait: 'M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9',
    home: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0'
  };
  var E = { '☁': 'cloud', '✨': 'spark', '⚡': 'bolt', '🌸': 'flower', '🔒': 'lock', '📑': 'receipt', '📋': 'receipt', '📦': 'box',
    '⭐': 'star', '🚩': 'flag', '💬': 'chat', '🔔': 'bell', '🕒': 'clock', '⏰': 'clock', '🌳': 'tag', '📜': 'doc', '📢': 'mega',
    '📧': 'mail', '💳': 'card', '⛔': 'ban', '👥': 'users', '🌐': 'globe', '➕': 'plus', '🎉': 'done', '🚀': 'arrow',
    '🛡': 'shield', '✔': 'check', '✅': 'check', '➤': 'send', '📅': 'cal', '🗓': 'cal', '📸': 'camera', '💖': 'heart', '💗': 'heart',
    '❤': 'heart', '✏': 'edit', '🗑': 'trash', '⏳': 'wait', '🏠': 'home', '👤': 'user' };
  var re = new RegExp('(' + Object.keys(E).join('|') + ')\\uFE0F?', 'g');
  function svg(n) {
    var i = document.createElement('i');
    i.className = 'ic'; i.setAttribute('aria-hidden', 'true');
    i.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + P[n] + '"/></svg>';
    return i;
  }
  function fix(t) {
    var s = t.nodeValue; if (!s || !re.test(s)) { re.lastIndex = 0; return; } re.lastIndex = 0;
    var p = t.parentNode; if (!p) return;
    if (/^(OPTION|TITLE|TEXTAREA|SCRIPT|STYLE)$/.test(p.nodeName)) { t.nodeValue = s.replace(re, '').replace(/^\s+/, ''); return; }
    var f = document.createDocumentFragment(), last = 0, m;
    while ((m = re.exec(s))) { f.appendChild(document.createTextNode(s.slice(last, m.index))); f.appendChild(svg(E[m[1]])); last = re.lastIndex; }
    f.appendChild(document.createTextNode(s.slice(last))); re.lastIndex = 0;
    p.replaceChild(f, t);
  }
  function walk(n) {
    if (n.nodeType === 3) return fix(n);
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|SVG)$/i.test(n.nodeName) || (n.classList && n.classList.contains('ic'))) return;
    for (var c = n.firstChild, nx; c; c = nx) { nx = c.nextSibling; walk(c); }
  }
  function start() {
    walk(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') fix(m.target);
        else m.addedNodes.forEach(walk);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Giao diện theo mùa: admin chọn tại tab Tổng quan, lưu ở caiDatPage/muaGiaoDien. Có nhớ cục bộ để khỏi nháy màu khi mở trang. */
(function () {
  var root = document.documentElement;
  function auto() { var m = new Date().getMonth() + 1; return m >= 2 && m <= 4 ? 'xuan' : m >= 5 && m <= 7 ? 'ha' : m >= 8 && m <= 10 ? 'thu' : 'dong'; }
  function apply(v) {
    v = v || 'mac_dinh';
    root.setAttribute('data-season', v === 'mac_dinh' ? '' : (v === 'auto' ? auto() : v));
    try { localStorage.setItem('sky_season', v); } catch (e) {}
  }
  try { apply(localStorage.getItem('sky_season')); } catch (e) {}
  try { firebase.database().ref('caiDatPage/muaGiaoDien').on('value', function (s) { apply(s.val()); }); } catch (e) {}
})();

/* Nạp tiện ích báo đơn / tin nhắn nhanh (extras.js) trên mọi trang. */
(function () { var s = document.createElement('script'); s.src = 'extras.js?v=2'; document.body.appendChild(s); })();

/* Nạp kênh Hỗ trợ khách hàng (cskh.js). */
(function () { var s = document.createElement('script'); s.src = 'cskh.js?v=1'; document.body.appendChild(s); })();

/* Nạp cảnh bầu trời nền cho sảnh (scene.js). */
(function () { var s = document.createElement('script'); s.src = 'scene.js?v=1'; document.body.appendChild(s); })();

/* Chia trang Admin thành các nhóm tab thay vì một trang dài. */
(function () {
  var G = [['Tổng quan', /tổng quan/i], ['Đơn hàng', /đơn hàng|hóa đơn/i], ['Dịch vụ & lịch', /bảng giá|lịch hoạt động|cây dịch vụ/i], ['Nội dung & thông báo', /sảnh|thông báo|luật/i],
    ['Chăm sóc KH', /chăm sóc/i], ['Khách hàng', /voucher|hội viên|feedback|báo cáo|khiếu nại|đen/i], ['Nhân sự', /nhân sự/i], ['Bảo mật', /bảo mật/i], ['Thanh toán', /thanh toán/i]];
  var secs = [].slice.call(document.querySelectorAll('.admin-section'));
  if (!secs.length) return;
  secs.forEach(function (s) {
    var h = s.querySelector('h3'), t = h ? h.textContent : '', g = 'Khác';
    for (var i = 0; i < G.length; i++) if (G[i][1].test(t)) { g = G[i][0]; break; }
    s.setAttribute('data-g', g);
  });
  var names = G.map(function (g) { return g[0]; }).concat('Khác').filter(function (n) { return secs.some(function (s) { return s.getAttribute('data-g') === n; }); });
  var bar = document.createElement('nav'); bar.className = 'admin-tabs'; bar.setAttribute('aria-label', 'Nhóm chức năng');
  function show(n) {
    secs.forEach(function (s) { s.style.display = s.getAttribute('data-g') === n ? '' : 'none'; });
    [].forEach.call(bar.children, function (b) { b.className = 'nav-item' + (b.textContent === n ? ' active' : ''); });
    try { sessionStorage.setItem('adminTab', n); } catch (e) {}
  }
  names.forEach(function (n) { var b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = function () { show(n); }; bar.appendChild(b); });
  secs[0].parentNode.insertBefore(bar, secs[0]);
  var saved = null; try { saved = sessionStorage.getItem('adminTab'); } catch (e) {}
  show(names.indexOf(saved) > -1 ? saved : names[0]);
})();

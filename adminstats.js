/* Tab Tổng quan cho Admin: số liệu realtime, biểu đồ doanh thu 7 ngày, hoạt động gần đây, chọn giao diện theo mùa. */
(function () {
  if (!window.firebase || !document.getElementById('ovCards')) return;
  var db = firebase.database(), D = { o: {}, f: {}, m: {}, r: {}, h: {}, t: {} }, season = 'mac_dinh';
  var $ = function (i) { return document.getElementById(i); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function money(d) { var s = String(d.giaNiemYet || ''), n = parseInt(s.replace(/[^0-9]/g, '')) || 0; return (/k/i.test(s) && !/đ/i.test(s)) ? n * 1000 : n; }
  function dayKey(t) { var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function ago(t) { var m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'vừa xong' : m < 60 ? m + ' phút trước' : m < 1440 ? Math.floor(m / 60) + ' giờ trước' : Math.floor(m / 1440) + ' ngày trước'; }
  function fmt(n) { return n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(n); }

  function render() {
    var o = Object.keys(D.o || {}).map(function (k) { var v = D.o[k]; v._k = k; return v; });
    var today = dayKey(Date.now()), hom = 0, cho = 0, dtHom = 0, tim = 0, days = {}, order = [];
    for (var i = 6; i >= 0; i--) { var d = new Date(); d.setDate(d.getDate() - i); var k = dayKey(d); days[k] = { l: d.getDate() + '/' + (d.getMonth() + 1), v: 0, t: k === today }; order.push(k); }
    o.forEach(function (v) {
      if (v.thoiGianTao && dayKey(v.thoiGianTao) === today) hom++;
      if (!v.daNhan && v.trangThai !== 'hoan_thanh') cho++;
      if (v.thanhToan === 'Tim_Sky') tim += v.timDaNhan || 0;
      else if (v.trangThai === 'hoan_thanh') {
        var t = v.thoiGianHoanThanh || v.thoiGianTao, m = money(v);
        if (t && days[dayKey(t)]) days[dayKey(t)].v += m;
        if (t && dayKey(t) === today) dtHom += m;
      }
    });
    var fb = Object.values(D.f || {}), tb = fb.length ? (fb.reduce(function (a, f) { return a + (f.sao || 0); }, 0) / fb.length).toFixed(1) : '-';
    var bc = Object.keys(D.r || {}).length;
    var cards = [['Đơn hôm nay', hom, ''], ['Chờ staff nhận', cho, cho ? 'warn' : ''], ['Doanh thu hôm nay', fmt(dtHom) + 'đ', ''], ['Tim đã nhận', tim, ''],
      ['Đánh giá TB', tb + (fb.length ? ' ★' : ''), fb.length + ' lượt'], ['Hội viên', Object.keys(D.m || {}).length, ''], ['Báo cáo cần xem', bc, bc ? 'warn' : '']];
    $('ovCards').innerHTML = cards.map(function (c) { return '<div class="ov-card ' + (c[2] === 'warn' ? 'warn' : '') + '"><small>' + c[0] + '</small><strong>' + c[1] + '</strong>' + (c[2] && c[2] !== 'warn' ? '<em>' + c[2] + '</em>' : '') + '</div>'; }).join('');

    var max = Math.max.apply(null, order.map(function (k) { return days[k].v; }).concat(1)), svg = '<svg viewBox="0 0 420 170" role="img" aria-label="Doanh thu 7 ngày qua">';
    order.forEach(function (k, i) {
      var x = 12 + i * 58, h = Math.round(days[k].v / max * 110), y = 135 - h;
      svg += '<rect class="ov-bar' + (days[k].t ? ' today' : '') + '" x="' + x + '" y="' + y + '" width="40" height="' + Math.max(h, 2) + '" rx="6"/><text class="ov-val" x="' + (x + 20) + '" y="' + (y - 6) + '">' + (days[k].v ? fmt(days[k].v) : '') + '</text><text class="ov-lbl" x="' + (x + 20) + '" y="156">' + days[k].l + '</text>';
    });
    $('ovChart').innerHTML = svg + '</svg>';

    var rc = o.filter(function (v) { return v.thoiGianTao; }).sort(function (a, b) { return b.thoiGianTao - a.thoiGianTao; }).slice(0, 6);
    $('ovRecent').innerHTML = rc.length ? rc.map(function (v) {
      var tt = v.trangThai === 'hoan_thanh' ? 'Hoàn tất' : (v.daNhan ? 'Đang chạy' : 'Chờ nhận');
      return '<li><strong>' + esc(v.cuThe || v.mangDichVu) + '</strong> ' + esc(v.tenKhach) + ' <span class="ov-tag">' + tt + '</span><em>' + ago(v.thoiGianTao) + '</em></li>';
    }).join('') : '<li>Chưa có đơn nào.</li>';

    var hs = Object.keys(D.h || {}).map(function (k) { return D.h[k]; }).sort(function (a, b) { return b.thoiGian - a.thoiGian; }).slice(0, 6), lim = Date.now() - 30 * 864e5, warn = '';
    var gp = {};
    Object.keys(D.h || {}).forEach(function (x) { var h = D.h[x]; if (h.muon && h.thoiGian > lim) { var g = gp[h.key] = gp[h.key] || { ten: h.ten, n: 0 }; g.n++; } });
    Object.keys(gp).forEach(function (k) {
      if (gp[k].n >= 3) warn += '<div class="ov-warn"><span>' + esc(gp[k].ten || k) + ' hủy muộn ' + gp[k].n + ' lần trong 30 ngày</span><button type="button" data-bl="' + esc(k) + '" data-ten="' + esc(gp[k].ten || k) + '">Đưa vào danh sách đen</button></div>';
    });
    $('ovHuy').innerHTML = warn + (hs.length ? '<ul class="ov-list">' + hs.map(function (h) {
      return '<li><strong>' + esc(h.ten) + '</strong> ' + esc(h.cuThe) + ' <span class="ov-tag">' + (h.muon ? 'Hủy muộn' : 'Hủy sớm') + '</span><span>' + esc(h.lyDo) + (h.ghiChu ? ': ' + esc(h.ghiChu) : '') + '</span><em>' + ago(h.thoiGian) + '</em></li>';
    }).join('') + '</ul>' : '<p class="hint" style="margin:0">Chưa có đơn nào bị hủy.</p>');
    $('ovSeason').innerHTML = [['mac_dinh', 'Mặc định'], ['auto', 'Tự động theo tháng'], ['xuan', 'Xuân'], ['ha', 'Hạ'], ['thu', 'Thu'], ['dong', 'Đông']].map(function (s) {
      return '<button type="button" class="' + (season === s[0] ? 'on' : '') + '" data-s="' + s[0] + '">' + s[1] + '</button>';
    }).join('');
  }
  $('ovHuy').addEventListener('click', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-bl');
    if (k && confirm('Đưa khách này vào danh sách đen? Họ sẽ không đặt được đơn mới.')) db.ref('blackListKhach/' + k).set({ ten: e.target.getAttribute('data-ten'), thoiGian: Date.now(), lyDo: 'Hủy muộn nhiều lần' });
  });
  $('ovSeason').addEventListener('click', function (e) { var s = e.target.getAttribute && e.target.getAttribute('data-s'); if (s) db.ref('caiDatPage/muaGiaoDien').set(s); });
  [['donHangSky', 'o'], ['feedbacks', 'f'], ['thanhVienSky', 'm'], ['danhSachBaoCao', 'r'], ['lichSuHuy', 'h']].forEach(function (p) { db.ref(p[0]).on('value', function (s) { D[p[1]] = s.val() || {}; render(); }); });
  db.ref('caiDatPage/muaGiaoDien').on('value', function (s) { season = s.val() || 'mac_dinh'; render(); });
  render();
})();

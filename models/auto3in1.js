// =================================================================
// GIAO DIEN DIEU KHIEN CHI TIET CHO DONG MAY: AUTO_3IN1_CAMGKH
// (May Do Tu Dong 3 trong 1: KH / Ca / Mg + Ho tro Master KH -> CaRx)
// =================================================================
window.MACCA_MODELS = window.MACCA_MODELS || {};

window.MACCA_MODELS.AUTO_3IN1_CAMGKH = {
  _ctx: null,
  _configLoaded: false,
  _lastTel: {},

  render(mountEl, ctx) {
    this._ctx = ctx;
    this._configLoaded = false;
    this._lastTel = {};

    mountEl.innerHTML = `
      <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px; margin:8px 0;">
        <div class="card center" style="margin:0; padding:10px 6px;">
          <div style="font-size:10px; color:#94a3b8; font-weight:700;">💧 KH</div>
          <div id="m3_kh_val" style="font-size:24px; font-weight:800; color:#38bdf8; margin:4px 0;">---</div>
          <div style="font-size:10px; color:#cbd5e1;">dKH</div>
        </div>
        <div class="card center" style="margin:0; padding:10px 6px;">
          <div style="font-size:10px; color:#94a3b8; font-weight:700;">🦴 CALCIUM</div>
          <div id="m3_ca_val" style="font-size:24px; font-weight:800; color:#34d399; margin:4px 0;">---</div>
          <div style="font-size:10px; color:#cbd5e1;">ppm</div>
        </div>
        <div class="card center" style="margin:0; padding:10px 6px;">
          <div style="font-size:10px; color:#94a3b8; font-weight:700;">⚡ MAGNESIUM</div>
          <div id="m3_mg_val" style="font-size:24px; font-weight:800; color:#c084fc; margin:4px 0;">---</div>
          <div style="font-size:10px; color:#cbd5e1;">ppm</div>
        </div>
      </div>

      <div class="card center" style="margin-top:8px;">
        <div style="display:flex; justify-content:space-between; font-size:11px; color:#94a3b8; margin-bottom:6px;">
          <span id="m3_time">🕰️ --:--</span>
          <span id="m3_fw_rssi">FW --- | Wi-Fi ---</span>
        </div>
        <div id="m3_status" class="badge badge-on" style="margin-bottom:10px;">Đang đồng bộ Cloud...</div>
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
          <button class="btn btn-primary" style="margin:0; padding:9px 4px; font-size:12px;" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'TEST_KH'}, '💧 Bắt đầu đo KH!')">💧 Đo KH</button>
          <button class="btn btn-green" style="margin:0; padding:9px 4px; font-size:12px;" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'TEST_CA'}, '🦴 Bắt đầu đo Ca!')">🦴 Đo Ca</button>
          <button class="btn btn-orange" style="margin:0; padding:9px 4px; font-size:12px;" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'TEST_MG'}, '⚡ Bắt đầu đo Mg!')">⚡ Đo Mg</button>
        </div>
        <button class="btn btn-primary" style="margin-top:8px;" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'TEST_ALL'}, '⚗️ Bắt đầu chạy đủ 3 chỉ số KH + Ca + Mg!')">⚗️ CHẠY ĐO CẢ 3 CHỈ SỐ (KH · Ca · Mg)</button>
      </div>

      <div class="tab-container">
        <button class="tab-btn active" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.switchTab('m3_tab_cfg', this)">🔧 Calib & Lịch</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.switchTab('m3_tab_ext', this)">🔗 Ngoại Vi</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.switchTab('m3_tab_fluid', this)">🧪 Bình</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.switchTab('m3_tab_his', this)">📜 Lịch Sử</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.switchTab('m3_tab_info', this)">ℹ️ Máy</button>
      </div>

      <div id="m3_tab_cfg" class="tab-content active">
        <div class="card">
          <div class="section-title">📅 HẸN GIỜ ĐO TỰ ĐỘNG</div>
          <div class="form-group"><label>Giờ đo KH hàng ngày:</label><input type="text" id="m3_sc_kh" placeholder="08:00, 20:00"></div>
          <div class="form-group"><label>Giờ đo Ca & Mg:</label><input type="text" id="m3_sc_camg" placeholder="09:00"></div>
          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.saveSched()">💾 LƯU LỊCH ĐO 3-IN-1</button>
        </div>
        <div class="card">
          <div class="section-title">⚖️ HIỆU CHUẨN THEO BỘ TEST CHUẨN</div>
          <div class="row"><span>KH thực (dKH):</span><div class="flex-manual"><input type="number" id="m3_cal_kh" step="0.05" style="width:70px;"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.calib('kh')">Calib KH</button></div></div>
          <div class="row"><span>Ca thực (ppm):</span><div class="flex-manual"><input type="number" id="m3_cal_ca" step="5" style="width:70px;"><button class="btn-ctrl" style="background:#10b981;" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.calib('ca')">Calib Ca</button></div></div>
          <div class="row"><span>Mg thực (ppm):</span><div class="flex-manual"><input type="number" id="m3_cal_mg" step="10" style="width:70px;"><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.calib('mg')">Calib Mg</button></div></div>
          <div class="form-group" style="margin-top:8px;"><label>Mục tiêu KH (dùng khi gửi Master sang CaRx):</label><input type="number" id="m3_tgt_kh" step="0.1" value="8.0"></div>
          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'SET_CONFIG', target_kh: parseFloat(document.getElementById('m3_tgt_kh').value)||8.0}, 'Đã lưu mục tiêu KH!')">💾 LƯU MỤC TIÊU</button>
        </div>
      </div>

      <div id="m3_tab_ext" class="tab-content">
        <div class="card">
          <div class="section-title">🔗 MASTER KH &rarr; LÒ CANXI / BƠM CHÂM</div>
          <div id="m3_ext_st" style="font-size:12px; color:#cbd5e1; margin-bottom:10px;">Chưa liên kết thiết bị ngoại vi.</div>
          <button class="btn btn-primary" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.scanPeers()">🔍 Quét tìm máy pH Controller / Bơm Dose</button>
          <div id="m3_ext_list" style="margin-top:8px;"></div>
          <div style="display:flex; gap:8px; margin-top:10px;">
            <button class="btn btn-green" style="margin:0; flex:1;" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'EXT_PUSH_NOW'}, '📤 Đã gửi chỉ số sang máy liên kết!')">📤 Gửi ngay</button>
            <button class="btn btn-red" style="margin:0; flex:1;" onclick="if(confirm('Ngắt liên kết ngoại vi?')) MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'EXT_UNLINK'}, 'Đã ngắt liên kết!')">🔌 Ngắt nối</button>
          </div>
        </div>
      </div>

      <div id="m3_tab_fluid" class="tab-content">
        <div class="card">
          <div class="section-title">🧪 THEO DÕI BÌNH THUỐC THỬ & THẢI</div>
          <div class="row"><span>Thuốc thử KH: <b id="m3_r_kh">--/-- ml</b></span><button class="btn btn-primary btn-sm" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'REFILL', type:'r_kh'}, 'Đã báo đầy thuốc thử KH')">Báo đầy</button></div>
          <div class="row"><span>Thuốc thử Ca: <b id="m3_r_ca">--/-- ml</b></span><button class="btn btn-primary btn-sm" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'REFILL', type:'r_ca'}, 'Đã báo đầy thuốc thử Ca')">Báo đầy</button></div>
          <div class="row"><span>Thuốc thử Mg: <b id="m3_r_mg">--/-- ml</b></span><button class="btn btn-primary btn-sm" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'REFILL', type:'r_mg'}, 'Đã báo đầy thuốc thử Mg')">Báo đầy</button></div>
          <div class="row"><span>Bình thải: <b id="m3_waste">--/-- ml</b></span><button class="btn btn-red btn-sm" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'REFILL', type:'waste'}, 'Đã báo đổ sạch bình thải')">Đã đổ</button></div>
        </div>
      </div>

      <div id="m3_tab_his" class="tab-content">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span class="section-title" style="margin:0;">📜 LỊCH SỬ ĐO KH · Ca · Mg</span>
            <button class="btn btn-ghost btn-sm" onclick="if(confirm('Xóa lịch sử 3-in-1?')) MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'CLEAR_HISTORY'}, 'Đã xóa lịch sử!')">Xóa hết</button>
          </div>
          <div class="scroll-table">
            <table>
              <thead><tr><th>Thời Gian</th><th>KH</th><th>Ca</th><th>Mg</th></tr></thead>
              <tbody id="m3_his_rows"><tr><td colspan="4">Chưa có dữ liệu</td></tr></tbody>
            </table>
          </div>
        </div>
      </div>

      <div id="m3_tab_info" class="tab-content">
        <div class="card">
          <div class="section-title">ℹ️ THÔNG TIN THIẾT BỊ</div>
          <div class="row"><span>Mã định danh</span><b style="font-family:monospace; color:#38bdf8;">${ctx.devId}</b></div>
          <div class="row"><span>Dòng máy</span><b>${ctx.model}</b></div>
          <div class="row"><span>Phiên bản Firmware</span><b id="m3_info_fw">---</b></div>
          <div class="row"><span>Mạng Wi-Fi / IP Local</span><b id="m3_info_net">---</b></div>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'SHOW_QR'}, 'Đã bật mã QR trên OLED (45s)')">📱 Hiện lại mã QR trên OLED (45s)</button>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'SYNC_TIME', epoch: Math.floor(Date.now()/1000)}, 'Đã đồng bộ giờ')">🕰️ Đồng bộ giờ từ điện thoại</button>
          <button class="btn btn-ghost" onclick="if(confirm('Khởi động lại máy 3-in-1?')) MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'REBOOT'}, 'Đang khởi động lại...')">🔄 Khởi động lại từ xa</button>
          ${ctx.isAdminSupport ? '' : `<button class="btn btn-red" style="margin-top:12px;" onclick="window._maccaCtx.unlinkDevice()">🗑 Gỡ máy khỏi tài khoản này</button>`}
        </div>
      </div>
    `;
  },

  switchTab(tabId, btn) {
    document.querySelectorAll('#model_mount .tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('#model_mount .tab-btn').forEach(b => b.classList.remove('active'));
    const el = document.getElementById(tabId);
    if (el) el.classList.add('active');
    if (btn) btn.classList.add('active');
  },

  cmd(p, msg) { if (this._ctx) this._ctx.sendCmd(p, msg); },

  onInfo(d) {
    const fw = document.getElementById('m3_fw_rssi');
    if (fw) fw.innerText = `FW v${d.fw_version || '1.0.0'} | Wi-Fi ${d.rssi || '--'} dBm`;
    const iFw = document.getElementById('m3_info_fw');
    const iNet = document.getElementById('m3_info_net');
    if (iFw) iFw.innerText = 'v' + (d.fw_version || '1.0.0');
    if (iNet) iNet.innerText = (d.ip || '---') + ` (${d.rssi || '--'} dBm)`;
  },

  onTelemetry(d) {
    this._lastTel = d || {};
    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    setT('m3_kh_val', (typeof d.kh === 'number' && d.kh >= 0) ? d.kh.toFixed(2) : '---');
    setT('m3_ca_val', (typeof d.ca === 'number' && d.ca >= 0) ? d.ca.toFixed(0) : '---');
    setT('m3_mg_val', (typeof d.mg === 'number' && d.mg >= 0) ? d.mg.toFixed(0) : '---');
    setT('m3_time', '🕰️ ' + (d.time || '--:--'));
    setT('m3_status', d.status || 'Sẵn sàng');
    setT('m3_r_kh', `${(d.r_kh_rem||0).toFixed(0)}/${(d.r_kh_max||100).toFixed(0)} ml`);
    setT('m3_r_ca', `${(d.r_ca_rem||0).toFixed(0)}/${(d.r_ca_max||100).toFixed(0)} ml`);
    setT('m3_r_mg', `${(d.r_mg_rem||0).toFixed(0)}/${(d.r_mg_max||100).toFixed(0)} ml`);
    setT('m3_waste', `${(d.waste_rem||0).toFixed(0)}/${(d.waste_max||2000).toFixed(0)} ml`);
    setT('m3_ext_st', d.ext_linked ? `🟢 Đang liên kết Master → ${d.ext_name || d.ext_id} (${d.ext_push_st || 'OK'})` : '⚪ Chưa liên kết thiết bị ngoại vi.');
  },

  onConfig(d) {
    if (this._configLoaded && document.activeElement && document.activeElement.tagName === 'INPUT') return;
    this._configLoaded = true;
    const setV = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
    setV('m3_sc_kh', d.sched_kh || '');
    setV('m3_sc_camg', d.sched_camg || '');
    setV('m3_tgt_kh', d.target_kh);
  },

  onHistory(data) {
    const tb = document.getElementById('m3_his_rows');
    if (!tb) return;
    if (!data || !data.length) { tb.innerHTML = '<tr><td colspan="4">Chưa có dữ liệu</td></tr>'; return; }
    let html = '';
    for (let i = data.length - 1; i >= 0; i--) {
      const it = data[i];
      html += `<tr><td style="font-size:11px;">${it.time || '-'}</td><td style="color:#38bdf8;font-weight:700;">${it.kh>=0?Number(it.kh).toFixed(2):'-'}</td><td style="color:#34d399;">${it.ca>=0?Number(it.ca).toFixed(0):'-'}</td><td style="color:#c084fc;">${it.mg>=0?Number(it.mg).toFixed(0):'-'}</td></tr>`;
    }
    tb.innerHTML = html;
  },

  saveSched() {
    this.cmd({
      action: 'SET_SCHED',
      sched_kh: document.getElementById('m3_sc_kh').value.trim(),
      sched_camg: document.getElementById('m3_sc_camg').value.trim()
    }, '💾 Đã lưu lịch đo 3-in-1!');
  },
  calib(param) {
    const v = parseFloat(document.getElementById('m3_cal_' + param).value);
    if (isNaN(v) || v <= 0) return alert('Nhập giá trị đo chuẩn hợp lệ!');
    this.cmd({ action: 'CALIB_REAL', param, val: v }, `🎯 Đã gửi lệnh hiệu chuẩn ${param.toUpperCase()} = ${v}!`);
  },
  async scanPeers() {
    const box = document.getElementById('m3_ext_list');
    if (!box || !this._ctx || !this._ctx.db) return;
    box.innerHTML = '<div style="font-size:12px;color:#94a3b8;">Đang quét...</div>';
    const path = this._ctx.isAdminSupport ? 'devices' : `users/${this._ctx.uid}/devices`;
    const snap = await this._ctx.db.ref(path).once('value');
    const obj = snap.val() || {};
    const ids = Object.keys(obj).filter(id => id !== this._ctx.devId);
    if (!ids.length) { box.innerHTML = '<div style="font-size:12px;color:#94a3b8;">Chưa có thiết bị khác.</div>'; return; }
    let html = '';
    for (const id of ids) {
      const iSnap = await this._ctx.db.ref(`devices/${id}/info`).once('value').catch(()=>null);
      const info = (iSnap && iSnap.val()) || {};
      const model = info.model || (obj[id] && obj[id].model) || 'EXTERNAL';
      const nm = (obj[id] && obj[id].nickname) || `${model} (${id.slice(-4)})`;
      html += `<div class="row"><div><b>${nm}</b><div style="font-size:10px;color:#94a3b8;">${id} • ${info.ip||''}</div></div><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'EXT_LINK',dev_id:'${id}',dev_name:'${nm.replace(/'/g,"")}',dev_model:'${model}',dev_ip:'${info.ip||''}'},'🔗 Đã liên kết ${nm}!')">Chọn</button></div>`;
    }
    box.innerHTML = html;
  }
};

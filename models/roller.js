// =================================================================
// GIAO DIEN DIEU KHIEN CHI TIET CHO DONG MAY: AUTO_ROLLER_S3 (v1.1)
// Khop 100% thong so vat ly Loc Cuon S3: cm, RPM, duong kinh truc, do day giay
// =================================================================
window.MACCA_MODELS = window.MACCA_MODELS || {};

window.MACCA_MODELS.AUTO_ROLLER_S3 = {
  _ctx: null,
  _configLoaded: false,
  _paused: false,

  render(mountEl, ctx) {
    this._ctx = ctx;
    this._configLoaded = false;
    this._paused = false;

    mountEl.innerHTML = `
      <div class="card center">
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; color:#94a3b8; margin-bottom:6px;">
          <span id="rl_time">🕰️ --:--</span>
          <span id="rl_fw_rssi">FW --- | Wi-Fi ---</span>
        </div>
        <div id="rl_status" class="badge badge-on" style="margin-bottom:8px;">Đang đồng bộ Cloud...</div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin:6px 0 10px 0;">
          <div style="background:#0f172a; border:1px solid var(--border); border-radius:10px; padding:10px;">
            <div style="font-size:11px; color:#94a3b8;">🧻 Cuộn giấy còn</div>
            <div id="rl_pct" style="font-size:32px; font-weight:800; color:#38bdf8;">---%</div>
            <div id="rl_meter" style="font-size:11px; color:#cbd5e1;">Đã cuộn: -- / -- cm</div>
          </div>
          <div style="background:#0f172a; border:1px solid var(--border); border-radius:10px; padding:10px;">
            <div style="font-size:11px; color:#94a3b8;">🌊 Phao & Hôm nay</div>
            <div id="rl_float" style="font-size:17px; font-weight:800; color:#34d399; margin:8px 0 4px 0;">---</div>
            <div style="font-size:11px; color:#cbd5e1;">Hôm nay: <b id="rl_runs" style="color:#f59e0b;">0</b> lần (<span id="rl_td_cm">0</span> cm)</div>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; font-size:11px; color:#94a3b8; margin-bottom:6px; padding:0 4px;">
          <span>ĐK cuộn: <b id="rl_dia" style="color:#38bdf8;">--</b> cm</span>
          <span>Tốc độ kéo: <b id="rl_spd" style="color:#f59e0b;">--</b> cm/s</span>
          <span>Ước tính: <b id="rl_est" style="color:#34d399;">--</b> ngày</span>
        </div>

        <div class="progress-wrap" style="height:10px; margin-bottom:10px;">
          <div id="rl_bar" class="progress-bar" style="width:0%;"></div>
        </div>

        <div id="rl_jam_banner" class="alert-banner hidden">
          🚨 KHÓA AN TOÀN: Cuộn giấy còn &le; 5%! Hãy thay cuộn mới rồi bấm Reset cuộn mới.
        </div>

        <div style="display:flex; gap:8px;">
          <button class="btn btn-primary" style="margin:0; flex:1;" onclick="MACCA_MODELS.AUTO_ROLLER_S3.rollManual()">🧻 Cuộn tay ngay</button>
          <button id="rl_feed_btn" class="btn btn-orange" style="margin:0; flex:1;" onclick="MACCA_MODELS.AUTO_ROLLER_S3.toggleFeedPause()">🐟 Nghỉ cho ăn</button>
        </div>
      </div>

      <div class="tab-container">
        <button class="tab-btn active" onclick="MACCA_MODELS.AUTO_ROLLER_S3.switchTab('rl_tab_ctrl', this)">⚙️ Điều Khiển</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_ROLLER_S3.switchTab('rl_tab_cfg', this)">🔧 Thông Số</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_ROLLER_S3.switchTab('rl_tab_his', this)">📜 Lịch Sử</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_ROLLER_S3.switchTab('rl_tab_info', this)">ℹ️ Máy</button>
      </div>

      <div id="rl_tab_ctrl" class="tab-content active">
        <div class="card">
          <div class="section-title">🧻 THAO TÁC CUỘN & THAY CUỘN BÔNG</div>
          <div class="verify-box">
            <div>
              <div style="font-size:13px; font-weight:700;">🤖 Tự động cuộn theo cảm biến phao</div>
              <div style="font-size:11px; color:#94a3b8;">Tắt khi vệ sinh lọc sump hoặc bảo trì máy</div>
            </div>
            <label class="switch" style="margin:0;">
              <input type="checkbox" id="rl_auto_en" checked onchange="MACCA_MODELS.AUTO_ROLLER_S3.cmd({action:'SET_CONFIG', auto_enabled:this.checked}, this.checked ? 'Đã BẬT tự động cuộn' : 'Đã TẮT tự động cuộn')">
              <span class="slider"></span>
            </label>
          </div>

          <div class="row">
            <span style="font-size:13px; font-weight:700;">Cuộn thủ công (giây):</span>
            <div class="flex-manual">
              <input type="number" id="rl_manual_sec" value="5" min="1" max="30"> <span style="font-size:11px;">s</span>
              <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_ROLLER_S3.rollManual()">CUỘN</button>
            </div>
          </div>

          <div class="row">
            <span style="font-size:13px; font-weight:700;">Tạm dừng khi cho ăn (phút):</span>
            <div class="flex-manual">
              <input type="number" id="rl_pause_min" value="15" min="1" max="180"> <span style="font-size:11px;">p</span>
              <button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_ROLLER_S3.pauseFeedNow()">TẠM DỪNG</button>
            </div>
          </div>

          <button class="btn btn-green" style="margin-top:10px;" onclick="if(confirm('Xác nhận đã lắp cuộn giấy MỚI 100%? Bộ đếm sẽ về 0 cm và đường kính về trục trần.')) MACCA_MODELS.AUTO_ROLLER_S3.cmd({action:'RESET_ROLL'}, '✅ Đã reset cuộn giấy mới 100%!')">🆕 BÁO ĐÃ THAY CUỘN GIẤY MỚI (0 CM)</button>
        </div>
      </div>

      <div id="rl_tab_cfg" class="tab-content">
        <div class="card">
          <div class="section-title">🔧 THÔNG SỐ VẬT LÝ CUỘN GIẤY & MOTOR</div>
          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>Chiều dài cuộn mới (cm):</label><input type="number" id="rl_total_cm" step="10" value="2500"></div>
            <div class="form-group" style="flex:1;"><label>Thời gian 1 lần cuộn (giây):</label><input type="number" id="rl_step_s" step="1" value="5"></div>
          </div>
          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>Tốc độ Motor (RPM):</label><input type="number" id="rl_rpm" step="0.5" value="16.0"></div>
            <div class="form-group" style="flex:1;"><label>ĐK trục trần (cm):</label><input type="number" id="rl_core_dia" step="0.1" value="4.6"></div>
          </div>
          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>Độ dày 1 lớp giấy (mm):</label><input type="number" id="rl_thick_mm" step="0.01" value="0.55"></div>
            <div class="form-group" style="flex:1;"><label>Chống sóng phao (giây):</label><input type="number" id="rl_delay_s" step="0.5" value="1.5"></div>
          </div>
          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>Cảnh báo sắp hết (%):</label><input type="number" id="rl_low_pct" step="1" value="10"></div>
            <div class="form-group" style="flex:1;"><label>Nghỉ cho ăn mặc định (p):</label><input type="number" id="rl_def_pause" step="5" value="15"></div>
          </div>
          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_ROLLER_S3.saveConfig()">💾 LƯU THÔNG SỐ LỌC CUỘN</button>
        </div>
      </div>

      <div id="rl_tab_his" class="tab-content">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span class="section-title" style="margin:0;">📊 LỊCH SỬ TIÊU HAO GIẤY THEO NGÀY</span>
            <button class="btn btn-ghost btn-sm" onclick="if(confirm('Xóa lịch sử lọc cuộn?')) MACCA_MODELS.AUTO_ROLLER_S3.cmd({action:'CLEAR_HISTORY'}, 'Đã xóa lịch sử!')">Xóa hết</button>
          </div>
          <div class="scroll-table">
            <table>
              <thead><tr><th>Ngày</th><th>Số lần cuộn</th><th>Đã dùng</th></tr></thead>
              <tbody id="rl_his_rows"><tr><td colspan="3">Chưa có dữ liệu</td></tr></tbody>
            </table>
          </div>
        </div>
      </div>

      <div id="rl_tab_info" class="tab-content">
        <div class="card">
          <div class="section-title">ℹ️ THÔNG TIN THIẾT BỊ</div>
          <div class="row"><span>Mã định danh</span><b style="font-family:monospace; color:#38bdf8;">${ctx.devId}</b></div>
          <div class="row"><span>Dòng máy</span><b>${ctx.model}</b></div>
          <div class="row"><span>Phiên bản Firmware</span><b id="rl_info_fw">---</b></div>
          <div class="row"><span>Mạng Wi-Fi / IP Local</span><b id="rl_info_net">---</b></div>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.AUTO_ROLLER_S3.cmd({action:'SHOW_QR'}, 'Đã bật mã QR trên OLED (45s)')">📱 Hiện lại mã QR trên OLED (45s)</button>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.AUTO_ROLLER_S3.cmd({action:'SYNC_TIME', epoch: Math.floor(Date.now()/1000)}, 'Đã đồng bộ giờ')">🕰️ Đồng bộ giờ từ điện thoại</button>
          <button class="btn btn-ghost" onclick="if(confirm('Khởi động lại máy lọc cuộn?')) MACCA_MODELS.AUTO_ROLLER_S3.cmd({action:'REBOOT'}, 'Đang khởi động lại...')">🔄 Khởi động lại từ xa</button>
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
    const fw = document.getElementById('rl_fw_rssi');
    if (fw) fw.innerText = `FW v${d.fw_version || '1.0.0'} | Wi-Fi ${d.rssi || '--'} dBm`;
    const iFw = document.getElementById('rl_info_fw');
    const iNet = document.getElementById('rl_info_net');
    if (iFw) iFw.innerText = 'v' + (d.fw_version || '1.0.0');
    if (iNet) iNet.innerText = (d.ip || '---') + ` (${d.rssi || '--'} dBm)`;
  },

  onTelemetry(d) {
    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    const pct = Number(d.roll_remain_pct ?? 100);
    setT('rl_time', '🕰️ ' + (d.time || '--:--'));
    setT('rl_status', d.status || 'Sẵn sàng');
    setT('rl_pct', pct.toFixed(0) + '%');
    const uCm = (d.used_cm !== undefined) ? Number(d.used_cm) : (Number(d.used_m || 0) * 100);
    const tCm = (d.total_cm !== undefined) ? Number(d.total_cm) : (Number(d.roll_len_m || 25) * 100);
    setT('rl_meter', `Đã cuộn: ${uCm.toFixed(1)} / ${tCm.toFixed(0)} cm`);
    setT('rl_runs', String(d.runs_today ?? 0));
    setT('rl_td_cm', Number(d.used_today_cm || 0).toFixed(0));
    setT('rl_dia', d.curr_dia !== undefined ? Number(d.curr_dia).toFixed(2) : '--');
    setT('rl_spd', d.curr_speed !== undefined ? Number(d.curr_speed).toFixed(2) : '--');
    setT('rl_est', (d.est_days > 0) ? String(Math.round(d.est_days)) : '--');

    const fl = document.getElementById('rl_float');
    if (fl) {
      if (d.motor_run) { fl.innerText = '🔄 ĐANG CUỘN'; fl.style.color = '#38bdf8'; }
      else if (d.float_wait) { fl.innerText = '⚠️ CHỜ PHAO NỔI'; fl.style.color = '#f59e0b'; }
      else if (d.float_high) { fl.innerText = '⬆️ PHAO CHÌM'; fl.style.color = '#f59e0b'; }
      else { fl.innerText = '✅ BÌNH THƯỜNG'; fl.style.color = '#34d399'; }
    }
    const bar = document.getElementById('rl_bar');
    if (bar) {
      bar.style.width = Math.min(100, Math.max(0, pct)) + '%';
      bar.style.background = pct <= 10 ? '#ef4444' : (pct <= 30 ? '#f59e0b' : '#0ea5e9');
    }
    const jam = document.getElementById('rl_jam_banner');
    if (jam) jam.classList.toggle('hidden', !d.is_jam);

    const fBtn = document.getElementById('rl_feed_btn');
    if (fBtn) {
      this._paused = (d.pause_rem_s > 0);
      fBtn.innerText = this._paused ? `▶️ Chạy lại (${Math.ceil(d.pause_rem_s/60)}p)` : '🐟 Nghỉ cho ăn';
      fBtn.className = this._paused ? 'btn btn-green' : 'btn btn-orange';
    }
    const aChk = document.getElementById('rl_auto_en');
    if (aChk && document.activeElement !== aChk && d.auto_enabled !== undefined) aChk.checked = !!d.auto_enabled;
  },

  onConfig(d) {
    if (this._configLoaded && document.activeElement && document.activeElement.tagName === 'INPUT') return;
    this._configLoaded = true;
    const setV = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
    setV('rl_total_cm', d.total_cm !== undefined ? d.total_cm : (d.roll_len_m ? d.roll_len_m * 100 : 2500));
    setV('rl_step_s', d.roll_step_s);
    setV('rl_manual_sec', d.roll_step_s);
    setV('rl_rpm', d.motor_rpm);
    setV('rl_core_dia', d.core_dia);
    setV('rl_thick_mm', d.thick_mm);
    setV('rl_delay_s', d.float_delay_s);
    setV('rl_low_pct', d.alert_low_pct);
    setV('rl_def_pause', d.feed_pause_min);
    setV('rl_pause_min', d.feed_pause_min);
    const aChk = document.getElementById('rl_auto_en');
    if (aChk && d.auto_enabled !== undefined) aChk.checked = !!d.auto_enabled;
  },

  onHistory(data) {
    const tb = document.getElementById('rl_his_rows');
    if (!tb) return;
    if (!data || !data.length) { tb.innerHTML = '<tr><td colspan="3">Chưa có dữ liệu</td></tr>'; return; }
    let html = '';
    for (let i = data.length - 1; i >= 0; i--) {
      const it = data[i];
      const cmStr = (it.used_cm !== undefined) ? `${Number(it.used_cm).toFixed(1)} cm` : `${Number(it.used_m || 0).toFixed(2)} m`;
      html += `<tr><td style="font-size:11px;">${it.date || it.time || '-'}</td><td><b>${it.runs || 0}</b></td><td style="color:#38bdf8;">${cmStr}</td></tr>`;
    }
    tb.innerHTML = html;
  },

  rollManual() {
    const sec = parseInt(document.getElementById('rl_manual_sec')?.value) || 5;
    this.cmd({ action: 'ROLL_FWD', sec }, `🧻 Đang cuộn thủ công ${sec} giây...`);
  },
  pauseFeedNow() {
    const min = parseInt(document.getElementById('rl_pause_min')?.value) || 15;
    this.cmd({ action: 'PAUSE_FEED', min }, `🐟 Đã tạm dừng lọc cuộn ${min} phút để cho ăn!`);
  },
  toggleFeedPause() {
    if (this._paused) this.cmd({ action: 'RESUME_FEED' }, '▶️ Đã bật lại lọc cuộn!');
    else this.pauseFeedNow();
  },
  saveConfig() {
    const num = (id) => parseFloat(document.getElementById(id).value);
    this.cmd({
      action: 'SET_CONFIG',
      auto_enabled: !!document.getElementById('rl_auto_en').checked,
      total_cm: num('rl_total_cm'),
      roll_step_s: parseInt(document.getElementById('rl_step_s').value) || 5,
      motor_rpm: num('rl_rpm'),
      core_dia: num('rl_core_dia'),
      thick_mm: num('rl_thick_mm'),
      float_delay_s: num('rl_delay_s'),
      alert_low_pct: parseInt(document.getElementById('rl_low_pct').value) || 10,
      feed_pause_min: parseInt(document.getElementById('rl_def_pause').value) || 15
    }, '💾 Đã lưu toàn bộ thông số lọc cuộn!');
  }
};

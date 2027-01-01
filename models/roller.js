// =================================================================
// GIAO DIEN DIEU KHIEN CHI TIET CHO DONG MAY: AUTO_ROLLER_S3
// (Loc Cuon Bong Tu Dong - Fleece Roller Filter)
// =================================================================
window.MACCA_MODELS = window.MACCA_MODELS || {};

window.MACCA_MODELS.AUTO_ROLLER_S3 = {
  _ctx: null,
  _configLoaded: false,

  render(mountEl, ctx) {
    this._ctx = ctx;
    this._configLoaded = false;

    mountEl.innerHTML = `
      <div class="card center">
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; color:#94a3b8; margin-bottom:6px;">
          <span id="rl_time">🕰️ --:--</span>
          <span id="rl_fw_rssi">FW --- | Wi-Fi ---</span>
        </div>
        <div id="rl_status" class="badge badge-on" style="margin-bottom:8px;">Đang đồng bộ Cloud...</div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin:6px 0 10px 0;">
          <div style="background:#0f172a; border:1px solid var(--border); border-radius:10px; padding:10px;">
            <div style="font-size:11px; color:#94a3b8;">🧻 Cuộn bông còn</div>
            <div id="rl_pct" style="font-size:32px; font-weight:800; color:#38bdf8;">---%</div>
            <div id="rl_meter" style="font-size:11px; color:#cbd5e1;">Đã dùng: -- / -- m</div>
          </div>
          <div style="background:#0f172a; border:1px solid var(--border); border-radius:10px; padding:10px;">
            <div style="font-size:11px; color:#94a3b8;">🌊 Phao & Hôm nay</div>
            <div id="rl_float" style="font-size:18px; font-weight:800; color:#34d399; margin:8px 0 4px 0;">---</div>
            <div style="font-size:11px; color:#cbd5e1;">Cuộn: <b id="rl_runs" style="color:#f59e0b;">0</b> lần • ~<b id="rl_est">--</b> ngày</div>
          </div>
        </div>

        <div class="progress-wrap" style="height:10px; margin-bottom:10px;">
          <div id="rl_bar" class="progress-bar" style="width:0%;"></div>
        </div>

        <div id="rl_jam_banner" class="alert-banner hidden">
          🚨 CẢNH BÁO: KẸT CUỘN BÔNG HOẶC CUỘN QUÁ THỜI GIAN AN TOÀN!
        </div>

        <div style="display:flex; gap:8px;">
          <button class="btn btn-primary" style="margin:0; flex:1;" onclick="MACCA_MODELS.AUTO_ROLLER_S3.rollManual()">🧻 Cuộn tay ngay</button>
          <button id="rl_feed_btn" class="btn btn-orange" style="margin:0; flex:1;" onclick="MACCA_MODELS.AUTO_ROLLER_S3.toggleFeedPause()">🐟 Nghỉ cho ăn</button>
        </div>
      </div>

      <div class="tab-container">
        <button class="tab-btn active" onclick="MACCA_MODELS.AUTO_ROLLER_S3.switchTab('rl_tab_ctrl', this)">⚙️ Điều Khiển</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_ROLLER_S3.switchTab('rl_tab_cfg', this)">🔧 Cài Đặt</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_ROLLER_S3.switchTab('rl_tab_his', this)">📜 Lịch Sử</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_ROLLER_S3.switchTab('rl_tab_info', this)">ℹ️ Máy</button>
      </div>

      <div id="rl_tab_ctrl" class="tab-content active">
        <div class="card">
          <div class="section-title">🧻 THAO TÁC CUỘN & THAY CUỘN BÔNG</div>
          <div class="verify-box">
            <div>
              <div style="font-size:13px; font-weight:700;">🤖 Tự động cuộn theo cảm biến phao</div>
              <div style="font-size:11px; color:#94a3b8;">Tắt khi bảo trì lọc sump hoặc vệ sinh thân máy</div>
            </div>
            <label class="switch" style="margin:0;">
              <input type="checkbox" id="rl_auto_en" checked onchange="MACCA_MODELS.AUTO_ROLLER_S3.cmd({action:'SET_CONFIG', auto_enabled:this.checked}, this.checked ? 'Đã BẬT tự động cuộn' : 'Đã TẮT tự động cuộn')">
              <span class="slider"></span>
            </label>
          </div>

          <div class="row">
            <span style="font-size:13px; font-weight:700;">Cuộn thủ công (giây):</span>
            <div class="flex-manual">
              <input type="number" id="rl_manual_sec" value="4" min="1" max="30"> <span style="font-size:11px;">s</span>
              <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_ROLLER_S3.rollManual()">CUỘN</button>
            </div>
          </div>

          <div class="row">
            <span style="font-size:13px; font-weight:700;">Tạm dừng khi cho ăn (phút):</span>
            <div class="flex-manual">
              <input type="number" id="rl_pause_min" value="15" min="1" max="120"> <span style="font-size:11px;">p</span>
              <button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_ROLLER_S3.pauseFeedNow()">TẠM DỪNG</button>
            </div>
          </div>

          <button class="btn btn-green" style="margin-top:10px;" onclick="if(confirm('Xác nhận đã lắp cuộn bông MỚI 100%? Bộ đếm mét sẽ đưa về 0.')) MACCA_MODELS.AUTO_ROLLER_S3.cmd({action:'RESET_ROLL'}, '✅ Đã reset cuộn bông mới 100%!')">🆕 BÁO ĐÃ THAY CUỘN BÔNG MỚI (100%)</button>
        </div>
      </div>

      <div id="rl_tab_cfg" class="tab-content">
        <div class="card">
          <div class="section-title">🔧 THÔNG SỐ CUỘN BÔNG & BẢO VỆ CHỐNG KẸT</div>
          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>Tổng chiều dài cuộn (mét):</label><input type="number" id="rl_len_m" step="1" value="25"></div>
            <div class="form-group" style="flex:1;"><label>Tốc độ kéo (cm / giây):</label><input type="number" id="rl_cm_sec" step="0.1" value="2.5"></div>
          </div>
          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>Độ trễ phao chống sóng (giây):</label><input type="number" id="rl_delay_s" step="1" value="5"></div>
            <div class="form-group" style="flex:1;"><label>Thời gian cuộn mỗi nhịp (giây):</label><input type="number" id="rl_step_s" step="1" value="3"></div>
          </div>
          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>Giới hạn cuộn liên tục chống kẹt (s):</label><input type="number" id="rl_max_run_s" step="1" value="15"></div>
            <div class="form-group" style="flex:1;"><label>Cảnh báo sắp hết cuộn (%):</label><input type="number" id="rl_low_pct" step="5" value="15"></div>
          </div>
          <div class="form-group"><label>Giới hạn số lần cuộn tối đa/ngày (bảo vệ kẹt phao):</label><input type="number" id="rl_max_runs" step="5" value="80"></div>
          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_ROLLER_S3.saveConfig()">💾 LƯU CẤU HÌNH LỌC CUỘN</button>
        </div>
      </div>

      <div id="rl_tab_his" class="tab-content">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span class="section-title" style="margin:0;">📊 LỊCH SỬ TIÊU HAO BÔNG THEO NGÀY</span>
            <button class="btn btn-ghost btn-sm" onclick="if(confirm('Xóa lịch sử lọc cuộn?')) MACCA_MODELS.AUTO_ROLLER_S3.cmd({action:'CLEAR_HISTORY'}, 'Đã xóa lịch sử!')">Xóa hết</button>
          </div>
          <div class="scroll-table">
            <table>
              <thead><tr><th>Ngày</th><th>Số lần cuộn</th><th>Bông đã dùng (m)</th></tr></thead>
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
    setT('rl_status', d.status || 'Đang trực phao');
    setT('rl_pct', pct.toFixed(0) + '%');
    setT('rl_meter', `Đã dùng: ${Number(d.used_m || 0).toFixed(2)} / ${Number(d.roll_len_m || 25).toFixed(0)} m`);
    setT('rl_runs', String(d.runs_today ?? d.motor_runs_today ?? 0));
    setT('rl_est', (d.est_days > 0) ? String(Math.round(d.est_days)) : '--');

    const fl = document.getElementById('rl_float');
    if (fl) {
      fl.innerText = d.float_high ? '⬆️ MỰC CAO' : '✅ BÌNH THƯỜNG';
      fl.style.color = d.float_high ? '#f59e0b' : '#34d399';
    }
    const bar = document.getElementById('rl_bar');
    if (bar) {
      bar.style.width = Math.min(100, Math.max(0, pct)) + '%';
      bar.style.background = pct <= 15 ? '#ef4444' : (pct <= 35 ? '#f59e0b' : '#0ea5e9');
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
    setV('rl_len_m', d.roll_len_m);
    setV('rl_cm_sec', d.cm_per_sec);
    setV('rl_delay_s', d.float_delay_s);
    setV('rl_step_s', d.roll_step_s);
    setV('rl_max_run_s', d.max_run_s);
    setV('rl_low_pct', d.alert_low_pct);
    setV('rl_max_runs', d.daily_limit_runs);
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
      html += `<tr><td>${it.date || it.time || '-'}</td><td><b>${it.runs || 0}</b></td><td style="color:#38bdf8;">${Number(it.used_m || 0).toFixed(2)} m</td></tr>`;
    }
    tb.innerHTML = html;
  },

  rollManual() {
    const sec = parseInt(document.getElementById('rl_manual_sec')?.value) || 4;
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
      roll_len_m: num('rl_len_m'),
      cm_per_sec: num('rl_cm_sec'),
      float_delay_s: parseInt(document.getElementById('rl_delay_s').value) || 5,
      roll_step_s: parseInt(document.getElementById('rl_step_s').value) || 3,
      max_run_s: parseInt(document.getElementById('rl_max_run_s').value) || 15,
      alert_low_pct: parseInt(document.getElementById('rl_low_pct').value) || 15,
      daily_limit_runs: parseInt(document.getElementById('rl_max_runs').value) || 80,
      feed_pause_min: parseInt(document.getElementById('rl_pause_min').value) || 15
    }, '💾 Đã lưu cấu hình lọc cuộn!');
  }
};

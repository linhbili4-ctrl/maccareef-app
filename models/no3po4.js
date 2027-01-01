// =================================================================
// GIAO DIEN DIEU KHIEN CHI TIET CHO DONG MAY: AUTO_NO3_PO4
// (May Do Quang Hoc NO3 & PO4 AS7341 - Hien thi PO4 2 so thap phan)
// =================================================================
window.MACCA_MODELS = window.MACCA_MODELS || {};

window.MACCA_MODELS.AUTO_NO3_PO4 = {
  _ctx: null,
  _configLoaded: false,

  render(mountEl, ctx) {
    this._ctx = ctx;
    this._configLoaded = false;

    mountEl.innerHTML = `
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin:8px 0;">
        <div class="card center" style="margin:0; padding:12px 10px;">
          <div style="font-size:11px; color:#94a3b8; font-weight:700;">🧪 NITRATE (NO3)</div>
          <div id="np_no3_val" style="font-size:32px; font-weight:800; color:#f59e0b; margin:4px 0;">---</div>
          <div style="font-size:11px; color:#cbd5e1;">ppm • <span id="np_no3_t">--:--</span></div>
        </div>
        <div class="card center" style="margin:0; padding:12px 10px;">
          <div style="font-size:11px; color:#94a3b8; font-weight:700;">🔬 PHOSPHATE (PO4)</div>
          <div id="np_po4_val" style="font-size:32px; font-weight:800; color:#38bdf8; margin:4px 0;">---</div>
          <div style="font-size:11px; color:#cbd5e1;">ppm • <span id="np_po4_t">--:--</span></div>
        </div>
      </div>

      <div class="card center" style="margin-top:8px;">
        <div style="display:flex; justify-content:space-between; font-size:11px; color:#94a3b8; margin-bottom:6px;">
          <span id="np_time">🕰️ --:--</span>
          <span id="np_fw_rssi">FW --- | Wi-Fi ---</span>
        </div>
        <div id="np_status" class="badge badge-on" style="margin-bottom:10px;">Đang đồng bộ Cloud...</div>
        <div style="display:flex; gap:6px;">
          <button class="btn btn-orange" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'TEST_NO3'}, '🧪 Đã kích hoạt đo NO3!')">🧪 Test NO3</button>
          <button class="btn btn-primary" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'TEST_PO4'}, '🔬 Đã kích hoạt đo PO4!')">🔬 Test PO4</button>
        </div>
        <button class="btn btn-green" style="margin-top:8px;" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'TEST_ALL'}, '⚡ Đã kích hoạt đo cả NO3 & PO4!')">⚡ CHẠY ĐO TẤT CẢ (NO3 + PO4)</button>
      </div>

      <div class="tab-container">
        <button class="tab-btn active" onclick="MACCA_MODELS.AUTO_NO3_PO4.switchTab('np_tab_ctrl', this)">⚙️ Control</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_NO3_PO4.switchTab('np_tab_cfg', this)">🔧 Calib & Lịch</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_NO3_PO4.switchTab('np_tab_fluid', this)">🧪 Bình</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_NO3_PO4.switchTab('np_tab_his', this)">📜 Lịch Sử</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_NO3_PO4.switchTab('np_tab_info', this)">ℹ️ Máy</button>
      </div>

      <div id="np_tab_ctrl" class="tab-content active">
        <div class="card">
          <div class="section-title">⚙️ TEST NHANH BƠM & KHUẤY TỪ (THỦ CÔNG)</div>
          <div class="row"><span>Bơm Mẫu / Tráng:</span><div class="flex-manual"><input type="number" id="np_sec_1" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump(1,'FWD')">HÚT</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump(1,'REV')">XẢ</button></div></div>
          <div class="row"><span>Bơm Xả Thải:</span><div class="flex-manual"><input type="number" id="np_sec_2" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump(2,'FWD')">XẢ</button></div></div>
          <div class="row"><span>Bơm Thuốc Thử NO3:</span><div class="flex-manual"><input type="number" id="np_sec_3" value="3"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump(3,'FWD')">BƠM</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump(3,'REV')">LÙI</button></div></div>
          <div class="row"><span>Bơm Thuốc Thử PO4:</span><div class="flex-manual"><input type="number" id="np_sec_4" value="3"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump(4,'FWD')">BƠM</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump(4,'REV')">LÙI</button></div></div>
          <div class="row"><span>Khuấy từ & LED AS7341:</span><div class="flex-manual"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'STIR_ON'}, 'Bật khuấy từ')">BẬT KHUẤY</button><button class="btn-ctrl btn-off" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'STIR_OFF'}, 'Tắt khuấy từ')">TẮT</button></div></div>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'RINSE_CHAMBER'}, '💧 Đang tráng rửa buồng quang học...')">💧 Rửa & Xả sạch buồng đo</button>
        </div>
      </div>

      <div id="np_tab_cfg" class="tab-content">
        <div class="card">
          <div class="section-title">📅 LỊCH ĐO TỰ ĐỘNG</div>
          <div class="form-group"><label>Giờ đo NO3 (VD: 09:00 hoặc bỏ trống để tắt):</label><input type="text" id="np_sched_no3" placeholder="09:00"></div>
          <div class="form-group"><label>Giờ đo PO4 (VD: 09:30 hoặc bỏ trống để tắt):</label><input type="text" id="np_sched_po4" placeholder="09:30"></div>
          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_NO3_PO4.saveSched()">💾 LƯU LỊCH HẸN GIỜ</button>
        </div>

        <div class="card">
          <div class="section-title">⚖️ HIỆU CHUẨN SO VỚI HANNA / SALIFERT</div>
          <div class="calib-box">
            <div style="font-size:11px; color:#cbd5e1; margin-bottom:6px;">Hệ số hiện tại: K_NO3 = <b id="np_k_no3" style="color:#f59e0b;">1.000</b> • K_PO4 = <b id="np_k_po4" style="color:#38bdf8;">1.000</b></div>
            <div class="row">
              <span style="font-size:12px;">NO3 thực (ppm):</span>
              <div class="flex-manual">
                <input type="number" id="np_real_no3" step="0.1" placeholder="VD: 5.0" style="width:74px;">
                <button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4.calibReal('NO3')">🎯 Calib NO3</button>
              </div>
            </div>
            <div class="row">
              <span style="font-size:12px;">PO4 thực (ppm):</span>
              <div class="flex-manual">
                <input type="number" id="np_real_po4" step="0.01" placeholder="VD: 0.04" style="width:74px;">
                <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4.calibReal('PO4')">🎯 Calib PO4</button>
              </div>
            </div>
          </div>

          <div class="section-title">⚙️ NGƯỠNG CẢNH BÁO</div>
          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>Cảnh báo NO3 cao (ppm):</label><input type="number" id="np_max_no3" step="1" value="25"></div>
            <div class="form-group" style="flex:1;"><label>Cảnh báo PO4 cao (ppm):</label><input type="number" id="np_max_po4" step="0.01" value="0.15"></div>
          </div>
          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_NO3_PO4.saveConfig()">💾 LƯU CẤU HÌNH N-P</button>
        </div>
      </div>

      <div id="np_tab_fluid" class="tab-content">
        <div class="card">
          <div class="section-title">🧪 DUNG TÍCH THUỐC THỬ & NƯỚC THẢI</div>
          <div class="row" style="flex-direction:column; align-items:stretch;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div><b>Thuốc thử NO3:</b> <span id="np_r_no3_lbl">--/-- ml</span></div>
              <button class="btn btn-primary btn-sm" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'REFILL', type:'reagent_no3'}, 'Đã báo đầy thuốc thử NO3')">Báo đầy</button>
            </div>
            <div class="progress-wrap"><div id="np_bar_no3" class="progress-bar" style="width:0%; background:#f59e0b;"></div></div>
          </div>
          <div class="row" style="flex-direction:column; align-items:stretch;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div><b>Thuốc thử PO4:</b> <span id="np_r_po4_lbl">--/-- ml</span></div>
              <button class="btn btn-primary btn-sm" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'REFILL', type:'reagent_po4'}, 'Đã báo đầy thuốc thử PO4')">Báo đầy</button>
            </div>
            <div class="progress-wrap"><div id="np_bar_po4" class="progress-bar" style="width:0%; background:#0ea5e9;"></div></div>
          </div>
          <div class="row" style="flex-direction:column; align-items:stretch;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div><b>Bình nước thải:</b> <span id="np_waste_lbl">--/-- ml</span></div>
              <button class="btn btn-red btn-sm" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'REFILL', type:'waste'}, 'Đã báo đổ sạch bình thải')">Đã đổ</button>
            </div>
            <div class="progress-wrap"><div id="np_bar_waste" class="progress-bar" style="width:0%; background:#10b981;"></div></div>
          </div>
        </div>
      </div>

      <div id="np_tab_his" class="tab-content">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span class="section-title" style="margin:0;">📈 BIỂU ĐỒ & LỊCH SỬ NO3 / PO4</span>
            <button class="btn btn-ghost btn-sm" onclick="if(confirm('Xóa lịch sử N-P?')) MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'CLEAR_HISTORY'}, 'Đã xóa lịch sử!')">Xóa hết</button>
          </div>
          <div style="background:#0f172a; border:1px solid var(--border); border-radius:8px; padding:8px; margin-bottom:10px;">
            <svg id="np_chart" viewBox="0 0 360 110" style="width:100%; height:110px; display:block;"></svg>
          </div>
          <div class="scroll-table">
            <table>
              <thead><tr><th>Thời Gian</th><th>NO3 (ppm)</th><th>PO4 (ppm)</th></tr></thead>
              <tbody id="np_his_rows"><tr><td colspan="3">Chưa có dữ liệu</td></tr></tbody>
            </table>
          </div>
        </div>
      </div>

      <div id="np_tab_info" class="tab-content">
        <div class="card">
          <div class="section-title">ℹ️ THÔNG TIN THIẾT BỊ</div>
          <div class="row"><span>Mã định danh</span><b style="font-family:monospace; color:#38bdf8;">${ctx.devId}</b></div>
          <div class="row"><span>Dòng máy</span><b>${ctx.model}</b></div>
          <div class="row"><span>Phiên bản Firmware</span><b id="np_info_fw">---</b></div>
          <div class="row"><span>Mạng Wi-Fi / IP Local</span><b id="np_info_net">---</b></div>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'SHOW_QR'}, 'Đã bật mã QR trên OLED (45s)')">📱 Hiện lại mã QR trên OLED (45s)</button>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'SYNC_TIME', epoch: Math.floor(Date.now()/1000)}, 'Đã đồng bộ giờ')">🕰️ Đồng bộ giờ từ điện thoại</button>
          <button class="btn btn-ghost" onclick="if(confirm('Khởi động lại máy N-P?')) MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'REBOOT'}, 'Đang khởi động lại...')">🔄 Khởi động lại từ xa</button>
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
    const fw = document.getElementById('np_fw_rssi');
    if (fw) fw.innerText = `FW v${d.fw_version || '1.0.0'} | Wi-Fi ${d.rssi || '--'} dBm`;
    const iFw = document.getElementById('np_info_fw');
    const iNet = document.getElementById('np_info_net');
    if (iFw) iFw.innerText = 'v' + (d.fw_version || '1.0.0');
    if (iNet) iNet.innerText = (d.ip || '---') + ` (${d.rssi || '--'} dBm)`;
  },

  onTelemetry(d) {
    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    setT('np_no3_val', (typeof d.no3 === 'number' && d.no3 >= 0) ? d.no3.toFixed(1) : '---');
    setT('np_po4_val', (typeof d.po4 === 'number' && d.po4 >= 0) ? d.po4.toFixed(2) : '---');
    setT('np_no3_t', d.no3_time || d.time || '--:--');
    setT('np_po4_t', d.po4_time || d.time || '--:--');
    setT('np_time', '🕰️ ' + (d.time || '--:--'));
    setT('np_status', d.status || 'Sẵn sàng');
    if (d.k_no3) setT('np_k_no3', Number(d.k_no3).toFixed(3));
    if (d.k_po4) setT('np_k_po4', Number(d.k_po4).toFixed(3));

    const rn = d.reagent_no3_rem || 0, rnm = d.reagent_no3_max || 100;
    const rp = d.reagent_po4_rem || 0, rpm = d.reagent_po4_max || 100;
    const ws = d.waste_rem || 0, wsm = d.waste_max || 1000;
    setT('np_r_no3_lbl', `${rn.toFixed(1)} / ${rnm.toFixed(0)} ml`);
    setT('np_r_po4_lbl', `${rp.toFixed(1)} / ${rpm.toFixed(0)} ml`);
    setT('np_waste_lbl', `${ws.toFixed(0)} / ${wsm.toFixed(0)} ml`);
    const setW = (id, p) => { const el = document.getElementById(id); if (el) el.style.width = Math.min(100, Math.max(0, p)) + '%'; };
    setW('np_bar_no3', (rn / rnm) * 100);
    setW('np_bar_po4', (rp / rpm) * 100);
    setW('np_bar_waste', (ws / wsm) * 100);
  },

  onConfig(d) {
    if (this._configLoaded && document.activeElement && document.activeElement.tagName === 'INPUT') return;
    this._configLoaded = true;
    const setV = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
    setV('np_sched_no3', d.sched_no3 || '');
    setV('np_sched_po4', d.sched_po4 || '');
    setV('np_max_no3', d.alert_no3_max);
    setV('np_max_po4', d.alert_po4_max);
  },

  onHistory(data) {
    const tb = document.getElementById('np_his_rows');
    const svg = document.getElementById('np_chart');
    if (!tb || !svg) return;
    if (!data || !data.length) {
      tb.innerHTML = '<tr><td colspan="3">Chưa có dữ liệu</td></tr>';
      svg.innerHTML = '<text x="180" y="60" fill="#64748b" font-size="12" text-anchor="middle">Chưa có dữ liệu biểu đồ</text>';
      return;
    }
    let html = '';
    for (let i = data.length - 1; i >= 0; i--) {
      const it = data[i];
      const n = (it.no3 !== undefined && it.no3 >= 0) ? Number(it.no3).toFixed(1) : '-';
      const p = (it.po4 !== undefined && it.po4 >= 0) ? Number(it.po4).toFixed(2) : '-';
      html += `<tr><td>${it.time || '-'}</td><td style="color:#f59e0b;font-weight:700;">${n}</td><td style="color:#38bdf8;font-weight:700;">${p}</td></tr>`;
    }
    tb.innerHTML = html;

    const pts = data.filter(x => x.po4 >= 0).slice(-20);
    if (!pts.length) { svg.innerHTML = '<text x="180" y="60" fill="#64748b" font-size="12" text-anchor="middle">Chưa có dữ liệu PO4</text>'; return; }
    const vals = pts.map(p => Number(p.po4));
    const maxV = Math.max(0.1, Math.ceil(Math.max(...vals) * 20) / 20);
    const W = 335, H = 85, ox = 22, oy = 10;
    const coords = pts.map((p, idx) => ({
      x: ox + (pts.length === 1 ? W/2 : (idx / (pts.length - 1)) * W),
      y: oy + H - (Number(p.po4) / maxV) * H
    }));
    svg.innerHTML = `
      <line x1="${ox}" y1="${oy+H}" x2="${ox+W}" y2="${oy+H}" stroke="#1e293b"/>
      <text x="2" y="${oy+8}" fill="#64748b" font-size="9">${maxV.toFixed(2)}</text>
      <text x="2" y="${oy+H}" fill="#64748b" font-size="9">0.00</text>
      <polyline fill="none" stroke="#38bdf8" stroke-width="2.2" points="${coords.map(c=>`${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ')}"/>
      ${coords.map(c=>`<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3" fill="#38bdf8"/>`).join('')}`;
  },

  runPump(ch, dir) {
    const sec = parseFloat(document.getElementById('np_sec_' + ch)?.value) || 5;
    this.cmd({ action: 'RUN_PUMP', ch, dir, sec }, `Đã kích hoạt Bơm ${ch} (${sec}s)`);
  },
  saveSched() {
    this.cmd({
      action: 'SET_SCHED',
      sched_no3: document.getElementById('np_sched_no3').value.trim(),
      sched_po4: document.getElementById('np_sched_po4').value.trim()
    }, '💾 Đã lưu lịch đo N-P!');
  },
  calibReal(type) {
    const v = parseFloat(document.getElementById(type === 'NO3' ? 'np_real_no3' : 'np_real_po4').value);
    if (isNaN(v) || v < 0) return alert('Nhập giá trị đo thực tế hợp lệ!');
    this.cmd({ action: type === 'NO3' ? 'CALIB_NO3' : 'CALIB_PO4', val: v }, `🎯 Đã gửi hiệu chuẩn ${type} = ${v}!`);
  },
  saveConfig() {
    this.cmd({
      action: 'SET_CONFIG',
      alert_no3_max: parseFloat(document.getElementById('np_max_no3').value) || 25,
      alert_po4_max: parseFloat(document.getElementById('np_max_po4').value) || 0.15
    }, '💾 Đã lưu cài đặt máy N-P!');
  }
};

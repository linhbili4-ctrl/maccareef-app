// =================================================================
// GIAO DIEN DIEU KHIEN DAY DU CHO DONG MAY: AUTO_NO3_PO4 (v1.2 - NO DOSE)
// Khop 100% May_auto_NO3_PO4_TestOnly_Chart_v21_NVSSafe:
// - NO3 & PO4 (PO4 luon hien thi 2 chu so thap phan) + Absorbance
// - 6 bom thu cong (Mau, Xa, NO3-A/B, PO4-A/B) + Khuay tu GPIO 47
// - 5 binh hoa chat (NO3-A, NO3-B, PO4-A, PO4-B, Xa thai) + Max dung tich
// - Hieu chuan thuc te Hanna/Salifert + Sai so Abs + Calib 6 bom + Bieu do 15 mau/chat
// =================================================================
window.MACCA_MODELS = window.MACCA_MODELS || {};

window.MACCA_MODELS.AUTO_NO3_PO4 = {
  _ctx: null,
  _configLoaded: false,
  _cfg: {},
  _hisData: [],
  _hisFilter: 0, // 0=All, 1=NO3, 2=PO4

  render(mountEl, ctx) {
    this._ctx = ctx;
    this._configLoaded = false;
    this._cfg = {};
    this._hisData = [];
    this._hisFilter = 0;

    mountEl.innerHTML = `
      <!-- 2 THE CHI SO CHINH: NO3 & PO4 (PO4 2 SO THAP PHAN) -->
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin:8px 0;">
        <div class="card center" style="margin:0; padding:12px 10px; border-top:3px solid #f59e0b;">
          <div style="font-size:11px; color:#94a3b8; font-weight:700;">🧪 NITRATE (NO3)</div>
          <div id="np_no3_val" style="font-size:32px; font-weight:800; color:#f59e0b; margin:4px 0;">---</div>
          <div style="font-size:11px; color:#cbd5e1;">ppm • Abs: <b id="np_no3_abs" style="color:#f59e0b;">---</b></div>
          <div style="font-size:10px; color:#94a3b8; margin-top:3px;">Lần đo: <span id="np_no3_t">--:--</span></div>
        </div>
        <div class="card center" style="margin:0; padding:12px 10px; border-top:3px solid #38bdf8;">
          <div style="font-size:11px; color:#94a3b8; font-weight:700;">🔬 PHOSPHATE (PO4)</div>
          <div id="np_po4_val" style="font-size:32px; font-weight:800; color:#38bdf8; margin:4px 0;">---</div>
          <div style="font-size:11px; color:#cbd5e1;">ppm • Abs: <b id="np_po4_abs" style="color:#38bdf8;">---</b></div>
          <div style="font-size:10px; color:#94a3b8; margin-top:3px;">Lần đo: <span id="np_po4_t">--:--</span></div>
        </div>
      </div>

      <!-- TRANG THAI TRUC TIEP & NUT CHAY DO -->
      <div class="card center" style="margin-top:8px;">
        <div style="display:flex; justify-content:space-between; font-size:11px; color:#94a3b8; margin-bottom:6px;">
          <span id="np_time">🕰️ --:--</span>
          <span id="np_fw_rssi">FW --- | Wi-Fi ---</span>
        </div>
        <div id="np_status" class="badge badge-on" style="margin-bottom:8px;">Đang đồng bộ Cloud...</div>

        <!-- HOP TIEN TRINH QUANG PHO TRUC TIEP -->
        <div id="np_live_box" class="hidden" style="background:rgba(14,165,233,0.12); border:1px solid #38bdf8; border-radius:9px; padding:9px; margin-bottom:10px; text-align:left; font-size:12px;">
          <div style="font-weight:700; color:#38bdf8;" id="np_live_phase">Đang thực hiện...</div>
          <div style="display:flex; justify-content:space-between; color:#cbd5e1; font-size:11px; margin-top:4px;">
            <span>Blank: <b id="np_live_blk">0</b> • Sample: <b id="np_live_smp">0</b></span>
            <span>Abs: <b id="np_live_abs">0.000</b></span>
          </div>
        </div>

        <div style="display:flex; gap:6px;">
          <button class="btn btn-orange" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'TEST_NO3'}, '🧪 Đã kích hoạt đo NO3!')">🧪 Test NO3</button>
          <button class="btn btn-primary" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'TEST_PO4'}, '🔬 Đã kích hoạt đo PO4!')">🔬 Test PO4</button>
        </div>
        <button class="btn btn-green" style="margin-top:8px;" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'TEST_ALL'}, '⚡ Đã kích hoạt chạy cả NO3 & PO4!')">⚡ CHẠY ĐO TẤT CẢ (NO3 &rarr; PO4)</button>
      </div>

      <!-- 5 TAB CHUC NANG -->
      <div class="tab-container">
        <button class="tab-btn active" onclick="MACCA_MODELS.AUTO_NO3_PO4.switchTab('np_tab_ctrl', this)">⚙️ Control</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_NO3_PO4.switchTab('np_tab_cfg', this)">🔧 Calib & Lịch</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_NO3_PO4.switchTab('np_tab_fluid', this)">🧪 5 Bình</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_NO3_PO4.switchTab('np_tab_his', this)">📜 Lịch Sử</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_NO3_PO4.switchTab('np_tab_info', this)">ℹ️ Máy</button>
      </div>

      <!-- TAB 1: CONTROL 6 BOM + KHUAY TU GPIO 47 -->
      <div id="np_tab_ctrl" class="tab-content active">
        <div class="card">
          <div class="section-title">💧 BƠM NGOẠI VI 12V & KHUẤY TỪ (GPIO 47)</div>
          <div class="row"><span>Bơm Hút Mẫu:</span><div class="flex-manual"><input type="number" id="np_s_sample" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump('sample',1,'np_s_sample')">HÚT</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump('sample',-1,'np_s_sample')">XẢ</button></div></div>
          <div class="row"><span>Bơm Xả Thải:</span><div class="flex-manual"><input type="number" id="np_s_drain" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump('drain',1,'np_s_drain')">HÚT XẢ</button></div></div>
          <div class="row">
            <span>Khuấy từ (<b id="np_stir_lbl" style="color:#38bdf8;">100</b>):</span>
            <div class="flex-manual">
              <input type="range" id="np_stir_pwm" min="30" max="255" value="100" style="width:86px;" oninput="document.getElementById('np_stir_lbl').innerText=this.value">
              <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'STIR_ON', pwm:parseInt(document.getElementById('np_stir_pwm').value)}, 'Bật khuấy từ')">BẬT</button>
              <button class="btn-ctrl btn-off" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'STIR_OFF'}, 'Tắt khuấy từ')">TẮT</button>
            </div>
          </div>

          <div class="section-title">🧪 4 BƠM THUỐC THỬ 5V</div>
          <div class="row"><span>Thuốc thử NO3-A:</span><div class="flex-manual"><input type="number" id="np_s_no3_1" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump('no3_1',1,'np_s_no3_1')">BƠM</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump('no3_1',-1,'np_s_no3_1')">LÙI</button></div></div>
          <div class="row"><span>Thuốc thử NO3-B:</span><div class="flex-manual"><input type="number" id="np_s_no3_2" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump('no3_2',1,'np_s_no3_2')">BƠM</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump('no3_2',-1,'np_s_no3_2')">LÙI</button></div></div>
          <div class="row"><span>Thuốc thử PO4-A:</span><div class="flex-manual"><input type="number" id="np_s_po4_1" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump('po4_1',1,'np_s_po4_1')">BƠM</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump('po4_1',-1,'np_s_po4_1')">LÙI</button></div></div>
          <div class="row"><span>Thuốc thử PO4-B:</span><div class="flex-manual"><input type="number" id="np_s_po4_2" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump('po4_2',1,'np_s_po4_2')">BƠM</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4.runPump('po4_2',-1,'np_s_po4_2')">LÙI</button></div></div>

          <button class="btn btn-ghost" style="margin-top:10px;" onclick="if(confirm('Chạy chu trình xả tráng sạch buồng quang học?')) MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'RINSE_CHAMBER'}, '💧 Đang xả tráng buồng quang học...')">💧 Xả & Tráng sạch buồng đo</button>
        </div>
      </div>

      <!-- TAB 2: CALIB THUC TE, LICH DO, NGUONG & CALIB 6 BOM -->
      <div id="np_tab_cfg" class="tab-content">
        <div class="card">
          <div class="section-title">⚖️ HIỆU CHUẨN THEO KẾT QUẢ THỰC (HANNA / SALIFERT)</div>
          <div class="calib-box">
            <div style="font-size:11px; color:#cbd5e1; margin-bottom:6px;">
              Factor NO3: <b id="np_k_no3" style="color:#f59e0b;">--</b> (Abs: <span id="np_ca_no3">--</span>)<br>
              Factor PO4: <b id="np_k_po4" style="color:#38bdf8;">--</b> (Abs: <span id="np_ca_po4">--</span>)
            </div>
            <div class="row">
              <span style="font-size:12px;">NO3 thực (ppm):</span>
              <div class="flex-manual">
                <input type="number" id="np_real_no3" step="0.1" min="0" placeholder="VD: 5.0" style="width:74px;">
                <button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4.calibReal('NO3')">🎯 Lưu NO3</button>
              </div>
            </div>
            <div class="row">
              <span style="font-size:12px;">PO4 thực (ppm):</span>
              <div class="flex-manual">
                <input type="number" id="np_real_po4" step="0.01" min="0" placeholder="VD: 0.04" style="width:74px;">
                <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4.calibReal('PO4')">🎯 Lưu PO4</button>
              </div>
            </div>
          </div>

          <div class="section-title">📅 LỊCH ĐO ĐỊNH KỲ (CÁCH NHAU BẰNG DẤU PHẨY)</div>
          <div class="form-group"><label>Giờ đo NO3 (VD: 08:00, 20:00):</label><input type="text" id="np_sched_no3" placeholder="08:00"></div>
          <div class="form-group"><label>Giờ đo PO4 (VD: 09:00, 21:00):</label><input type="text" id="np_sched_po4" placeholder="09:00"></div>

          <div class="section-title">⚙️ MỤC TIÊU, SAI SỐ ABS & NGƯỠNG CẢNH BÁO</div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
            <div class="form-group"><label>Mục tiêu NO3 (ppm):</label><input type="number" id="np_tgt_no3" step="0.1"></div>
            <div class="form-group"><label>Mục tiêu PO4 (ppm):</label><input type="number" id="np_tgt_po4" step="0.01"></div>
            <div class="form-group"><label>Sai số Abs NO3 (±):</label><input type="number" id="np_tol_no3" step="0.005"></div>
            <div class="form-group"><label>Sai số Abs PO4 (±):</label><input type="number" id="np_tol_po4" step="0.005"></div>
            <div class="form-group"><label>Cảnh báo NO3 Min/Max:</label><div style="display:flex;gap:4px;"><input type="number" id="np_min_no3" step="0.1"><input type="number" id="np_max_no3" step="0.1"></div></div>
            <div class="form-group"><label>Cảnh báo PO4 Min/Max:</label><div style="display:flex;gap:4px;"><input type="number" id="np_min_po4" step="0.01"><input type="number" id="np_max_po4" step="0.01"></div></div>
            <div class="form-group"><label>Xả tráng ống (ml):</label><input type="number" id="np_flush_ml" step="0.5"></div>
            <div class="form-group"><label>Rửa buồng (ml):</label><input type="number" id="np_clean_ml" step="0.5"></div>
          </div>
          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_NO3_PO4.saveConfig()">💾 LƯU TOÀN BỘ CẤU HÌNH N-P</button>
        </div>

        <div class="card">
          <details>
            <summary style="cursor:pointer; font-size:12px; font-weight:700; color:#38bdf8;">💧 CALIB LƯU LƯỢNG 6 BƠM (giây &rarr; ml)</summary>
            <div style="margin-top:10px; font-size:12px;">
              <div class="row"><span>Bơm Hút Mẫu:</span><div class="flex-manual"><input type="number" id="np_s_sec">s <input type="number" id="np_s_ml" step="0.1">ml</div></div>
              <div class="row"><span>Bơm Xả Thải:</span><div class="flex-manual"><input type="number" id="np_d_sec">s <input type="number" id="np_d_ml" step="0.1">ml</div></div>
              <div class="row"><span>Bơm NO3-A:</span><div class="flex-manual"><input type="number" id="np_rn1_s">s <input type="number" id="np_rn1_m" step="0.05">ml</div></div>
              <div class="row"><span>Bơm NO3-B:</span><div class="flex-manual"><input type="number" id="np_rn2_s">s <input type="number" id="np_rn2_m" step="0.05">ml</div></div>
              <div class="row"><span>Bơm PO4-A:</span><div class="flex-manual"><input type="number" id="np_rp1_s">s <input type="number" id="np_rp1_m" step="0.05">ml</div></div>
              <div class="row"><span>Bơm PO4-B:</span><div class="flex-manual"><input type="number" id="np_rp2_s">s <input type="number" id="np_rp2_m" step="0.05">ml</div></div>
              <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_NO3_PO4.saveCalib()">💾 LƯU CALIB 6 BƠM</button>
            </div>
          </details>
        </div>
      </div>

      <!-- TAB 3: 5 BINH HOA CHAT -->
      <div id="np_tab_fluid" class="tab-content">
        <div class="card">
          <div class="section-title">🧪 4 BÌNH THUỐC THỬ & 1 BÌNH XẢ THẢI</div>
          ${this._tankRow('r_n1', 'Thuốc thử NO3-A', '#f59e0b', 'Báo đầy')}
          ${this._tankRow('r_n2', 'Thuốc thử NO3-B', '#fb923c', 'Báo đầy')}
          ${this._tankRow('r_p1', 'Thuốc thử PO4-A', '#38bdf8', 'Báo đầy')}
          ${this._tankRow('r_p2', 'Thuốc thử PO4-B', '#818cf8', 'Báo đầy')}
          ${this._tankRow('waste', 'Bình Nước Thải', '#ef4444', 'Đã đổ', true)}

          <details style="margin-top:10px;">
            <summary style="cursor:pointer; font-size:12px; font-weight:700; color:#38bdf8;">⚙️ Chỉnh dung tích tối đa 5 bình (ml)</summary>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-top:8px;">
              <div class="form-group"><label>NO3-A Max:</label><input type="number" id="np_mx_n1"></div>
              <div class="form-group"><label>NO3-B Max:</label><input type="number" id="np_mx_n2"></div>
              <div class="form-group"><label>PO4-A Max:</label><input type="number" id="np_mx_p1"></div>
              <div class="form-group"><label>PO4-B Max:</label><input type="number" id="np_mx_p2"></div>
            </div>
            <div class="form-group"><label>Bình Thải Max:</label><input type="number" id="np_mx_w"></div>
            <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_NO3_PO4.saveVolumes()">💾 LƯU DUNG TÍCH 5 BÌNH</button>
          </details>
        </div>
      </div>

      <!-- TAB 4: BIEU DO & LICH SU 15 MAU/CHAT -->
      <div id="np_tab_his" class="tab-content">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span class="section-title" style="margin:0;">📈 BIỂU ĐỒ & LỊCH SỬ (15 MẪU/CHẤT)</span>
            <button class="btn btn-ghost btn-sm" onclick="if(confirm('Xóa toàn bộ lịch sử N-P?')) MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'CLEAR_HISTORY'}, 'Đã xóa lịch sử!')">Xóa hết</button>
          </div>
          <div style="display:flex; gap:5px; margin-bottom:8px;">
            <button class="btn btn-sm btn-primary" onclick="MACCA_MODELS.AUTO_NO3_PO4.setHisFilter(0)">Tất cả</button>
            <button class="btn btn-sm btn-ghost" onclick="MACCA_MODELS.AUTO_NO3_PO4.setHisFilter(1)">NO3</button>
            <button class="btn btn-sm btn-ghost" onclick="MACCA_MODELS.AUTO_NO3_PO4.setHisFilter(2)">PO4</button>
          </div>
          <div style="background:#0f172a; border:1px solid var(--border); border-radius:8px; padding:8px; margin-bottom:10px;">
            <svg id="np_chart" viewBox="0 0 360 115" style="width:100%; height:115px; display:block;"></svg>
          </div>
          <div class="scroll-table">
            <table>
              <thead><tr><th>Thời Gian</th><th>Chất</th><th>Kết Quả</th><th>Abs</th></tr></thead>
              <tbody id="np_his_rows"><tr><td colspan="4">Chưa có dữ liệu</td></tr></tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB 5: THONG TIN MAY -->
      <div id="np_tab_info" class="tab-content">
        <div class="card">
          <div class="section-title">ℹ️ THÔNG TIN THIẾT BỊ</div>
          <div class="row"><span>Mã định danh</span><b style="font-family:monospace; color:#38bdf8;">${ctx.devId}</b></div>
          <div class="row"><span>Dòng máy</span><b>${ctx.model} (Test-Only)</b></div>
          <div class="row"><span>Phiên bản Firmware</span><b id="np_info_fw">---</b></div>
          <div class="row"><span>Mạng Wi-Fi / IP Local</span><b id="np_info_net">---</b></div>
          <div class="row"><span>Đồng hồ RTC DS3231</span><b id="np_info_rtc">---</b></div>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'SHOW_QR'}, 'Đã bật mã QR trên OLED (45s)')">📱 Hiện lại mã QR trên OLED (45s)</button>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'SYNC_TIME', epoch: Math.floor(Date.now()/1000)}, 'Đã gửi lệnh đồng bộ giờ xuống DS3231')">🕰️ Đồng bộ giờ (NTP + RTC DS3231)</button>
          <button class="btn btn-ghost" onclick="if(confirm('Khởi động lại máy N-P?')) MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'REBOOT'}, 'Đang khởi động lại...')">🔄 Khởi động lại từ xa</button>
          ${ctx.isAdminSupport ? '' : `<button class="btn btn-red" style="margin-top:12px;" onclick="window._maccaCtx.unlinkDevice()">🗑 Gỡ máy khỏi tài khoản này</button>`}
        </div>
      </div>
    `;
  },

  _tankRow(key, label, color, btnText, isRed = false) {
    return `
      <div class="row" style="flex-direction:column; align-items:stretch;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div style="font-size:12px;"><b>${label}:</b> <span id="np_tk_${key}">--/-- ml</span></div>
          <button class="btn ${isRed ? 'btn-red' : 'btn-primary'} btn-sm" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'REFILL', type:'${key}'}, 'Đã cập nhật ${label}!')">${btnText}</button>
        </div>
        <div class="progress-wrap"><div id="np_bar_${key}" class="progress-bar" style="width:0%; background:${color};"></div></div>
      </div>`;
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
    setT('np_no3_val', (typeof d.no3 === 'number' && d.no3 >= 0) ? d.no3.toFixed(2) : '---');
    setT('np_po4_val', (typeof d.po4 === 'number' && d.po4 >= 0) ? d.po4.toFixed(2) : '---');
    setT('np_no3_abs', (d.abs_no3 !== undefined) ? Number(d.abs_no3).toFixed(3) : '---');
    setT('np_po4_abs', (d.abs_po4 !== undefined) ? Number(d.abs_po4).toFixed(3) : '---');
    setT('np_no3_t', d.no3_time || '--:--');
    setT('np_po4_t', d.po4_time || '--:--');
    setT('np_time', '🕰️ ' + (d.time || '--:--'));
    setT('np_status', d.status || 'Sẵn sàng');

    if (d.k_no3 !== undefined) setT('np_k_no3', Number(d.k_no3).toFixed(3));
    if (d.k_po4 !== undefined) setT('np_k_po4', Number(d.k_po4).toFixed(3));
    setT('np_ca_no3', (d.abs_no3 !== undefined) ? Number(d.abs_no3).toFixed(3) : '--');
    setT('np_ca_po4', (d.abs_po4 !== undefined) ? Number(d.abs_po4).toFixed(3) : '--');
    setT('np_info_rtc', d.rtc_ok ? '🟢 Hoạt động (DS3231)' : '⚪ Dùng giờ NTP');

    const lBox = document.getElementById('np_live_box');
    if (lBox) lBox.classList.toggle('hidden', !d.measuring);
    if (d.measuring) {
      setT('np_live_phase', `${d.test_name || 'N-P'} | ${d.test_phase || 'Đang đo...'}`);
      setT('np_live_blk', String(Math.round(d.test_blank || 0)));
      setT('np_live_smp', String(Math.round(d.test_sample || 0)));
      setT('np_live_abs', Number(d.test_raw_abs || d.test_ratio || 0).toFixed(3));
    }

    const updTk = (k, rem, mx) => {
      const r = Number(rem || 0), m = Number(mx || 100);
      setT(`np_tk_${k}`, `${r.toFixed(1)} / ${m.toFixed(0)} ml`);
      const b = document.getElementById(`np_bar_${k}`);
      if (b) b.style.width = Math.min(100, Math.max(0, m > 0 ? (r / m) * 100 : 0)) + '%';
    };
    updTk('r_n1', d.r_n1_rem, d.r_n1_max);
    updTk('r_n2', d.r_n2_rem, d.r_n2_max);
    updTk('r_p1', d.r_p1_rem, d.r_p1_max);
    updTk('r_p2', d.r_p2_rem, d.r_p2_max);
    updTk('waste', d.waste_rem, d.waste_max);
  },

  onConfig(d) {
    this._cfg = d || {};
    if (this._configLoaded && document.activeElement && document.activeElement.tagName === 'INPUT') return;
    this._configLoaded = true;
    const setV = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
    setV('np_sched_no3', d.sched_no3 || ''); setV('np_sched_po4', d.sched_po4 || '');
    setV('np_tgt_no3', d.tgt_no3); setV('np_tgt_po4', d.tgt_po4);
    setV('np_tol_no3', d.no3_tol); setV('np_tol_po4', d.po4_tol);
    setV('np_min_no3', d.alert_no3_min); setV('np_max_no3', d.alert_no3_max);
    setV('np_min_po4', d.alert_po4_min); setV('np_max_po4', d.alert_po4_max);
    setV('np_flush_ml', d.flush_ml); setV('np_clean_ml', d.clean_ml);
    setV('np_s_sec', d.s_sec); setV('np_s_ml', d.s_ml);
    setV('np_d_sec', d.d_sec); setV('np_d_ml', d.d_ml);
    setV('np_rn1_s', d.rn1_s); setV('np_rn1_m', d.rn1_m);
    setV('np_rn2_s', d.rn2_s); setV('np_rn2_m', d.rn2_m);
    setV('np_rp1_s', d.rp1_s); setV('np_rp1_m', d.rp1_m);
    setV('np_rp2_s', d.rp2_s); setV('np_rp2_m', d.rp2_m);
    setV('np_mx_n1', d.m_r_n1); setV('np_mx_n2', d.m_r_n2);
    setV('np_mx_p1', d.m_r_p1); setV('np_mx_p2', d.m_r_p2);
    setV('np_mx_w', d.m_w);
    if (this._hisData.length) this.renderHistory();
  },

  onHistory(data) {
    this._hisData = Array.isArray(data) ? data : [];
    this.renderHistory();
  },

  setHisFilter(t) {
    this._hisFilter = t;
    this.renderHistory();
  },

  renderHistory() {
    const tb = document.getElementById('np_his_rows');
    const svg = document.getElementById('np_chart');
    if (!tb || !svg) return;
    const f = this._hisFilter;
    const filtered = this._hisData.filter(it => !f || Number(it.type) === f);

    if (!filtered.length) {
      tb.innerHTML = '<tr><td colspan="4">Chưa có dữ liệu</td></tr>';
      svg.innerHTML = '<text x="180" y="60" fill="#64748b" font-size="12" text-anchor="middle">Chưa có dữ liệu biểu đồ</text>';
      return;
    }

    let html = '';
    for (let i = filtered.length - 1; i >= 0; i--) {
      const it = filtered[i];
      const isNo3 = (Number(it.type) === 1);
      const col = isNo3 ? '#f59e0b' : '#38bdf8';
      const valStr = isNo3 ? Number(it.val).toFixed(1) : Number(it.val).toFixed(2);
      const absStr = Number(it.abs ?? it.abs_val ?? 0).toFixed(3);
      html += `<tr><td style="font-size:11px;">${it.time || '-'}</td><td style="color:${col};font-weight:700;">${isNo3 ? 'NO3' : 'PO4'}</td><td style="color:${col};font-weight:700;">${valStr}</td><td style="font-size:11px;color:#94a3b8;">${absStr}</td></tr>`;
    }
    tb.innerHTML = html;

    // Ve bieu do (mac dinh PO4 khi chon Tat ca, hoac theo dung chat dang loc)
    const chartType = f || 2;
    const isNo3 = (chartType === 1);
    const col = isNo3 ? '#f59e0b' : '#38bdf8';
    const dec = isNo3 ? 1 : 2;
    const pts = this._hisData.filter(it => Number(it.type) === chartType).slice(-15);
    if (!pts.length) {
      svg.innerHTML = `<text x="180" y="60" fill="#64748b" font-size="12" text-anchor="middle">Chưa có dữ liệu ${isNo3 ? 'NO3' : 'PO4'}</text>`;
      return;
    }
    const vals = pts.map(p => Number(p.val));
    const maxV = isNo3 ? Math.max(5, Math.ceil(Math.max(...vals) * 1.2)) : Math.max(0.10, Math.ceil(Math.max(...vals) * 25) / 20);
    const W = 326, H = 88, ox = 28, oy = 10;
    const coords = pts.map((p, idx) => ({
      x: ox + (pts.length === 1 ? W/2 : (idx / (pts.length - 1)) * W),
      y: oy + H - (Math.min(maxV, Math.max(0, Number(p.val))) / maxV) * H
    }));
    const tgt = isNo3 ? Number(this._cfg.tgt_no3 || 5) : Number(this._cfg.tgt_po4 || 0.03);
    const tgtY = oy + H - (Math.min(maxV, Math.max(0, tgt)) / maxV) * H;

    svg.innerHTML = `
      <line x1="${ox}" y1="${oy}" x2="${ox+W}" y2="${oy}" stroke="#1e293b" stroke-dasharray="3"/>
      <line x1="${ox}" y1="${oy+H}" x2="${ox+W}" y2="${oy+H}" stroke="#1e293b"/>
      <line x1="${ox}" y1="${tgtY.toFixed(1)}" x2="${ox+W}" y2="${tgtY.toFixed(1)}" stroke="#10b981" stroke-dasharray="4,3" stroke-width="1"/>
      <text x="2" y="${oy+8}" fill="#64748b" font-size="9">${maxV.toFixed(dec)}</text>
      <text x="2" y="${oy+H}" fill="#64748b" font-size="9">${(0).toFixed(dec)}</text>
      <text x="${ox+W}" y="${oy+8}" fill="${col}" font-size="10" text-anchor="end">${isNo3 ? 'NO3' : 'PO4'} (MT:${tgt.toFixed(dec)})</text>
      <polyline fill="none" stroke="${col}" stroke-width="2.2" points="${coords.map(c=>`${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ')}"/>
      ${coords.map(c=>`<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3" fill="${col}"/>`).join('')}`;
  },

  runPump(type, dir, inpId) {
    const sec = parseFloat(document.getElementById(inpId)?.value) || 5;
    this.cmd({ action: 'RUN_PUMP', type, dir, sec }, `Đã kích hoạt bơm ${type} (${sec}s)`);
  },
  calibReal(type) {
    const raw = document.getElementById(type === 'NO3' ? 'np_real_no3' : 'np_real_po4').value.replace(',', '.');
    const v = parseFloat(raw);
    if (isNaN(v) || v < 0) return alert('Nhập giá trị đo thực tế hợp lệ (>= 0)!');
    this.cmd({ action: type === 'NO3' ? 'CALIB_NO3' : 'CALIB_PO4', val: v }, `🎯 Đã gửi hiệu chuẩn ${type} = ${v.toFixed(type === 'PO4' ? 2 : 1)} ppm!`);
    document.getElementById(type === 'NO3' ? 'np_real_no3' : 'np_real_po4').value = '';
  },
  saveConfig() {
    const num = (id) => parseFloat(document.getElementById(id).value);
    this.cmd({
      action: 'SET_CONFIG',
      sched_no3: document.getElementById('np_sched_no3').value.trim(),
      sched_po4: document.getElementById('np_sched_po4').value.trim(),
      tgt_no3: num('np_tgt_no3'), tgt_po4: num('np_tgt_po4'),
      no3_tol: num('np_tol_no3'), po4_tol: num('np_tol_po4'),
      alert_no3_min: num('np_min_no3'), alert_no3_max: num('np_max_no3'),
      alert_po4_min: num('np_min_po4'), alert_po4_max: num('np_max_po4'),
      flush_ml: num('np_flush_ml'), clean_ml: num('np_clean_ml')
    }, '💾 Đã đồng bộ toàn bộ cấu hình N-P xuống máy!');
  },
  saveCalib() {
    const num = (id) => parseFloat(document.getElementById(id).value);
    this.cmd({
      action: 'SET_CALIB',
      s_sec: num('np_s_sec'), s_ml: num('np_s_ml'),
      d_sec: num('np_d_sec'), d_ml: num('np_d_ml'),
      rn1_s: num('np_rn1_s'), rn1_m: num('np_rn1_m'),
      rn2_s: num('np_rn2_s'), rn2_m: num('np_rn2_m'),
      rp1_s: num('np_rp1_s'), rp1_m: num('np_rp1_m'),
      rp2_s: num('np_rp2_s'), rp2_m: num('np_rp2_m')
    }, '💾 Đã lưu hiệu chuẩn 6 bơm!');
  },
  saveVolumes() {
    const num = (id) => parseFloat(document.getElementById(id).value);
    this.cmd({
      action: 'SET_VOLUMES',
      m_r_n1: num('np_mx_n1'), m_r_n2: num('np_mx_n2'),
      m_r_p1: num('np_mx_p1'), m_r_p2: num('np_mx_p2'),
      m_w: num('np_mx_w')
    }, '💾 Đã lưu dung tích 5 bình!');
  }
};

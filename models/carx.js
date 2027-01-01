// =================================================================
// GIAO DIEN DIEU KHIEN CHI TIET CHO DONG MAY: CARX_PH_S3
// (pH Controller & Stepper Dosing Pump cho Lo Canxi - Dong bo 4G)
// =================================================================
window.MACCA_MODELS = window.MACCA_MODELS || {};

window.MACCA_MODELS.CARX_PH_S3 = {
  _ctx: null,
  _configLoaded: false,
  _lastTel: {},

  render(mountEl, ctx) {
    this._ctx = ctx;
    this._configLoaded = false;
    this._lastTel = {};

    mountEl.innerHTML = `
      <!-- 2 THE TRANG THAI SONG SONG TREN DAU (DUAL TOP CARDS) -->
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px; margin:8px 0;">
        <!-- THE 1: pH LO CANXI & CO2 -->
        <div class="card center" style="margin:0; padding:12px 10px;">
          <div style="font-size:11px; color:#94a3b8; font-weight:700;">🫧 pH LÒ CANXI</div>
          <div id="cx_ph_val" style="font-size:32px; font-weight:800; color:#38bdf8; margin:4px 0;">---</div>
          <div style="font-size:11px; color:#cbd5e1;">Mục tiêu: <b id="cx_ph_sp">--</b> ±<span id="cx_ph_hy">--</span></div>
          <div style="margin-top:6px;">
            <span id="cx_co2_badge" class="badge badge-off">CO2: ĐÓNG</span>
          </div>
          <div style="font-size:10px; color:#94a3b8; margin-top:5px;">
            🌡️ <b id="cx_temp">--.-°C</b> • Hôm nay: <b id="cx_co2_min">0</b>p
          </div>
        </div>

        <!-- THE 2: BOM BUOC & MASTER KH -->
        <div class="card center" style="margin:0; padding:12px 10px;">
          <div style="font-size:11px; color:#94a3b8; font-weight:700;">⚙️ BƠM BƯỚC / KH</div>
          <div id="cx_flow_val" style="font-size:28px; font-weight:800; color:#34d399; margin:6px 0 4px 0;">--.-</div>
          <div style="font-size:11px; color:#cbd5e1;">ml/phút • Đã bơm: <b id="cx_dose_today">0</b> ml</div>
          <div style="margin-top:6px;">
            <span id="cx_pump_badge" class="badge badge-off">Đang dừng</span>
          </div>
          <div style="font-size:10px; color:#94a3b8; margin-top:5px;">
            Master KH: <b id="cx_kh_top" style="color:#38bdf8;">---</b> dKH
          </div>
        </div>
      </div>

      <!-- THANH TRANG THAI & SUC KHOE PHAN CUNG -->
      <div class="card" style="padding:10px 12px; margin-top:8px;">
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; color:#94a3b8; margin-bottom:6px;">
          <span id="cx_time">🕰️ --:--</span>
          <span id="cx_fw_rssi">FW --- | Wi-Fi ---</span>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
          <span id="cx_status" class="badge badge-on">Đang đồng bộ Cloud...</span>
          <div style="font-size:10px; color:#94a3b8;">
            <span id="cx_hw_ads">ADS:--</span> • <span id="cx_hw_iso">B0505:--</span> • <span id="cx_hw_ds">DS18:--</span>
          </div>
        </div>
        <div id="cx_alarm_box" class="alert-banner hidden" style="margin-top:8px; margin-bottom:0; font-size:12px;"></div>
      </div>

      <!-- 5 TAB CHUC NANG CHINH -->
      <div class="tab-container">
        <button class="tab-btn active" onclick="MACCA_MODELS.CARX_PH_S3.switchTab('cx_tab_ctrl', this)">⚙️ Điều Khiển</button>
        <button class="tab-btn" onclick="MACCA_MODELS.CARX_PH_S3.switchTab('cx_tab_master', this)">🔗 Master KH</button>
        <button class="tab-btn" onclick="MACCA_MODELS.CARX_PH_S3.switchTab('cx_tab_calib', this)">⚖️ Hiệu Chuẩn</button>
        <button class="tab-btn" onclick="MACCA_MODELS.CARX_PH_S3.switchTab('cx_tab_cfg', this)">🔧 Cài Đặt</button>
        <button class="tab-btn" onclick="MACCA_MODELS.CARX_PH_S3.switchTab('cx_tab_his', this)">📜 Lịch Sử</button>
      </div>

      <!-- TAB 1: DIEU KHIEN BOM BUOC & VAN CO2 -->
      <div id="cx_tab_ctrl" class="tab-content active">
        <div class="card">
          <div class="section-title">⚙️ BƠM ĐỊNH LƯỢNG BƯỚC (STEPPER)</div>
          <div class="row" style="flex-direction:column; align-items:stretch; gap:8px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span style="font-size:13px; font-weight:700;">Lưu lượng chạy Auto (ml/phút):</span>
              <div class="flex-manual">
                <button class="btn-ctrl btn-off" onclick="MACCA_MODELS.CARX_PH_S3.nudgeFlow(-1)">-1</button>
                <input type="number" id="cx_flow_inp" step="0.5" min="0.5" max="200" value="15.0" style="width:68px;">
                <button class="btn-ctrl btn-off" onclick="MACCA_MODELS.CARX_PH_S3.nudgeFlow(1)">+1</button>
              </div>
            </div>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-green" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.CARX_PH_S3.setPumpAuto()">▶️ CHẠY AUTO</button>
              <button class="btn btn-red" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.CARX_PH_S3.cmd({action:'PUMP_STOP'}, '⏸️ Đã dừng bơm bước')">⏸️ DỪNG BƠM</button>
            </div>
          </div>

          <div class="row">
            <div style="font-size:12px; font-weight:700;">💧 Châm thử chính xác:</div>
            <div class="flex-manual">
              <input type="number" id="cx_dose_ml" step="1" min="1" max="500" value="10" style="width:64px;"> <span style="font-size:11px;">ml</span>
              <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.CARX_PH_S3.doseMlNow()">BƠM NGAY</button>
            </div>
          </div>

          <div class="section-title">💨 XẢ KHÍ LÒ / MỒI ỐNG (GAS PURGE)</div>
          <div class="row" style="flex-direction:column; align-items:stretch; gap:8px;">
            <div style="display:flex; gap:8px;">
              <div style="flex:1;"><label>Tốc độ xả (ml/p):</label><input type="number" id="cx_prime_flow" step="5" value="90"></div>
              <div style="flex:1;"><label>Thời gian (giây):</label><input type="number" id="cx_prime_sec" step="5" value="30"></div>
            </div>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-primary" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.CARX_PH_S3.runPrime(false)">💨 Xả khí thuận</button>
              <button class="btn btn-orange" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.CARX_PH_S3.runPrime(true)">↩️ Hút ngược ống</button>
            </div>
          </div>

          <div class="section-title">🫧 VAN ĐIỆN TỪ CO2 & NGƯỠNG pH</div>
          <div style="display:flex; gap:6px; margin-bottom:10px;">
            <button id="cx_btn_co2_auto" class="btn btn-primary" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.CARX_PH_S3.cmd({action:'CO2_MODE', mode:'AUTO'}, 'Chuyển Van CO2 sang AUTO')">AUTO</button>
            <button id="cx_btn_co2_on" class="btn btn-orange" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.CARX_PH_S3.cmd({action:'CO2_MODE', mode:'ON'}, 'Đã MỞ TAY Van CO2')">MỞ TAY</button>
            <button id="cx_btn_co2_off" class="btn btn-ghost" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.CARX_PH_S3.cmd({action:'CO2_MODE', mode:'OFF'}, 'Đã TẮT TAY Van CO2')">TẮT TAY</button>
          </div>
          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>pH Setpoint (Mục tiêu):</label><input type="number" id="cx_sp_quick" step="0.01" min="5.8" max="7.8"></div>
            <div class="form-group" style="flex:1;"><label>Độ trễ Hysteresis (±pH):</label><input type="number" id="cx_hy_quick" step="0.01" min="0.01" max="0.30"></div>
          </div>
          <button class="btn btn-green" onclick="MACCA_MODELS.CARX_PH_S3.saveQuickPh()">💾 LƯU NGƯỠNG pH LÒ</button>
        </div>
      </div>

      <!-- TAB 2: VONG KIN MASTER KH (NHAN TU AUTO dKH S3) -->
      <div id="cx_tab_master" class="tab-content">
        <div class="card">
          <div class="section-title">🔗 VÒNG KÍN CLOSED-LOOP (NHẬN KH TỪ MASTER)</div>
          <div style="background:rgba(14,165,233,0.1); border:1px solid rgba(56,189,248,0.35); border-radius:10px; padding:12px; margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; align-items:baseline;">
              <span style="font-size:12px; color:#94a3b8;">KH Master mới nhất:</span>
              <span style="font-size:24px; font-weight:800; color:#38bdf8;" id="cx_m_kh">--- dKH</span>
            </div>
            <div style="font-size:11px; color:#cbd5e1; margin-top:4px;">
              Nguồn: <b id="cx_m_src" style="color:#34d399;">---</b> • Lúc: <b id="cx_m_time">--:--</b> • Chuỗi cùng chiều: <b id="cx_m_dir">0</b>
            </div>
            <div style="font-size:11px; color:#fcd34d; margin-top:6px; padding-top:6px; border-top:1px solid rgba(51,65,85,0.6);">
              ➡️ <span id="cx_m_act">Chưa nhận gói KH nào.</span>
            </div>
          </div>

          <div class="verify-box">
            <div>
              <div style="font-size:13px; font-weight:700;">🔄 Tự động chỉnh bơm theo KH Master</div>
              <div style="font-size:11px; color:#94a3b8;">KH thấp &rarr; tăng bơm • KH cao &rarr; giảm bơm</div>
            </div>
            <label class="switch" style="margin:0;"><input type="checkbox" id="cx_cl_en" checked><span class="slider"></span></label>
          </div>

          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>KH Mục tiêu (dKH):</label><input type="number" id="cx_kh_tgt" step="0.05"></div>
            <div class="form-group" style="flex:1;"><label>Vùng chết Deadband (±):</label><input type="number" id="cx_kh_db" step="0.02"></div>
          </div>
          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>% Chỉnh bơm / lần đo:</label><input type="number" id="cx_kh_pct" step="0.5"></div>
            <div class="form-group" style="flex:1;"><label>Lọc nhảy đột biến Max:</label><input type="number" id="cx_kh_jump" step="0.1"></div>
          </div>

          <div class="verify-box" style="background:rgba(245,158,11,0.08); border-color:rgba(245,158,11,0.35);">
            <div>
              <div style="font-size:12px; font-weight:700;">⬇️ Tự hạ pH lò khi bơm chạm trần Max</div>
              <div style="font-size:11px; color:#94a3b8;">Hạ -0.05 pH mỗi chu kỳ tới ngưỡng giới hạn</div>
            </div>
            <label class="switch" style="margin:0;"><input type="checkbox" id="cx_auto_low_ph"><span class="slider"></span></label>
          </div>
          <div class="form-group"><label>Giới hạn pH hạ tối thiểu (phAutoMinLimit):</label><input type="number" id="cx_ph_automin" step="0.05"></div>

          <button class="btn btn-green" onclick="MACCA_MODELS.CARX_PH_S3.saveAllConfig()">💾 LƯU CẤU HÌNH VÒNG KÍN</button>

          <div class="section-title" style="margin-top:14px;">🧪 GIẢ LẬP GỬI KH ĐỂ TEST VÒNG KÍN</div>
          <div class="row">
            <span style="font-size:12px;">Nhập thử dKH:</span>
            <div class="flex-manual">
              <input type="number" id="cx_test_kh_inp" step="0.1" value="7.5" style="width:68px;">
              <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.CARX_PH_S3.sendTestKh()">TEST NGAY</button>
            </div>
          </div>
          <div style="font-size:11px; color:#94a3b8; margin-top:4px;">* Để ghép nối tự động với máy Auto dKH S3: mở thiết bị <b>Auto dKH S3</b> &rarr; tab <b>🔗 Ngoại Vi</b> &rarr; bấm <b>Quét tìm thiết bị</b> rồi chọn đúng máy CaRx này.</div>
        </div>
      </div>

      <!-- TAB 3: HIEU CHUAN pH 2 DIEM & BOM BUOC -->
      <div id="cx_tab_calib" class="tab-content">
        <div class="card">
          <div class="section-title">⚖️ HIỆU CHUẨN ĐẦU DÒ pH (2 ĐIỂM)</div>
          <div class="verify-box" style="background:rgba(245,158,11,0.1); border-color:rgba(245,158,11,0.45);">
            <div>
              <div style="font-size:13px; font-weight:700; color:#fcd34d;">🛡️ Chế độ Hiệu chuẩn pH</div>
              <div style="font-size:11px; color:#cbd5e1;">Khóa cứng TẮT CO2 + đọc mV trực tiếp không trễ (tự tắt sau 5p)</div>
            </div>
            <label class="switch" style="margin:0;">
              <input type="checkbox" id="cx_cal_ph_mode" onchange="MACCA_MODELS.CARX_PH_S3.cmd({action:'CALIB_PH_MODE', val:this.checked}, this.checked ? '🛡️ Đã BẬT chế độ Hiệu chuẩn pH (Tắt CO2)' : 'Đã thoát chế độ Hiệu chuẩn pH')">
              <span class="slider"></span>
            </label>
          </div>

          <div class="calib-box">
            <div style="display:flex; justify-content:space-between; font-size:12px;">
              <span>Vi sai A0-A1: <b id="cx_cal_mv" style="color:#38bdf8;">-- mV</b></span>
              <span>Dao động: <b id="cx_cal_jit">±-- mV</b></span>
            </div>
            <div style="display:flex; justify-content:space-between; font-size:11px; color:#94a3b8; margin-top:4px;">
              <span>A0: <b id="cx_cal_a0">--</b>mV | A1: <b id="cx_cal_a1">--</b>mV</span>
              <span id="cx_cal_stab" style="font-weight:700;">Đang đo...</span>
            </div>
            <div style="font-size:11px; color:#cbd5e1; margin-top:4px;">
              Độ dốc Slope: <b id="cx_cal_slope" style="color:#f59e0b;">-- mV/pH</b> • Đã lưu: <span id="cx_cal_saved">---</span>
            </div>

            <div class="row" style="margin-top:10px;">
              <div style="font-size:12px;">Điểm 1 (VD 7.00):</div>
              <div class="flex-manual">
                <input type="number" id="cx_cal_p1" step="0.01" value="7.00" style="width:66px;">
                <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.CARX_PH_S3.savePhPoint(1)">📌 Lưu Đ1</button>
              </div>
            </div>
            <div class="row">
              <div style="font-size:12px;">Điểm 2 (VD 4.00):</div>
              <div class="flex-manual">
                <input type="number" id="cx_cal_p2" step="0.01" value="4.00" style="width:66px;">
                <button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.CARX_PH_S3.savePhPoint(2)">📌 Lưu Đ2</button>
              </div>
            </div>
          </div>

          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>Tinh chỉnh Offset pH:</label><input type="number" id="cx_ph_off" step="0.01"></div>
            <div class="form-group" style="flex:1;"><label>Offset nhiệt độ (°C):</label><input type="number" id="cx_temp_off" step="0.1"></div>
          </div>
          <div class="verify-box">
            <span style="font-size:12px; font-weight:700;">🌡️ Bù nhiệt tự động (ATC)</span>
            <label class="switch" style="margin:0;"><input type="checkbox" id="cx_atc" checked><span class="slider"></span></label>
          </div>

          <div class="section-title" style="margin-top:14px;">💧 HIỆU CHUẨN BƠM BƯỚC (STEPS / ML)</div>
          <div class="row">
            <span style="font-size:12px;">Bơm đo (giây):</span>
            <div class="flex-manual">
              <input type="number" id="cx_pcal_sec" value="60" min="10" max="180" style="width:62px;">
              <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.CARX_PH_S3.startPumpCalib()">▶️ Bắt đầu</button>
              <button class="btn-ctrl btn-off" onclick="MACCA_MODELS.CARX_PH_S3.cmd({action:'PUMP_STOP'}, 'Đã dừng hiệu chuẩn bơm')">⏹ Dừng</button>
            </div>
          </div>

          <div id="cx_pcal_save_box" class="calib-box hidden">
            <div style="font-size:12px; color:#34d399; font-weight:700;">✅ Bơm đo hoàn tất (<span id="cx_pcal_steps">0</span> bước)!</div>
            <div class="row" style="margin-top:6px;">
              <span style="font-size:12px;">Thể tích đo được (ml):</span>
              <div class="flex-manual">
                <input type="number" id="cx_pcal_ml" step="0.1" placeholder="VD: 30.0" style="width:74px;">
                <button class="btn-ctrl" style="background:#10b981;" onclick="MACCA_MODELS.CARX_PH_S3.savePumpCalib()">🎯 Tính Steps</button>
              </div>
            </div>
          </div>

          <div class="form-group" style="margin-top:8px;"><label>Hệ số Steps / ml hiện tại (sửa tay được):</label><input type="number" id="cx_steps_ml" step="10"></div>
          <div class="verify-box">
            <span style="font-size:12px; font-weight:700;">🔄 Đảo chiều quay mặc định của bơm</span>
            <label class="switch" style="margin:0;"><input type="checkbox" id="cx_dir_inv"><span class="slider"></span></label>
          </div>
          <button class="btn btn-green" onclick="MACCA_MODELS.CARX_PH_S3.saveAllConfig()">💾 LƯU THÔNG SỐ HIỆU CHUẨN</button>
        </div>
      </div>

      <!-- TAB 4: CAI DAT AN TOAN & NANG CAO -->
      <div id="cx_tab_cfg" class="tab-content">
        <div class="card">
          <div class="section-title">🛡️ AN TOÀN LÒ CANXI & CO2</div>
          <div class="form-group"><label>pH tối thiểu an toàn (cắt cứng CO2):</label><input type="number" id="cx_ph_min" step="0.05"></div>
          <div class="form-group"><label>Thời gian mở CO2 liên tục tối đa (phút):</label><input type="number" id="cx_co2_max" step="1"></div>
          <div class="verify-box">
            <span style="font-size:12px; font-weight:700;">⚡ Relay CO2 kích mức thấp (Active Low)</span>
            <label class="switch" style="margin:0;"><input type="checkbox" id="cx_co2_low"><span class="slider"></span></label>
          </div>

          <div class="section-title">⚙️ GIỚI HẠN BƠM ĐỊNH LƯỢNG</div>
          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>Min Flow (ml/p):</label><input type="number" id="cx_p_min" step="0.5"></div>
            <div class="form-group" style="flex:1;"><label>Max Flow (ml/p):</label><input type="number" id="cx_p_max" step="1"></div>
          </div>
          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>Tốc độ xả khí (ml/p):</label><input type="number" id="cx_pr_flow" step="5"></div>
            <div class="form-group" style="flex:1;"><label>Xả khí tối đa (giây):</label><input type="number" id="cx_pr_max" step="5"></div>
          </div>

          <div class="section-title">🤖 CẢNH BÁO TELEGRAM (TÙY CHỌN)</div>
          <div class="verify-box"><span style="font-size:12px;">Bật Telegram Bot</span><label class="switch" style="margin:0;"><input type="checkbox" id="cx_tg_en"><span class="slider"></span></label></div>
          <div class="verify-box"><span style="font-size:12px;">Báo khi nhận KH Master</span><label class="switch" style="margin:0;"><input type="checkbox" id="cx_tg_kh"><span class="slider"></span></label></div>
          <div class="verify-box"><span style="font-size:12px;">Báo cảnh báo an toàn (pH/CO2/Nguồn)</span><label class="switch" style="margin:0;"><input type="checkbox" id="cx_tg_al"><span class="slider"></span></label></div>
          <div class="verify-box"><span style="font-size:12px;">Báo thao tác trên Web</span><label class="switch" style="margin:0;"><input type="checkbox" id="cx_tg_web"><span class="slider"></span></label></div>

          <button class="btn btn-green" onclick="MACCA_MODELS.CARX_PH_S3.saveAllConfig()">💾 LƯU TOÀN BỘ CÀI ĐẶT QUA 4G</button>
        </div>
      </div>

      <!-- TAB 5: LICH SU & THONG TIN MAY -->
      <div id="cx_tab_his" class="tab-content">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span class="section-title" style="margin:0;">📈 LỊCH SỬ HOẠT ĐỘNG THEO NGÀY</span>
            <button class="btn btn-ghost btn-sm" onclick="if(confirm('Xóa toàn bộ lịch sử?')) MACCA_MODELS.CARX_PH_S3.cmd({action:'CLEAR_HISTORY'}, 'Đã xóa lịch sử!')">Xóa hết</button>
          </div>
          <div style="background:#0f172a; border:1px solid var(--border); border-radius:8px; padding:8px; margin-bottom:10px;">
            <svg id="cx_ph_chart" viewBox="0 0 360 110" style="width:100%; height:110px; display:block;"></svg>
          </div>
          <div class="scroll-table">
            <table>
              <thead><tr><th>Ngày</th><th>pH TB (Min-Max)</th><th>Bơm (ml)</th><th>CO2</th><th>KH</th></tr></thead>
              <tbody id="cx_his_rows"><tr><td colspan="5">Chưa có dữ liệu</td></tr></tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="section-title">ℹ️ THÔNG TIN & CHẨN ĐOÁN PHẦN CỨNG</div>
          <div class="row"><span>Mã định danh</span><b style="font-family:monospace; color:#38bdf8;">${ctx.devId}</b></div>
          <div class="row"><span>Dòng máy</span><b>${ctx.model}</b></div>
          <div class="row"><span>Phiên bản Firmware</span><b id="cx_info_fw">---</b></div>
          <div class="row"><span>Mạng Wi-Fi / IP Local</span><b id="cx_info_net">---</b></div>
          <div class="row"><span>Lý do boot / I2C Recover</span><b id="cx_info_diag">---</b></div>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.CARX_PH_S3.cmd({action:'SHOW_QR'}, 'Đã bật mã QR trên màn hình OLED (45s)')">📱 Hiện lại mã QR trên OLED (45s)</button>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.CARX_PH_S3.cmd({action:'SYNC_TIME', epoch: Math.floor(Date.now()/1000)}, 'Đã gửi lệnh đồng bộ giờ')">🕰️ Đồng bộ giờ từ điện thoại</button>
          <button class="btn btn-ghost" onclick="if(confirm('Khởi động lại máy pH Controller từ xa?')) MACCA_MODELS.CARX_PH_S3.cmd({action:'REBOOT'}, 'Đang khởi động lại...')">🔄 Khởi động lại máy từ xa</button>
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

  cmd(payload, msg) {
    if (this._ctx) this._ctx.sendCmd(payload, msg);
  },

  onInfo(d) {
    const fwEl = document.getElementById('cx_fw_rssi');
    if (fwEl) fwEl.innerText = `FW ${d.fw_version || '5.1.0'} | Wi-Fi ${d.rssi || '--'} dBm`;
    const iFw = document.getElementById('cx_info_fw');
    const iNet = document.getElementById('cx_info_net');
    if (iFw) iFw.innerText = d.fw_version || '---';
    if (iNet) iNet.innerText = (d.ip || '---') + ` (${d.rssi || '--'} dBm)`;
  },

  onTelemetry(d) {
    this._lastTel = d || {};
    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };

    // Dual top cards
    setT('cx_ph_val', (d.ph_valid && d.ph > 0) ? Number(d.ph).toFixed(2) : 'ERR');
    setT('cx_ph_sp', Number(d.ph_setpoint || 6.55).toFixed(2));
    setT('cx_ph_hy', Number(d.ph_hyst || 0.03).toFixed(2));
    setT('cx_temp', `${Number(d.temp_c || 25).toFixed(1)}°C`);
    setT('cx_co2_min', String(d.co2_min_today || 0));

    const co2B = document.getElementById('cx_co2_badge');
    if (co2B) {
      const mNames = ['AUTO', 'MỞ TAY', 'TẮT TAY'];
      const mLbl = mNames[d.co2_mode || 0] || 'AUTO';
      co2B.className = d.co2_on ? 'badge badge-on' : 'badge badge-off';
      co2B.innerText = `CO2: ${d.co2_on ? 'ĐANG MỞ' : 'ĐÓNG'} (${mLbl})`;
    }

    setT('cx_flow_val', Number(d.flow_ml_min || 0).toFixed(1));
    setT('cx_dose_today', Number(d.dose_today_ml || 0).toFixed(0));
    setT('cx_kh_top', (d.master_has && d.master_kh > 0) ? Number(d.master_kh).toFixed(2) : '---');

    const pB = document.getElementById('cx_pump_badge');
    if (pB) {
      const pm = d.pump_mode || 0;
      const pNames = ['AUTO', 'DỪNG', d.pump_rev ? 'HÚT NGƯỢC' : 'XẢ KHÍ', 'CHÂM THỬ', 'CALIB'];
      pB.className = d.pump_run ? 'badge badge-on' : 'badge badge-off';
      pB.innerText = d.pump_run ? `● ${pNames[pm] || 'RUN'}` : `○ ${pNames[pm] || 'OFF'}`;
    }

    // Status & hardware bar
    setT('cx_time', '🕰️ ' + (d.time || '--:--'));
    setT('cx_status', d.status || 'Sẵn sàng');
    const setHw = (id, lbl, ok) => {
      const el = document.getElementById(id);
      if (el) { el.innerText = `${lbl}:${ok ? 'OK' : 'LỖI'}`; el.style.color = ok ? '#34d399' : '#f87171'; }
    };
    setHw('cx_hw_ads', 'ADS1115', d.ads_ok);
    setHw('cx_hw_iso', 'B0505S', d.iso_ok);
    setHw('cx_hw_ds', 'DS18B20', d.ds_ok);

    // Alarms summary
    const alarms = [];
    if (d.estop) alarms.push('🛑 ĐANG DỪNG KHẨN CẤP');
    if (!d.ads_ok) alarms.push('⚠️ Mất kết nối I2C ADS1115');
    if (!d.iso_ok) alarms.push('⚠️ Lỗi nguồn cách ly B0505S (A0/A1 bất thường)');
    if (d.ph_low_alarm) alarms.push('🚨 CẢNH BÁO pH LÒ THẤP DƯỚI NGƯỠNG AN TOÀN');
    if (d.co2_timeout) alarms.push('⚠️ CẢNH BÁO VAN CO2 MỞ QUÁ GIỜ (KIỂM TRA BÌNH CO2)');
    const aBox = document.getElementById('cx_alarm_box');
    if (aBox) {
      aBox.classList.toggle('hidden', alarms.length === 0);
      aBox.innerHTML = alarms.join('<br>');
    }

    // Master tab
    setT('cx_m_kh', (d.master_has && d.master_kh > 0) ? `${Number(d.master_kh).toFixed(2)} dKH` : '--- dKH');
    setT('cx_m_src', d.master_src || 'Chưa có');
    setT('cx_m_time', d.master_time || '--:--');
    setT('cx_m_dir', String(d.dir_cnt || 0));
    setT('cx_m_act', d.master_act || '---');

    // Calib tab live signals
    const calChk = document.getElementById('cx_cal_ph_mode');
    if (calChk && document.activeElement !== calChk) calChk.checked = !!d.calib_ph_mode;
    setT('cx_cal_mv', `${Number(d.diff_mv || 0).toFixed(2)} mV`);
    setT('cx_cal_jit', `±${Number(d.jitter_mv || 0).toFixed(2)} mV`);
    setT('cx_cal_a0', String(d.a0_mv || 0));
    setT('cx_cal_a1', String(d.a1_mv || 0));
    setT('cx_cal_slope', `${Number(d.slope_mv || 0).toFixed(1)} mV/pH`);
    const stEl = document.getElementById('cx_cal_stab');
    if (stEl) {
      stEl.innerText = d.ph_stable ? '✅ ỔN ĐỊNH (Lưu được)' : '⏳ Đợi ổn định...';
      stEl.style.color = d.ph_stable ? '#34d399' : '#fcd34d';
    }

    const pCalBox = document.getElementById('cx_pcal_save_box');
    if (pCalBox) pCalBox.classList.toggle('hidden', !d.calib_ready);
    setT('cx_pcal_steps', String(d.calib_steps || 0));

    // Diagnostics
    setT('cx_info_diag', `${d.reset_reason || '---'} / I2C Rec: ${d.i2c_rec || 0}`);
  },

  onConfig(d) {
    if (this._configLoaded && document.activeElement && document.activeElement.tagName === 'INPUT') return;
    this._configLoaded = true;
    const setV = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
    const setC = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.checked = !!v; };

    setV('cx_flow_inp', d.pumpFlowMlMin);
    setV('cx_prime_flow', d.primeFlowMlMin);
    setV('cx_sp_quick', d.phSetpoint);
    setV('cx_hy_quick', d.phHysteresis);

    setC('cx_cl_en', d.closedLoopEnabled);
    setV('cx_kh_tgt', d.khTarget);
    setV('cx_kh_db', d.khDeadband);
    setV('cx_kh_pct', d.khAdjustPct);
    setV('cx_kh_jump', d.khMaxJump);
    setC('cx_auto_low_ph', d.autoLowerPhAtMax);
    setV('cx_ph_automin', d.phAutoMinLimit);

    setV('cx_cal_p1', d.calPh1);
    setV('cx_cal_p2', d.calPh2);
    const savedLbl = document.getElementById('cx_cal_saved');
    if (savedLbl) savedLbl.innerText = `pH${d.calPh1}(${d.calMv1}mV) / pH${d.calPh2}(${d.calMv2}mV)`;
    setV('cx_ph_off', d.phOffset);
    setV('cx_temp_off', d.tempOffset);
    setC('cx_atc', d.atcEnabled);
    setV('cx_steps_ml', d.stepsPerMl);
    setC('cx_dir_inv', d.pumpDirInvert);

    setV('cx_ph_min', d.phMinSafe);
    setV('cx_co2_max', d.co2MaxOnMin);
    setC('cx_co2_low', d.co2ActiveLow);
    setV('cx_p_min', d.pumpMinMlMin);
    setV('cx_p_max', d.pumpMaxMlMin);
    setV('cx_pr_flow', d.primeFlowMlMin);
    setV('cx_pr_max', d.primeMaxSec);
    setC('cx_tg_en', d.tgEnabled);
    setC('cx_tg_kh', d.tgNotifyKh);
    setC('cx_tg_al', d.tgNotifyAlarm);
    setC('cx_tg_web', d.tgNotifyWebOps);
  },

  onHistory(data) {
    const tbody = document.getElementById('cx_his_rows');
    const svg = document.getElementById('cx_ph_chart');
    if (!tbody || !svg) return;
    if (!data || data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5">Chưa có dữ liệu lịch sử</td></tr>';
      svg.innerHTML = '<text x="180" y="60" fill="#64748b" font-size="12" text-anchor="middle">Chưa có dữ liệu biểu đồ pH</text>';
      return;
    }
    let html = '';
    for (let i = data.length - 1; i >= 0; i--) {
      const it = data[i];
      html += `<tr>
        <td style="font-size:11px;">${it.date}</td>
        <td><b style="color:#38bdf8;">${Number(it.phAvg).toFixed(2)}</b> <span style="font-size:10px;color:#94a3b8;">(${Number(it.phMin).toFixed(2)}-${Number(it.phMax).toFixed(2)})</span></td>
        <td style="color:#34d399;">${Number(it.doseMl).toFixed(0)}</td>
        <td>${it.co2Min}p</td>
        <td>${it.kh > 0 ? Number(it.kh).toFixed(2) : '-'}</td>
      </tr>`;
    }
    tbody.innerHTML = html;

    // Ve bieu do pH trung binh theo ngay
    const pts = data.filter(p => Number(p.phAvg) > 0).slice(-20);
    if (!pts.length) {
      svg.innerHTML = '<text x="180" y="60" fill="#64748b" font-size="12" text-anchor="middle">Chưa có dữ liệu pH hợp lệ</text>';
      return;
    }
    const vals = pts.map(p => Number(p.phAvg));
    const minV = Math.floor((Math.min(...vals) - 0.2) * 10) / 10;
    const maxV = Math.ceil((Math.max(...vals) + 0.2) * 10) / 10;
    const span = Math.max(0.4, maxV - minV);
    const W = 335, H = 85, ox = 20, oy = 10;
    const coords = pts.map((p, idx) => ({
      x: ox + (pts.length === 1 ? W / 2 : (idx / (pts.length - 1)) * W),
      y: oy + H - ((Number(p.phAvg) - minV) / span) * H
    }));
    const poly = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const dots = coords.map(c => `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3" fill="#34d399"/>`).join('');
    svg.innerHTML = `
      <line x1="${ox}" y1="${oy}" x2="${ox+W}" y2="${oy}" stroke="#1e293b" stroke-dasharray="3"/>
      <line x1="${ox}" y1="${oy+H}" x2="${ox+W}" y2="${oy+H}" stroke="#1e293b"/>
      <text x="2" y="${oy+8}" fill="#64748b" font-size="9">${maxV.toFixed(1)}</text>
      <text x="2" y="${oy+H}" fill="#64748b" font-size="9">${minV.toFixed(1)}</text>
      <polyline fill="none" stroke="#10b981" stroke-width="2.2" points="${poly}"/>
      ${dots}`;
  },

  // --- ACTIONS ---
  nudgeFlow(delta) {
    const el = document.getElementById('cx_flow_inp');
    if (!el) return;
    let v = (parseFloat(el.value) || 15) + delta;
    if (v < 0.5) v = 0.5;
    el.value = v.toFixed(1);
  },

  setPumpAuto() {
    const flow = parseFloat(document.getElementById('cx_flow_inp').value);
    if (isNaN(flow) || flow < 0.5) return alert('Nhập lưu lượng >= 0.5 ml/phút!');
    this.cmd({ action: 'PUMP_AUTO', flow }, `▶️ Đã chạy bơm Auto (${flow.toFixed(1)} ml/phút)!`);
  },

  doseMlNow() {
    const ml = parseFloat(document.getElementById('cx_dose_ml').value);
    if (isNaN(ml) || ml < 0.5 || ml > 500) return alert('Nhập thể tích từ 0.5 đến 500 ml!');
    this.cmd({ action: 'PUMP_DOSE_ML', ml }, `💧 Đang bơm chính xác ${ml.toFixed(1)} ml!`);
  },

  runPrime(rev) {
    const flow = parseFloat(document.getElementById('cx_prime_flow').value) || 90;
    const sec = parseInt(document.getElementById('cx_prime_sec').value) || 30;
    this.cmd({ action: 'PUMP_PRIME', flow, sec, rev }, rev ? `↩️ Hút ngược ống ${sec}s!` : `💨 Xả khí lò ${sec}s (${flow} ml/p)!`);
  },

  saveQuickPh() {
    const phSetpoint = parseFloat(document.getElementById('cx_sp_quick').value);
    const phHysteresis = parseFloat(document.getElementById('cx_hy_quick').value);
    if (isNaN(phSetpoint) || phSetpoint < 5.8 || phSetpoint > 7.8) return alert('pH Setpoint phải từ 5.80 đến 7.80!');
    this.cmd({ action: 'SET_CONFIG', phSetpoint, phHysteresis }, `💾 Đã lưu ngưỡng pH ${phSetpoint.toFixed(2)} ±${phHysteresis.toFixed(2)}!`);
  },

  sendTestKh() {
    const dkh = parseFloat(document.getElementById('cx_test_kh_inp').value);
    if (isNaN(dkh) || dkh < 4 || dkh > 15) return alert('Nhập dKH thử nghiệm từ 4.0 đến 15.0!');
    this.cmd({ action: 'TEST_KH', dkh }, `🧪 Đã gửi giả lập ${dkh.toFixed(2)} dKH để test vòng kín!`);
  },

  savePhPoint(point) {
    const ph = parseFloat(document.getElementById(point === 1 ? 'cx_cal_p1' : 'cx_cal_p2').value);
    if (isNaN(ph) || ph < 3 || ph > 10) return alert('Giá trị dung dịch chuẩn pH không hợp lệ!');
    if (!confirm(`Lưu điện áp mV hiện tại làm Điểm chuẩn #${point} (pH ${ph.toFixed(2)})?`)) return;
    this.cmd({ action: 'CALIB_PH_POINT', point, ph }, `📌 Đã lưu Điểm chuẩn pH #${point} (${ph.toFixed(2)})!`);
  },

  startPumpCalib() {
    const sec = parseInt(document.getElementById('cx_pcal_sec').value) || 60;
    if (!confirm(`Chạy bơm hiệu chuẩn trong ${sec} giây? Hãy chuẩn bị cốc đong đầu ra!`)) return;
    this.cmd({ action: 'PUMP_CALIB_START', sec }, `▶️ Đang chạy bơm hiệu chuẩn ${sec}s...`);
  },

  savePumpCalib() {
    const ml = parseFloat(document.getElementById('cx_pcal_ml').value);
    if (isNaN(ml) || ml < 1) return alert('Nhập thể tích nước đo được >= 1.0 ml!');
    this.cmd({ action: 'PUMP_CALIB_SAVE', ml }, `🎯 Đã tính và lưu hệ số Steps/ml từ ${ml.toFixed(1)} ml!`);
    document.getElementById('cx_pcal_ml').value = '';
  },

  saveAllConfig() {
    const num = (id) => parseFloat(document.getElementById(id).value);
    const chk = (id) => !!document.getElementById(id).checked;
    this.cmd({
      action: 'SET_CONFIG',
      phSetpoint: num('cx_sp_quick'),
      phHysteresis: num('cx_hy_quick'),
      phMinSafe: num('cx_ph_min'),
      co2MaxOnMin: parseInt(document.getElementById('cx_co2_max').value) || 20,
      co2ActiveLow: chk('cx_co2_low'),
      phOffset: num('cx_ph_off'),
      tempOffset: num('cx_temp_off'),
      atcEnabled: chk('cx_atc'),
      stepsPerMl: num('cx_steps_ml'),
      pumpFlowMlMin: num('cx_flow_inp'),
      pumpMinMlMin: num('cx_p_min'),
      pumpMaxMlMin: num('cx_p_max'),
      primeFlowMlMin: num('cx_pr_flow'),
      primeMaxSec: parseInt(document.getElementById('cx_pr_max').value) || 60,
      pumpDirInvert: chk('cx_dir_inv'),
      closedLoopEnabled: chk('cx_cl_en'),
      khTarget: num('cx_kh_tgt'),
      khDeadband: num('cx_kh_db'),
      khAdjustPct: num('cx_kh_pct'),
      khMaxJump: num('cx_kh_jump'),
      autoLowerPhAtMax: chk('cx_auto_low_ph'),
      phAutoMinLimit: num('cx_ph_automin'),
      tgEnabled: chk('cx_tg_en'),
      tgNotifyKh: chk('cx_tg_kh'),
      tgNotifyAlarm: chk('cx_tg_al'),
      tgNotifyWebOps: chk('cx_tg_web')
    }, '💾 Đã đồng bộ toàn bộ cấu hình CaRx pH Controller xuống máy!');
  }
};

// =================================================================
// GIAO DIEN DIEU KHIEN CHI TIET CHO DONG MAY: AUTO_DKH_S3 (v1.1)
// - Ho tro Bat/Tat che do Auto Dose KH
// - Ho tro Tab Lien Ket Ngoai Vi (Master -> pH Controller Lo Canxi)
// - Tu dong chuyen Bom 4 thanh Bom Dose Doc Lap khi ghep noi & tra ve Auto KH khi ngat!
// =================================================================
window.MACCA_MODELS = window.MACCA_MODELS || {};

window.MACCA_MODELS.AUTO_DKH_S3 = {
  _ctx: null,
  _configLoaded: false,
  _extLinked: false,
  _indepLoaded: false,
  _lastTelemetry: {},

  render(mountEl, ctx) {
    this._ctx = ctx;
    this._configLoaded = false;
    this._extLinked = false;
    this._indepLoaded = false;
    this._lastTelemetry = {};

    mountEl.innerHTML = `
      <div class="card center">
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; color:#94a3b8; margin-bottom:6px;">
          <span id="dkh_srvTime">🕰️ --:--</span>
          <span id="dkh_fw_rssi">FW --- | Wi-Fi ---</span>
        </div>
        <div id="dkh_status" class="badge badge-on" style="margin-bottom:6px;">Đang đồng bộ Cloud...</div>
        <div style="font-size:13px; color:#94a3b8;">dKH (Độ kiềm thực tế)</div>
        <div class="dkh-val" id="dkh_val">---</div>
        <div style="font-size:12px; color:#94a3b8; margin-bottom:3px;">Thuốc thử điểm đổi màu: <b id="dkh_ratio" style="color:#38bdf8;">---</b> ml</div>
        <div id="dkh_dosed_line" style="font-size:12px; margin-bottom:3px;">📊 Tổng châm kỳ gần nhất: <b id="dkh_dosed" style="color:#34d399;">0.0 ml</b> (<span id="dkh_split">0/0</span>)</div>
        <div id="dkh_verify_badge" style="font-size:11px; color:#34d399; margin-bottom:3px;">🛡️ Test nâng cao: BẬT</div>
        <div id="dkh_smooth_badge" style="font-size:11px; color:#38bdf8; margin-bottom:8px;">🎛️ Lọc mịn: BẬT</div>

        <!-- BANNER CHE DO MASTER (CHI HIEN KHI DA GHEP NOI THIET BI NGOAI VI) -->
        <div id="dash_master_box" class="hidden" style="background:rgba(14,165,233,0.14); border:1.5px solid #38bdf8; border-radius:10px; padding:10px 12px; margin:10px 0; text-align:left;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
            <span style="font-size:12px; font-weight:800; color:#38bdf8;">🔗 MASTER &rarr; <span id="dash_ext_name">Thiết bị ngoại vi</span></span>
            <button class="btn-ctrl btn-on" style="padding:4px 8px; font-size:11px;" onclick="MACCA_MODELS.AUTO_DKH_S3.openExtTab()">Mở Tab Ngoại Vi</button>
          </div>
          <div style="font-size:11px; color:#cbd5e1; margin-top:4px;">
            Gửi dKH gần nhất: <b id="dash_ext_push" style="color:#34d399;">Chưa gửi</b>
          </div>
          <div style="font-size:11px; color:#fcd34d; margin-top:4px;">
            🧪 Bơm 4 đang tách thành <b>Bơm Dose Riêng</b>: <b id="dash_indep_info">---</b>
          </div>
        </div>

        <!-- CONG TAC BAT/TAT AUTO DOSE KH (HIEN KHI CHAY CHE DO AUTO KH NGUYEN BAN) -->
        <div id="dash_autodose_box" class="verify-box" style="text-align:left; background:rgba(14,165,233,0.08); border-color:rgba(56,189,248,0.35);">
          <div>
            <div style="font-size:13px; font-weight:700; color:#f8fafc;">💧 Chế độ Auto Dose KH (Bơm 4)</div>
            <div style="font-size:11px; color:#94a3b8; margin-top:2px;">Tự châm bù KH sau khi đo — <b id="autodose_state_lbl" style="color:#34d399;">ĐANG BẬT</b></div>
          </div>
          <label class="switch" style="margin:0;">
            <input type="checkbox" id="auto_dose_chk" checked onchange="MACCA_MODELS.AUTO_DKH_S3.toggleAutoDose(this)">
            <span class="slider"></span>
          </label>
        </div>

        <!-- HOP AI DOSING (AN KHI GHEP NGOAI VI, MO DI KHI TAT AUTO DOSE) -->
        <div id="dash_ai_box" class="ai-box">
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px;">
            <span style="color:#38bdf8; font-weight:bold;">🤖 Châm nền AI: <span id="dkh_ai_base_lbl" style="color:#34d399;">-- ml</span></span>
            <span style="color:#94a3b8;">HS AI: <b id="dkh_ai_factor_lbl" style="color:#f59e0b;">1.00</b></span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:7px;">
            <span style="font-size:11px; color:#cbd5e1;">Chỉnh tay liều duy trì (ml):</span>
            <div style="display:flex; gap:6px; align-items:center;">
              <input type="number" id="dkh_ai_base_quick" step="0.1" min="0" value="4.0" style="width:82px; text-align:center; padding:6px;">
              <button class="btn-ctrl" style="background:#10b981;" onclick="MACCA_MODELS.AUTO_DKH_S3.saveBaseDoseQuick()">Lưu</button>
            </div>
          </div>
        </div>

        <button class="btn btn-primary" onclick="MACCA_MODELS.AUTO_DKH_S3.cmd({action:'AUTO'}, 'Đã gửi lệnh chạy chu trình đo dKH qua 4G!')">⚡ CHẠY CHU TRÌNH ĐO dKH TỰ ĐỘNG</button>
      </div>

      <div class="tab-container">
        <button id="btn_tab_ctrl" class="tab-btn active" onclick="MACCA_MODELS.AUTO_DKH_S3.switchTab('dkh_tab_ctrl', this)">⚙️ Control</button>
        <button id="btn_tab_ext" class="tab-btn" onclick="MACCA_MODELS.AUTO_DKH_S3.switchTab('dkh_tab_ext', this)">🔗 Ngoại Vi</button>
        <button id="btn_tab_cfg" class="tab-btn" onclick="MACCA_MODELS.AUTO_DKH_S3.switchTab('dkh_tab_cfg', this)">🔧 Cài Đặt</button>
        <button id="btn_tab_fluid" class="tab-btn" onclick="MACCA_MODELS.AUTO_DKH_S3.switchTab('dkh_tab_fluid', this)">🧪 Bình</button>
        <button id="btn_tab_his" class="tab-btn" onclick="MACCA_MODELS.AUTO_DKH_S3.switchTab('dkh_tab_his', this)">📜 Lịch Sử</button>
        <button id="btn_tab_info" class="tab-btn" onclick="MACCA_MODELS.AUTO_DKH_S3.switchTab('dkh_tab_info', this)">ℹ️ Máy</button>
      </div>

      <!-- TAB 1: CONTROL -->
      <div id="dkh_tab_ctrl" class="tab-content active">
        <div class="card">
          <div class="section-title">CỤM TB6612 #1: BƠM NGOẠI VI 12V</div>
          <div class="row">
            <div style="font-size:13px; font-weight:700;">Hút Mẫu (12V):</div>
            <div class="flex-manual">
              <input type="number" id="sec_p1" value="5"> <span style="font-size:11px;">s</span>
              <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_DKH_S3.runPump(1,'FWD')">HÚT</button>
              <button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_DKH_S3.runPump(1,'REV')">XẢ</button>
            </div>
          </div>
          <div class="row">
            <div style="font-size:13px; font-weight:700;">Xả Thải (12V):</div>
            <div class="flex-manual">
              <input type="number" id="sec_p3" value="5"> <span style="font-size:11px;">s</span>
              <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_DKH_S3.runPump(3,'FWD')">HÚT XẢ</button>
            </div>
          </div>

          <div class="section-title">KHUẤY TỪ 12V (MOSFET GPIO 38)</div>
          <div class="row">
            <div style="font-size:13px;">PWM: <b id="lbl_pwm_stir" style="color:#38bdf8;">140</b></div>
            <div class="flex-manual">
              <input type="range" id="pwm_stir" min="40" max="255" value="140" style="width:95px;" oninput="document.getElementById('lbl_pwm_stir').innerText=this.value">
              <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_DKH_S3.cmd({action:'STIR_ON', pwm: parseInt(document.getElementById('pwm_stir').value)}, 'Bật khuấy từ')">BẬT</button>
              <button class="btn-ctrl btn-off" onclick="MACCA_MODELS.AUTO_DKH_S3.cmd({action:'STIR_OFF'}, 'Tắt khuấy từ')">TẮT</button>
            </div>
          </div>

          <div class="section-title">CỤM TB6612 #2: BƠM 3.3V PWM</div>
          <div class="row" style="flex-direction:column; align-items:stretch;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span style="font-size:13px; font-weight:700;">Bơm Thuốc Thử KH:</span>
              <div class="flex-manual">
                <input type="number" id="sec_p2" value="5"> <span style="font-size:11px;">s</span>
                <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_DKH_S3.runPump(2,'FWD')">BƠM</button>
                <button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_DKH_S3.runPump(2,'REV')">LÙI</button>
              </div>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; color:#94a3b8; margin-top:6px;">
              <span>PWM Bơm 2: <b id="lbl_pwm_p2" style="color:#38bdf8;">200</b>/255</span>
              <input type="range" id="pwm_p2" min="30" max="255" value="200" style="width:150px;" oninput="document.getElementById('lbl_pwm_p2').innerText=this.value">
            </div>
          </div>

          <div class="row" style="flex-direction:column; align-items:stretch;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span id="ctrl_p4_title" style="font-size:13px; font-weight:700;">Bơm Dosing Châm KH:</span>
              <div class="flex-manual">
                <input type="number" id="sec_p4" value="5"> <span style="font-size:11px;">s</span>
                <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_DKH_S3.runPump(4,'FWD')">BƠM</button>
                <button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_DKH_S3.runPump(4,'REV')">LÙI</button>
              </div>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; color:#94a3b8; margin-top:6px;">
              <span>PWM Bơm 4: <b id="lbl_pwm_p4" style="color:#38bdf8;">200</b>/255</span>
              <input type="range" id="pwm_p4" min="30" max="255" value="200" style="width:150px;" oninput="document.getElementById('lbl_pwm_p4').innerText=this.value">
            </div>
          </div>

          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_DKH_S3.saveConfig()">💾 LƯU MỨC ĐIỀU TỐC PWM</button>
        </div>
      </div>

      <!-- TAB 2: THIET BI NGOAI VI (MASTER -> SLAVE) & BOM DOSE DOC LAP -->
      <div id="dkh_tab_ext" class="tab-content">
        <div class="card">
          <div class="section-title">🔗 GHÉP NỐI MASTER &rarr; THIẾT BỊ NGOẠI VI (LÒ CANXI pH)</div>
          <div style="font-size:12px; color:#94a3b8; line-height:1.45; margin-bottom:10px;">
            Khi chọn ghép nối với thiết bị ngoại vi (như <b>pH Controller Lò Canxi</b>), máy Auto KH trở thành <b>Master</b> tự động gửi kết quả dKH sau mỗi lần đo, đồng thời tách <b>Bơm 4</b> thành <b>1 kênh Bơm Dose điều khiển riêng</b>. Khi ngắt kết nối, Bơm 4 tự trở về chức năng Auto KH nguyên bản.
          </div>

          <!-- TRANG THAI CHUA KET NOI -->
          <div id="ext_unlinked_box" style="background:rgba(148,163,184,0.1); border:1px dashed var(--border); border-radius:10px; padding:12px; text-align:center; margin-bottom:10px;">
            <div style="font-size:13px; font-weight:700; color:#cbd5e1;">⚪ Chưa liên kết thiết bị ngoại vi</div>
            <div style="font-size:11px; color:#94a3b8; margin-top:4px;">Bơm 4 hiện đang chạy theo chức năng <b>Auto KH nguyên bản</b>.</div>
          </div>

          <!-- TRANG THAI DA KET NOI -->
          <div id="ext_linked_box" class="hidden" style="background:rgba(16,185,129,0.12); border:1.5px solid #10b981; border-radius:10px; padding:12px; margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <span id="ext_mode_title" style="font-size:13px; font-weight:800; color:#34d399;">🟢 ĐÃ KẾT NỐI MASTER &rarr; SLAVE</span>
              <span id="ext_model_badge" class="model-pill">CARX_PH_S3</span>
            </div>
            <div style="font-size:15px; font-weight:800; color:#f8fafc; margin-top:6px;" id="ext_cur_name">---</div>
            <div style="font-size:11px; color:#cbd5e1; font-family:monospace; margin-top:2px;" id="ext_cur_addr">---</div>
            <div style="font-size:11px; color:#94a3b8; margin-top:6px;">
              Trạng thái gửi lệnh: <b id="ext_cur_push_st" style="color:#38bdf8;">---</b> (<span id="ext_cur_push_t">--:--</span>)
            </div>

            <!-- KHUNG CHON KENH BOM TRUC TIEP (CHI HIEN KHI GHEP VOI BOM DOSE 4/2 DAU - CO CHE 2) -->
            <div id="ext_doser_ch_box" class="hidden" style="background:rgba(15,23,42,0.65); border:1px solid rgba(56,189,248,0.4); border-radius:9px; padding:10px; margin-top:10px;">
              <div style="font-size:12px; font-weight:700; color:#38bdf8; margin-bottom:6px;">🎯 Cơ chế 2: Máy KH Master trực tiếp điều khiển 1 đầu bơm</div>
              <div style="display:flex; gap:6px; align-items:center;">
                <select id="ext_kh_ch_sel" style="flex:1;">
                  <option value="1">Đầu Bơm 1 (Kênh 1)</option>
                  <option value="2">Đầu Bơm 2 (Kênh 2)</option>
                  <option value="3" selected>Đầu Bơm 3 (Kênh 3)</option>
                  <option value="4">Đầu Bơm 4 (Kênh 4)</option>
                </select>
                <button class="btn-ctrl" style="background:#10b981; padding:9px 12px;" onclick="MACCA_MODELS.AUTO_DKH_S3.saveExtChannel()">💾 Lưu kênh</button>
              </div>
              <div style="display:flex; gap:6px; align-items:center; margin-top:8px;">
                <span style="font-size:11px; color:#cbd5e1;">Test châm từ xa:</span>
                <input type="number" id="ext_test_ml" value="1.0" step="0.1" min="0.1" max="50" style="width:66px; text-align:center; padding:6px;">
                <span style="font-size:11px;">ml</span>
                <button class="btn-ctrl btn-on" style="flex:1; padding:7px;" onclick="MACCA_MODELS.AUTO_DKH_S3.testRemoteDose()">💧 Châm thử</button>
              </div>
            </div>

            <div style="display:flex; gap:8px; margin-top:10px;">
              <button id="ext_push_btn" class="btn btn-primary" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.AUTO_DKH_S3.cmd({action:'EXT_PUSH_NOW'}, '📤 Đã đồng bộ tín hiệu sang thiết bị ngoại vi!')">📤 Gửi / Đồng bộ ngay</button>
              <button class="btn btn-red" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.AUTO_DKH_S3.unlinkExternal()">🔌 Ngắt kết nối</button>
            </div>
          </div>

          <!-- TIM KIEM & CHON THIET BI NGOAI VI -->
          <div class="section-title" style="margin-top:14px;">🔍 TÌM & CHỌN THIẾT BỊ NGOẠI VI</div>
          <button class="btn btn-primary" onclick="MACCA_MODELS.AUTO_DKH_S3.scanPeripheralDevices()">🔍 Quét tìm thiết bị trong hệ sinh thái Cloud</button>
          <div id="ext_scan_results" style="margin-top:8px;"></div>

          <details style="margin-top:10px; background:rgba(15,23,42,0.55); border:1px solid var(--border); border-radius:9px; padding:10px;">
            <summary style="cursor:pointer; font-size:12px; font-weight:700; color:#38bdf8;">➕ Nhập thủ công (Mã máy Cloud hoặc IP nội bộ LAN)</summary>
            <div style="margin-top:10px;">
              <div class="form-group"><label>Tên gợi nhớ thiết bị ngoại vi:</label><input type="text" id="ext_manual_name" placeholder="VD: Lò Canxi pH Controller"></div>
              <div class="form-group"><label>Mã máy Cloud (nếu có, dạng MAC_...):</label><input type="text" id="ext_manual_id" placeholder="VD: MAC_AABBCCDDEEFF" style="text-transform:uppercase; font-family:monospace;"></div>
              <div class="form-group"><label>IP nội bộ LAN (tùy chọn, VD 192.168.1.50):</label><input type="text" id="ext_manual_ip" placeholder="192.168.1.50"></div>
              <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_DKH_S3.linkManualExternal()">🔗 Kết nối thiết bị này</button>
            </div>
          </details>
        </div>

        <!-- BANG DIEU KHIEN BOM 4 DOC LAP (CHI KICH HOAT KHI DA GHEP NOI NGOAI VI) -->
        <div id="indep_locked_note" class="card center" style="color:#94a3b8; font-size:12px; border-style:dashed;">
          🧪 <b>Kênh Bơm Dose Độc Lập (Bơm 4)</b> sẽ tự động mở khóa ngay sau khi bạn chọn ghép nối một thiết bị ngoại vi ở khung trên.
        </div>

        <div id="indep_panel" class="card hidden" style="border-color:#0ea5e9;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="section-title" style="margin:0; color:#34d399;">🧪 BƠM 4: CHẾ ĐỘ BƠM DOSE ĐỘC LẬP</span>
            <span id="indep_badge" class="badge badge-off">Đang tắt lịch</span>
          </div>

          <div class="row" style="flex-direction:column; align-items:stretch; margin-top:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px;">
              <span>Đã châm hôm nay: <b id="indep_today_lbl" style="color:#38bdf8;">0.0 / 10.0 ml</b></span>
              <button class="btn btn-ghost btn-sm" onclick="if(confirm('Đưa bộ đếm đã châm hôm nay về 0 ml?')) MACCA_MODELS.AUTO_DKH_S3.cmd({action:'INDEP_RESET_TODAY'}, 'Đã reset bộ đếm hôm nay')">Reset ngày</button>
            </div>
            <div class="progress-wrap"><div id="indep_bar_today" class="progress-bar" style="width:0%; background:#38bdf8;"></div></div>
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; color:#94a3b8; margin-top:6px;">
              <span>Bình chứa Bơm 4 còn: <b id="indep_rem_lbl" style="color:#34d399;">--/-- ml</b></span>
              <button class="btn btn-primary btn-sm" style="padding:3px 8px; font-size:11px;" onclick="MACCA_MODELS.AUTO_DKH_S3.cmd({action:'REFILL', type:'dkh'}, 'Đã báo đầy bình Bơm 4')">Báo đầy bình</button>
            </div>
          </div>

          <!-- CHAM THU CONG NGAY THEO ML -->
          <div class="row" style="margin-top:8px;">
            <div style="font-size:12px; font-weight:700;">Châm thủ công ngay:</div>
            <div class="flex-manual">
              <input type="number" id="indep_manual_ml" step="0.1" min="0.1" value="2.0" style="width:66px;"> <span style="font-size:11px;">ml</span>
              <button class="btn-ctrl" style="background:#10b981;" onclick="MACCA_MODELS.AUTO_DKH_S3.doseIndepManual()">💧 CHÂM NGAY</button>
            </div>
          </div>

          <!-- CAI DAT LICH CHAM DOC LAP -->
          <div class="verify-box" style="margin-top:10px;">
            <div>
              <div style="font-size:13px; font-weight:700;">⏰ Lịch châm tự động hàng ngày</div>
              <div style="font-size:11px; color:#94a3b8;" id="indep_preview_lbl">Chia đều mỗi 6.0 giờ (2.50 ml/lần)</div>
            </div>
            <label class="switch" style="margin:0;">
              <input type="checkbox" id="indep_en_chk">
              <span class="slider"></span>
            </label>
          </div>

          <div class="form-group"><label>Tên dung dịch châm riêng:</label><input type="text" id="indep_name_inp" placeholder="VD: Magie / Trace / Amino / Canxi"></div>
          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>Tổng lượng châm (ml/ngày):</label><input type="number" id="indep_daily_inp" step="0.5" min="0" value="10.0" oninput="MACCA_MODELS.AUTO_DKH_S3.updateIndepPreview()"></div>
            <div class="form-group" style="flex:1;"><label>Số lần chia / 24h (1-24):</label><input type="number" id="indep_splits_inp" step="1" min="1" max="24" value="4" oninput="MACCA_MODELS.AUTO_DKH_S3.updateIndepPreview()"></div>
          </div>

          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_DKH_S3.saveIndepConfig()">💾 LƯU CẤU HÌNH BƠM DOSE RIÊNG</button>
        </div>
      </div>

      <!-- TAB 3: CALIB & CONFIG -->
      <div id="dkh_tab_cfg" class="tab-content">
        <div class="card">
          <div class="section-title">📅 HẸN GIỜ ĐO TỰ ĐỘNG MỖI NGÀY</div>
          <div class="form-group">
            <label>Các khung giờ đo (Cách nhau bằng dấu phẩy):</label>
            <input type="text" id="schedTimes" placeholder="08:00, 20:00">
            <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_DKH_S3.saveSchedule()">LƯU LỊCH HẸN GIỜ</button>
          </div>
        </div>

        <div class="card">
          <div class="section-title">⚖️ HIỆU CHUẨN THEO SỐ dKH THỰC TẾ</div>
          <div class="calib-box">
            <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:8px;">
              <span>Hệ số K tự tính: <b id="k_factor_lbl" style="color:#f59e0b;">8.640</b></span>
              <span style="color:#94a3b8;">Mẫu gần nhất: <b id="calib_ratio_lbl" style="color:#38bdf8;">---</b></span>
            </div>
            <div class="form-group">
              <label style="color:#fcd34d;">Nhập số dKH đo thực tế (Hanna / Salifert):</label>
              <input type="number" id="real_dkh_input" step="0.01" min="4" max="16" placeholder="Ví dụ: 8.50">
            </div>
            <button class="btn btn-orange" onclick="MACCA_MODELS.AUTO_DKH_S3.calibrateReal()">🎯 LƯU dKH THỰC & TỰ TÍNH HỆ SỐ K</button>
          </div>

          <div class="section-title">⚙️ CẤU HÌNH HỆ THỐNG & BỂ</div>
          <div class="verify-box">
            <div>
              <div style="font-size:13px; font-weight:700;">🛡️ Test nâng cao (Xác minh lần 2)</div>
              <div style="font-size:11px; color:#94a3b8;">Tự đo lại khi lệch &ge; 0.8 dKH — <b id="verify_state_lbl" style="color:#34d399;">ĐANG BẬT</b></div>
            </div>
            <label class="switch" style="margin:0;">
              <input type="checkbox" id="adv_verify_chk" checked onchange="MACCA_MODELS.AUTO_DKH_S3.toggleVerify(this)">
              <span class="slider"></span>
            </label>
          </div>

          <div class="verify-box" style="flex-direction:column; align-items:stretch; background:rgba(14,165,233,0.08); border-color:rgba(56,189,248,0.35);">
            <div style="display:flex; justify-content:space-between; align-items:center; width:100%;">
              <div>
                <div style="font-size:13px; font-weight:700; color:#38bdf8;">🎛️ Bộ lọc làm mịn (Triệt tiêu sai số cơ học)</div>
                <div style="font-size:11px; color:#94a3b8;">Giữ mốc cũ khi độ lệch ml nằm trong ngưỡng sai số bơm</div>
              </div>
              <label class="switch" style="margin:0;">
                <input type="checkbox" id="sm_en_chk" checked>
                <span class="slider"></span>
              </label>
            </div>
            <div style="display:flex; gap:8px; margin-top:8px;">
              <div class="form-group" style="flex:1; margin:0;"><label style="font-size:11px;">Ngưỡng sai số (± ml):</label><input type="number" id="sm_err_ml" step="0.01" min="0.00" max="0.50" value="0.06"></div>
              <div class="form-group" style="flex:1; margin:0;"><label style="font-size:11px;">Tỷ lệ giữ mốc cũ (%):</label><input type="number" id="sm_old_pct" step="1" min="0" max="99" value="90"></div>
            </div>
            <button class="btn btn-primary" style="margin:8px 0 0 0; padding:8px; font-size:12px;" onclick="MACCA_MODELS.AUTO_DKH_S3.saveSmoothQuick()">💾 LƯU RIÊNG BỘ LỌC LÀM MỊN</button>
          </div>

          <div class="form-group"><label>Mức dKH mong muốn (cũng gửi sang máy Master-Slave):</label><input type="number" id="target" step="0.1"></div>
          <div class="form-group"><label>Tổng thể tích nước hồ (Lít):</label><input type="number" id="volume" step="1"></div>
          <div class="form-group"><label>Định lượng dung dịch (ml/1dKH/100L):</label><input type="number" id="concentration" step="0.1"></div>
          <div class="form-group"><label style="color:#34d399;">🤖 Lượng châm nền AI (ml, 0 = tắt):</label><input type="number" id="ai_base_ml" step="0.1" min="0"></div>
          <div class="form-group"><label>Số lần chia liều giữa các lần đo:</label><input type="number" id="split_times" step="1"></div>
          <div class="form-group"><label style="color:#f59e0b;">Giới hạn tăng KH tối đa mỗi lần (dKH):</label><input type="number" id="max_dkh_inc" step="0.1"></div>

          <div class="section-title">🔄 THỜI GIAN MỒI, THU HỒI & TRÁNG</div>
          <div class="form-group"><label>1. Mồi thuốc thử Bơm 2 (giây):</label><input type="number" id="prime_reag_sec" step="0.1"></div>
          <div class="form-group"><label>2. Thu hồi thuốc thử Bơm 2 (giây):</label><input type="number" id="reclaim_reag_sec" step="0.1"></div>
          <div class="form-group"><label>3. Thay nước đường ống mẫu (giây):</label><input type="number" id="flush_p1_sec" step="0.1"></div>
          <div class="form-group"><label>4. Tráng buồng kính (giây):</label><input type="number" id="pr_p1_sec" step="0.1"></div>
          <div class="form-group"><label>5. Xả cạn buồng kính (giây):</label><input type="number" id="pr_p3_sec" step="0.1"></div>

          <div class="section-title">💧 CALIB TỐC ĐỘ 4 BƠM (giây &rarr; ml)</div>
          <div class="form-group"><label>Bơm 1 (Hút mẫu 12V):</label><div style="display:flex; gap:6px;"><input type="number" id="p1_sec" step="0.1"><input type="number" id="p1_ml" step="0.1"></div></div>
          <div class="form-group"><label>Bơm 2 (Thuốc thử 3.3V):</label><div style="display:flex; gap:6px;"><input type="number" id="p2_sec" step="0.1"><input type="number" id="p2_ml" step="0.05"></div></div>
          <div class="form-group"><label>Bơm 3 (Xả thải 12V):</label><div style="display:flex; gap:6px;"><input type="number" id="p3_sec" step="0.1"><input type="number" id="p3_ml" step="0.1"></div></div>
          <div class="form-group"><label>Bơm 4 (Dosing KH / Bơm Dose Riêng 3.3V):</label><div style="display:flex; gap:6px;"><input type="number" id="p4_sec" step="0.1"><input type="number" id="p4_ml" step="0.1"></div></div>

          <div class="form-group"><label>Thể tích nước mẫu mỗi lần đo (ml):</label><input type="number" id="water_ml" step="0.1"></div>
          <div class="form-group"><label>Thể tích thuốc thử tối đa (ml):</label><input type="number" id="reagent_ml" step="0.05"></div>

          <div class="section-title">🤖 TELEGRAM BOT (TÙY CHỌN)</div>
          <div class="form-group"><label>Telegram Bot Token:</label><input type="text" id="token"></div>
          <div class="form-group"><label>Telegram Chat ID:</label><input type="text" id="chatid"></div>

          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_DKH_S3.saveConfig()">💾 LƯU TOÀN BỘ CẤU HÌNH QUA 4G</button>
          <button class="btn btn-orange" onclick="if(confirm('Khôi phục cài đặt mặc định?')) MACCA_MODELS.AUTO_DKH_S3.cmd({action:'RESET_CALIB'}, 'Đã gửi lệnh khôi phục mặc định')">🔄 KHÔI PHỤC MẶC ĐỊNH</button>
        </div>
      </div>

      <!-- TAB 4: DUNG TICH BINH -->
      <div id="dkh_tab_fluid" class="tab-content">
        <div class="card">
          <div class="section-title">🧪 THEO DÕI MỨC TIÊU HAO CHẤT LỎNG</div>
          <div class="row" style="flex-direction:column; align-items:stretch;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div><b>Thuốc thử dKH:</b> <span id="lbl_reagent">--/-- ml</span></div>
              <button class="btn btn-primary btn-sm" onclick="MACCA_MODELS.AUTO_DKH_S3.cmd({action:'REFILL', type:'reagent'}, 'Đã báo đầy thuốc thử')">Báo đầy</button>
            </div>
            <div class="progress-wrap"><div id="bar_reagent" class="progress-bar" style="width:0%;"></div></div>
          </div>
          <div class="row" style="flex-direction:column; align-items:stretch;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div><b id="fluid_p4_lbl">Dung dịch bù KH:</b> <span id="lbl_dkh_fluid">--/-- ml</span></div>
              <button class="btn btn-primary btn-sm" onclick="MACCA_MODELS.AUTO_DKH_S3.cmd({action:'REFILL', type:'dkh'}, 'Đã báo đầy bình Bơm 4')">Báo đầy</button>
            </div>
            <div class="progress-wrap"><div id="bar_dkh" class="progress-bar" style="width:0%; background:#10b981;"></div></div>
          </div>
          <div class="row" style="flex-direction:column; align-items:stretch;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div><b>Bình nước thải:</b> <span id="lbl_waste_fluid">--/-- ml</span></div>
              <button class="btn btn-red btn-sm" onclick="MACCA_MODELS.AUTO_DKH_S3.cmd({action:'REFILL', type:'waste'}, 'Đã báo đổ sạch bình thải')">Đã đổ</button>
            </div>
            <div class="progress-wrap"><div id="bar_waste" class="progress-bar" style="width:0%; background:#f59e0b;"></div></div>
          </div>

          <div class="section-title" style="margin-top:14px;">DUNG TÍCH BÌNH CHỨA TỐI ĐA (ml)</div>
          <div class="form-group"><label>Bình thuốc thử (ml):</label><input type="number" id="reagent_max"></div>
          <div class="form-group"><label id="fluid_p4_max_lbl">Bình Bơm 4 / KH Dosing (ml):</label><input type="number" id="dkh_max"></div>
          <div class="form-group"><label>Bình nước thải (ml):</label><input type="number" id="waste_max"></div>
          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_DKH_S3.saveConfig()">LƯU DUNG TÍCH BÌNH</button>
        </div>
      </div>

      <!-- TAB 5: LICH SU -->
      <div id="dkh_tab_his" class="tab-content">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span class="section-title" style="margin:0;">📈 BIỂU ĐỒ & LỊCH SỬ ĐO</span>
            <button class="btn btn-ghost btn-sm" onclick="if(confirm('Xóa toàn bộ lịch sử đo?')) MACCA_MODELS.AUTO_DKH_S3.cmd({action:'CLEAR_HISTORY'}, 'Đã xóa lịch sử đo')">Xóa hết</button>
          </div>
          <div style="background:#0f172a; border:1px solid var(--border); border-radius:8px; padding:8px; margin-bottom:10px;">
            <svg id="dkh_chart" viewBox="0 0 360 110" style="width:100%; height:110px; display:block;"></svg>
          </div>
          <div class="scroll-table">
            <table>
              <thead><tr><th>Thời Gian</th><th>Kết Quả</th><th>Bù KH</th></tr></thead>
              <tbody id="history_rows"><tr><td colspan="3">Chưa có dữ liệu</td></tr></tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB 6: THONG TIN MAY -->
      <div id="dkh_tab_info" class="tab-content">
        <div class="card">
          <div class="section-title">ℹ️ THÔNG TIN THIẾT BỊ</div>
          <div class="row"><span>Mã định danh</span><b id="info_id" style="font-family:monospace; color:#38bdf8;">${ctx.devId}</b></div>
          <div class="row"><span>Dòng máy</span><b id="info_model">${ctx.model}</b></div>
          <div class="row"><span>Phiên bản Firmware</span><b id="info_fw">---</b></div>
          <div class="row"><span>Mạng Wi-Fi / IP Local</span><b id="info_net">---</b></div>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.AUTO_DKH_S3.cmd({action:'SHOW_QR'}, 'Đã bật mã QR trên màn hình OLED (45s)')">📱 Hiện lại mã QR trên OLED (45s)</button>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.AUTO_DKH_S3.cmd({action:'SYNC_TIME', epoch: Math.floor(Date.now()/1000)}, 'Đã gửi lệnh đồng bộ giờ chuẩn')">🕰️ Đồng bộ giờ từ điện thoại</button>
          <button class="btn btn-ghost" onclick="if(confirm('Khởi động lại máy từ xa?')) MACCA_MODELS.AUTO_DKH_S3.cmd({action:'REBOOT'}, 'Đang khởi động lại thiết bị...')">🔄 Khởi động lại máy từ xa</button>
          ${ctx.isAdminSupport ? '' : `<button class="btn btn-red" style="margin-top:14px;" onclick="window._maccaCtx.unlinkDevice()">🗑 Gỡ máy khỏi tài khoản này</button>`}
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

  openExtTab() {
    const btn = document.getElementById('btn_tab_ext');
    this.switchTab('dkh_tab_ext', btn);
  },

  cmd(payload, msg) {
    if (this._ctx) this._ctx.sendCmd(payload, msg);
  },

  onInfo(d) {
    const fwEl = document.getElementById('dkh_fw_rssi');
    if (fwEl) fwEl.innerText = `FW v${d.fw_version || '1.0.0'} | Wi-Fi ${d.rssi || '--'} dBm`;
    const iFw = document.getElementById('info_fw');
    const iNet = document.getElementById('info_net');
    if (iFw) iFw.innerText = 'v' + (d.fw_version || '1.0.0');
    if (iNet) iNet.innerText = (d.ip || '---') + ` (${d.rssi || '--'} dBm)`;
  },

  onTelemetry(d) {
    this._lastTelemetry = d || {};
    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    setT('dkh_val', (typeof d.dkh === 'number' && d.dkh >= 0) ? d.dkh.toFixed(2) : '---');
    setT('dkh_ratio', (typeof d.ratio === 'number' && d.ratio >= 0) ? d.ratio.toFixed(3) : '---');
    setT('calib_ratio_lbl', (typeof d.ratio === 'number' && d.ratio >= 0) ? d.ratio.toFixed(3) + ' ml' : 'Chưa có mẫu');
    setT('k_factor_lbl', (d.k_factor || 8.64).toFixed(3));
    setT('dkh_dosed', (d.dosed || 0).toFixed(1) + ' ml');
    setT('dkh_split', `${d.split_rem || 0}/${d.split_tot || 0} lần`);
    setT('dkh_ai_base_lbl', (d.ai_base_ml || 0).toFixed(1) + ' ml');
    setT('dkh_ai_factor_lbl', (d.ad_factor || 1).toFixed(2));
    const qInput = document.getElementById('dkh_ai_base_quick');
    if (qInput && document.activeElement !== qInput) qInput.value = (d.ai_base_ml || 0).toFixed(1);
    setT('dkh_verify_badge', d.adv_verify ? '🛡️ Test nâng cao: BẬT' : '🛡️ Test nâng cao: TẮT');
    const smEn = (d.sm_en !== false);
    const smPct = Number(d.sm_old_pct ?? 90);
    const smErr = Number(d.sm_err_ml ?? 0.06);
    const smNote = d.sm_note ? ` • ${d.sm_note}` : '';
    setT('dkh_smooth_badge', smEn ? `🎛️ Lọc mịn: BẬT (${smPct}/${100-smPct} | ±${smErr.toFixed(2)}ml)${smNote}` : '🎛️ Lọc mịn: TẮT');
    setT('dkh_status', d.status || 'Sẵn sàng');
    setT('dkh_srvTime', '🕰️ ' + (d.time || '--:--'));

    const rRem = d.reagent_rem || 0, rMx = d.reagent_mx || 100;
    const kRem = d.dkh_rem || 0, kMx = d.dkh_mx || 1000;
    const wRem = d.waste_rem || 0, wMx = d.waste_mx || 2000;
    setT('lbl_reagent', `${rRem.toFixed(1)} / ${rMx.toFixed(0)} ml`);
    setT('lbl_dkh_fluid', `${kRem.toFixed(0)} / ${kMx.toFixed(0)} ml`);
    setT('lbl_waste_fluid', `${wRem.toFixed(0)} / ${wMx.toFixed(0)} ml`);
    const setW = (id, pct) => { const el = document.getElementById(id); if (el) el.style.width = Math.min(100, Math.max(0, pct)) + '%'; };
    setW('bar_reagent', (rRem / rMx) * 100);
    setW('bar_dkh', (kRem / kMx) * 100);
    setW('bar_waste', (wRem / wMx) * 100);

    // Cap nhat che do Auto Dose KH & Lien ket Ngoai Vi (Co che 2 cho Bom Dose & Master KH cho CaRx)
    const linked = !!d.ext_linked;
    const isDoser = linked && (!!d.ext_is_doser || /DOSE/i.test(d.ext_model || ''));
    const autoDose = (d.auto_dose !== false);
    this._extLinked = linked;

    const dashMaster = document.getElementById('dash_master_box');
    const dashAuto = document.getElementById('dash_autodose_box');
    const dashAi = document.getElementById('dash_ai_box');
    const dosedLine = document.getElementById('dkh_dosed_line');

    if (dashMaster) dashMaster.classList.toggle('hidden', !linked);
    // Khi noi Bom Dose (Co che 2): Giu cong tac Auto Dose, hop AI & dong tong cham bu de Master tinh & dieu khien kenh KH!
    if (dashAuto) dashAuto.classList.toggle('hidden', linked && !isDoser);
    if (dashAi) {
      dashAi.classList.toggle('hidden', linked && !isDoser);
      dashAi.style.opacity = autoDose ? '1' : '0.45';
    }
    if (dosedLine) dosedLine.classList.toggle('hidden', linked && !isDoser);

    const adChk = document.getElementById('auto_dose_chk');
    const adLbl = document.getElementById('autodose_state_lbl');
    if (adChk && document.activeElement !== adChk) adChk.checked = autoDose;
    if (adLbl) {
      adLbl.innerText = autoDose ? 'ĐANG BẬT' : 'ĐANG TẮT (Chỉ đo dKH)';
      adLbl.style.color = autoDose ? '#34d399' : '#f87171';
    }

    // Cap nhat nhan Bom 4 tuy theo che do
    const indepName = d.indep_name || 'Bơm Dose Riêng';
    setT('ctrl_p4_title', linked ? `Bơm 4 Độc Lập (${indepName}):` : 'Bơm Dosing Châm KH:');
    setT('fluid_p4_lbl', linked ? `Bình Bơm 4 (${indepName}):` : 'Dung dịch bù KH:');
    setT('fluid_p4_max_lbl', linked ? `Bình Bơm 4 - ${indepName} (ml):` : 'Bình KH Dosing (ml):');

    // Cap nhat Tab Ngoai Vi
    const unlinkedBox = document.getElementById('ext_unlinked_box');
    const linkedBox = document.getElementById('ext_linked_box');
    const indepNote = document.getElementById('indep_locked_note');
    const indepPanel = document.getElementById('indep_panel');
    if (unlinkedBox) unlinkedBox.classList.toggle('hidden', linked);
    if (linkedBox) linkedBox.classList.toggle('hidden', !linked);
    if (indepNote) indepNote.classList.toggle('hidden', linked);
    if (indepPanel) indepPanel.classList.toggle('hidden', !linked);

    if (linked) {
      const extLabel = d.ext_name || d.ext_id || d.ext_ip || 'Thiết bị ngoại vi';
      const chNum = Number(d.ext_ch || 3);
      setT('dash_ext_name', isDoser ? `${extLabel} (Kênh ${chNum})` : extLabel);
      setT('dash_ext_push', `${d.ext_push_st || 'Chưa gửi'}${d.ext_push_t ? ' (' + d.ext_push_t + ')' : ''}`);
      const indepToday = Number(d.indep_today || 0);
      const indepDaily = Number(d.indep_daily || 0);
      setT('dash_indep_info', `${indepName} — ${d.indep_en ? `${indepToday.toFixed(1)}/${indepDaily.toFixed(1)} ml/ngày` : 'Lịch đang TẮT'}`);

      setT('ext_mode_title', isDoser ? `🟢 MASTER TRỰC TIẾP → KÊNH ${chNum}` : '🟢 ĐÃ KẾT NỐI MASTER → SLAVE');
      setT('ext_cur_name', extLabel);
      setT('ext_model_badge', d.ext_model || 'EXTERNAL');
      const addrParts = [];
      if (d.ext_id) addrParts.push(`Cloud ID: ${d.ext_id}`);
      if (d.ext_ip) addrParts.push(`LAN IP: ${d.ext_ip}`);
      setT('ext_cur_addr', addrParts.join(' • ') || '---');
      setT('ext_cur_push_st', d.ext_push_st || 'Chưa gửi');
      setT('ext_cur_push_t', d.ext_push_t || '--:--');

      const chBox = document.getElementById('ext_doser_ch_box');
      if (chBox) chBox.classList.toggle('hidden', !isDoser);
      const chSel = document.getElementById('ext_kh_ch_sel');
      if (chSel && document.activeElement !== chSel && d.ext_ch) chSel.value = String(d.ext_ch);
      const pBtn = document.getElementById('ext_push_btn');
      if (pBtn) pBtn.innerText = isDoser ? '🔄 Đồng bộ liên kết' : '📤 Gửi dKH ngay';

      // Cap nhat bang Bom 4 Doc Lap
      setT('indep_today_lbl', `${indepToday.toFixed(2)} / ${indepDaily.toFixed(1)} ml`);
      setW('indep_bar_today', indepDaily > 0 ? (indepToday / indepDaily) * 100 : 0);
      setT('indep_rem_lbl', `${kRem.toFixed(0)} / ${kMx.toFixed(0)} ml`);
      const iBadge = document.getElementById('indep_badge');
      if (iBadge) {
        iBadge.className = d.indep_en ? 'badge badge-on' : 'badge badge-off';
        iBadge.innerText = d.indep_en ? 'Đang chạy lịch' : 'Đang tắt lịch';
      }
      if (!this._indepLoaded || !document.activeElement || !['indep_name_inp','indep_daily_inp','indep_splits_inp','indep_en_chk'].includes(document.activeElement.id)) {
        this._indepLoaded = true;
        const cEl = document.getElementById('indep_en_chk'); if (cEl) cEl.checked = !!d.indep_en;
        const nEl = document.getElementById('indep_name_inp'); if (nEl) nEl.value = indepName;
        const dEl = document.getElementById('indep_daily_inp'); if (dEl) dEl.value = indepDaily.toFixed(1);
        const sEl = document.getElementById('indep_splits_inp'); if (sEl) sEl.value = d.indep_splits || 4;
        this.updateIndepPreview();
      }
    }
  },

  onConfig(d) {
    if (this._configLoaded && document.activeElement && document.activeElement.tagName === 'INPUT') return;
    this._configLoaded = true;
    const setV = (id, val) => { const el = document.getElementById(id); if (el && val !== undefined) el.value = val; };
    setV('target', d.target); setV('volume', d.volume); setV('concentration', d.concentration);
    setV('max_dkh_inc', d.max_dkh_inc); setV('ai_base_ml', d.ai_base_ml);
    setV('water_ml', d.water_ml); setV('reagent_ml', d.reagent_ml);
    setV('dkh_max', d.dkh_max); setV('reagent_max', d.reagent_max); setV('waste_max', d.waste_max);
    setV('token', d.token || ''); setV('chatid', d.chatid || '');
    setV('p1_sec', d.p1_sec); setV('p1_ml', d.p1_ml);
    setV('p2_sec', d.p2_sec); setV('p2_ml', d.p2_ml);
    setV('p3_sec', d.p3_sec); setV('p3_ml', d.p3_ml);
    setV('p4_sec', d.p4_sec); setV('p4_ml', d.p4_ml);
    setV('pr_p1_sec', d.pr_p1_sec); setV('pr_p3_sec', d.pr_p3_sec);
    setV('prime_reag_sec', d.pr_reag_sec); setV('reclaim_reag_sec', d.rec_reag_sec);
    setV('flush_p1_sec', d.flush_p1_sec);
    setV('pwm_p2', d.p2_pwm); const lp2 = document.getElementById('lbl_pwm_p2'); if (lp2) lp2.innerText = d.p2_pwm || 200;
    setV('pwm_p4', d.p4_pwm); const lp4 = document.getElementById('lbl_pwm_p4'); if (lp4) lp4.innerText = d.p4_pwm || 200;
    setV('pwm_stir', d.stir_pwm); const ls = document.getElementById('lbl_pwm_stir'); if (ls) ls.innerText = d.stir_pwm || 140;
    setV('split_times', d.split_times); setV('schedTimes', d.sched_times || '');
    const chk = document.getElementById('adv_verify_chk');
    const lbl = document.getElementById('verify_state_lbl');
    if (chk) chk.checked = !!d.adv_verify;
    if (lbl) { lbl.innerText = d.adv_verify ? 'ĐANG BẬT' : 'ĐANG TẮT'; lbl.style.color = d.adv_verify ? '#34d399' : '#f87171'; }
    const smChk = document.getElementById('sm_en_chk');
    if (smChk && d.sm_en !== undefined) smChk.checked = !!d.sm_en;
    setV('sm_err_ml', d.sm_err_ml !== undefined ? Number(d.sm_err_ml).toFixed(2) : '0.06');
    setV('sm_old_pct', d.sm_old_pct !== undefined ? d.sm_old_pct : 90);
  },

  onHistory(data) {
    const tbody = document.getElementById('history_rows');
    const svg = document.getElementById('dkh_chart');
    if (!tbody || !svg) return;
    if (!data || data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3">Chưa có dữ liệu</td></tr>';
      svg.innerHTML = '<text x="180" y="60" fill="#64748b" font-size="12" text-anchor="middle">Chưa có dữ liệu biểu đồ</text>';
      return;
    }
    let html = '';
    for (let i = data.length - 1; i >= 0; i--) {
      const it = data[i];
      html += `<tr><td>${it.time}</td><td style="font-weight:bold; color:#38bdf8;">${Number(it.dkh).toFixed(2)} dKH</td><td style="color:#34d399;">${Number(it.ml).toFixed(1)} ml</td></tr>`;
    }
    tbody.innerHTML = html;

    const pts = data.slice(-20);
    const vals = pts.map(p => Number(p.dkh));
    const minV = Math.floor(Math.min(...vals) - 0.5);
    const maxV = Math.ceil(Math.max(...vals) + 0.5);
    const span = Math.max(1, maxV - minV);
    const W = 340, H = 85, ox = 15, oy = 10;
    const coords = pts.map((p, idx) => {
      const x = ox + (pts.length === 1 ? W/2 : (idx / (pts.length - 1)) * W);
      const y = oy + H - ((Number(p.dkh) - minV) / span) * H;
      return {x, y};
    });
    const poly = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const dots = coords.map(c => `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3" fill="#38bdf8"/>`).join('');
    svg.innerHTML = `
      <line x1="${ox}" y1="${oy}" x2="${ox+W}" y2="${oy}" stroke="#1e293b" stroke-dasharray="3"/>
      <line x1="${ox}" y1="${oy+H}" x2="${ox+W}" y2="${oy+H}" stroke="#1e293b"/>
      <text x="4" y="${oy+8}" fill="#64748b" font-size="9">${maxV}</text>
      <text x="4" y="${oy+H}" fill="#64748b" font-size="9">${minV}</text>
      <polyline fill="none" stroke="#0ea5e9" stroke-width="2.2" points="${poly}"/>
      ${dots}`;
  },

  // --- BAT/TAT AUTO DOSE KH ---
  toggleAutoDose(el) {
    const lbl = document.getElementById('autodose_state_lbl');
    if (lbl) {
      lbl.innerText = el.checked ? 'ĐANG BẬT' : 'ĐANG TẮT (Chỉ đo dKH)';
      lbl.style.color = el.checked ? '#34d399' : '#f87171';
    }
    this.cmd({ action: 'SET_AUTO_DOSE', val: el.checked }, el.checked ? '💧 Đã BẬT chế độ Auto Dose KH' : '💧 Đã TẮT Auto Dose KH (chỉ đo dKH)');
  },

  // --- QUET TIM THIET BI NGOAI VI TRONG HE SINH THAI ---
  async scanPeripheralDevices() {
    const box = document.getElementById('ext_scan_results');
    if (!box || !this._ctx || !this._ctx.db) return;
    box.innerHTML = '<div style="font-size:12px; color:#94a3b8; text-align:center; padding:10px;">🔍 Đang quét các thiết bị khác trong tài khoản của bạn...</div>';

    try {
      let candidates = [];
      if (this._ctx.isAdminSupport) {
        const snap = await this._ctx.db.ref('devices').once('value');
        const all = snap.val() || {};
        Object.keys(all).forEach(id => {
          if (id === this._ctx.devId) return;
          const info = (all[id] && all[id].info) || {};
          candidates.push({
            id,
            name: info.model ? `${info.model} (${id.slice(-4)})` : id,
            model: info.model || 'EXTERNAL',
            ip: info.ip || '',
            online: this._ctx.isOnline ? this._ctx.isOnline(info.last_seen) : false
          });
        });
      } else {
        const snap = await this._ctx.db.ref(`users/${this._ctx.uid}/devices`).once('value');
        const devs = snap.val() || {};
        const ids = Object.keys(devs).filter(id => id !== this._ctx.devId);
        for (const id of ids) {
          const meta = devs[id] || {};
          const iSnap = await this._ctx.db.ref(`devices/${id}/info`).once('value').catch(() => null);
          const info = (iSnap && iSnap.val()) || {};
          const model = info.model || meta.model || 'EXTERNAL';
          candidates.push({
            id,
            name: meta.nickname || `${model} (${id.slice(-4)})`,
            model,
            ip: info.ip || '',
            online: this._ctx.isOnline ? this._ctx.isOnline(info.last_seen) : false
          });
        }
      }

      if (candidates.length === 0) {
        box.innerHTML = `<div style="font-size:12px; color:#cbd5e1; background:rgba(15,23,42,0.7); border:1px solid var(--border); border-radius:8px; padding:10px; text-align:center;">
          Chưa tìm thấy thiết bị thứ 2 nào trong tài khoản.<br>
          <span style="font-size:11px; color:#94a3b8;">Hãy thêm máy pH Controller vào tài khoản bằng QR, hoặc mở mục <b>Nhập thủ công</b> bên dưới để nhập IP nội bộ LAN.</span>
        </div>`;
        return;
      }

      // Sap xep uu tien may pH Controller Lo Canxi (CARX_PH_S3) len dau
      const isPriority = (c) => /CARX|PH|DOSE/i.test(c.model + ' ' + c.name);
      const isPhCtrl = (c) => /CARX|PH/i.test(c.model + ' ' + c.name);
      candidates.sort((a, b) => (isPriority(b) ? 1 : 0) - (isPriority(a) ? 1 : 0) || (b.online ? 1 : 0) - (a.online ? 1 : 0));

      window._maccaScanList = candidates;
      box.innerHTML = candidates.map((c, idx) => {
        const rec = isPhCtrl(c) ? '<span class="model-pill" style="background:rgba(245,158,11,0.2);color:#fcd34d;">⭐ Lò Canxi pH</span>' : `<span class="model-pill">${c.model}</span>`;
        const dot = c.online ? '<span style="color:#34d399;">● Online</span>' : '<span style="color:#94a3b8;">○ Offline</span>';
        const isCurrent = (this._lastTelemetry.ext_linked && this._lastTelemetry.ext_id === c.id);
        return `
          <div class="row" style="align-items:center;">
            <div style="min-width:0;">
              <div style="font-size:13px; font-weight:700; color:#f8fafc;">${c.name} ${rec}</div>
              <div style="font-size:11px; color:#94a3b8; font-family:monospace;">${c.id}${c.ip ? ' • ' + c.ip : ''} • ${dot}</div>
            </div>
            <button class="btn-ctrl ${isCurrent ? 'btn-off' : 'btn-on'}" style="white-space:nowrap;" onclick="MACCA_MODELS.AUTO_DKH_S3.selectScannedDevice(${idx})">
              ${isCurrent ? 'Đã chọn' : '🔗 Chọn'}
            </button>
          </div>`;
      }).join('');
    } catch (err) {
      box.innerHTML = `<div style="color:#fca5a5; font-size:12px;">Lỗi quét thiết bị: ${err.message}</div>`;
    }
  },

  selectScannedDevice(idx) {
    const c = (window._maccaScanList || [])[idx];
    if (!c) return;
    const isDoser = /DOSE/i.test(c.model || '');
    let ch = 3;
    if (isDoser) {
      const maxCh = /2CH/i.test(c.model || '') ? 2 : 4;
      const ans = prompt(`Ghép nối Cơ chế 2 với "${c.name}" (${c.id}).\nNhập số thứ tự Đầu Bơm sẽ nhận lệnh châm KH từ máy Master (1 - ${maxCh}):`, maxCh >= 3 ? '3' : '1');
      if (ans === null) return;
      ch = parseInt(ans);
      if (isNaN(ch) || ch < 1 || ch > maxCh) return alert(`Vui lòng nhập số kênh từ 1 đến ${maxCh}!`);
    } else {
      if (!confirm(`Ghép nối Master với "${c.name}" (${c.id})?\n\n• Máy KH sẽ tự gửi kết quả đo sang thiết bị này.\n• Bơm 4 sẽ tự động tách thành kênh Bơm Dose điều khiển riêng.`)) return;
    }
    this.cmd({
      action: 'EXT_LINK',
      dev_id: c.id,
      dev_name: c.name,
      dev_model: c.model,
      dev_ip: c.ip || '',
      ch
    }, isDoser ? `🔗 Đã ghép Master KH → Kênh ${ch} của ${c.name}!` : `🔗 Đã ghép nối Master → ${c.name}!`);
  },

  saveExtChannel() {
    const ch = parseInt(document.getElementById('ext_kh_ch_sel')?.value || '3');
    this.cmd({ action: 'SET_EXT_CH', ch }, `🎯 Đã chuyển quyền điều khiển KH sang Kênh ${ch} của Bơm Dose!`);
  },

  testRemoteDose() {
    const ml = parseFloat(document.getElementById('ext_test_ml')?.value || '1.0');
    if (isNaN(ml) || ml < 0.1 || ml > 100) return alert('Nhập lượng test từ 0.1 đến 100 ml!');
    const ch = parseInt(document.getElementById('ext_kh_ch_sel')?.value || '3');
    this.cmd({ action: 'EXT_TEST_DOSE', ml }, `💧 Đã gửi lệnh châm thử ${ml.toFixed(1)} ml sang Kênh ${ch}!`);
  },

  linkManualExternal() {
    const name = document.getElementById('ext_manual_name').value.trim();
    const id = document.getElementById('ext_manual_id').value.trim().toUpperCase();
    const ip = document.getElementById('ext_manual_ip').value.trim();
    if (!id && !ip) return alert('Hãy nhập ít nhất Mã máy Cloud (MAC_...) hoặc IP nội bộ LAN (VD: 192.168.1.50)!');
    this.cmd({
      action: 'EXT_LINK',
      dev_id: id,
      dev_name: name || id || ip,
      dev_model: 'CARX_PH_S3',
      dev_ip: ip
    }, '🔗 Đã lưu liên kết thiết bị ngoại vi & tách Bơm 4!');
  },

  unlinkExternal() {
    if (!confirm('Ngắt kết nối thiết bị ngoại vi?\n\nBơm 4 sẽ dừng lịch độc lập và quay trở về chức năng Auto KH nguyên bản!')) return;
    this.cmd({ action: 'EXT_UNLINK' }, '🔌 Đã ngắt kết nối! Bơm 4 đã trở về chế độ Auto KH nguyên bản.');
  },

  // --- BOM 4 CHE DO DOC LAP ---
  updateIndepPreview() {
    const daily = parseFloat(document.getElementById('indep_daily_inp')?.value) || 0;
    const splits = Math.max(1, Math.min(24, parseInt(document.getElementById('indep_splits_inp')?.value) || 1));
    const hrs = (24 / splits).toFixed(1);
    const shot = (daily / splits).toFixed(2);
    const el = document.getElementById('indep_preview_lbl');
    if (el) el.innerText = daily > 0 ? `Chia đều mỗi ${hrs} giờ (${shot} ml/lần)` : 'Nhập lượng ml/ngày > 0 để chạy tự động';
  },

  saveIndepConfig() {
    const enabled = !!document.getElementById('indep_en_chk').checked;
    const name = document.getElementById('indep_name_inp').value.trim() || 'Bơm Dose Riêng';
    const daily_ml = parseFloat(document.getElementById('indep_daily_inp').value);
    const splits = parseInt(document.getElementById('indep_splits_inp').value);
    if (isNaN(daily_ml) || daily_ml < 0) return alert('Nhập lượng ml/ngày hợp lệ (>= 0)!');
    if (isNaN(splits) || splits < 1 || splits > 24) return alert('Số lần chia phải từ 1 đến 24 lần/ngày!');
    this.cmd({
      action: 'SET_INDEP_DOSE',
      enabled,
      name,
      daily_ml,
      splits
    }, `💾 Đã lưu cấu hình Bơm 4 độc lập (${name}: ${daily_ml} ml/ngày)!`);
  },

  doseIndepManual() {
    const ml = parseFloat(document.getElementById('indep_manual_ml').value);
    if (isNaN(ml) || ml < 0.1 || ml > 200) return alert('Nhập số ml hợp lệ từ 0.1 đến 200 ml!');
    this.cmd({ action: 'INDEP_DOSE_NOW', ml }, `💧 Đang châm thủ công ${ml.toFixed(1)} ml trên Bơm 4!`);
  },

  // --- CAC LENH CO BAN CUA MAY AUTO DKH ---
  runPump(num, dir) {
    const sec = parseFloat(document.getElementById('sec_p' + num).value) || 5;
    const cmd = { action: `P${num}_${dir}`, sec };
    if (num === 2) cmd.pwm = parseInt(document.getElementById('pwm_p2').value);
    if (num === 4) cmd.pwm = parseInt(document.getElementById('pwm_p4').value);
    this.cmd(cmd, `Đã kích hoạt Bơm ${num} (${sec}s)`);
  },

  toggleVerify(el) {
    const lbl = document.getElementById('verify_state_lbl');
    if (lbl) { lbl.innerText = el.checked ? 'ĐANG BẬT' : 'ĐANG TẮT'; lbl.style.color = el.checked ? '#34d399' : '#f87171'; }
    this.cmd({ action: 'SET_VERIFY', val: el.checked }, el.checked ? 'Đã BẬT Test nâng cao' : 'Đã TẮT Test nâng cao');
  },

  saveBaseDoseQuick() {
    const ml = parseFloat(document.getElementById('dkh_ai_base_quick').value);
    if (isNaN(ml) || ml < 0) return alert('Nhập số ml >= 0!');
    this.cmd({ action: 'SET_BASE_DOSE', ml }, `Đã lưu châm nền ${ml.toFixed(1)} ml`);
  },

  saveSchedule() {
    const times = document.getElementById('schedTimes').value.trim();
    if (times.length < 4) return alert('Nhập khung giờ hợp lệ (VD: 08:00, 20:00)');
    this.cmd({ action: 'SET_SCHED', times }, 'Đã lưu khung giờ đo tự động!');
  },

  calibrateReal() {
    const raw = document.getElementById('real_dkh_input').value.replace(',', '.');
    const dkh = parseFloat(raw);
    if (isNaN(dkh) || dkh < 4.0 || dkh > 16.0) return alert('Nhập số dKH thực tế từ 4.0 đến 16.0!');
    this.cmd({ action: 'CALIB_REAL', dkh }, `🎯 Đã gửi lệnh hiệu chuẩn theo ${dkh.toFixed(2)} dKH!`);
    document.getElementById('real_dkh_input').value = '';
  },

  saveSmoothQuick() {
    const rawErr = String(document.getElementById('sm_err_ml')?.value || '').replace(',', '.');
    const sm_err_ml = parseFloat(rawErr);
    const sm_old_pct = parseInt(document.getElementById('sm_old_pct')?.value);
    const sm_en = document.getElementById('sm_en_chk') ? !!document.getElementById('sm_en_chk').checked : true;
    if (isNaN(sm_err_ml) || sm_err_ml < 0 || sm_err_ml > 0.5) return alert('Nhập ngưỡng sai số từ 0.00 đến 0.50 ml!');
    if (isNaN(sm_old_pct) || sm_old_pct < 0 || sm_old_pct > 99) return alert('Nhập tỷ lệ giữ mốc cũ từ 0 đến 99%!');
    this.cmd({ action: 'SET_SMOOTH', sm_en, sm_err_ml, sm_old_pct }, `🎛️ Đã lưu Bộ lọc làm mịn (${sm_old_pct}/${100 - sm_old_pct} | ±${sm_err_ml.toFixed(2)} ml)!`);
  },

  saveConfig() {
    const num = (id) => parseFloat(String(document.getElementById(id).value || '').replace(',', '.'));
    let pr_reag = num('prime_reag_sec'), rec_reag = num('reclaim_reag_sec');
    if (pr_reag <= rec_reag) { pr_reag = rec_reag + 0.4; document.getElementById('prime_reag_sec').value = pr_reag.toFixed(1); }
    this.cmd({
      action: 'SET_CONFIG',
      target: num('target'), volume: num('volume'), concentration: num('concentration'),
      ai_base_ml: num('ai_base_ml'), adv_verify: document.getElementById('adv_verify_chk').checked,
      sm_en: document.getElementById('sm_en_chk') ? document.getElementById('sm_en_chk').checked : true,
      sm_err_ml: Number.isFinite(num('sm_err_ml')) ? num('sm_err_ml') : 0.06,
      sm_old_pct: Number.isFinite(parseInt(document.getElementById('sm_old_pct')?.value)) ? parseInt(document.getElementById('sm_old_pct').value) : 90,
      auto_dose: document.getElementById('auto_dose_chk') ? document.getElementById('auto_dose_chk').checked : true,
      water_ml: num('water_ml'), reagent_ml: num('reagent_ml'),
      dkh_max: num('dkh_max'), reagent_max: num('reagent_max'), waste_max: num('waste_max'),
      token: document.getElementById('token').value.trim(), chatid: document.getElementById('chatid').value.trim(),
      p1_sec: num('p1_sec'), p1_ml: num('p1_ml'), p2_sec: num('p2_sec'), p2_ml: num('p2_ml'),
      p3_sec: num('p3_sec'), p3_ml: num('p3_ml'), p4_sec: num('p4_sec'), p4_ml: num('p4_ml'),
      pr_p1_sec: num('pr_p1_sec'), pr_p3_sec: num('pr_p3_sec'),
      pr_reag_sec: pr_reag, rec_reag_sec: rec_reag, flush_p1_sec: num('flush_p1_sec'),
      p2_pwm: parseInt(document.getElementById('pwm_p2').value),
      p4_pwm: parseInt(document.getElementById('pwm_p4').value),
      stir_pwm: parseInt(document.getElementById('pwm_stir').value),
      split_times: parseInt(document.getElementById('split_times').value),
      max_dkh_inc: num('max_dkh_inc')
    }, '💾 Đã đồng bộ toàn bộ cấu hình xuống máy!');
  }
};

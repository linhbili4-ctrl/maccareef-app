// =================================================================
// GIAO DIEN DIEU KHIEN DAY DU CHO DONG MAY: AUTO_3IN1_CAMGKH (v1.2)
// Khop 100% Auto 3-in-1 S3: KH/Ca/Mg, 9 binh hoa chat, 10 bom thu cong & calib,
// Hieu chuan thuc te, Lam min thong minh, Test xac minh, AI Dose & Master -> CaRx
// =================================================================
window.MACCA_MODELS = window.MACCA_MODELS || {};

window.MACCA_MODELS.AUTO_3IN1_CAMGKH = {
  _ctx: null,
  _configLoaded: false,
  _lastTel: {},
  _hisData: [],
  _hisFilter: 0, // 0=All, 1=KH, 2=Ca, 3=Mg

  render(mountEl, ctx) {
    this._ctx = ctx;
    this._configLoaded = false;
    this._lastTel = {};
    this._hisData = [];
    this._hisFilter = 0;

    mountEl.innerHTML = `
      <!-- 3 THE CHI SO CHINH: KH / Ca / Mg -->
      <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px; margin:8px 0;">
        <div class="card center" style="margin:0; padding:10px 6px; border-top:3px solid #38bdf8;">
          <div style="font-size:10px; color:#94a3b8; font-weight:700;">💧 KH</div>
          <div id="m3_kh_val" style="font-size:24px; font-weight:800; color:#38bdf8; margin:3px 0;">---</div>
          <div style="font-size:10px; color:#cbd5e1;">dKH • <span id="m3_kh_ml">--</span>ml</div>
          <div style="font-size:9px; color:#94a3b8; margin-top:2px;">Bù nay: <b id="m3_kh_dt">0</b>ml (<span id="m3_kh_rem">0</span>)</div>
        </div>
        <div class="card center" style="margin:0; padding:10px 6px; border-top:3px solid #34d399;">
          <div style="font-size:10px; color:#94a3b8; font-weight:700;">🦴 CALCIUM</div>
          <div id="m3_ca_val" style="font-size:24px; font-weight:800; color:#34d399; margin:3px 0;">---</div>
          <div style="font-size:10px; color:#cbd5e1;">ppm • <span id="m3_ca_ml">--</span>ml</div>
          <div style="font-size:9px; color:#94a3b8; margin-top:2px;">Bù nay: <b id="m3_ca_dt">0</b>ml (<span id="m3_ca_rem">0</span>)</div>
        </div>
        <div class="card center" style="margin:0; padding:10px 6px; border-top:3px solid #c084fc;">
          <div style="font-size:10px; color:#94a3b8; font-weight:700;">⚡ MAGNESIUM</div>
          <div id="m3_mg_val" style="font-size:24px; font-weight:800; color:#c084fc; margin:3px 0;">---</div>
          <div style="font-size:10px; color:#cbd5e1;">ppm • <span id="m3_mg_ml">--</span>ml</div>
          <div style="font-size:9px; color:#94a3b8; margin-top:2px;">Bù nay: <b id="m3_mg_dt">0</b>ml (<span id="m3_mg_rem">0</span>)</div>
        </div>
      </div>

      <!-- TRANG THAI TRUC TIEP & NUT CHAY DO -->
      <div class="card center" style="margin-top:8px;">
        <div style="display:flex; justify-content:space-between; font-size:11px; color:#94a3b8; margin-bottom:6px;">
          <span id="m3_time">🕰️ --:--</span>
          <span id="m3_fw_rssi">FW --- | Wi-Fi ---</span>
        </div>
        <div id="m3_status" class="badge badge-on" style="margin-bottom:5px;">Đang đồng bộ Cloud...</div>
        <div id="m3_smooth_badge" style="font-size:11px; color:#38bdf8; margin-bottom:8px; line-height:1.4;">🎛️ Lọc mịn: KH / Ca / Mg</div>

        <!-- TIEN TRINH CHUAN DO TRUC TIEP (HIEN KHI DANG DO) -->
        <div id="m3_live_box" class="hidden" style="background:rgba(14,165,233,0.12); border:1px solid #38bdf8; border-radius:9px; padding:9px; margin-bottom:10px; text-align:left; font-size:12px;">
          <div style="font-weight:700; color:#38bdf8;" id="m3_live_phase">Đang thực hiện...</div>
          <div style="display:flex; justify-content:space-between; color:#cbd5e1; font-size:11px; margin-top:4px;">
            <span>TH: <b id="m3_live_ml">0.00</b> ml (<span id="m3_live_drops">0</span> giọt)</span>
            <span>Tỷ lệ: <b id="m3_live_ratio">0.000</b> (Δ <b id="m3_live_delta">0.000</b>)</span>
          </div>
        </div>

        <!-- BANNER MASTER KH -> CARX -->
        <div id="m3_master_banner" class="hidden" style="background:rgba(16,185,129,0.12); border:1px solid #10b981; border-radius:9px; padding:8px 10px; margin-bottom:10px; text-align:left; font-size:11px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <b style="color:#34d399;">🔗 MASTER KH &rarr; <span id="m3_mb_name">---</span></b>
            <span id="m3_mb_st" style="color:#38bdf8;">OK</span>
          </div>
          <div style="color:#94a3b8; margin-top:2px;">Tự gửi dKH sang Lò Canxi & tạm ngưng bơm Dose KH nội bộ.</div>
        </div>

        <!-- CONG TAC NHANH AUTO DOSE -->
        <div class="verify-box" style="text-align:left; margin:0 0 10px 0;">
          <div>
            <div style="font-size:12px; font-weight:700;">💉 Chế độ Auto Dose (KH / Ca / Mg)</div>
            <div style="font-size:10px; color:#94a3b8;">AI Duy trì: KH <b id="m3_ai_kh">0</b> • Ca <b id="m3_ai_ca">0</b> • Mg <b id="m3_ai_mg">0</b> ml/ng</div>
          </div>
          <label class="switch" style="margin:0;">
            <input type="checkbox" id="m3_auto_dose_chk" checked onchange="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'SET_AUTO_DOSE', val:this.checked}, this.checked ? '💉 Đã BẬT Auto Dose 3-in-1' : '💉 Đã TẮT Auto Dose (chỉ đo)')">
            <span class="slider"></span>
          </label>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
          <button class="btn btn-primary" style="margin:0; padding:9px 4px; font-size:12px;" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'TEST_KH'}, '💧 Bắt đầu đo KH!')">💧 Đo KH</button>
          <button class="btn btn-green" style="margin:0; padding:9px 4px; font-size:12px;" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'TEST_CA'}, '🦴 Bắt đầu đo Ca!')">🦴 Đo Ca</button>
          <button class="btn btn-orange" style="margin:0; padding:9px 4px; font-size:12px;" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'TEST_MG'}, '⚡ Bắt đầu đo Mg!')">⚡ Đo Mg</button>
        </div>
        <button class="btn btn-primary" style="margin-top:8px;" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'TEST_ALL'}, '⚗️ Bắt đầu chạy cả 3 chỉ số (KH → Ca → Mg)!')">⚗️ CHẠY ĐO CẢ 3 CHỈ SỐ (KH · Ca · Mg)</button>
      </div>

      <!-- 6 TAB CHUC NANG -->
      <div class="tab-container">
        <button class="tab-btn active" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.switchTab('m3_tab_ctrl', this)">⚙️ Control</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.switchTab('m3_tab_ext', this)">🔗 Ngoại Vi</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.switchTab('m3_tab_cfg', this)">🔧 Cài Đặt</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.switchTab('m3_tab_fluid', this)">🧪 9 Bình</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.switchTab('m3_tab_his', this)">📜 Lịch Sử</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.switchTab('m3_tab_info', this)">ℹ️ Máy</button>
      </div>

      <!-- TAB 1: DIEU KHIEN 10 BOM & KHUAY TU -->
      <div id="m3_tab_ctrl" class="tab-content active">
        <div class="card">
          <div class="section-title">💧 BƠM MẪU, XẢ THẢI & KHUẤY TỪ (12V)</div>
          <div class="row"><span>Bơm Mẫu (Hút/Xả):</span><div class="flex-manual"><input type="number" id="m3_s_samp" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runSample(1)">HÚT</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runSample(-1)">XẢ</button></div></div>
          <div class="row"><span>Bơm Xả Thải:</span><div class="flex-manual"><input type="number" id="m3_s_drain" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runDc('drain','m3_s_drain')">XẢ THẢI</button></div></div>
          <div class="row">
            <span>Khuấy từ (<b id="m3_stir_lbl" style="color:#38bdf8;">120</b>):</span>
            <div class="flex-manual">
              <input type="range" id="m3_stir_pwm" min="40" max="255" value="120" style="width:86px;" oninput="document.getElementById('m3_stir_lbl').innerText=this.value">
              <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'STIR_ON', pwm:parseInt(document.getElementById('m3_stir_pwm').value)}, 'Bật khuấy từ')">BẬT</button>
              <button class="btn-ctrl btn-off" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'STIR_OFF'}, 'Tắt khuấy từ')">TẮT</button>
            </div>
          </div>

          <div class="section-title">🧪 5 BƠM THUỐC THỬ (CHẠY MỨC 5V)</div>
          <div class="row"><span>TH KH:</span><div class="flex-manual"><input type="number" id="m3_s_rkh" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runReag('kh',1,'m3_s_rkh')">BƠM</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runReag('kh',-1,'m3_s_rkh')">LÙI</button></div></div>
          <div class="row"><span>TH CA-A:</span><div class="flex-manual"><input type="number" id="m3_s_rcaa" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runReag('caa',1,'m3_s_rcaa')">BƠM</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runReag('caa',-1,'m3_s_rcaa')">LÙI</button></div></div>
          <div class="row"><span>TH CA-B:</span><div class="flex-manual"><input type="number" id="m3_s_rcab" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runReag('cab',1,'m3_s_rcab')">BƠM</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runReag('cab',-1,'m3_s_rcab')">LÙI</button></div></div>
          <div class="row"><span>TH MG:</span><div class="flex-manual"><input type="number" id="m3_s_rmg" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runReag('mg',1,'m3_s_rmg')">BƠM</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runReag('mg',-1,'m3_s_rmg')">LÙI</button></div></div>
          <div class="row"><span>TH CA/MG:</span><div class="flex-manual"><input type="number" id="m3_s_rcamg" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runReag('camg',1,'m3_s_rcamg')">BƠM</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runReag('camg',-1,'m3_s_rcamg')">LÙI</button></div></div>

          <div class="section-title">💉 3 BƠM CHÂM BÙ (DOSING 12V)</div>
          <div class="row"><span>Bơm Dose KH:</span><div class="flex-manual"><input type="number" id="m3_s_dkh" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runDc('dose_kh','m3_s_dkh')">CHÂM</button></div></div>
          <div class="row"><span>Bơm Dose Ca:</span><div class="flex-manual"><input type="number" id="m3_s_dca" value="5"><button class="btn-ctrl" style="background:#10b981;" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runDc('dose_ca','m3_s_dca')">CHÂM</button></div></div>
          <div class="row"><span>Bơm Dose Mg:</span><div class="flex-manual"><input type="number" id="m3_s_dmg" value="5"><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.runDc('dose_mg','m3_s_dmg')">CHÂM</button></div></div>
        </div>
      </div>

      <!-- TAB 2: LIEN KET NGOAI VI (MASTER KH -> CARX PH CONTROLLER) -->
      <div id="m3_tab_ext" class="tab-content">
        <div class="card">
          <div class="section-title">🔗 MASTER KH &rarr; PH CONTROLLER LÒ CANXI</div>
          <div style="font-size:12px; color:#94a3b8; margin-bottom:10px;">
            Khi liên kết với máy <b>CaRx pH Controller</b>, sau mỗi lần đo KH (hoặc calib KH thực), máy 3-in-1 tự động gửi chỉ số dKH sang máy CaRx và tự ngưng châm bù KH bằng bơm Dose KH để tránh châm kép (Ca &amp; Mg vẫn hoạt động bình thường).
          </div>
          <div id="m3_ext_unlinked" style="background:rgba(148,163,184,0.1); border:1px dashed var(--border); border-radius:10px; padding:12px; text-align:center; margin-bottom:10px; font-size:12px; color:#cbd5e1;">
            ⚪ Chưa liên kết thiết bị ngoại vi.
          </div>
          <div id="m3_ext_linked" class="hidden" style="background:rgba(16,185,129,0.12); border:1.5px solid #10b981; border-radius:10px; padding:12px; margin-bottom:10px;">
            <div style="font-size:12px; font-weight:800; color:#34d399;">🟢 ĐÃ KẾT NỐI MASTER &rarr; SLAVE</div>
            <div id="m3_ext_nm" style="font-size:15px; font-weight:800; margin-top:4px;">---</div>
            <div id="m3_ext_addr" style="font-size:11px; color:#cbd5e1; font-family:monospace;">---</div>
            <div style="font-size:11px; color:#94a3b8; margin-top:4px;">Gửi KH gần nhất: <b id="m3_ext_pst" style="color:#38bdf8;">---</b> (<span id="m3_ext_pt">--:--</span>)</div>
            <div style="display:flex; gap:8px; margin-top:10px;">
              <button class="btn btn-primary" style="margin:0; flex:1; padding:9px;" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'EXT_PUSH_NOW'}, '📤 Đã gửi dKH sang thiết bị ngoại vi!')">📤 Gửi KH ngay</button>
              <button class="btn btn-red" style="margin:0; flex:1; padding:9px;" onclick="if(confirm('Ngắt liên kết ngoại vi?')) MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'EXT_UNLINK'}, '🔌 Đã ngắt liên kết!')">🔌 Ngắt nối</button>
            </div>
          </div>

          <button class="btn btn-primary" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.scanPeers()">🔍 Quét tìm máy CaRx pH Controller trên Cloud</button>
          <div id="m3_ext_list" style="margin-top:8px;"></div>

          <details style="margin-top:10px; background:rgba(15,23,42,0.55); border:1px solid var(--border); border-radius:9px; padding:10px;">
            <summary style="cursor:pointer; font-size:12px; font-weight:700; color:#38bdf8;">➕ Nhập thủ công (Mã MAC Cloud hoặc IP LAN)</summary>
            <div style="margin-top:8px;">
              <div class="form-group"><label>Tên gợi nhớ:</label><input type="text" id="m3_em_nm" placeholder="Lò Canxi pH"></div>
              <div class="form-group"><label>Mã Cloud (MAC_...):</label><input type="text" id="m3_em_id" style="text-transform:uppercase; font-family:monospace;"></div>
              <div class="form-group"><label>IP LAN (tùy chọn):</label><input type="text" id="m3_em_ip" placeholder="192.168.1.197"></div>
              <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.linkManual()">🔗 Lưu liên kết</button>
            </div>
          </details>
        </div>
      </div>

      <!-- TAB 3: CALIB THUC TE, LICH DO, LAM MIN & CALIB 10 BOM -->
      <div id="m3_tab_cfg" class="tab-content">
        <div class="card">
          <div class="section-title">⚖️ HIỆU CHUẨN THEO KẾT QUẢ THỰC TẾ (HANNA / SALIFERT)</div>
          <div class="calib-box">
            <div style="font-size:11px; color:#cbd5e1; margin-bottom:6px;">
              Hệ số tự tính: K=<b id="m3_fk" style="color:#38bdf8;">--</b> • Ca=<b id="m3_fca" style="color:#34d399;">--</b> • Mg=<b id="m3_fmg" style="color:#c084fc;">--</b>
            </div>
            <div class="row"><span>KH thực (dKH):</span><div class="flex-manual"><input type="number" id="m3_cal_kh" step="0.05" placeholder="8.2" style="width:70px;"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.calib('kh')">Calib KH</button></div></div>
            <div class="row"><span>Ca thực (ppm):</span><div class="flex-manual"><input type="number" id="m3_cal_ca" step="5" placeholder="430" style="width:70px;"><button class="btn-ctrl" style="background:#10b981;" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.calib('ca')">Calib Ca</button></div></div>
            <div class="row"><span>Mg thực (ppm):</span><div class="flex-manual"><input type="number" id="m3_cal_mg" step="10" placeholder="1350" style="width:70px;"><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.calib('mg')">Calib Mg</button></div></div>
          </div>

          <div class="section-title">📅 HẸN GIỜ ĐO TỰ ĐỘNG (CÁCH NHAU BẰNG DẤU PHẨY)</div>
          <div class="form-group"><label>Giờ đo KH:</label><input type="text" id="m3_sc_kh" placeholder="08:00,20:00"></div>
          <div class="form-group"><label>Giờ đo Ca:</label><input type="text" id="m3_sc_ca" placeholder="09:00"></div>
          <div class="form-group"><label>Giờ đo Mg:</label><input type="text" id="m3_sc_mg" placeholder="10:00"></div>
          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.saveSched()">💾 LƯU LỊCH HẸN GIỜ</button>
        </div>

        <div class="card">
          <div class="section-title">⚙️ THÔNG SỐ BỂ, AI DOSING & AN TOÀN</div>
          <div class="verify-box">
            <div>
              <div style="font-size:12px; font-weight:700;">🛡️ Test Xác Minh lần 2 (Khi lệch quá sai số cơ học)</div>
              <div style="font-size:10px; color:#94a3b8;">Tự đo lại lần 2 để loại bỏ nhiễu cơ học trước khi châm bù</div>
            </div>
            <label class="switch" style="margin:0;"><input type="checkbox" id="m3_verify_chk" onchange="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'SET_VERIFY', val:this.checked}, this.checked ? 'Đã BẬT Test Xác Minh' : 'Đã TẮT Test Xác Minh')"><span class="slider"></span></label>
          </div>

          <div style="display:flex; gap:8px;">
            <div class="form-group" style="flex:1;"><label>Thể tích bể (Lít):</label><input type="number" id="m3_tank_vol" step="5"></div>
            <div class="form-group" style="flex:1;"><label>Xả ống / Rửa thêm (ml):</label><div style="display:flex; gap:4px;"><input type="number" id="m3_flush_ml" step="0.5"><input type="number" id="m3_clean_ml" step="0.5"></div></div>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
            <div class="form-group"><label>Mục tiêu KH:</label><input type="number" id="m3_tgt_kh" step="0.1"></div>
            <div class="form-group"><label>Mục tiêu Ca:</label><input type="number" id="m3_tgt_ca" step="5"></div>
            <div class="form-group"><label>Mục tiêu Mg:</label><input type="number" id="m3_tgt_mg" step="10"></div>
            <div class="form-group"><label>AI nền KH (ml):</label><input type="number" id="m3_maint_kh" step="0.5"></div>
            <div class="form-group"><label>AI nền Ca (ml):</label><input type="number" id="m3_maint_ca" step="0.5"></div>
            <div class="form-group"><label>AI nền Mg (ml):</label><input type="number" id="m3_maint_mg" step="0.5"></div>
            <div class="form-group"><label>Chia liều KH:</label><input type="number" id="m3_sp_kh" min="1" max="24"></div>
            <div class="form-group"><label>Chia liều Ca:</label><input type="number" id="m3_sp_ca" min="1" max="24"></div>
            <div class="form-group"><label>Chia liều Mg:</label><input type="number" id="m3_sp_mg" min="1" max="24"></div>
            <div class="form-group"><label>Tăng Max KH:</label><input type="number" id="m3_inc_kh" step="0.1"></div>
            <div class="form-group"><label>Tăng Max Ca:</label><input type="number" id="m3_inc_ca" step="5"></div>
            <div class="form-group"><label>Tăng Max Mg:</label><input type="number" id="m3_inc_mg" step="10"></div>
          </div>

          <div class="verify-box" style="flex-direction:column; align-items:stretch; background:rgba(14,165,233,0.08); border-color:rgba(56,189,248,0.35);">
            <div style="font-size:13px; font-weight:700; color:#38bdf8; margin-bottom:2px;">🎛️ Bộ lọc làm mịn (Triệt tiêu sai số cơ học ±ml)</div>
            <div style="font-size:11px; color:#94a3b8; margin-bottom:6px;">Lọc đồng bộ trực tiếp trên ml thuốc thử — không bị trượt mốc</div>
            <div class="row" style="font-size:12px; margin:4px 0;">
              <label style="margin:0; display:flex; align-items:center; gap:5px;"><input type="checkbox" id="m3_sm_kh" style="width:auto;"> Lọc KH</label>
              <div class="flex-manual"><span>% cũ:</span><input type="number" id="m3_smp_kh" min="0" max="99" style="width:52px;"><span>±ml:</span><input type="number" id="m3_err_kh" step="0.01" min="0" max="0.50" style="width:60px;"></div>
            </div>
            <div class="row" style="font-size:12px; margin:4px 0;">
              <label style="margin:0; display:flex; align-items:center; gap:5px;"><input type="checkbox" id="m3_sm_ca" style="width:auto;"> Lọc Ca</label>
              <div class="flex-manual"><span>% cũ:</span><input type="number" id="m3_smp_ca" min="0" max="99" style="width:52px;"><span>±ml:</span><input type="number" id="m3_err_ca" step="0.01" min="0" max="0.50" style="width:60px;"></div>
            </div>
            <div class="row" style="font-size:12px; margin:4px 0;">
              <label style="margin:0; display:flex; align-items:center; gap:5px;"><input type="checkbox" id="m3_sm_mg" style="width:auto;"> Lọc Mg</label>
              <div class="flex-manual"><span>% cũ:</span><input type="number" id="m3_smp_mg" min="0" max="99" style="width:52px;"><span>±ml:</span><input type="number" id="m3_err_mg" step="0.01" min="0" max="0.50" style="width:60px;"></div>
            </div>
            <button class="btn btn-primary" style="margin:8px 0 0 0; padding:8px; font-size:12px;" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.saveSmoothQuick()">💾 LƯU RIÊNG BỘ LỌC LÀM MỊN</button>
          </div>

          <div class="section-title">🚨 NGƯỠNG CẢNH BÁO MIN / MAX</div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
            <div class="form-group"><label>KH Min / Max:</label><div style="display:flex;gap:4px;"><input type="number" id="m3_amin_kh" step="0.1"><input type="number" id="m3_amax_kh" step="0.1"></div></div>
            <div class="form-group"><label>Ca Min / Max:</label><div style="display:flex;gap:4px;"><input type="number" id="m3_amin_ca" step="10"><input type="number" id="m3_amax_ca" step="10"></div></div>
          </div>
          <div class="form-group"><label>Mg Min / Max:</label><div style="display:flex;gap:4px;"><input type="number" id="m3_amin_mg" step="10"><input type="number" id="m3_amax_mg" step="10"></div></div>

          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.saveAllConfig()">💾 LƯU TOÀN BỘ CÀI ĐẶT 3-IN-1</button>
        </div>

        <div class="card">
          <details>
            <summary style="cursor:pointer; font-size:12px; font-weight:700; color:#38bdf8;">💧 CALIB LƯU LƯỢNG 10 BƠM (giây &rarr; ml)</summary>
            <div style="margin-top:10px; font-size:12px;">
              <div class="row"><span>Bơm Mẫu:</span><div class="flex-manual"><input type="number" id="c_s_sec">s <input type="number" id="c_s_ml" step="0.1">ml</div></div>
              <div class="row"><span>Bơm Xả Thải:</span><div class="flex-manual"><input type="number" id="c_d_sec">s <input type="number" id="c_d_ml" step="0.1">ml</div></div>
              <div class="row"><span>Dose KH:</span><div class="flex-manual"><input type="number" id="c_dkh_sec">s <input type="number" id="c_dkh_ml" step="0.1">ml</div></div>
              <div class="row"><span>Dose Ca:</span><div class="flex-manual"><input type="number" id="c_dca_sec">s <input type="number" id="c_dca_ml" step="0.1">ml</div></div>
              <div class="row"><span>Dose Mg:</span><div class="flex-manual"><input type="number" id="c_dmg_sec">s <input type="number" id="c_dmg_ml" step="0.1">ml</div></div>
              <div class="row"><span>TH KH (5V):</span><div class="flex-manual"><input type="number" id="c_r_kh_sec">s <input type="number" id="c_r_kh_ml" step="0.05">ml</div></div>
              <div class="row"><span>TH CA-A (5V):</span><div class="flex-manual"><input type="number" id="c_r_caa_sec">s <input type="number" id="c_r_caa_ml" step="0.05">ml</div></div>
              <div class="row"><span>TH CA-B (5V):</span><div class="flex-manual"><input type="number" id="c_r_cab_sec">s <input type="number" id="c_r_cab_ml" step="0.05">ml</div></div>
              <div class="row"><span>TH MG (5V):</span><div class="flex-manual"><input type="number" id="c_r_mg_sec">s <input type="number" id="c_r_mg_ml" step="0.05">ml</div></div>
              <div class="row"><span>TH CA/MG (5V):</span><div class="flex-manual"><input type="number" id="c_r_camg_sec">s <input type="number" id="c_r_camg_ml" step="0.05">ml</div></div>
              <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.saveCalib()">💾 LƯU CALIB 10 BƠM</button>
            </div>
          </details>
        </div>
      </div>

      <!-- TAB 4: 9 BINH HOA CHAT -->
      <div id="m3_tab_fluid" class="tab-content">
        <div class="card">
          <div class="section-title">🧪 5 BÌNH THUỐC THỬ & 1 BÌNH THẢI</div>
          ${this._tankRowHtml('r_kh', 'Thuốc thử KH', '#38bdf8', 'Báo đầy')}
          ${this._tankRowHtml('r_caa', 'Thuốc thử CA-A', '#34d399', 'Báo đầy')}
          ${this._tankRowHtml('r_cab', 'Thuốc thử CA-B', '#10b981', 'Báo đầy')}
          ${this._tankRowHtml('r_mg', 'Thuốc thử MG', '#c084fc', 'Báo đầy')}
          ${this._tankRowHtml('r_camg', 'Thuốc thử CA/MG', '#f59e0b', 'Báo đầy')}
          ${this._tankRowHtml('waste', 'Bình Nước Thải', '#ef4444', 'Đã đổ', true)}

          <div class="section-title" style="margin-top:12px;">💉 3 BÌNH DUNG DỊCH CHÂM BÙ</div>
          ${this._tankRowHtml('d_kh', 'Bình Dose KH', '#38bdf8', 'Báo đầy')}
          ${this._tankRowHtml('d_ca', 'Bình Dose Ca', '#34d399', 'Báo đầy')}
          ${this._tankRowHtml('d_mg', 'Bình Dose Mg', '#c084fc', 'Báo đầy')}

          <details style="margin-top:10px;">
            <summary style="cursor:pointer; font-size:12px; font-weight:700; color:#38bdf8;">⚙️ Chỉnh dung tích tối đa 9 bình (ml)</summary>
            <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px; margin-top:8px;">
              <div class="form-group"><label>TH KH:</label><input type="number" id="mx_r_kh"></div>
              <div class="form-group"><label>TH CA-A:</label><input type="number" id="mx_r_caa"></div>
              <div class="form-group"><label>TH CA-B:</label><input type="number" id="mx_r_cab"></div>
              <div class="form-group"><label>TH MG:</label><input type="number" id="mx_r_mg"></div>
              <div class="form-group"><label>TH CA/MG:</label><input type="number" id="mx_r_camg"></div>
              <div class="form-group"><label>Thải Max:</label><input type="number" id="mx_waste"></div>
              <div class="form-group"><label>Dose KH:</label><input type="number" id="mx_d_kh"></div>
              <div class="form-group"><label>Dose Ca:</label><input type="number" id="mx_d_ca"></div>
              <div class="form-group"><label>Dose Mg:</label><input type="number" id="mx_d_mg"></div>
            </div>
            <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.saveVolumes()">💾 LƯU DUNG TÍCH 9 BÌNH</button>
          </details>
        </div>
      </div>

      <!-- TAB 5: LICH SU & BIEU DO LOC THEO CHAT -->
      <div id="m3_tab_his" class="tab-content">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span class="section-title" style="margin:0;">📈 BIỂU ĐỒ & LỊCH SỬ (15 MẪU/CHẤT)</span>
            <button class="btn btn-ghost btn-sm" onclick="if(confirm('Xóa toàn bộ lịch sử 3-in-1?')) MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'CLEAR_HISTORY'}, 'Đã xóa lịch sử!')">Xóa hết</button>
          </div>
          <div style="display:flex; gap:5px; margin-bottom:8px;">
            <button class="btn btn-sm btn-primary" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.setHisFilter(0)">Tất cả</button>
            <button class="btn btn-sm btn-ghost" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.setHisFilter(1)">KH</button>
            <button class="btn btn-sm btn-ghost" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.setHisFilter(2)">Ca</button>
            <button class="btn btn-sm btn-ghost" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.setHisFilter(3)">Mg</button>
          </div>
          <div style="background:#0f172a; border:1px solid var(--border); border-radius:8px; padding:8px; margin-bottom:10px;">
            <svg id="m3_chart" viewBox="0 0 360 110" style="width:100%; height:110px; display:block;"></svg>
          </div>
          <div class="scroll-table">
            <table>
              <thead><tr><th>Thời Gian</th><th>Chất</th><th>Kết Quả</th><th>TH (ml)</th></tr></thead>
              <tbody id="m3_his_rows"><tr><td colspan="4">Chưa có dữ liệu</td></tr></tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB 6: THONG TIN MAY -->
      <div id="m3_tab_info" class="tab-content">
        <div class="card">
          <div class="section-title">ℹ️ THÔNG TIN THIẾT BỊ</div>
          <div class="row"><span>Mã định danh</span><b style="font-family:monospace; color:#38bdf8;">${ctx.devId}</b></div>
          <div class="row"><span>Dòng máy</span><b>${ctx.model}</b></div>
          <div class="row"><span>Phiên bản Firmware</span><b id="m3_info_fw">---</b></div>
          <div class="row"><span>Mạng Wi-Fi / IP Local</span><b id="m3_info_net">---</b></div>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'SHOW_QR'}, 'Đã bật mã QR trên OLED (45s)')">📱 Hiện lại mã QR trên OLED (45s)</button>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'SYNC_TIME', epoch: Math.floor(Date.now()/1000)}, 'Đã gửi đồng bộ giờ NTP + RTC DS3231')">🕰️ Đồng bộ giờ (cả RTC DS3231)</button>
          <button class="btn btn-ghost" onclick="if(confirm('Khởi động lại máy Auto 3-in-1?')) MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'REBOOT'}, 'Đang khởi động lại...')">🔄 Khởi động lại từ xa</button>
          ${ctx.isAdminSupport ? '' : `<button class="btn btn-red" style="margin-top:12px;" onclick="window._maccaCtx.unlinkDevice()">🗑 Gỡ máy khỏi tài khoản này</button>`}
        </div>
      </div>
    `;
  },

  _tankRowHtml(key, label, color, btnText, isRed = false) {
    return `
      <div class="row" style="flex-direction:column; align-items:stretch;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div style="font-size:12px;"><b>${label}:</b> <span id="m3_tk_${key}">--/-- ml</span></div>
          <button class="btn ${isRed ? 'btn-red' : 'btn-primary'} btn-sm" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.cmd({action:'REFILL', type:'${key}'}, 'Đã cập nhật ${label}!')">${btnText}</button>
        </div>
        <div class="progress-wrap"><div id="m3_bar_${key}" class="progress-bar" style="width:0%; background:${color};"></div></div>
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

    setT('m3_kh_val', (typeof d.kh === 'number' && d.kh >= 0) ? d.kh.toFixed(1) : '---');
    setT('m3_ca_val', (typeof d.ca === 'number' && d.ca >= 0) ? d.ca.toFixed(0) : '---');
    setT('m3_mg_val', (typeof d.mg === 'number' && d.mg >= 0) ? d.mg.toFixed(0) : '---');
    setT('m3_kh_ml', Number(d.ml_kh || 0).toFixed(2));
    setT('m3_ca_ml', Number(d.ml_ca || 0).toFixed(2));
    setT('m3_mg_ml', Number(d.ml_mg || 0).toFixed(2));
    setT('m3_kh_dt', Number(d.d_kh_today || 0).toFixed(1));
    setT('m3_ca_dt', Number(d.d_ca_today || 0).toFixed(1));
    setT('m3_mg_dt', Number(d.d_mg_today || 0).toFixed(1));
    setT('m3_kh_rem', `còn ${d.rem_kh || 0}`);
    setT('m3_ca_rem', `còn ${d.rem_ca || 0}`);
    setT('m3_mg_rem', `còn ${d.rem_mg || 0}`);

    setT('m3_time', '🕰️ ' + (d.time || '--:--'));
    setT('m3_status', d.status || 'Sẵn sàng');
    setT('m3_ai_kh', Number(d.maint_kh || 0).toFixed(1));
    setT('m3_ai_ca', Number(d.maint_ca || 0).toFixed(1));
    setT('m3_ai_mg', Number(d.maint_mg || 0).toFixed(1));
    if (d.k_factor) setT('m3_fk', Number(d.k_factor).toFixed(2));
    if (d.ca_factor) setT('m3_fca', Number(d.ca_factor).toFixed(1));
    if (d.mg_factor) setT('m3_fmg', Number(d.mg_factor).toFixed(1));

    const adChk = document.getElementById('m3_auto_dose_chk');
    if (adChk && document.activeElement !== adChk && d.auto_dose !== undefined) adChk.checked = !!d.auto_dose;
    const vfChk = document.getElementById('m3_verify_chk');
    if (vfChk && document.activeElement !== vfChk && d.verify_en !== undefined) vfChk.checked = !!d.verify_en;
    const smBadge = document.getElementById('m3_smooth_badge');
    if (smBadge && d.sm_en_kh !== undefined) {
      const fmtSm = (lbl, en, pct, err) => en ? `${lbl}:${pct}/${100-pct}(±${Number(err||0.04).toFixed(2)})` : `${lbl}:TẮT`;
      const parts = [
        fmtSm('KH', !!d.sm_en_kh, Number(d.sm_pct_kh ?? 95), d.err_kh),
        fmtSm('Ca', !!d.sm_en_ca, Number(d.sm_pct_ca ?? 95), d.err_ca),
        fmtSm('Mg', !!d.sm_en_mg, Number(d.sm_pct_mg ?? 95), d.err_mg)
      ];
      const notes = [
        d.sm_note_kh ? `KH: ${d.sm_note_kh}` : '',
        d.sm_note_ca ? `Ca: ${d.sm_note_ca}` : '',
        d.sm_note_mg ? `Mg: ${d.sm_note_mg}` : ''
      ].filter(Boolean);
      smBadge.innerHTML = `🎛️ Lọc mịn: ${parts.join(' • ')}${notes.length ? '<div style="font-size:10px;color:#94a3b8;margin-top:2px;">' + notes.join(' | ') + '</div>' : ''}`;
    }

    // Live titration box
    const lBox = document.getElementById('m3_live_box');
    if (lBox) lBox.classList.toggle('hidden', !d.measuring);
    if (d.measuring) {
      setT('m3_live_phase', d.test_phase || 'Đang đo...');
      setT('m3_live_ml', Number(d.test_reagent_ml || 0).toFixed(2));
      setT('m3_live_drops', String(d.test_drops || 0));
      setT('m3_live_ratio', Number(d.test_ratio || 0).toFixed(3));
      setT('m3_live_delta', Number(d.test_delta || 0).toFixed(3));
    }

    // Master banner & External tab
    const linked = !!d.ext_linked;
    const mBan = document.getElementById('m3_master_banner');
    const eUn = document.getElementById('m3_ext_unlinked');
    const eLn = document.getElementById('m3_ext_linked');
    if (mBan) mBan.classList.toggle('hidden', !linked);
    if (eUn) eUn.classList.toggle('hidden', linked);
    if (eLn) eLn.classList.toggle('hidden', !linked);
    if (linked) {
      const nm = d.ext_name || d.ext_id || d.ext_ip || 'Thiết bị ngoại vi';
      setT('m3_mb_name', nm);
      setT('m3_mb_st', d.ext_push_st || 'Đã nối');
      setT('m3_ext_nm', nm);
      setT('m3_ext_addr', [d.ext_id ? `ID: ${d.ext_id}` : '', d.ext_ip ? `IP: ${d.ext_ip}` : ''].filter(Boolean).join(' • ') || '---');
      setT('m3_ext_pst', d.ext_push_st || 'Chưa gửi');
      setT('m3_ext_pt', d.ext_push_t || '--:--');
    }

    // 9 Tanks
    const updTk = (k, rem, mx) => {
      const r = Number(rem || 0), m = Number(mx || 100);
      setT(`m3_tk_${k}`, `${r.toFixed(1)} / ${m.toFixed(0)} ml`);
      const b = document.getElementById(`m3_bar_${k}`);
      if (b) b.style.width = Math.min(100, Math.max(0, m > 0 ? (r / m) * 100 : 0)) + '%';
    };
    updTk('r_kh', d.r_kh_rem, d.r_kh_max);
    updTk('r_caa', d.r_caa_rem, d.r_caa_max);
    updTk('r_cab', d.r_cab_rem, d.r_cab_max);
    updTk('r_mg', d.r_mg_rem, d.r_mg_max);
    updTk('r_camg', d.r_camg_rem, d.r_camg_max);
    updTk('d_kh', d.d_kh_rem, d.d_kh_max);
    updTk('d_ca', d.d_ca_rem, d.d_ca_max);
    updTk('d_mg', d.d_mg_rem, d.d_mg_max);
    updTk('waste', d.waste_rem, d.waste_max);
  },

  onConfig(d) {
    if (this._configLoaded && document.activeElement && document.activeElement.tagName === 'INPUT') return;
    this._configLoaded = true;
    const setV = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
    const setC = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.checked = !!v; };

    setV('m3_sc_kh', d.sched_kh || ''); setV('m3_sc_ca', d.sched_ca || ''); setV('m3_sc_mg', d.sched_mg || '');
    setV('m3_tank_vol', d.tank_vol); setV('m3_flush_ml', d.flush_out_ml); setV('m3_clean_ml', d.extra_clean_ml);
    setV('m3_tgt_kh', d.tgt_kh); setV('m3_tgt_ca', d.tgt_ca); setV('m3_tgt_mg', d.tgt_mg);
    setV('m3_maint_kh', d.maint_kh); setV('m3_maint_ca', d.maint_ca); setV('m3_maint_mg', d.maint_mg);
    setV('m3_sp_kh', d.splits_kh); setV('m3_sp_ca', d.splits_ca); setV('m3_sp_mg', d.splits_mg);
    setV('m3_inc_kh', d.max_inc_kh); setV('m3_inc_ca', d.max_inc_ca); setV('m3_inc_mg', d.max_inc_mg);
    setC('m3_sm_kh', d.sm_en_kh); setV('m3_smp_kh', d.sm_pct_kh); setV('m3_err_kh', d.err_kh);
    setC('m3_sm_ca', d.sm_en_ca); setV('m3_smp_ca', d.sm_pct_ca); setV('m3_err_ca', d.err_ca);
    setC('m3_sm_mg', d.sm_en_mg); setV('m3_smp_mg', d.sm_pct_mg); setV('m3_err_mg', d.err_mg);
    setV('m3_amin_kh', d.alert_min_kh); setV('m3_amax_kh', d.alert_max_kh);
    setV('m3_amin_ca', d.alert_min_ca); setV('m3_amax_ca', d.alert_max_ca);
    setV('m3_amin_mg', d.alert_min_mg); setV('m3_amax_mg', d.alert_max_mg);

    // 10 pump calibs
    ['c_s_sec','c_s_ml','c_d_sec','c_d_ml','c_dkh_sec','c_dkh_ml','c_dca_sec','c_dca_ml','c_dmg_sec','c_dmg_ml',
     'c_r_kh_sec','c_r_kh_ml','c_r_caa_sec','c_r_caa_ml','c_r_cab_sec','c_r_cab_ml','c_r_mg_sec','c_r_mg_ml','c_r_camg_sec','c_r_camg_ml']
     .forEach(k => setV(k, d[k]));

    // 9 tank max volumes
    setV('mx_r_kh', d.max_r_kh); setV('mx_r_caa', d.max_r_caa); setV('mx_r_cab', d.max_r_cab);
    setV('mx_r_mg', d.max_r_mg); setV('mx_r_camg', d.max_r_camg); setV('mx_waste', d.max_waste);
    setV('mx_d_kh', d.max_d_kh); setV('mx_d_ca', d.max_d_ca); setV('mx_d_mg', d.max_d_mg);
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
    const tb = document.getElementById('m3_his_rows');
    const svg = document.getElementById('m3_chart');
    if (!tb || !svg) return;
    const f = this._hisFilter;
    const filtered = this._hisData.filter(it => !f || Number(it.type) === f);

    if (!filtered.length) {
      tb.innerHTML = '<tr><td colspan="4">Chưa có dữ liệu</td></tr>';
      svg.innerHTML = '<text x="180" y="60" fill="#64748b" font-size="12" text-anchor="middle">Chưa có dữ liệu biểu đồ</text>';
      return;
    }
    const meta = { 1: { n: 'KH', c: '#38bdf8', d: 1 }, 2: { n: 'Ca', c: '#34d399', d: 0 }, 3: { n: 'Mg', c: '#c084fc', d: 0 } };
    let html = '';
    for (let i = filtered.length - 1; i >= 0; i--) {
      const it = filtered[i];
      const m = meta[Number(it.type)] || { n: '?', c: '#cbd5e1', d: 1 };
      html += `<tr><td style="font-size:11px;">${it.time || '-'}</td><td style="color:${m.c};font-weight:700;">${m.n}</td><td style="color:${m.c};font-weight:700;">${Number(it.val).toFixed(m.d)}</td><td>${Number(it.ml || 0).toFixed(2)}</td></tr>`;
    }
    tb.innerHTML = html;

    // Ve bieu do cho chat dang loc (mac dinh ve KH khi chon Tat ca)
    const chartType = f || 1;
    const m = meta[chartType];
    const pts = this._hisData.filter(it => Number(it.type) === chartType).slice(-15);
    if (!pts.length) {
      svg.innerHTML = `<text x="180" y="60" fill="#64748b" font-size="12" text-anchor="middle">Chưa có dữ liệu ${m.n} để vẽ biểu đồ</text>`;
      return;
    }
    const vals = pts.map(p => Number(p.val));
    const pad = chartType === 1 ? 0.5 : (chartType === 2 ? 20 : 50);
    const minV = Math.max(0, Math.floor(Math.min(...vals) - pad));
    const maxV = Math.ceil(Math.max(...vals) + pad);
    const span = Math.max(1, maxV - minV);
    const W = 330, H = 85, ox = 24, oy = 10;
    const coords = pts.map((p, idx) => ({
      x: ox + (pts.length === 1 ? W/2 : (idx / (pts.length - 1)) * W),
      y: oy + H - ((Number(p.val) - minV) / span) * H
    }));
    svg.innerHTML = `
      <line x1="${ox}" y1="${oy}" x2="${ox+W}" y2="${oy}" stroke="#1e293b" stroke-dasharray="3"/>
      <line x1="${ox}" y1="${oy+H}" x2="${ox+W}" y2="${oy+H}" stroke="#1e293b"/>
      <text x="2" y="${oy+8}" fill="#64748b" font-size="9">${maxV}</text>
      <text x="2" y="${oy+H}" fill="#64748b" font-size="9">${minV}</text>
      <text x="${ox+W}" y="${oy+8}" fill="${m.c}" font-size="10" text-anchor="end">${m.n}</text>
      <polyline fill="none" stroke="${m.c}" stroke-width="2.2" points="${coords.map(c=>`${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ')}"/>
      ${coords.map(c=>`<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3" fill="${m.c}"/>`).join('')}`;
  },

  // --- ACTIONS ---
  runSample(dir) {
    const sec = parseFloat(String(document.getElementById('m3_s_samp')?.value || '').replace(',', '.')) || 5;
    this.cmd({ action: 'RUN_SAMPLE', dir, sec }, `Bơm Mẫu (${dir>0?'Hút':'Xả'} ${sec}s)`);
  },
  runDc(type, inpId) {
    const sec = parseFloat(String(document.getElementById(inpId)?.value || '').replace(',', '.')) || 5;
    this.cmd({ action: 'RUN_DC', type, sec }, `Chạy bơm ${type} (${sec}s)`);
  },
  runReag(type, dir, inpId) {
    const sec = parseFloat(String(document.getElementById(inpId)?.value || '').replace(',', '.')) || 5;
    this.cmd({ action: 'RUN_REAGENT', type, dir, sec }, `TH ${type.toUpperCase()} (${dir>0?'Bơm':'Lùi'} ${sec}s)`);
  },
  calib(param) {
    const raw = document.getElementById('m3_cal_' + param).value.replace(',', '.');
    const v = parseFloat(raw);
    if (isNaN(v) || v <= 0) return alert('Nhập giá trị đo thực tế hợp lệ (> 0)!');
    this.cmd({ action: 'CALIB_REAL', param, val: v }, `🎯 Đã gửi hiệu chuẩn thực tế ${param.toUpperCase()} = ${v}!`);
    document.getElementById('m3_cal_' + param).value = '';
  },
  saveSched() {
    this.cmd({
      action: 'SET_SCHED',
      sched_kh: document.getElementById('m3_sc_kh').value.trim(),
      sched_ca: document.getElementById('m3_sc_ca').value.trim(),
      sched_mg: document.getElementById('m3_sc_mg').value.trim()
    }, '💾 Đã lưu lịch đo KH / Ca / Mg!');
  },
  saveSmoothQuick() {
    const num = (id, defV) => { const v = parseFloat(String(document.getElementById(id)?.value || '').replace(',', '.')); return Number.isFinite(v) ? v : defV; };
    const pct = (id, defV) => { const v = parseInt(document.getElementById(id)?.value); return Number.isFinite(v) ? Math.max(0, Math.min(99, v)) : defV; };
    const chk = (id) => !!document.getElementById(id)?.checked;
    this.cmd({
      action: 'SET_SMOOTH',
      sm_en_kh: chk('m3_sm_kh'), sm_pct_kh: pct('m3_smp_kh', 95), err_kh: Math.max(0, Math.min(0.5, num('m3_err_kh', 0.04))),
      sm_en_ca: chk('m3_sm_ca'), sm_pct_ca: pct('m3_smp_ca', 95), err_ca: Math.max(0, Math.min(0.5, num('m3_err_ca', 0.04))),
      sm_en_mg: chk('m3_sm_mg'), sm_pct_mg: pct('m3_smp_mg', 95), err_mg: Math.max(0, Math.min(0.5, num('m3_err_mg', 0.04)))
    }, '🎛️ Đã lưu Bộ lọc làm mịn cho cả KH / Ca / Mg!');
  },
  saveAllConfig() {
    const num = (id) => parseFloat(String(document.getElementById(id)?.value || '').replace(',', '.'));
    const pct = (id, defV) => { const v = parseInt(document.getElementById(id)?.value); return Number.isFinite(v) ? Math.max(0, Math.min(99, v)) : defV; };
    const chk = (id) => !!document.getElementById(id).checked;
    this.cmd({
      action: 'SET_CONFIG',
      auto_dose: chk('m3_auto_dose_chk'),
      verify_en: chk('m3_verify_chk'),
      tank_vol: num('m3_tank_vol'),
      flush_out_ml: num('m3_flush_ml'),
      extra_clean_ml: num('m3_clean_ml'),
      tgt_kh: num('m3_tgt_kh'), tgt_ca: num('m3_tgt_ca'), tgt_mg: num('m3_tgt_mg'),
      maint_kh: num('m3_maint_kh'), maint_ca: num('m3_maint_ca'), maint_mg: num('m3_maint_mg'),
      splits_kh: parseInt(document.getElementById('m3_sp_kh').value) || 4,
      splits_ca: parseInt(document.getElementById('m3_sp_ca').value) || 4,
      splits_mg: parseInt(document.getElementById('m3_sp_mg').value) || 4,
      max_inc_kh: num('m3_inc_kh'), max_inc_ca: num('m3_inc_ca'), max_inc_mg: num('m3_inc_mg'),
      sm_en_kh: chk('m3_sm_kh'), sm_pct_kh: pct('m3_smp_kh', 95), err_kh: Number.isFinite(num('m3_err_kh')) ? num('m3_err_kh') : 0.04,
      sm_en_ca: chk('m3_sm_ca'), sm_pct_ca: pct('m3_smp_ca', 95), err_ca: Number.isFinite(num('m3_err_ca')) ? num('m3_err_ca') : 0.04,
      sm_en_mg: chk('m3_sm_mg'), sm_pct_mg: pct('m3_smp_mg', 95), err_mg: Number.isFinite(num('m3_err_mg')) ? num('m3_err_mg') : 0.04,
      alert_min_kh: num('m3_amin_kh'), alert_max_kh: num('m3_amax_kh'),
      alert_min_ca: num('m3_amin_ca'), alert_max_ca: num('m3_amax_ca'),
      alert_min_mg: num('m3_amin_mg'), alert_max_mg: num('m3_amax_mg')
    }, '💾 Đã đồng bộ toàn bộ cài đặt 3-in-1 xuống máy!');
  },
  saveCalib() {
    const payload = { action: 'SET_CALIB' };
    ['c_s_sec','c_s_ml','c_d_sec','c_d_ml','c_dkh_sec','c_dkh_ml','c_dca_sec','c_dca_ml','c_dmg_sec','c_dmg_ml',
     'c_r_kh_sec','c_r_kh_ml','c_r_caa_sec','c_r_caa_ml','c_r_cab_sec','c_r_cab_ml','c_r_mg_sec','c_r_mg_ml','c_r_camg_sec','c_r_camg_ml']
     .forEach(k => { payload[k] = parseFloat(String(document.getElementById(k)?.value || '').replace(',', '.')); });
    this.cmd(payload, '💾 Đã lưu hiệu chuẩn 10 bơm!');
  },
  saveVolumes() {
    const num = (id) => parseFloat(String(document.getElementById(id)?.value || '').replace(',', '.'));
    this.cmd({
      action: 'SET_VOLUMES',
      max_r_kh: num('mx_r_kh'), max_r_caa: num('mx_r_caa'), max_r_cab: num('mx_r_cab'),
      max_r_mg: num('mx_r_mg'), max_r_camg: num('mx_r_camg'), max_waste: num('mx_waste'),
      max_d_kh: num('mx_d_kh'), max_d_ca: num('mx_d_ca'), max_d_mg: num('mx_d_mg')
    }, '💾 Đã lưu dung tích 9 bình!');
  },
  async scanPeers() {
    const box = document.getElementById('m3_ext_list');
    if (!box || !this._ctx || !this._ctx.db) return;
    box.innerHTML = '<div style="font-size:12px;color:#94a3b8;text-align:center;">🔍 Đang quét thiết bị trên Cloud...</div>';
    const path = this._ctx.isAdminSupport ? 'devices' : `users/${this._ctx.uid}/devices`;
    const snap = await this._ctx.db.ref(path).once('value');
    const obj = snap.val() || {};
    const ids = Object.keys(obj).filter(id => id !== this._ctx.devId);
    if (!ids.length) { box.innerHTML = '<div style="font-size:12px;color:#94a3b8;text-align:center;">Chưa có thiết bị khác trong tài khoản.</div>'; return; }
    const list = [];
    for (const id of ids) {
      const iSnap = await this._ctx.db.ref(`devices/${id}/info`).once('value').catch(() => null);
      const info = (iSnap && iSnap.val()) || {};
      const model = info.model || (obj[id] && obj[id].model) || 'EXTERNAL';
      const nm = (obj[id] && obj[id].nickname) || `${model} (${id.slice(-4)})`;
      list.push({ id, nm, model, ip: info.ip || '', online: this._ctx.isOnline ? this._ctx.isOnline(info.last_seen) : false });
    }
    const isPh = (x) => /CARX|PH/i.test(x.model + ' ' + x.nm);
    list.sort((a, b) => (isPh(b) ? 1 : 0) - (isPh(a) ? 1 : 0) || (b.online ? 1 : 0) - (a.online ? 1 : 0));
    window._m3ScanList = list;
    box.innerHTML = list.map((c, idx) => `
      <div class="row">
        <div>
          <b>${c.nm}</b> ${isPh(c) ? '<span class="model-pill" style="background:rgba(245,158,11,0.2);color:#fcd34d;">⭐ Lò Canxi pH</span>' : `<span class="model-pill">${c.model}</span>`}
          <div style="font-size:10px;color:#94a3b8;font-family:monospace;">${c.id}${c.ip ? ' • ' + c.ip : ''} • ${c.online ? '<span style="color:#34d399;">● Online</span>' : '○ Offline'}</div>
        </div>
        <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_3IN1_CAMGKH.pickPeer(${idx})">🔗 Chọn</button>
      </div>`).join('');
  },
  pickPeer(idx) {
    const c = (window._m3ScanList || [])[idx];
    if (!c) return;
    if (!confirm(`Ghép nối Master KH với "${c.nm}" (${c.id})?\n\n• Tự gửi kết quả KH sang thiết bị này.\n• Tạm ngưng bơm Dose KH nội bộ để tránh châm kép.`)) return;
    this.cmd({ action: 'EXT_LINK', dev_id: c.id, dev_name: c.nm, dev_model: c.model, dev_ip: c.ip }, `🔗 Đã liên kết Master KH → ${c.nm}!`);
  },
  linkManual() {
    const nm = document.getElementById('m3_em_nm').value.trim();
    const id = document.getElementById('m3_em_id').value.trim().toUpperCase();
    const ip = document.getElementById('m3_em_ip').value.trim();
    if (!id && !ip) return alert('Nhập Mã Cloud (MAC_...) hoặc IP LAN!');
    this.cmd({ action: 'EXT_LINK', dev_id: id, dev_name: nm || id || ip, dev_model: 'CARX_PH_S3', dev_ip: ip }, '🔗 Đã lưu liên kết ngoại vi!');
  }
};

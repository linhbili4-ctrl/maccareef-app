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
        <div id="np_status" class="badge badge-on" style="margin-bottom:5px;">Đang đồng bộ Cloud...</div>
        <div id="np_smooth_badge" style="font-size:11px; color:#38bdf8; margin-bottom:8px; line-height:1.4;">🎛️ Lọc mịn: NO3 / PO4</div>

        <!-- HOP TIEN TRINH QUANG PHO TRUC TIEP -->
        <div id="np_live_box" class="hidden" style="background:rgba(14,165,233,0.12); border:1px solid #38bdf8; border-radius:9px; padding:9px; margin-bottom:10px; text-align:left; font-size:12px;">
          <div style="font-weight:700; color:#38bdf8;" id="np_live_phase">Đang thực hiện...</div>
          <div style="display:flex; justify-content:space-between; color:#cbd5e1; font-size:11px; margin-top:4px;">
            <span>Blank: <b id="np_live_blk">0</b> • Sample: <b id="np_live_smp">0</b></span>
            <span>Abs: <b id="np_live_abs">0.000</b></span>
          </div>
        </div>

        <!-- BANNER CHE DO MASTER N-P -> BOM DOSE -->
        <div id="np_master_banner" class="hidden" style="background:rgba(16,185,129,0.12); border:1.5px solid #10b981; border-radius:9px; padding:9px 10px; margin-bottom:10px; text-align:left; font-size:11px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
            <b style="color:#34d399;">🔗 MASTER N-P &rarr; <span id="np_mb_name">Bơm Dose</span></b>
            <button class="btn-ctrl btn-on" style="padding:3px 7px; font-size:10px;" onclick="MACCA_MODELS.AUTO_NO3_PO4.openExtTab()">Mở Ngoại Vi</button>
          </div>
          <div style="color:#cbd5e1; margin-top:4px;" id="np_mb_chs">---</div>
          <div style="color:#94a3b8; margin-top:2px;">Gửi lệnh gần nhất: <b id="np_mb_st" style="color:#38bdf8;">---</b></div>
        </div>

        <div style="display:flex; gap:6px;">
          <button class="btn btn-orange" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'TEST_NO3'}, '🧪 Đã kích hoạt đo NO3!')">🧪 Test NO3</button>
          <button class="btn btn-primary" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'TEST_PO4'}, '🔬 Đã kích hoạt đo PO4!')">🔬 Test PO4</button>
        </div>
        <button class="btn btn-green" style="margin-top:8px;" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'TEST_ALL'}, '⚡ Đã kích hoạt chạy cả NO3 & PO4!')">⚡ CHẠY ĐO TẤT CẢ (NO3 &rarr; PO4)</button>
      </div>

      <!-- 6 TAB CHUC NANG -->
      <div class="tab-container">
        <button class="tab-btn active" onclick="MACCA_MODELS.AUTO_NO3_PO4.switchTab('np_tab_ctrl', this)">⚙️ Control</button>
        <button id="np_btn_ext" class="tab-btn" onclick="MACCA_MODELS.AUTO_NO3_PO4.switchTab('np_tab_ext', this)">🔗 Ngoại Vi</button>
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

      <!-- TAB 1B: MASTER NGOAI VI -> BOM DOSE 4/2 DAU (CO CHE 2) -->
      <div id="np_tab_ext" class="tab-content">
        <div class="card">
          <div class="section-title">🔗 MASTER N-P &rarr; BƠM DOSE NGOẠI VI (CƠ CHẾ 2)</div>
          <div style="font-size:12px; color:#94a3b8; line-height:1.45; margin-bottom:10px;">
            Máy N-P bản không dose có thể làm <b>Master</b> điều khiển trực tiếp tối đa 2 đầu bơm trên <b>Bơm Dose 4 Đầu / 2 Đầu</b> (1 kênh riêng cho NO3, 1 kênh riêng cho PO4 — hỗ trợ cả chiều <b>Bổ sung</b> khi thiếu lẫn chiều <b>Hạ NOPOX/Lanthanum</b> khi cao).
          </div>

          <div id="np_ext_unlinked" style="background:rgba(148,163,184,0.1); border:1px dashed var(--border); border-radius:10px; padding:12px; text-align:center; margin-bottom:10px; font-size:12px; color:#cbd5e1;">
            ⚪ Chưa liên kết thiết bị Bơm Dose ngoại vi (đang ở chế độ chỉ đo).
          </div>

          <div id="np_ext_linked" class="hidden" style="background:rgba(16,185,129,0.12); border:1.5px solid #10b981; border-radius:10px; padding:12px; margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span style="font-size:12px; font-weight:800; color:#34d399;">🟢 ĐÃ KẾT NỐI MASTER &rarr; BƠM DOSE</span>
              <span id="np_ext_model" class="model-pill">AUTO_DOSE_4CH</span>
            </div>
            <div id="np_ext_nm" style="font-size:15px; font-weight:800; margin-top:4px;">---</div>
            <div id="np_ext_addr" style="font-size:11px; color:#cbd5e1; font-family:monospace;">---</div>
            <div style="font-size:11px; color:#94a3b8; margin-top:4px;">Trạng thái gửi lệnh: <b id="np_ext_pst" style="color:#38bdf8;">---</b> (<span id="np_ext_pt">--:--</span>)</div>
            <button class="btn btn-red" style="margin-top:10px; padding:9px;" onclick="if(confirm('Ngắt liên kết Master N-P khỏi Bơm Dose?')) MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'EXT_UNLINK'}, '🔌 Đã ngắt liên kết Master N-P!')">🔌 Ngắt kết nối Master</button>
          </div>

          <button class="btn btn-primary" onclick="MACCA_MODELS.AUTO_NO3_PO4.scanPeers()">🔍 Quét tìm Bơm Dose trên Cloud</button>
          <div id="np_ext_list" style="margin-top:8px;"></div>

          <details style="margin-top:10px; background:rgba(15,23,42,0.55); border:1px solid var(--border); border-radius:9px; padding:10px;">
            <summary style="cursor:pointer; font-size:12px; font-weight:700; color:#38bdf8;">➕ Nhập thủ công (Mã MAC Cloud hoặc IP LAN)</summary>
            <div style="margin-top:8px;">
              <div class="form-group"><label>Tên gợi nhớ:</label><input type="text" id="np_em_nm" placeholder="Bơm Dose 4 Đầu"></div>
              <div class="form-group"><label>Mã Cloud (MAC_...):</label><input type="text" id="np_em_id" style="text-transform:uppercase; font-family:monospace;"></div>
              <div class="form-group"><label>IP LAN (tùy chọn):</label><input type="text" id="np_em_ip" placeholder="192.168.1.153"></div>
              <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_NO3_PO4.linkManual()">🔗 Lưu liên kết</button>
            </div>
          </details>
        </div>

        <!-- CAU HINH DIEU KHIEN 2 KENH BOM (NO3 & PO4) -->
        <div id="np_mdose_panel" class="card hidden" style="border-color:#0ea5e9;">
          <div class="section-title">🎯 CÀI ĐẶT ĐIỀU KHIỂN ĐẦU BƠM (CƠ CHẾ 2)</div>
          <div class="form-group"><label>Tổng thể tích nước hồ (Lít):</label><input type="number" id="np_m_tank" step="10" value="200"></div>

          <!-- KENH NO3 -->
          <div style="background:rgba(245,158,11,0.08); border:1px solid rgba(245,158,11,0.35); border-radius:10px; padding:10px; margin-bottom:10px;">
            <div class="verify-box" style="margin:0 0 8px 0; background:none; border:none; padding:0;">
              <b style="font-size:13px; color:#f59e0b;">🧪 Đầu bơm điều khiển NO3</b>
              <label class="switch" style="margin:0;"><input type="checkbox" id="np_mn_en"><span class="slider"></span></label>
            </div>
            <div style="display:flex; gap:6px;">
              <div class="form-group" style="flex:1;"><label>Chọn Kênh:</label><select id="np_mn_ch"><option value="0">Tắt</option><option value="1">Kênh 1</option><option value="2">Kênh 2</option><option value="3">Kênh 3</option><option value="4">Kênh 4</option></select></div>
              <div class="form-group" style="flex:1.5;"><label>Chiều châm:</label><select id="np_mn_md"><option value="0">Bổ sung (NO3 &lt; MT)</option><option value="1">Hạ / NOPOX (NO3 &gt; MT)</option></select></div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
              <div class="form-group"><label>ml / 1 ppm NO3 / 100L:</label><input type="number" id="np_mn_mlu" step="0.5" value="10"></div>
              <div class="form-group"><label>Liều nền duy trì (ml):</label><input type="number" id="np_mn_base" step="0.5" value="0"></div>
              <div class="form-group"><label>Tối đa / chu kỳ (ml):</label><input type="number" id="np_mn_max" step="0.5" value="15"></div>
              <div class="form-group"><label>Số lần chia (1-12):</label><input type="number" id="np_mn_sp" min="1" max="12" value="4"></div>
            </div>
            <button class="btn btn-orange" style="margin:4px 0 0 0; padding:8px; font-size:12px;" onclick="MACCA_MODELS.AUTO_NO3_PO4.testMasterDose('NO3')">💧 Châm thử 1.0 ml sang Kênh NO3</button>
          </div>

          <!-- KENH PO4 -->
          <div style="background:rgba(56,189,248,0.08); border:1px solid rgba(56,189,248,0.35); border-radius:10px; padding:10px; margin-bottom:10px;">
            <div class="verify-box" style="margin:0 0 8px 0; background:none; border:none; padding:0;">
              <b style="font-size:13px; color:#38bdf8;">🔬 Đầu bơm điều khiển PO4</b>
              <label class="switch" style="margin:0;"><input type="checkbox" id="np_mp_en"><span class="slider"></span></label>
            </div>
            <div style="display:flex; gap:6px;">
              <div class="form-group" style="flex:1;"><label>Chọn Kênh:</label><select id="np_mp_ch"><option value="0">Tắt</option><option value="1">Kênh 1</option><option value="2">Kênh 2</option><option value="3">Kênh 3</option><option value="4">Kênh 4</option></select></div>
              <div class="form-group" style="flex:1.5;"><label>Chiều châm:</label><select id="np_mp_md"><option value="0">Bổ sung (PO4 &lt; MT)</option><option value="1">Hạ / Lanthanum (PO4 &gt; MT)</option></select></div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
              <div class="form-group"><label>ml / 0.01 ppm PO4 / 100L:</label><input type="number" id="np_mp_mlu" step="0.5" value="5"></div>
              <div class="form-group"><label>Liều nền duy trì (ml):</label><input type="number" id="np_mp_base" step="0.5" value="0"></div>
              <div class="form-group"><label>Tối đa / chu kỳ (ml):</label><input type="number" id="np_mp_max" step="0.5" value="10"></div>
              <div class="form-group"><label>Số lần chia (1-12):</label><input type="number" id="np_mp_sp" min="1" max="12" value="4"></div>
            </div>
            <button class="btn btn-primary" style="margin:4px 0 0 0; padding:8px; font-size:12px;" onclick="MACCA_MODELS.AUTO_NO3_PO4.testMasterDose('PO4')">💧 Châm thử 1.0 ml sang Kênh PO4</button>
          </div>

          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_NO3_PO4.saveMasterDose()">💾 LƯU &amp; ĐỒNG BỘ MASTER N-P &rarr; BƠM DOSE</button>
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

            <div class="form-group"><label>Cảnh báo NO3 Min/Max:</label><div style="display:flex;gap:4px;"><input type="number" id="np_min_no3" step="0.1"><input type="number" id="np_max_no3" step="0.1"></div></div>
            <div class="form-group"><label>Cảnh báo PO4 Min/Max:</label><div style="display:flex;gap:4px;"><input type="number" id="np_min_po4" step="0.01"><input type="number" id="np_max_po4" step="0.01"></div></div>
            <div class="form-group"><label>Xả tráng ống (ml):</label><input type="number" id="np_flush_ml" step="0.5"></div>
            <div class="form-group"><label>Rửa buồng (ml):</label><input type="number" id="np_clean_ml" step="0.5"></div>
          </div>
          <div class="verify-box" style="flex-direction:column; align-items:stretch; background:rgba(14,165,233,0.08); border-color:rgba(56,189,248,0.35);">
            <div style="font-size:13px; font-weight:700; color:#38bdf8; margin-bottom:2px;">🎛️ Bộ lọc làm mịn (Triệt tiêu nhiễu quang học ±Abs)</div>
            <div style="font-size:11px; color:#94a3b8; margin-bottom:6px;">Khuyến nghị: NO3 ±0.030–0.050 Abs • PO4 ±0.008–0.015 Abs</div>
            <div class="row" style="font-size:12px; margin:4px 0;">
              <label style="margin:0; display:flex; align-items:center; gap:5px;"><input type="checkbox" id="np_sm_n" checked style="width:auto;"> Lọc NO3</label>
              <div class="flex-manual"><span>% cũ:</span><input type="number" id="np_smp_n" min="0" max="99" value="90" style="width:50px;"><span>±Abs:</span><input type="number" id="np_tol_no3" step="0.001" min="0" max="0.50" value="0.040" style="width:66px;"></div>
            </div>
            <div class="row" style="font-size:12px; margin:4px 0;">
              <label style="margin:0; display:flex; align-items:center; gap:5px;"><input type="checkbox" id="np_sm_p" checked style="width:auto;"> Lọc PO4</label>
              <div class="flex-manual"><span>% cũ:</span><input type="number" id="np_smp_p" min="0" max="99" value="90" style="width:50px;"><span>±Abs:</span><input type="number" id="np_tol_po4" step="0.001" min="0" max="0.50" value="0.012" style="width:66px;"></div>
            </div>
            <button class="btn btn-primary" style="margin:8px 0 0 0; padding:8px; font-size:12px;" onclick="MACCA_MODELS.AUTO_NO3_PO4.saveSmoothQuick()">💾 LƯU RIÊNG BỘ LỌC LÀM MỊN</button>
          </div>
          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_NO3_PO4.saveConfig()">💾 LƯU TOÀN BỘ CẤU HÌNH N-P</button>
        </div>

        <div class="card">
          <div class="section-title">🤖 TELEGRAM THÔNG BÁO &amp; OTA (.BIN)</div>
          <div style="font-size:11px; color:#94a3b8; margin-bottom:8px;">
            Trạng thái: <b id="np_tg_st" style="color:#f59e0b;">Chưa cấu hình</b> — Hỗ trợ nhận kết quả NO3/PO4, cảnh báo ngưỡng và gửi file <code>.bin</code> nạp OTA qua Telegram.
          </div>
          <div class="form-group"><label>Telegram Bot Token:</label><input type="text" id="np_tg_token" placeholder="VD: 123456789:AAH..."></div>
          <div class="form-group"><label>Telegram Chat ID:</label><input type="text" id="np_tg_chat" placeholder="VD: 5123456789"></div>
          <div style="display:flex; gap:8px;">
            <button class="btn btn-green" style="margin:0; flex:1;" onclick="MACCA_MODELS.AUTO_NO3_PO4.saveTelegram()">💾 Lưu Telegram</button>
            <button class="btn btn-primary" style="margin:0; flex:1;" onclick="MACCA_MODELS.AUTO_NO3_PO4.cmd({action:'TEST_TELEGRAM'}, '📨 Đã gửi tin nhắn Test & Menu nút bấm lên Telegram!')">📨 Test &amp; Menu</button>
          </div>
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
    const npSm = document.getElementById('np_smooth_badge');
    if (npSm && (d.sm_en_n !== undefined || d.no3_tol !== undefined)) {
      const nEn = (d.sm_en_n !== false), pEn = (d.sm_en_p !== false);
      const nPct = Number(d.sm_pct_n ?? 90), pPct = Number(d.sm_pct_p ?? 90);
      const nTol = Number(d.no3_tol ?? 0.04), pTol = Number(d.po4_tol ?? 0.012);
      const sN = nEn ? `NO3:${nPct}/${100-nPct}(±${nTol.toFixed(3)})` : 'NO3:TẮT';
      const sP = pEn ? `PO4:${pPct}/${100-pPct}(±${pTol.toFixed(3)})` : 'PO4:TẮT';
      const notes = [d.sm_note_n ? `N: ${d.sm_note_n}` : '', d.sm_note_p ? `P: ${d.sm_note_p}` : ''].filter(Boolean);
      npSm.innerHTML = `🎛️ Lọc mịn: ${sN} • ${sP}${notes.length ? '<div style="font-size:10px;color:#94a3b8;margin-top:2px;">' + notes.join(' | ') + '</div>' : ''}`;
    }
    const tgSt = document.getElementById('np_tg_st');
    if (tgSt && d.tg_ok !== undefined) {
      tgSt.innerText = d.tg_ok ? '🟢 Đã cấu hình (Sẵn sàng)' : '⚪ Chưa cấu hình';
      tgSt.style.color = d.tg_ok ? '#34d399' : '#f59e0b';
    }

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

    // Cap nhat Master Ngoai Vi (Co che 2)
    const linked = !!d.ext_linked;
    const mb = document.getElementById('np_master_banner');
    const eUn = document.getElementById('np_ext_unlinked');
    const eLn = document.getElementById('np_ext_linked');
    const mPan = document.getElementById('np_mdose_panel');
    if (mb) mb.classList.toggle('hidden', !linked);
    if (eUn) eUn.classList.toggle('hidden', linked);
    if (eLn) eLn.classList.toggle('hidden', !linked);
    if (mPan) mPan.classList.toggle('hidden', !linked);
    if (linked) {
      const nm = d.ext_name || d.ext_id || d.ext_ip || 'Bơm Dose';
      setT('np_mb_name', nm);
      const parts = [];
      if (d.n_dose_en && d.n_ch > 0) parts.push(`NO3→K${d.n_ch} (${Number(d.n_tot_ml||0).toFixed(1)}ml${d.n_rem_sp>0 ? ', còn '+d.n_rem_sp+' lần' : ''})`);
      if (d.p_dose_en && d.p_ch > 0) parts.push(`PO4→K${d.p_ch} (${Number(d.p_tot_ml||0).toFixed(1)}ml${d.p_rem_sp>0 ? ', còn '+d.p_rem_sp+' lần' : ''})`);
      setT('np_mb_chs', parts.length ? parts.join(' • ') : 'Chưa bật kênh NO3/PO4 trong tab Ngoại Vi');
      setT('np_mb_st', `${d.ext_push_st || 'Đã nối'}${d.ext_push_t ? ' (' + d.ext_push_t + ')' : ''}`);
      setT('np_ext_model', d.ext_model || 'AUTO_DOSE_4CH');
      setT('np_ext_nm', nm);
      setT('np_ext_addr', [d.ext_id ? `Cloud ID: ${d.ext_id}` : '', d.ext_ip ? `LAN IP: ${d.ext_ip}` : ''].filter(Boolean).join(' • ') || '---');
      setT('np_ext_pst', d.ext_push_st || 'Chưa gửi');
      setT('np_ext_pt', d.ext_push_t || '--:--');
    }
  },

  onConfig(d) {
    this._cfg = d || {};
    if (this._configLoaded && document.activeElement && document.activeElement.tagName === 'INPUT') return;
    this._configLoaded = true;
    const setV = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
    setV('np_sched_no3', d.sched_no3 || ''); setV('np_sched_po4', d.sched_po4 || '');
    setV('np_tgt_no3', d.tgt_no3); setV('np_tgt_po4', d.tgt_po4);
    setV('np_tol_no3', d.no3_tol !== undefined ? Number(d.no3_tol).toFixed(3) : '0.040');
    setV('np_tol_po4', d.po4_tol !== undefined ? Number(d.po4_tol).toFixed(3) : '0.012');
    const npSmN = document.getElementById('np_sm_n'); if (npSmN && d.sm_en_n !== undefined) npSmN.checked = !!d.sm_en_n;
    const npSmP = document.getElementById('np_sm_p'); if (npSmP && d.sm_en_p !== undefined) npSmP.checked = !!d.sm_en_p;
    setV('np_smp_n', d.sm_pct_n !== undefined ? d.sm_pct_n : 90);
    setV('np_smp_p', d.sm_pct_p !== undefined ? d.sm_pct_p : 90);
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
    setV('np_tg_token', d.tg_token || '');
    setV('np_tg_chat', d.tg_chat || '');
    const setC = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.checked = !!v; };
    setV('np_m_tank', d.tank_vol);
    setC('np_mn_en', d.n_en); setV('np_mn_ch', d.n_ch); setV('np_mn_md', d.n_md);
    setV('np_mn_mlu', d.n_mlu); setV('np_mn_base', d.n_base); setV('np_mn_max', d.n_max); setV('np_mn_sp', d.n_sp);
    setC('np_mp_en', d.p_en); setV('np_mp_ch', d.p_ch); setV('np_mp_md', d.p_md);
    setV('np_mp_mlu', d.p_mlu); setV('np_mp_base', d.p_base); setV('np_mp_max', d.p_max); setV('np_mp_sp', d.p_sp);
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
    const sec = parseFloat(String(document.getElementById(inpId)?.value || '').replace(',', '.')) || 5;
    this.cmd({ action: 'RUN_PUMP', type, dir, sec }, `Đã kích hoạt bơm ${type} (${sec}s)`);
  },
  calibReal(type) {
    const raw = document.getElementById(type === 'NO3' ? 'np_real_no3' : 'np_real_po4').value.replace(',', '.');
    const v = parseFloat(raw);
    if (isNaN(v) || v < 0) return alert('Nhập giá trị đo thực tế hợp lệ (>= 0)!');
    this.cmd({ action: type === 'NO3' ? 'CALIB_NO3' : 'CALIB_PO4', val: v }, `🎯 Đã gửi hiệu chuẩn ${type} = ${v.toFixed(type === 'PO4' ? 2 : 1)} ppm!`);
    document.getElementById(type === 'NO3' ? 'np_real_no3' : 'np_real_po4').value = '';
  },
  saveSmoothQuick() {
    const num = (id, defV) => { const v = parseFloat(String(document.getElementById(id)?.value || '').replace(',', '.')); return Number.isFinite(v) ? v : defV; };
    const pct = (id, defV) => { const v = parseInt(document.getElementById(id)?.value); return Number.isFinite(v) ? Math.max(0, Math.min(99, v)) : defV; };
    const sm_en_n = !!document.getElementById('np_sm_n')?.checked;
    const sm_en_p = !!document.getElementById('np_sm_p')?.checked;
    const sm_pct_n = pct('np_smp_n', 90), sm_pct_p = pct('np_smp_p', 90);
    const no3_tol = Math.max(0, Math.min(0.5, num('np_tol_no3', 0.04)));
    const po4_tol = Math.max(0, Math.min(0.5, num('np_tol_po4', 0.012)));
    this.cmd({ action: 'SET_SMOOTH', sm_en_n, sm_pct_n, no3_tol, sm_en_p, sm_pct_p, po4_tol },
      `🎛️ Đã lưu Bộ lọc mịn (NO3 ±${no3_tol.toFixed(3)} • PO4 ±${po4_tol.toFixed(3)} Abs)!`);
  },
  saveConfig() {
    const num = (id) => parseFloat(String(document.getElementById(id)?.value || '').replace(',', '.'));
    const pct = (id, defV) => { const v = parseInt(document.getElementById(id)?.value); return Number.isFinite(v) ? Math.max(0, Math.min(99, v)) : defV; };
    this.cmd({
      action: 'SET_CONFIG',
      sched_no3: document.getElementById('np_sched_no3').value.trim(),
      sched_po4: document.getElementById('np_sched_po4').value.trim(),
      tgt_no3: num('np_tgt_no3'), tgt_po4: num('np_tgt_po4'),
      sm_en_n: !!document.getElementById('np_sm_n')?.checked, sm_pct_n: pct('np_smp_n', 90),
      no3_tol: Number.isFinite(num('np_tol_no3')) ? num('np_tol_no3') : 0.04,
      sm_en_p: !!document.getElementById('np_sm_p')?.checked, sm_pct_p: pct('np_smp_p', 90),
      po4_tol: Number.isFinite(num('np_tol_po4')) ? num('np_tol_po4') : 0.012,
      alert_no3_min: num('np_min_no3'), alert_no3_max: num('np_max_no3'),
      alert_po4_min: num('np_min_po4'), alert_po4_max: num('np_max_po4'),
      flush_ml: num('np_flush_ml'), clean_ml: num('np_clean_ml')
    }, '💾 Đã đồng bộ toàn bộ cấu hình N-P xuống máy!');
  },
  saveCalib() {
    const num = (id) => parseFloat(String(document.getElementById(id)?.value || '').replace(',', '.'));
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
    const num = (id) => parseFloat(String(document.getElementById(id)?.value || '').replace(',', '.'));
    this.cmd({
      action: 'SET_VOLUMES',
      m_r_n1: num('np_mx_n1'), m_r_n2: num('np_mx_n2'),
      m_r_p1: num('np_mx_p1'), m_r_p2: num('np_mx_p2'),
      m_w: num('np_mx_w')
    }, '💾 Đã lưu dung tích 5 bình!');
  },
  saveTelegram() {
    const token = document.getElementById('np_tg_token').value.trim();
    const chatid = document.getElementById('np_tg_chat').value.trim();
    this.cmd({ action: 'SET_TELEGRAM', token, chatid }, '🤖 Đã đồng bộ Telegram Bot Token & Chat ID xuống máy N-P!');
  },
  openExtTab() {
    const btn = document.getElementById('np_btn_ext');
    this.switchTab('np_tab_ext', btn);
  },
  async scanPeers() {
    const box = document.getElementById('np_ext_list');
    if (!box || !this._ctx || !this._ctx.db) return;
    box.innerHTML = '<div style="font-size:12px;color:#94a3b8;text-align:center;">🔍 Đang quét Bơm Dose trong hệ sinh thái...</div>';
    try {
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
      const isDoser = (x) => /DOSE/i.test(x.model + ' ' + x.nm);
      list.sort((a, b) => (isDoser(b) ? 1 : 0) - (isDoser(a) ? 1 : 0) || (b.online ? 1 : 0) - (a.online ? 1 : 0));
      window._npScanList = list;
      box.innerHTML = list.map((c, idx) => `
        <div class="row">
          <div>
            <b>${c.nm}</b> ${isDoser(c) ? '<span class="model-pill" style="background:rgba(16,185,129,0.2);color:#34d399;">⭐ Bơm Dose</span>' : `<span class="model-pill">${c.model}</span>`}
            <div style="font-size:10px;color:#94a3b8;font-family:monospace;">${c.id}${c.ip ? ' • ' + c.ip : ''} • ${c.online ? '<span style="color:#34d399;">● Online</span>' : '○ Offline'}</div>
          </div>
          <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4.pickPeer(${idx})">🔗 Chọn</button>
        </div>`).join('');
    } catch (e) {
      box.innerHTML = `<div style="color:#fca5a5;font-size:12px;">Lỗi quét: ${e.message}</div>`;
    }
  },
  pickPeer(idx) {
    const c = (window._npScanList || [])[idx];
    if (!c) return;
    if (!confirm(`Ghép nối Master N-P với "${c.nm}" (${c.id})?\nSau khi ghép, bạn chọn kênh bơm cho NO3 và PO4 ở khung bên dưới.`)) return;
    this.cmd({ action: 'EXT_LINK', dev_id: c.id, dev_name: c.nm, dev_model: c.model, dev_ip: c.ip }, `🔗 Đã liên kết Master N-P → ${c.nm}!`);
  },
  linkManual() {
    const nm = document.getElementById('np_em_nm').value.trim();
    const id = document.getElementById('np_em_id').value.trim().toUpperCase();
    const ip = document.getElementById('np_em_ip').value.trim();
    if (!id && !ip) return alert('Nhập Mã Cloud (MAC_...) hoặc IP LAN!');
    this.cmd({ action: 'EXT_LINK', dev_id: id, dev_name: nm || id || ip, dev_model: 'AUTO_DOSE_4CH', dev_ip: ip }, '🔗 Đã lưu liên kết Bơm Dose!');
  },
  saveMasterDose() {
    const num = (id) => parseFloat(String(document.getElementById(id)?.value || '').replace(',', '.'));
    const n_ch = parseInt(document.getElementById('np_mn_ch').value) || 0;
    const p_ch = parseInt(document.getElementById('np_mp_ch').value) || 0;
    const n_en = !!document.getElementById('np_mn_en').checked;
    const p_en = !!document.getElementById('np_mp_en').checked;
    if (n_en && p_en && n_ch > 0 && n_ch === p_ch) return alert('Kênh NO3 và Kênh PO4 không được chọn trùng nhau!');
    this.cmd({
      action: 'SET_MASTER_DOSE',
      tank_vol: num('np_m_tank') || 200,
      n_en, n_ch, n_md: parseInt(document.getElementById('np_mn_md').value) || 0,
      n_mlu: num('np_mn_mlu') || 0, n_base: num('np_mn_base') || 0, n_max: num('np_mn_max') || 15,
      n_sp: parseInt(document.getElementById('np_mn_sp').value) || 4,
      p_en, p_ch, p_md: parseInt(document.getElementById('np_mp_md').value) || 0,
      p_mlu: num('np_mp_mlu') || 0, p_base: num('np_mp_base') || 0, p_max: num('np_mp_max') || 10,
      p_sp: parseInt(document.getElementById('np_mp_sp').value) || 4
    }, '💾 Đã lưu & đồng bộ quyền điều khiển Master N-P sang Bơm Dose!');
  },
  testMasterDose(param) {
    const ch = parseInt(document.getElementById(param === 'PO4' ? 'np_mp_ch' : 'np_mn_ch').value) || 0;
    if (ch < 1 || ch > 4) return alert(`Hãy chọn Kênh bơm (1-4) cho ${param} trước!`);
    this.cmd({ action: 'EXT_TEST_DOSE', param, ch, ml: 1.0 }, `💧 Đã gửi lệnh châm thử 1.0 ml ${param} sang Kênh ${ch}!`);
  }
};


// =================================================================
// GIAO DIEN DIEU KHIEN DAY DU CHO DONG MAY: AUTO_NO3_PO4_DOSE (v1.0)
// (Auto N-P Tich hop 4 bom Dose Can Bang Tang/Giam NO3 & PO4, 9 binh, 10 bom)
// =================================================================
window.MACCA_MODELS.AUTO_NO3_PO4_DOSE = {
  _ctx: null,
  _configLoaded: false,
  _cfg: {},
  _hisData: [],
  _hisFilter: 0,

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
          <div id="npd_no3_val" style="font-size:32px; font-weight:800; color:#f59e0b; margin:4px 0;">---</div>
          <div style="font-size:11px; color:#cbd5e1;">ppm • Abs: <b id="npd_no3_abs" style="color:#f59e0b;">---</b></div>
          <div style="font-size:10px; color:#94a3b8; margin-top:3px;">Lần đo: <span id="npd_no3_t">--:--</span></div>
        </div>
        <div class="card center" style="margin:0; padding:12px 10px; border-top:3px solid #38bdf8;">
          <div style="font-size:11px; color:#94a3b8; font-weight:700;">🔬 PHOSPHATE (PO4)</div>
          <div id="npd_po4_val" style="font-size:32px; font-weight:800; color:#38bdf8; margin:4px 0;">---</div>
          <div style="font-size:11px; color:#cbd5e1;">ppm • Abs: <b id="npd_po4_abs" style="color:#38bdf8;">---</b></div>
          <div style="font-size:10px; color:#94a3b8; margin-top:3px;">Lần đo: <span id="npd_po4_t">--:--</span></div>
        </div>
      </div>

      <!-- TRANG THAI TRUC TIEP, DOSE CAN BANG & NUT CHAY DO -->
      <div class="card center" style="margin-top:8px;">
        <div style="display:flex; justify-content:space-between; font-size:11px; color:#94a3b8; margin-bottom:6px;">
          <span id="npd_time">🕰️ --:--</span>
          <span id="npd_fw_rssi">FW --- | Wi-Fi ---</span>
        </div>
        <div id="npd_status" class="badge badge-on" style="margin-bottom:5px;">Đang đồng bộ Cloud...</div>
        <div id="npd_smooth_badge" style="font-size:11px; color:#38bdf8; margin-bottom:8px; line-height:1.4;">🎛️ Lọc mịn: NO3 / PO4</div>

        <!-- HOP TIEN TRINH QUANG PHO TRUC TIEP -->
        <div id="npd_live_box" class="hidden" style="background:rgba(14,165,233,0.12); border:1px solid #38bdf8; border-radius:9px; padding:9px; margin-bottom:10px; text-align:left; font-size:12px;">
          <div style="font-weight:700; color:#38bdf8;" id="npd_live_phase">Đang thực hiện...</div>
          <div style="display:flex; justify-content:space-between; color:#cbd5e1; font-size:11px; margin-top:4px;">
            <span>Blank: <b id="npd_live_blk">0</b> • Sample: <b id="npd_live_smp">0</b></span>
            <span>Abs: <b id="npd_live_abs">0.000</b></span>
          </div>
        </div>

        <!-- HOP TRANG THAI CHAM BU CAN BANG THEO KET QUA MOI NHAT -->
        <div style="background:rgba(16,185,129,0.09); border:1px solid rgba(16,185,129,0.35); border-radius:10px; padding:10px; margin-bottom:10px; text-align:left;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
            <div>
              <div style="font-size:12px; font-weight:800; color:#34d399;">⚖️ CHÂM BÙ CÂN BẰNG TỰ ĐỘNG</div>
              <div style="font-size:10px; color:#94a3b8;">Tính theo kết quả đo mới nhất &amp; chia đều</div>
            </div>
            <label class="switch" style="margin:0;">
              <input type="checkbox" id="npd_auto_dose_chk" checked onchange="MACCA_MODELS.AUTO_NO3_PO4_DOSE.cmd({action:'SET_AUTO_DOSE', val:this.checked}, this.checked ? '⚖️ Đã BẬT Auto Dose cân bằng' : '⚖️ Đã TẮT Auto Dose (chỉ đo)')">
              <span class="slider"></span>
            </label>
          </div>
          <div style="font-size:12px; color:#f8fafc; display:flex; justify-content:space-between; margin-top:4px;">
            <span>NO3 châm: <b id="npd_plan_no3" style="color:#f59e0b;">--</b></span>
            <span id="npd_sp_no3" style="font-size:11px; color:#94a3b8;"></span>
          </div>
          <div style="font-size:12px; color:#f8fafc; display:flex; justify-content:space-between; margin-top:3px;">
            <span>PO4 châm: <b id="npd_plan_po4" style="color:#38bdf8;">--</b></span>
            <span id="npd_sp_po4" style="font-size:11px; color:#94a3b8;"></span>
          </div>
        </div>

        <div style="display:flex; gap:6px;">
          <button class="btn btn-orange" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.cmd({action:'TEST_NO3'}, '🧪 Đã kích hoạt đo NO3!')">🧪 Test NO3</button>
          <button class="btn btn-primary" style="margin:0; flex:1; padding:10px;" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.cmd({action:'TEST_PO4'}, '🔬 Đã kích hoạt đo PO4!')">🔬 Test PO4</button>
        </div>
        <button class="btn btn-green" style="margin-top:8px;" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.cmd({action:'TEST_ALL'}, '⚡ Đã kích hoạt chạy cả NO3 & PO4!')">⚡ CHẠY ĐO TẤT CẢ (NO3 &rarr; PO4)</button>
      </div>

      <!-- 5 TAB CHUC NANG -->
      <div class="tab-container">
        <button class="tab-btn active" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.switchTab('npd_tab_ctrl', this)">⚙️ 10 Bơm</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.switchTab('npd_tab_cfg', this)">🔧 Calib &amp; Lịch</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.switchTab('npd_tab_fluid', this)">🧪 9 Bình</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.switchTab('npd_tab_his', this)">📜 Lịch Sử</button>
        <button class="tab-btn" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.switchTab('npd_tab_info', this)">ℹ️ Máy</button>
      </div>

      <!-- TAB 1: CONTROL 10 BOM + KHUAY TU GPIO 47 -->
      <div id="npd_tab_ctrl" class="tab-content active">
        <div class="card">
          <div class="section-title">💧 BƠM NGOẠI VI 12V &amp; KHUẤY TỪ (GPIO 47)</div>
          <div class="row"><span>Bơm Hút Mẫu:</span><div class="flex-manual"><input type="number" id="npd_s_sample" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.runPump('sample',1,'npd_s_sample')">HÚT</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.runPump('sample',-1,'npd_s_sample')">XẢ</button></div></div>
          <div class="row"><span>Bơm Xả Thải:</span><div class="flex-manual"><input type="number" id="npd_s_drain" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.runPump('drain',1,'npd_s_drain')">HÚT XẢ</button></div></div>
          <div class="row">
            <span>Khuấy từ (<b id="npd_stir_lbl" style="color:#38bdf8;">100</b>):</span>
            <div class="flex-manual">
              <input type="range" id="npd_stir_pwm" min="30" max="255" value="100" style="width:86px;" oninput="document.getElementById('npd_stir_lbl').innerText=this.value">
              <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.cmd({action:'STIR_ON', pwm:parseInt(document.getElementById('npd_stir_pwm').value)}, 'Bật khuấy từ')">BẬT</button>
              <button class="btn-ctrl btn-off" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.cmd({action:'STIR_OFF'}, 'Tắt khuấy từ')">TẮT</button>
            </div>
          </div>

          <div class="section-title">🧪 4 BƠM THUỐC THỬ 5V</div>
          <div class="row"><span>NO3-A:</span><div class="flex-manual"><input type="number" id="npd_s_no3_1" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.runPump('no3_1',1,'npd_s_no3_1')">BƠM</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.runPump('no3_1',-1,'npd_s_no3_1')">LÙI</button></div></div>
          <div class="row"><span>NO3-B:</span><div class="flex-manual"><input type="number" id="npd_s_no3_2" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.runPump('no3_2',1,'npd_s_no3_2')">BƠM</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.runPump('no3_2',-1,'npd_s_no3_2')">LÙI</button></div></div>
          <div class="row"><span>PO4-A:</span><div class="flex-manual"><input type="number" id="npd_s_po4_1" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.runPump('po4_1',1,'npd_s_po4_1')">BƠM</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.runPump('po4_1',-1,'npd_s_po4_1')">LÙI</button></div></div>
          <div class="row"><span>PO4-B:</span><div class="flex-manual"><input type="number" id="npd_s_po4_2" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.runPump('po4_2',1,'npd_s_po4_2')">BƠM</button><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.runPump('po4_2',-1,'npd_s_po4_2')">LÙI</button></div></div>

          <div class="section-title">⚖️ 4 BƠM DOSE CÂN BẰNG 12V</div>
          <div class="row"><span>Tăng NO3 (IO15):</span><div class="flex-manual"><input type="number" id="npd_s_nu" value="5"><button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.runPump('no3_up',1,'npd_s_nu')">CHẠY</button></div></div>
          <div class="row"><span>Giảm NO3 (IO16):</span><div class="flex-manual"><input type="number" id="npd_s_nd" value="5"><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.runPump('no3_dwn',1,'npd_s_nd')">CHẠY</button></div></div>
          <div class="row"><span>Tăng PO4 (IO17):</span><div class="flex-manual"><input type="number" id="npd_s_pu" value="5"><button class="btn-ctrl" style="background:#10b981;" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.runPump('po4_up',1,'npd_s_pu')">CHẠY</button></div></div>
          <div class="row"><span>Giảm PO4 (IO19):</span><div class="flex-manual"><input type="number" id="npd_s_pd" value="5"><button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.runPump('po4_dwn',1,'npd_s_pd')">CHẠY</button></div></div>

          <button class="btn btn-ghost" style="margin-top:10px;" onclick="if(confirm('Chạy chu trình xả tráng sạch buồng quang học?')) MACCA_MODELS.AUTO_NO3_PO4_DOSE.cmd({action:'RINSE_CHAMBER'}, '💧 Đang xả tráng buồng quang học...')">💧 Xả &amp; Tráng sạch buồng đo</button>
        </div>
      </div>

      <!-- TAB 2: CALIB THUC TE, LICH DO, NONG DO DOSE CAN BANG & CALIB 10 BOM -->
      <div id="npd_tab_cfg" class="tab-content">
        <div class="card">
          <div class="section-title">⚖️ HIỆU CHUẨN THEO KẾT QUẢ THỰC (HANNA / SALIFERT)</div>
          <div class="calib-box">
            <div style="font-size:11px; color:#cbd5e1; margin-bottom:6px;">
              Factor NO3: <b id="npd_k_no3" style="color:#f59e0b;">--</b> (Abs: <span id="npd_ca_no3">--</span>)<br>
              Factor PO4: <b id="npd_k_po4" style="color:#38bdf8;">--</b> (Abs: <span id="npd_ca_po4">--</span>)
            </div>
            <div class="row">
              <span style="font-size:12px;">NO3 thực (ppm):</span>
              <div class="flex-manual">
                <input type="number" id="npd_real_no3" step="0.1" min="0" placeholder="VD: 5.0" style="width:74px;">
                <button class="btn-ctrl btn-rev" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.calibReal('NO3')">🎯 Lưu NO3</button>
              </div>
            </div>
            <div class="row">
              <span style="font-size:12px;">PO4 thực (ppm):</span>
              <div class="flex-manual">
                <input type="number" id="npd_real_po4" step="0.01" min="0" placeholder="VD: 0.03" style="width:74px;">
                <button class="btn-ctrl btn-on" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.calibReal('PO4')">🎯 Lưu PO4</button>
              </div>
            </div>
          </div>

          <div class="section-title">💧 THỂ TÍCH BỂ &amp; ĐỊNH LƯỢNG DUNG DỊCH (ML / 100L)</div>
          <div class="form-group"><label>Thể tích bể (Lít):</label><input type="number" id="npd_tank_vol" step="5"></div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
            <div class="form-group"><label>Tăng 1.0 ppm NO3 (ml):</label><input type="number" id="npd_d_nu" step="0.1"></div>
            <div class="form-group"><label>Giảm 1.0 ppm NO3 (ml):</label><input type="number" id="npd_d_nd" step="0.1"></div>
            <div class="form-group"><label>Tăng 0.01 ppm PO4 (ml):</label><input type="number" id="npd_d_pu" step="0.1"></div>
            <div class="form-group"><label>Giảm 0.01 ppm PO4 (ml):</label><input type="number" id="npd_d_pd" step="0.1"></div>
          </div>

          <div class="section-title">📅 LỊCH ĐO, MỤC TIÊU &amp; CHIA LIỀU</div>
          <div class="form-group"><label>Giờ đo NO3 (cách nhau dấu phẩy):</label><input type="text" id="npd_sched_no3" placeholder="08:00"></div>
          <div class="form-group"><label>Giờ đo PO4 (cách nhau dấu phẩy):</label><input type="text" id="npd_sched_po4" placeholder="09:00"></div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
            <div class="form-group"><label>Mục tiêu NO3 (ppm):</label><input type="number" id="npd_tgt_no3" step="0.1"></div>
            <div class="form-group"><label>Mục tiêu PO4 (ppm):</label><input type="number" id="npd_tgt_po4" step="0.01"></div>
            <div class="form-group"><label>Max đổi NO3/lần:</label><input type="number" id="npd_mi_no3" step="0.1"></div>
            <div class="form-group"><label>Max đổi PO4/lần:</label><input type="number" id="npd_mi_po4" step="0.01"></div>
            <div class="form-group"><label>Chia liều NO3 (1-10):</label><input type="number" id="npd_sp_no3_in" min="1" max="10"></div>
            <div class="form-group"><label>Chia liều PO4 (1-10):</label><input type="number" id="npd_sp_po4_in" min="1" max="10"></div>

            <div class="form-group"><label>Cảnh báo NO3 Min/Max:</label><div style="display:flex;gap:4px;"><input type="number" id="npd_min_no3" step="0.1"><input type="number" id="npd_max_no3" step="0.1"></div></div>
            <div class="form-group"><label>Cảnh báo PO4 Min/Max:</label><div style="display:flex;gap:4px;"><input type="number" id="npd_min_po4" step="0.01"><input type="number" id="npd_max_po4" step="0.01"></div></div>
            <div class="form-group"><label>Xả tráng ống (ml):</label><input type="number" id="npd_flush_ml" step="0.5"></div>
            <div class="form-group"><label>Rửa buồng (ml):</label><input type="number" id="npd_clean_ml" step="0.5"></div>
          </div>
          <div class="verify-box" style="flex-direction:column; align-items:stretch; background:rgba(14,165,233,0.08); border-color:rgba(56,189,248,0.35);">
            <div style="font-size:13px; font-weight:700; color:#38bdf8; margin-bottom:2px;">🎛️ Bộ lọc làm mịn (Triệt tiêu nhiễu quang học ±Abs)</div>
            <div style="font-size:11px; color:#94a3b8; margin-bottom:6px;">Khuyến nghị: NO3 ±0.030–0.050 Abs • PO4 ±0.008–0.015 Abs</div>
            <div class="row" style="font-size:12px; margin:4px 0;">
              <label style="margin:0; display:flex; align-items:center; gap:5px;"><input type="checkbox" id="npd_sm_n" checked style="width:auto;"> Lọc NO3</label>
              <div class="flex-manual"><span>% cũ:</span><input type="number" id="npd_smp_n" min="0" max="99" value="85" style="width:50px;"><span>±Abs:</span><input type="number" id="npd_tol_no3" step="0.001" min="0" max="0.50" value="0.040" style="width:66px;"></div>
            </div>
            <div class="row" style="font-size:12px; margin:4px 0;">
              <label style="margin:0; display:flex; align-items:center; gap:5px;"><input type="checkbox" id="npd_sm_p" checked style="width:auto;"> Lọc PO4</label>
              <div class="flex-manual"><span>% cũ:</span><input type="number" id="npd_smp_p" min="0" max="99" value="85" style="width:50px;"><span>±Abs:</span><input type="number" id="npd_tol_po4" step="0.001" min="0" max="0.50" value="0.012" style="width:66px;"></div>
            </div>
            <button class="btn btn-primary" style="margin:8px 0 0 0; padding:8px; font-size:12px;" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.saveSmoothQuick()">💾 LƯU RIÊNG BỘ LỌC LÀM MỊN</button>
          </div>
          <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.saveConfig()">💾 LƯU TOÀN BỘ CẤU HÌNH</button>
        </div>

        <div class="card">
          <div class="section-title">🤖 TELEGRAM THÔNG BÁO &amp; OTA (.BIN)</div>
          <div style="font-size:11px; color:#94a3b8; margin-bottom:8px;">
            Trạng thái: <b id="npd_tg_st" style="color:#f59e0b;">Chưa cấu hình</b> — Hỗ trợ báo kết quả, lịch chia liều, cảnh báo ngưỡng &amp; nạp OTA <code>.bin</code>.
          </div>
          <div class="form-group"><label>Telegram Bot Token:</label><input type="text" id="npd_tg_token" placeholder="VD: 123456789:AAH..."></div>
          <div class="form-group"><label>Telegram Chat ID:</label><input type="text" id="npd_tg_chat" placeholder="VD: 5123456789"></div>
          <div style="display:flex; gap:8px;">
            <button class="btn btn-green" style="margin:0; flex:1;" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.saveTelegram()">💾 Lưu Telegram</button>
            <button class="btn btn-primary" style="margin:0; flex:1;" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.cmd({action:'TEST_TELEGRAM'}, '📨 Đã gửi tin Test & Menu lên Telegram!')">📨 Test &amp; Menu</button>
          </div>
        </div>

        <div class="card">
          <details>
            <summary style="cursor:pointer; font-size:12px; font-weight:700; color:#38bdf8;">💧 CALIB LƯU LƯỢNG 10 BƠM (giây &rarr; ml)</summary>
            <div style="margin-top:10px; font-size:12px;">
              <div class="row"><span>Hút Mẫu:</span><div class="flex-manual"><input type="number" id="npd_s_sec">s <input type="number" id="npd_s_ml" step="0.1">ml</div></div>
              <div class="row"><span>Xả Thải:</span><div class="flex-manual"><input type="number" id="npd_d_sec">s <input type="number" id="npd_d_ml" step="0.1">ml</div></div>
              <div class="row"><span>Dose Tăng NO3:</span><div class="flex-manual"><input type="number" id="npd_dnu_s">s <input type="number" id="npd_dnu_m" step="0.1">ml</div></div>
              <div class="row"><span>Dose Giảm NO3:</span><div class="flex-manual"><input type="number" id="npd_dnd_s">s <input type="number" id="npd_dnd_m" step="0.1">ml</div></div>
              <div class="row"><span>Dose Tăng PO4:</span><div class="flex-manual"><input type="number" id="npd_dpu_s">s <input type="number" id="npd_dpu_m" step="0.1">ml</div></div>
              <div class="row"><span>Dose Giảm PO4:</span><div class="flex-manual"><input type="number" id="npd_dpd_s">s <input type="number" id="npd_dpd_m" step="0.1">ml</div></div>
              <div class="row"><span>TH NO3-A:</span><div class="flex-manual"><input type="number" id="npd_rn1_s">s <input type="number" id="npd_rn1_m" step="0.05">ml</div></div>
              <div class="row"><span>TH NO3-B:</span><div class="flex-manual"><input type="number" id="npd_rn2_s">s <input type="number" id="npd_rn2_m" step="0.05">ml</div></div>
              <div class="row"><span>TH PO4-A:</span><div class="flex-manual"><input type="number" id="npd_rp1_s">s <input type="number" id="npd_rp1_m" step="0.05">ml</div></div>
              <div class="row"><span>TH PO4-B:</span><div class="flex-manual"><input type="number" id="npd_rp2_s">s <input type="number" id="npd_rp2_m" step="0.05">ml</div></div>
              <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.saveCalib()">💾 LƯU CALIB 10 BƠM</button>
            </div>
          </details>
        </div>
      </div>

      <!-- TAB 3: 9 BINH HOA CHAT -->
      <div id="npd_tab_fluid" class="tab-content">
        <div class="card">
          <div class="section-title">🧪 4 BÌNH THUỐC THỬ</div>
          ${this._tankRow('r_n1', 'Thuốc thử NO3-A', '#f59e0b', 'Báo đầy')}
          ${this._tankRow('r_n2', 'Thuốc thử NO3-B', '#fb923c', 'Báo đầy')}
          ${this._tankRow('r_p1', 'Thuốc thử PO4-A', '#38bdf8', 'Báo đầy')}
          ${this._tankRow('r_p2', 'Thuốc thử PO4-B', '#818cf8', 'Báo đầy')}

          <div class="section-title" style="margin-top:12px;">⚖️ 4 BÌNH DUNG DỊCH DOSE &amp; XẢ THẢI</div>
          ${this._tankRow('d_nu', 'Dung dịch Tăng NO3', '#34d399', 'Báo đầy')}
          ${this._tankRow('d_nd', 'Dung dịch Giảm NO3', '#f59e0b', 'Báo đầy')}
          ${this._tankRow('d_pu', 'Dung dịch Tăng PO4', '#38bdf8', 'Báo đầy')}
          ${this._tankRow('d_pd', 'Dung dịch Giảm PO4', '#c084fc', 'Báo đầy')}
          ${this._tankRow('waste', 'Bình Nước Thải', '#ef4444', 'Đã đổ', true)}

          <details style="margin-top:10px;">
            <summary style="cursor:pointer; font-size:12px; font-weight:700; color:#38bdf8;">⚙️ Chỉnh dung tích tối đa 9 bình (ml)</summary>
            <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px; margin-top:8px;">
              <div class="form-group"><label>NO3-A:</label><input type="number" id="npd_mx_n1"></div>
              <div class="form-group"><label>NO3-B:</label><input type="number" id="npd_mx_n2"></div>
              <div class="form-group"><label>PO4-A:</label><input type="number" id="npd_mx_p1"></div>
              <div class="form-group"><label>PO4-B:</label><input type="number" id="npd_mx_p2"></div>
              <div class="form-group"><label>Tăng NO3:</label><input type="number" id="npd_mx_nu"></div>
              <div class="form-group"><label>Giảm NO3:</label><input type="number" id="npd_mx_nd"></div>
              <div class="form-group"><label>Tăng PO4:</label><input type="number" id="npd_mx_pu"></div>
              <div class="form-group"><label>Giảm PO4:</label><input type="number" id="npd_mx_pd"></div>
              <div class="form-group"><label>Xả Thải:</label><input type="number" id="npd_mx_w"></div>
            </div>
            <button class="btn btn-green" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.saveVolumes()">💾 LƯU DUNG TÍCH 9 BÌNH</button>
          </details>
        </div>
      </div>

      <!-- TAB 4: LICH SU & BIEU DO -->
      <div id="npd_tab_his" class="tab-content">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span class="section-title" style="margin:0;">📈 BIỂU ĐỒ &amp; LỊCH SỬ ĐO</span>
            <button class="btn btn-ghost btn-sm" onclick="if(confirm('Xóa toàn bộ lịch sử?')) MACCA_MODELS.AUTO_NO3_PO4_DOSE.cmd({action:'CLEAR_HISTORY'}, 'Đã xóa lịch sử!')">Xóa hết</button>
          </div>
          <div style="display:flex; gap:5px; margin-bottom:8px;">
            <button class="btn btn-sm btn-primary" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.setHisFilter(0)">Tất cả</button>
            <button class="btn btn-sm btn-ghost" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.setHisFilter(1)">NO3</button>
            <button class="btn btn-sm btn-ghost" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.setHisFilter(2)">PO4</button>
          </div>
          <div style="background:#0f172a; border:1px solid var(--border); border-radius:8px; padding:8px; margin-bottom:10px;">
            <svg id="npd_chart" viewBox="0 0 360 115" style="width:100%; height:115px; display:block;"></svg>
          </div>
          <div class="scroll-table">
            <table>
              <thead><tr><th>Thời Gian</th><th>Chất</th><th>Kết Quả</th><th>Abs</th></tr></thead>
              <tbody id="npd_his_rows"><tr><td colspan="4">Chưa có dữ liệu</td></tr></tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB 5: THONG TIN MAY -->
      <div id="npd_tab_info" class="tab-content">
        <div class="card">
          <div class="section-title">ℹ️ THÔNG TIN THIẾT BỊ</div>
          <div class="row"><span>Mã định danh</span><b style="font-family:monospace; color:#38bdf8;">${ctx.devId}</b></div>
          <div class="row"><span>Dòng máy</span><b>${ctx.model} (Dose Cân Bằng)</b></div>
          <div class="row"><span>Phiên bản Firmware</span><b id="npd_info_fw">---</b></div>
          <div class="row"><span>Mạng Wi-Fi / IP Local</span><b id="npd_info_net">---</b></div>
          <div class="row"><span>Đồng hồ RTC DS3231</span><b id="npd_info_rtc">---</b></div>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.cmd({action:'SHOW_QR'}, 'Đã bật mã QR trên OLED (45s)')">📱 Hiện lại mã QR trên OLED (45s)</button>
          <button class="btn btn-ghost" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.cmd({action:'SYNC_TIME', epoch: Math.floor(Date.now()/1000)}, 'Đã gửi đồng bộ giờ xuống DS3231')">🕰️ Đồng bộ giờ (NTP + RTC DS3231)</button>
          <button class="btn btn-ghost" onclick="if(confirm('Khởi động lại máy N-P?')) MACCA_MODELS.AUTO_NO3_PO4_DOSE.cmd({action:'REBOOT'}, 'Đang khởi động lại...')">🔄 Khởi động lại từ xa</button>
          ${ctx.isAdminSupport ? '' : `<button class="btn btn-red" style="margin-top:12px;" onclick="window._maccaCtx.unlinkDevice()">🗑 Gỡ máy khỏi tài khoản này</button>`}
        </div>
      </div>
    `;
  },

  _tankRow(key, label, color, btnText, isRed = false) {
    return `
      <div class="row" style="flex-direction:column; align-items:stretch;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div style="font-size:12px;"><b>${label}:</b> <span id="npd_tk_${key}">--/-- ml</span></div>
          <button class="btn ${isRed ? 'btn-red' : 'btn-primary'} btn-sm" onclick="MACCA_MODELS.AUTO_NO3_PO4_DOSE.cmd({action:'REFILL', type:'${key}'}, 'Đã cập nhật ${label}!')">${btnText}</button>
        </div>
        <div class="progress-wrap"><div id="npd_bar_${key}" class="progress-bar" style="width:0%; background:${color};"></div></div>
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
    const fw = document.getElementById('npd_fw_rssi');
    if (fw) fw.innerText = `FW v${d.fw_version || '1.0.0'} | Wi-Fi ${d.rssi || '--'} dBm`;
    const iFw = document.getElementById('npd_info_fw');
    const iNet = document.getElementById('npd_info_net');
    if (iFw) iFw.innerText = 'v' + (d.fw_version || '1.0.0');
    if (iNet) iNet.innerText = (d.ip || '---') + ` (${d.rssi || '--'} dBm)`;
  },

  onTelemetry(d) {
    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    setT('npd_no3_val', (typeof d.no3 === 'number' && d.no3 >= 0) ? d.no3.toFixed(2) : '---');
    setT('npd_po4_val', (typeof d.po4 === 'number' && d.po4 >= 0) ? d.po4.toFixed(2) : '---');
    setT('npd_no3_abs', (d.abs_no3 !== undefined) ? Number(d.abs_no3).toFixed(3) : '---');
    setT('npd_po4_abs', (d.abs_po4 !== undefined) ? Number(d.abs_po4).toFixed(3) : '---');
    setT('npd_no3_t', d.no3_time || '--:--');
    setT('npd_po4_t', d.po4_time || '--:--');
    setT('npd_time', '🕰️ ' + (d.time || '--:--'));
    setT('npd_status', d.status || 'Sẵn sàng');
    if (d.k_no3 !== undefined) setT('npd_k_no3', Number(d.k_no3).toFixed(3));
    if (d.k_po4 !== undefined) setT('npd_k_po4', Number(d.k_po4).toFixed(3));
    setT('npd_ca_no3', (d.abs_no3 !== undefined) ? Number(d.abs_no3).toFixed(3) : '--');
    setT('npd_ca_po4', (d.abs_po4 !== undefined) ? Number(d.abs_po4).toFixed(3) : '--');
    setT('npd_info_rtc', d.rtc_ok ? '🟢 Hoạt động (DS3231)' : '⚪ Dùng giờ NTP');
    const npdSm = document.getElementById('npd_smooth_badge');
    if (npdSm && (d.sm_en_n !== undefined || d.no3_tol !== undefined)) {
      const nEn = (d.sm_en_n !== false), pEn = (d.sm_en_p !== false);
      const nPct = Number(d.sm_pct_n ?? 85), pPct = Number(d.sm_pct_p ?? 85);
      const nTol = Number(d.no3_tol ?? 0.04), pTol = Number(d.po4_tol ?? 0.012);
      const sN = nEn ? `NO3:${nPct}/${100-nPct}(±${nTol.toFixed(3)})` : 'NO3:TẮT';
      const sP = pEn ? `PO4:${pPct}/${100-pPct}(±${pTol.toFixed(3)})` : 'PO4:TẮT';
      const notes = [d.sm_note_n ? `N: ${d.sm_note_n}` : '', d.sm_note_p ? `P: ${d.sm_note_p}` : ''].filter(Boolean);
      npdSm.innerHTML = `🎛️ Lọc mịn: ${sN} • ${sP}${notes.length ? '<div style="font-size:10px;color:#94a3b8;margin-top:2px;">' + notes.join(' | ') + '</div>' : ''}`;
    }

    const tgSt = document.getElementById('npd_tg_st');
    if (tgSt && d.tg_ok !== undefined) {
      tgSt.innerText = d.tg_ok ? '🟢 Đã cấu hình (Sẵn sàng)' : '⚪ Chưa cấu hình';
      tgSt.style.color = d.tg_ok ? '#34d399' : '#f59e0b';
    }
    const adChk = document.getElementById('npd_auto_dose_chk');
    if (adChk && document.activeElement !== adChk && d.auto_dose !== undefined) adChk.checked = !!d.auto_dose;

    setT('npd_plan_no3', `${Number(d.lat_dn || 0).toFixed(1)} ml (${d.lat_dn_up ? 'TĂNG' : 'GIẢM'})`);
    setT('npd_plan_po4', `${Number(d.lat_dp || 0).toFixed(1)} ml (${d.lat_dp_up ? 'TĂNG' : 'GIẢM'})`);
    setT('npd_sp_no3', d.no3_plan_act ? `Còn ${d.no3_rem_sp}/${d.no3_tot_sp} lần` : '');
    setT('npd_sp_po4', d.po4_plan_act ? `Còn ${d.po4_rem_sp}/${d.po4_tot_sp} lần` : '');

    const lBox = document.getElementById('npd_live_box');
    if (lBox) lBox.classList.toggle('hidden', !d.measuring);
    if (d.measuring) {
      setT('npd_live_phase', `${d.test_name || 'N-P'} | ${d.test_phase || 'Đang đo...'}`);
      setT('npd_live_blk', String(Math.round(d.test_blank || 0)));
      setT('npd_live_smp', String(Math.round(d.test_sample || 0)));
      setT('npd_live_abs', Number(d.test_ratio || 0).toFixed(3));
    }

    const updTk = (k, rem, mx) => {
      const r = Number(rem || 0), m = Number(mx || 100);
      setT(`npd_tk_${k}`, `${r.toFixed(1)} / ${m.toFixed(0)} ml`);
      const b = document.getElementById(`npd_bar_${k}`);
      if (b) b.style.width = Math.min(100, Math.max(0, m > 0 ? (r / m) * 100 : 0)) + '%';
    };
    updTk('r_n1', d.r_n1_rem, d.r_n1_max); updTk('r_n2', d.r_n2_rem, d.r_n2_max);
    updTk('r_p1', d.r_p1_rem, d.r_p1_max); updTk('r_p2', d.r_p2_rem, d.r_p2_max);
    updTk('d_nu', d.d_nu_rem, d.d_nu_max); updTk('d_nd', d.d_nd_rem, d.d_nd_max);
    updTk('d_pu', d.d_pu_rem, d.d_pu_max); updTk('d_pd', d.d_pd_rem, d.d_pd_max);
    updTk('waste', d.waste_rem, d.waste_max);
  },

  onConfig(d) {
    this._cfg = d || {};
    if (this._configLoaded && document.activeElement && document.activeElement.tagName === 'INPUT') return;
    this._configLoaded = true;
    const setV = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
    setV('npd_tank_vol', d.tank_vol);
    setV('npd_d_nu', d.d_nu_100); setV('npd_d_nd', d.d_nd_100);
    setV('npd_d_pu', d.d_pu_100); setV('npd_d_pd', d.d_pd_100);
    setV('npd_sched_no3', d.sched_no3 || ''); setV('npd_sched_po4', d.sched_po4 || '');
    setV('npd_tgt_no3', d.tgt_no3); setV('npd_tgt_po4', d.tgt_po4);
    setV('npd_mi_no3', d.m_i_no3); setV('npd_mi_po4', d.m_i_po4);
    setV('npd_sp_no3_in', d.n_splits); setV('npd_sp_po4_in', d.p_splits);
    setV('npd_tol_no3', d.no3_tol !== undefined ? Number(d.no3_tol).toFixed(3) : '0.040');
    setV('npd_tol_po4', d.po4_tol !== undefined ? Number(d.po4_tol).toFixed(3) : '0.012');
    const npdSmN = document.getElementById('npd_sm_n'); if (npdSmN && d.sm_en_n !== undefined) npdSmN.checked = !!d.sm_en_n;
    const npdSmP = document.getElementById('npd_sm_p'); if (npdSmP && d.sm_en_p !== undefined) npdSmP.checked = !!d.sm_en_p;
    setV('npd_smp_n', d.sm_pct_n !== undefined ? d.sm_pct_n : 85);
    setV('npd_smp_p', d.sm_pct_p !== undefined ? d.sm_pct_p : 85);
    setV('npd_min_no3', d.alert_no3_min); setV('npd_max_no3', d.alert_no3_max);
    setV('npd_min_po4', d.alert_po4_min); setV('npd_max_po4', d.alert_po4_max);
    setV('npd_flush_ml', d.flush_ml); setV('npd_clean_ml', d.clean_ml);
    setV('npd_tg_token', d.tg_token || ''); setV('npd_tg_chat', d.tg_chat || '');

    setV('npd_s_sec', d.s_sec); setV('npd_s_ml', d.s_ml);
    setV('npd_d_sec', d.d_sec); setV('npd_d_ml', d.d_ml);
    setV('npd_dnu_s', d.dnu_s); setV('npd_dnu_m', d.dnu_m);
    setV('npd_dnd_s', d.dnd_s); setV('npd_dnd_m', d.dnd_m);
    setV('npd_dpu_s', d.dpu_s); setV('npd_dpu_m', d.dpu_m);
    setV('npd_dpd_s', d.dpd_s); setV('npd_dpd_m', d.dpd_m);
    setV('npd_rn1_s', d.rn1_s); setV('npd_rn1_m', d.rn1_m);
    setV('npd_rn2_s', d.rn2_s); setV('npd_rn2_m', d.rn2_m);
    setV('npd_rp1_s', d.rp1_s); setV('npd_rp1_m', d.rp1_m);
    setV('npd_rp2_s', d.rp2_s); setV('npd_rp2_m', d.rp2_m);

    setV('npd_mx_n1', d.m_r_n1); setV('npd_mx_n2', d.m_r_n2);
    setV('npd_mx_p1', d.m_r_p1); setV('npd_mx_p2', d.m_r_p2);
    setV('npd_mx_nu', d.m_d_nu); setV('npd_mx_nd', d.m_d_nd);
    setV('npd_mx_pu', d.m_d_pu); setV('npd_mx_pd', d.m_d_pd);
    setV('npd_mx_w', d.m_w);
    if (this._hisData.length) this.renderHistory();
  },

  onHistory(data) {
    this._hisData = Array.isArray(data) ? data : [];
    this.renderHistory();
  },

  setHisFilter(t) { this._hisFilter = t; this.renderHistory(); },

  renderHistory() {
    const tb = document.getElementById('npd_his_rows');
    const svg = document.getElementById('npd_chart');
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
    const sec = parseFloat(String(document.getElementById(inpId)?.value || '').replace(',', '.')) || 5;
    this.cmd({ action: 'RUN_PUMP', type, dir, sec }, `Đã kích hoạt bơm ${type} (${sec}s)`);
  },
  calibReal(type) {
    const raw = document.getElementById(type === 'NO3' ? 'npd_real_no3' : 'npd_real_po4').value.replace(',', '.');
    const v = parseFloat(raw);
    if (isNaN(v) || v < 0) return alert('Nhập giá trị đo thực tế hợp lệ (>= 0)!');
    this.cmd({ action: type === 'NO3' ? 'CALIB_NO3' : 'CALIB_PO4', val: v }, `🎯 Đã gửi hiệu chuẩn ${type} = ${v.toFixed(type === 'PO4' ? 2 : 1)} ppm!`);
    document.getElementById(type === 'NO3' ? 'npd_real_no3' : 'npd_real_po4').value = '';
  },
  saveSmoothQuick() {
    const num = (id, defV) => { const v = parseFloat(String(document.getElementById(id)?.value || '').replace(',', '.')); return Number.isFinite(v) ? v : defV; };
    const pct = (id, defV) => { const v = parseInt(document.getElementById(id)?.value); return Number.isFinite(v) ? Math.max(0, Math.min(99, v)) : defV; };
    const sm_en_n = !!document.getElementById('npd_sm_n')?.checked;
    const sm_en_p = !!document.getElementById('npd_sm_p')?.checked;
    const sm_pct_n = pct('npd_smp_n', 85), sm_pct_p = pct('npd_smp_p', 85);
    const no3_tol = Math.max(0, Math.min(0.5, num('npd_tol_no3', 0.04)));
    const po4_tol = Math.max(0, Math.min(0.5, num('npd_tol_po4', 0.012)));
    this.cmd({ action: 'SET_SMOOTH', sm_en_n, sm_pct_n, no3_tol, sm_en_p, sm_pct_p, po4_tol },
      `🎛️ Đã lưu Bộ lọc mịn (NO3 ±${no3_tol.toFixed(3)} • PO4 ±${po4_tol.toFixed(3)} Abs)!`);
  },
  saveConfig() {
    const num = (id) => parseFloat(String(document.getElementById(id)?.value || '').replace(',', '.'));
    const pct = (id, defV) => { const v = parseInt(document.getElementById(id)?.value); return Number.isFinite(v) ? Math.max(0, Math.min(99, v)) : defV; };
    this.cmd({
      action: 'SET_CONFIG',
      auto_dose: !!document.getElementById('npd_auto_dose_chk').checked,
      tank_vol: num('npd_tank_vol'),
      d_nu_100: num('npd_d_nu'), d_nd_100: num('npd_d_nd'),
      d_pu_100: num('npd_d_pu'), d_pd_100: num('npd_d_pd'),
      sched_no3: document.getElementById('npd_sched_no3').value.trim(),
      sched_po4: document.getElementById('npd_sched_po4').value.trim(),
      tgt_no3: num('npd_tgt_no3'), m_i_no3: num('npd_mi_no3'), n_splits: parseInt(document.getElementById('npd_sp_no3_in').value) || 1,
      tgt_po4: num('npd_tgt_po4'), m_i_po4: num('npd_mi_po4'), p_splits: parseInt(document.getElementById('npd_sp_po4_in').value) || 1,
      sm_en_n: !!document.getElementById('npd_sm_n')?.checked, sm_pct_n: pct('npd_smp_n', 85),
      no3_tol: Number.isFinite(num('npd_tol_no3')) ? num('npd_tol_no3') : 0.04,
      sm_en_p: !!document.getElementById('npd_sm_p')?.checked, sm_pct_p: pct('npd_smp_p', 85),
      po4_tol: Number.isFinite(num('npd_tol_po4')) ? num('npd_tol_po4') : 0.012,
      alert_no3_min: num('npd_min_no3'), alert_no3_max: num('npd_max_no3'),
      alert_po4_min: num('npd_min_po4'), alert_po4_max: num('npd_max_po4'),
      flush_ml: num('npd_flush_ml'), clean_ml: num('npd_clean_ml')
    }, '💾 Đã đồng bộ toàn bộ cấu hình N-P + Dose xuống máy!');
  },
  saveCalib() {
    const num = (id) => parseFloat(String(document.getElementById(id)?.value || '').replace(',', '.'));
    this.cmd({
      action: 'SET_CALIB',
      s_sec: num('npd_s_sec'), s_ml: num('npd_s_ml'),
      d_sec: num('npd_d_sec'), d_ml: num('npd_d_ml'),
      dnu_s: num('npd_dnu_s'), dnu_m: num('npd_dnu_m'),
      dnd_s: num('npd_dnd_s'), dnd_m: num('npd_dnd_m'),
      dpu_s: num('npd_dpu_s'), dpu_m: num('npd_dpu_m'),
      dpd_s: num('npd_dpd_s'), dpd_m: num('npd_dpd_m'),
      rn1_s: num('npd_rn1_s'), rn1_m: num('npd_rn1_m'),
      rn2_s: num('npd_rn2_s'), rn2_m: num('npd_rn2_m'),
      rp1_s: num('npd_rp1_s'), rp1_m: num('npd_rp1_m'),
      rp2_s: num('npd_rp2_s'), rp2_m: num('npd_rp2_m')
    }, '💾 Đã lưu hiệu chuẩn 10 bơm!');
  },
  saveVolumes() {
    const num = (id) => parseFloat(String(document.getElementById(id)?.value || '').replace(',', '.'));
    this.cmd({
      action: 'SET_VOLUMES',
      m_r_n1: num('npd_mx_n1'), m_r_n2: num('npd_mx_n2'),
      m_r_p1: num('npd_mx_p1'), m_r_p2: num('npd_mx_p2'),
      m_d_nu: num('npd_mx_nu'), m_d_nd: num('npd_mx_nd'),
      m_d_pu: num('npd_mx_pu'), m_d_pd: num('npd_mx_pd'),
      m_w: num('npd_mx_w')
    }, '💾 Đã lưu dung tích 9 bình!');
  },
  saveTelegram() {
    const token = document.getElementById('npd_tg_token').value.trim();
    const chatid = document.getElementById('npd_tg_chat').value.trim();
    this.cmd({ action: 'SET_TELEGRAM', token, chatid }, '🤖 Đã lưu Telegram Bot Token & Chat ID xuống máy!');
  }
};

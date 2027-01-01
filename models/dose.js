// =================================================================
// GIAO DIEN DIEU KHIEN DAY DU CHO BOM DOSE 2 DAU & 4 DAU (v1.2)
// - AUTO_DOSE_2CH: Bo cuc 2-trong-1 | AUTO_DOSE_4CH: Bo cuc 4-trong-1
// - Ho tro Mode 0 (Gio co dinh) & Mode 1 (Rai deu nho giot), AI Dose (+/-5%),
//   Hut moi/Thu hoi, Dung tich binh thuc te, Calib luu luong, Lich su 10 ngay,
//   ESP-NOW Master Pairing & Telegram Thong bao / OTA (.bin)
// =================================================================
window.MACCA_MODELS = window.MACCA_MODELS || {};

function createMaccaDoserModel(channelCount) {
  const COLORS = ['#38bdf8', '#34d399', '#f59e0b', '#c084fc'];
  const DEFAULTS = ['BƠM 1 (Ca)', 'BƠM 2 (Mg)', 'BƠM 3 (KH)', 'BƠM 4 (TM)'];
  const STATE_LBL = ['Sẵn sàng', 'Đang hút mồi', 'ĐANG BƠM', 'Thu hồi ống', 'Đang Calib'];

  return {
    _ctx: null,
    _chCount: channelCount,
    _configLoaded: false,
    _cfgData: {},
    _selectedCh: 1,

    render(mountEl, ctx) {
      this._ctx = ctx;
      this._configLoaded = false;
      this._cfgData = {};
      this._selectedCh = 1;
      window._maccaDose = this;

      const cardsHtml = [];
      const volRows = [];
      const calibRows = [];
      const chOpts = [];

      for (let i = 1; i <= channelCount; i++) {
        const col = COLORS[i - 1];
        cardsHtml.push(`
          <div class="card" style="margin:0; padding:10px; border-top:3px solid ${col};">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:4px;">
              <b id="ds_nm_${i}" style="font-size:12px; color:${col}; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${DEFAULTS[i-1]}</b>
              <span id="ds_st_${i}" class="badge badge-off" style="font-size:9px; padding:2px 6px;">TẮT</span>
            </div>
            <div id="ds_run_${i}" style="font-size:10px; color:#94a3b8; margin-top:3px; min-height:14px;">Sẵn sàng</div>
            <div style="margin:4px 0;">
              <span id="ds_td_${i}" style="font-size:21px; font-weight:800; color:#f8fafc;">0.00</span>
              <span style="font-size:11px; color:#94a3b8;">/ <b id="ds_dl_${i}">0.0</b> ml</span>
            </div>
            <div class="progress-wrap"><div id="ds_bar_${i}" class="progress-bar" style="width:0%; background:${col};"></div></div>
            <div style="font-size:10px; color:#94a3b8; margin-top:5px; display:flex; justify-content:space-between;">
              <span>Bình: <b id="ds_rem_${i}" style="color:#cbd5e1;">--</b> ml</span>
              <span id="ds_tag_${i}">--</span>
            </div>
            <div style="display:flex; gap:5px; margin-top:7px;">
              <button class="btn-ctrl btn-on" style="flex:1; padding:6px 4px; font-size:11px;" onclick="window._maccaDose.quickManual(${i})">💧 Châm</button>
              <button class="btn-ctrl btn-off" style="padding:6px 8px; font-size:11px;" onclick="window._maccaDose.cmd({action:'STOP_CH', ch:${i}}, '⏹ Đã dừng Kênh ${i}!')">Dừng</button>
            </div>
          </div>
        `);

        volRows.push(`
          <div style="background:rgba(15,23,42,0.65); border:1px solid var(--border); border-radius:10px; padding:11px; margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <b id="ds_vnm_${i}" style="font-size:13px; color:${col};">${DEFAULTS[i-1]}</b>
              <span id="ds_vtxt_${i}" style="font-size:12px; font-weight:700; color:#f8fafc;">-- / -- ml</span>
            </div>
            <div class="progress-wrap" style="height:9px;"><div id="ds_vbar_${i}" class="progress-bar" style="width:0%; background:${col};"></div></div>
            <div style="display:flex; gap:8px; margin-top:8px;">
              <div class="form-group" style="flex:1; margin:0;"><label style="font-size:11px;">Dung tích bình (Max ml):</label><input type="number" id="ds_vmax_${i}" step="10" min="1"></div>
              <div class="form-group" style="flex:1; margin:0;"><label style="font-size:11px;">Thực tế đang còn (ml):</label><input type="number" id="ds_vrem_${i}" step="0.1" min="0"></div>
            </div>
            <div style="display:flex; gap:8px; margin-top:8px;">
              <button class="btn btn-primary" style="margin:0; flex:1; padding:8px; font-size:12px;" onclick="window._maccaDose.saveVol(${i})">💾 Lưu thực tế</button>
              <button class="btn btn-green" style="margin:0; flex:1; padding:8px; font-size:12px;" onclick="window._maccaDose.refillVol(${i})">🔄 Nạp đầy 100%</button>
            </div>
          </div>
        `);

        calibRows.push(`
          <div class="row" style="flex-direction:column; align-items:stretch; gap:6px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <b style="font-size:13px; color:${col};">Đầu Bơm ${i} (<span id="ds_cal_nm_${i}">${DEFAULTS[i-1]}</span>)</b>
              <span style="font-size:11px; color:#94a3b8;">Tốc độ: <b id="ds_spd_${i}" style="color:#38bdf8;">--</b> ml/s</span>
            </div>
            <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
              <input type="number" id="ds_csec_${i}" value="10" step="0.5" style="width:58px; text-align:center;"> <span style="font-size:11px;">giây</span>
              <button class="btn-ctrl btn-on" onclick="window._maccaDose.runCalib(${i})">▶️ Test</button>
              <input type="number" id="ds_cml_${i}" step="0.01" placeholder="ml đo được" style="width:92px; text-align:center;">
              <button class="btn-ctrl" style="background:#10b981;" onclick="window._maccaDose.saveCalib(${i})">Lưu Calib</button>
            </div>
          </div>
        `);

        chOpts.push(`<option value="${i}">Kênh ${i} — ${DEFAULTS[i-1]}</option>`);
      }

      mountEl.innerHTML = `
        <div class="card" style="padding:10px 12px; margin-bottom:8px;">
          <div style="display:flex; justify-content:space-between; font-size:11px; color:#94a3b8; margin-bottom:5px;">
            <span id="ds_time">🕰️ --:--</span>
            <span id="ds_fw_rssi">FW --- | Wi-Fi ---</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <span id="ds_status" class="badge badge-on">Đang đồng bộ Cloud...</span>
            <span style="font-size:11px; color:#cbd5e1;">
              <span id="ds_pair_pill" class="model-pill">⚡ Độc lập</span>
              Tổng nay: <b id="ds_sum_td" style="color:#34d399;">0.00 ml</b>
            </span>
          </div>
        </div>

        <!-- BANNER SLAVE CO CHE 2 (HIEN CAC KENH DANG DO MASTER DIEU KHIEN TRUC TIEP) -->
        <div id="ds_cm_banner" class="hidden" style="background:rgba(16,185,129,0.12); border:1.5px solid #10b981; border-radius:10px; padding:10px 12px; margin-bottom:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
            <b style="font-size:12px; color:#34d399;">🔗 SLAVE MASTER (CƠ CHẾ 2): <span id="ds_cm_sum">---</span></b>
          </div>
          <div id="ds_cm_lines" style="font-size:11px; color:#cbd5e1; margin-top:5px; line-height:1.5;"></div>
        </div>

        <!-- BO CUC GOM TAT CA CAC KENH TREN 1 MAN HINH (2-IN-1 HOAC 4-IN-1) -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px;">
          ${cardsHtml.join('')}
        </div>

        <div class="tab-container">
          <button class="tab-btn active" onclick="window._maccaDose.switchTab('ds_tab_sched', this)">📅 Lịch &amp; AI</button>
          <button class="tab-btn" onclick="window._maccaDose.switchTab('ds_tab_vol', this)">🧪 Bình</button>
          <button class="tab-btn" onclick="window._maccaDose.switchTab('ds_tab_cal', this)">⚖️ Calib</button>
          <button class="tab-btn" onclick="window._maccaDose.switchTab('ds_tab_his', this)">📜 Lịch Sử</button>
          <button class="tab-btn" onclick="window._maccaDose.switchTab('ds_tab_info', this)">⚙️ Máy &amp; TG</button>
        </div>

        <!-- TAB 1: CAI DAT CHI TIET TUNG KENH -->
        <div id="ds_tab_sched" class="tab-content active">
          <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span class="section-title" style="margin:0;">📅 CẤU HÌNH LỊCH &amp; VẬN HÀNH</span>
              <button class="btn btn-red btn-sm" onclick="window._maccaDose.resetTodaySelected()">Reset hôm nay</button>
            </div>
            <div class="form-group">
              <label>Chọn đầu bơm cần chỉnh:</label>
              <select id="ds_sel_ch" onchange="window._maccaDose.selectChannel(parseInt(this.value))">${chOpts.join('')}</select>
            </div>

            <div class="form-group"><label>Tên dung dịch / Đầu bơm:</label><input type="text" id="ds_ch_name" placeholder="VD: BƠM 1 (Ca)"></div>

            <div class="verify-box">
              <div>
                <div style="font-size:13px; font-weight:700;">⏰ Bật lịch châm tự động</div>
                <div style="font-size:11px; color:#94a3b8;">Tự động chạy theo chế độ chọn bên dưới</div>
              </div>
              <label class="switch" style="margin:0;"><input type="checkbox" id="ds_ch_en"><span class="slider"></span></label>
            </div>

            <div class="verify-box" style="background:rgba(14,165,233,0.08); border-color:rgba(56,189,248,0.35);">
              <div>
                <div style="font-size:13px; font-weight:700; color:#38bdf8;">🤖 Bật AI Dose (±5%)</div>
                <div style="font-size:11px; color:#94a3b8;">Tự vi chỉnh dao động nhỏ ±5% chống tích lũy sai số</div>
              </div>
              <label class="switch" style="margin:0;"><input type="checkbox" id="ds_ch_ai"><span class="slider"></span></label>
            </div>

            <div class="form-group">
              <label>Chế độ chạy lịch:</label>
              <select id="ds_ch_mode" onchange="window._maccaDose.toggleModeBox()">
                <option value="0">Giờ Cố Định (Chia đều theo các mốc giờ)</option>
                <option value="1">Rải Đều Nhỏ Giọt (Theo khung giờ qua đêm được)</option>
              </select>
            </div>

            <!-- MODE 0: GIO CO DINH -->
            <div id="ds_mode0_box">
              <div class="form-group"><label>Các mốc giờ cố định (cách nhau dấu phẩy):</label><input type="text" id="ds_ch_ft" placeholder="08:00, 14:00, 20:00"></div>
              <div class="form-group"><label style="color:#34d399;">Tổng lượng châm / ngày (ml):</label><input type="number" id="ds_ch_am" step="0.05" min="0"></div>
            </div>

            <!-- MODE 1: RAI DEU NHO GIOT -->
            <div id="ds_mode1_box" class="hidden">
              <div class="form-group">
                <label style="color:#38bdf8;">Khung giờ rải đều (BắtĐầu-KếtThúc=SốML):</label>
                <input type="text" id="ds_ch_tr" placeholder="08:00-12:00=5.0, 22:00-06:00=3.5">
              </div>
            </div>

            <div style="display:flex; gap:8px;">
              <div class="form-group" style="flex:1;"><label>Hút mồi (ml):</label><input type="number" id="ds_ch_pm" step="0.05" min="0"></div>
              <div class="form-group" style="flex:1;"><label>Thu hồi ống (ml):</label><input type="number" id="ds_ch_sbak" step="0.05" min="0"></div>
            </div>
            <div style="display:flex; gap:8px;">
              <div class="form-group" style="flex:1;"><label style="color:#f59e0b;">An toàn Min / lệnh (ml):</label><input type="number" id="ds_ch_lmin" step="0.01" min="0"></div>
              <div class="form-group" style="flex:1;"><label style="color:#f59e0b;">An toàn Max / lệnh (ml):</label><input type="number" id="ds_ch_lmax" step="0.1" min="0.1"></div>
            </div>

            <button class="btn btn-green" onclick="window._maccaDose.saveChannel()">💾 LƯU CẤU HÌNH ĐẦU BƠM NÀY</button>
          </div>
        </div>

        <!-- TAB 2: QUAN LY DUNG TICH BINH THUC TE -->
        <div id="ds_tab_vol" class="tab-content">
          <div class="card">
            <div class="section-title">🧪 QUẢN LÝ DUNG TÍCH BÌNH CHỨA THỰC TẾ</div>
            ${volRows.join('')}
          </div>
        </div>

        <!-- TAB 3: CALIB TUNG DAU BOM -->
        <div id="ds_tab_cal" class="tab-content">
          <div class="card">
            <div class="section-title">⚖️ HIỆU CHUẨN LƯU LƯỢNG ${channelCount} ĐẦU BƠM</div>
            <div style="font-size:11px; color:#94a3b8; margin-bottom:8px;">Bấm <b>Test</b> để bơm chạy đúng số giây chọn, đong lượng dung dịch ra bằng xi-lanh rồi nhập vào ô bên cạnh và bấm <b>Lưu Calib</b>.</div>
            ${calibRows.join('')}
          </div>
        </div>

        <!-- TAB 4: LICH SU CHAM 10 NGAY -->
        <div id="ds_tab_his" class="tab-content">
          <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span class="section-title" style="margin:0;">📜 LỊCH SỬ CHÂM 10 NGÀY GẦN NHẤT (ml)</span>
              <button class="btn btn-ghost btn-sm" onclick="if(confirm('Xóa lịch sử châm 10 ngày?')) window._maccaDose.cmd({action:'CLEAR_HISTORY'}, 'Đã xóa lịch sử!')">Xóa hết</button>
            </div>
            <div class="scroll-table">
              <table>
                <thead><tr><th>Ngày</th>${Array.from({length:channelCount},(_,i)=>`<th>K${i+1}</th>`).join('')}<th>Tổng</th></tr></thead>
                <tbody id="ds_his_rows"><tr><td colspan="${channelCount+2}">Chưa có dữ liệu</td></tr></tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- TAB 5: THONG TIN MAY, ESP-NOW MASTER & TELEGRAM OTA -->
        <div id="ds_tab_info" class="tab-content">
          <div class="card">
            <div class="section-title">🤖 TELEGRAM THÔNG BÁO &amp; OTA (.BIN)</div>
            <div style="font-size:11px; color:#94a3b8; margin-bottom:8px;">
              Trạng thái: <b id="ds_tg_st" style="color:#f59e0b;">Chưa cấu hình</b> — Hỗ trợ báo hoàn tất châm, cảnh báo cạn bình &lt;15%, lệnh <code>/status</code>, <code>/history</code> và nạp <code>.bin</code> OTA qua Telegram.
            </div>
            <div class="form-group"><label>Telegram Bot Token:</label><input type="text" id="ds_tg_token" placeholder="VD: 123456789:AAH..."></div>
            <div class="form-group"><label>Telegram Chat ID:</label><input type="text" id="ds_tg_chat" placeholder="VD: 5123456789"></div>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-green" style="margin:0; flex:1;" onclick="window._maccaDose.saveTelegram()">💾 Lưu Telegram</button>
              <button class="btn btn-primary" style="margin:0; flex:1;" onclick="window._maccaDose.cmd({action:'TEST_TELEGRAM'}, '📨 Đã gửi tin nhắn Test lên Telegram!')">📨 Gửi Tin Test</button>
            </div>
          </div>

          <div class="card">
            <div class="section-title">🔗 QUẢN LÝ KÊNH MASTER TRỰC TIẾP (CƠ CHẾ 2)</div>
            <div style="font-size:11px; color:#94a3b8; margin-bottom:8px;">
              Khi máy <b>Auto dKH S3</b> hoặc <b>Auto N-P</b> chọn điều khiển 1 đầu bơm tại đây, lịch cục bộ của kênh đó tự động tắt để chống châm kép; các kênh còn lại chạy độc lập bình thường.
            </div>
            <div id="ds_cm_mgr_list" style="font-size:12px;">⚪ Tất cả các kênh đang chạy độc lập.</div>
            <button class="btn btn-red" style="margin-top:8px; padding:9px; font-size:12px;" onclick="if(confirm('Gỡ quyền điều khiển Master trên TẤT CẢ các kênh về chế độ Độc lập?')) window._maccaDose.cmd({action:'MASTER_UNBIND_CH', ch:0}, '🔌 Đã gỡ toàn bộ kênh Master về Độc lập!')">🔌 Gỡ toàn bộ Master về Độc lập</button>
          </div>

          <div class="card">
            <div class="section-title">📡 GHÉP NỐI ESP-NOW MASTER (KHÔNG DÂY NỘI BỘ)</div>
            <div style="font-size:12px; color:#cbd5e1; margin-bottom:8px;">Trạng thái ESP-NOW: <b id="ds_pair_txt" style="color:#f59e0b;">Độc lập</b></div>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-primary" style="margin:0; flex:1; padding:9px; font-size:12px;" onclick="window._maccaDose.cmd({action:'PAIR_START'}, '📡 Đang phát tín hiệu ghép Master trong 60s!')">📡 Phát ghép (60s)</button>
              <button class="btn btn-orange" style="margin:0; flex:1; padding:9px; font-size:12px;" onclick="if(confirm('Ngắt kết nối Master về chế độ Độc lập?')) window._maccaDose.cmd({action:'PAIR_UNPAIR'}, 'Đã chuyển về chế độ Độc lập!')">🔌 Về Độc lập</button>
            </div>
          </div>

          <div class="card">
            <div class="section-title">ℹ️ THÔNG TIN THIẾT BỊ</div>
            <div class="row"><span>Mã định danh</span><b style="font-family:monospace; color:#38bdf8;">${ctx.devId}</b></div>
            <div class="row"><span>Dòng máy</span><b>${ctx.model} (${channelCount} đầu)</b></div>
            <div class="row"><span>Phiên bản Firmware</span><b id="ds_info_fw">---</b></div>
            <div class="row"><span>Mạng Wi-Fi / IP Local</span><b id="ds_info_net">---</b></div>
            <div class="row"><span>Đồng hồ RTC DS3231</span><b id="ds_info_rtc">---</b></div>
            <button class="btn btn-ghost" onclick="window._maccaDose.cmd({action:'SHOW_QR'}, 'Đã bật mã QR trên OLED (45s)')">📱 Hiện lại mã QR trên OLED (45s)</button>
            <button class="btn btn-ghost" onclick="window._maccaDose.cmd({action:'SYNC_TIME', epoch: Math.floor(Date.now()/1000)}, 'Đã gửi đồng bộ giờ NTP + DS3231')">🕰️ Đồng bộ giờ (NTP + RTC DS3231)</button>
            <button class="btn btn-ghost" onclick="if(confirm('Khởi động lại bộ bơm châm?')) window._maccaDose.cmd({action:'REBOOT'}, 'Đang khởi động lại...')">🔄 Khởi động lại từ xa</button>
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
      const fw = document.getElementById('ds_fw_rssi');
      if (fw) fw.innerText = `FW v${d.fw_version || '1.0.0'} | Wi-Fi ${d.rssi || '--'} dBm`;
      const iFw = document.getElementById('ds_info_fw');
      const iNet = document.getElementById('ds_info_net');
      if (iFw) iFw.innerText = 'v' + (d.fw_version || '1.0.0');
      if (iNet) iNet.innerText = (d.ip || '---') + ` (${d.rssi || '--'} dBm)`;
    },

    onTelemetry(d) {
      const setT = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
      setT('ds_time', '🕰️ ' + (d.time || '--:--'));
      setT('ds_status', d.status || 'Sẵn sàng');
      setT('ds_info_rtc', d.rtc_ok ? '🟢 Hoạt động (DS3231)' : '⚪ Dùng giờ NTP');

      const tgSt = document.getElementById('ds_tg_st');
      if (tgSt && d.tg_ok !== undefined) {
        tgSt.innerText = d.tg_ok ? '🟢 Đã cấu hình (Sẵn sàng)' : '⚪ Chưa cấu hình';
        tgSt.style.color = d.tg_ok ? '#34d399' : '#f59e0b';
      }
      const pPill = document.getElementById('ds_pair_pill');
      const pTxt = document.getElementById('ds_pair_txt');
      const isCm = !!d.cloud_master;
      const cmSum = d.cm_sum || '';
      const pairLbl = isCm
        ? `🔗 Slave (${cmSum || 'Master'})`
        : (d.pairing ? '📡 Đang tìm Master...' : (d.paired ? '🔗 Slave (ESP-NOW)' : '⚡ Độc lập'));
      if (pPill) {
        pPill.innerText = pairLbl;
        pPill.style.color = (isCm || d.paired) ? '#34d399' : '#38bdf8';
      }
      if (pTxt) { pTxt.innerText = d.paired ? '🔗 Đã ghép ESP-NOW' : (d.pairing ? '📡 Đang phát tìm...' : '⚡ Độc lập'); pTxt.style.color = d.paired ? '#34d399' : '#f59e0b'; }

      const cmBan = document.getElementById('ds_cm_banner');
      if (cmBan) cmBan.classList.toggle('hidden', !isCm);
      setT('ds_cm_sum', cmSum || 'Master');

      const cmLines = [];
      const mgrRows = [];
      for (let k = 1; k <= channelCount; k++) {
        if (d[`ch${k}_m_bound`]) {
          const mp = d[`ch${k}_m_param`] || 'KH';
          const mid = d[`ch${k}_m_id`] || 'Master';
          const mact = d[`ch${k}_m_act`] || 'Chờ lệnh châm';
          const mtm = d[`ch${k}_m_time`] || '--:--';
          cmLines.push(`• <b>Kênh ${k} (${mp})</b> ← <code>${mid.slice(-4)}</code>: <span style="color:#fcd34d;">${mact}</span> <span style="color:#94a3b8;">(${mtm})</span>`);
          mgrRows.push(`<div class="row" style="margin:4px 0;"><div><b style="color:#34d399;">Kênh ${k} ← Master ${mp}</b><div style="font-size:10px;color:#94a3b8;">${mid} • ${mact}</div></div><button class="btn-ctrl btn-off" onclick="window._maccaDose.cmd({action:'MASTER_UNBIND_CH', ch:${k}}, 'Đã gỡ Master Kênh ${k}!')">Gỡ K${k}</button></div>`);
        }
      }
      const lEl = document.getElementById('ds_cm_lines');
      if (lEl) lEl.innerHTML = cmLines.join('<br>');
      const mEl = document.getElementById('ds_cm_mgr_list');
      if (mEl) mEl.innerHTML = mgrRows.length ? mgrRows.join('') : '<div style="color:#94a3b8;text-align:center;padding:6px;">⚪ Tất cả các kênh đang chạy độc lập.</div>';

      let sumTd = 0;
      for (let i = 1; i <= channelCount; i++) {
        const nm = d[`ch${i}_name`] || DEFAULTS[i - 1];
        const en = !!d[`ch${i}_en`];
        const ai = !!d[`ch${i}_ai`];
        const mode = Number(d[`ch${i}_mode`] || 0);
        const pState = Number(d[`ch${i}_state`] || 0);
        const stepMl = Number(d[`ch${i}_step_ml`] || 0);
        const td = Number(d[`ch${i}_today`] || 0);
        const dl = Number(d[`ch${i}_daily`] || 0);
        const rem = Number(d[`ch${i}_rem`] || 0);
        const mx = Number(d[`ch${i}_max`] || 1000);
        sumTd += td;

        setT(`ds_nm_${i}`, nm);
        setT(`ds_vnm_${i}`, nm);
        setT(`ds_cal_nm_${i}`, nm);
        setT(`ds_td_${i}`, td.toFixed(2));
        setT(`ds_dl_${i}`, dl.toFixed(1));
        setT(`ds_rem_${i}`, rem.toFixed(0));
        setT(`ds_tag_${i}`, (ai ? '🤖AI ' : '') + (mode === 1 ? 'Rải đều' : 'Cố định'));

        const runEl = document.getElementById(`ds_run_${i}`);
        if (runEl) {
          runEl.innerText = pState === 0 ? 'Sẵn sàng' : `${STATE_LBL[pState] || 'Đang chạy'} (${stepMl.toFixed(2)}ml)`;
          runEl.style.color = pState === 0 ? '#94a3b8' : '#f59e0b';
        }
        const mBound = !!d[`ch${i}_m_bound`];
        const mParam = d[`ch${i}_m_param`] || 'KH';
        const st = document.getElementById(`ds_st_${i}`);
        if (st) {
          if (mBound) { st.className = 'badge badge-on'; st.innerText = `🔗 ${mParam}`; }
          else { st.className = en ? 'badge badge-on' : 'badge badge-off'; st.innerText = en ? 'BẬT' : 'TẮT'; }
        }
        const bar = document.getElementById(`ds_bar_${i}`);
        if (bar) bar.style.width = (dl > 0 ? Math.min(100, (td / dl) * 100) : 0) + '%';

        // Tab Binh thuc te
        setT(`ds_vtxt_${i}`, `${rem.toFixed(1)} / ${mx.toFixed(0)} ml`);
        const vbar = document.getElementById(`ds_vbar_${i}`);
        if (vbar) {
          const pct = mx > 0 ? Math.min(100, Math.max(0, (rem / mx) * 100)) : 0;
          vbar.style.width = pct + '%';
          vbar.style.background = pct < 15 ? '#ef4444' : (pct < 35 ? '#f59e0b' : COLORS[i - 1]);
        }
        const inMx = document.getElementById(`ds_vmax_${i}`);
        const inRm = document.getElementById(`ds_vrem_${i}`);
        if (inMx && document.activeElement !== inMx && !inMx.value) inMx.value = mx.toFixed(0);
        if (inRm && document.activeElement !== inRm && !inRm.value) inRm.value = rem.toFixed(1);

        const opt = document.querySelector(`#ds_sel_ch option[value="${i}"]`);
        if (opt) opt.innerText = `Kênh ${i} — ${nm}`;
      }
      setT('ds_sum_td', sumTd.toFixed(2) + ' ml');
    },

    onConfig(d) {
      this._cfgData = d || {};
      for (let i = 1; i <= channelCount; i++) {
        const spd = d[`ch${i}_spd`];
        const el = document.getElementById(`ds_spd_${i}`);
        if (el && spd !== undefined) el.innerText = Number(spd).toFixed(3);
        const csEl = document.getElementById(`ds_csec_${i}`);
        const cmEl = document.getElementById(`ds_cml_${i}`);
        if (csEl && document.activeElement !== csEl && d[`ch${i}_cs`] !== undefined) csEl.value = d[`ch${i}_cs`];
        if (cmEl && document.activeElement !== cmEl && d[`ch${i}_cm`] !== undefined) cmEl.value = d[`ch${i}_cm`];
        const vm = document.getElementById(`ds_vmax_${i}`);
        const vr = document.getElementById(`ds_vrem_${i}`);
        if (vm && document.activeElement !== vm && d[`ch${i}_max`] !== undefined) vm.value = d[`ch${i}_max`];
        if (vr && document.activeElement !== vr && d[`ch${i}_rem`] !== undefined) vr.value = d[`ch${i}_rem`];
      }
      const tgT = document.getElementById('ds_tg_token');
      const tgC = document.getElementById('ds_tg_chat');
      if (tgT && document.activeElement !== tgT && d.tg_token !== undefined) tgT.value = d.tg_token;
      if (tgC && document.activeElement !== tgC && d.tg_chat !== undefined) tgC.value = d.tg_chat;
      const cmAuto = document.getElementById('ds_cm_auto_chk');
      const cmCh = document.getElementById('ds_cm_ch_sel');
      const cmDb = document.getElementById('ds_cm_db');
      const cmPct = document.getElementById('ds_cm_pct');
      if (cmAuto && document.activeElement !== cmAuto && d.cm_auto !== undefined) cmAuto.checked = !!d.cm_auto;
      if (cmCh && document.activeElement !== cmCh && d.cm_ch !== undefined) cmCh.value = String(d.cm_ch);
      if (cmDb && document.activeElement !== cmDb && d.cm_db !== undefined) cmDb.value = d.cm_db;
      if (cmPct && document.activeElement !== cmPct && d.cm_pct !== undefined) cmPct.value = d.cm_pct;

      if (!this._configLoaded) {
        this._configLoaded = true;
        this.selectChannel(this._selectedCh);
      }
    },

    selectChannel(ch) {
      this._selectedCh = ch;
      const d = this._cfgData || {};
      const setV = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
      const setC = (id, v) => { const el = document.getElementById(id); if (el) el.checked = !!v; };

      setV('ds_ch_name', d[`ch${ch}_name`] || DEFAULTS[ch - 1]);
      setC('ds_ch_en', d[`ch${ch}_en`]);
      setC('ds_ch_ai', d[`ch${ch}_ai`]);
      setV('ds_ch_mode', d[`ch${ch}_mode`] ?? 0);
      setV('ds_ch_ft', d[`ch${ch}_ft`] ?? '08:00, 20:00');
      setV('ds_ch_tr', d[`ch${ch}_tr`] ?? '08:00-12:00=5.0');
      setV('ds_ch_am', d[`ch${ch}_am`] ?? d[`ch${ch}_daily`] ?? 1.0);
      setV('ds_ch_pm', d[`ch${ch}_pm`] ?? 0.5);
      setV('ds_ch_sbak', d[`ch${ch}_sbak`] ?? 0.5);
      setV('ds_ch_lmin', d[`ch${ch}_lmin`] ?? 0.01);
      setV('ds_ch_lmax', d[`ch${ch}_lmax`] ?? 50.0);
      this.toggleModeBox();
    },

    toggleModeBox() {
      const m = parseInt(document.getElementById('ds_ch_mode')?.value || '0');
      document.getElementById('ds_mode0_box')?.classList.toggle('hidden', m === 1);
      document.getElementById('ds_mode1_box')?.classList.toggle('hidden', m !== 1);
    },

    saveChannel() {
      const ch = this._selectedCh;
      const lmin = parseFloat(document.getElementById('ds_ch_lmin').value);
      const lmax = parseFloat(document.getElementById('ds_ch_lmax').value);
      if (!isNaN(lmin) && !isNaN(lmax) && lmin > lmax) return alert(`Ngưỡng Min (${lmin}) không được lớn hơn Max (${lmax})!`);
      this.cmd({
        action: 'SET_CH_CONFIG',
        ch,
        name: document.getElementById('ds_ch_name').value.trim() || DEFAULTS[ch - 1],
        enabled: !!document.getElementById('ds_ch_en').checked,
        ai_en: !!document.getElementById('ds_ch_ai').checked,
        mode: parseInt(document.getElementById('ds_ch_mode').value) || 0,
        fixed_times: document.getElementById('ds_ch_ft').value.trim(),
        time_ranges: document.getElementById('ds_ch_tr').value.trim(),
        auto_ml: parseFloat(document.getElementById('ds_ch_am').value) || 0,
        prime_ml: parseFloat(document.getElementById('ds_ch_pm').value) || 0,
        suckback_ml: parseFloat(document.getElementById('ds_ch_sbak').value) || 0,
        limit_min: isNaN(lmin) ? 0.01 : lmin,
        limit_max: isNaN(lmax) ? 50.0 : lmax
      }, `💾 Đã lưu cấu hình Kênh ${ch}!`);
    },

    resetTodaySelected() {
      const ch = this._selectedCh;
      if (!confirm(`Đưa tiến độ đã châm hôm nay của Kênh ${ch} về 0.00 ml?`)) return;
      this.cmd({ action: 'RESET_TODAY_CH', ch }, `Đã reset tiến độ hôm nay Kênh ${ch}!`);
    },

    quickManual(ch) {
      const raw = prompt(`Nhập số ml muốn châm thủ công ngay trên Kênh ${ch}:`, '1.0');
      if (raw === null) return;
      const ml = parseFloat(raw.replace(',', '.'));
      if (isNaN(ml) || ml <= 0 || ml > 500) return alert('Nhập số ml hợp lệ (> 0 và <= 500 ml)!');
      this.cmd({ action: 'DOSE_MANUAL', ch, ml }, `💧 Đang châm thủ công ${ml.toFixed(2)} ml trên Kênh ${ch}!`);
    },

    saveVol(ch) {
      const max_ml = parseFloat(document.getElementById(`ds_vmax_${ch}`).value);
      const rem_ml = parseFloat(document.getElementById(`ds_vrem_${ch}`).value);
      if (isNaN(max_ml) || max_ml <= 0) return alert('Nhập Dung tích bình (Max ml) > 0!');
      if (isNaN(rem_ml) || rem_ml < 0) return alert('Nhập Dung tích thực tế đang còn >= 0!');
      this.cmd({ action: 'SET_VOL_CH', ch, max_ml, rem_ml }, `💾 Đã lưu dung tích bình thực tế Kênh ${ch}!`);
    },

    refillVol(ch) {
      const max_ml = parseFloat(document.getElementById(`ds_vmax_${ch}`).value);
      const payload = { action: 'REFILL_CH', ch };
      if (!isNaN(max_ml) && max_ml > 0) payload.max_ml = max_ml;
      this.cmd(payload, `🔄 Đã nạp đầy 100% bình Kênh ${ch}!`);
    },

    runCalib(ch) {
      const sec = parseFloat(document.getElementById(`ds_csec_${ch}`).value) || 10;
      this.cmd({ action: 'CALIB_RUN', ch, sec }, `▶️ Đang chạy Đầu Bơm ${ch} trong ${sec}s để đong...`);
    },

    saveCalib(ch) {
      const sec = parseFloat(document.getElementById(`ds_csec_${ch}`).value);
      const ml = parseFloat(document.getElementById(`ds_cml_${ch}`).value);
      if (isNaN(sec) || sec <= 0 || isNaN(ml) || ml <= 0) return alert('Nhập thời gian (s) và thể tích đong được (ml) > 0!');
      this.cmd({ action: 'CALIB_SAVE', ch, sec, ml }, `🎯 Đã lưu tốc độ Đầu Bơm ${ch} (${(ml / sec).toFixed(3)} ml/s)!`);
    },

    saveTelegram() {
      const token = document.getElementById('ds_tg_token').value.trim();
      const chatid = document.getElementById('ds_tg_chat').value.trim();
      this.cmd({ action: 'SET_TELEGRAM', token, chatid }, '🤖 Đã lưu cấu hình Telegram Bot & Chat ID xuống bơm châm!');
    },

    saveCloudMaster() {
      const ch = parseInt(document.getElementById('ds_cm_ch_sel').value) || 0;
      const auto_adj = !!document.getElementById('ds_cm_auto_chk').checked;
      const deadband = parseFloat(document.getElementById('ds_cm_db').value) || 0.15;
      const adj_pct = parseFloat(document.getElementById('ds_cm_pct').value) || 5.0;
      this.cmd({ action: 'SET_CLOUD_MASTER', ch, auto_adj, deadband, adj_pct }, '💾 Đã lưu cấu hình nhận Master KH!');
    },

    onHistory(data) {
      const tb = document.getElementById('ds_his_rows');
      if (!tb) return;
      if (!data || !data.length) { tb.innerHTML = `<tr><td colspan="${channelCount+2}">Chưa có dữ liệu</td></tr>`; return; }
      let html = '';
      for (let i = data.length - 1; i >= 0; i--) {
        const it = data[i];
        let cells = '';
        let sum = 0;
        for (let c = 1; c <= channelCount; c++) {
          const v = Number(it['ch' + c] || 0);
          sum += v;
          cells += `<td style="color:${COLORS[c-1]};">${v.toFixed(2)}</td>`;
        }
        html += `<tr><td style="font-size:11px;">${it.date || it.time || '-'}</td>${cells}<td style="color:#34d399;font-weight:700;">${sum.toFixed(2)}</td></tr>`;
      }
      tb.innerHTML = html;
    }
  };
}

window.MACCA_MODELS.AUTO_DOSE_2CH = createMaccaDoserModel(2);
window.MACCA_MODELS.AUTO_DOSE_4CH = createMaccaDoserModel(4);

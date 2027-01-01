// =================================================================
// GIAO DIEN DUNG CHUNG CHO BOM DOSE 2 DAU & BOM DOSE 4 DAU
// - AUTO_DOSE_2CH: Bo cuc 2 kenh tren 1 man hinh
// - AUTO_DOSE_4CH: Bo cuc 4-trong-1 tren 1 man hinh + Lich su 10 ngay
// =================================================================
window.MACCA_MODELS = window.MACCA_MODELS || {};

function createMaccaDoserModel(channelCount) {
  const COLORS = ['#38bdf8', '#34d399', '#f59e0b', '#c084fc'];
  const DEFAULTS = ['Kênh 1 (KH)', 'Kênh 2 (Ca)', 'Kênh 3 (Mg)', 'Kênh 4 (Trace)'];

  return {
    _ctx: null,
    _chCount: channelCount,
    _configLoaded: false,
    _selectedCh: 1,

    render(mountEl, ctx) {
      this._ctx = ctx;
      this._configLoaded = false;
      this._selectedCh = 1;

      const cardsHtml = [];
      const calibRows = [];
      const chOpts = [];
      for (let i = 1; i <= channelCount; i++) {
        const col = COLORS[i - 1];
        cardsHtml.push(`
          <div class="card" style="margin:0; padding:11px; border-top:3px solid ${col};">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:4px;">
              <b id="ds_nm_${i}" style="font-size:13px; color:${col}; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${DEFAULTS[i-1]}</b>
              <span id="ds_st_${i}" class="badge badge-off" style="font-size:9px; padding:2px 6px;">TẮT</span>
            </div>
            <div style="margin:8px 0 4px 0;">
              <span id="ds_td_${i}" style="font-size:22px; font-weight:800; color:#f8fafc;">0.0</span>
              <span style="font-size:11px; color:#94a3b8;">/ <b id="ds_dl_${i}">0.0</b> ml</span>
            </div>
            <div class="progress-wrap"><div id="ds_bar_${i}" class="progress-bar" style="width:0%; background:${col};"></div></div>
            <div style="font-size:10px; color:#94a3b8; margin-top:6px; display:flex; justify-content:space-between;">
              <span>Bình: <b id="ds_rem_${i}" style="color:#cbd5e1;">--</b> ml</span>
              <span id="ds_sp_${i}">-- lần/ng</span>
            </div>
            <div style="display:flex; gap:5px; margin-top:8px;">
              <button class="btn-ctrl btn-on" style="flex:1; padding:6px 4px; font-size:11px;" onclick="window._maccaDose.quickManual(${i})">💧 Châm tay</button>
              <button class="btn-ctrl btn-off" style="padding:6px 7px; font-size:11px;" onclick="window._maccaDose.cmd({action:'REFILL_CH', ch:${i}}, 'Đã báo đầy bình Kênh ${i}!')">Đầy</button>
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
              <input type="number" id="ds_csec_${i}" value="10" style="width:54px; text-align:center;"> <span style="font-size:11px;">giây</span>
              <button class="btn-ctrl btn-on" onclick="window._maccaDose.runCalib(${i})">▶️ Chạy đo</button>
              <input type="number" id="ds_cml_${i}" step="0.1" placeholder="ml đo được" style="width:88px; text-align:center;">
              <button class="btn-ctrl" style="background:#10b981;" onclick="window._maccaDose.saveCalib(${i})">Lưu Calib</button>
            </div>
          </div>
        `);

        chOpts.push(`<option value="${i}">Kênh ${i} — ${DEFAULTS[i-1]}</option>`);
      }

      window._maccaDose = this;

      mountEl.innerHTML = `
        <div class="card" style="padding:10px 12px; margin-bottom:8px;">
          <div style="display:flex; justify-content:space-between; font-size:11px; color:#94a3b8; margin-bottom:4px;">
            <span id="ds_time">🕰️ --:--</span>
            <span id="ds_fw_rssi">FW --- | Wi-Fi ---</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span id="ds_status" class="badge badge-on">Đang đồng bộ Cloud...</span>
            <span style="font-size:11px; color:#cbd5e1;">Tổng hôm nay: <b id="ds_sum_td" style="color:#34d399;">0.0 ml</b></span>
          </div>
        </div>

        <!-- BO CUC GOMP TAT CA CAC KENH TREN 1 MAN HINH (2-IN-1 HOAC 4-IN-1) -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px;">
          ${cardsHtml.join('')}
        </div>

        <div class="tab-container">
          <button class="tab-btn active" onclick="window._maccaDose.switchTab('ds_tab_sched', this)">📅 Cài Lịch Kênh</button>
          <button class="tab-btn" onclick="window._maccaDose.switchTab('ds_tab_cal', this)">⚖️ Calib Bơm</button>
          <button class="tab-btn" onclick="window._maccaDose.switchTab('ds_tab_his', this)">📜 Lịch Sử 10 Ngày</button>
          <button class="tab-btn" onclick="window._maccaDose.switchTab('ds_tab_info', this)">ℹ️ Máy</button>
        </div>

        <!-- TAB 1: CAI DAT CHI TIET TUNG KENH -->
        <div id="ds_tab_sched" class="tab-content active">
          <div class="card">
            <div class="section-title">📅 CẤU HÌNH ĐỊNH LƯỢNG TỪNG KÊNH</div>
            <div class="form-group">
              <label>Chọn kênh cần chỉnh:</label>
              <select id="ds_sel_ch" onchange="window._maccaDose.selectChannel(parseInt(this.value))">${chOpts.join('')}</select>
            </div>
            <div class="verify-box">
              <div>
                <div style="font-size:13px; font-weight:700;">Bật lịch châm tự động cho kênh này</div>
                <div style="font-size:11px; color:#94a3b8;" id="ds_ch_prev">Chia đều tự động trong khung giờ</div>
              </div>
              <label class="switch" style="margin:0;"><input type="checkbox" id="ds_ch_en"><span class="slider"></span></label>
            </div>
            <div class="form-group"><label>Tên dung dịch:</label><input type="text" id="ds_ch_name" placeholder="VD: All-For-Reef / KH / Ca"></div>
            <div style="display:flex; gap:8px;">
              <div class="form-group" style="flex:1;"><label>Lượng châm (ml/ngày):</label><input type="number" id="ds_ch_daily" step="0.5" min="0" oninput="window._maccaDose.updatePreview()"></div>
              <div class="form-group" style="flex:1;"><label>Số lần chia / ngày (1-24):</label><input type="number" id="ds_ch_splits" step="1" min="1" max="24" oninput="window._maccaDose.updatePreview()"></div>
            </div>
            <div style="display:flex; gap:8px;">
              <div class="form-group" style="flex:1;"><label>Giờ bắt đầu (0-23):</label><input type="number" id="ds_ch_start" min="0" max="23" value="8"></div>
              <div class="form-group" style="flex:1;"><label>Giờ kết thúc (0-23):</label><input type="number" id="ds_ch_end" min="0" max="23" value="22"></div>
            </div>
            <div style="display:flex; gap:8px;">
              <div class="form-group" style="flex:1;"><label>Dung tích bình tối đa (ml):</label><input type="number" id="ds_ch_max" step="50" value="500"></div>
              <div class="form-group" style="flex:1;"><label>Tốc độ PWM (80-255):</label><input type="number" id="ds_ch_pwm" min="80" max="255" value="220"></div>
            </div>
            <button class="btn btn-green" onclick="window._maccaDose.saveChannel()">💾 LƯU CẤU HÌNH KÊNH NÀY</button>
          </div>
        </div>

        <!-- TAB 2: CALIB TUNG DAU BOM -->
        <div id="ds_tab_cal" class="tab-content">
          <div class="card">
            <div class="section-title">⚖️ HIỆU CHUẨN LƯU LƯỢNG ${channelCount} ĐẦU BƠM</div>
            <div style="font-size:11px; color:#94a3b8; margin-bottom:8px;">Bấm <b>Chạy đo</b> để bơm chạy đúng số giây chọn, đong lượng nước ra bằng xi-lanh rồi nhập vào ô bên cạnh và bấm <b>Lưu Calib</b>.</div>
            ${calibRows.join('')}
          </div>
        </div>

        <!-- TAB 3: LICH SU CHAM 10 NGAY -->
        <div id="ds_tab_his" class="tab-content">
          <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span class="section-title" style="margin:0;">📜 LỊCH SỬ CHÂM 10 NGÀY GẦN NHẤT (ml)</span>
              <button class="btn btn-ghost btn-sm" onclick="if(confirm('Xóa lịch sử châm?')) window._maccaDose.cmd({action:'CLEAR_HISTORY'}, 'Đã xóa lịch sử!')">Xóa hết</button>
            </div>
            <div class="scroll-table">
              <table>
                <thead><tr><th>Ngày</th>${Array.from({length:channelCount},(_,i)=>`<th>K${i+1}</th>`).join('')}</tr></thead>
                <tbody id="ds_his_rows"><tr><td colspan="${channelCount+1}">Chưa có dữ liệu</td></tr></tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- TAB 4: THONG TIN MAY -->
        <div id="ds_tab_info" class="tab-content">
          <div class="card">
            <div class="section-title">ℹ️ THÔNG TIN THIẾT BỊ</div>
            <div class="row"><span>Mã định danh</span><b style="font-family:monospace; color:#38bdf8;">${ctx.devId}</b></div>
            <div class="row"><span>Dòng máy</span><b>${ctx.model} (${channelCount} kênh)</b></div>
            <div class="row"><span>Phiên bản Firmware</span><b id="ds_info_fw">---</b></div>
            <div class="row"><span>Mạng Wi-Fi / IP Local</span><b id="ds_info_net">---</b></div>
            <button class="btn btn-ghost" onclick="window._maccaDose.cmd({action:'SHOW_QR'}, 'Đã bật mã QR trên OLED (45s)')">📱 Hiện lại mã QR trên OLED (45s)</button>
            <button class="btn btn-ghost" onclick="window._maccaDose.cmd({action:'SYNC_TIME', epoch: Math.floor(Date.now()/1000)}, 'Đã đồng bộ giờ')">🕰️ Đồng bộ giờ từ điện thoại</button>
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
      setT('ds_status', d.status || 'Đang hoạt động');
      let sumTd = 0;
      for (let i = 1; i <= channelCount; i++) {
        const nm = d[`ch${i}_name`] || DEFAULTS[i - 1];
        const en = !!d[`ch${i}_en`];
        const td = Number(d[`ch${i}_today`] || 0);
        const dl = Number(d[`ch${i}_daily`] || 0);
        const rem = Number(d[`ch${i}_rem`] || 0);
        const sp = Number(d[`ch${i}_splits`] || 1);
        sumTd += td;
        setT(`ds_nm_${i}`, nm);
        setT(`ds_cal_nm_${i}`, nm);
        setT(`ds_td_${i}`, td.toFixed(1));
        setT(`ds_dl_${i}`, dl.toFixed(1));
        setT(`ds_rem_${i}`, rem.toFixed(0));
        setT(`ds_sp_${i}`, `${sp} lần/ng`);
        const st = document.getElementById(`ds_st_${i}`);
        if (st) { st.className = en ? 'badge badge-on' : 'badge badge-off'; st.innerText = en ? 'BẬT' : 'TẮT'; }
        const bar = document.getElementById(`ds_bar_${i}`);
        if (bar) bar.style.width = (dl > 0 ? Math.min(100, (td / dl) * 100) : 0) + '%';
        const opt = document.querySelector(`#ds_sel_ch option[value="${i}"]`);
        if (opt) opt.innerText = `Kênh ${i} — ${nm}`;
      }
      setT('ds_sum_td', sumTd.toFixed(1) + ' ml');
    },

    onConfig(d) {
      this._cfgData = d || {};
      for (let i = 1; i <= channelCount; i++) {
        const spd = d[`ch${i}_spd`];
        const el = document.getElementById(`ds_spd_${i}`);
        if (el && spd !== undefined) el.innerText = Number(spd).toFixed(2);
      }
      if (!this._configLoaded) {
        this._configLoaded = true;
        this.selectChannel(this._selectedCh);
      }
    },

    selectChannel(ch) {
      this._selectedCh = ch;
      const d = this._cfgData || {};
      const setV = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
      const enEl = document.getElementById('ds_ch_en');
      if (enEl) enEl.checked = !!d[`ch${ch}_en`];
      setV('ds_ch_name', d[`ch${ch}_name`] || DEFAULTS[ch - 1]);
      setV('ds_ch_daily', d[`ch${ch}_daily`] ?? 10);
      setV('ds_ch_splits', d[`ch${ch}_splits`] ?? 4);
      setV('ds_ch_start', d[`ch${ch}_start`] ?? 8);
      setV('ds_ch_end', d[`ch${ch}_end`] ?? 22);
      setV('ds_ch_max', d[`ch${ch}_max`] ?? 500);
      setV('ds_ch_pwm', d[`ch${ch}_pwm`] ?? 220);
      this.updatePreview();
    },

    updatePreview() {
      const dl = parseFloat(document.getElementById('ds_ch_daily')?.value) || 0;
      const sp = Math.max(1, parseInt(document.getElementById('ds_ch_splits')?.value) || 1);
      const el = document.getElementById('ds_ch_prev');
      if (el) el.innerText = dl > 0 ? `Mỗi lần châm ${(dl / sp).toFixed(2)} ml (${sp} lần/ngày)` : 'Nhập lượng > 0 ml/ngày';
    },

    saveChannel() {
      const ch = this._selectedCh;
      this.cmd({
        action: 'SET_CH_CONFIG',
        ch,
        enabled: !!document.getElementById('ds_ch_en').checked,
        name: document.getElementById('ds_ch_name').value.trim() || DEFAULTS[ch - 1],
        daily_ml: parseFloat(document.getElementById('ds_ch_daily').value) || 0,
        splits: parseInt(document.getElementById('ds_ch_splits').value) || 1,
        start_hr: parseInt(document.getElementById('ds_ch_start').value) || 0,
        end_hr: parseInt(document.getElementById('ds_ch_end').value) || 23,
        max_ml: parseFloat(document.getElementById('ds_ch_max').value) || 500,
        pwm: parseInt(document.getElementById('ds_ch_pwm').value) || 220
      }, `💾 Đã lưu cấu hình Kênh ${ch}!`);
    },

    quickManual(ch) {
      const raw = prompt(`Nhập số ml muốn châm thủ công ngay trên Kênh ${ch}:`, '2.0');
      if (raw === null) return;
      const ml = parseFloat(raw.replace(',', '.'));
      if (isNaN(ml) || ml < 0.1 || ml > 500) return alert('Nhập số ml hợp lệ (0.1 - 500 ml)!');
      this.cmd({ action: 'DOSE_MANUAL', ch, ml }, `💧 Đang châm thủ công ${ml.toFixed(1)} ml trên Kênh ${ch}!`);
    },

    runCalib(ch) {
      const sec = parseFloat(document.getElementById(`ds_csec_${ch}`).value) || 10;
      this.cmd({ action: 'CALIB_RUN', ch, sec }, `▶️ Đang chạy Đầu Bơm ${ch} trong ${sec}s để đong...`);
    },

    saveCalib(ch) {
      const sec = parseFloat(document.getElementById(`ds_csec_${ch}`).value) || 10;
      const ml = parseFloat(document.getElementById(`ds_cml_${ch}`).value);
      if (isNaN(ml) || ml <= 0.1) return alert('Nhập số ml đong được > 0.1 ml!');
      this.cmd({ action: 'CALIB_SAVE', ch, sec, ml }, `🎯 Đã lưu tốc độ Đầu Bơm ${ch} (${(ml/sec).toFixed(2)} ml/s)!`);
    },

    onHistory(data) {
      const tb = document.getElementById('ds_his_rows');
      if (!tb) return;
      if (!data || !data.length) { tb.innerHTML = `<tr><td colspan="${channelCount+1}">Chưa có dữ liệu</td></tr>`; return; }
      let html = '';
      for (let i = data.length - 1; i >= 0; i--) {
        const it = data[i];
        let cells = '';
        for (let c = 1; c <= channelCount; c++) {
          cells += `<td style="color:${COLORS[c-1]};">${Number(it['ch'+c] || 0).toFixed(1)}</td>`;
        }
        html += `<tr><td style="font-size:11px;">${it.date || it.time || '-'}</td>${cells}</tr>`;
      }
      tb.innerHTML = html;
    }
  };
}

window.MACCA_MODELS.AUTO_DOSE_2CH = createMaccaDoserModel(2);
window.MACCA_MODELS.AUTO_DOSE_4CH = createMaccaDoserModel(4);

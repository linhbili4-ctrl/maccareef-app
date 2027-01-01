// =================================================================
// DANH MUC HE SINH THAI DA DONG MAY (7 DONG SAN PHAM) - MACCAREEF CLOUD
// 1. AUTO_DKH_S3       (May do & cham dKH)
// 2. CARX_PH_S3        (pH Controller Lo Canxi)
// 3. AUTO_ROLLER_S3    (Loc cuon bong tu dong)
// 4. AUTO_3IN1_CAMGKH  (May Auto 3-in-1 KH/Ca/Mg)
// 5. AUTO_NO3_PO4      (May do quang hoc NO3/PO4)
// 6. AUTO_DOSE_2CH     (Bom cham tu dong 2 dau)
// 7. AUTO_DOSE_4CH     (Bom cham tu dong 4 dau)
// =================================================================
window.MACCA_MODELS = window.MACCA_MODELS || {};

window.MACCA_CATALOG = {
  AUTO_DKH_S3: {
    name: "Auto dKH S3",
    badge: "Đo & Châm dKH",
    icon: "💧",
    apPrefix: "MaccaReef_dKH_",
    formatHome(t) {
      const val = (typeof t.dkh === "number" && t.dkh >= 0) ? t.dkh.toFixed(2) : "---";
      let sub = t.status || "Chưa có dữ liệu";
      if (t.ext_linked) sub = `🔗 Master → ${t.ext_name || t.ext_id || "Ngoại vi"}`;
      else if (t.auto_dose === false) sub = "💧 Chỉ đo (Auto Dose TẮT)";
      return { main: val, unit: "dKH", sub };
    },
    formatAdmin(t) {
      const dkh = (typeof t.dkh === "number" && t.dkh >= 0) ? `<b>${t.dkh.toFixed(2)} dKH</b>` : "---";
      const tag = t.ext_linked ? `🔗 Master` : (t.auto_dose === false ? `Dose OFF` : `Auto KH`);
      return `${dkh} <span style="font-size:10px;color:#38bdf8;">[${tag}]</span><div style="font-size:11px;color:#94a3b8;">R:${(t.reagent_rem||0).toFixed(0)}ml | B4:${(t.dkh_rem||0).toFixed(0)}ml</div>`;
    }
  },
  CARX_PH_S3: {
    name: "CaRx pH Controller",
    badge: "Lò Canxi pH",
    icon: "🫧",
    apPrefix: "MaccaReef_CaRx_",
    formatHome(t) {
      const ph = (typeof t.ph === "number" && t.ph > 0) ? t.ph.toFixed(2) : "---";
      const co2 = t.co2_on ? "CO2: MỞ" : "CO2: ĐÓNG";
      const fl = (typeof t.flow_ml_min === "number") ? `${t.flow_ml_min.toFixed(1)} ml/p` : "--";
      const kh = (t.master_has && typeof t.master_kh === "number" && t.master_kh > 0) ? ` • KH:${t.master_kh.toFixed(2)}` : "";
      return { main: ph, unit: "pH lò", sub: `${co2} • Bơm ${fl}${kh}` };
    },
    formatAdmin(t) {
      const ph = (typeof t.ph === "number" && t.ph > 0) ? t.ph.toFixed(2) : "---";
      const co2 = t.co2_on ? '<span style="color:#34d399;">MỞ</span>' : 'ĐÓNG';
      const fl = (typeof t.flow_ml_min === "number") ? t.flow_ml_min.toFixed(1) : "--";
      const kh = (t.master_has && t.master_kh > 0) ? ` | KH:${t.master_kh.toFixed(2)}` : "";
      return `<b>pH: ${ph}</b> (${co2})<div style="font-size:11px;color:#94a3b8;">Bơm: ${fl} ml/p${kh}</div>`;
    }
  },
  AUTO_ROLLER_S3: {
    name: "Lọc Cuộn Tự Động",
    badge: "Fleece Roller",
    icon: "🧻",
    apPrefix: "MaccaReef_RL_",
    formatHome(t) {
      const pct = (typeof t.roll_remain_pct === "number") ? `${t.roll_remain_pct.toFixed(0)}%` : "---";
      const runs = t.runs_today ?? t.motor_runs_today ?? 0;
      const pause = (t.pause_rem_s > 0) ? `⏸ Nghỉ ăn (${Math.ceil(t.pause_rem_s/60)}p)` : `Cuộn hôm nay: ${runs} lần`;
      return { main: pct, unit: "cuộn bông", sub: t.is_jam ? "🚨 Kẹt bông / Hết cuộn!" : pause };
    },
    formatAdmin(t) {
      const pct = (typeof t.roll_remain_pct === "number") ? `${t.roll_remain_pct.toFixed(0)}%` : "---";
      const runs = t.runs_today ?? t.motor_runs_today ?? 0;
      return `<b>Còn ${pct}</b> (${(t.used_m||0).toFixed(1)}m)<div style="font-size:11px;color:#94a3b8;">Hôm nay: ${runs} lần | Phao: ${t.float_high ? "CAO" : "THẤP"}</div>`;
    }
  },
  AUTO_3IN1_CAMGKH: {
    name: "Auto 3-in-1 KH/Ca/Mg",
    badge: "3 trong 1",
    icon: "⚗️",
    apPrefix: "MaccaReef_3in1_",
    formatHome(t) {
      const kh = (typeof t.kh === "number" && t.kh >= 0) ? t.kh.toFixed(2) : "--";
      const ca = (typeof t.ca === "number" && t.ca >= 0) ? t.ca.toFixed(0) : "--";
      const mg = (typeof t.mg === "number" && t.mg >= 0) ? t.mg.toFixed(0) : "--";
      return { main: `${kh} · ${ca} · ${mg}`, unit: "KH·Ca·Mg", sub: t.status || "Sẵn sàng" };
    },
    formatAdmin(t) {
      const kh = (typeof t.kh === "number" && t.kh >= 0) ? t.kh.toFixed(2) : "--";
      const ca = (typeof t.ca === "number" && t.ca >= 0) ? t.ca.toFixed(0) : "--";
      const mg = (typeof t.mg === "number" && t.mg >= 0) ? t.mg.toFixed(0) : "--";
      return `<b>KH:${kh} | Ca:${ca} | Mg:${mg}</b><div style="font-size:11px;color:#94a3b8;">${t.time || ""}</div>`;
    }
  },
  AUTO_NO3_PO4: {
    name: "Auto N-P (NO3 / PO4)",
    badge: "Đo Quang Học",
    icon: "🔬",
    apPrefix: "MaccaReef_NP_",
    formatHome(t) {
      const no3 = (typeof t.no3 === "number" && t.no3 >= 0) ? t.no3.toFixed(1) : "--";
      const po4 = (typeof t.po4 === "number" && t.po4 >= 0) ? t.po4.toFixed(2) : "--";
      const sub = t.ext_linked ? `🔗 Master → ${t.ext_name || t.ext_id}` : (t.status || "Sẵn sàng");
      return { main: `${no3} / ${po4}`, unit: "NO3 · PO4", sub };
    },
    formatAdmin(t) {
      const no3 = (typeof t.no3 === "number" && t.no3 >= 0) ? t.no3.toFixed(1) : "--";
      const po4 = (typeof t.po4 === "number" && t.po4 >= 0) ? t.po4.toFixed(2) : "--";
      return `<b>NO3: ${no3} | PO4: ${po4}</b><div style="font-size:11px;color:#94a3b8;">${t.time || ""}</div>`;
    }
  },
  AUTO_NO3_PO4_DOSE: {
    name: "Auto N-P + Dose Cân Bằng",
    badge: "N-P Cân Bằng",
    icon: "⚖️",
    apPrefix: "MaccaReef_NPD_",
    formatHome(t) {
      const no3 = (typeof t.no3 === "number" && t.no3 >= 0) ? t.no3.toFixed(1) : "--";
      const po4 = (typeof t.po4 === "number" && t.po4 >= 0) ? t.po4.toFixed(2) : "--";
      let sub = t.status || "Sẵn sàng";
      if (t.auto_dose === false) sub = "💧 Chỉ đo (Auto Dose TẮT)";
      else if (t.no3_plan_act || t.po4_plan_act) {
        const p = [];
        if (t.no3_plan_act) p.push(`N ${t.lat_dn_up ? "↑" : "↓"}${Number(t.lat_dn || 0).toFixed(1)}ml`);
        if (t.po4_plan_act) p.push(`P ${t.lat_dp_up ? "↑" : "↓"}${Number(t.lat_dp || 0).toFixed(1)}ml`);
        sub = "⚖️ Đang chia liều: " + p.join(" • ");
      }
      return { main: `${no3} / ${po4}`, unit: "NO3 · PO4", sub };
    },
    formatAdmin(t) {
      const no3 = (typeof t.no3 === "number" && t.no3 >= 0) ? t.no3.toFixed(1) : "--";
      const po4 = (typeof t.po4 === "number" && t.po4 >= 0) ? t.po4.toFixed(2) : "--";
      const dn = `${t.lat_dn_up ? "↑" : "↓"}${Number(t.lat_dn || 0).toFixed(1)}`;
      const dp = `${t.lat_dp_up ? "↑" : "↓"}${Number(t.lat_dp || 0).toFixed(1)}`;
      const tag = (t.auto_dose === false) ? "Dose OFF" : `N:${dn} P:${dp}ml`;
      return `<b>NO3: ${no3} | PO4: ${po4}</b><div style="font-size:11px;color:#94a3b8;">${tag}</div>`;
    }
  },
  AUTO_DOSE_2CH: {
    name: "Bơm Dose 2 Đầu",
    badge: "Dosing 2CH",
    icon: "🧪",
    apPrefix: "MaccaReef_D2_",
    formatHome(t) {
      const sum = ((t.ch1_today||0) + (t.ch2_today||0)).toFixed(1);
      const tgt = ((t.ch1_daily||0) + (t.ch2_daily||0)).toFixed(1);
      const sub = t.cloud_master ? `🔗 Slave (${t.cm_sum || 'Master'})` : `K1:${(t.ch1_today||0).toFixed(1)} | K2:${(t.ch2_today||0).toFixed(1)} ml`;
      return { main: sum, unit: `/ ${tgt} ml`, sub };
    },
    formatAdmin(t) {
      const sub = t.cloud_master ? `<span style="color:#34d399;">🔗 Slave (${t.cm_sum || 'Master'})</span>` : `Bình: ${(t.ch1_rem||0).toFixed(0)} / ${(t.ch2_rem||0).toFixed(0)} ml`;
      return `<b>K1:${(t.ch1_today||0).toFixed(1)} | K2:${(t.ch2_today||0).toFixed(1)} ml</b><div style="font-size:11px;color:#94a3b8;">${sub}</div>`;
    }
  },
  AUTO_DOSE_4CH: {
    name: "Bơm Dose 4 Đầu",
    badge: "Dosing 4CH",
    icon: "🧪",
    apPrefix: "MaccaReef_D4_",
    formatHome(t) {
      const sum = ((t.ch1_today||0)+(t.ch2_today||0)+(t.ch3_today||0)+(t.ch4_today||0)).toFixed(1);
      const tgt = ((t.ch1_daily||0)+(t.ch2_daily||0)+(t.ch3_daily||0)+(t.ch4_daily||0)).toFixed(1);
      const sub = t.cloud_master ? `🔗 Slave (${t.cm_sum || 'Master'})` : `4 Kênh: ${(t.ch1_today||0).toFixed(0)}/${(t.ch2_today||0).toFixed(0)}/${(t.ch3_today||0).toFixed(0)}/${(t.ch4_today||0).toFixed(0)} ml`;
      return { main: sum, unit: `/ ${tgt} ml`, sub };
    },
    formatAdmin(t) {
      const sub = t.cloud_master ? `<span style="color:#34d399;">🔗 Slave (${t.cm_sum || 'Master'})</span>` : `4 kênh hoạt động`;
      return `<b>${(t.ch1_today||0).toFixed(1)} / ${(t.ch2_today||0).toFixed(1)} / ${(t.ch3_today||0).toFixed(1)} / ${(t.ch4_today||0).toFixed(1)} ml</b><div style="font-size:11px;color:#94a3b8;">${sub}</div>`;
    }
  }
};

window.getMaccaModelMeta = function(model) {
  return window.MACCA_CATALOG[model] || {
    name: model || "Thiết bị MaccaReef",
    badge: "IoT Cloud",
    icon: "📡",
    apPrefix: "MaccaReef_",
    formatHome(t) { return { main: "Online", unit: "", sub: t.status || "Thiết bị mới" }; },
    formatAdmin(t) { return `<span style="color:#cbd5e1;">${t.status || "Đang hoạt động"}</span>`; }
  };
};

// Bo giao dien du phong cho bat ky dong may moi nao chua viet file UI rieng
window.MACCA_MODELS.__GENERIC__ = {
  render(mountEl, ctx) {
    mountEl.innerHTML = `
      <div class="card center">
        <div id="gen_status" class="badge badge-on" style="margin-bottom:8px;">Đang đồng bộ Cloud...</div>
        <div style="font-size:13px; color:#94a3b8; margin-bottom:10px;">Giao diện dự phòng cho dòng máy <b>${ctx.model}</b></div>
        <pre id="gen_telemetry" style="text-align:left; background:#0f172a; padding:10px; border-radius:8px; font-size:12px; color:#38bdf8; overflow-x:auto; border:1px solid var(--border);">{}</pre>
      </div>
      <div class="card">
        <div class="section-title">ℹ️ THAO TÁC CƠ BẢN</div>
        <button class="btn btn-ghost" onclick="window._maccaCtx.sendCmd({action:'SHOW_QR'}, 'Đã bật mã QR trên OLED (45s)')">📱 Hiện mã QR lên OLED (45s)</button>
        <button class="btn btn-ghost" onclick="window._maccaCtx.sendCmd({action:'SYNC_TIME', epoch: Math.floor(Date.now()/1000)}, 'Đã gửi lệnh đồng bộ giờ')">🕰️ Đồng bộ giờ từ điện thoại</button>
        <button class="btn btn-ghost" onclick="if(confirm('Khởi động lại thiết bị?')) window._maccaCtx.sendCmd({action:'REBOOT'}, 'Đang khởi động lại...')">🔄 Khởi động lại từ xa</button>
        ${ctx.isAdminSupport ? '' : `<button class="btn btn-red" style="margin-top:12px;" onclick="window._maccaCtx.unlinkDevice()">🗑 Gỡ máy khỏi tài khoản</button>`}
      </div>
    `;
  },
  onTelemetry(d) {
    const st = document.getElementById("gen_status");
    const pre = document.getElementById("gen_telemetry");
    if (st) st.innerText = d.status || "Sẵn sàng";
    if (pre) pre.innerText = JSON.stringify(d, null, 2);
  },
  onInfo() {},
  onConfig() {},
  onHistory() {}
};

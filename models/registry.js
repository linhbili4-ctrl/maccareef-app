// =================================================================
// DANH MUC HE SINH THAI DA DONG MAY - MACCAREEF CLOUD
// Khi co dong may moi, them 1 muc vao MACCA_CATALOG va tao file models/<ten>.js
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
  AUTO_NO3_PO4: {
    name: "Auto NO3 / PO4",
    badge: "Đo Quang Học",
    icon: "🔬",
    apPrefix: "MaccaReef_NP_",
    formatHome(t) {
      const no3 = (typeof t.no3 === "number" && t.no3 >= 0) ? t.no3.toFixed(1) : "--";
      const po4 = (typeof t.po4 === "number" && t.po4 >= 0) ? t.po4.toFixed(2) : "--";
      return { main: `${no3} / ${po4}`, unit: "NO3 · PO4", sub: t.status || "Chưa có dữ liệu" };
    },
    formatAdmin(t) {
      const no3 = (typeof t.no3 === "number" && t.no3 >= 0) ? t.no3.toFixed(1) : "--";
      const po4 = (typeof t.po4 === "number" && t.po4 >= 0) ? t.po4.toFixed(2) : "--";
      return `<b>NO3: ${no3} | PO4: ${po4}</b><div style="font-size:11px;color:#94a3b8;">${t.time || ""}</div>`;
    }
  },
  AUTO_DOSE_4CH: {
    name: "Auto Dose 4 Kênh",
    badge: "Bơm Châm 4CH",
    icon: "🧪",
    apPrefix: "MaccaReef_D4_",
    formatHome(t) {
      const sum = ((t.ch1_today||0)+(t.ch2_today||0)+(t.ch3_today||0)+(t.ch4_today||0)).toFixed(1);
      return { main: sum, unit: "ml/ngày (4 kênh)", sub: t.status || "Đang hoạt động" };
    },
    formatAdmin(t) {
      return `<b>${(t.ch1_today||0).toFixed(1)} / ${(t.ch2_today||0).toFixed(1)} / ${(t.ch3_today||0).toFixed(1)} / ${(t.ch4_today||0).toFixed(1)} ml</b>`;
    }
  },
  AUTO_ROLLER_S3: {
    name: "Lọc Cuộn Tự Động",
    badge: "Fleece Roller",
    icon: "🧻",
    apPrefix: "MaccaReef_RL_",
    formatHome(t) {
      const pct = (typeof t.roll_remain_pct === "number") ? t.roll_remain_pct.toFixed(0) : "--";
      return { main: `${pct}%`, unit: "cuộn bông còn", sub: t.status || "Đang trực phao" };
    },
    formatAdmin(t) {
      const pct = (typeof t.roll_remain_pct === "number") ? t.roll_remain_pct.toFixed(0) + "%" : "---";
      return `<b>Cuộn bông: ${pct}</b><div style="font-size:11px;color:#94a3b8;">Cuộn hôm nay: ${t.motor_runs_today || 0} lần</div>`;
    }
  },
  AUTO_3IN1_CAMGKH: {
    name: "Auto 3-in-1 Ca/Mg/KH",
    badge: "3 trong 1",
    icon: "⚗️",
    apPrefix: "MaccaReef_3in1_",
    formatHome(t) {
      const kh = (typeof t.kh === "number" && t.kh >= 0) ? t.kh.toFixed(2) : "--";
      const ca = (typeof t.ca === "number" && t.ca >= 0) ? t.ca.toFixed(0) : "--";
      const mg = (typeof t.mg === "number" && t.mg >= 0) ? t.mg.toFixed(0) : "--";
      return { main: `${kh} | ${ca} | ${mg}`, unit: "KH·Ca·Mg", sub: t.status || "Sẵn sàng" };
    },
    formatAdmin(t) {
      return `<b>KH:${t.kh ?? "--"} | Ca:${t.ca ?? "--"} | Mg:${t.mg ?? "--"}</b>`;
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
  }
};

window.getMaccaModelMeta = function(model) {
  return window.MACCA_CATALOG[model] || {
    name: model || "Thiết bị MaccaReef",
    badge: "IoT Cloud",
    icon: "📡",
    apPrefix: "MaccaReef_",
    formatHome(t) {
      return { main: "Online", unit: "", sub: t.status || "Thiết bị mới" };
    },
    formatAdmin(t) {
      return `<span style="color:#cbd5e1;">${t.status || "Đang hoạt động"}</span>`;
    }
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

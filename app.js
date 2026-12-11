(function () {
  "use strict";

  const state = {
    category: "All",
    query: "",
    selectedId: null,
    answers: {},
    packet: []
  };

  const els = {};

  function init() {
    els.modal = document.getElementById("welcomeModal");
    els.btnOkModal = document.getElementById("btnDismissModal");
    els.btnOpenAbout = document.getElementById("btnOpenAbout");
    els.searchInput = document.getElementById("searchInput");
    els.piiAlert = document.getElementById("piiAlert");
    els.catStrip = document.getElementById("catStrip");
    els.condGrid = document.getElementById("condGrid");
    els.condCount = document.getElementById("condCount");
    els.triageBox = document.getElementById("triageBox");
    els.packetList = document.getElementById("packetList");
    els.masterDocsWrap = document.getElementById("masterDocsWrap");
    els.masterDocList = document.getElementById("masterDocList");
    els.packetCountBadge = document.getElementById("packetCountBadge");
    els.btnCopyChecklist = document.getElementById("btnCopyChecklist");
    els.btnPrintPacket = document.getElementById("btnPrintPacket");
    els.btnResetPacket = document.getElementById("btnResetPacket");
    els.refTagInput = document.getElementById("refTagInput");
    els.toast = document.getElementById("toast");

    // Welcome Banner — opens every launch; dismisses cleanly on OK
    els.btnOkModal.addEventListener("click", function () {
      els.modal.classList.add("hidden");
      els.searchInput.focus();
    });
    els.btnOpenAbout.addEventListener("click", function () {
      els.modal.classList.remove("hidden");
    });

    // Zero-PII Guardrail on Search & Reference Tag
    els.searchInput.addEventListener("input", function (e) {
      const raw = e.target.value;
      if (containsPotentialPII(raw)) {
        e.target.value = raw.replace(/\d{3}[-.\s]?\d{2}[-.\s]?\d{4}|\b\d{9,10}\b/g, "");
        els.piiAlert.style.display = "block";
      } else {
        els.piiAlert.style.display = "none";
      }
      state.query = e.target.value.trim().toLowerCase();
      renderConditions();
    });

    els.refTagInput.addEventListener("input", function (e) {
      if (containsPotentialPII(e.target.value)) {
        e.target.value = "";
        showToast("Zero-PII Guard: Use anonymous station code only (e.g. RSS-04), never SSN/EDIPI.");
      }
    });

    els.btnCopyChecklist.addEventListener("click", copyApplicantChecklist);
    els.btnPrintPacket.addEventListener("click", function () { window.print(); });
    els.btnResetPacket.addEventListener("click", function () {
      state.packet = [];
      renderPacket();
      showToast("Waiver packet cleared.");
    });

    renderCategories();
    const all = getConditions();
    if (all.length > 0) {
      selectCondition(all[0].id);
    }
    renderConditions();
    renderPacket();
  }

  function containsPotentialPII(str) {
    if (!str) return false;
    return /\b\d{3}[-.\s]?\d{2}[-.\s]?\d{4}\b|\b\d{9,10}\b/.test(str);
  }

  function getConditions() {
    return window.WAIVER_CONDITIONS || [];
  }

  function renderCategories() {
    const cats = window.WAIVER_CATEGORIES || ["All"];
    els.catStrip.innerHTML = "";
    cats.forEach(function (cat) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-chip" + (state.category === cat ? " active" : "");
      btn.textContent = cat;
      btn.addEventListener("click", function () {
        state.category = cat;
        renderCategories();
        renderConditions();
      });
      els.catStrip.appendChild(btn);
    });
  }

  function getFilteredConditions() {
    return getConditions().filter(function (c) {
      const catMatch = state.category === "All" || c.category === state.category;
      if (!catMatch) return false;
      if (!state.query) return true;
      const hay = [
        c.name,
        c.category,
        c.citation,
        c.summary,
        (c.keywords || []).join(" ")
      ].join(" ").toLowerCase();
      return hay.indexOf(state.query) !== -1;
    });
  }

  function renderConditions() {
    const list = getFilteredConditions();
    els.condCount.textContent = list.length + " standard" + (list.length === 1 ? "" : "s") + " shown";
    els.condGrid.innerHTML = "";

    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "packet-empty";
      empty.style.gridColumn = "1 / -1";
      empty.textContent = "No matching DoWI 6130.03 condition found. Try searching by medication (e.g. Adderall, Albuterol), body part (knee, shoulder, vision), or code (6.28).";
      els.condGrid.appendChild(empty);
      return;
    }

    list.forEach(function (c) {
      const card = document.createElement("div");
      card.className = "cond-card" + (state.selectedId === c.id ? " selected" : "");
      card.innerHTML =
        '<div>' +
          '<div class="cond-top">' +
            '<div class="cond-name">' + escapeHtml(c.name) + '</div>' +
            '<span class="cond-cite">' + escapeHtml(c.citation) + '</span>' +
          '</div>' +
          (c.smpgFlag ? '<span class="smpg-tag">Oct 2026 SMPG Update 4</span>' : '') +
        '</div>' +
        '<div class="cond-summary">' + escapeHtml(c.summary) + '</div>';
      card.addEventListener("click", function () {
        selectCondition(c.id);
      });
      els.condGrid.appendChild(card);
    });
  }

  function selectCondition(id) {
    state.selectedId = id;
    const cond = getConditions().find(function (x) { return x.id === id; });
    if (!cond) return;
    if (!state.answers[id]) {
      const initAns = {};
      (cond.questions || []).forEach(function (q) { initAns[q.id] = 0; });
      state.answers[id] = initAns;
    }
    renderConditions();
    renderTriage(cond);
  }

  function renderTriage(cond) {
    const ans = state.answers[cond.id] || {};
    const result = cond.evaluate(ans);
    const statusClass =
      result.status === "pass" ? "verdict-pass" :
      result.status === "wait" ? "verdict-wait" : "verdict-waiver";

    const inPacket = state.packet.some(function (p) { return p.id === cond.id; });

    let qHtml = "";
    (cond.questions || []).forEach(function (q) {
      let optsHtml = "";
      q.opts.forEach(function (optText, idx) {
        const active = ans[q.id] === idx ? " active" : "";
        optsHtml += '<button type="button" class="opt-btn' + active + '" data-qid="' + escapeHtml(q.id) + '" data-idx="' + idx + '">' + escapeHtml(optText) + '</button>';
      });
      qHtml +=
        '<div class="q-row">' +
          '<span class="q-label">' + escapeHtml(q.label) + '</span>' +
          '<div class="q-opts">' + optsHtml + '</div>' +
        '</div>';
    });

    let docsHtml = "";
    (cond.docs || []).forEach(function (d) {
      docsHtml += '<li><span>&#10003;</span><span>' + escapeHtml(d) + '</span></li>';
    });

    els.triageBox.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:12px;">' +
        '<div>' +
          '<div style="font-size:12px;font-weight:700;color:#1E3A8A;text-transform:uppercase;letter-spacing:0.05em;">Active Triage &bull; DoWI 6130.03-V1 Para ' + escapeHtml(cond.citation) + '</div>' +
          '<h3 style="font-size:18px;font-weight:800;color:#0F172A;margin-top:2px;">' + escapeHtml(cond.name) + '</h3>' +
        '</div>' +
        '<button type="button" id="btnAddToPacket" class="btn ' + (inPacket ? 'btn-scarlet' : 'btn-primary') + '">' +
          (inPacket ? 'Update in Waiver Packet' : '+ Add to Applicant Packet') +
        '</button>' +
      '</div>' +
      qHtml +
      '<div class="verdict-banner ' + statusClass + '">' +
        '<div class="verdict-title">' + escapeHtml(result.headline) + '</div>' +
        '<div class="verdict-detail">' + escapeHtml(result.guidance) + '</div>' +
      '</div>' +
      '<div style="margin-top:12px;">' +
        '<div style="font-size:12.5px;font-weight:700;color:#334155;text-transform:uppercase;letter-spacing:0.04em;">Day-1 MedRead / BUMED Required Records</div>' +
        '<ul class="doc-list">' + docsHtml + '</ul>' +
      '</div>';

    els.triageBox.querySelectorAll(".opt-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const qid = btn.getAttribute("data-qid");
        const idx = parseInt(btn.getAttribute("data-idx"), 10);
        state.answers[cond.id][qid] = idx;
        renderTriage(cond);
      });
    });

    document.getElementById("btnAddToPacket").addEventListener("click", function () {
      upsertPacketItem(cond, result);
    });
  }

  function upsertPacketItem(cond, result) {
    const entry = {
      id: cond.id,
      name: cond.name,
      citation: cond.citation,
      status: result.status,
      headline: result.headline,
      guidance: result.guidance,
      docs: (cond.docs || []).slice()
    };
    const idx = state.packet.findIndex(function (p) { return p.id === cond.id; });
    if (idx >= 0) {
      state.packet[idx] = entry;
      showToast("Updated " + cond.name + " in packet.");
    } else {
      state.packet.push(entry);
      showToast("Added " + cond.name + " to packet.");
    }
    renderTriage(cond);
    renderPacket();
  }

  function renderPacket() {
    els.packetCountBadge.textContent = state.packet.length + " item" + (state.packet.length === 1 ? "" : "s");
    els.packetList.innerHTML = "";

    if (state.packet.length === 0) {
      els.packetList.innerHTML =
        '<div class="packet-empty">' +
          '<strong>No conditions added yet.</strong><br>' +
          'Triage a medical history item on the left and click <em>+ Add to Applicant Packet</em> to build a consolidated Day-1 parent/applicant document checklist.' +
        '</div>';
      els.masterDocsWrap.style.display = "none";
      return;
    }

    const masterSet = [];
    state.packet.forEach(function (item) {
      const badgeColor =
        item.status === "pass" ? "background:#ECFDF5;color:#065F46;border:1px solid #A7F3D0;" :
        item.status === "wait" ? "background:#FFFBEB;color:#92400E;border:1px solid #FDE68A;" :
        "background:#FEF2F2;color:#991B1B;border:1px solid #FECACA;";

      const div = document.createElement("div");
      div.className = "packet-item";
      div.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
          '<div>' +
            '<span style="font-size:11px;font-weight:700;padding:2px 7px;border-radius:6px;' + badgeColor + '">Para ' + escapeHtml(item.citation) + '</span> ' +
            '<strong style="font-size:14px;color:#0F172A;">' + escapeHtml(item.name) + '</strong>' +
          '</div>' +
          '<button type="button" class="btn btn-sm no-print" data-remove="' + escapeHtml(item.id) + '" style="padding:2px 8px;font-size:11.5px;">Remove</button>' +
        '</div>' +
        '<div style="font-size:12.5px;font-weight:700;margin-top:6px;color:#1E293B;">' + escapeHtml(item.headline) + '</div>' +
        '<div style="font-size:12px;color:#475569;margin-top:2px;">' + escapeHtml(item.guidance) + '</div>';
      els.packetList.appendChild(div);

      item.docs.forEach(function (d) {
        if (masterSet.indexOf(d) === -1) masterSet.push(d);
      });
    });

    els.packetList.querySelectorAll("[data-remove]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const rmId = btn.getAttribute("data-remove");
        state.packet = state.packet.filter(function (p) { return p.id !== rmId; });
        renderPacket();
        const curr = getConditions().find(function (c) { return c.id === state.selectedId; });
        if (curr) renderTriage(curr);
      });
    });

    els.masterDocsWrap.style.display = "block";
    els.masterDocList.innerHTML = "";
    masterSet.forEach(function (doc) {
      const li = document.createElement("li");
      li.innerHTML = '<span>&#9744;</span><span>' + escapeHtml(doc) + '</span>';
      els.masterDocList.appendChild(li);
    });
  }

  function copyApplicantChecklist() {
    if (state.packet.length === 0) {
      showToast("Add at least one triaged condition before copying.");
      return;
    }
    const tag = (els.refTagInput.value || "").trim();
    const docs = [];
    state.packet.forEach(function (item) {
      item.docs.forEach(function (d) {
        if (docs.indexOf(d) === -1) docs.push(d);
      });
    });

    const lines = [
      "USMC MEPS MEDICAL PRE-FLIGHT RECORD CHECKLIST" + (tag ? " [Ref: " + tag + "]" : ""),
      "Authority: DoWI 6130.03-V1 (Chg 7, Oct 2026) | Zero-PII Handout",
      "------------------------------------------------------------",
      "To prevent MHS GENESIS processing delays at MEPS, please gather clean copies of the following medical/pharmacy records:"
    ];
    docs.forEach(function (d, i) {
      lines.push((i + 1) + ". [ ] " + d);
    });
    lines.push("------------------------------------------------------------");
    lines.push("Note: Do NOT text SSNs or photos of medical records over unencrypted SMS. Bring physical copies or deliver directly to your Marine Recruiter.");

    const text = lines.join("\n");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast("Checklist copied — ready to paste into text or email.");
      });
    } else {
      showToast("Clipboard unavailable in this view; use Print / Save PDF.");
    }
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.style.display = "block";
    clearTimeout(els.toast._t);
    els.toast._t = setTimeout(function () {
      els.toast.style.display = "none";
    }, 2800);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  document.addEventListener("DOMContentLoaded", init);
})();

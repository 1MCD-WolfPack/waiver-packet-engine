(function () {
  "use strict";

  const state = {
    category: "All",
    query: "",
    selectedId: null,
    answers: {},
    packet: [],
    lockedScrollY: 0,
    returnFocusEl: null
  };

  const els = {};

  function init() {
    els.modal = document.getElementById("welcomeModal");
    els.welcomeBody = document.getElementById("welcomeBody");
    els.btnOkModal = document.getElementById("btnDismissModal");
    els.btnOpenAbout = document.getElementById("btnOpenAbout");
    els.appMainHeading = document.getElementById("appMainHeading");

    els.confirmModal = document.getElementById("confirmClearModal");
    els.btnCancelClear = document.getElementById("btnCancelClear");
    els.btnConfirmClear = document.getElementById("btnConfirmClear");

    els.searchForm = document.getElementById("searchForm");
    els.searchInput = document.getElementById("searchInput");
    els.btnClearSearch = document.getElementById("btnClearSearch");
    els.piiAlert = document.getElementById("piiAlert");
    els.catStrip = document.getElementById("catStrip");
    els.condGrid = document.getElementById("condGrid");
    els.condCount = document.getElementById("condCount");
    els.triageBox = document.getElementById("triageBox");

    els.packetSection = document.getElementById("packetSection");
    els.packetList = document.getElementById("packetList");
    els.masterDocsWrap = document.getElementById("masterDocsWrap");
    els.masterDocList = document.getElementById("masterDocList");
    els.packetCountBadge = document.getElementById("packetCountBadge");
    els.btnCopyChecklist = document.getElementById("btnCopyChecklist");
    els.btnPrintPacket = document.getElementById("btnPrintPacket");
    els.btnResetPacket = document.getElementById("btnResetPacket");
    els.refTagInput = document.getElementById("refTagInput");

    els.mobileStickyBar = document.getElementById("mobileStickyBar");
    els.btnMobileViewPacket = document.getElementById("btnMobileViewPacket");
    els.mobilePacketCount = document.getElementById("mobilePacketCount");
    els.btnMobilePrimaryAction = document.getElementById("btnMobilePrimaryAction");
    els.toast = document.getElementById("toast");

    // Lock background scroll immediately while startup modal is open
    lockBodyScroll(els.appMainHeading);

    els.btnOkModal.addEventListener("click", function () {
      closeModal(els.modal);
    });
    els.btnOpenAbout.addEventListener("click", function () {
      openModal(els.modal, els.btnOkModal, els.btnOpenAbout);
    });
    els.modal.addEventListener("click", function (e) {
      if (e.target === els.modal) closeModal(els.modal);
    });

    // Clear Packet Confirmation Dialog
    els.btnCancelClear.addEventListener("click", function () {
      closeModal(els.confirmModal);
    });
    els.btnConfirmClear.addEventListener("click", function () {
      state.packet = [];
      closeModal(els.confirmModal);
      renderConditions();
      const curr = getSelectedCondition();
      if (curr) renderTriage(curr);
      renderPacket();
      showToast("Waiver packet cleared.");
    });
    els.confirmModal.addEventListener("click", function (e) {
      if (e.target === els.confirmModal) closeModal(els.confirmModal);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (!els.confirmModal.classList.contains("hidden")) {
          closeModal(els.confirmModal);
        } else if (!els.modal.classList.contains("hidden")) {
          closeModal(els.modal);
        }
      }
    });

    // Search & Zero-PII Guardrail
    els.searchForm.addEventListener("submit", function (e) {
      e.preventDefault();
      els.searchInput.blur();
    });

    els.searchInput.addEventListener("input", function (e) {
      const raw = e.target.value;
      if (containsPotentialPII(raw)) {
        e.target.value = raw.replace(/\d{3}[-.\s]?\d{2}[-.\s]?\d{4}|\b\d{9,10}\b/g, "");
        els.piiAlert.style.display = "block";
      } else {
        els.piiAlert.style.display = "none";
      }
      state.query = e.target.value.trim().toLowerCase();
      els.btnClearSearch.classList.toggle("hidden", e.target.value.length === 0);
      renderConditions();
    });

    els.btnClearSearch.addEventListener("click", function () {
      els.searchInput.value = "";
      state.query = "";
      els.piiAlert.style.display = "none";
      els.btnClearSearch.classList.add("hidden");
      renderConditions();
      els.searchInput.focus();
    });

    els.refTagInput.addEventListener("input", function (e) {
      if (containsPotentialPII(e.target.value)) {
        e.target.value = "";
        showToast("Zero-PII Guard: Use anonymous station code only (e.g. RSS-04), never SSN/EDIPI.");
      }
    });

    // Hide fixed bottom bar while typing on mobile software keyboards
    [els.searchInput, els.refTagInput].forEach(function (inp) {
      inp.addEventListener("focus", function () {
        if (window.innerWidth < 1024) document.body.classList.add("keyboard-open");
      });
      inp.addEventListener("blur", function () {
        document.body.classList.remove("keyboard-open");
      });
    });

    els.btnCopyChecklist.addEventListener("click", copyApplicantChecklist);
    els.btnPrintPacket.addEventListener("click", function () { window.print(); });
    els.btnResetPacket.addEventListener("click", function () {
      if (state.packet.length === 0) {
        showToast("Packet is already empty.");
        return;
      }
      openModal(els.confirmModal, els.btnCancelClear, els.btnResetPacket);
    });

    // Mobile Sticky Bottom Workflow Actions
    els.btnMobileViewPacket.addEventListener("click", function () {
      els.packetSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    els.btnMobilePrimaryAction.addEventListener("click", handleMobilePrimaryAction);

    renderCategories();
    const all = getConditions();
    if (all.length > 0) {
      selectCondition(all[0].id, false);
    }
    renderConditions();
    renderPacket();
  }

  function lockBodyScroll(fallbackReturnEl) {
    if (!document.body.classList.contains("modal-open")) {
      state.lockedScrollY = window.scrollY || window.pageYOffset || 0;
      document.body.style.top = "-" + state.lockedScrollY + "px";
      document.body.classList.add("modal-open");
    }
    if (fallbackReturnEl) state.returnFocusEl = fallbackReturnEl;
  }

  function openModal(modalEl, focusTarget, triggerEl) {
    lockBodyScroll(triggerEl || els.appMainHeading);
    modalEl.classList.remove("hidden");
    if (modalEl === els.modal && els.welcomeBody) {
      els.welcomeBody.scrollTop = 0;
    }
    if (focusTarget) {
      setTimeout(function () { focusTarget.focus({ preventScroll: true }); }, 20);
    }
  }

  function closeModal(modalEl) {
    modalEl.classList.add("hidden");
    const anyStillOpen =
      !els.modal.classList.contains("hidden") ||
      !els.confirmModal.classList.contains("hidden");
    if (!anyStillOpen && document.body.classList.contains("modal-open")) {
      document.body.classList.remove("modal-open");
      document.body.style.top = "";
      window.scrollTo(0, state.lockedScrollY || 0);
      const target = state.returnFocusEl || els.appMainHeading;
      if (target && typeof target.focus === "function") {
        target.focus({ preventScroll: true });
      }
    }
  }

  function containsPotentialPII(text) {
    if (!text) return false;
    return /\d{3}[-.\s]?\d{2}[-.\s]?\d{4}|\b\d{9,10}\b/.test(text);
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getConditions() {
    return Array.isArray(window.WAIVER_CONDITIONS) ? window.WAIVER_CONDITIONS : [];
  }

  function getSelectedCondition() {
    const all = getConditions();
    for (let i = 0; i < all.length; i++) {
      if (all[i].id === state.selectedId) return all[i];
    }
    return null;
  }

  function ensureAnswers(cond) {
    if (!state.answers[cond.id]) {
      const obj = {};
      (cond.questions || []).forEach(function (q) {
        obj[q.id] = 0;
      });
      state.answers[cond.id] = obj;
    }
    return state.answers[cond.id];
  }

  function isPacketDirtyFor(cond) {
    if (!cond) return false;
    const existing = state.packet.find(function (p) { return p.id === cond.id; });
    if (!existing) return false;
    const verdict = cond.evaluate(ensureAnswers(cond));
    return existing.headline !== verdict.headline || existing.status !== verdict.status;
  }

  function renderCategories() {
    const cats = Array.isArray(window.WAIVER_CATEGORIES) ? window.WAIVER_CATEGORIES : ["All"];
    els.catStrip.innerHTML = cats.map(function (cat) {
      const active = state.category === cat;
      return '<button type="button" class="cat-chip' + (active ? ' active' : '') + '" data-cat="' + esc(cat) + '" aria-pressed="' + active + '">' + esc(cat) + '</button>';
    }).join("");

    Array.prototype.forEach.call(els.catStrip.querySelectorAll(".cat-chip"), function (btn) {
      btn.addEventListener("click", function () {
        state.category = btn.getAttribute("data-cat") || "All";
        renderCategories();
        renderConditions();
        const activeBtn = els.catStrip.querySelector(".cat-chip.active");
        if (activeBtn && typeof activeBtn.scrollIntoView === "function") {
          activeBtn.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
        }
      });
    });
  }

  function getFilteredConditions() {
    const q = state.query;
    return getConditions().filter(function (c) {
      const catMatch = state.category === "All" || c.category === state.category;
      if (!catMatch) return false;
      if (!q) return true;
      const hay = [
        c.name,
        c.category,
        c.citation,
        c.summary,
        (c.keywords || []).join(" ")
      ].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function renderConditions() {
    const all = getConditions();
    const filtered = getFilteredConditions();
    els.condCount.textContent = filtered.length + " of " + all.length + " standards";

    if (filtered.length === 0) {
      els.condGrid.innerHTML =
        '<div class="packet-empty">' +
          '<p>No medical standards matched <strong>' + esc(els.searchInput.value || state.category) + '</strong>.</p>' +
          '<div style="margin-top:10px;"><button type="button" id="btnResetFilters" class="btn">Reset Search &amp; Category</button></div>' +
        '</div>';
      const resetBtn = document.getElementById("btnResetFilters");
      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          els.searchInput.value = "";
          state.query = "";
          state.category = "All";
          els.btnClearSearch.classList.add("hidden");
          renderCategories();
          renderConditions();
        });
      }
      return;
    }

    els.condGrid.innerHTML = filtered.map(function (c) {
      const isSelected = c.id === state.selectedId;
      const inPacket = state.packet.some(function (p) { return p.id === c.id; });
      return (
        '<button type="button" class="cond-card' + (isSelected ? ' selected' : '') + '" data-cond-id="' + esc(c.id) + '" role="listitem" aria-pressed="' + isSelected + '">' +
          '<div>' +
            '<div class="cond-top">' +
              '<span class="cond-name">' + esc(c.name) + '</span>' +
              '<span class="cond-badges">' +
                (inPacket ? '<span class="cond-in-packet-pill">In Packet</span>' : '') +
                '<span class="cond-cite">DoWI ' + esc(c.citation) + '</span>' +
              '</span>' +
            '</div>' +
            (c.smpgFlag ? '<span class="smpg-tag">Oct 2026 SMPG Update 4</span>' : '') +
          '</div>' +
          '<span class="cond-summary">' + esc(c.summary) + '</span>' +
        '</button>'
      );
    }).join("");

    Array.prototype.forEach.call(els.condGrid.querySelectorAll(".cond-card"), function (card) {
      card.addEventListener("click", function () {
        const id = card.getAttribute("data-cond-id");
        selectCondition(id, true);
      });
    });
  }

  function selectCondition(id, scrollOnMobile) {
    state.selectedId = id;
    const cond = getSelectedCondition();
    if (!cond) return;
    ensureAnswers(cond);
    renderConditions();
    renderTriage(cond);
    updateMobileBar();
    if (scrollOnMobile && window.innerWidth < 1024) {
      els.triageBox.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function renderTriage(cond) {
    if (!cond) {
      els.triageBox.innerHTML = "";
      return;
    }
    const ans = ensureAnswers(cond);
    const verdict = cond.evaluate(ans);
    const inPacket = state.packet.some(function (p) { return p.id === cond.id; });
    const dirty = isPacketDirtyFor(cond);

    let btnLabel = "+ Add to Applicant Packet";
    if (inPacket && dirty) btnLabel = "Update Packet Decision";
    else if (inPacket) btnLabel = "Saved in Packet (Update)";

    const qHtml = (cond.questions || []).map(function (q) {
      const optsHtml = (q.opts || []).map(function (optText, idx) {
        const isActive = ans[q.id] === idx;
        return '<button type="button" class="opt-btn' + (isActive ? ' active' : '') + '" data-qid="' + esc(q.id) + '" data-oidx="' + idx + '" aria-pressed="' + isActive + '">' + esc(optText) + '</button>';
      }).join("");
      return (
        '<div class="q-row">' +
          '<span class="q-label">' + esc(q.label) + '</span>' +
          '<div class="q-opts" role="group" aria-label="' + esc(q.label) + '">' + optsHtml + '</div>' +
        '</div>'
      );
    }).join("");

    const docsHtml = (cond.docs || []).map(function (d) {
      return '<li><span class="doc-check-glyph" aria-hidden="true">&#9744;</span><span>' + esc(d) + '</span></li>';
    }).join("");

    const statusClass = verdict.status === "pass" ? "verdict-pass" : (verdict.status === "wait" ? "verdict-wait" : "verdict-waiver");

    els.triageBox.innerHTML =
      '<div class="triage-head">' +
        '<div>' +
          '<div class="triage-eyebrow">DoWI 6130.03-V1 Para ' + esc(cond.citation) + (cond.smpgFlag ? ' &bull; Oct 2026 SMPG Update 4' : '') + '</div>' +
          '<h3 class="triage-title">' + esc(cond.name) + '</h3>' +
        '</div>' +
        '<button type="button" id="btnAddCurrentToPacket" class="btn btn-primary triage-add-btn">' + esc(btnLabel) + '</button>' +
      '</div>' +
      qHtml +
      '<div class="verdict-banner ' + statusClass + '" role="region" aria-label="Triage determination">' +
        '<div class="verdict-title">' + esc(verdict.headline) + '</div>' +
        '<div class="verdict-detail">' + esc(verdict.guidance) + '</div>' +
      '</div>' +
      '<div class="triage-docs-section">' +
        '<h4 class="sub-heading">Required Day-1 Records for This Condition</h4>' +
        '<ul class="doc-list">' + docsHtml + '</ul>' +
      '</div>';

    Array.prototype.forEach.call(els.triageBox.querySelectorAll(".opt-btn"), function (btn) {
      btn.addEventListener("click", function () {
        const qid = btn.getAttribute("data-qid");
        const oidx = parseInt(btn.getAttribute("data-oidx"), 10) || 0;
        state.answers[cond.id][qid] = oidx;
        renderTriage(cond);
        updateMobileBar();
      });
    });

    const addBtn = document.getElementById("btnAddCurrentToPacket");
    if (addBtn) {
      addBtn.addEventListener("click", function () {
        upsertPacketCondition(cond);
      });
    }
  }

  function upsertPacketCondition(cond) {
    if (!cond) return;
    const ans = ensureAnswers(cond);
    const verdict = cond.evaluate(ans);
    const entry = {
      id: cond.id,
      name: cond.name,
      citation: cond.citation,
      smpgFlag: !!cond.smpgFlag,
      status: verdict.status,
      headline: verdict.headline,
      guidance: verdict.guidance,
      docs: (cond.docs || []).slice()
    };
    const existingIdx = state.packet.findIndex(function (p) { return p.id === cond.id; });
    if (existingIdx !== -1) {
      state.packet[existingIdx] = entry;
      showToast("Updated in Day-1 Packet: " + cond.name);
    } else {
      state.packet.push(entry);
      showToast("Added to Day-1 Packet: " + cond.name);
    }
    renderConditions();
    renderTriage(cond);
    renderPacket();
  }

  function getDeduplicatedDocs() {
    const seen = {};
    const list = [];
    state.packet.forEach(function (item) {
      (item.docs || []).forEach(function (doc) {
        const key = doc.trim().toLowerCase();
        if (!seen[key]) {
          seen[key] = true;
          list.push(doc.trim());
        }
      });
    });
    return list;
  }

  function renderPacket() {
    const count = state.packet.length;
    els.packetCountBadge.textContent = count + (count === 1 ? " item" : " items");
    els.mobilePacketCount.textContent = String(count);
    updateMobileBar();

    if (count === 0) {
      els.packetList.innerHTML =
        '<div class="packet-empty">' +
          'No conditions added yet. Select a medical history item or medication and tap <strong>+ Add to Applicant Packet</strong> to assemble a deduplicated Day-1 record checklist.' +
        '</div>';
      els.masterDocsWrap.classList.add("hidden");
      els.masterDocList.innerHTML = "";
      return;
    }

    els.packetList.innerHTML = state.packet.map(function (item) {
      const badgeTone = item.status === "pass" ? "verdict-pass" : (item.status === "wait" ? "verdict-wait" : "verdict-waiver");
      return (
        '<div class="packet-item">' +
          '<div class="packet-item-top">' +
            '<div class="packet-item-title-wrap">' +
              '<span class="packet-cite-badge ' + badgeTone + '">DoWI ' + esc(item.citation) + '</span>' +
              '<div class="packet-item-name">' + esc(item.name) + '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-danger-outline packet-remove-btn no-print" data-remove-id="' + esc(item.id) + '" aria-label="Remove ' + esc(item.name) + '">Remove</button>' +
          '</div>' +
          '<div class="packet-item-headline">' + esc(item.headline) + '</div>' +
          '<div class="packet-item-guidance">' + esc(item.guidance) + '</div>' +
        '</div>'
      );
    }).join("");

    Array.prototype.forEach.call(els.packetList.querySelectorAll(".packet-remove-btn"), function (btn) {
      btn.addEventListener("click", function () {
        const remId = btn.getAttribute("data-remove-id");
        state.packet = state.packet.filter(function (p) { return p.id !== remId; });
        renderConditions();
        const curr = getSelectedCondition();
        if (curr) renderTriage(curr);
        renderPacket();
        showToast("Removed item from packet.");
      });
    });

    const masterDocs = getDeduplicatedDocs();
    els.masterDocsWrap.classList.remove("hidden");
    els.masterDocList.innerHTML = masterDocs.map(function (d) {
      return '<li><span class="doc-check-glyph" aria-hidden="true">&#9744;</span><span>' + esc(d) + '</span></li>';
    }).join("");
  }

  function updateMobileBar() {
    if (!els.btnMobilePrimaryAction) return;
    const cond = getSelectedCondition();
    if (!cond) {
      els.btnMobilePrimaryAction.textContent = "Select a Condition";
      return;
    }
    const inPacket = state.packet.some(function (p) { return p.id === cond.id; });
    const dirty = isPacketDirtyFor(cond);
    if (!inPacket) {
      els.btnMobilePrimaryAction.textContent = "+ Add Selected to Packet";
    } else if (dirty) {
      els.btnMobilePrimaryAction.textContent = "Update Packet Decision";
    } else {
      els.btnMobilePrimaryAction.textContent = "Copy SMS Checklist (" + state.packet.length + ")";
    }
  }

  function handleMobilePrimaryAction() {
    const cond = getSelectedCondition();
    if (!cond) {
      showToast("Select a condition above first.");
      return;
    }
    const inPacket = state.packet.some(function (p) { return p.id === cond.id; });
    const dirty = isPacketDirtyFor(cond);
    if (!inPacket || dirty) {
      upsertPacketCondition(cond);
    } else {
      copyApplicantChecklist();
    }
  }

  function buildChecklistText() {
    const tag = (els.refTagInput.value || "").trim();
    const masterDocs = getDeduplicatedDocs();
    const lines = [];
    lines.push("USMC 1MCD MEPS PRE-FLIGHT RECORD CHECKLIST");
    if (tag) lines.push("Station Ref: " + tag + " (Zero-PII)");
    lines.push("Authority: DoWI 6130.03-V1 Chg 7 & Oct 2026 SMPG");
    lines.push("----------------------------------------");
    lines.push("Reviewed Items:");
    state.packet.forEach(function (item, idx) {
      lines.push((idx + 1) + ". " + item.name + " (DoWI " + item.citation + ") -> " + item.headline);
    });
    lines.push("");
    lines.push("REQUIRED RECORDS TO GATHER BEFORE MEPS MEDREAD:");
    masterDocs.forEach(function (doc, idx) {
      lines.push("[ ] " + (idx + 1) + ". " + doc);
    });
    lines.push("");
    lines.push("NOTE: Bring complete provider/pharmacy records above to your recruiter. Do NOT text SSNs or medical images over unencrypted SMS.");
    return lines.join("\n");
  }

  function copyApplicantChecklist() {
    if (state.packet.length === 0) {
      showToast("Add at least one condition to the packet before copying.");
      return;
    }
    const text = buildChecklistText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast("Applicant SMS / Email checklist copied to clipboard.");
      }).catch(function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("Applicant checklist copied to clipboard.");
    } catch (err) {
      showToast("Copy unavailable in this browser; use Print / Save PDF.");
    }
    document.body.removeChild(ta);
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.style.display = "block";
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.style.display = "none";
    }, 3100);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

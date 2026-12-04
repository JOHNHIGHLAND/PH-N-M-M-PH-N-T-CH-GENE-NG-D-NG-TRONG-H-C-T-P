RMA.UI = {
  init() {
    document.querySelectorAll(".tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach((x) => x.classList.remove("active"));
        document.querySelectorAll(".tab-panel").forEach((x) => x.classList.remove("active"));

        btn.classList.add("active");
        document.querySelector(`[data-panel="${btn.dataset.tab}"]`)?.classList.add("active");
      });
    });
  },

  setMetrics(d) {
    const items = [
      ["Nucleotide", d.length, "cyan"],
      ["GC%", d.gcPercent + "%", "green"],
      ["AT%", d.atPercent + "%", "yellow"],
      ["H-bonds", d.hBonds, "red"],
      ["Chiều dài", d.physicalLengthNm + " nm", "cyan"],
      ["A / T / G / C", `${d.counts.A}/${d.counts.T}/${d.counts.G}/${d.counts.C}`, "green"]
    ];

    RMA.utils.$("metrics").innerHTML = items
      .map(
        (x) => `
          <div class="metric">
            <div class="value ${x[2]}">${x[1]}</div>
            <div class="label">${x[0]}</div>
          </div>
        `
      )
      .join("");

    RMA.utils.$("strandInputPreview").textContent = d.sequence || "—";
    RMA.utils.$("strandComplementPreview").textContent = d.sequence
      ? RMA.DNA.complement(d.sequence)
      : "—";
  },

  warning(message) {
    const el = RMA.utils.$("sequenceWarning");
    el.textContent = message;
    el.classList.toggle("hidden", !message);
  },

  solver(lines) {
    RMA.utils.$("solverSteps").innerHTML = lines
      .map((line) => `<li>${RMA.utils.escapeHTML(line)}</li>`)
      .join("");
  },

  status(html) {
    RMA.utils.$("systemStatus").innerHTML = html;
  },

  professor(html) {
    RMA.utils.$("professorExplain").innerHTML = html;
  },

  toast(message, type = "ok") {
    let box = document.getElementById("rmaToast");
    if (!box) {
      box = document.createElement("div");
      box.id = "rmaToast";
      box.className = "toast";
      document.body.appendChild(box);
    }

    box.textContent = message;
    box.dataset.type = type;
    box.classList.add("show");

    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => box.classList.remove("show"), 2200);
  }
};

RMA.Experiments = {
  analyzeDNA(app) {
    const data = RMA.DNA.analyze(app.getDNA());

    RMA.UI.setMetrics(data);
    RMA.UI.professor(RMA.Professor.dna(data));
    RMA.UI.solver(RMA.Solver.dna(data));
    RMA.UI.status(`
      <b>ONLINE</b><br>
      DNA length: ${data.length} nt<br>
      GC: ${data.gcPercent}%<br>
      H-bonds: ${data.hBonds}<br>
      Model length: ${data.physicalLengthNm} nm<br>
      Renderer: Canvas 3D projection
    `);

    app.renderer.setSequence(data.sequence);
  },

  transcribe(app) {
    const dna = app.getDNA();
    const type = RMA.utils.$("strandType").value;
    const rna = RMA.Transcription.run(dna, type);

    RMA.utils.$("mrnaOutput").textContent = rna || "—";

    RMA.UI.professor(`
      <div class="concept">Phiên mã</div>
      <p>${RMA.Transcription.explain(type)}</p>
      <div class="formula">DNA → pre-mRNA/mRNA: ${rna || "—"}</div>
    `);

    RMA.UI.solver([
      `Bước 1 — Chọn ${type === "coding" ? "mạch mã hóa" : "mạch khuôn"}.`,
      "Bước 2 — Áp dụng quy tắc nucleotide để tạo mRNA 5'→3'.",
      `Bước 3 — mRNA thu được: ${rna || "rỗng"}.`
    ]);
  },

  translate(app) {
    let rna = RMA.utils.$("mrnaOutput").textContent.trim();
    if (!rna || rna === "—") {
      rna = RMA.Transcription.run(app.getDNA(), RMA.utils.$("strandType").value);
    }

    const frame = Number(RMA.utils.$("readingFrame").value);
    const result = RMA.Translation.translate(rna, frame);

    RMA.utils.$("codonOutput").innerHTML = result.codons
      .map((c) => {
        const cls = c === "AUG" ? "start" : RMA.CONFIG.stopCodons.includes(c) ? "stop" : "";
        return `<span class="codon ${cls}">${c}</span>`;
      })
      .join(" ");

    RMA.utils.$("aminoOutput").innerHTML = result.aminoAcids.length
      ? result.aminoAcids.map((a) => `<span class="aa-chip">${a[0]}</span>`).join("")
      : "—";

    RMA.utils.$("translationSummary").innerHTML = result.started
      ? `
          <strong>${result.count} amino acid</strong><br>
          AUG: codon ${result.startIndex + 1}<br>
          ${
            result.complete
              ? `STOP: ${result.stopCodon} (không tính vào amino acid)`
              : "Không có STOP → peptide chưa hoàn chỉnh."
          }
        `
      : `
          <strong>Chưa dịch mã</strong><br>
          Không tìm thấy AUG trong khung đọc +${frame + 1}.
        `;

    RMA.UI.professor(RMA.Professor.translation(result));
    RMA.UI.solver(RMA.Solver.translation(result));
  },

  mutation(app) {
    const comp = RMA.Mutation.compare(
      RMA.utils.$("referenceInput").value,
      RMA.utils.$("mutantInput").value
    );
    const effect = RMA.Mutation.proteinEffect(comp.reference, comp.mutant, 0);

    const p = comp.positions
      .map((x) => {
        if (comp.type === "insertion") {
          return `Vị trí ${x.position}: CHÈN ${x.mutant} · codon ${x.codonIndex} · nucleotide ${x.nucleotideInCodon}`;
        }
        if (comp.type === "deletion") {
          return `Vị trí ${x.position}: XÓA ${x.reference} · codon ${x.codonIndex} · nucleotide ${x.nucleotideInCodon}`;
        }
        return `Vị trí ${x.position}: ${x.reference} → ${x.mutant} · codon ${x.codonIndex} · nucleotide ${x.nucleotideInCodon}`;
      })
      .join("<br>");

    RMA.utils.$("mutationOutput").innerHTML = `
      <strong>${comp.type.toUpperCase()}</strong><br>
      ${p || comp.description}<br><br>
      <b>Frameshift:</b> ${comp.frameshift ? "Có" : "Không"}<br>
      <b>Protein:</b> ${effect.label}
    `;

    this.renderChat(comp, effect);
    RMA.UI.professor(RMA.Professor.mutation(comp, effect));
    RMA.UI.solver(RMA.Solver.mutation(comp, effect));
  },

  renderChat(comp, effect) {
    const box = RMA.utils.$("mutationChat");
    if (!box) return;

    const ref = comp.reference || "";
    const mut = comp.mutant || "";
    const first = comp.positions[0];
    const frame = 0;

    const refMrna = RMA.Transcription.run(ref, "coding");
    const mutMrna = RMA.Transcription.run(mut, "coding");
    const refTranslation = RMA.Translation.translate(refMrna, frame);
    const mutTranslation = RMA.Translation.translate(mutMrna, frame);

    const refCodons = RMA.utils.chunk(refMrna, 3).filter((x) => x.length === 3);
    const mutCodons = RMA.utils.chunk(mutMrna, 3).filter((x) => x.length === 3);
    const codonRows = [];
    const maxCodons = Math.max(refCodons.length, mutCodons.length);

    for (let i = 0; i < maxCodons; i++) {
      const a = refCodons[i] || "";
      const b = mutCodons[i] || "";
      const changed = a !== b;

      if (!a || !b) {
        const shown = a || b;
        const note = !a ? "CHÈN" : "XÓA";
        codonRows.push(`
          <div class="analysis-row ${changed ? "changed-row" : ""} indel-row">
            <span>${i + 1}</span>
            <code class="compact-seq">${shown}</code>
            <span></span>
            <code class="compact-seq">${shown}</code>
            <b class="changed-mark indel-mark">${note}</b>
          </div>
        `);
      } else {
        const note = changed ? "ĐỔI" : "GIỮ";
        codonRows.push(`
          <div class="analysis-row ${changed ? "changed-row" : ""}">
            <span>${i + 1}</span>
            <code class="compact-seq">${a}</code>
            <span>→</span>
            <code class="compact-seq">${b}</code>
            <b class="changed-mark">${note}</b>
          </div>
        `);
      }
    }

    const continuousMutationBlock =
      comp.type === "insertion" || comp.type === "deletion"
        ? `
            <div class="continuous-mutation">
              <div class="continuous-title">Chuỗi sau đột biến — liên tục, không có ký hiệu khoảng trống</div>
              <div><span class="seq-label">Gốc</span><code>${RMA.utils.escapeHTML(ref)}</code></div>
              <div><span class="seq-label">Sau đột biến</span><code>${RMA.utils.escapeHTML(mut)}</code></div>
              <div class="mutation-continuity good">✓ Không dùng dấu "-", khoảng trắng hoặc ô rỗng để biểu diễn indel. Nucleotide được nối trực tiếp.</div>
            </div>
          `
        : "";

    const refAA = refTranslation.aminoAcids.map((x) => x[0]).join(" – ") || "—";
    const mutAA = mutTranslation.aminoAcids.map((x) => x[0]).join(" – ") || "—";

    const positionText = first
      ? `Vị trí nucleotide ${first.position}, codon số ${first.codonIndex}, nucleotide thứ ${first.nucleotideInCodon} trong codon.`
      : "Không có vị trí khác biệt.";

    let mutationType = "Không có đột biến";
    if (comp.type === "substitution") mutationType = `Thay thế ${comp.positions.length} nucleotide`;
    if (comp.type === "insertion") mutationType = `Chèn ${comp.indelLength} nucleotide`;
    if (comp.type === "deletion") mutationType = `Xóa ${comp.indelLength} nucleotide`;
    if (comp.type === "complex") mutationType = "Nhiều thay đổi phức tạp";

    const frameshiftText =
      comp.type === "substitution"
        ? "Không phải frameshift vì đây là đột biến thay thế."
        : comp.type === "complex"
        ? "Có nhiều vùng thay đổi; không nên kết luận frameshift chỉ từ chênh lệch tổng chiều dài."
        : comp.frameshift
        ? `Có frameshift: độ dài indel = ${comp.indelLength}, không chia hết cho 3 nên khung đọc từ vị trí đó có thể bị lệch.`
        : `Không frameshift: độ dài indel = ${comp.indelLength}, chia hết cho 3 nên khung đọc được giữ.`;

    const startStopText = (r) => {
      if (!r.started) return "Không tìm thấy AUG trong khung đọc +1.";
      if (!r.complete) return `Có AUG ở codon ${r.startIndex + 1} nhưng chưa gặp STOP trong đoạn được cung cấp.`;
      return `AUG ở codon ${r.startIndex + 1}; STOP ${r.stopCodon} ở codon ${r.stopIndex + 1}.`;
    };

    box.innerHTML = `
      <div class="chat-title"><span class="dot"></span> Phân tích mRNA và đột biến</div>
      
      <div class="chat-message highlight">
        <div class="chat-author">Kiểm tra 1 · Phiên mã</div>
        <div class="chat-text">Không kết luận mRNA sai chỉ bằng cách nhìn từng chữ. Phải xác định mạch DNA và đối chiếu từng nucleotide.</div>
        <div class="chat-result">
          <b>Mạch DNA đối chứng:</b><br><span class="chat-code">5'–${RMA.utils.escapeHTML(ref)}–3'</span><br><br>
          <b>mRNA đối chứng:</b><br><span class="chat-code">5'–${RMA.utils.escapeHTML(refMrna)}–3'</span><br><br>
          <b>Mạch DNA mẫu:</b><br><span class="chat-code">5'–${RMA.utils.escapeHTML(mut)}–3'</span><br><br>
          <b>mRNA mẫu:</b><br><span class="chat-code">5'–${RMA.utils.escapeHTML(mutMrna)}–3'</span>
        </div>
      </div>

      <div class="chat-message">
        <div class="chat-author">Kiểm tra 2 · Đối chiếu từng codon</div>
        <div class="chat-text">Mỗi codon gồm 3 nucleotide. Vì vậy một đoạn như <b>TTGG</b> phải được xét theo khung đọc: có thể tách thành <b>TTG | G…</b> hoặc thuộc ranh giới codon khác.</div>
        ${continuousMutationBlock}
        <div class="chat-result codon-analysis">${codonRows.join("")}</div>
      </div>

      <div class="chat-message">
        <div class="chat-author">Kiểm tra 3 · Vị trí và loại đột biến</div>
        <div class="chat-text">
          <b>${RMA.utils.escapeHTML(mutationType)}</b><br>
          ${RMA.utils.escapeHTML(positionText)}<br>
          ${RMA.utils.escapeHTML(frameshiftText)}
        </div>
        <div class="chat-result">
          <b>So sánh nucleotide:</b><br>
          <span class="chat-code">Đối chứng: 5'–${RMA.utils.escapeHTML(ref)}–3'</span><br>
          <span class="chat-code">Mẫu: &nbsp;&nbsp;&nbsp;&nbsp;5'–${RMA.utils.escapeHTML(mut)}–3'</span>
        </div>
      </div>

      <div class="chat-message">
        <div class="chat-author">Kết luận · Dịch mã</div>
        <div class="chat-result">
          <b>Đối chứng:</b> ${RMA.utils.escapeHTML(startStopText(refTranslation))}<br>
          <span class="chat-code">Amino acid: ${RMA.utils.escapeHTML(refAA)}</span><br>
          <span class="chat-code">Số amino acid: ${refTranslation.count}</span><br><br>
          <b>Mẫu:</b> ${RMA.utils.escapeHTML(startStopText(mutTranslation))}<br>
          <span class="chat-code">Amino acid: ${RMA.utils.escapeHTML(mutAA)}</span><br>
          <span class="chat-code">Số amino acid: ${mutTranslation.count}</span><br><br>
          <b>Ảnh hưởng protein:</b> ${RMA.utils.escapeHTML(effect.label)}
        </div>
      </div>
    `;
  },

  denaturation(app) {
    const t = Number(RMA.utils.$("temperature").value);
    RMA.utils.$("tempValue").textContent = t;
    app.renderer.setTemperature(t);

    const d = RMA.DNA.analyze(app.getDNA());
    const level =
      t < 50
        ? "Duplex tương đối ổn định"
        : t < 70
        ? "Bắt đầu tăng tách mạch trong mô phỏng"
        : "Tách mạch mạnh trong mô phỏng";

    RMA.utils.$("denaturationInfo").innerHTML = `
      <strong>${level}</strong><br>
      GC% của mẫu: ${d.gcPercent}%. Mức tách mạch trên hình chỉ mang tính trực quan, không phải Tm thực nghiệm.
    `;
  },

  quickMutation(app) {
    const dna = app.getDNA();
    const pos = Number(RMA.utils.$("mutPos").value);
    const base = RMA.utils.$("mutBase").value;
    const type = RMA.utils.$("mutType").value;

    const maxPos = dna.length + (type === "insertion" ? 1 : 0);
    if (!dna || !Number.isInteger(pos) || pos < 1 || pos > maxPos) {
      RMA.utils.$("quickMutationResult").innerHTML = `<span class="bad">Vị trí không hợp lệ.</span>`;
      return;
    }

    let mutant = dna;
    if (type === "substitution") mutant = dna.slice(0, pos - 1) + base + dna.slice(pos);
    if (type === "insertion") mutant = dna.slice(0, pos - 1) + base + dna.slice(pos - 1);
    if (type === "deletion") mutant = dna.slice(0, pos - 1) + dna.slice(pos);

    const comp = RMA.Mutation.compare(dna, mutant);
    const effect = RMA.Mutation.proteinEffect(dna, mutant, 0);

    const eventText =
      type === "substitution"
        ? `Thay ${dna[pos - 1]} → ${base}`
        : type === "insertion"
        ? `Chèn ${base} tại vị trí ${pos}`
        : `Xóa ${dna[pos - 1]} tại vị trí ${pos}`;

    RMA.utils.$("quickMutationResult").innerHTML = `
      <b>${eventText}</b>
      <div class="mutation-seq"><span class="seq-label">Gốc</span><code>${dna}</code></div>
      <div class="mutation-seq"><span class="seq-label">Sau đột biến</span><code>${mutant}</code></div>
      <div class="mutation-continuity good">✓ Chuỗi sau đột biến được nối liên tục, không tạo khoảng trống.</div><br>
      <b>${effect.label}</b>
    `;

    RMA.utils.$("mutantInput").value = mutant;
    app.renderer.setSequence(mutant);

    this.renderChat(comp, effect);
    RMA.UI.professor(RMA.Professor.mutation(comp, effect));
    RMA.UI.solver(RMA.Solver.mutation(comp, effect));
  }
};

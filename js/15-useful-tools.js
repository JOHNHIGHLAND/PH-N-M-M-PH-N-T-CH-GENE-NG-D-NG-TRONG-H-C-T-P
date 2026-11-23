
RMA.UsefulTools = {
  init() {
    const codonInput = RMA.utils.$("codonSearch");

    codonInput?.addEventListener("input", () => {
      this.lookupCodon();
    });

    RMA.utils.$("btnCopyReport")?.addEventListener("click", () => {
      this.copyReport();
    });

    RMA.utils.$("btnDownloadReport")?.addEventListener("click", () => {
      this.downloadReport();
    });

    RMA.utils.$("dnaInput")?.addEventListener("input", () => {
      this.refresh();
    });

    RMA.utils.$("strandType")?.addEventListener("change", () => {
      this.refresh();
    });

    RMA.utils.$("readingFrame")?.addEventListener("change", () => {
      this.refresh();
    });

    this.lookupCodon();
    this.refresh();
  },

  lookupCodon() {
    const inputEl = RMA.utils.$("codonSearch");
    const box = RMA.utils.$("codonSearchResult");

    if (!inputEl || !box) return;

    const input = RMA.utils.cleanRNA(inputEl.value);

    if (input.length !== 3) {
      box.textContent =
        "Nhập đúng 3 nucleotide RNA, ví dụ AUG hoặc UGG.";
      return;
    }

    const item = RMA.GENETIC_CODE?.[input];

    if (!item) {
      box.textContent = "Codon không hợp lệ.";
      return;
    }

    const isStop = item[0] === "STOP";

    // Dùng textContent để tránh chèn HTML không an toàn.
    box.replaceChildren();

    const title = document.createElement("strong");
    title.textContent = `${input} → ${isStop ? "STOP" : item[0]}`;
    title.style.color = isStop ? "#ff7892" : "#54f2a7";
    box.appendChild(title);

    const detail = document.createElement("p");
    detail.textContent = isStop
      ? "Tín hiệu kết thúc dịch mã; không mã hóa amino acid."
      : `${item[1]}. Codon này mã hóa amino acid tương ứng trong bảng mã đang sử dụng.`;

    box.appendChild(detail);
  },

  refresh() {
    if (
      !RMA.utils ||
      !RMA.DNA ||
      !RMA.Transcription ||
      !RMA.Translation
    ) {
      console.error("Thiếu module phân tích gene của RMA.");
      return;
    }

    const dnaInput = RMA.utils.$("dnaInput");
    const dna = RMA.utils.cleanDNA(dnaInput?.value || "");
    const data = RMA.DNA.analyze(dna);

    const check = RMA.utils.$("sequenceCheck");

    if (check) {
      check.textContent = dna
        ? `${data.length} nucleotide · ` +
          `${Math.floor(data.length / 3)} codon đầy đủ · ` +
          (data.length % 3
            ? `dư ${data.length % 3} nucleotide`
            : "chia hết cho 3")
        : "Chưa có trình tự.";
    }

    const type =
      RMA.utils.$("strandType")?.value || "coding";

    const rna = RMA.Transcription.run(dna, type);

    const frameBox = RMA.utils.$("frameCheck");

    if (!frameBox) return;

    if (!rna) {
      frameBox.textContent = "Nhập trình tự hợp lệ để phân tích.";
      return;
    }

    const rows = [0, 1, 2].map(frame => {
      const result = RMA.Translation.translate(rna, frame);

      return {
        frame: frame + 1,
        started: result.started,
        complete: result.complete,
        count: result.count
      };
    });

    const best = rows
      .filter(item => item.started)
      .sort((a, b) =>
        Number(b.complete) - Number(a.complete) ||
        b.count - a.count
      )[0];

    frameBox.textContent = best
      ? `Khung +${best.frame}: ${best.count} amino acid · ` +
        (best.complete
          ? "đã gặp STOP"
          : "chưa gặp STOP")
      : "Chưa tìm thấy AUG trong các khung đọc.";
  },

  reportText() {
    const dnaInput = RMA.utils.$("dnaInput");
    const strandInput = RMA.utils.$("strandType");
    const frameInput = RMA.utils.$("readingFrame");

    if (!dnaInput || !strandInput || !frameInput) {
      throw new Error("Không tìm thấy trường dữ liệu cần thiết.");
    }

    const dna = RMA.utils.cleanDNA(dnaInput.value);
    const data = RMA.DNA.analyze(dna);
    const type = strandInput.value;
    const rna = RMA.Transcription.run(dna, type);
    const frame = Number(frameInput.value);

    if (![0, 1, 2].includes(frame)) {
      throw new Error("Khung đọc phải là 1, 2 hoặc 3.");
    }

    const result = RMA.Translation.translate(rna, frame);

    const ref = RMA.utils.cleanDNA(
      RMA.utils.$("referenceInput")?.value || ""
    );

    const mut = RMA.utils.cleanDNA(
      RMA.utils.$("mutantInput")?.value || ""
    );

    let mutationLines = [
      "Chưa nhập đủ hai trình tự để so sánh."
    ];

    if (ref && mut && RMA.Mutation) {
      const comp = RMA.Mutation.compare(ref, mut);

      const effect = RMA.Mutation.proteinEffect(
        comp.reference,
        comp.mutant,
        0
      );

      mutationLines = [
        `Trình tự tham chiếu: ${ref}`,
        `Trình tự so sánh: ${mut}`,
        `Phân loại biến đổi: ${comp.type}`,
        `Số vị trí khác biệt: ${comp.positions.length}`,
        `Vị trí khác biệt: ${
          comp.positions.length
            ? comp.positions.join(", ")
            : "Không có"
        }`,
        `Frameshift: ${
          comp.frameshift === null
            ? "Chưa kết luận"
            : comp.frameshift
              ? "Có"
              : "Không"
        }`,
        `Ảnh hưởng mô phỏng: ${effect.label}`
      ];
    }

    return [
      "DỮ LIỆU PHÂN TÍCH GENE ỨNG DỤNG TRONG HỌC TẬP VÀ Y HỌC",
      "RMA THỐNG LINH",
      "=".repeat(65),
      "",
      "1. THÔNG TIN TRÌNH TỰ",
      `Loại đầu vào: ${type}`,
      `Trình tự DNA: ${dna || "Chưa nhập"}`,
      `Độ dài: ${data.length} nucleotide`,
      `GC content: ${data.gcPercent}%`,
      `AT content: ${data.atPercent}%`,
      `Liên kết hydrogen ước tính: ${data.hBonds}`,
      "",
      "2. PHIÊN MÃ",
      `RNA mô phỏng: ${rna || "—"}`,
      "",
      "3. DỊCH MÃ",
      `Khung đọc: +${frame + 1}`,
      result.started
        ? result.aminoAcids.map(item => item[0]).join(" - ")
        : "Không tìm thấy AUG trong khung đọc đã chọn.",
      `Số amino acid: ${result.count}`,
      `Codon kết thúc: ${result.stopCodon || "Chưa phát hiện"}`,
      `Trạng thái: ${
        result.complete
          ? "Đã gặp codon kết thúc"
          : "Chưa gặp codon kết thúc"
      }`,
      "",
      "4. SO SÁNH BIẾN ĐỔI TRÌNH TỰ",
      ...mutationLines,
      "",
      "5. GIẢI THÍCH THUẬT NGỮ",
      "Nucleotide: đơn vị cấu tạo của DNA và RNA.",
      "Codon: nhóm ba nucleotide trên RNA thông tin.",
      "AUG: codon mã hóa methionine, thường là codon mở đầu.",
      "STOP: UAA, UAG hoặc UGA trong bảng mã di truyền chuẩn.",
      "GC content: tỷ lệ G và C trong tổng số nucleotide.",
      "Frameshift: dịch khung đọc có thể xảy ra khi số nucleotide",
      "được thêm hoặc mất không chia hết cho ba trong vùng mã hóa.",
      "",
      "6. GIỚI HẠN KHOA HỌC",
      "Kết quả phụ thuộc vào loại mạch, chiều trình tự và khung đọc.",
      "Đây là mô phỏng giáo dục, không tự xác định gene gây bệnh.",
      "Không thay thế xét nghiệm, tư vấn di truyền hoặc chẩn đoán y khoa.",
      "",
      `Ngày tạo báo cáo: ${new Date().toLocaleString("vi-VN")}`
    ].join("\r\n");
  },

  async copyReport() {
    try {
      const text = this.reportText();

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";

        document.body.appendChild(textarea);
        textarea.select();

        const copied = document.execCommand("copy");
        textarea.remove();

        if (!copied) {
          throw new Error("Không thể sao chép.");
        }
      }

      RMA.UI?.status?.(
        "<b>ONLINE</b><br>Đã sao chép báo cáo."
      );
    } catch (error) {
      console.error(error);

      RMA.UI?.status?.(
        "<b>NOTICE</b><br>Không thể sao chép tự động. Hãy tải báo cáo TXT."
      );
    }
  },

  downloadReport() {
    let text;

    try {
      text = this.reportText();
    } catch (error) {
      console.error(error);
      RMA.UI?.status?.(
        "<b>NOTICE</b><br>Không thể tạo báo cáo. Hãy kiểm tra dữ liệu."
      );
      return;
    }

    const blob = new Blob(
      ["\uFEFF", text],
      { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download =
      "Du-lieu-phan-tich-gene-hoc-tap-va-y-hoc-RMA-Thong-Linh.txt";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};

document.addEventListener("DOMContentLoaded", () => {
  RMA.UsefulTools.init();
});

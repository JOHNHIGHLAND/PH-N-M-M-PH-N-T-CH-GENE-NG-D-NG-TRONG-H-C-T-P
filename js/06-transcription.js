RMA.Transcription = {
  run(sequence, strandType = "coding") {
    const dna = RMA.utils.cleanDNA(sequence);

    if (strandType === "coding") {
      return dna.replaceAll("T", "U");
    }

    return dna
      .split("")
      .map((base) => RMA.CONFIG.mrnaComplement[base])
      .join("");
  },

  explain(strandType) {
    if (strandType === "coding") {
      return "Mạch mã hóa có cùng trình tự với mRNA, chỉ khác T được thay bằng U.";
    }
    return "Mạch khuôn được đọc theo chiều 3'→5'; mRNA được tổng hợp bổ sung theo chiều 5'→3'.";
  }
};

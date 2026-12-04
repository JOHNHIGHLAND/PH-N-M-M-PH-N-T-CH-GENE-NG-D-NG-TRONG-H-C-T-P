RMA.Hydrogen = {
  count(sequence) {
    const data = RMA.DNA.analyze(sequence);
    return data.hBonds;
  },

  explanation(sequence) {
    const d = RMA.DNA.analyze(sequence);
    const atCount = d.counts.A + d.counts.T;
    const gcCount = d.counts.G + d.counts.C;
    return `A–T: ${atCount} cặp × 2 H; G–C: ${gcCount} cặp × 3 H → tổng ${d.hBonds} liên kết H.`;
  }
};

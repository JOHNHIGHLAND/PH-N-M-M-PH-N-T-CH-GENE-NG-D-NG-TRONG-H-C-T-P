RMA.DNA = {
  analyze(sequence) {
    const dna = RMA.utils.cleanDNA(sequence);
    const counts = { A: 0, T: 0, G: 0, C: 0 };

    for (const base of dna) {
      counts[base]++;
    }

    const at = counts.A + counts.T;
    const gc = counts.G + counts.C;

    return {
      sequence: dna,
      length: dna.length,
      counts,
      gcPercent: Number(RMA.utils.pct(gc, dna.length)),
      atPercent: Number(RMA.utils.pct(at, dna.length)),
      hBonds: at * 2 + gc * 3,
      physicalLengthNm: (dna.length * 0.34).toFixed(2),
      gcCount: gc,
      atCount: at
    };
  },

  complement(dna) {
    return RMA.utils
      .cleanDNA(dna)
      .split("")
      .map((base) => RMA.CONFIG.complementary[base])
      .join("");
  },

  reverseComplement(dna) {
    return this.complement(dna).split("").reverse().join("");
  }
};

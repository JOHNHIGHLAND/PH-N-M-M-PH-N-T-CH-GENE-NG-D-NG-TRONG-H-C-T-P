RMA.Translation = {
  codonsFrom(mrna, frame = 0) {
    const rna = RMA.utils.cleanRNA(mrna);
    return RMA.utils
      .chunk(rna.slice(Number(frame)), 3)
      .filter((codon) => codon.length === 3);
  },

  translate(mrna, frame = 0) {
    const rna = RMA.utils.cleanRNA(mrna);
    const codons = this.codonsFrom(rna, frame);
    const firstStart = codons.indexOf("AUG");

    if (firstStart < 0) {
      return {
        mrna: rna,
        frame: Number(frame),
        codons,
        started: false,
        complete: false,
        startIndex: -1,
        stopIndex: -1,
        aminoAcids: [],
        count: 0,
        stopCodon: null
      };
    }

    const peptide = [];
    let stopIndex = -1;
    let stopCodon = null;

    for (let i = firstStart; i < codons.length; i++) {
      const codon = codons[i];
      if (RMA.GENETIC_CODE[codon][0] === "STOP") {
        stopIndex = i;
        stopCodon = codon;
        break;
      }
      peptide.push(RMA.GENETIC_CODE[codon]);
    }

    return {
      mrna: rna,
      frame: Number(frame),
      codons,
      started: true,
      complete: stopIndex >= 0,
      startIndex: firstStart,
      stopIndex,
      stopCodon,
      aminoAcids: peptide,
      count: peptide.length
    };
  }
};

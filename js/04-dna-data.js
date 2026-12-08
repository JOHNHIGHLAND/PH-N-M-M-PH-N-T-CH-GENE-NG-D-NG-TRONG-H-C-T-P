RMA.DNA = {
<<<<<<< HEAD
  analyze(sequence, direction = "3to5"){
=======
  analyze(sequence) {
>>>>>>> 9281ee291a0927dad800d824bf3c9a36ece161d8
    const dna = RMA.utils.cleanDNA(sequence);
    const counts = { A: 0, T: 0, G: 0, C: 0 };

    for (const base of dna) {
      counts[base]++;
    }

    const at = counts.A + counts.T;
    const gc = counts.G + counts.C;

    return {
<<<<<<< HEAD
      sequence:dna, direction, length:dna.length, counts,
      gcPercent:Number(RMA.utils.pct(gc,dna.length)),
      atPercent:Number(RMA.utils.pct(at,dna.length)),
      hBonds:at*2+gc*3,
      physicalLengthNm:(dna.length*0.34).toFixed(2),
      gcCount:gc, atCount:at
=======
      sequence: dna,
      length: dna.length,
      counts,
      gcPercent: Number(RMA.utils.pct(gc, dna.length)),
      atPercent: Number(RMA.utils.pct(at, dna.length)),
      hBonds: at * 2 + gc * 3,
      physicalLengthNm: (dna.length * 0.34).toFixed(2),
      gcCount: gc,
      atCount: at
>>>>>>> 9281ee291a0927dad800d824bf3c9a36ece161d8
    };
  },

  complement(dna) {
    return RMA.utils
      .cleanDNA(dna)
      .split("")
      .map((base) => RMA.CONFIG.complementary[base])
      .join("");
  },
<<<<<<< HEAD
  reverse(dna){
    return RMA.utils.cleanDNA(dna).split("").reverse().join("");
  },
  reverseComplement(dna){
=======

  reverseComplement(dna) {
>>>>>>> 9281ee291a0927dad800d824bf3c9a36ece161d8
    return this.complement(dna).split("").reverse().join("");
  }
};

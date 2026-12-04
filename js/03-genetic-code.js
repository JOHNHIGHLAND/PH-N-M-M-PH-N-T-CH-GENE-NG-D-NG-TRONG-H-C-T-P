RMA.GENETIC_CODE = {
  // Phenylalanine & Leucine
  UUU: ["Phe", "Phenylalanine"], UUC: ["Phe", "Phenylalanine"],
  UUA: ["Leu", "Leucine"],       UUG: ["Leu", "Leucine"],

  // Serine
  UCU: ["Ser", "Serine"],        UCC: ["Ser", "Serine"],
  UCA: ["Ser", "Serine"],        UCG: ["Ser", "Serine"],

  // Tyrosine & Stop
  UAU: ["Tyr", "Tyrosine"],      UAC: ["Tyr", "Tyrosine"],
  UAA: ["STOP", "Stop"],         UAG: ["STOP", "Stop"],

  // Cysteine, Stop & Tryptophan
  UGU: ["Cys", "Cysteine"],      UGC: ["Cys", "Cysteine"],
  UGA: ["STOP", "Stop"],         UGG: ["Trp", "Tryptophan"],

  // Leucine
  CUU: ["Leu", "Leucine"],       CUC: ["Leu", "Leucine"],
  CUA: ["Leu", "Leucine"],       CUG: ["Leu", "Leucine"],

  // Proline
  CCU: ["Pro", "Proline"],       CCC: ["Pro", "Proline"],
  CCA: ["Pro", "Proline"],       CCG: ["Pro", "Proline"],

  // Histidine & Glutamine
  CAU: ["His", "Histidine"],     CAC: ["His", "Histidine"],
  CAA: ["Gln", "Glutamine"],     CAG: ["Gln", "Glutamine"],

  // Arginine
  CGU: ["Arg", "Arginine"],      CGC: ["Arg", "Arginine"],
  CGA: ["Arg", "Arginine"],      CGG: ["Arg", "Arginine"],

  // Isoleucine & Methionine (Start)
  AUU: ["Ile", "Isoleucine"],    AUC: ["Ile", "Isoleucine"],
  AUA: ["Ile", "Isoleucine"],    AUG: ["Met", "Methionine"],

  // Threonine
  ACU: ["Thr", "Threonine"],     ACC: ["Thr", "Threonine"],
  ACA: ["Thr", "Threonine"],     ACG: ["Thr", "Threonine"],

  // Asparagine & Lysine
  AAU: ["Asn", "Asparagine"],    AAC: ["Asn", "Asparagine"],
  AAA: ["Lys", "Lysine"],        AAG: ["Lys", "Lysine"],

  // Serine & Arginine
  AGU: ["Ser", "Serine"],        AGC: ["Ser", "Serine"],
  AGA: ["Arg", "Arginine"],      AGG: ["Arg", "Arginine"],

  // Valine
  GUU: ["Val", "Valine"],        GUC: ["Val", "Valine"],
  GUA: ["Val", "Valine"],        GUG: ["Val", "Valine"],

  // Alanine
  GCU: ["Ala", "Alanine"],       GCC: ["Ala", "Alanine"],
  GCA: ["Ala", "Alanine"],       GCG: ["Ala", "Alanine"],

  // Aspartic acid & Glutamic acid
  GAU: ["Asp", "Aspartic acid"], GAC: ["Asp", "Aspartic acid"],
  GAA: ["Glu", "Glutamic acid"], GAG: ["Glu", "Glutamic acid"],

  // Glycine
  GGU: ["Gly", "Glycine"],       GGC: ["Gly", "Glycine"],
  GGA: ["Gly", "Glycine"],       GGG: ["Gly", "Glycine"]
};

window.RMA = window.RMA || {};

RMA.CONFIG = {
  demoDNA: "ATGCGTACTGAACTGCGTACCGTAA",
  baseColors: {
    A: "#ff5c7c",
    T: "#4d9dff",
    G: "#54f2a7",
    C: "#ffd45c"
  },
  complementary: {
    A: "T",
    T: "A",
    G: "C",
    C: "G"
  },
  mrnaComplement: {
    A: "U",
    T: "A",
    G: "C",
    C: "G"
  },
  stopCodons: ["UAA", "UAG", "UGA"],
  baseRadius: 2.5,
  helixStep: 0.48,
  angleStep: 0.62,
  backboneRadius: 2.9
};

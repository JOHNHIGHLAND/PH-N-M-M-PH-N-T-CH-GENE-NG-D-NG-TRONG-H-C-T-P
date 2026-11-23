RMA.Mutation = {
  compare(reference, mutant){
    const a=RMA.utils.cleanDNA(reference), b=RMA.utils.cleanDNA(mutant);
    if(a===b) return {type:"none",positions:[],delta:0,reference:a,mutant:b,frameshift:false,description:"Không phát hiện khác biệt."};

    if(a.length===b.length){
      const positions=[];
      for(let i=0;i<a.length;i++) if(a[i]!==b[i]){
        positions.push({
          position:i+1,reference:a[i],mutant:b[i],
          codonIndex:Math.floor(i/3)+1,nucleotideInCodon:(i%3)+1,
          codonReference:a.slice(Math.floor(i/3)*3,Math.floor(i/3)*3+3),
          codonMutant:b.slice(Math.floor(i/3)*3,Math.floor(i/3)*3+3)
        });
      }
      return {type:"substitution",positions,delta:0,reference:a,mutant:b,frameshift:false};
    }

    // Nhận diện một insertion/deletion liên tục. Nếu có nhiều vùng thay đổi,
    // đánh dấu "complex" thay vì kết luận sai là một indel duy nhất.
    let prefix=0;
    while(prefix<Math.min(a.length,b.length) && a[prefix]===b[prefix]) prefix++;
    let suffix=0;
    while(suffix<Math.min(a.length-prefix,b.length-prefix) &&
          a[a.length-1-suffix]===b[b.length-1-suffix]) suffix++;

    const removed=a.slice(prefix,a.length-suffix);
    const added=b.slice(prefix,b.length-suffix);
    const singleInsertion=removed.length===0 && added.length>0;
    const singleDeletion=added.length===0 && removed.length>0;

    if(singleInsertion || singleDeletion){
      const len=Math.max(removed.length,added.length);
      const pos=Math.min(prefix+1,Math.max(1,a.length+(singleInsertion?1:0)));
      return {
        type:singleInsertion?"insertion":"deletion",
        positions:[{
          position:pos,reference:removed||"",mutant:added||"",
          codonIndex:Math.floor(prefix/3)+1,nucleotideInCodon:(prefix%3)+1
        }],
        delta:b.length-a.length,indelLength:len,reference:a,mutant:b,
        frameshift:len%3!==0
      };
    }

    return {
      type:"complex",positions:[],delta:b.length-a.length,
      indelLength:Math.abs(b.length-a.length),reference:a,mutant:b,
      frameshift:null,
      description:"Phát hiện nhiều vùng khác biệt hoặc thay đổi chồng lấn. Không suy ra frameshift chỉ từ chênh lệch độ dài tổng; cần căn chỉnh chuỗi và xác định biến thể riêng."
    };
  },

  proteinEffect(reference, mutant, frame=0){
    const comparison=this.compare(reference,mutant);
    if(comparison.type==="complex") return {label:"Chưa kết luận — biến đổi phức tạp cần căn chỉnh/kiểm chứng", reference:null, mutant:null};
    const refMrna=RMA.Transcription.run(reference,"coding");
    const mutMrna=RMA.Transcription.run(mutant,"coding");
    const r=RMA.Translation.translate(refMrna,frame), m=RMA.Translation.translate(mutMrna,frame);
    if(!r.started || !m.started) return {label:"Chưa đủ dữ kiện",reference:r,mutant:m};

    const refAA=r.aminoAcids.map(x=>x[0]), mutAA=m.aminoAcids.map(x=>x[0]);
    if(r.stopCodon && !m.stopCodon) return {label:"Stop-loss — mất mã kết thúc",reference:r,mutant:m};
    if(!r.stopCodon && m.stopCodon) return {label:"Nonsense — xuất hiện mã kết thúc",reference:r,mutant:m};
    if(refAA.join("-")===mutAA.join("-")) return {label:"Silent — không đổi chuỗi amino acid",reference:r,mutant:m};
    return {label:"Missense/biến đổi peptide — chuỗi amino acid thay đổi",reference:r,mutant:m};
  }
};

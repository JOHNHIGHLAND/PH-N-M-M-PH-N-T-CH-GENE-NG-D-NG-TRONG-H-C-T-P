RMA.App = {
  init(){
    RMA.UI.init();
    this.renderer=new RMA.DNA3D(RMA.utils.$("dnaCanvas"));

    RMA.utils.$("btnAnalyze").addEventListener("click",()=>this.analyze());
    RMA.utils.$("btnDemo").addEventListener("click",()=>{
      RMA.utils.$("dnaInput").value=RMA.CONFIG.demoDNA; this.analyze(); RMA.UI.toast("Đã nạp DNA mẫu.");
    });
    RMA.utils.$("btnClearDNA").addEventListener("click",()=>{
      RMA.utils.$("dnaInput").value=""; this.analyze(); RMA.UI.toast("Đã xóa chuỗi DNA.");
    });
    RMA.utils.$("btnCopyDNA").addEventListener("click",async()=>{
      const dna=this.getDNA();
      if(!dna){RMA.UI.toast("Chưa có DNA để sao chép.","bad");return;}
      try{await RMA.utils.copyText(dna);RMA.UI.toast("Đã sao chép DNA.");}
      catch{RMA.UI.toast("Không thể truy cập clipboard.","bad");}
    });
    RMA.utils.$("btnComplement").addEventListener("click",()=>{
      const dna=this.getDNA();
      if(!dna){RMA.UI.toast("Chưa có DNA hợp lệ.","bad");return;}
      RMA.utils.$("dnaInput").value=RMA.DNA.complement(dna);
      this.analyze(); RMA.UI.toast("Đã thay chuỗi bằng mạch bổ sung.");
    });

    RMA.utils.$("btnTranscribe").addEventListener("click",()=>RMA.Experiments.transcribe(this));
    RMA.utils.$("btnTranslate").addEventListener("click",()=>RMA.Experiments.translate(this));
    RMA.utils.$("btnMutation").addEventListener("click",()=>RMA.Experiments.mutation(this));
    RMA.utils.$("temperature").addEventListener("input",()=>RMA.Experiments.denaturation(this));
    RMA.utils.$("btnApplyMutation").addEventListener("click",()=>RMA.Experiments.quickMutation(this));

    RMA.utils.$("autoRotate").addEventListener("change",e=>this.renderer.autoRotate=e.target.checked);
    RMA.utils.$("showBackbone").addEventListener("change",e=>this.renderer.showBackbone=e.target.checked);
    RMA.utils.$("btnBonds").addEventListener("click",e=>{this.renderer.showBonds=!this.renderer.showBonds;e.currentTarget.classList.toggle("active",this.renderer.showBonds);});
    RMA.utils.$("btnLabels").addEventListener("click",e=>{this.renderer.showLabels=!this.renderer.showLabels;e.currentTarget.classList.toggle("active",this.renderer.showLabels);});
    RMA.utils.$("btnZoomIn").addEventListener("click",()=>this.renderer.zoom=RMA.utils.clamp(this.renderer.zoom*1.15,.55,2.5));
    RMA.utils.$("btnZoomOut").addEventListener("click",()=>this.renderer.zoom=RMA.utils.clamp(this.renderer.zoom*.87,.55,2.5));
    RMA.utils.$("btnStart").addEventListener("click",e=>{
      this.renderer.running=!this.renderer.running;
      e.currentTarget.textContent=this.renderer.running?"⏸ Tạm dừng":"▶ Chạy mô phỏng";
      RMA.UI.toast(this.renderer.running?"Mô phỏng đang chạy.":"Mô phỏng đã tạm dừng.");
    });
    RMA.utils.$("btnReset").addEventListener("click",()=>this.reset());

    document.addEventListener("keydown",e=>{
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="enter"){e.preventDefault();this.analyze();}
      if(e.key==="Escape" && document.activeElement?.tagName!=="TEXTAREA") this.renderer.dragging=false;
    });

    this.analyze();
    RMA.Experiments.denaturation(this);
  },

  getDNA(){return RMA.utils.cleanDNA(RMA.utils.$("dnaInput").value);},

  analyze(){
    const raw=RMA.utils.$("dnaInput").value;
    const validation=RMA.utils.validateDNA(raw);
    const clean=validation.sequence;
    const invalid=validation.invalid;

    if(!clean || invalid.length){
      const message=!clean
        ? "Chuỗi DNA rỗng. Hãy nhập tối thiểu một nucleotide A, T, G hoặc C."
        : `Ký tự không hợp lệ: ${RMA.utils.escapeHTML(invalid.join(", "))}. Chỉ chấp nhận A/T/G/C; không tự động bỏ ký tự vì có thể làm sai kết quả.`;
      RMA.UI.warning(message);
      RMA.UI.setMetrics(RMA.DNA.analyze(""));
      RMA.UI.professor('<div class="concept">Dữ liệu chưa đạt kiểm tra</div><p>Hãy sửa chuỗi đầu vào trước khi phân tích. Có thể dùng FASTA header (dòng bắt đầu bằng &gt;) và xuống dòng để định dạng chuỗi.</p>');
      RMA.UI.solver(["Kiểm tra chất lượng dữ liệu thất bại.", message]);
      RMA.UI.status("<b>INPUT CHECK</b><br>Chưa chạy phân tích vì dữ liệu không hợp lệ.");
      this.renderer.setSequence(RMA.CONFIG.demoDNA);
      return;
    }
    RMA.utils.$("dnaInput").value=clean;

    if(!clean){
      RMA.UI.warning("Chuỗi DNA rỗng hoặc không có nucleotide hợp lệ.");
      RMA.UI.setMetrics(RMA.DNA.analyze(""));
      RMA.UI.professor('<div class="concept">Chưa có dữ liệu</div><p>Hãy nhập DNA gồm A, T, G, C để bắt đầu.</p>');
      RMA.UI.solver(["Bước 1 — Nhập chuỗi DNA.","Bước 2 — Bấm “Phân tích DNA”."]);
      RMA.UI.status("<b>WAITING</b><br>Chưa có DNA hợp lệ.");
      this.renderer.setSequence(RMA.CONFIG.demoDNA);
      return;
    }

    RMA.UI.warning(raw!==clean ? "Đã chuẩn hóa chữ thường, khoảng trắng hoặc dòng FASTA; chuỗi phân tích đã được giữ nguyên nucleotide hợp lệ." : "");
    RMA.Experiments.analyzeDNA(this);
    RMA.UsefulTools?.refresh?.();
  },

  reset(){
    RMA.utils.$("dnaInput").value=RMA.CONFIG.demoDNA;
    RMA.utils.$("referenceInput").value=RMA.CONFIG.demoDNA;
    RMA.utils.$("mutantInput").value="ATGCGTACCGAACTGCGTACCGTAA";
    RMA.utils.$("temperature").value=37;
    RMA.utils.$("tempValue").textContent="37";
    this.renderer.yaw=.5;this.renderer.pitch=-.2;this.renderer.zoom=1;
    this.renderer.setTemperature(37);this.renderer.running=true;
    RMA.utils.$("btnStart").textContent="⏸ Tạm dừng";
    this.analyze(); RMA.Experiments.denaturation(this); RMA.UI.toast("Đã đặt lại phòng thí nghiệm.");
  }
};
window.addEventListener("DOMContentLoaded",()=>RMA.App.init());

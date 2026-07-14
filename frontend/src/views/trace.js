export const traceView = `
<section class="panel" id="panel-trace">
  <div class="card">
    <div class="toolbar">
      <div>
        <h2>Traceability Ledger <span class="khmer">បញ្ជីតាមដានប្រភពដើម</span></h2>
        <div class="subtle">View the immutable history of a lot on-chain. <span class="khmer">មើលប្រវត្តិដែលមិនអាចកែប្រែបាននៃឡូត៍នៅលើប្លុកឆេន។</span></div>
      </div>
      <div style="display:flex; gap:12px; align-items:flex-end;">
        <div>
          <label>Block <span class="khmer">ប្លុក</span></label>
          <select id="traceBlockSelect" style="width:160px;"></select>
        </div>
        <div>
          <label>Lot <span class="khmer">ឡូត៍</span></label>
          <select id="traceLotSelect" style="width:160px;"></select>
        </div>
        <button id="traceBtn">Trace Lot <span class="khmer">ស្វែងរកប្រភព</span></button>
      </div>
    </div>
    
    <input type="hidden" id="traceLotId" />
    <div id="traceResult">
      <div class="empty">Select a Lot to view its trace history. <br><span class="khmer" style="font-size:13px;font-weight:400;margin-top:4px;display:inline-block;">ជ្រើសរើសឡូត៍ដើម្បីមើលប្រវត្តិរបស់វា។</span></div>
    </div>
  </div>
</section>
`;

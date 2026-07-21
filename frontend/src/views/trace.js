export const traceView = `
<section class="panel" id="panel-trace">
  <div class="card">
    <div class="toolbar" style="flex-wrap:wrap; gap:20px;">
      <div>
        <h2>🔍 Traceability Ledger <span class="khmer" style="font-weight:400; font-size:16px;">បញ្ជីតាមដានប្រភពដើម</span></h2>
        <div class="subtle">View the complete immutable on-chain history of any lot — from creation to market. <span class="khmer">មើលប្រវត្តិពេញលេញ​ដែល​មិនអាចកែប្រែ​បាន​នៃ​ឡូត៍​ណាមួយ​នៅ​លើ​ប្លុក​ឆេន។</span></div>
      </div>
      <div style="display:flex; gap:12px; align-items:flex-end; flex-wrap:wrap;">
        <div>
          <label>Block <span class="khmer">ប្លុក</span></label>
          <select id="traceBlockSelect" style="min-width:180px;"></select>
        </div>
        <div>
          <label>Lot <span class="khmer">ឡូត៍</span></label>
          <select id="traceLotSelect" style="min-width:180px;"></select>
        </div>
        <button id="traceBtn" style="flex-shrink:0;">
          🔍 Trace Lot <span class="khmer">ស្វែងរកប្រភព</span>
        </button>
      </div>
    </div>

    <input type="hidden" id="traceLotId" />

    <div id="traceResult">
      <div class="empty">
        🌾 Select a Block and Lot above to view its full trace history.<br>
        <span class="khmer" style="font-size:13px; font-weight:400; margin-top:6px; display:inline-block;">ជ្រើសរើសប្លុក និងឡូត៍ ដើម្បីមើលប្រវត្តិ​ពេញ​លេញ​របស់​វា​នៅ​លើ​ប្លុក​ឆេន។</span>
      </div>
    </div>
  </div>
</section>
`;

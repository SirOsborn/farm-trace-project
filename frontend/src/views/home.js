export const homeView = `
<section class="panel active" id="panel-home">
  <div class="card home-hero">
    <h2>Welcome to TrokTrok <span class="khmer">សូមស្វាគមន៍មកកាន់ ត្រុកៗ</span></h2>
    <p>Your complete Farm Management and Blockchain Traceability solution. Keep track of daily activities, harvest records, and supply chain origin efficiently and transparently.</p>
    <p class="khmer" style="margin-top:-20px;margin-bottom:32px;">ប្រព័ន្ធគ្រប់គ្រងកសិដ្ឋាន និងតាមដានប្រភពដើមតាមរយៈបច្ចេកវិទ្យាប្លុកឆេនដ៏ពេញលេញ។ ងាយស្រួលក្នុងការតាមដានសកម្មភាពប្រចាំថ្ងៃ ការប្រមូលផល និងប្រភពដើមប្រកបដោយតម្លាភាព។</p>
    <div class="actions" style="justify-content: center;">
      <button onclick="window.switchTab('log')">Write Daily Log <span class="khmer">បញ្ចូលកំណត់ត្រា</span></button>
      <button class="secondary" onclick="window.switchTab('manage')">Manage Blocks & Lots <span class="khmer">គ្រប់គ្រងប្លុក និងឡូត៍</span></button>
    </div>
  </div>
  <div class="preview-grid">
    <div class="stat">
      <div class="subtle">Total Blocks <span class="khmer" style="display:block;">ចំនួនប្លុកសរុប</span></div>
      <div class="num" id="blockCountStat">0</div>
    </div>
    <div class="stat">
      <div class="subtle">Total Lots <span class="khmer" style="display:block;">ចំនួនឡូត៍សរុប</span></div>
      <div class="num" id="lotCountStat">0</div>
    </div>
    <div class="stat">
      <div class="subtle">Logs Recorded <span class="khmer" style="display:block;">កំណត់ត្រាបានបញ្ចូល</span></div>
      <div class="num" id="logCountStat">0</div>
    </div>
  </div>
</section>
`;

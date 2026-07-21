export const homeView = `
<section class="panel active" id="panel-home">

  <!-- Hero -->
  <div class="home-hero card">
    <h2>Welcome to TrokTrok <span class="khmer">សូមស្វាគមន៍មកកាន់ ត្រុកៗ</span></h2>
    <p class="english">Your complete Farm Management and Blockchain Traceability solution. Keep track of daily activities, harvest records, and supply chain origin — efficiently and transparently.</p>
    <p class="khmer" style="margin-top:-8px; margin-bottom:28px;">ប្រព័ន្ធគ្រប់គ្រងកសិដ្ឋាន និងតាមដានប្រភពដើមតាម​ប្លុកឆេន។ ងាយស្រួលក្នុងការតាមដានសកម្មភាព ការប្រមូលផល និងប្រភពដើម​ប្រកបដោយ​តម្លាភាព។</p>
    <div class="actions" style="justify-content: center;">
      <button onclick="window.switchTab('log')">📋 Write Daily Log <span class="khmer">បញ្ចូលកំណត់ត្រា</span></button>
      <button class="secondary" onclick="window.switchTab('trace')">🔍 Trace a Lot <span class="khmer">ស្វែងរកប្រភព</span></button>
    </div>
  </div>

  <!-- Stats Grid -->
  <div class="preview-grid" style="margin-bottom: 20px;">
    <div class="stat">
      <div class="stat-label">Total Blocks <span class="khmer" style="display:block;">ចំនួនប្លុកសរុប</span></div>
      <div class="num" id="blockCountStat">0</div>
    </div>
    <div class="stat">
      <div class="stat-label">Total Lots <span class="khmer" style="display:block;">ចំនួនឡូត៍សរុប</span></div>
      <div class="num" id="lotCountStat">0</div>
    </div>
    <div class="stat">
      <div class="stat-label">Logs Recorded <span class="khmer" style="display:block;">កំណត់ត្រាបានបញ្ចូល</span></div>
      <div class="num" id="logCountStat">0</div>
    </div>
  </div>

  <!-- Wallet Status Card -->
  <div class="card">
    <div style="display:flex; align-items:center; gap:10px; margin-bottom:16px;">
      <span style="font-size:22px;">🦊</span>
      <div>
        <h2 style="font-size:18px; margin:0;">MetaMask Wallet</h2>
        <div class="subtle" style="margin:0;">Blockchain signing status <span class="khmer">ស្ថានភាពហត្ថលេខាប្លុកឆេន</span></div>
      </div>
    </div>

    <!-- Not Connected State -->
    <div id="walletNotConnectedHome">
      <div class="wallet-warning">
        <span class="ww-icon">⚠️</span>
        <div class="ww-text">
          MetaMask is not connected. Connect your wallet to sign transactions directly from your browser.
          <span class="khmer" style="display:block; margin-top:4px; font-weight:400;">MetaMask មិនទាន់ភ្ជាប់ទេ។ ភ្ជាប់កាបូបរបស់អ្នក ដើម្បីចុះហត្ថលេខាប្ដូរ​ប្ដូរ​ប្លុក​ឆេន​ដោយ​ផ្ទាល់​ពី​កម្មវិធី​រុករក​របស់​អ្នក។</span>
        </div>
      </div>
      <button class="wallet-btn" id="connectWalletHomeBtn" style="margin-top:12px;">
        <span class="mm-icon">🦊</span>
        Connect MetaMask
        <span class="khmer" style="margin-left:6px; font-weight:400; font-size:12px;">ភ្ជាប់</span>
      </button>
    </div>

    <!-- Connected State -->
    <div id="walletConnectedHome" style="display:none;">
      <div class="wallet-status-card">
        <div class="wallet-info-row">
          <div style="font-size:20px;">✅</div>
          <div>
            <div style="font-weight:700; color:var(--green-dark); font-size:14px;">Wallet Connected <span class="khmer" style="font-weight:400;">ភ្ជាប់ហើយ</span></div>
            <div class="wallet-address-display" id="walletAddressHome" style="margin-top:6px;">—</div>
          </div>
        </div>
        <div style="text-align:right; font-size:12px; color:var(--muted);">
          Network: <strong id="walletNetworkHome" style="color:var(--green);">—</strong>
        </div>
      </div>
      <div class="message ok" style="display:block; margin-top:12px; font-size:13px;">
        ✅ Your wallet is ready. Worker write actions (Daily Log, Harvest, Transfer) will prompt MetaMask for signing.
      </div>
    </div>
  </div>

</section>
`;

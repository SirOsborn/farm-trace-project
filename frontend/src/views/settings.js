export const settingsView = `
<section class="panel" id="panel-settings">
  <div class="card" style="max-width: 640px; margin: 0 auto;">
    <h2>Settings <span class="khmer" style="font-weight:400; font-size:18px;">ការកំណត់</span></h2>
    <div class="subtle">Application preferences and blockchain configuration.</div>

    <!-- Appearance -->
    <div class="settings-section">
      <h3 style="font-size:15px; margin-bottom:4px;">🎨 Appearance <span class="khmer subtle" style="font-size:13px;">(រូបរាង)</span></h3>
      <div class="settings-row">
        <div class="settings-label">
          <strong>Dark Mode <span class="khmer" style="font-weight:400;">ងងឹត</span></strong>
          <small>Switch between light and dark theme</small>
        </div>
        <label class="switch">
          <input type="checkbox" id="settingThemeToggle">
          <span class="slider round"></span>
        </label>
      </div>
    </div>

    <!-- Language -->
    <div class="settings-section">
      <h3 style="font-size:15px; margin-bottom:12px;">🌐 Language <span class="khmer subtle" style="font-size:13px;">(ភាសា)</span></h3>
      <div style="display:flex; flex-direction:column; gap:10px;">
        <label class="radio-card">
          <input type="radio" name="langPref" value="lang-en">
          <div class="card-content">
            <strong>🇬🇧 English Only</strong>
          </div>
        </label>
        <label class="radio-card">
          <input type="radio" name="langPref" value="lang-km">
          <div class="card-content">
            <strong>🇰🇭 <span class="khmer" style="display:inline;">ភាសាខ្មែរតែប៉ុណ្ណោះ</span></strong>
          </div>
        </label>
        <label class="radio-card">
          <input type="radio" name="langPref" value="lang-both">
          <div class="card-content">
            <strong>🌏 Bilingual (English + <span class="khmer" style="display:inline;">ខ្មែរ</span>)</strong>
          </div>
        </label>
      </div>
    </div>

    <!-- Wallet & Blockchain -->
    <div class="settings-section">
      <h3 style="font-size:15px; margin-bottom:12px;">🦊 Wallet & Blockchain <span class="khmer subtle" style="font-size:13px;">(កាបូប និងប្លុកឆេន)</span></h3>

      <div id="settingsWalletNotConnected">
        <div class="wallet-warning">
          <span class="ww-icon">🔌</span>
          <div class="ww-text">
            No MetaMask wallet connected. Connect to sign blockchain transactions from your browser.
          </div>
        </div>
        <button class="wallet-btn" id="settingsConnectWalletBtn" style="margin-top:12px;">
          <span class="mm-icon">🦊</span>
          Connect MetaMask
        </button>
      </div>

      <div id="settingsWalletConnected" style="display:none;">
        <div class="settings-row" style="flex-wrap:wrap;">
          <div class="settings-label">
            <strong>Connected Wallet</strong>
            <small>Your MetaMask account address</small>
          </div>
          <div class="wallet-address-display mono" id="settingsWalletAddress">—</div>
        </div>
        <div class="settings-row">
          <div class="settings-label">
            <strong>Network</strong>
            <small>Current blockchain network</small>
          </div>
          <div id="settingsNetworkBadge" style="font-size:13px; font-weight:600; color:var(--green);">—</div>
        </div>
        <div class="settings-row">
          <div class="settings-label">
            <strong>Chain ID</strong>
            <small>Network identifier</small>
          </div>
          <div class="mono" id="settingsChainId" style="font-size:13px; color:var(--muted);">—</div>
        </div>
        <div style="margin-top:12px;">
          <button class="secondary" id="settingsDisconnectBtn">Disconnect Wallet</button>
        </div>
      </div>

      <!-- Contract Info -->
      <div style="margin-top:20px; padding-top:20px; border-top:1px solid var(--line);">
        <div class="settings-label" style="margin-bottom:8px;">Contract Address <span class="khmer">អាសយដ្ឋានកិច្ចសន្យា</span></div>
        <div class="contract-address mono" id="settingsContractAddress">Loading...</div>
      </div>

      <div style="margin-top:16px;">
        <div class="settings-label" style="margin-bottom:8px;">Add Hardhat to MetaMask</div>
        <div class="subtle" style="margin-bottom:12px;">To use MetaMask with the local Hardhat network, add this network manually:</div>
        <div class="contract-address" style="font-family:monospace; font-size:12px; line-height:1.8;">
          Network Name: Hardhat Localhost<br>
          RPC URL: http://127.0.0.1:8545<br>
          Chain ID: 31337<br>
          Currency: ETH
        </div>
        <button class="wallet-btn" id="addHardhatNetworkBtn" style="margin-top:12px; font-size:13px; padding:9px 18px;">
          <span class="mm-icon">🦊</span>
          Add Network to MetaMask
        </button>
      </div>
    </div>

  </div>
</section>
`;

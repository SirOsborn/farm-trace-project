export const loginView = `
<div class="login-wrapper">
  <div class="login-card">

    <!-- Header -->
    <div class="login-header">
      <span class="login-icon">🌿</span>
      <h2>TrokTrok — ត្រុកៗ</h2>
      <div class="login-subtitle english">Blockchain Farm Traceability System</div>
      <div class="login-subtitle khmer" style="margin-top:4px;">ប្រព័ន្ធតាមដានកសិដ្ឋានតាមបច្ចេកវិទ្យាប្លុកឆេន</div>
    </div>

    <!-- Body -->
    <div class="login-body">

      <!-- Credential Login -->
      <div style="text-align:left;">
        <label>
          Username <span class="khmer">ឈ្មោះអ្នកប្រើប្រាស់</span>
        </label>
        <input type="text" id="loginUsername" placeholder="e.g. manager" autocomplete="username" />

        <label>
          Password <span class="khmer">ពាក្យសម្ងាត់</span>
        </label>
        <input type="password" id="loginPassword" placeholder="e.g. password123" autocomplete="current-password" />
      </div>

      <div class="actions" style="justify-content:stretch; margin-top:20px;">
        <button id="loginBtn" style="width:100%; font-size:15px; padding:13px;">
          Login <span class="khmer" style="margin-left:8px;">ចូលគណនី</span>
        </button>
      </div>

      <!-- Divider -->
      <div class="divider">OR</div>

      <!-- MetaMask Login -->
      <button class="wallet-btn" id="loginWithMetaMaskBtn" style="width:100%; font-size:15px; padding:13px; justify-content:center;">
        <span class="mm-icon">🦊</span>
        Connect with MetaMask
        <span class="khmer" style="margin-left:6px; font-weight:400; font-size:12px;">ភ្ជាប់​គ្រូបង្ហាត់​</span>
      </button>

      <div id="loginMsg" class="message" style="margin-top:16px;"></div>

      <!-- Hint -->
      <div style="margin-top:20px; text-align:center; font-size:12px; color:var(--muted); line-height:1.6;">
        <span class="english">Default: <strong>manager</strong> / <strong>password123</strong></span>
        <span class="khmer" style="display:block; margin-top:4px;">លេខសម្ងាត់លំនាំដើម: manager / password123</span>
      </div>
    </div>
  </div>
</div>
`;

export const loginView = `
<div style="width: 100%; display: flex; justify-content: center; align-items: center; min-height: 100vh;">
  <div class="card" style="width: 100%; max-width:400px; text-align:center;">
    <div style="margin-bottom: 30px;">
      <h2 style="font-size: 28px; margin: 0; color: var(--color-primary);">TrokTrok</h2>
      <div class="khmer" style="font-size: 18px; color: var(--color-primary); margin-top: 5px;">ត្រុកៗ</div>
    </div>
    
    <div class="subtle" style="margin-bottom:24px;">
      <span class="english">Please log in to access the farm management system.</span>
      <span class="khmer">សូមចូលគណនីរបស់អ្នក ដើម្បីប្រើប្រាស់ប្រព័ន្ធគ្រប់គ្រងកសិដ្ឋាន។</span>
    </div>
    
    <div style="text-align:left;">
      <label>Username <span class="khmer">ឈ្មោះអ្នកប្រើប្រាស់</span></label>
      <input type="text" id="loginUsername" placeholder="e.g. manager" />
      
      <label>Password <span class="khmer">ពាក្យសម្ងាត់</span></label>
      <input type="password" id="loginPassword" placeholder="e.g. password123" />
    </div>

    <div class="actions" style="justify-content:center; margin-top:24px;">
      <button id="loginBtn" style="width:100%; font-size: 16px;">
        Login <span class="khmer" style="margin-left: 8px;">ចូលគណនី</span>
      </button>
    </div>
    <div id="loginMsg" class="message"></div>
  </div>
</div>
`;

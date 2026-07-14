export const settingsView = `
<section class="panel" id="panel-settings">
  <div class="card" style="max-width: 600px; margin: 0 auto;">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px;">
      <div>
        <h2>Settings</h2>
        <div class="khmer subtle">ការកំណត់</div>
      </div>
    </div>

    <div style="margin-bottom: 32px;">
      <h3>Appearance <span class="khmer subtle" style="font-size: 14px;">(រូបរាង)</span></h3>
      <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--border);">
        <div>
          <strong>Dark Mode</strong>
          <div class="subtle khmer" style="font-size:12px;">ងងឹត</div>
        </div>
        <label class="switch">
          <input type="checkbox" id="settingThemeToggle">
          <span class="slider round"></span>
        </label>
      </div>
    </div>

    <div>
      <h3>Language <span class="khmer subtle" style="font-size: 14px;">(ភាសា)</span></h3>
      <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 16px;">
        <label class="radio-card">
          <input type="radio" name="langPref" value="lang-en">
          <div class="card-content">
            <strong>English Only</strong>
          </div>
        </label>
        
        <label class="radio-card">
          <input type="radio" name="langPref" value="lang-km">
          <div class="card-content">
            <strong><span class="khmer" style="display:inline;">ភាសាខ្មែរតែមួយ</span></strong>
          </div>
        </label>

        <label class="radio-card">
          <input type="radio" name="langPref" value="lang-both">
          <div class="card-content">
            <strong>Bilingual (English + <span class="khmer" style="display:inline;">ខ្មែរ</span>)</strong>
          </div>
        </label>
      </div>
    </div>
  </div>
</section>
`;

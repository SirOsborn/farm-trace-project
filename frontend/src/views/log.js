export const logView = `
<section class="panel" id="panel-log">
  <div class="card">
    <div class="toolbar">
      <div>
        <h2>Daily Crop Activity Log <span class="khmer" style="font-weight:400; font-size:16px;">កំណត់ត្រាសកម្មភាពដំណាំប្រចាំថ្ងៃ</span></h2>
        <div class="subtle">Record today's field work to the blockchain. <span class="khmer">កត់ត្រាការងារវាល​ថ្ងៃ​នេះ​ទៅ​លើ​ប្លុក​ឆេន។</span></div>
      </div>
      <div id="logSigningBadge" style="font-size:12px; color:var(--muted); text-align:right; line-height:1.5;">
        Signing via:<br><strong id="logSigningMethod" style="color:var(--green);">Backend (auto)</strong>
      </div>
    </div>

    <!-- MetaMask Warning if not connected -->
    <div id="logWalletWarning" class="wallet-warning" style="display:none;">
      <span class="ww-icon">🦊</span>
      <div class="ww-text">
        MetaMask not connected — logs will be signed by the backend worker account.
        <a href="#" id="logConnectWalletLink" style="color:var(--orange); margin-left:4px;">Connect now →</a>
      </div>
    </div>

    <!-- STEP 1: General Info & Location -->
    <div class="form-section" style="border-top:none; padding-top:0; margin-top:0;">
      <div class="form-title">📍 Step 1: Field Information <span class="khmer subtle" style="font-size:13px;">(ទីតាំង)</span></div>
      <div class="row two">
        <div>
          <label>Date <span class="khmer">កាលបរិច្ឆេទ</span></label>
          <input type="date" id="logDate" />
        </div>
        <div>
          <label>Weather <span class="khmer">ធាតុអាកាស</span></label>
          <select id="logWeatherSelect">
            <option value="Sunny">☀️ Sunny (មេឃស្រឡះ)</option>
            <option value="Rain">🌧️ Rain (ភ្លៀង)</option>
            <option value="Overcast">☁️ Overcast (មេឃស្រទំ)</option>
            <option value="Hot">🌡️ Hot (ក្តៅខ្លាំង)</option>
            <option value="Windy">💨 Windy (ខ្យល់ក្លៀវ)</option>
          </select>
        </div>
      </div>
      <div class="row" style="margin-top:16px;">
        <div>
          <label>Block <span class="khmer">ប្លុក</span></label>
          <select id="logBlockSelect"></select>
        </div>
        <div>
          <label>Lot <span class="khmer">ឡូត៍</span></label>
          <select id="logLotSelect"></select>
        </div>
        <div>
          <label>Crop Type <span class="khmer">ប្រភេទដំណាំ</span></label>
          <input type="text" id="logCropType" placeholder="e.g. Tomato, Apple, Cassava" />
        </div>
      </div>
    </div>

    <!-- STEP 2: Task Type -->
    <div class="form-section">
      <div class="form-title">🛠️ Step 2: Task Type <span class="khmer subtle" style="font-size:13px;">(ប្រភេទសកម្មភាព)</span></div>
      <div class="row two" id="taskSelectionGrid">

        <label class="radio-card">
          <input type="radio" name="logTaskType" value="land_prep">
          <div class="card-content" style="text-align:center;">
            <div style="font-size:24px;">🚜</div>
            <strong>Land Prep</strong>
            <div class="khmer subtle" style="margin:4px 0 0; font-size:12px;">ការរៀបចំដី</div>
          </div>
        </label>

        <label class="radio-card">
          <input type="radio" name="logTaskType" value="planting">
          <div class="card-content" style="text-align:center;">
            <div style="font-size:24px;">🌱</div>
            <strong>Planting</strong>
            <div class="khmer subtle" style="margin:4px 0 0; font-size:12px;">ការដាំដុះ</div>
          </div>
        </label>

        <label class="radio-card">
          <input type="radio" name="logTaskType" value="maintenance">
          <div class="card-content" style="text-align:center;">
            <div style="font-size:24px;">🔧</div>
            <strong>Maintenance</strong>
            <div class="khmer subtle" style="margin:4px 0 0; font-size:12px;">ការថែទាំ</div>
          </div>
        </label>

        <label class="radio-card">
          <input type="radio" name="logTaskType" value="irrigation">
          <div class="card-content" style="text-align:center;">
            <div style="font-size:24px;">💧</div>
            <strong>Irrigation</strong>
            <div class="khmer subtle" style="margin:4px 0 0; font-size:12px;">ការស្រោចស្រព</div>
          </div>
        </label>

        <label class="radio-card">
          <input type="radio" name="logTaskType" value="harvesting">
          <div class="card-content" style="text-align:center;">
            <div style="font-size:24px;">🌾</div>
            <strong>Harvesting</strong>
            <div class="khmer subtle" style="margin:4px 0 0; font-size:12px;">ការប្រមូលផល</div>
          </div>
        </label>

        <label class="radio-card">
          <input type="radio" name="logTaskType" value="input">
          <div class="card-content" style="text-align:center;">
            <div style="font-size:24px;">🧪</div>
            <strong>Fertilizer / Input</strong>
            <div class="khmer subtle" style="margin:4px 0 0; font-size:12px;">ធាតុចូលកសិកម្ម</div>
          </div>
        </label>

      </div>
    </div>

    <!-- STEP 3: Dynamic Task Fields -->
    <div id="dynamicTaskFields" style="display:none;" class="form-section">
      <div class="form-title">📝 Step 3: Task Details <span class="khmer subtle" style="font-size:13px;">(ព័ត៌មានលម្អិត)</span></div>

      <!-- Land Prep -->
      <div id="tf-land_prep" class="task-form-group" style="display:none;">
        <div class="row">
          <div><label>Start Time <span class="khmer">ម៉ោងចាប់ផ្តើម</span></label><input type="time" id="lpStart" /></div>
          <div><label>End Time <span class="khmer">ម៉ោងបញ្ចប់</span></label><input type="time" id="lpEnd" /></div>
          <div><label>Workers <span class="khmer">ចំនួនមនុស្ស</span></label><input type="number" id="lpWorkers" min="0" placeholder="0" /></div>
        </div>
      </div>

      <!-- Planting -->
      <div id="tf-planting" class="task-form-group" style="display:none;">
        <div class="row">
          <div><label>Quantity <span class="khmer">ចំនួន</span></label><input type="text" id="plQty" placeholder="e.g. 200 seedlings" /></div>
          <div><label>Seed Source <span class="khmer">ប្រភពពូជ</span></label><input type="text" id="plSource" placeholder="e.g. Local Nursery" /></div>
        </div>
        <div class="row" style="margin-top:16px;">
          <div><label>Start <span class="khmer">ម៉ោងចាប់ផ្តើម</span></label><input type="time" id="plStart" /></div>
          <div><label>End <span class="khmer">ម៉ោងបញ្ចប់</span></label><input type="time" id="plEnd" /></div>
          <div><label>Workers <span class="khmer">ចំនួនមនុស្ស</span></label><input type="number" id="plWorkers" min="0" placeholder="0" /></div>
        </div>
      </div>

      <!-- Maintenance -->
      <div id="tf-maintenance" class="task-form-group" style="display:none;">
        <div class="row">
          <div><label>Start <span class="khmer">ម៉ោងចាប់ផ្តើម</span></label><input type="time" id="mnStart" /></div>
          <div><label>End <span class="khmer">ម៉ោងបញ្ចប់</span></label><input type="time" id="mnEnd" /></div>
          <div><label>Workers <span class="khmer">ចំនួនមនុស្ស</span></label><input type="number" id="mnWorkers" min="0" placeholder="0" /></div>
        </div>
      </div>

      <!-- Irrigation -->
      <div id="tf-irrigation" class="task-form-group" style="display:none;">
        <div class="row">
          <div><label>Start <span class="khmer">ម៉ោងចាប់ផ្តើម</span></label><input type="time" id="irStart" /></div>
          <div><label>End <span class="khmer">ម៉ោងបញ្ចប់</span></label><input type="time" id="irEnd" /></div>
          <div><label>Workers <span class="khmer">ចំនួនមនុស្ស</span></label><input type="number" id="irWorkers" min="0" placeholder="0" /></div>
        </div>
      </div>

      <!-- Harvesting -->
      <div id="tf-harvesting" class="task-form-group" style="display:none;">
        <div class="row">
          <div><label>Total Weight <span class="khmer">(ទម្ងន់ kg)</span></label><input type="number" id="hvWeight" placeholder="e.g. 120" /></div>
          <div><label>Start <span class="khmer">ម៉ោងចាប់ផ្តើម</span></label><input type="time" id="hvStart" /></div>
          <div><label>End <span class="khmer">ម៉ោងបញ្ចប់</span></label><input type="time" id="hvEnd" /></div>
        </div>
        <div class="row" style="margin-top:16px;">
          <div><label>Workers <span class="khmer">ចំនួនមនុស្ស</span></label><input type="number" id="hvWorkers" min="0" placeholder="0" /></div>
        </div>
      </div>

      <!-- Fertilizer / Input -->
      <div id="tf-input" class="task-form-group" style="display:none;">
        <div class="row two">
          <div><label>Input Name <span class="khmer">ឈ្មោះធាតុចូល</span></label><input type="text" id="ipName" placeholder="e.g. Compost, NPK, Neem Oil" /></div>
          <div><label>Quantity Used <span class="khmer">បរិមាណប្រើប្រាស់</span></label><input type="text" id="ipAmount" placeholder="e.g. 50 kg" /></div>
        </div>
        <label style="margin-top:16px;">Purpose <span class="khmer">គោលបំណង</span></label>
        <select id="ipPurposeSelect">
          <option value="Soil Fertility">🌱 Soil Fertility (បំប៉នដី)</option>
          <option value="Pest Control">🐛 Pest Control (ការពារសត្វល្អិត)</option>
          <option value="Disease Control">💊 Disease Control (ការពារជំងឺ)</option>
          <option value="Weed Control">🌿 Weed Control (ការពារស្មៅ)</option>
        </select>
      </div>
    </div>

    <!-- STEP 4: Observations & Evidence -->
    <div class="form-section">
      <div class="form-title">📸 Step 4: Observations & Evidence <span class="khmer subtle" style="font-size:13px;">(ការអង្កេត និងភស្តុតាង)</span></div>
      <div class="row two">
        <div>
          <label>Quality Score (1–5) <span class="khmer">ពិន្ទុគុណភាព</span></label>
          <select id="logScore">
            <option value="5">⭐⭐⭐⭐⭐ — 5 (Excellent)</option>
            <option value="4">⭐⭐⭐⭐ — 4 (Good)</option>
            <option value="3">⭐⭐⭐ — 3 (Average)</option>
            <option value="2">⭐⭐ — 2 (Poor)</option>
            <option value="1">⭐ — 1 (Critical)</option>
          </select>
        </div>
        <div>
          <label>Photo Evidence <span class="khmer">រូបថតជាភស្តុតាង</span></label>
          <input type="file" id="logPhoto" accept="image/*" />
        </div>
      </div>
      <label style="margin-top:16px;">Notes / Observations <span class="khmer">ចំណាំ / ការអង្កេត</span></label>
      <textarea id="logNote" rows="3" placeholder="Describe what you observed, any issues, pest signs, soil conditions..."></textarea>
    </div>

    <!-- Worker Info (auto-filled from MetaMask or backend) -->
    <div class="form-section">
      <div style="display:flex; align-items:center; gap:10px; font-size:13px; color:var(--muted);">
        <span>👷 Worker signing as:</span>
        <span id="logWorker" class="mono" style="color:var(--ink); font-weight:600; background:var(--panel-2); padding:4px 12px; border-radius:8px; border:1px solid var(--line);">Backend Auto</span>
      </div>
    </div>

    <div class="actions">
      <button class="blue" id="submitLogBtn" style="width:100%; font-size:16px; padding:14px;">
        ⛓️ Submit Log to Blockchain
        <span class="khmer" style="margin-left:8px; font-size:13px; font-weight:400;">រក្សាទុកក្នុងប្លុកឆេន</span>
      </button>
    </div>
    <div id="logMsg" class="message"></div>
  </div>
</section>
`;

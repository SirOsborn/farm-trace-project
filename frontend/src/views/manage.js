export const manageView = `
<section class="panel" id="panel-manage">

  <!-- Dashboard -->
  <div class="card" id="manageDashboard">
    <div class="toolbar">
      <div>
        <h2>Manage Farm Actions <span class="khmer" style="font-weight:400; font-size:16px;">សកម្មភាពគ្រប់គ្រងកសិដ្ឋាន</span></h2>
        <div class="subtle">Admin-only actions processed via the backend. <span class="khmer">សកម្មភាពរដ្ឋបាលត្រូវបានដំណើរការតាម backend។</span></div>
      </div>
    </div>

    <div class="action-grid">
      <div class="action-card" id="btnShowCreateBlock">
        <span class="action-icon">🧱</span>
        <div class="action-title">Create Block <span class="khmer" style="font-size:12px; font-weight:400; display:block; margin-top:2px;">បង្កើតប្លុកថ្មី</span></div>
        <div class="action-sub">Define a new physical plot area</div>
      </div>

      <div class="action-card" id="btnShowCreateLot">
        <span class="action-icon">📦</span>
        <div class="action-title">Create Lot <span class="khmer" style="font-size:12px; font-weight:400; display:block; margin-top:2px;">បង្កើតឡូត៍ថ្មី</span></div>
        <div class="action-sub">Start a new traceable crop cycle</div>
      </div>

      <div class="action-card" id="btnShowRecordHarvest">
        <span class="action-icon">🌾</span>
        <div class="action-title">Record Harvest <span class="khmer" style="font-size:12px; font-weight:400; display:block; margin-top:2px;">កត់ត្រាការប្រមូលផល</span></div>
        <div class="action-sub">Log harvested quantities on-chain</div>
      </div>

      <div class="action-card" id="btnShowRecordTransfer">
        <span class="action-icon">🚛</span>
        <div class="action-title">Market Transfer <span class="khmer" style="font-size:12px; font-weight:400; display:block; margin-top:2px;">កត់ត្រាការដឹកជញ្ជូន</span></div>
        <div class="action-sub">Record farm-to-market dispatch</div>
      </div>
    </div>
  </div>

  <!-- Forms Panel -->
  <div id="manageForms" style="display: none;">
    <button id="btnBackToManage" class="secondary" style="margin-bottom: 20px;">
      ← Back to Actions <span class="khmer" style="margin-left:8px;">ត្រលប់ក្រោយ</span>
    </button>

    <!-- Create Block Form -->
    <div class="card manage-form" id="formCreateBlock" style="display: none;">
      <h2>🧱 Create New Block <span class="khmer" style="font-weight:400; font-size:16px;">បង្កើតប្លុកថ្មី</span></h2>
      <div class="subtle">A block is a broad physical area on the farm (e.g. tomato plot, orchard). <span class="khmer">ប្លុកគឺជាតំបន់ធំមួយនៅក្នុងកសិដ្ឋាន (ឧ. ដំណាំប៉េងប៉ោះ, សួនផ្លែឈើ)។</span></div>
      <div class="row two">
        <div>
          <label>Block Name <span class="khmer">ឈ្មោះប្លុក</span></label>
          <input type="text" id="blockName" placeholder="e.g. Block B - Potatoes" />
        </div>
        <div>
          <label>Block Type <span class="khmer">ប្រភេទប្លុក</span></label>
          <select id="blockType">
            <option value="0">🥬 Vegetable (បន្លែ)</option>
            <option value="1">🍎 Fruit (ផ្លែឈើ)</option>
            <option value="2">⭐ Other (ផ្សេងៗ)</option>
          </select>
        </div>
      </div>
      <div class="actions">
        <button class="blue" id="createBlockBtn">🧱 Create Block <span class="khmer" style="margin-left:8px;">បង្កើតប្លុក</span></button>
      </div>
      <div id="blockMsg" class="message"></div>
    </div>

    <!-- Create Lot Form -->
    <div class="card manage-form" id="formCreateLot" style="display: none;">
      <h2>📦 Create New Lot <span class="khmer" style="font-weight:400; font-size:16px;">បង្កើតឡូត៍ថ្មី</span></h2>
      <div class="subtle">A lot is a specific, traceable crop cycle within a Block. <span class="khmer">ឡូត៍គឺជាផ្នែកដំណាំដែលអាចតាមដានបាន ក្នុងប្លុក។</span></div>
      <div class="row two">
        <div>
          <label>Select Block <span class="khmer">ជ្រើសរើសប្លុក</span></label>
          <select id="lotBlockSelect"></select>
        </div>
        <div>
          <label>Lot Name <span class="khmer">ឈ្មោះឡូត៍</span></label>
          <input type="text" id="lotName" placeholder="e.g. Lot A01" />
        </div>
      </div>
      <div class="actions">
        <button class="blue" id="createLotBtn">📦 Create Lot <span class="khmer" style="margin-left:8px;">បង្កើតឡូត៍</span></button>
      </div>
      <div id="lotMsg" class="message"></div>
    </div>

    <!-- Record Harvest Form -->
    <div class="card manage-form" id="formRecordHarvest" style="display: none;">
      <h2>🌾 Record Harvest <span class="khmer" style="font-weight:400; font-size:16px;">កត់ត្រាការប្រមូលផល</span></h2>
      <div class="subtle">Signing method: <strong id="harvestSignMethod">Backend (auto)</strong></div>
      <div class="row two">
        <div>
          <label>Block <span class="khmer">ប្លុក</span></label>
          <select id="harvestBlockSelect"></select>
        </div>
        <div>
          <label>Lot <span class="khmer">ឡូត៍</span></label>
          <select id="harvestLotSelect"></select>
        </div>
      </div>
      <div class="row" style="margin-top:16px;">
        <div>
          <label>Quantity <span class="khmer">បរិមាណ</span></label>
          <input type="number" id="harvestQty" min="1" value="10" />
        </div>
        <div>
          <label>Unit <span class="khmer">ឯកតា</span></label>
          <input type="text" id="harvestUnit" value="kg" placeholder="kg / boxes / punnets" />
        </div>
        <div>
          <label>Quality Grade <span class="khmer">កម្រិតគុណភាព</span></label>
          <select id="harvestGrade">
            <option value="A">Grade A — Premium</option>
            <option value="B">Grade B — Standard</option>
            <option value="C">Grade C — Economy</option>
            <option value="Reject">Reject</option>
          </select>
        </div>
      </div>
      <div class="actions">
        <button class="blue" id="submitHarvestBtn">🌾 Record Harvest <span class="khmer" style="margin-left:8px;">បញ្ជូនការប្រមូលផល</span></button>
      </div>
      <div id="harvestMsg" class="message"></div>
    </div>

    <!-- Record Transfer Form -->
    <div class="card manage-form" id="formRecordTransfer" style="display: none;">
      <h2>🚛 Record Market Transfer <span class="khmer" style="font-weight:400; font-size:16px;">កត់ត្រាការដឹកជញ្ជូន</span></h2>
      <div class="subtle">Signing method: <strong id="transferSignMethod">Backend (auto)</strong></div>
      <div class="row two">
        <div>
          <label>Block <span class="khmer">ប្លុក</span></label>
          <select id="transferBlockSelect"></select>
        </div>
        <div>
          <label>Lot <span class="khmer">ឡូត៍</span></label>
          <select id="transferLotSelect"></select>
        </div>
      </div>
      <div class="row" style="margin-top:16px;">
        <div>
          <label>Quantity <span class="khmer">បរិមាណ</span></label>
          <input type="number" id="transferQty" min="1" value="10" />
        </div>
        <div>
          <label>Unit <span class="khmer">ឯកតា</span></label>
          <input type="text" id="transferUnit" value="kg" />
        </div>
        <div>
          <label>Destination <span class="khmer">គោលដៅ</span></label>
          <input type="text" id="transferDestination" value="Central Market" placeholder="Market / Supermarket" />
        </div>
      </div>
      <label>Note <span class="khmer">កំណត់សម្គាល់</span></label>
      <input type="text" id="transferNote" placeholder="e.g. Dispatch on truck 1" />
      <div class="actions">
        <button class="blue" id="submitTransferBtn">🚛 Record Transfer <span class="khmer" style="margin-left:8px;">បញ្ជូនការដឹកជញ្ជូន</span></button>
      </div>
      <div id="transferMsg" class="message"></div>
    </div>

  </div>
</section>
`;

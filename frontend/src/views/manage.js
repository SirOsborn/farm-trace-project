export const manageView = `
<section class="panel" id="panel-manage">
  
  <div class="card" id="manageDashboard">
    <div class="toolbar">
      <div>
        <h2>Manage Farm Actions</h2>
        <div class="subtle khmer">សកម្មភាពគ្រប់គ្រងកសិដ្ឋាន</div>
      </div>
    </div>
    
    <div class="row two">
      <div class="stat" id="btnShowCreateBlock" style="cursor: pointer; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 40px;">
        <div style="font-size: 16px; font-weight: 700; color: var(--ink);">Create Block</div>
        <div class="khmer subtle" style="margin-top:4px;">បង្កើតប្លុកថ្មី</div>
      </div>
      
      <div class="stat" id="btnShowCreateLot" style="cursor: pointer; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 40px;">
        <div style="font-size: 16px; font-weight: 700; color: var(--ink);">Create Lot</div>
        <div class="khmer subtle" style="margin-top:4px;">បង្កើតឡូត៍ថ្មី</div>
      </div>

      <div class="stat" id="btnShowRecordHarvest" style="cursor: pointer; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 40px;">
        <div style="font-size: 16px; font-weight: 700; color: var(--ink);">Record Harvest</div>
        <div class="khmer subtle" style="margin-top:4px;">កត់ត្រាការប្រមូលផល</div>
      </div>

      <div class="stat" id="btnShowRecordTransfer" style="cursor: pointer; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 40px;">
        <div style="font-size: 16px; font-weight: 700; color: var(--ink);">Market Transfer</div>
        <div class="khmer subtle" style="margin-top:4px;">កត់ត្រាការដឹកជញ្ជូន</div>
      </div>
    </div>
  </div>

  <div id="manageForms" style="display: none;">
    <button id="btnBackToManage" class="secondary" style="margin-bottom: 24px;">
      &larr; Back to Actions <span class="khmer" style="margin-left:8px;">ត្រលប់ក្រោយ</span>
    </button>
  
    <!-- Create Block Form -->
    <div class="card manage-form" id="formCreateBlock" style="display: none;">
      <h2>Create New Block <span class="khmer">បង្កើតប្លុកថ្មី</span></h2>
      <div class="subtle">A block is a broad physical area on the farm. <span class="khmer">ប្លុកគឺជាតំបន់ធំមួយនៅក្នុងកសិដ្ឋាន។</span></div>
      <div class="row">
        <div>
          <label>Block Name <span class="khmer">ឈ្មោះប្លុក</span></label>
          <input type="text" id="blockName" placeholder="e.g. Block B - Potatoes" />
        </div>
        <div>
          <label>Block Type <span class="khmer">ប្រភេទប្លុក</span></label>
          <select id="blockType">
            <option value="0">Vegetable (បន្លែ)</option>
            <option value="1">Fruit (ផ្លែឈើ)</option>
            <option value="2">Other (ផ្សេងៗ)</option>
          </select>
        </div>
      </div>
      <div class="actions">
        <button class="blue" id="createBlockBtn">Create Block <span class="khmer" style="margin-left:8px;">បង្កើតប្លុក</span></button>
      </div>
      <div id="blockMsg" class="message"></div>
    </div>

    <!-- Create Lot Form -->
    <div class="card manage-form" id="formCreateLot" style="display: none;">
      <h2>Create New Lot <span class="khmer">បង្កើតឡូត៍ថ្មី</span></h2>
      <div class="subtle">A lot is a specific, traceable crop cycle within a Block. <span class="khmer">ឡូត៍គឺជាផ្នែកមួយនៃដំណាំដែលអាចតាមដានបានក្នុងប្លុក។</span></div>
      <div class="row">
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
        <button class="blue" id="createLotBtn">Create Lot <span class="khmer" style="margin-left:8px;">បង្កើតឡូត៍</span></button>
      </div>
      <div id="lotMsg" class="message"></div>
    </div>

    <!-- Record Harvest Form -->
    <div class="card manage-form" id="formRecordHarvest" style="display: none;">
      <h2>Record Harvest <span class="khmer">កត់ត្រាការប្រមូលផល</span></h2>
      <div class="row">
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
          <input type="text" id="harvestUnit" value="kg" />
        </div>
        <div>
          <label>Quality Grade <span class="khmer">កម្រិតគុណភាព</span></label>
          <input type="text" id="harvestGrade" value="A" />
        </div>
      </div>
      <div class="actions">
        <button class="blue" id="submitHarvestBtn">Record Harvest <span class="khmer" style="margin-left:8px;">បញ្ជូនការប្រមូលផល</span></button>
      </div>
      <div id="harvestMsg" class="message"></div>
    </div>

    <!-- Record Transfer Form -->
    <div class="card manage-form" id="formRecordTransfer" style="display: none;">
      <h2>Record Market Transfer <span class="khmer">កត់ត្រាការដឹកជញ្ជូន</span></h2>
      <div class="row">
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
          <input type="text" id="transferDestination" value="Central Market" />
        </div>
      </div>
      <label>Note <span class="khmer">កំណត់សម្គាល់</span></label>
      <input type="text" id="transferNote" placeholder="e.g. Dispatch truck 1" />
      <div class="actions">
        <button class="blue" id="submitTransferBtn">Record Transfer <span class="khmer" style="margin-left:8px;">បញ្ជូនការដឹកជញ្ជូន</span></button>
      </div>
      <div id="transferMsg" class="message"></div>
    </div>
    
  </div>
</section>
`;

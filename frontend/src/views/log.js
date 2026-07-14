export const logView = `
<section class="panel" id="panel-log">
  <div class="card">
    <div class="toolbar">
      <div>
        <h2>Daily Crop Activity Log</h2>
        <div class="subtle khmer">បញ្ជីតាមដានសកម្មភាពដំណាំប្រចាំថ្ងៃ</div>
      </div>
    </div>

    <!-- ALWAYS VISIBLE: General Info & Location -->
    <div class="form-section">
      <div class="row two">
        <div>
          <label>Date <span class="khmer">កាលបរិច្ឆេទ</span></label>
          <input type="date" id="logDate" />
        </div>
        <div>
          <label>Weather <span class="khmer">ធាតុអាកាស</span></label>
          <select id="logWeatherSelect">
            <option value="Sunny">Sunny (មេឃស្រឡះ)</option>
            <option value="Rain">Rain (ភ្លៀង)</option>
            <option value="Overcast">Overcast (មេឃស្រទំ)</option>
            <option value="Hot">Hot (ក្តៅខ្លាំង)</option>
          </select>
        </div>
      </div>
      <div class="row" style="margin-top: 16px;">
        <div>
          <label>Block <span class="khmer">ឈ្មោះប្លុក</span></label>
          <select id="logBlockSelect"></select>
        </div>
        <div>
          <label>Lot <span class="khmer">ឈ្មោះឡូត៍</span></label>
          <select id="logLotSelect"></select>
        </div>
        <div>
          <label>Crop Type <span class="khmer">ប្រភេទដំណាំ</span></label>
          <input type="text" id="logCropType" placeholder="e.g. Cassava" />
        </div>
      </div>
    </div>

    <!-- STEP 2: TASK SELECTION -->
    <div class="form-section">
      <div class="form-title">What task are you recording? <span class="khmer subtle" style="font-size: 14px;">(តើសកម្មភាពអ្វី?)</span></div>
      <div class="row two" id="taskSelectionGrid">
        <label class="radio-card">
          <input type="radio" name="logTaskType" value="land_prep">
          <div class="card-content" style="text-align: center;">
            <strong>Land Prep</strong>
            <div class="khmer subtle" style="margin: 4px 0 0 0; font-size: 12px;">ការរៀបចំដី</div>
          </div>
        </label>
        
        <label class="radio-card">
          <input type="radio" name="logTaskType" value="planting">
          <div class="card-content" style="text-align: center;">
            <strong>Planting</strong>
            <div class="khmer subtle" style="margin: 4px 0 0 0; font-size: 12px;">ការដាំដុះ</div>
          </div>
        </label>

        <label class="radio-card">
          <input type="radio" name="logTaskType" value="maintenance">
          <div class="card-content" style="text-align: center;">
            <strong>Maintenance</strong>
            <div class="khmer subtle" style="margin: 4px 0 0 0; font-size: 12px;">ការថែទាំ</div>
          </div>
        </label>

        <label class="radio-card">
          <input type="radio" name="logTaskType" value="irrigation">
          <div class="card-content" style="text-align: center;">
            <strong>Irrigation</strong>
            <div class="khmer subtle" style="margin: 4px 0 0 0; font-size: 12px;">ការស្រោចស្រព</div>
          </div>
        </label>

        <label class="radio-card">
          <input type="radio" name="logTaskType" value="harvesting">
          <div class="card-content" style="text-align: center;">
            <strong>Harvesting</strong>
            <div class="khmer subtle" style="margin: 4px 0 0 0; font-size: 12px;">ការប្រមូលផល</div>
          </div>
        </label>
        
        <label class="radio-card">
          <input type="radio" name="logTaskType" value="input">
          <div class="card-content" style="text-align: center;">
            <strong>Fertilizer/Input</strong>
            <div class="khmer subtle" style="margin: 4px 0 0 0; font-size: 12px;">ធាតុចូលកសិកម្ម</div>
          </div>
        </label>
      </div>
    </div>

    <!-- DYNAMIC TASK FIELDS -->
    <div id="dynamicTaskFields" style="display:none;" class="form-section">
      
      <!-- Land Prep Fields -->
      <div id="tf-land_prep" class="task-form-group" style="display:none;">
         <div class="row">
            <div><label>Start (ម៉ោងចាប់ផ្តើម)</label><input type="time" id="lpStart" /></div>
            <div><label>End (ម៉ោងបញ្ចប់)</label><input type="time" id="lpEnd" /></div>
            <div><label>Workers (ចំនួនមនុស្ស)</label><input type="number" id="lpWorkers" min="0" /></div>
         </div>
      </div>
      
      <!-- Planting Fields -->
      <div id="tf-planting" class="task-form-group" style="display:none;">
         <div class="row">
            <div><label>Quantity (ចំនួន)</label><input type="text" id="plQty" /></div>
            <div><label>Source (ប្រភពពូជ)</label><input type="text" id="plSource" /></div>
         </div>
         <div class="row" style="margin-top:16px;">
            <div><label>Start (ម៉ោងចាប់ផ្តើម)</label><input type="time" id="plStart" /></div>
            <div><label>End (ម៉ោងបញ្ចប់)</label><input type="time" id="plEnd" /></div>
            <div><label>Workers (ចំនួនមនុស្ស)</label><input type="number" id="plWorkers" min="0" /></div>
         </div>
      </div>

      <!-- Maintenance / Irrigation Fields (Generic) -->
      <div id="tf-maintenance" class="task-form-group" style="display:none;">
         <div class="row">
            <div><label>Start (ម៉ោងចាប់ផ្តើម)</label><input type="time" id="mnStart" /></div>
            <div><label>End (ម៉ោងបញ្ចប់)</label><input type="time" id="mnEnd" /></div>
            <div><label>Workers (ចំនួនមនុស្ស)</label><input type="number" id="mnWorkers" min="0" /></div>
         </div>
      </div>
      <div id="tf-irrigation" class="task-form-group" style="display:none;">
         <div class="row">
            <div><label>Start (ម៉ោងចាប់ផ្តើម)</label><input type="time" id="irStart" /></div>
            <div><label>End (ម៉ោងបញ្ចប់)</label><input type="time" id="irEnd" /></div>
            <div><label>Workers (ចំនួនមនុស្ស)</label><input type="number" id="irWorkers" min="0" /></div>
         </div>
      </div>

      <!-- Harvesting Fields -->
      <div id="tf-harvesting" class="task-form-group" style="display:none;">
         <div class="row">
            <div><label>Total Weight <span class="khmer">(ទម្ងន់សរុប គីឡូក្រាម)</span></label><input type="number" id="hvWeight" placeholder="kg" /></div>
         </div>
         <div class="row" style="margin-top:16px;">
            <div><label>Start (ម៉ោងចាប់ផ្តើម)</label><input type="time" id="hvStart" /></div>
            <div><label>End (ម៉ោងបញ្ចប់)</label><input type="time" id="hvEnd" /></div>
            <div><label>Workers (ចំនួនមនុស្ស)</label><input type="number" id="hvWorkers" min="0" /></div>
         </div>
      </div>

      <!-- Input Fields -->
      <div id="tf-input" class="task-form-group" style="display:none;">
         <div class="row">
            <div><label>Input Name <span class="khmer">ឈ្មោះធាតុចូលកសិកម្ម</span></label><input type="text" id="ipName" placeholder="e.g. Compost" /></div>
            <div><label>Quantity <span class="khmer">បរិមាណប្រើប្រាស់</span></label><input type="text" id="ipAmount" placeholder="e.g. 50 kg" /></div>
         </div>
         <label style="margin-top: 16px;">Purpose <span class="khmer">គោលបំណង</span></label>
         <select id="ipPurposeSelect">
           <option value="Soil Fertility">Soil Fertility (បំប៉នដី)</option>
           <option value="Pest Control">Pest Control (ការពារសត្វល្អិត)</option>
           <option value="Disease Control">Disease Control (ការពារជំងឺ)</option>
         </select>
      </div>

    </div>

    <!-- ALWAYS VISIBLE: Final Observation & Evidence -->
    <div class="form-section">
      <div class="row two">
        <div>
          <label>Quality Score (1-5) <span class="khmer">ពិន្ទុគុណភាព</span></label>
          <input type="number" id="logScore" min="1" max="5" value="5" />
        </div>
        <div>
          <label>Photo Evidence <span class="khmer">រូបថតជាភស្តុតាង</span></label>
          <input type="file" id="logPhoto" accept="image/*" />
        </div>
      </div>

      <label style="margin-top: 16px;">Notes / Observations <span class="khmer">ចំណាំ / ការអង្កេត</span></label>
      <textarea id="logNote" rows="2" placeholder="Additional observations..."></textarea>
    </div>

    <div class="actions">
      <button class="blue" id="submitLogBtn" style="width: 100%; font-size: 16px;">
        Submit Log to Blockchain <span class="khmer" style="margin-left: 8px;">រក្សាទុកក្នុងប្លុកឆេន</span>
      </button>
    </div>
    <div id="logMsg" class="message"></div>
  </div>
</section>
`;

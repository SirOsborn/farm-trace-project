import { ethers } from 'ethers';
import { getBootstrap, getAbi, getTrace, createBlock, createLot } from './api.js';
import { setMessage, scoreColor, formatWallet, switchTab } from './ui.js';
import { homeView } from './views/home.js';
import { logView } from './views/log.js';
import { manageView } from './views/manage.js';
import { traceView } from './views/trace.js';
import { loginView } from './views/login.js';
import { settingsView } from './views/settings.js';

window.switchTab = switchTab;

document.getElementById("loginContainer").innerHTML = loginView;
document.getElementById("appContent").innerHTML = homeView + logView + manageView + traceView + settingsView;

let appState = null;
let provider = null;
let signer = null;
let contract = null;
let contractABI = null;

const els = {
  farmName: document.getElementById("farmName"),
  blockCountStat: document.getElementById("blockCountStat"),
  logCountStat: document.getElementById("logCountStat"),
  lotCountStat: document.getElementById("lotCountStat"),
  traceBlockSelect: document.getElementById("traceBlockSelect"),
  traceLotSelect: document.getElementById("traceLotSelect"),
  traceResult: document.getElementById("traceResult"),
};

// Theme and Language initialization is handled in settings view JS, but we trigger it here
const savedLang = localStorage.getItem('lang') || 'lang-both';
document.body.classList.add(savedLang);

const isDark = localStorage.getItem('theme') === 'dark';
if (isDark) document.body.classList.add('dark');

function applyRoles(role) {
  document.getElementById("userRole").textContent = role || "None";
  const manageTab = document.querySelector('.tab[data-tab="manage"]');
  const traceTab = document.querySelector('.tab[data-tab="trace"]');
  if (role === 'WORKER') {
    manageTab.style.display = 'none';
    traceTab.style.display = 'none';
  } else {
    manageTab.style.display = 'flex';
    traceTab.style.display = 'flex';
  }
}

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  document.getElementById("logoutBtn").style.display = "none";
  document.getElementById("refreshBtn").style.display = "none";
  document.getElementById("appContainer").style.display = "none";
  document.getElementById("loginContainer").style.display = "flex";
  
  // Clear login inputs
  document.getElementById("loginUsername").value = "";
  document.getElementById("loginPassword").value = "";
  document.getElementById("loginMsg").style.display = "none";
});

// Settings Handlers
document.getElementById("settingThemeToggle").checked = isDark;
document.getElementById("settingThemeToggle").addEventListener("change", (e) => {
  if (e.target.checked) {
    document.body.classList.add("dark");
    localStorage.setItem("theme", "dark");
  } else {
    document.body.classList.remove("dark");
    localStorage.setItem("theme", "light");
  }
});

const langRadios = document.querySelectorAll('input[name="langPref"]');
langRadios.forEach(r => {
  if (r.value === savedLang) r.checked = true;
  r.addEventListener("change", (e) => {
    document.body.classList.remove("lang-en", "lang-km", "lang-both");
    document.body.classList.add(e.target.value);
    localStorage.setItem("lang", e.target.value);
  });
});

document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

// Setup log task type selection
const logTaskRadios = document.querySelectorAll('input[name="logTaskType"]');
logTaskRadios.forEach(r => {
  r.addEventListener("change", (e) => {
    document.getElementById("dynamicTaskFields").style.display = "block";
    document.querySelectorAll('.task-form-group').forEach(el => el.style.display = "none");
    const targetId = "tf-" + e.target.value;
    const targetEl = document.getElementById(targetId);
    if(targetEl) targetEl.style.display = "block";
  });
});

// Setup Manage Farm Actions Navigation
function showManageForm(formId) {
  document.getElementById("manageDashboard").style.display = "none";
  document.getElementById("manageForms").style.display = "block";
  document.querySelectorAll(".manage-form").forEach(f => f.style.display = "none");
  document.getElementById(formId).style.display = "block";
}
document.getElementById("btnShowCreateBlock").addEventListener("click", () => showManageForm("formCreateBlock"));
document.getElementById("btnShowCreateLot").addEventListener("click", () => showManageForm("formCreateLot"));
document.getElementById("btnShowRecordHarvest").addEventListener("click", () => showManageForm("formRecordHarvest"));
document.getElementById("btnShowRecordTransfer").addEventListener("click", () => showManageForm("formRecordTransfer"));
document.getElementById("btnBackToManage").addEventListener("click", () => {
  document.getElementById("manageForms").style.display = "none";
  document.getElementById("manageDashboard").style.display = "block";
});

function populateLots(blockSelectId, lotSelectId) {
  const blockId = document.getElementById(blockSelectId).value;
  const lotSelect = document.getElementById(lotSelectId);
  lotSelect.innerHTML = "";
  if (!appState || !appState.lots) return;
  
  const relevantLots = appState.lots.filter(l => l.blockId == blockId);
  for (const lot of relevantLots) {
    const opt = document.createElement("option");
    opt.value = lot.id;
    opt.textContent = `${lot.name} (ID: ${lot.id})`;
    lotSelect.appendChild(opt);
  }
}

function renderBlocks() {
  if (!appState) return;

  const bSelects = ["logBlockSelect", "harvestBlockSelect", "transferBlockSelect", "lotBlockSelect", "traceBlockSelect"];
  for (const selId of bSelects) {
    const sel = document.getElementById(selId);
    sel.innerHTML = "";
    for (const block of appState.blocks) {
      const opt = document.createElement("option");
      opt.value = block.id;
      opt.textContent = `${block.name} (ID: ${block.id})`;
      sel.appendChild(opt);
    }
  }

  // Hook up change listeners to populate lots
  document.getElementById("logBlockSelect").addEventListener("change", () => populateLots("logBlockSelect", "logLotSelect"));
  document.getElementById("harvestBlockSelect").addEventListener("change", () => populateLots("harvestBlockSelect", "harvestLotSelect"));
  document.getElementById("transferBlockSelect").addEventListener("change", () => populateLots("transferBlockSelect", "transferLotSelect"));
  document.getElementById("traceBlockSelect").addEventListener("change", () => populateLots("traceBlockSelect", "traceLotSelect"));

  // Initial populate
  populateLots("logBlockSelect", "logLotSelect");
  populateLots("harvestBlockSelect", "harvestLotSelect");
  populateLots("transferBlockSelect", "transferLotSelect");
  populateLots("traceBlockSelect", "traceLotSelect");
}

function syncHeader() {
  els.farmName.textContent = appState.farmName || "TrokTrok Farm";
  els.blockCountStat.textContent = String(appState.counts.blocks);
  els.logCountStat.textContent = String(appState.counts.logs);
  els.lotCountStat.textContent = String(appState.counts.lots);
}

function renderTrace(data) {
  const lot = data.lot;
  if (!lot) {
    els.traceResult.innerHTML = `<div class="empty">Lot not found.</div>`;
    return;
  }

  const events = [
    {
      type: "Created <span class=\"khmer\" style=\"font-size:12px;font-weight:400\">បង្កើត</span>",
      when: Number(lot.createdAt) * 1000,
      what: `${lot.name} Registered <span class=\"khmer\" style=\"font-size:14px;font-weight:400\">បានចុះឈ្មោះ</span>`,
      txHash: lot.txHash,
    },
    ...data.logs.map((log) => ({
      type: "Field Log <span class=\"khmer\" style=\"font-size:12px;font-weight:400\">កំណត់ត្រាវាល</span>",
      when: Number(log.timestamp) * 1000,
      what: `${log.activities ? log.activities : "Log Entry"} - ${log.cropType || "Unknown Crop"}`,
      meta: `Weather (ធាតុអាកាស): ${log.weather || "-"} | Worker: ${formatWallet(log.worker)}<br>Inputs: ${log.inputsUsed || "None"}<br>Obs: ${log.observations || "-"}<br>Note: ${log.note || "-"}${log.photoHash ? `<br><a href="http://127.0.0.1:3000/api/upload/verify/${log.photoHash}" target="_blank">View Photo Evidence</a> (Hash: ${log.photoHash})` : ""}`,
      badge: `Score: ${log.qualityScore}/5`,
      badgeColor: scoreColor(Number(log.qualityScore)),
      txHash: log.txHash,
    })),
    ...data.harvests.map((harvest) => ({
      type: "Harvest <span class=\"khmer\" style=\"font-size:12px;font-weight:400\">ប្រមូលផល</span>",
      when: Number(harvest.timestamp) * 1000,
      what: `Harvested ${harvest.quantity} ${harvest.unit} <span class=\"khmer\" style=\"font-size:14px;font-weight:400\">បានប្រមូលផល</span>`,
      meta: `Grade (កម្រិត): ${harvest.qualityGrade} | Worker: ${formatWallet(harvest.worker)}`,
      txHash: harvest.txHash,
    })),
    ...data.transfers.map((transfer) => ({
      type: "Market Transfer <span class=\"khmer\" style=\"font-size:12px;font-weight:400\">ដឹកជញ្ជូន</span>",
      when: Number(transfer.timestamp) * 1000,
      what: `Sent ${transfer.quantity} ${transfer.unit} to ${transfer.destination} <span class=\"khmer\" style=\"font-size:14px;font-weight:400\">បានដឹកជញ្ជូន</span>`,
      meta: `Note (កំណត់សម្គាល់): ${transfer.note || "-"} | Worker: ${formatWallet(transfer.worker)}`,
      txHash: transfer.txHash,
    })),
  ].sort((a, b) => a.when - b.when);

  let html = `
    <div class="block-head">
      <div>
        <h2>${lot.name}</h2>
        <div class="subtle">Block ID: ${lot.blockId} • Created ${new Date(Number(lot.createdAt) * 1000).toLocaleDateString()}</div>
      </div>
      <div class="block-id">Lot ID: ${lot.id}</div>
    </div>
    <div class="timeline">
  `;

  if (!events.length) {
    html += `<div class="empty">No activity recorded yet.</div>`;
  } else {
    for (const event of events) {
      html += `
        <div class="event">
          <div class="when">${event.type} • ${new Date(event.when).toLocaleString(undefined, {dateStyle: 'medium', timeStyle: 'short'})}</div>
          <div class="what">
            ${event.what}
            ${event.badge ? `<span class="badge" style="background:${event.badgeColor};color:#fff;border:none;">${event.badge}</span>` : ""}
          </div>
          ${event.meta ? `<div class="subtle" style="margin:4px 0 0 0;">${event.meta}</div>` : ""}
          ${event.txHash ? `<div class="subtle" style="margin:4px 0 0 0; font-family: monospace; font-size: 11px;">TX: ${event.txHash}</div>` : ""}
        </div>
      `;
    }
  }
  html += `</div>`;
  els.traceResult.innerHTML = html;
}

async function loadBootstrap() {
  try {
    appState = await getBootstrap();
    try {
      contractABI = await getAbi();
    } catch(e) { console.error("ABI not loaded", e); }
    
    if (appState.contractAddress && signer && contractABI) {
      contract = new ethers.Contract(appState.contractAddress, contractABI, signer);
    }

    renderBlocks();
    syncHeader();

    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (token) {
      document.getElementById("loginContainer").style.display = "none";
      document.getElementById("appContainer").style.display = "block";
      document.getElementById("logoutBtn").style.display = "inline-flex";
      document.getElementById("refreshBtn").style.display = "inline-flex";
      applyRoles(role);
      switchTab("home");
    } else {
      document.getElementById("appContainer").style.display = "none";
      document.getElementById("loginContainer").style.display = "flex";
    }
  } catch (e) {
    console.error("Failed to load bootstrap data:", e);
    // Even if bootstrap fails (e.g. backend down), show the login screen so it's not blank
    document.getElementById("appContainer").style.display = "none";
    document.getElementById("loginContainer").style.display = "flex";
    
    // Optionally show a connection error message on the login screen
    const loginMsg = document.getElementById("loginMsg");
    if (loginMsg) {
      loginMsg.style.display = "block";
      loginMsg.className = "message err";
      loginMsg.textContent = "Error: Could not connect to backend server.";
    }
  }
}

async function refreshAll() {
  await loadBootstrap();
  await loadTrace();
}
document.getElementById("refreshBtn").addEventListener("click", refreshAll);

async function loadTrace() {
  const lotId = document.getElementById("traceLotSelect").value;
  if (!lotId) return;
  document.getElementById("traceLotId").value = lotId;
  try {
    const data = await getTrace(lotId);
    renderTrace(data);
  } catch (e) {
    console.error("Failed to load trace", e);
  }
}
document.getElementById("traceBtn").addEventListener("click", loadTrace);

async function requireContract() {
  if (!contract) {
    await connectWallet();
    if (!contract) throw new Error("Wallet not connected or contract not loaded.");
  }
}

// Handlers
import { login as apiLogin, uploadPhoto, addDailyLog, recordHarvest, recordMarketTransfer } from './api.js';

document.getElementById("loginBtn").addEventListener("click", async () => {
  try {
    const un = document.getElementById("loginUsername").value.trim();
    const pw = document.getElementById("loginPassword").value.trim();
    if(!un || !pw) throw new Error("Enter username and password");
    
    document.getElementById("loginMsg").style.display = "block";
    setMessage("loginMsg", "ok", "Logging in...");
    
    const res = await apiLogin(un, pw);
    localStorage.setItem("token", res.token);
    localStorage.setItem("role", res.role);
    
    document.getElementById("loginMsg").style.display = "none";
    document.getElementById("loginContainer").style.display = "none";
    document.getElementById("appContainer").style.display = "block";
    document.getElementById("logoutBtn").style.display = "inline-flex";
    document.getElementById("refreshBtn").style.display = "inline-flex";
    
    applyRoles(res.role);
    switchTab("home");
  } catch(err) {
    setMessage("loginMsg", "err", err.message);
  }
});

document.getElementById("submitLogBtn").addEventListener("click", async () => {
  try {
    await requireContract();
    const blockId = Number(document.getElementById("logBlockSelect").value);
    const lotId = Number(document.getElementById("logLotSelect").value);
    const score = Number(document.getElementById("logScore").value);
    if(!lotId) throw new Error("Please select a Lot first");

    const cropType = document.getElementById("logCropType").value.trim();
    const dateStr = document.getElementById("logDate").value;
    const taskType = document.querySelector('input[name="logTaskType"]:checked')?.value;
    if(!taskType) throw new Error("Please select a task type");

    let activities = "";
    let inputsUsed = "";
    
    if (taskType === "land_prep") {
      activities = `Land Prep (${document.getElementById("lpWorkers").value || 0} workers, ${document.getElementById("lpStart").value || '?'}-${document.getElementById("lpEnd").value || '?'})`;
    } else if (taskType === "planting") {
      activities = `Planting (${document.getElementById("plQty").value || 0} qty, source: ${document.getElementById("plSource").value || '?'})`;
    } else if (taskType === "maintenance") {
      activities = `Maintenance`;
    } else if (taskType === "irrigation") {
      activities = `Irrigation`;
    } else if (taskType === "harvesting") {
      activities = `Harvesting (${document.getElementById("hvWeight").value || 0} kg)`;
    } else if (taskType === "input") {
      activities = "Natural Input Application";
      const ipName = document.getElementById("ipName").value.trim();
      const ipAmount = document.getElementById("ipAmount").value.trim();
      const purpose = document.getElementById("ipPurposeSelect").value;
      if (ipName) inputsUsed = `${ipAmount} of ${ipName} (${purpose})`;
    }
    
    const weather = document.getElementById("logWeatherSelect").value;
    const note = document.getElementById("logNote").value.trim();
    const observations = "";

    // Handle Photo Upload & Hashing
    const photoFile = document.getElementById("logPhoto").files[0];
    let photoHash = "";
    if (photoFile) {
      setMessage("logMsg", "ok", "Uploading photo and calculating hash...");
      const uploadRes = await uploadPhoto(photoFile);
      photoHash = uploadRes.photoHash;
    }

    const inputTuple = {
      blockId, dateStr, weather, lotId, cropType, activities,
      inputsUsed, observations, qualityScore: score, note, photoHash
    };

    document.getElementById("logMsg").style.display = "block";
    setMessage("logMsg", "ok", "Submitting via Backend API...");
    await addDailyLog(inputTuple);
    
    setMessage("logMsg", "ok", "Daily Crop Log successfully saved on-chain!");
    
    document.getElementById("logDate").value = "";
    document.getElementById("logWorker").value = "";
    document.getElementById("logNote").value = "";
    
    await refreshAll();
  } catch (err) {
    setMessage("logMsg", "err", err.reason || err.message);
  }
});

document.getElementById("createBlockBtn").addEventListener("click", async () => {
  try {
    const name = document.getElementById("blockName").value.trim();
    const type = Number(document.getElementById("blockType").value);
    if (!name) throw new Error("Name required");
    
    // In prototype this goes via backend so admin pays gas
    document.getElementById("blockMsg").style.display = "block";
    setMessage("blockMsg", "ok", "Creating block via Admin API...");
    await createBlock(name, type);
    setMessage("blockMsg", "ok", "Block created!");
    await refreshAll();
  } catch (err) {
    setMessage("blockMsg", "err", err.reason || err.message);
  }
});

document.getElementById("createLotBtn").addEventListener("click", async () => {
  try {
    const blockId = Number(document.getElementById("lotBlockSelect").value);
    const name = document.getElementById("lotName").value.trim();
    if (!name) throw new Error("Lot name required");
    
    document.getElementById("lotMsg").style.display = "block";
    setMessage("lotMsg", "ok", "Creating lot via Admin API...");
    await createLot(blockId, name);
    setMessage("lotMsg", "ok", "Lot created!");
    await refreshAll();
  } catch (err) {
    setMessage("lotMsg", "err", err.reason || err.message);
  }
});

document.getElementById("submitHarvestBtn").addEventListener("click", async () => {
  try {
    await requireContract();
    const blockId = Number(document.getElementById("harvestBlockSelect").value);
    const lotId = Number(document.getElementById("harvestLotSelect").value);
    const qty = Number(document.getElementById("harvestQty").value);
    const unit = document.getElementById("harvestUnit").value.trim();
    const grade = document.getElementById("harvestGrade").value.trim();
    if(!lotId) throw new Error("Please select a Lot first");
    
    document.getElementById("harvestMsg").style.display = "block";
    setMessage("harvestMsg", "ok", "Submitting via Backend API...");
    await recordHarvest(blockId, lotId, qty, unit, grade);
    
    setMessage("harvestMsg", "ok", "Harvest successfully saved on-chain!");
    await refreshAll();
  } catch (err) {
    setMessage("harvestMsg", "err", err.reason || err.message);
  }
});

document.getElementById("submitTransferBtn").addEventListener("click", async () => {
  try {
    await requireContract();
    const blockId = Number(document.getElementById("transferBlockSelect").value);
    const lotId = Number(document.getElementById("transferLotSelect").value);
    const qty = Number(document.getElementById("transferQty").value);
    const unit = document.getElementById("transferUnit").value.trim();
    const dest = document.getElementById("transferDestination").value.trim();
    const note = document.getElementById("transferNote").value.trim();
    if(!lotId) throw new Error("Please select a Lot first");
    
    document.getElementById("transferMsg").style.display = "block";
    setMessage("transferMsg", "ok", "Submitting via Backend API...");
    await recordMarketTransfer(blockId, lotId, qty, unit, dest, note);
    
    setMessage("transferMsg", "ok", "Transfer successfully saved on-chain!");
    await refreshAll();
  } catch (err) {
    setMessage("transferMsg", "err", err.reason || err.message);
  }
});

window.onload = loadBootstrap;

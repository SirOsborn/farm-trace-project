import { ethers } from 'ethers';
import {
  getBootstrap, getAbi, getChainInfo, getTrace,
  createBlock, createLot,
  login as apiLogin, uploadPhoto, addDailyLog,
  recordHarvest, recordMarketTransfer,
} from './api.js';
import { setMessage, scoreColor, formatWallet, switchTab } from './ui.js';
import { homeView }     from './views/home.js';
import { logView }      from './views/log.js';
import { manageView }   from './views/manage.js';
import { traceView }    from './views/trace.js';
import { loginView }    from './views/login.js';
import { settingsView } from './views/settings.js';

// ── Expose for inline onclick handlers ─────────────────────────────────────
window.switchTab = switchTab;

// ── Inject HTML views ───────────────────────────────────────────────────────
document.getElementById('loginContainer').innerHTML = loginView;
document.getElementById('appContent').innerHTML =
  homeView + logView + manageView + traceView + settingsView;

// ── App State ───────────────────────────────────────────────────────────────
let appState    = null;   // Bootstrap data from backend
let provider    = null;   // ethers BrowserProvider (MetaMask)
let signer      = null;   // MetaMask signer
let contract    = null;   // ethers Contract bound to MetaMask signer
let contractABI = null;   // ABI loaded from backend
let chainInfo   = null;   // { chainId, rpcUrl, contractAddress }

const HARDHAT_CHAIN_ID = 31337;

// ── DOM element cache ───────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);

// ── Theme & Language Persistence ────────────────────────────────────────────
const savedLang = localStorage.getItem('lang') || 'lang-both';
document.body.classList.add(savedLang);
const isDark = localStorage.getItem('theme') === 'dark';
if (isDark) document.body.classList.add('dark');

// ── Settings: theme toggle ──────────────────────────────────────────────────
$('settingThemeToggle').checked = isDark;
$('settingThemeToggle').addEventListener('change', (e) => {
  document.body.classList.toggle('dark', e.target.checked);
  localStorage.setItem('theme', e.target.checked ? 'dark' : 'light');
});

// ── Settings: language radios ───────────────────────────────────────────────
document.querySelectorAll('input[name="langPref"]').forEach((r) => {
  if (r.value === savedLang) r.checked = true;
  r.addEventListener('change', (e) => {
    document.body.classList.remove('lang-en', 'lang-km', 'lang-both');
    document.body.classList.add(e.target.value);
    localStorage.setItem('lang', e.target.value);
  });
});

// ── Tab switching ───────────────────────────────────────────────────────────
document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// ═══════════════════════════════════════════════════════════════════════════
//  METAMASK WALLET CONNECTION
// ═══════════════════════════════════════════════════════════════════════════

async function connectWallet() {
  if (!window.ethereum) {
    alert(
      'MetaMask is not installed.\n\n' +
      'Please install the MetaMask browser extension from metamask.io and then try again.'
    );
    throw new Error('MetaMask not installed');
  }

  try {
    // Request account access
    provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send('eth_requestAccounts', []);
    signer = await provider.getSigner();

    const network = await provider.getNetwork();
    const chainId = Number(network.chainId);

    // Warn if not on Hardhat
    if (chainId !== HARDHAT_CHAIN_ID) {
      const networkName = getNetworkName(chainId);
      const ok = confirm(
        `Warning: You are connected to "${networkName}" (Chain ID: ${chainId}).\n\n` +
        `This app uses Hardhat Localhost (Chain ID: 31337).\n\n` +
        `Go to Settings to add the Hardhat network to MetaMask, then switch networks.\n\n` +
        `Continue anyway?`
      );
      if (!ok) throw new Error('User cancelled — wrong network');
    }

    // Re-bind contract with MetaMask signer
    if (appState?.contractAddress && contractABI) {
      contract = new ethers.Contract(appState.contractAddress, contractABI, signer);
    }

    const address = await signer.getAddress();
    updateWalletUI(address, chainId);

    // Watch for account / network changes
    window.ethereum.removeAllListeners('accountsChanged');
    window.ethereum.removeAllListeners('chainChanged');

    window.ethereum.on('accountsChanged', async (accounts) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else {
        signer = await provider.getSigner();
        if (appState?.contractAddress && contractABI) {
          contract = new ethers.Contract(appState.contractAddress, contractABI, signer);
        }
        const addr = await signer.getAddress();
        const net  = await provider.getNetwork();
        updateWalletUI(addr, Number(net.chainId));
      }
    });

    window.ethereum.on('chainChanged', () => {
      // Reload on chain change — recommended by MetaMask
      window.location.reload();
    });

    return { address, chainId };
  } catch (err) {
    if (err.code === 4001) throw new Error('Connection rejected by user');
    throw err;
  }
}

function disconnectWallet() {
  provider = null;
  signer   = null;
  contract = null;
  updateWalletUI(null, null);
}

function getNetworkName(chainId) {
  const names = {
    1:     'Ethereum Mainnet',
    11155111: 'Sepolia Testnet',
    137:   'Polygon',
    31337: 'Hardhat Localhost',
  };
  return names[chainId] || `Unknown (${chainId})`;
}

function updateWalletUI(address, chainId) {
  const connected = !!address;
  const networkName = chainId ? getNetworkName(chainId) : null;
  const isCorrectNet = chainId === HARDHAT_CHAIN_ID;
  const shortAddr = address ? formatWallet(address) : null;

  // ── Topbar ──────────────────────────────────────────────────────────────
  const walletBadge     = $('walletBadge');
  const walletAddress   = $('walletAddress');
  const networkBadge    = $('networkBadge');
  const networkNameEl   = $('networkName');
  const connectBtn      = $('connectWalletBtn');

  if (connected) {
    walletBadge.style.display   = 'flex';
    walletAddress.textContent   = shortAddr;
    connectBtn.style.display    = 'none';

    networkBadge.style.display  = 'flex';
    networkBadge.className      = `network-badge ${isCorrectNet ? 'ok' : 'warn'}`;
    networkNameEl.textContent   = networkName;
  } else {
    walletBadge.style.display   = 'none';
    networkBadge.style.display  = 'none';
    connectBtn.style.display    = 'flex';
  }

  // ── Home tab ─────────────────────────────────────────────────────────────
  $('walletNotConnectedHome').style.display  = connected ? 'none' : 'block';
  $('walletConnectedHome').style.display     = connected ? 'block' : 'none';
  if (connected) {
    $('walletAddressHome').textContent  = address;
    $('walletNetworkHome').textContent  = networkName;
  }

  // ── Log tab ───────────────────────────────────────────────────────────────
  $('logWalletWarning').style.display  = connected ? 'none' : 'flex';
  $('logSigningMethod').textContent    = connected ? `MetaMask (${shortAddr})` : 'Backend (auto)';
  $('logWorker').textContent           = connected ? address : 'Backend Auto';

  // ── Manage tab: signing method hints ─────────────────────────────────────
  const harvestSign  = $('harvestSignMethod');
  const transferSign = $('transferSignMethod');
  if (harvestSign)  harvestSign.textContent  = connected ? `MetaMask (${shortAddr})` : 'Backend (auto)';
  if (transferSign) transferSign.textContent = connected ? `MetaMask (${shortAddr})` : 'Backend (auto)';

  // ── Settings tab ─────────────────────────────────────────────────────────
  $('settingsWalletNotConnected').style.display = connected ? 'none' : 'block';
  $('settingsWalletConnected').style.display    = connected ? 'block' : 'none';
  if (connected) {
    $('settingsWalletAddress').textContent    = address;
    $('settingsNetworkBadge').textContent     = networkName;
    $('settingsChainId').textContent          = chainId;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
//  ROLES
// ═══════════════════════════════════════════════════════════════════════════

function applyRoles(role) {
  $('userRole').textContent = role || 'None';
  const manageTab = document.querySelector('.tab[data-tab="manage"]');
  const traceTab  = document.querySelector('.tab[data-tab="trace"]');
  if (role === 'WORKER') {
    manageTab.style.display = 'none';
    traceTab.style.display  = 'none';
  } else {
    manageTab.style.display = '';
    traceTab.style.display  = '';
  }
}

// ═══════════════════════════════════════════════════════════════════════════
//  BOOTSTRAP & RENDER
// ═══════════════════════════════════════════════════════════════════════════

async function loadBootstrap() {
  try {
    appState = await getBootstrap();

    try {
      contractABI = await getAbi();
    } catch (e) {
      console.warn('ABI not loaded — contract interactions via MetaMask will be unavailable', e);
    }

    try {
      chainInfo = await getChainInfo();
    } catch (e) {
      console.warn('Chain info not loaded', e);
    }

    // Bind contract with existing signer if already connected
    if (appState.contractAddress && signer && contractABI) {
      contract = new ethers.Contract(appState.contractAddress, contractABI, signer);
    }

    renderBlocks();
    syncHeader();

    // Show contract address in settings
    if ($('settingsContractAddress')) {
      $('settingsContractAddress').textContent = appState.contractAddress || 'Not deployed';
    }

    const token = localStorage.getItem('token');
    const role  = localStorage.getItem('role');
    if (token) {
      showApp(role);
    } else {
      showLogin();
    }
  } catch (e) {
    console.error('Failed to load bootstrap data:', e);
    showLogin('Could not connect to backend server. Is it running on port 3000?');
  }
}

function showApp(role) {
  $('loginContainer').style.display = 'none';
  $('appContainer').style.display   = 'block';
  $('logoutBtn').style.display      = 'inline-flex';
  $('refreshBtn').style.display     = 'inline-flex';
  $('connectWalletBtn').style.display = 'flex';
  applyRoles(role);
  switchTab('home');
}

function showLogin(errMsg) {
  $('appContainer').style.display   = 'none';
  $('loginContainer').style.display = 'block';
  if (errMsg) {
    $('loginMsg').style.display = 'block';
    setMessage('loginMsg', 'err', errMsg);
  }
}

function syncHeader() {
  $('farmName').textContent         = appState.farmName || 'TrokTrok';
  $('blockCountStat').textContent   = String(appState.counts.blocks);
  $('logCountStat').textContent     = String(appState.counts.logs);
  $('lotCountStat').textContent     = String(appState.counts.lots);
}

function populateLots(blockSelectId, lotSelectId) {
  const blockId  = document.getElementById(blockSelectId).value;
  const lotSelect = document.getElementById(lotSelectId);
  lotSelect.innerHTML = '';
  if (!appState?.lots) return;
  const relevantLots = appState.lots.filter((l) => String(l.blockId) === String(blockId));
  for (const lot of relevantLots) {
    const opt = document.createElement('option');
    opt.value = lot.id;
    opt.textContent = `${lot.name} (ID: ${lot.id})`;
    lotSelect.appendChild(opt);
  }
}

function renderBlocks() {
  if (!appState) return;

  const selIds = [
    'logBlockSelect', 'harvestBlockSelect', 'transferBlockSelect',
    'lotBlockSelect', 'traceBlockSelect',
  ];
  for (const selId of selIds) {
    const sel = document.getElementById(selId);
    if (!sel) continue;
    sel.innerHTML = '';
    for (const block of appState.blocks) {
      const opt = document.createElement('option');
      opt.value = block.id;
      opt.textContent = `${block.name} (ID: ${block.id})`;
      sel.appendChild(opt);
    }
  }

  // Wire block→lot cascades
  [
    ['logBlockSelect',      'logLotSelect'],
    ['harvestBlockSelect',  'harvestLotSelect'],
    ['transferBlockSelect', 'transferLotSelect'],
    ['traceBlockSelect',    'traceLotSelect'],
  ].forEach(([bSel, lSel]) => {
    const el = document.getElementById(bSel);
    if (el) {
      el.addEventListener('change', () => populateLots(bSel, lSel));
      populateLots(bSel, lSel);
    }
  });
}

// ═══════════════════════════════════════════════════════════════════════════
//  TRACE RENDERING
// ═══════════════════════════════════════════════════════════════════════════

function renderTrace(data) {
  const lot = data.lot;
  if (!lot) {
    $('traceResult').innerHTML = `<div class="empty">Lot not found.</div>`;
    return;
  }

  const events = [
    {
      type: '📦 Created',
      when: Number(lot.createdAt) * 1000,
      what: `${lot.name} — Lot Registered on Blockchain`,
      txHash: lot.txHash,
    },
    ...data.logs.map((log) => ({
      type: '📋 Field Log',
      when: Number(log.timestamp) * 1000,
      what: `${log.activities || 'Log Entry'} — ${log.cropType || 'Unknown Crop'}`,
      meta: `Weather: ${log.weather || '—'} | Worker: ${formatWallet(log.worker)}\nInputs: ${log.inputsUsed || 'None'} | Obs: ${log.observations || '—'}\nNote: ${log.note || '—'}`,
      badge: `Score: ${log.qualityScore}/5`,
      badgeColor: scoreColor(Number(log.qualityScore)),
      photoHash: log.photoHash,
      txHash: log.txHash,
    })),
    ...data.harvests.map((harvest) => ({
      type: '🌾 Harvest',
      when: Number(harvest.timestamp) * 1000,
      what: `Harvested ${harvest.quantity} ${harvest.unit}`,
      meta: `Grade: ${harvest.qualityGrade} | Worker: ${formatWallet(harvest.worker)}`,
      txHash: harvest.txHash,
    })),
    ...data.transfers.map((transfer) => ({
      type: '🚛 Market Transfer',
      when: Number(transfer.timestamp) * 1000,
      what: `Sent ${transfer.quantity} ${transfer.unit} → ${transfer.destination}`,
      meta: `Note: ${transfer.note || '—'} | Worker: ${formatWallet(transfer.worker)}`,
      txHash: transfer.txHash,
    })),
  ].sort((a, b) => a.when - b.when);

  const typeColors = {
    '📦': '#6c757d',
    '📋': '#339af0',
    '🌾': '#2b8a3e',
    '🚛': '#f59f00',
  };

  let html = `
    <div class="block-head">
      <div>
        <h2 style="font-size:22px;">${lot.name}</h2>
        <div class="subtle" style="margin:4px 0 0;">Block ID: ${lot.blockId} • Created ${new Date(Number(lot.createdAt) * 1000).toLocaleDateString()}</div>
      </div>
      <div class="block-id">Lot #${lot.id}</div>
    </div>
    <div class="timeline">
  `;

  if (!events.length) {
    html += `<div class="empty">No activity recorded yet for this lot.</div>`;
  } else {
    for (const event of events) {
      const firstEmoji = event.type.split(' ')[0];
      html += `
        <div class="event">
          <div class="when">${event.type} &bull; ${new Date(event.when).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</div>
          <div class="what">
            ${event.what}
            ${event.badge ? `<span class="badge" style="background:${event.badgeColor};color:#fff;border:none;">${event.badge}</span>` : ''}
          </div>
          ${event.meta ? `<div class="subtle" style="margin:6px 0 0; white-space:pre-line; font-size:13px;">${event.meta}</div>` : ''}
          ${event.photoHash ? `<div style="margin-top:8px;"><a class="photo-link" href="http://127.0.0.1:3000/api/upload/verify/${event.photoHash}" target="_blank">📷 View Photo Evidence (Hash: ${event.photoHash.slice(0,12)}...)</a></div>` : ''}
          ${event.txHash ? `<div class="subtle" style="margin:6px 0 0; font-family:monospace; font-size:11px; word-break:break-all;">TX: <a href="#" style="color:var(--muted);">${event.txHash}</a></div>` : ''}
        </div>
      `;
    }
  }
  html += '</div>';
  $('traceResult').innerHTML = html;
}

// ═══════════════════════════════════════════════════════════════════════════
//  LOAD / REFRESH
// ═══════════════════════════════════════════════════════════════════════════

async function refreshAll() {
  await loadBootstrap();
  if ($('traceLotSelect').value) await loadTrace();
}

async function loadTrace() {
  const lotId = $('traceLotSelect').value;
  if (!lotId) return;
  $('traceLotId').value = lotId;
  try {
    const data = await getTrace(lotId);
    renderTrace(data);
  } catch (e) {
    console.error('Failed to load trace', e);
    $('traceResult').innerHTML = `<div class="empty" style="color:var(--red);">Failed to load trace: ${e.message}</div>`;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
//  CONTRACT HELPER — prefers MetaMask, falls back to backend API
// ═══════════════════════════════════════════════════════════════════════════

function isWalletConnected() {
  return signer !== null && contract !== null;
}

// ═══════════════════════════════════════════════════════════════════════════
//  MANAGE FORM NAVIGATION
// ═══════════════════════════════════════════════════════════════════════════

function showManageForm(formId) {
  $('manageDashboard').style.display = 'none';
  $('manageForms').style.display     = 'block';
  document.querySelectorAll('.manage-form').forEach((f) => (f.style.display = 'none'));
  $(formId).style.display = 'block';
}

$('btnShowCreateBlock').addEventListener('click',   () => showManageForm('formCreateBlock'));
$('btnShowCreateLot').addEventListener('click',     () => showManageForm('formCreateLot'));
$('btnShowRecordHarvest').addEventListener('click', () => showManageForm('formRecordHarvest'));
$('btnShowRecordTransfer').addEventListener('click',() => showManageForm('formRecordTransfer'));
$('btnBackToManage').addEventListener('click', () => {
  $('manageForms').style.display     = 'none';
  $('manageDashboard').style.display = 'block';
});

// ── Task type radio selection ────────────────────────────────────────────────
document.querySelectorAll('input[name="logTaskType"]').forEach((r) => {
  r.addEventListener('change', (e) => {
    $('dynamicTaskFields').style.display = 'block';
    document.querySelectorAll('.task-form-group').forEach((el) => (el.style.display = 'none'));
    const target = $('tf-' + e.target.value);
    if (target) target.style.display = 'block';
  });
});

// ═══════════════════════════════════════════════════════════════════════════
//  WALLET CONNECT BUTTON HANDLERS
// ═══════════════════════════════════════════════════════════════════════════

async function handleConnectWallet(msgId) {
  try {
    if (msgId) setMessage(msgId, 'ok', '🦊 Opening MetaMask...');
    await connectWallet();
    if (msgId) setMessage(msgId, 'ok', '✅ Wallet connected!');
  } catch (err) {
    if (msgId) setMessage(msgId, 'err', err.message);
    else alert('Wallet connection failed: ' + err.message);
  }
}

$('connectWalletBtn').addEventListener('click',       () => handleConnectWallet(null));
$('connectWalletHomeBtn').addEventListener('click',   () => handleConnectWallet(null));
$('settingsConnectWalletBtn').addEventListener('click', () => handleConnectWallet(null));
$('settingsDisconnectBtn').addEventListener('click',  () => disconnectWallet());

// "Connect now" link inside log warning
$('logConnectWalletLink').addEventListener('click', (e) => {
  e.preventDefault();
  handleConnectWallet('logMsg');
});

// ── Settings: Add Hardhat network to MetaMask ────────────────────────────────
$('addHardhatNetworkBtn').addEventListener('click', async () => {
  if (!window.ethereum) {
    alert('MetaMask is not installed.');
    return;
  }
  try {
    await window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [{
        chainId: '0x7A69', // 31337 in hex
        chainName: 'Hardhat Localhost',
        nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
        rpcUrls: ['http://127.0.0.1:8545'],
        blockExplorerUrls: null,
      }],
    });
  } catch (err) {
    alert('Failed to add network: ' + err.message);
  }
});

// ── "Login with MetaMask" button ─────────────────────────────────────────────
$('loginWithMetaMaskBtn').addEventListener('click', async () => {
  setMessage('loginMsg', 'ok', '🦊 Connecting MetaMask...');
  try {
    await connectWallet();
    const address = await signer.getAddress();
    // Store a session as MANAGER (for prototype, MetaMask connection grants manager access)
    localStorage.setItem('token', 'metamask-session');
    localStorage.setItem('role', 'MANAGER');
    $('loginMsg').style.display = 'none';
    showApp('MANAGER');
    await refreshAll();
  } catch (err) {
    setMessage('loginMsg', 'err', err.message);
  }
});

// ═══════════════════════════════════════════════════════════════════════════
//  AUTH
// ═══════════════════════════════════════════════════════════════════════════

$('loginBtn').addEventListener('click', async () => {
  try {
    const un = $('loginUsername').value.trim();
    const pw = $('loginPassword').value.trim();
    if (!un || !pw) throw new Error('Please enter username and password');

    $('loginMsg').style.display = 'block';
    setMessage('loginMsg', 'ok', 'Logging in...');

    const res = await apiLogin(un, pw);
    localStorage.setItem('token', res.token);
    localStorage.setItem('role', res.role);

    $('loginMsg').style.display = 'none';
    showApp(res.role);
    await refreshAll();
  } catch (err) {
    setMessage('loginMsg', 'err', err.message);
  }
});

$('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  $('logoutBtn').style.display      = 'none';
  $('refreshBtn').style.display     = 'none';
  $('connectWalletBtn').style.display = 'none';
  disconnectWallet();
  $('loginUsername').value = '';
  $('loginPassword').value = '';
  $('loginMsg').style.display = 'none';
  showLogin();
});

$('refreshBtn').addEventListener('click', refreshAll);
$('traceBtn').addEventListener('click', loadTrace);

// ═══════════════════════════════════════════════════════════════════════════
//  SUBMIT HANDLERS
// ═══════════════════════════════════════════════════════════════════════════

// ── Daily Log ────────────────────────────────────────────────────────────────
$('submitLogBtn').addEventListener('click', async () => {
  try {
    const blockId   = Number($('logBlockSelect').value);
    const lotId     = Number($('logLotSelect').value);
    const score     = Number($('logScore').value);
    const cropType  = $('logCropType').value.trim();
    const dateStr   = $('logDate').value;
    const weather   = $('logWeatherSelect').value;
    const note      = $('logNote').value.trim();

    if (!lotId)  throw new Error('Please select a Lot first');
    if (!dateStr) throw new Error('Please select a date');

    const taskType = document.querySelector('input[name="logTaskType"]:checked')?.value;
    if (!taskType) throw new Error('Please select a task type');

    let activities = '';
    let inputsUsed = '';

    if (taskType === 'land_prep') {
      activities = `Land Prep (${$('lpWorkers').value || 0} workers, ${$('lpStart').value || '?'}–${$('lpEnd').value || '?'})`;
    } else if (taskType === 'planting') {
      activities = `Planting (${$('plQty').value || 0} qty, source: ${$('plSource').value || '?'})`;
    } else if (taskType === 'maintenance') {
      activities = 'Maintenance';
    } else if (taskType === 'irrigation') {
      activities = 'Irrigation';
    } else if (taskType === 'harvesting') {
      activities = `Harvesting (${$('hvWeight').value || 0} kg)`;
    } else if (taskType === 'input') {
      activities = 'Natural Input Application';
      const ipName   = $('ipName').value.trim();
      const ipAmount = $('ipAmount').value.trim();
      const purpose  = $('ipPurposeSelect').value;
      if (ipName) inputsUsed = `${ipAmount} of ${ipName} (${purpose})`;
    }

    // Photo upload
    const photoFile = $('logPhoto').files[0];
    let photoHash = '';
    if (photoFile) {
      $('logMsg').style.display = 'block';
      setMessage('logMsg', 'ok', '📸 Uploading photo evidence...');
      const uploadRes = await uploadPhoto(photoFile);
      photoHash = uploadRes.photoHash;
    }

    const inputTuple = {
      blockId, dateStr, weather, lotId, cropType,
      activities, inputsUsed, observations: '', qualityScore: score, note, photoHash,
    };

    $('logMsg').style.display = 'block';

    if (isWalletConnected()) {
      // Sign via MetaMask
      setMessage('logMsg', 'ok', '🦊 MetaMask — please confirm the transaction...');
      const tx = await contract.addDailyLog(inputTuple);
      setMessage('logMsg', 'ok', '⏳ Transaction submitted, waiting for confirmation...');
      await tx.wait();
      setMessage('logMsg', 'ok', `✅ Daily log recorded on-chain via MetaMask! TX: ${tx.hash.slice(0, 18)}...`);
    } else {
      // Fall back to backend
      setMessage('logMsg', 'ok', '📡 Submitting via backend...');
      await addDailyLog(inputTuple);
      setMessage('logMsg', 'ok', '✅ Daily log successfully saved on-chain via backend!');
    }

    // Clear form
    $('logDate').value  = '';
    $('logNote').value  = '';
    $('logPhoto').value = '';
    document.querySelectorAll('input[name="logTaskType"]').forEach((r) => (r.checked = false));
    $('dynamicTaskFields').style.display = 'none';

    await refreshAll();
  } catch (err) {
    $('logMsg').style.display = 'block';
    setMessage('logMsg', 'err', err.reason || err.message);
  }
});

// ── Create Block (admin → always via backend) ────────────────────────────────
$('createBlockBtn').addEventListener('click', async () => {
  try {
    const name = $('blockName').value.trim();
    const type = Number($('blockType').value);
    if (!name) throw new Error('Block name is required');

    $('blockMsg').style.display = 'block';
    setMessage('blockMsg', 'ok', '📡 Creating block via backend...');
    await createBlock(name, type);
    setMessage('blockMsg', 'ok', '✅ Block created on-chain!');
    $('blockName').value = '';
    await refreshAll();
  } catch (err) {
    setMessage('blockMsg', 'err', err.reason || err.message);
  }
});

// ── Create Lot (admin → always via backend) ──────────────────────────────────
$('createLotBtn').addEventListener('click', async () => {
  try {
    const blockId = Number($('lotBlockSelect').value);
    const name    = $('lotName').value.trim();
    if (!name) throw new Error('Lot name is required');

    $('lotMsg').style.display = 'block';
    setMessage('lotMsg', 'ok', '📡 Creating lot via backend...');
    await createLot(blockId, name);
    setMessage('lotMsg', 'ok', '✅ Lot created on-chain!');
    $('lotName').value = '';
    await refreshAll();
  } catch (err) {
    setMessage('lotMsg', 'err', err.reason || err.message);
  }
});

// ── Record Harvest (MetaMask if connected, else backend) ─────────────────────
$('submitHarvestBtn').addEventListener('click', async () => {
  try {
    const blockId = Number($('harvestBlockSelect').value);
    const lotId   = Number($('harvestLotSelect').value);
    const qty     = Number($('harvestQty').value);
    const unit    = $('harvestUnit').value.trim();
    const grade   = $('harvestGrade').value.trim();

    if (!lotId) throw new Error('Please select a Lot first');
    if (!qty || qty <= 0) throw new Error('Quantity must be greater than 0');
    if (!unit) throw new Error('Unit is required');

    $('harvestMsg').style.display = 'block';

    if (isWalletConnected()) {
      setMessage('harvestMsg', 'ok', '🦊 MetaMask — please confirm the transaction...');
      const tx = await contract.recordHarvest(blockId, lotId, qty, unit, grade);
      setMessage('harvestMsg', 'ok', '⏳ Waiting for confirmation...');
      await tx.wait();
      setMessage('harvestMsg', 'ok', `✅ Harvest recorded via MetaMask! TX: ${tx.hash.slice(0, 18)}...`);
    } else {
      setMessage('harvestMsg', 'ok', '📡 Submitting via backend...');
      await recordHarvest(blockId, lotId, qty, unit, grade);
      setMessage('harvestMsg', 'ok', '✅ Harvest successfully saved on-chain!');
    }

    await refreshAll();
  } catch (err) {
    setMessage('harvestMsg', 'err', err.reason || err.message);
  }
});

// ── Record Transfer (MetaMask if connected, else backend) ────────────────────
$('submitTransferBtn').addEventListener('click', async () => {
  try {
    const blockId = Number($('transferBlockSelect').value);
    const lotId   = Number($('transferLotSelect').value);
    const qty     = Number($('transferQty').value);
    const unit    = $('transferUnit').value.trim();
    const dest    = $('transferDestination').value.trim();
    const note    = $('transferNote').value.trim();

    if (!lotId) throw new Error('Please select a Lot first');
    if (!qty || qty <= 0) throw new Error('Quantity must be greater than 0');
    if (!dest) throw new Error('Destination is required');

    $('transferMsg').style.display = 'block';

    if (isWalletConnected()) {
      setMessage('transferMsg', 'ok', '🦊 MetaMask — please confirm the transaction...');
      const tx = await contract.recordMarketTransfer(blockId, lotId, qty, unit, dest, note);
      setMessage('transferMsg', 'ok', '⏳ Waiting for confirmation...');
      await tx.wait();
      setMessage('transferMsg', 'ok', `✅ Transfer recorded via MetaMask! TX: ${tx.hash.slice(0, 18)}...`);
    } else {
      setMessage('transferMsg', 'ok', '📡 Submitting via backend...');
      await recordMarketTransfer(blockId, lotId, qty, unit, dest, note);
      setMessage('transferMsg', 'ok', '✅ Transfer successfully saved on-chain!');
    }

    await refreshAll();
  } catch (err) {
    setMessage('transferMsg', 'err', err.reason || err.message);
  }
});

// ═══════════════════════════════════════════════════════════════════════════
//  BOOT
// ═══════════════════════════════════════════════════════════════════════════
window.onload = loadBootstrap;

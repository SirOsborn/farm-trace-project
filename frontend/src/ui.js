export function setMessage(id, type, msg) {
  const el = document.getElementById(id);
  el.className = "message " + type;
  el.textContent = msg;
  setTimeout(() => { el.style.display = "none"; }, 5000);
}

export function scoreColor(score) {
  if (score >= 4) return "var(--green)";
  if (score === 3) return "var(--gold)";
  return "var(--red)";
}

export function formatWallet(address) {
  return address ? address.slice(0,6) + "..." + address.slice(-4) : "Unknown";
}

export function switchTab(name) {
  document.querySelectorAll(".tab").forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === name));
  document.querySelectorAll(".panel").forEach((panel) => panel.classList.toggle("active", panel.id === `panel-${name}`));
}

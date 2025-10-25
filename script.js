const BASE_URL = "https://api.coingecko.com/api/v3/coins/markets";
const REQUEST_URL =
  BASE_URL +
  "?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false&price_change_percentage=24h";
let coins = [];
let working = [];
const tbody = document.querySelector("#coinsTable tbody");
const searchInput = document.getElementById("searchInput");
const sortMktBtn = document.getElementById("sortMktBtn");
const sortPctBtn = document.getElementById("sortPctBtn");
let mktAsc = false;
let pctAsc = false;

function formatNumber(n) {
  if (n == null || Number.isNaN(n)) return "-";
  return Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
}
function formatPrice(n) {
  if (n == null || Number.isNaN(n)) return "-";
  const digits = n < 1 ? 6 : 2;
  return Number(n).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });
}
function renderTable(array) {
  tbody.innerHTML = "";
  if (!array || array.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = '<td class="muted">No results</td>';
    tbody.appendChild(tr);
    return;
  }
  array.forEach((item) => {
    const {
      name = "-",
      image = "",
      symbol = "",
      current_price = null,
      total_volume = null,
      market_cap = null,
    } = item;
    const pct =
      item.price_change_percentage_24h_in_currency ??
      item.price_change_percentage_24h ??
      null;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="cell-name">
        <img class="coin-img" src="${image}" alt="${name}" />
        <div class="name-text">${name}</div>
      </td>
      <td class="symbol">${symbol}</td>
      <td class="numeric">$${formatPrice(current_price)}</td>
      <td class="numeric">$${formatNumber(total_volume)}</td>
      <td class="numeric ${pct >= 0 ? "positive" : "negative"}">${
      pct == null ? "-" : pct.toFixed(2) + "%"
    }</td>
      <td class="numeric">Mkt Cap : $${formatNumber(market_cap)}</td>
    `;
    tbody.appendChild(tr);
  });
}
function applySearch(q) {
  if (!q) {
    working = coins.slice();
    renderTable(working);
    return;
  }
  const t = q.trim().toLowerCase();
  working = coins.filter(
    (c) =>
      (c.name || "").toLowerCase().includes(t) ||
      (c.symbol || "").toLowerCase().includes(t)
  );
  renderTable(working);
}
function sortByMarketCap() {
  mktAsc = !mktAsc;
  working.sort((a, b) => {
    const A = Number(a.market_cap ?? 0);
    const B = Number(b.market_cap ?? 0);
    return mktAsc ? A - B : B - A;
  });
  renderTable(working);
}
function sortByPercentage() {
  pctAsc = !pctAsc;
  function pct(v) {
    return (
      Number(
        v.price_change_percentage_24h_in_currency ??
          v.price_change_percentage_24h
      ) || 0
    );
  }
  working.sort((a, b) => (pctAsc ? pct(a) - pct(b) : pct(b) - pct(a)));
  renderTable(working);
}
function fetchWithThen() {
  fetch(REQUEST_URL)
    .then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })
    .then((data) => {
      coins = Array.isArray(data) ? data.slice() : [];
      working = coins.slice();
      renderTable(working);
    })
    .catch((e) => {
      console.error(e);
    });
}
async function fetchWithAsync() {
  try {
    const r = await fetch(REQUEST_URL);
    if (!r.ok) throw new Error(r.status);
    const data = await r.json();
    coins = Array.isArray(data) ? data.slice() : [];
    working = coins.slice();
    renderTable(working);
  } catch (e) {
    console.error(e);
    tbody.innerHTML = '<tr><td class="muted">Error fetching data</td></tr>';
  }
}
searchInput.addEventListener("input", () => applySearch(searchInput.value));
sortMktBtn.addEventListener("click", sortByMarketCap);
sortPctBtn.addEventListener("click", sortByPercentage);
fetchWithAsync();

const INDEX_HTML = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>right.codes 余额查询</title>
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <header class="topbar">
      <div class="container topbarInner">
        <div class="brand">
          <svg class="brandIcon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 2.5c5.247 0 9.5 4.253 9.5 9.5 0 5.247-4.253 9.5-9.5 9.5-5.247 0-9.5-4.253-9.5-9.5 0-5.247 4.253-9.5 9.5-9.5Z"
              stroke="currentColor"
              stroke-width="1.6"
            />
            <path
              d="M7.4 12.1c2.2-5 7-6.1 9.2-2.2 2.2 3.9-.6 8.1-5.1 8.3"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
            />
          </svg>
          <div class="brandText">
            <div class="brandTitle">right.codes 余额查询</div>
            <div class="brandSubtitle">批量查询与加密保存（服务端不提供明文导出）。</div>
          </div>
        </div>
        <div class="topbarActions">
          <a class="btn btn-ghost" href="https://www.right.codes" target="_blank" rel="noreferrer">打开 right.codes</a>
        </div>
      </div>
    </header>

    <main class="container">
      <div class="grid">
        <section class="card span2">
          <div class="cardHeader">
            <h2>使用说明</h2>
          </div>
          <ul class="bullets">
            <li>保存的 Key 会加密写入 Deno KV；列表仅展示末尾 4 位用于区分。</li>
            <li>批量添加时：若填写“名称”，会自动追加序号后缀（例如“主号 #1”）。</li>
            <li>查询结果支持点击展开：会显示每个套餐的名称、过期时间、额度与剩余额度。</li>
            <li>查询失败时会显示 right.codes 返回的状态与 message，便于定位 Key 是否过期。</li>
          </ul>
        </section>

        <section class="card">
          <div class="cardHeader">
            <h2>保存的 Key</h2>
            <div class="actions">
              <button id="refreshKeysBtn" class="btn btn-ghost" type="button">刷新</button>
              <button id="queryAllSavedBtn" class="btn btn-primary" type="button">查询全部</button>
            </div>
          </div>
          <div id="savedKeysEmpty" class="emptyState hidden">暂无保存的 Key。</div>
          <div class="tableWrap">
            <table class="table" id="savedKeysTable">
              <thead>
                <tr>
                  <th>名称</th>
                  <th>末尾</th>
                  <th>创建时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody id="savedKeysTbody"></tbody>
            </table>
          </div>
        </section>

        <section class="card">
          <div class="cardHeader">
            <h2>添加 Key（加密保存）</h2>
          </div>
          <form id="addKeyForm" class="form">
            <label class="field">
              <span>名称（可选）</span>
              <input id="addKeyLabel" type="text" placeholder="例如：主号 / 小号 / 业务A" />
            </label>

            <div class="segmented" role="tablist" aria-label="添加模式">
              <button id="addModeSingle" class="segBtn isActive" type="button" data-mode="single">单个</button>
              <button id="addModeBatch" class="segBtn" type="button" data-mode="batch">批量</button>
            </div>

            <div id="addSingleWrap">
              <label class="field">
                <span>Key（单个）</span>
                <input id="addKeyValue" type="password" placeholder="sk-..." autocomplete="off" />
              </label>
            </div>

            <div id="addBatchWrap" class="hidden">
              <label class="field">
                <span>Key（批量，一行一个；浏览器支持时不回显）</span>
                <textarea
                  id="addKeysValue"
                  class="textarea masked"
                  rows="6"
                  placeholder="sk-...\nsk-...\n"
                  autocomplete="off"
                  spellcheck="false"
                ></textarea>
              </label>
            </div>

            <div class="row">
              <button id="saveKeysBtn" class="btn btn-primary" type="submit">保存</button>
              <button class="btn btn-ghost" type="button" id="clearAddKeyBtn">清空</button>
            </div>
            <p class="hint">仅保存加密密文；不提供明文导出接口。</p>
          </form>
        </section>

        <section class="card span2">
          <div class="cardHeader">
            <h2>批量查询（临时，不保存）</h2>
            <div class="actions">
              <button id="queryRawBtn" class="btn btn-primary" type="button">开始查询</button>
              <button id="clearRawBtn" class="btn btn-ghost" type="button">清空</button>
            </div>
          </div>
          <p class="hint">一行一个 Key，空行会被忽略。</p>
          <textarea id="rawKeysInput" class="textarea" rows="6" placeholder="sk-...\nsk-...\n"></textarea>
        </section>

        <section class="card span2">
          <div class="cardHeader">
            <h2>查询结果</h2>
            <div class="actions">
              <span id="busyPill" class="pill info hidden">请求中…</span>
            </div>
          </div>
          <div id="resultMeta" class="meta"></div>
          <div class="tableWrap">
            <table class="table" id="resultsTable">
              <thead>
                <tr>
                  <th>#</th>
                  <th>来源</th>
                  <th>余额</th>
                  <th>剩余额度</th>
                  <th>已用额度</th>
                  <th>总额度</th>
                  <th>状态</th>
                </tr>
              </thead>
              <tbody id="resultsTbody"></tbody>
            </table>
          </div>
        </section>
      </div>
    </main>

    <footer class="footer">
      <div class="container footerInner">
        <span class="muted">部署于 Deno Deploy（dash.deno.com）。</span>
      </div>
    </footer>

    <div id="toastRoot" class="toastRoot" aria-live="polite" aria-atomic="true"></div>

    <script src="/app.js"></script>
  </body>
</html>
`;

const STYLES_CSS = `
:root {
  color-scheme: light dark;
  --bg: #070b14;
  --bg2: #0b1220;
  --topbarBg: rgba(7, 11, 20, 0.72);
  --card: rgba(255, 255, 255, 0.06);
  --card2: rgba(255, 255, 255, 0.04);
  --border: rgba(255, 255, 255, 0.12);
  --borderStrong: rgba(255, 255, 255, 0.20);
  --text: rgba(255, 255, 255, 0.92);
  --muted: rgba(255, 255, 255, 0.64);
  --accent: #60a5fa;
  --successText: rgba(52, 211, 153, 0.95);
  --dangerText: rgba(251, 113, 133, 0.95);
  --inputBg: rgba(0, 0, 0, 0.22);
  --btnBg: rgba(0, 0, 0, 0.18);
  --btnHover: rgba(255, 255, 255, 0.06);
  --focus: 0 0 0 4px rgba(96, 165, 250, 0.25);
  --shadow: 0 18px 45px rgba(0, 0, 0, 0.35);
  --tableHeadBg: rgba(255, 255, 255, 0.03);
  --rowHover: rgba(255, 255, 255, 0.03);
  --toastBg: rgba(15, 23, 42, 0.85);
}
@media (prefers-color-scheme: light) {
  :root {
    --bg: #f8fafc;
    --bg2: #eef2ff;
    --topbarBg: rgba(248, 250, 252, 0.78);
    --card: rgba(255, 255, 255, 0.92);
    --card2: rgba(15, 23, 42, 0.03);
    --border: rgba(15, 23, 42, 0.10);
    --borderStrong: rgba(15, 23, 42, 0.18);
    --text: rgba(15, 23, 42, 0.92);
    --muted: rgba(71, 85, 105, 0.92);
    --accent: #2563eb;
    --successText: rgba(4, 120, 87, 0.95);
    --dangerText: rgba(190, 18, 60, 0.95);
    --inputBg: rgba(255, 255, 255, 0.92);
    --btnBg: rgba(15, 23, 42, 0.03);
    --btnHover: rgba(15, 23, 42, 0.05);
    --focus: 0 0 0 4px rgba(37, 99, 235, 0.18);
    --shadow: 0 18px 45px rgba(2, 6, 23, 0.10);
    --tableHeadBg: rgba(15, 23, 42, 0.03);
    --rowHover: rgba(15, 23, 42, 0.03);
    --toastBg: rgba(255, 255, 255, 0.94);
  }
}

* { box-sizing: border-box; }
html, body { height: 100%; }
body {
  margin: 0;
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial;
  background:
    radial-gradient(1200px 650px at 18% 0%, rgba(96, 165, 250, 0.22), transparent 58%),
    radial-gradient(900px 520px at 85% 20%, rgba(167, 139, 250, 0.18), transparent 60%),
    linear-gradient(180deg, var(--bg2), var(--bg));
  color: var(--text);
}
a { color: inherit; text-decoration: none; }

.container { max-width: 1160px; margin: 0 auto; padding: 18px 18px; }

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  backdrop-filter: blur(14px);
  background: var(--topbarBg);
  border-bottom: 1px solid var(--border);
}
.topbarInner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding-top: 14px;
  padding-bottom: 14px;
}
.brand { display: flex; align-items: center; gap: 12px; min-width: 0; }
.brandIcon { width: 34px; height: 34px; color: var(--accent); flex: 0 0 auto; }
.brandText { min-width: 0; }
.brandTitle { font-size: 16px; font-weight: 700; line-height: 1.2; letter-spacing: 0.2px; }
.brandSubtitle { font-size: 13px; color: var(--muted); margin-top: 3px; }
.topbarActions { display: flex; align-items: center; gap: 10px; flex: 0 0 auto; }

.grid {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 16px;
  padding-top: 18px;
  padding-bottom: 18px;
}
@media (max-width: 980px) { .grid { grid-template-columns: 1fr; } }
.span2 { grid-column: 1 / -1; }

.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 16px;
  box-shadow: var(--shadow);
}
.cardHeader {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.card h2 { margin: 0; font-size: 15px; letter-spacing: 0.2px; }

.actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; justify-content: flex-end; }
.row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }

.bullets { margin: 0; padding-left: 18px; color: var(--muted); font-size: 13px; line-height: 1.6; }
.bullets li { margin: 4px 0; }

.form { display: grid; gap: 12px; }
.field { display: grid; gap: 6px; font-size: 13px; }
.field > span { color: var(--muted); }

input, textarea {
  width: 100%;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--inputBg);
  color: var(--text);
  outline: none;
}
textarea { resize: vertical; }
.masked { -webkit-text-security: disc; }

input:focus-visible,
textarea:focus-visible,
.btn:focus-visible,
.segBtn:focus-visible {
  box-shadow: var(--focus);
  border-color: var(--accent);
}

.hint { margin: 0; color: var(--muted); font-size: 12px; line-height: 1.5; }
.emptyState {
  border: 1px dashed var(--border);
  background: var(--card2);
  border-radius: 14px;
  padding: 14px;
  color: var(--muted);
  font-size: 13px;
}

.btn {
  appearance: none;
  border: 1px solid var(--border);
  background: var(--btnBg);
  color: var(--text);
  padding: 10px 12px;
  border-radius: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background 180ms ease, border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease;
}
.btn:hover { background: var(--btnHover); border-color: var(--borderStrong); }
.btn:disabled { opacity: 0.55; cursor: not-allowed; }
.btn-primary {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.32), rgba(167, 139, 250, 0.20));
  border-color: rgba(96, 165, 250, 0.50);
}
.btn-primary:hover {
  border-color: rgba(96, 165, 250, 0.75);
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.40), rgba(167, 139, 250, 0.26));
}
.btn-ghost { background: transparent; }
.btn-danger { background: rgba(244, 63, 94, 0.10); border-color: rgba(251, 113, 133, 0.45); }
.btn-danger:hover { background: rgba(244, 63, 94, 0.14); border-color: rgba(251, 113, 133, 0.65); }

.segmented {
  display: flex;
  border: 1px solid var(--border);
  background: var(--card2);
  border-radius: 12px;
  padding: 4px;
  gap: 4px;
}
.segBtn {
  flex: 1;
  border: 1px solid transparent;
  background: transparent;
  color: var(--muted);
  padding: 8px 10px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 13px;
  transition: background 180ms ease, color 180ms ease, border-color 180ms ease;
}
.segBtn:hover { color: var(--text); background: rgba(255, 255, 255, 0.06); }
.segBtn.isActive {
  color: var(--text);
  background: rgba(59, 130, 246, 0.16);
  border-color: rgba(96, 165, 250, 0.35);
}

.pill {
  display: inline-flex;
  align-items: center;
  padding: 6px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  font-size: 12px;
  background: var(--card2);
  max-width: 420px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pill.ok { color: var(--successText); border-color: rgba(52, 211, 153, 0.35); background: rgba(16, 185, 129, 0.10); }
.pill.err { color: var(--dangerText); border-color: rgba(251, 113, 133, 0.40); background: rgba(244, 63, 94, 0.10); }
.pill.info { color: var(--text); border-color: rgba(96, 165, 250, 0.35); background: rgba(59, 130, 246, 0.10); }

.muted { color: var(--muted); }
.hidden { display: none; }
.meta { color: var(--muted); font-size: 13px; margin-bottom: 10px; min-height: 18px; }

.tableWrap { overflow: auto; border-radius: 12px; border: 1px solid var(--border); }
.table { width: 100%; border-collapse: collapse; }
.table th, .table td { padding: 10px 12px; text-align: left; border-bottom: 1px solid var(--border); }
.table thead th { font-size: 12px; color: var(--muted); background: var(--tableHeadBg); position: sticky; top: 0; }
.table tbody tr:last-child td { border-bottom: none; }
.table tbody tr.resultRow { cursor: pointer; }
.table tbody tr.resultRow:hover td { background: var(--rowHover); }
.table tbody tr.resultRow.isOpen td { background: rgba(59, 130, 246, 0.10); }

.rowHint { color: var(--muted); font-size: 12px; margin-left: 6px; }

.detailRow td { padding: 0; border-bottom: none; }
.detailWrap { padding: 12px 12px 14px; background: var(--card2); border-top: 1px solid var(--border); }
.detailSummary { color: var(--text); font-size: 13px; margin-bottom: 10px; line-height: 1.5; }
.detailEmpty { color: var(--muted); font-size: 13px; padding: 8px 0; }
.detailTableWrap { overflow: auto; border-radius: 12px; border: 1px solid var(--border); }
.detailTable { width: 100%; border-collapse: collapse; }
.detailTable th, .detailTable td { padding: 10px 12px; text-align: left; border-bottom: 1px solid var(--border); font-size: 13px; }
.detailTable thead th { font-size: 12px; color: var(--muted); background: var(--tableHeadBg); }
.detailTable tbody tr:last-child td { border-bottom: none; }
.table th, .table td {
  padding: 10px 10px;
  border-bottom: 1px solid var(--border);
  text-align: left;
  font-size: 13px;
  white-space: nowrap;
}
.table th { color: var(--muted); font-weight: 600; background: var(--tableHeadBg); }
.table tbody tr:hover td { background: var(--rowHover); }

.footer { padding: 18px 0 40px; }
.footerInner { display: flex; align-items: center; justify-content: space-between; gap: 12px; }

.toastRoot {
  position: fixed;
  top: 14px;
  right: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(420px, calc(100vw - 28px));
  z-index: 100;
  pointer-events: none;
}
.toast {
  pointer-events: auto;
  border: 1px solid var(--border);
  background: var(--toastBg);
  border-radius: 14px;
  box-shadow: var(--shadow);
  padding: 10px 12px;
  display: flex;
  gap: 10px;
  align-items: flex-start;
}
.toastTitle { font-weight: 700; font-size: 13px; margin: 0; }
.toastText { margin: 2px 0 0; color: var(--muted); font-size: 13px; line-height: 1.35; word-break: break-word; }
.toastIcon { width: 10px; height: 10px; border-radius: 999px; margin-top: 4px; flex: 0 0 auto; background: rgba(96, 165, 250, 0.90); }
.toast.success .toastIcon { background: rgba(52, 211, 153, 0.95); }
.toast.error .toastIcon { background: rgba(251, 113, 133, 0.95); }
.toast.warn .toastIcon { background: rgba(245, 158, 11, 0.95); }

@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; scroll-behavior: auto !important; }
}
`;

const APP_JS = `
const el = (id) => document.getElementById(id);

function setHidden(node, hidden) {
  if (!node) return;
  node.classList.toggle("hidden", hidden);
}

function safeText(value) {
  if (value === null || value === undefined) return "";
  return String(value);
}

function fmtNumber(value) {
  if (value === null || value === undefined) return "";
  if (typeof value !== "number") return safeText(value);
  return value.toFixed(6).replace(/\\.0+$/, "").replace(/(\\.\\d*?)0+$/, "$1");
}

function fmtDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return safeText(value);
  const yyyy = String(date.getFullYear());
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mi = String(date.getMinutes()).padStart(2, "0");
  return yyyy + "-" + mm + "-" + dd + " " + hh + ":" + mi;
}

function toast(message, kind = "info", title = null) {
  const root = el("toastRoot");
  if (!root) return;

  const node = document.createElement("div");
  node.className = "toast " + kind;

  const icon = document.createElement("span");
  icon.className = "toastIcon";

  const textWrap = document.createElement("div");
  const t = document.createElement("p");
  t.className = "toastTitle";
  t.textContent = title || (kind === "success" ? "成功" : kind === "error" ? "失败" : kind === "warn" ? "提示" : "信息");
  const d = document.createElement("p");
  d.className = "toastText";
  d.textContent = safeText(message);

  textWrap.appendChild(t);
  textWrap.appendChild(d);
  node.appendChild(icon);
  node.appendChild(textWrap);
  root.appendChild(node);

  const ttl = kind === "error" ? 5200 : 3600;
  window.setTimeout(() => node.remove(), ttl);
}

let busyCount = 0;
function setBusy(busy) {
  busyCount = Math.max(0, busyCount + (busy ? 1 : -1));
  setHidden(el("busyPill"), busyCount === 0);
}

function setDisabled(ids, disabled) {
  for (const id of ids) {
    const node = el(id);
    if (!node) continue;
    node.disabled = disabled;
  }
}

function parseJson(text) {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { "content-type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const text = await res.text();
  const json = parseJson(text);
  if (!res.ok) {
    const message = json?.error || json?.message || text || ("HTTP " + res.status);
    throw new Error(message);
  }
  return json;
}

let addMode = "single";
function setAddMode(mode) {
  addMode = mode === "batch" ? "batch" : "single";
  setHidden(el("addSingleWrap"), addMode !== "single");
  setHidden(el("addBatchWrap"), addMode !== "batch");
  el("addModeSingle")?.classList.toggle("isActive", addMode === "single");
  el("addModeBatch")?.classList.toggle("isActive", addMode === "batch");
}

function renderSavedKeys(keys) {
  const tbody = el("savedKeysTbody");
  const empty = el("savedKeysEmpty");
  tbody.innerHTML = "";
  setHidden(empty, keys.length !== 0);
  setHidden(el("savedKeysTable"), keys.length === 0);

  const busy = busyCount > 0;
  for (const item of keys) {
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.textContent = item.label || "(未命名)";

    const last4Td = document.createElement("td");
    last4Td.textContent = item.last4 ? ("••••" + item.last4) : "-";

    const createdTd = document.createElement("td");
    createdTd.textContent = item.createdAt || "-";

    const actionTd = document.createElement("td");
    const queryBtn = document.createElement("button");
    queryBtn.className = "btn btn-primary";
    queryBtn.textContent = "查询";
    queryBtn.disabled = busy;
    queryBtn.onclick = () => querySaved([item.id]);

    const delBtn = document.createElement("button");
    delBtn.className = "btn btn-danger";
    delBtn.textContent = "删除";
    delBtn.disabled = busy;
    delBtn.onclick = async () => {
      if (!confirm("确认删除该 Key？此操作不可撤销。")) return;
      setBusy(true);
      try {
        await api("/api/keys/" + encodeURIComponent(item.id), { method: "DELETE" });
        toast("已删除。", "success");
        await refreshKeys();
      } catch (err) {
        toast(err?.message || String(err), "error", "删除失败");
      } finally {
        setBusy(false);
      }
    };

    actionTd.appendChild(queryBtn);
    actionTd.appendChild(document.createTextNode(" "));
    actionTd.appendChild(delBtn);

    tr.appendChild(nameTd);
    tr.appendChild(last4Td);
    tr.appendChild(createdTd);
    tr.appendChild(actionTd);
    tbody.appendChild(tr);
  }
}

function renderResults(items, meta) {
  const tbody = el("resultsTbody");
  const metaEl = el("resultMeta");
  tbody.innerHTML = "";
  if (metaEl) metaEl.textContent = meta || "";

  function buildResultSummaryText(r) {
    const parts = [];
    if (r.balance !== null && r.balance !== undefined) parts.push("账户余额 " + fmtNumber(r.balance));
    if (r.total_quota !== null && r.total_quota !== undefined) parts.push("总套餐额度 " + fmtNumber(r.total_quota));
    if (r.remaining_quota !== null && r.remaining_quota !== undefined) parts.push("剩余总套餐额度 " + fmtNumber(r.remaining_quota));
    if (r.used_quota !== null && r.used_quota !== undefined) parts.push("已用总套餐额度 " + fmtNumber(r.used_quota));
    const prefix = safeText(r.source || "-");
    return parts.length ? prefix + "：" + parts.join("，") : prefix;
  }

  function buildSubscriptionsTable(subscriptions) {
    const tableWrap = document.createElement("div");
    tableWrap.className = "detailTableWrap";

    const table = document.createElement("table");
    table.className = "detailTable";

    const thead = document.createElement("thead");
    const headTr = document.createElement("tr");
    ["套餐名称", "过期时间", "套餐额度", "剩余套餐额度"].forEach((title) => {
      const th = document.createElement("th");
      th.textContent = title;
      headTr.appendChild(th);
    });
    thead.appendChild(headTr);

    const body = document.createElement("tbody");
    subscriptions.forEach((sub) => {
      const tr = document.createElement("tr");

      const nameTd = document.createElement("td");
      nameTd.textContent = safeText(sub && sub.name ? sub.name : "-");

      const expiredTd = document.createElement("td");
      expiredTd.textContent = sub && sub.expired_at ? fmtDateTime(sub.expired_at) : "-";

      const totalTd = document.createElement("td");
      totalTd.textContent = fmtNumber(sub && sub.total_quota);

      const remainingTd = document.createElement("td");
      remainingTd.textContent = fmtNumber(sub && sub.remaining_quota);

      tr.appendChild(nameTd);
      tr.appendChild(expiredTd);
      tr.appendChild(totalTd);
      tr.appendChild(remainingTd);
      body.appendChild(tr);
    });

    table.appendChild(thead);
    table.appendChild(body);
    tableWrap.appendChild(table);
    return tableWrap;
  }

  function removeAllDetailRows() {
    Array.from(tbody.querySelectorAll("tr.detailRow")).forEach((node) => node.remove());
    Array.from(tbody.querySelectorAll("tr.resultRow.isOpen")).forEach((node) => node.classList.remove("isOpen"));
  }

  function toggleDetailRow(row, r) {
    if (!row || !row.parentElement) return;
    const next = row.nextElementSibling;
    const colSpan = row.children.length || 1;

    if (next && next.classList && next.classList.contains("detailRow")) {
      next.remove();
      row.classList.remove("isOpen");
      return;
    }

    removeAllDetailRows();

    const detailTr = document.createElement("tr");
    detailTr.className = "detailRow";
    const detailTd = document.createElement("td");
    detailTd.colSpan = colSpan;

    const wrap = document.createElement("div");
    wrap.className = "detailWrap";

    const summary = document.createElement("div");
    summary.className = "detailSummary";
    summary.textContent = buildResultSummaryText(r);
    wrap.appendChild(summary);

    if (r && r.ok) {
      const subs = Array.isArray(r.subscriptions) ? r.subscriptions : [];
      if (subs.length) {
        wrap.appendChild(buildSubscriptionsTable(subs));
      } else {
        const empty = document.createElement("div");
        empty.className = "detailEmpty";
        empty.textContent = "暂无套餐明细（接口未返回 subscriptions）。";
        wrap.appendChild(empty);
      }
    } else {
      const empty = document.createElement("div");
      empty.className = "detailEmpty";
      empty.textContent = "该条查询失败，无可展开的明细。";
      wrap.appendChild(empty);
    }

    detailTd.appendChild(wrap);
    detailTr.appendChild(detailTd);
    row.after(detailTr);
    row.classList.add("isOpen");
  }

  items.forEach((r, idx) => {
    const tr = document.createElement("tr");
    tr.className = "resultRow";
    tr.tabIndex = 0;

    const idxTd = document.createElement("td");
    idxTd.textContent = String(idx + 1);

    const srcTd = document.createElement("td");
    srcTd.textContent = r.source || "-";
    if (r && r.ok && Array.isArray(r.subscriptions) && r.subscriptions.length) {
      const hint = document.createElement("span");
      hint.className = "rowHint";
      hint.textContent = "  (点击展开)";
      srcTd.appendChild(hint);
      tr.classList.add("isExpandable");
    }

    const balanceTd = document.createElement("td");
    balanceTd.textContent = fmtNumber(r.balance);

    const remainingTd = document.createElement("td");
    remainingTd.textContent = fmtNumber(r.remaining_quota);

    const usedTd = document.createElement("td");
    usedTd.textContent = fmtNumber(r.used_quota);

    const totalTd = document.createElement("td");
    totalTd.textContent = fmtNumber(r.total_quota);

    const statusTd = document.createElement("td");
    const pill = document.createElement("span");
    if (r.ok) {
      pill.className = "pill ok";
      pill.textContent = "成功";
      pill.title = "成功";
    } else {
      const err = safeText(r.error || "失败");
      pill.className = "pill err";
      pill.textContent = "失败：" + err;
      pill.title = err;
    }
    statusTd.appendChild(pill);

    tr.appendChild(idxTd);
    tr.appendChild(srcTd);
    tr.appendChild(balanceTd);
    tr.appendChild(remainingTd);
    tr.appendChild(usedTd);
    tr.appendChild(totalTd);
    tr.appendChild(statusTd);
    tbody.appendChild(tr);

    tr.addEventListener("click", () => toggleDetailRow(tr, r));
    tr.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        toggleDetailRow(tr, r);
      }
    });
  });
}

async function refreshKeys() {
  const data = await api("/api/keys");
  renderSavedKeys(data.keys || []);
}

async function querySaved(ids) {
  setBusy(true);
  setDisabled(["queryAllSavedBtn", "queryRawBtn", "refreshKeysBtn", "saveKeysBtn"], true);
  const started = Date.now();
  try {
    const data = await api("/api/query", { method: "POST", body: JSON.stringify({ mode: "saved", ids }) });
    const cost = Date.now() - started;
    renderResults(data.results || [], "已完成：" + (data.results?.length || 0) + " 项，耗时 " + cost + "ms");
  } catch (err) {
    toast(err?.message || String(err), "error", "查询失败");
    renderResults([], "查询失败：" + (err?.message || String(err)));
  } finally {
    setDisabled(["queryAllSavedBtn", "queryRawBtn", "refreshKeysBtn", "saveKeysBtn"], false);
    setBusy(false);
  }
}

async function queryAllSaved() {
  setBusy(true);
  setDisabled(["queryAllSavedBtn", "queryRawBtn", "refreshKeysBtn", "saveKeysBtn"], true);
  try {
    const data = await api("/api/keys");
    const ids = (data.keys || []).map((k) => k.id);
    if (!ids.length) return renderResults([], "暂无保存的 Key。");
    await querySaved(ids);
  } catch (err) {
    toast(err?.message || String(err), "error", "查询失败");
  } finally {
    setDisabled(["queryAllSavedBtn", "queryRawBtn", "refreshKeysBtn", "saveKeysBtn"], false);
    setBusy(false);
  }
}

async function queryRaw() {
  const raw = (el("rawKeysInput")?.value || "").split(/\\r?\\n/).map((s) => s.trim()).filter(Boolean);
  if (!raw.length) return toast("请输入至少 1 个 Key。", "warn");

  setBusy(true);
  setDisabled(["queryAllSavedBtn", "queryRawBtn", "refreshKeysBtn", "saveKeysBtn"], true);
  const started = Date.now();
  try {
    const data = await api("/api/query", { method: "POST", body: JSON.stringify({ mode: "raw", keys: raw }) });
    const cost = Date.now() - started;
    renderResults(data.results || [], "已完成：" + (data.results?.length || 0) + " 项，耗时 " + cost + "ms");
  } catch (err) {
    toast(err?.message || String(err), "error", "查询失败");
    renderResults([], "查询失败：" + (err?.message || String(err)));
  } finally {
    setDisabled(["queryAllSavedBtn", "queryRawBtn", "refreshKeysBtn", "saveKeysBtn"], false);
    setBusy(false);
  }
}

function wire() {
  el("addModeSingle")?.addEventListener("click", () => setAddMode("single"));
  el("addModeBatch")?.addEventListener("click", () => setAddMode("batch"));
  setAddMode("single");

  el("refreshKeysBtn")?.addEventListener("click", async () => {
    setBusy(true);
    setDisabled(["queryAllSavedBtn", "queryRawBtn", "refreshKeysBtn", "saveKeysBtn"], true);
    try {
      await refreshKeys();
      toast("已刷新。", "success");
    } catch (err) {
      toast(err?.message || String(err), "error", "刷新失败");
    } finally {
      setDisabled(["queryAllSavedBtn", "queryRawBtn", "refreshKeysBtn", "saveKeysBtn"], false);
      setBusy(false);
    }
  });

  el("queryAllSavedBtn")?.addEventListener("click", () => queryAllSaved());
  el("queryRawBtn")?.addEventListener("click", () => queryRaw());

  el("clearRawBtn")?.addEventListener("click", () => {
    el("rawKeysInput").value = "";
    toast("已清空。", "success");
  });

  el("clearAddKeyBtn")?.addEventListener("click", () => {
    el("addKeyLabel").value = "";
    el("addKeyValue").value = "";
    el("addKeysValue").value = "";
    toast("已清空。", "success");
  });

  el("addKeyForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const label = el("addKeyLabel")?.value || "";

    setBusy(true);
    setDisabled(["queryAllSavedBtn", "queryRawBtn", "refreshKeysBtn", "saveKeysBtn"], true);
    try {
      if (addMode === "batch") {
        const keys = (el("addKeysValue")?.value || "").split(/\\r?\\n/).map((s) => s.trim()).filter(Boolean);
        if (!keys.length) return toast("请输入至少 1 个 Key。", "warn");

        await api("/api/keys", { method: "POST", body: JSON.stringify({ label, keys }) });
        el("addKeysValue").value = "";
        toast("已保存 " + keys.length + " 个 Key。", "success");
      } else {
        const key = el("addKeyValue")?.value || "";
        if (!key.trim()) return toast("请输入 Key。", "warn");

        await api("/api/keys", { method: "POST", body: JSON.stringify({ label, key }) });
        el("addKeyValue").value = "";
        toast("已保存。", "success");
      }

      await refreshKeys();
    } catch (err) {
      toast(err?.message || String(err), "error", "保存失败");
    } finally {
      setDisabled(["queryAllSavedBtn", "queryRawBtn", "refreshKeysBtn", "saveKeysBtn"], false);
      setBusy(false);
    }
  });
}

wire();
refreshKeys().catch((err) => {
  toast(err?.message || String(err), "error", "初始化失败");
  renderResults([], "初始化失败：" + (err?.message || String(err)));
});
`;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export async function deriveAesKey(secret: string): Promise<CryptoKey> {
  const data = new TextEncoder().encode(secret);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return crypto.subtle.importKey("raw", hash, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
}

export type EncryptedPayload = {
  ivB64: string;
  dataB64: string;
};

export async function encryptString(
  plaintext: string,
  key: CryptoKey,
): Promise<EncryptedPayload> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(plaintext);
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    data,
  );
  return {
    ivB64: bytesToBase64(iv),
    dataB64: bytesToBase64(new Uint8Array(cipher)),
  };
}

export async function decryptString(
  payload: EncryptedPayload,
  key: CryptoKey,
): Promise<string> {
  const iv = base64ToBytes(payload.ivB64);
  const data = base64ToBytes(payload.dataB64);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
  return new TextDecoder().decode(plain);
}

type KeyRecordV1 = {
  v: 1;
  label: string;
  last4: string;
  createdAt: string;
  updatedAt: string;
  cipher: EncryptedPayload;
};

export type KeyMeta = {
  id: string;
  label: string;
  last4: string;
  createdAt: string;
  updatedAt: string;
};

function nowIso(): string {
  return new Date().toISOString();
}

function last4Of(value: string): string {
  const trimmed = value.trim();
  return trimmed.slice(Math.max(0, trimmed.length - 4));
}

function keyKey(id: string): Deno.KvKey {
  return ["keys", id];
}

async function listKeys(kv: Deno.Kv): Promise<KeyMeta[]> {
  const items: KeyMeta[] = [];
  for await (const entry of kv.list<KeyRecordV1>({ prefix: ["keys"] })) {
    const id = String(entry.key[1] ?? "");
    if (!id || !entry.value) continue;
    items.push({
      id,
      label: entry.value.label,
      last4: entry.value.last4,
      createdAt: entry.value.createdAt,
      updatedAt: entry.value.updatedAt,
    });
  }
  items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return items;
}

async function createKey(
  kv: Deno.Kv,
  cryptoKey: CryptoKey,
  input: { label?: string; key: string },
): Promise<KeyMeta> {
  const id = crypto.randomUUID();
  const createdAt = nowIso();
  const updatedAt = createdAt;

  const cipher = await encryptString(input.key.trim(), cryptoKey);
  const label = (input.label ?? "").trim();
  const last4 = last4Of(input.key);

  const record: KeyRecordV1 = {
    v: 1,
    label,
    last4,
    createdAt,
    updatedAt,
    cipher,
  };
  await kv.set(keyKey(id), record);

  return { id, label, last4, createdAt, updatedAt };
}

async function deleteKey(kv: Deno.Kv, id: string): Promise<boolean> {
  try {
    await kv.delete(keyKey(id));
    return true;
  } catch {
    return false;
  }
}

async function getKeyMeta(kv: Deno.Kv, id: string): Promise<KeyMeta | null> {
  const entry = await kv.get<KeyRecordV1>(keyKey(id));
  if (!entry.value) return null;
  return {
    id,
    label: entry.value.label,
    last4: entry.value.last4,
    createdAt: entry.value.createdAt,
    updatedAt: entry.value.updatedAt,
  };
}

async function decryptKeyForUse(
  kv: Deno.Kv,
  cryptoKey: CryptoKey,
  id: string,
): Promise<string | null> {
  const entry = await kv.get<KeyRecordV1>(keyKey(id));
  if (!entry.value) return null;
  return decryptString(entry.value.cipher, cryptoKey);
}

export type AccountSummary = {
  balance: number;
  subscription?: {
    total_quota?: number;
    remaining_quota?: number;
    used_quota?: number;
    active_subscription_count?: number;
  };
  subscriptions?: Array<{
    name?: string;
    expired_at?: string;
    total_quota?: number;
    remaining_quota?: number;
  }>;
};

export type FetchSummaryResult =
  | { ok: true; data: AccountSummary }
  | { ok: false; status: number; error: string };

export async function fetchAccountSummary(
  apiKey: string,
  fetcher: typeof fetch = fetch,
): Promise<FetchSummaryResult> {
  const res = await fetcher("https://www.right.codes/account/summary", {
    method: "GET",
    headers: { Authorization: `Bearer ${apiKey}` },
  });

  if (!res.ok) {
    const text = await res.text();
    let apiError = "";
    let apiMessage = "";
    try {
      const json = text ? (JSON.parse(text) as unknown) : null;
      if (json && typeof json === "object") {
        apiError = typeof (json as { error?: unknown }).error === "string"
          ? String((json as { error?: unknown }).error)
          : "";
        apiMessage = typeof (json as { message?: unknown }).message === "string"
          ? String((json as { message?: unknown }).message)
          : "";
      }
    } catch {
      apiError = "";
      apiMessage = "";
    }

    const errorText = apiMessage
      ? `${res.status}${apiError ? ` ${apiError}` : ""}: ${apiMessage}`
      : apiError
      ? `${res.status} ${apiError}`
      : text || `HTTP ${res.status}`;
    return {
      ok: false,
      status: res.status,
      error: errorText,
    };
  }

  const json = await res.json();
  return { ok: true, data: json as AccountSummary };
}

type QueryRequest =
  | { mode: "saved"; ids: string[] }
  | { mode: "raw"; keys: string[] };

type QueryResultRow = {
  source: string;
  ok: boolean;
  balance?: number;
  remaining_quota?: number;
  used_quota?: number;
  total_quota?: number;
  subscriptions?: Array<{
    name?: string;
    expired_at?: string;
    total_quota?: number;
    remaining_quota?: number;
  }>;
  error?: string;
};

function pickSubscriptions(
  summary: AccountSummary,
): QueryResultRow["subscriptions"] {
  const subs = summary.subscriptions;
  if (!Array.isArray(subs) || subs.length === 0) return undefined;
  return subs.map((sub) => ({
    name: sub?.name,
    expired_at: sub?.expired_at,
    total_quota: sub?.total_quota,
    remaining_quota: sub?.remaining_quota,
  }));
}

function decorateSourceWithSubscriptionCount(
  source: string,
  summary: AccountSummary,
): string {
  const fromList = Array.isArray(summary.subscriptions)
    ? summary.subscriptions.length
    : 0;
  const fromSummary =
    typeof summary.subscription?.active_subscription_count === "number"
      ? summary.subscription.active_subscription_count
      : 0;
  const count = Math.max(fromList, fromSummary);
  return count > 1 ? `${source}（${count}个套餐）` : source;
}

function jsonResponse(data: unknown, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  headers.set("content-type", "application/json; charset=utf-8");
  headers.set("cache-control", "no-store");
  return new Response(JSON.stringify(data), { ...init, headers });
}

function textResponse(body: string, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  headers.set("cache-control", "no-store");
  return new Response(body, { ...init, headers });
}

function okHtml(html: string): Response {
  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function okCss(css: string): Response {
  return new Response(css, {
    status: 200,
    headers: {
      "content-type": "text/css; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function okJs(js: string): Response {
  return new Response(js, {
    status: 200,
    headers: {
      "content-type": "application/javascript; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

async function readJsonBody<T>(req: Request): Promise<T> {
  const text = await req.text();
  return JSON.parse(text) as T;
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;
  const workerCount = Math.max(1, Math.min(limit, items.length));
  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (true) {
        const idx = nextIndex++;
        if (idx >= items.length) break;
        results[idx] = await fn(items[idx], idx);
      }
    }),
  );
  return results;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === "string");
}

export async function createHandler(): Promise<
  (req: Request) => Promise<Response>
> {
  let kv: Deno.Kv;
  try {
    kv = await Deno.openKv();
  } catch {
    return () =>
      Promise.resolve(
        textResponse(
          "无法打开 Deno KV。请在 Deno Deploy 项目面板中启用/绑定 KV 后再访问。",
          { status: 500 },
        ),
      );
  }
  const encryptionSecret = Deno.env.get("KEY_ENCRYPTION_SECRET") ?? "";

  const cryptoKey = encryptionSecret
    ? await deriveAesKey(encryptionSecret)
    : null;

  return async (req: Request) => {
    const url = new URL(req.url);
    const path = url.pathname;

    if (req.method === "GET" && path === "/styles.css") {
      return okCss(STYLES_CSS);
    }

    if (!cryptoKey) {
      if (path === "/" || path === "/index.html") {
        return textResponse(
          "缺少环境变量 KEY_ENCRYPTION_SECRET。请在 Deno Deploy 项目设置中添加该变量后再使用。",
          {
            status: 500,
          },
        );
      }
      return jsonResponse({
        error: "缺少环境变量 KEY_ENCRYPTION_SECRET。请先完成配置。",
      }, { status: 500 });
    }

    if (req.method === "GET" && (path === "/" || path === "/index.html")) {
      return okHtml(INDEX_HTML);
    }
    if (req.method === "GET" && path === "/app.js") return okJs(APP_JS);

    if (path === "/api/keys" && req.method === "GET") {
      const keys = await listKeys(kv);
      return jsonResponse({ keys });
    }

    if (path === "/api/keys" && req.method === "POST") {
      let body: { label?: unknown; key?: unknown; keys?: unknown };
      try {
        body = await readJsonBody(req);
      } catch {
        return jsonResponse({ error: "请求体不是合法 JSON。" }, {
          status: 400,
        });
      }

      const rawLabel = typeof body.label === "string" ? body.label : "";

      if (isStringArray(body.keys)) {
        const keys = body.keys.map((k) => k.trim()).filter(Boolean);
        if (!keys.length) {
          return jsonResponse({ error: "keys 不能为空。" }, { status: 400 });
        }

        const created = await mapWithConcurrency(keys, 5, async (key, idx) => {
          const label = rawLabel.trim()
            ? (keys.length > 1
              ? `${rawLabel.trim()} #${idx + 1}`
              : rawLabel.trim())
            : "";
          return await createKey(kv, cryptoKey, { label, key });
        });
        return jsonResponse({ keys: created }, { status: 201 });
      }

      if (!body.key || typeof body.key !== "string") {
        return jsonResponse({ error: "缺少 key 或 keys 字段。" }, {
          status: 400,
        });
      }

      const meta = await createKey(kv, cryptoKey, {
        label: rawLabel,
        key: body.key,
      });
      return jsonResponse({ key: meta }, { status: 201 });
    }

    if (path.startsWith("/api/keys/") && req.method === "DELETE") {
      const id = decodeURIComponent(path.slice("/api/keys/".length));
      if (!id) return jsonResponse({ error: "缺少 key id。" }, { status: 400 });
      const ok = await deleteKey(kv, id);
      return jsonResponse({ ok });
    }

    if (path === "/api/query" && req.method === "POST") {
      let body: QueryRequest;
      try {
        body = await readJsonBody(req);
      } catch {
        return jsonResponse({ error: "请求体不是合法 JSON。" }, {
          status: 400,
        });
      }

      const concurrency = 5;

      if (body.mode === "raw") {
        if (!isStringArray((body as { keys?: unknown }).keys)) {
          return jsonResponse({ error: "keys 必须是字符串数组。" }, {
            status: 400,
          });
        }

        const keys = body.keys.map((k) => k.trim()).filter(Boolean);
        const results = await mapWithConcurrency(
          keys,
          concurrency,
          async (key) => {
            const last4 = key.slice(Math.max(0, key.length - 4));
            const source = last4 ? `临时Key(••••${last4})` : "临时Key";
            const res = await fetchAccountSummary(key);
            if (!res.ok) {
              return {
                source,
                ok: false,
                error: res.error,
              } satisfies QueryResultRow;
            }
            const sub = res.data.subscription ?? {};
            const decoratedSource = decorateSourceWithSubscriptionCount(
              source,
              res.data,
            );
            const subscriptions = pickSubscriptions(res.data);
            const used = sub.used_quota ??
              (typeof sub.total_quota === "number" &&
                  typeof sub.remaining_quota === "number"
                ? sub.total_quota - sub.remaining_quota
                : undefined);
            return {
              source: decoratedSource,
              ok: true,
              balance: res.data.balance,
              remaining_quota: sub.remaining_quota,
              used_quota: used,
              total_quota: sub.total_quota,
              subscriptions,
            } satisfies QueryResultRow;
          },
        );

        return jsonResponse({ results });
      }

      if (body.mode === "saved") {
        if (!isStringArray((body as { ids?: unknown }).ids)) {
          return jsonResponse({ error: "ids 必须是字符串数组。" }, {
            status: 400,
          });
        }

        const ids = body.ids.map((s) => s.trim()).filter(Boolean);
        const results = await mapWithConcurrency(
          ids,
          concurrency,
          async (id) => {
            const meta = await getKeyMeta(kv, id);
            if (!meta) {
              return {
                source: `已保存Key(${id})`,
                ok: false,
                error: "不存在",
              } satisfies QueryResultRow;
            }

            const key = await decryptKeyForUse(kv, cryptoKey, id);
            if (!key) {
              return {
                source: `${meta.label || "(未命名)"}(••••${meta.last4})`,
                ok: false,
                error: "读取失败",
              } satisfies QueryResultRow;
            }

            const source = `${meta.label || "(未命名)"}(••••${meta.last4})`;
            const res = await fetchAccountSummary(key);
            if (!res.ok) {
              return {
                source,
                ok: false,
                error: res.error,
              } satisfies QueryResultRow;
            }
            const sub = res.data.subscription ?? {};
            const decoratedSource = decorateSourceWithSubscriptionCount(
              source,
              res.data,
            );
            const subscriptions = pickSubscriptions(res.data);
            const used = sub.used_quota ??
              (typeof sub.total_quota === "number" &&
                  typeof sub.remaining_quota === "number"
                ? sub.total_quota - sub.remaining_quota
                : undefined);
            return {
              source: decoratedSource,
              ok: true,
              balance: res.data.balance,
              remaining_quota: sub.remaining_quota,
              used_quota: used,
              total_quota: sub.total_quota,
              subscriptions,
            } satisfies QueryResultRow;
          },
        );

        return jsonResponse({ results });
      }

      return jsonResponse({ error: "mode 必须是 saved 或 raw。" }, {
        status: 400,
      });
    }

    return jsonResponse({ error: "Not Found" }, { status: 404 });
  };
}

if (import.meta.main) {
  const handler = await createHandler();
  Deno.serve(handler);
}

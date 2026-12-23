// Masukkan URL Cloudflare Worker Anda di sini (boleh 1 atau lebih untuk Load Balancing)
const WORKER_POOL = [
    "https://misty-leaf-5857.ssmerpa.workers.dev",  "https://gwadevproxy.gwendirafa15.workers.dev"
];

// Password rahasia untuk Worker (Sama seperti yang di kode Cloudflare)
const WORKER_PASSWORD = "GwadevingSuperSecret2026";

function getRandomWorker() {
    return WORKER_POOL[Math.floor(Math.random() * WORKER_POOL.length)];
}

async function getDirectTelegramUrls(chunksMeta, signal) {
    const urls = [];
    for (let i = 0; i < chunksMeta.length; i++) {
        if (signal && signal.aborted) throw new Error("Dibatalkan oleh pengguna");
        const chunk = chunksMeta[i];

        const pathBlob = await fetchBinaryWithFallback(`${STORE_URL}/tg/getFile?file_id=${chunk.telegramFileId}`, null, signal);
        const pathText = await pathBlob.text();
        const pathData = JSON.parse(pathText);

        if (!pathData.ok) throw new Error("Gagal resolusi jalur Telegram");
        urls.push(`${STORE_URL}/tg/file/${pathData.result.file_path}`);
    }
    return urls;
}

(function injectTextTruncationStyles() {
    const css = `
        html { overflow-x: hidden; max-width: 100%; }
        .file-title-text, .folder-name, .usr-name, .shared-owner-label,
        .shared-item-owner, .ext-label, .folder-meta, .file-sub,
        #view-title, #files-section-title, #folder-section-label,
        #opt-folder-title, #opt-file-title, #info-name,
        #share-modal-title, #confirm-title, .uq-name,
        #upload-filename, #preview-filename, .nm-scroll {
            display: block;
            max-width: 100%;
            min-width: 0;
            overflow-x: auto !important;
            overflow-y: hidden !important;
            text-overflow: clip !important;
            white-space: nowrap !important;
            scrollbar-width: none;
            -ms-overflow-style: none;
            -webkit-overflow-scrolling: touch;
            overscroll-behavior-x: contain;
        }
        .file-title-text::-webkit-scrollbar, .folder-name::-webkit-scrollbar, .usr-name::-webkit-scrollbar,
        .shared-owner-label::-webkit-scrollbar, .shared-item-owner::-webkit-scrollbar, .ext-label::-webkit-scrollbar,
        .folder-meta::-webkit-scrollbar, .file-sub::-webkit-scrollbar, #view-title::-webkit-scrollbar,
        #files-section-title::-webkit-scrollbar, #folder-section-label::-webkit-scrollbar,
        #opt-folder-title::-webkit-scrollbar, #opt-file-title::-webkit-scrollbar, #info-name::-webkit-scrollbar,
        #share-modal-title::-webkit-scrollbar, #confirm-title::-webkit-scrollbar, .uq-name::-webkit-scrollbar,
        #upload-filename::-webkit-scrollbar, #preview-filename::-webkit-scrollbar, .nm-scroll::-webkit-scrollbar { display: none; }
        .folder-info, .file-info-area, .text-wrap, .user-details,
        .allowed-user-info, .user-details, #share-modal-title,
        .account-item, .account-item > div, .shared-owner-banner, .upload-queue-info {
            min-width: 0;
        }
        /* nama + format dipisah: nama bisa digeser, format (.mp4 dll) selalu terlihat di ujung kanan */
        .nm-row { display: flex; align-items: flex-start; max-width: 100%; min-width: 0; white-space: nowrap; }
        .nm-name {
            flex: 0 1 auto; min-width: 0; display: block;
            overflow-x: auto; overflow-y: hidden; text-overflow: clip; white-space: nowrap;
            scrollbar-width: none; -ms-overflow-style: none; -webkit-overflow-scrolling: touch; overscroll-behavior-x: contain;
        }
        .nm-name::-webkit-scrollbar { display: none; }
        .nm-ext, .nm-fix { flex: 0 0 auto; white-space: pre; }
        #shared-body, #shared-body > * { min-width: 0; max-width: 100%; }
        #confirm-message, .modal-content p { overflow-wrap: anywhere; }
        .file-sub-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-top: 3px; min-width: 0; }
        .file-sub-row .file-sub { margin-top: 0; flex: 0 1 auto; }
        .file-date { font-size: 11px; color: var(--text-muted); white-space: nowrap; flex: none; margin-left: auto; }
        .trash-countdown { display: flex; align-items: center; gap: 4px; margin-top: 3px; font-size: 11px; font-weight: 700; color: var(--text-muted); font-variant-numeric: tabular-nums; }
        .trash-countdown .material-symbols-rounded { font-size: 13px; }
        .trash-countdown.urgent { color: #dc2626; }
        .toast-close { display: flex; align-items: center; justify-content: center; width: 26px; height: 26px; margin-left: 2px; padding: 0; border: none; border-radius: 50%; background: transparent; color: inherit; cursor: pointer; flex: none; opacity: 0.7; }
        .toast-close:hover { opacity: 1; background: rgba(0, 0, 0, 0.07); }
        .toast .toast-close .material-symbols-rounded { font-size: 18px; color: inherit !important; }
        #breadcrumb-nav {
            display: flex;
            overflow-x: auto;
            white-space: nowrap;
            scrollbar-width: none;
            -webkit-overflow-scrolling: touch;
        }
        #breadcrumb-nav::-webkit-scrollbar { display: none; }
        #breadcrumb-nav span { flex-shrink: 0; }
    `;
    const styleTag = document.createElement('style');
    styleTag.id = 'anti-two-line-text-style';
    styleTag.textContent = css;
    document.head.appendChild(styleTag);
})();

(function injectHighlightFlashStyle() {
    const css = `
        @keyframes fileCardHighlightFlash {
            0%   { box-shadow: 0 0 0 0 rgba(5,150,105,0), 0 0 0 0 rgba(16,185,129,0); background-position: 0% 50%; }
            15%  { box-shadow: 0 0 0 3px rgba(5,150,105,0.55), 0 4px 24px -4px rgba(16,185,129,0.45); background-position: 50% 50%; }
            50%  { box-shadow: 0 0 0 2px rgba(16,185,129,0.4), 0 4px 20px -6px rgba(5,150,105,0.3); background-position: 100% 50%; }
            85%  { box-shadow: 0 0 0 3px rgba(5,150,105,0.5), 0 4px 22px -4px rgba(16,185,129,0.4); background-position: 50% 50%; }
            100% { box-shadow: 0 0 0 0 rgba(5,150,105,0), 0 0 0 0 rgba(16,185,129,0); background-position: 0% 50%; }
        }
        .file-card-highlight-flash {
            animation: fileCardHighlightFlash 1.8s ease-in-out 2;
            border-radius: 12px;
            background-image: linear-gradient(120deg, rgba(5,150,105,0.16), rgba(16,185,129,0.22), rgba(52,211,153,0.16), rgba(16,185,129,0.22), rgba(5,150,105,0.16));
            background-size: 300% 100%;
        }
    `;
    const styleTag = document.createElement('style');
    styleTag.id = 'highlight-flash-style';
    styleTag.textContent = css;
    document.head.appendChild(styleTag);
})();

let toastTimeout;
function showToast(message, isError = false) {
    const toast = document.getElementById('toast-notification');
    const icon = document.getElementById('toast-icon');
    document.getElementById('toast-message').innerText = message;
    const closeBtn = document.getElementById('toast-close-btn');
    if (closeBtn && !closeBtn._wired) {
        closeBtn._wired = true;
        closeBtn.onclick = (e) => { e.stopPropagation(); clearTimeout(toastTimeout); toast.classList.remove('show'); };
    }

    if (isError) { toast.classList.add('error'); toast.classList.remove('success'); icon.innerText = 'error'; }
    else { toast.classList.remove('error'); toast.classList.add('success'); icon.innerText = 'check_circle'; }

    let copyBtn = document.getElementById('toast-copy-btn');
    if (isError) {
        if (!copyBtn) {
            copyBtn = document.createElement('button');
            copyBtn.id = 'toast-copy-btn';
            copyBtn.type = 'button';
            copyBtn.innerText = 'Copy';
            copyBtn.style.cssText = 'margin-left:10px;padding:4px 10px;font-size:12px;line-height:1.2;border:1px solid currentColor;border-radius:6px;background:transparent;color:inherit;cursor:pointer;flex-shrink:0;opacity:0.9;';
            toast.insertBefore(copyBtn, document.getElementById('toast-close-btn'));
        }
        copyBtn.style.display = 'inline-block';
        copyBtn.innerText = 'Copy';
        copyBtn.onclick = async (e) => {
            e.stopPropagation();
            const textToCopy = document.getElementById('toast-message').innerText;
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(textToCopy);
                } else {
                    const ta = document.createElement('textarea');
                    ta.value = textToCopy;
                    ta.style.position = 'fixed'; ta.style.opacity = '0';
                    document.body.appendChild(ta);
                    ta.focus(); ta.select();
                    document.execCommand('copy');
                    document.body.removeChild(ta);
                }
                copyBtn.innerText = 'Tersalin!';
            } catch (err) {
                copyBtn.innerText = 'Gagal copy';
            } finally {
                setTimeout(() => { if (copyBtn) copyBtn.innerText = 'Copy'; }, 1500);
            }
        };
    } else if (copyBtn) {
        copyBtn.style.display = 'none';
    }

    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => { toast.classList.remove('show'); }, isError ? 8000 : 3500);
}

let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    document.getElementById('pwa-floating-prompt').style.display = 'flex';
});
function triggerPwaInstall() {
    if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt.userChoice.then(() => { deferredPrompt = null; closePwaPrompt(); }); }
}
function closePwaPrompt() { document.getElementById('pwa-floating-prompt').style.display = 'none'; }

function enableNativeZoom() {
    const vp = document.querySelector('meta[name="viewport"]');
    if (vp) vp.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes');
}
function disableNativeZoom() {
    const vp = document.querySelector('meta[name="viewport"]');
    if (vp) vp.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
}

// url = URL deployment (berakhiran /exec). Baris dengan url kosong dilewati.
// Jangan tulis email/password di sini, file ini bisa dibaca publik.
const AKUN_GAS = [
    { akun: "akun1", url: "https://script.google.com/macros/s/AKfycbz5LG2qUtWPS1Uoa24imsgFvVcVxOu4ZGsjzSdI7622fR6q9l_MNE4mp72HNMNb4q8Cvw/exec" },
    { akun: "akun2", url: "https://script.google.com/macros/s/AKfycbxbKAqjr9RiKKUgkImVWDHPbaSg1vpcP7VrTrc-K0_ArEMgiXSNH4_BJGBJozpRIwKa/exec" },
    { akun: "akun3", url: "https://script.google.com/macros/s/AKfycbxM-e_MG7fGJfE5Xfd5Ezb5OtDRxlc2ejZ8vbOBsn6zQzjCpRFOg6b2Z31CDvnWmYSQuw/exec" }
];

const STORE_URL = String("https://gwadeving-store.gwendikawaitta.workers.dev").trim().replace(/\/+$/, ""); // isi URL Worker DI DALAM tanda kutip "", contoh https://gwadeving-store.xxx.workers.dev (garis miring di akhir otomatis dibuang)
console.info('[Gwadeving] build v28 | STORE_URL =', STORE_URL);
const APP_SCRIPT_URLS = AKUN_GAS.map(a => a.url.trim()).filter(Boolean);
const GAS_API_KEY = "GwadevingProduction";
const REALTIME_POLL_MS = 1000;
// token bot upload dipindah ke secret Worker (BOT_TOKEN)
const TELEGRAM_CHAT_ID = "-1004301320276";
const CHUNK_SIZE = 15 * 1024 * 1024;
const SECRET_KEY = "TeleCloud$3cur3Pss2026";
const LONG_PRESS_MS = 500;
const LONG_PRESS_MOVE_TOLERANCE = 12;

let stateArray = { active: [], trash: [], folders: [] };
let currentTab = 'home';
let currentPath = '';
let currentUser = '';
let currentOwnerId = '';
let fileUrlCache = {};
let selectedFileIds = new Set();
let isSelectingMode = false;
let selectedFolderForAction = '';
let selectedFileForAction = null;
let suppressNextClick = false;
let accountsList = [];
let activeAccountOwnerId = '';
let accountSwitchToken = 0;
let preShareOwnerId = '';
let preShareUser = '';
let previewObjectUrls = new Set();
let selectedFolderPaths = new Set();
let moveTargetMode = '';
let _clip_ = null;
const myUid_ = () => sharedViewerUid || currentOwnerId;
Object.defineProperty(window, 'clipboardItem', {
    configurable: true,
    get: () => _clip_,
    set: (v) => {
        _clip_ = v;
        try {
            if (v) localStorage.setItem('gc_clip', JSON.stringify(Object.assign({}, v, { uid: myUid_() })));
            else localStorage.removeItem('gc_clip');
        } catch (e) {}
        try { updateSharedPasteFab_(); } catch (e) {}
    }
});
function syncClipFromStorage_() {
    try {
        const d = JSON.parse(localStorage.getItem('gc_clip') || 'null');
        if (d && d.uid && d.uid === myUid_()) _clip_ = d; else if (!d) _clip_ = null;
    } catch (e) {}
}
window.addEventListener('storage', (e) => {
    if (e.key !== 'gc_clip') return;
    syncClipFromStorage_();
    try { updateFabForPaste(); } catch (x) {}
    try { updateSharedPasteFab_(); } catch (x) {}
});
let uploadQueue = [];
let uploadQueueSeq = 0;
let uploadDispatchList = [];
let activeUploadXhrs = new Set();
const MAX_CONCURRENT_UPLOADS = 3;
let editingTargetAccount = null;
let isUploadCancelled = false;
let lastUploadFailureMessage = null;
let isUploadInProgress = false;
let loginViewCloseable = false;
let sharedWithMeItems = [];
let realtimePollTimer = null;
let realtimePollBusy = false;
let lastDataSignature = null;
let lastSharedSignature = null;
let pendingHighlightFileId = null;

let shareCtx = { itemId: '', itemType: '', privacy: 'private', allowedUsers: [], shareId: null, linkRole: 'view' };
let shareUserSearchTimer = null;

let sharedUploadActive = false;
let sharedUploadFabRole = 'view';
let sharedUploadShareId = null;
let sharedUploadViewerUid = '';

let pendingShareCode = null;
let sharedDeepParams_ = { d: '', p: '', f: '' };
let pendingShareResolved = null;
let sharedViewerUid = '';
let sharedRelogTried_ = false;
let sharedIsOwnerView = false;
let sharedFileShareRole = 'view';
let sharedRootItem = null;
let sharedCurrentPath = '';
let sharedIsRealtimeRefresh = false;
let sharedHasRenderedOnce = false;
let isOwnRealtimeRefresh = false;
let sharedPathSegments = [];
let sharedNavEpoch = 0;
let sharedPollTimer = null;
let sharedLoginPromptDismissed = false;
let sharedSelectedIds = new Set();
let sharedSelectedFolderPaths = new Set();
let sharedIsSelecting = false;
let sharedContentsCache = { subfolders: [], files: [] };
let sharedCurrentFolderName = '';
let sharedDownloadCancelled = false;

let globalAbortController = null;
let currentActiveXhr = null;

let previewQueue = [];
let currentPreviewIndex = -1;
let sharedPreviewQueue = [];
let currentSharedPreviewIndex = -1;

const WRITE_COOLDOWN_MS = 5000;
function markRecentWrite(scopeKey) {
    if (!scopeKey) return;
    try { localStorage.setItem('write_cooldown_' + scopeKey, String(Date.now())); } catch (e) {}
}
function isInWriteCooldown(scopeKey) {
    if (!scopeKey) return false;
    try {
        const t = parseInt(localStorage.getItem('write_cooldown_' + scopeKey) || '0', 10);
        return (Date.now() - t) < WRITE_COOLDOWN_MS;
    } catch (e) { return false; }
}

async function verifyOwnerData_(checkFn, maxTry = 6, delayMs = 800) {
    let last = null;
    for (let i = 0; i < maxTry; i++) {
        const res = await callGasAPI('get_all_data', { ownerId: currentOwnerId });
        if (res && res.success && res.data) {
            const d = res.data;
            if (!d.active) d.active = []; if (!d.trash) d.trash = []; if (!d.folders) d.folders = [];
            last = d;
            let ok = false; try { ok = !!checkFn(d); } catch (e) { ok = false; }
            if (ok) return { ok: true, data: d };
        }
        if (i < maxTry - 1) await sleep(delayMs);
    }
    return { ok: false, data: last };
}
async function verifySharedData_(shareId, viewerUid, subPath, checkFn, maxTry = 6, delayMs = 800) {
    let last = null;
    for (let i = 0; i < maxTry; i++) {
        const res = await callGasAPIFetch('resolve_share', { shareId: shareId, viewerUid: viewerUid, subPath: subPath });
        if (res && res.success && res.authorized !== false) {
            last = res;
            let ok = false; try { ok = !!checkFn(res); } catch (e) { ok = false; }
            if (ok) return { ok: true, res: res };
        }
        if (i < maxTry - 1) await sleep(delayMs);
    }
    return { ok: false, res: last };
}

function folderIdMapOf_(raw) {
    if (raw.__fid) return raw.__fid;
    const m = new Map();
    (raw.folderRows || []).forEach(r => {
        const o = String(r[1] || '').trim(), pth = String(r[0] || '').trim();
        if (!pth) return;
        const key = o + '|' + pth.toLowerCase();
        if (!m.has(key)) m.set(key, new Set());
        m.get(key).add(String(r[3] || '').trim());
    });
    try { Object.defineProperty(raw, '__fid', { value: m, enumerable: false, writable: true, configurable: true }); } catch (e) {}
    return m;
}
function shareRowMatchesFolder_(raw, row) {
    if (String(row[2] || '').trim().toLowerCase() !== 'folder') return true;
    const sid = String(row[10] || '').trim();
    if (!sid) return true;
    const ids = folderIdMapOf_(raw).get(String(row[3] || '').trim() + '|' + String(row[1] || '').trim().toLowerCase());
    if (!ids || ids.size === 0 || ids.has('')) return true;
    return ids.has(sid);
}

function sharedBuildAccessIndex_(raw, ownerId) {
    const folderRows = new Map(), fileRows = new Map();
    (raw.sharesRows || []).forEach(r => {
        if (String(r[3] || '').trim() !== ownerId) return;
        if (!shareRowMatchesFolder_(raw, r)) return;
        const t = String(r[2] || '').trim().toLowerCase();
        const id = String(r[1] || '').trim();
        if (t === 'folder') folderRows.set(id.toLowerCase(), r);
        else if (t === 'file') fileRows.set(id, r);
    });
    return { folderRows, fileRows, ownerId };
}
function sharedEvalRow_(row, viewerUid, ownerId) {
    const uid = String(viewerUid || '').trim();
    if (uid && uid === ownerId) return { ok: true, role: 'edit' };
    const privacy = String(row[5] || 'private').trim();
    let allowed = []; try { allowed = JSON.parse(row[6] || '[]'); } catch (e) {}
    if (privacy === 'private') return { ok: false, role: 'view' };
    if (privacy === 'restricted') {
        const m = allowed.find(u => String(u.uid).trim() === uid);
        if (!m) return { ok: false, role: 'view' };
        return { ok: true, role: m.role === 'edit' ? 'edit' : 'view' };
    }
    return { ok: true, role: String(row[9] || 'view').trim() === 'edit' ? 'edit' : 'view' };
}
function sharedMinRole_(a, b) { return (a === 'edit' && b === 'edit') ? 'edit' : 'view'; }
function sharedEffectiveFolderAccess_(idx, rootPath, rootRole, path, viewerUid) {
    let role = rootRole;
    const rootLower = rootPath.toLowerCase();
    const parts = path.substring(rootPath.length).split('/').filter(Boolean);
    let acc = rootPath;
    for (let i = 0; i < parts.length; i++) {
        acc = acc + '/' + parts[i];
        const row = idx.folderRows.get(acc.toLowerCase());
        if (!row) continue;
        const ev = sharedEvalRow_(row, viewerUid, idx.ownerId);
        if (!ev.ok) return { ok: false, role: 'view' };
        role = sharedMinRole_(role, ev.role);
    }
    return { ok: true, role: role };
}
function sharedEffectiveFileAccess_(idx, rootPath, rootRole, fileId, fileFolder, viewerUid) {
    const fa = sharedEffectiveFolderAccess_(idx, rootPath, rootRole, fileFolder, viewerUid);
    if (!fa.ok) return fa;
    const row = idx.fileRows.get(String(fileId).trim());
    if (!row) return fa;
    const ev = sharedEvalRow_(row, viewerUid, idx.ownerId);
    if (!ev.ok) return { ok: false, role: 'view' };
    return { ok: true, role: sharedMinRole_(fa.role, ev.role) };
}
function sharedSnapshotChildren_(raw, ownerId, allFolders, path) {
    const base = path.toLowerCase() + '/';
    const kids = {};
    allFolders.forEach(f => {
        const fl = f.toLowerCase();
        if (fl.startsWith(base)) {
            const seg = f.substring(path.length + 1).split('/')[0];
            if (seg && !kids[seg.toLowerCase()]) kids[seg.toLowerCase()] = { name: seg, ids: [] };
        }
    });
    raw.fileRows.forEach(r => {
        if (String(r[8] || '').trim() !== ownerId) return;
        const ff = String(r[4] || '').trim(); if (!ff || ff === '#*null*#') return;
        const fl = ff.toLowerCase(); if (!fl.startsWith(base)) return;
        const seg = ff.substring(path.length + 1).split('/')[0].toLowerCase();
        if (kids[seg] && kids[seg].ids.length < 30) kids[seg].ids.push(String(r[0]));
    });
    return kids;
}
function sharedDetectRename_(prevSnap, curSnap, seg) {
    if (!prevSnap || !curSnap) return null;
    const key = String(seg).toLowerCase();
    if (!prevSnap[key]) return null;
    const removed = Object.keys(prevSnap).filter(k => !curSnap[k]);
    const added = Object.keys(curSnap).filter(k => !prevSnap[k]);
    if (!removed.includes(key) || added.length === 0) return null;
    const oldIds = new Set(prevSnap[key].ids);
    let best = null, bestScore = 0;
    added.forEach(k => {
        const sc = curSnap[k].ids.filter(id => oldIds.has(id)).length;
        if (sc > bestScore) { bestScore = sc; best = k; }
    });
    if (best) return curSnap[best].name;
    if (added.length === 1 && removed.length === 1) return curSnap[added[0]].name;
    return null;
}
let sharedLevelSnapshots = [];

function jsStr(s) {
    return String(s == null ? '' : s).replace(/[^A-Za-z0-9 .\-]/g, c => '\\u' + ('0000' + c.charCodeAt(0).toString(16)).slice(-4));
}
function isValidShareCode_(c) { return /^[A-Za-z0-9]{4,32}$/.test(String(c || '')); }

function newReqId_() { return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }

function isNetworkishError_(e) {
    const m = String((e && e.message) || e || '');
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
    return /Koneksi terputus|Failed to fetch|NetworkError|Load failed|network|HTTP (429|5\d\d)/i.test(m);
}
function storeUrlProblem_() {
    const u = String(STORE_URL || '').trim();
    if (!u) return 'STORE_URL di Script.js masih kosong. Isi dengan URL Worker (https://....workers.dev) lalu upload ulang web.';
    if (!/^https:\/\/[^\/]+\.[^\/]+/i.test(u)) return 'STORE_URL tidak valid (harus diawali https://). Nilai sekarang: ' + u;
    try { if (new URL(u).origin === location.origin) return 'STORE_URL mengarah ke alamat web ini sendiri, bukan ke Worker Cloudflare.'; } catch (e) {}
    return '';
}
async function probeConnection_() {
    try {
        const ac = new AbortController();
        const t = setTimeout(() => ac.abort(), 5000);
        const target = STORE_URL ? STORE_URL.replace(/\/$/, '') : getRandomWorker();
        await fetch(target + '/?ping=' + Date.now(), { method: 'GET', mode: 'no-cors', cache: 'no-store', signal: ac.signal });
        clearTimeout(t);
        return true;
    } catch (e) { return false; }
}
async function waitForConnection_(shouldAbort, maxWaitMs = 20 * 60 * 1000) {
    const start = Date.now();
    while (!shouldAbort() && (Date.now() - start) < maxWaitMs) {
        if (navigator.onLine !== false && await probeConnection_()) return true;
        await new Promise(r => {
            const t = setTimeout(r, 2500);
            window.addEventListener('online', () => { clearTimeout(t); r(); }, { once: true });
        });
    }
    return false;
}

document.addEventListener('DOMContentLoaded', async () => {
    loadAccountsFromStorage();
    startTimeWatchers_();

    const urlParams = new URLSearchParams(window.location.search);
    const shareCode = urlParams.get('share');
    if (shareCode) {
        const okId = /^[A-Za-z0-9_\-]+$/;
        const d = urlParams.get('d') || '', f = urlParams.get('f') || '', pth = urlParams.get('p') || '';
        sharedDeepParams_ = {
            d: (okId.test(d) && d.length <= 40) ? d : '',
            f: (okId.test(f) && f.length <= 80) ? f : '',
            p: pth.length <= 1000 ? pth : ''
        };
        await handleSharedLink(shareCode); return;
    }

    await bootNormalApp();
});

async function bootNormalApp() {
    if (accountsList.length > 0) {
        showLoadingOverlay("Memeriksa sesi akun Anda...", false, false);
        const validAccounts = [];
        let hadNetworkIssue = false;

        for (const acc of accountsList) {
            const res = await callGasAPI('verify_account', { ownerId: acc.ownerId });
            if (res && res.success) { if (typeof res.avatar === 'string') acc.avatar = res.avatar; validAccounts.push(acc); }
            else if (res && res.networkError) { validAccounts.push(acc); hadNetworkIssue = true; }
        }

        accountsList = validAccounts;
        saveAccountsToStorage();

        if (accountsList.length > 0) {
            const activeAcc = getActiveStoredAccount();
            setActiveAccount(activeAcc);
            document.getElementById('login-view').style.display = 'none';
            document.getElementById('app-layout').style.display = 'flex';
            await syncData();
            startSharedWithMePolling();
            hideLoadingOverlay();
            if (hadNetworkIssue) showToast("Koneksi sedang tidak stabil / server sibuk. Sebagian data mungkin belum sinkron.", true);
        } else {
            hideLoadingOverlay();
            showLoginView();
        }
    } else {
        showLoginView();
    }
}

function showLoginView(closeable = false) {
    document.getElementById('app-layout').style.display = 'none';
    document.getElementById('shared-view').style.display = 'none';
    document.getElementById('login-view').style.display = 'flex';
    loginViewCloseable = closeable;
    document.getElementById('login-close-btn').style.display = closeable ? 'flex' : 'none';
}
function closeLoginView() {
    if (!loginViewCloseable) return;
    document.getElementById('login-view').style.display = 'none';
    if (pendingShareResolved) { document.getElementById('shared-view').style.display = 'flex'; }
    else { document.getElementById('app-layout').style.display = accountsList.length > 0 ? 'flex' : 'none'; }
}

let confirmActionCallback = null;
function showConfirm(message, title = "Konfirmasi", onConfirm) {
    document.getElementById('confirm-title').innerText = title;
    document.getElementById('confirm-message').innerText = message;
    confirmActionCallback = onConfirm;
    document.getElementById('custom-confirm-modal').style.display = 'flex';
}
function closeConfirm() { document.getElementById('custom-confirm-modal').style.display = 'none'; confirmActionCallback = null; }
document.getElementById('confirm-yes-btn').onclick = () => { if (confirmActionCallback) confirmActionCallback(); closeConfirm(); };

let loadHideToken_ = 0;
function showLoadingOverlay(text = "Memproses data...", showProgress = false, showCancel = false) {
    loadHideToken_++;
    document.getElementById('loading-overlay-text').innerText = text;
    document.getElementById('loading-overlay-bar').style.width = '0%';
    document.getElementById('loading-overlay-percent').innerText = '0%';
    document.getElementById('loading-progress-container').style.display = showProgress ? 'flex' : 'none';
    document.getElementById('loading-cancel-btn').style.display = showCancel ? 'flex' : 'none';
    document.getElementById('loading-overlay-modal').style.display = 'flex';
}
function updateLoadingOverlay(percent, text) {
    if (text) document.getElementById('loading-overlay-text').innerText = text;
    document.getElementById('loading-overlay-bar').style.width = percent + '%';
    document.getElementById('loading-overlay-percent').innerText = percent + '%';
}
// Overlay baru hilang setelah render UI (yang dipanggil tepat setelah ini) benar-benar tampil di layar.
function hideLoadingOverlay(now) {
    const el = document.getElementById('loading-overlay-modal');
    if (now === true) { loadHideToken_++; el.style.display = 'none'; return; }
    const t = ++loadHideToken_;
    let last = performance.now(); const start = last;
    const mo = new MutationObserver(ms => { if (ms.some(m => !el.contains(m.target))) last = performance.now(); });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    const tick = () => {
        if (t !== loadHideToken_) { mo.disconnect(); return; }
        const n = performance.now();
        if ((n - last >= 150 && n - start >= 50) || n - start > 2000) { mo.disconnect(); el.style.display = 'none'; }
        else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}

function abortGlobalLoading() {
    sharedDownloadCancelled = true;
    if (globalAbortController) { globalAbortController.abort(); globalAbortController = null; }
    if (currentActiveXhr) { currentActiveXhr.abort(); currentActiveXhr = null; }
    hideLoadingOverlay(true);
    showToast("Operasi dibatalkan oleh pengguna.", true);
}

function switchAuthView(viewId) {
    document.querySelectorAll('.auth-section').forEach(el => el.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
}
function encryptPassword(pass) {
    let result = '';
    for (let i = 0; i < pass.length; i++) result += String.fromCharCode(pass.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length));
    return btoa(result);
}
function decryptPassword(encoded) {
    try {
        let decoded = atob(encoded); let result = '';
        for (let i = 0; i < decoded.length; i++) result += String.fromCharCode(decoded.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length));
        return result;
    } catch (e) { return encoded; }
}
function loadAccountsFromStorage() {
    try {
        let stored = localStorage.getItem('telecloud_accounts');
        if (stored) accountsList = JSON.parse(stored);
        if (!Array.isArray(accountsList)) accountsList = [];
        activeAccountOwnerId = localStorage.getItem('telecloud_active_owner') || (accountsList[0] && accountsList[0].ownerId) || '';
    } catch (e) { accountsList = []; }
}
function saveAccountsToStorage() { localStorage.setItem('telecloud_accounts', JSON.stringify(accountsList)); if (activeAccountOwnerId) localStorage.setItem('telecloud_active_owner', activeAccountOwnerId); }
function setActiveAccount(acc) { if (!acc) return; currentUser = acc.user; currentOwnerId = acc.ownerId; activeAccountOwnerId = acc.ownerId; localStorage.setItem('telecloud_active_owner', acc.ownerId); }
function getActiveStoredAccount() { return accountsList.find(a => a.ownerId === activeAccountOwnerId) || accountsList[0] || null; }

function pilihAkunKembar_(cands) {
    return new Promise(resolve => {
        const ov = document.createElement('div');
        ov.style.cssText = 'position:fixed; inset:0; z-index:9993; background:rgba(0,0,0,.45); display:flex; align-items:center; justify-content:center; padding:16px;';
        const rows = cands.map(c => `<button data-id="${escapeHtml(c.ownerId)}" style="width:100%; text-align:left; padding:12px 14px; margin-top:8px; border:1px solid var(--border-color); border-radius:12px; background:var(--surface-subtle, transparent); color:var(--text-primary); cursor:pointer; font-size:13.5px;"><b style="font-family:ui-monospace,Menlo,Consolas,monospace;">ID: ${escapeHtml(c.ownerId)}</b><div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">Dibuat ${escapeHtml(String(c.created || '').slice(0, 10) || '-')}</div></button>`).join('');
        ov.innerHTML = `<div style="width:100%; max-width:380px; max-height:80vh; overflow:auto; background:var(--bg-main, #fff); border-radius:18px; padding:18px; box-shadow:0 10px 40px rgba(0,0,0,.25);"><div style="font-weight:800; font-size:16px; color:var(--text-primary);">Pilih akun</div><div style="font-size:13px; color:var(--text-muted); margin-top:4px;">Ada beberapa akun dengan username dan sandi yang sama. Pilih berdasarkan ID akun Anda.</div>${rows}<button data-cancel="1" style="width:100%; margin-top:12px; padding:11px; border:none; border-radius:12px; background:transparent; color:var(--text-muted); font-weight:700; cursor:pointer;">Batal</button></div>`;
        ov.addEventListener('click', e => {
            const b = e.target.closest('button');
            if (b) { ov.remove(); resolve(b.getAttribute('data-cancel') ? null : b.getAttribute('data-id')); }
            else if (e.target === ov) { ov.remove(); resolve(null); }
        });
        document.body.appendChild(ov);
    });
}
async function login(afterLoginCallback) {
    const u = rapikanNama_(document.getElementById('username').value);
    const p = document.getElementById('password').value.trim();
    const btn = document.getElementById('btn-login');
    if (!u || !p) return showToast("Username dan kata sandi wajib diisi.", true);

    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="material-symbols-rounded" style="font-size:18px; animation: spin 1s linear infinite;">sync</span> Loading...`;

    try {
        const encPass = encryptPassword(p);
        let res = await callGasAPI('login', { username: u, password: encPass });
        if (res && res.needId && Array.isArray(res.candidates)) {
            const pick = await pilihAkunKembar_(res.candidates);
            if (!pick) return;
            res = await callGasAPI('login', { username: u, password: encPass, ownerId: pick });
        }
        if (res && res.success) {
            const existingIndex = accountsList.findIndex(acc => acc.ownerId === res.ownerId);
            const accountRecord = { user: u, pass: encPass, ownerId: res.ownerId, avatar: res.avatar || '' };
            if (existingIndex >= 0) accountsList[existingIndex] = accountRecord; else accountsList.push(accountRecord);
            setActiveAccount(accountRecord);
            saveAccountsToStorage();

            document.getElementById('login-view').style.display = 'none';
            showToast(`Berhasil Login! Sebagai ${u}`, false);

            if (pendingShareCode) {
                await handleSharedLink(pendingShareCode);
            } else {
                document.getElementById('app-layout').style.display = 'flex';
                await syncData();
                startSharedWithMePolling();
            }
            if (typeof afterLoginCallback === 'function') afterLoginCallback();
        } else {
            showToast((res && res.message) || "Username atau sandi salah.", true);
        }
    } finally { btn.disabled = false; btn.innerHTML = originalText; }
}

function nameExtHTML_(name, ext, pre, post) {
    name = String(name == null ? '' : name);
    ext = String(ext || '').toLowerCase();
    let e = '';
    if (ext && ext !== 'sys_folder') {
        const suf = '.' + ext;
        if (name.toLowerCase().endsWith(suf)) { e = name.slice(name.length - suf.length); name = name.slice(0, name.length - suf.length); }
        else e = suf;
    }
    return '<span class="nm-row">' + (pre ? '<span class="nm-fix">' + escapeHtml(pre) + '</span>' : '')
        + '<span class="nm-name">' + escapeHtml(name) + '</span>'
        + (e ? '<span class="nm-ext">' + escapeHtml(e) + '</span>' : '')
        + (post ? '<span class="nm-fix">' + escapeHtml(post) + '</span>' : '') + '</span>';
}
function setNameExt_(el, name, ext, pre, post) {
    if (!el) return;
    const e = String(ext || '').toLowerCase();
    let full = String(name == null ? '' : name);
    if (e && e !== 'sys_folder' && !full.toLowerCase().endsWith('.' + e)) full += '.' + e;
    el.innerHTML = nameExtHTML_(name, ext, pre, post);
    el.title = (pre || '') + full + (post || '');
}

const NAMA_AKUN_RE_ = /^[\p{L}\p{M}\p{N} _.\-]+$/u;
function rapikanNama_(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
function cekNamaAkun_(u) {
    if (!u) return 'Nama wajib diisi.';
    if (!/[\p{L}\p{N}]/u.test(u)) return 'Nama harus mengandung minimal satu huruf atau angka.';
    if (!NAMA_AKUN_RE_.test(u)) return 'Nama tidak boleh memakai karakter spesial seperti @ # $ % & * / < > dll. Boleh huruf, angka, spasi, titik, garis bawah, dan strip.';
    return '';
}
async function registerAccount() {
    const u = rapikanNama_(document.getElementById('reg-username').value);
    const p = document.getElementById('reg-password').value.trim();
    const btn = document.getElementById('btn-register');
    if (!u || !p) return showToast("Semua kolom wajib diisi.", true);
    { const errNama = cekNamaAkun_(u); if (errNama) return showToast(errNama, true); }

    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="material-symbols-rounded" style="font-size:18px; animation: spin 1s linear infinite;">sync</span> Memproses...`;
    try {
        const encPass = encryptPassword(p);
        const res = await callGasAPI('signup', { username: u, password: encPass });
        if (res && res.success !== false) {
            showToast("Akun berhasil dibuat! Silakan masuk.", false);
            document.getElementById('username').value = u; document.getElementById('password').value = p;
            switchAuthView('sec-login');
        } else { showToast((res && res.message) || "Username sudah dipakai.", true); }
    } finally { btn.disabled = false; btn.innerHTML = originalText; }
}

async function resetPassword() {
    const u = rapikanNama_(document.getElementById('forgot-username').value);
    const btn = document.getElementById('btn-forgot');
    if (!u) return showToast("Masukkan username Anda.", true);
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="material-symbols-rounded" style="font-size:18px; animation: spin 1s linear infinite;">sync</span> Memproses...`;
    const res = await callGasAPI('forgot_password', { username: u });
    btn.disabled = false; btn.innerHTML = originalText;
    if (res && res.success !== false) { showToast("Instruksi reset sandi telah diproses.", false); switchAuthView('sec-login'); }
    else { showToast((res && res.message) || "Username tidak ditemukan.", true); }
}

// ===== Profil: menu akun, foto, pengaturan =====
// ===== Foto profil pengguna lain (dimuat belakangan lewat get_avatars) =====
const avatarCache_ = (() => { try { return JSON.parse(localStorage.getItem('gc_avatars') || '{}'); } catch (e) { return {}; } })();
let avatarTimer_ = null, avatarBusy_ = false;
function avatarFor_(uid) {
    const own = accountsList.find(a => a.ownerId === uid);
    if (own) return own.avatar || '';
    const c = avatarCache_[uid];
    return c ? c.a : undefined;
}
// Cache avatar HANYA hidup selama: (1) halaman shared terbuka, atau (2) hasil pencarian user di dialog bagikan tampil.
// Begitu hasil pencarian ditutup (X) atau halaman shared ditinggalkan, cache dikosongkan.
const avImgCache_ = new Map();
function avScope_() {
    const sv = document.getElementById('shared-view'), sr = document.getElementById('user-search-results'), sm = document.getElementById('share-modal');
    const inShared = !!(pendingShareCode && sv && sv.style.display !== 'none');
    const inSearch = !!(sr && sr.style.display === 'block' && sm && sm.style.display !== 'none');
    return inShared || inSearch;
}
// Hanya avatar akun AKTIF yang selalu di-cache (ikut berganti saat pindah akun); selebihnya hanya selama scope aktif.
function avIsOwn_(src) { const a = accountsList.find(x => x.ownerId === currentOwnerId); return !!(a && a.avatar && a.avatar === src); }
function avCacheSweep_() {
    if (!avImgCache_.size) return;
    const inScope = avScope_();
    // di luar scope: hanya avatar akun sendiri yang dipertahankan (foto lama yang sudah diganti ikut terbuang)
    if (!inScope) avImgCache_.forEach((_, k) => { if (!avIsOwn_(k)) avImgCache_.delete(k); });
}
function avImg_(src, style) {
    const keep = avScope_() || avIsOwn_(src);
    let base = keep ? avImgCache_.get(src) : null;
    if (!base) {
        base = new Image(); base.alt = ''; base.decoding = 'sync'; base.src = src;
        if (keep) avImgCache_.set(src, base);
        if (avImgCache_.size > 60) avImgCache_.delete(avImgCache_.keys().next().value);
    }
    const c = base.cloneNode(false);
    if (style) c.style.cssText = style;
    return c;
}
function applyAvatars_() {
    document.querySelectorAll('[data-av-uid]').forEach(el => {
        const uid = el.getAttribute('data-av-uid'); if (!uid) return;
        const a = avatarFor_(uid) || '';
        const key = a ? 'i' + a.length + ':' + a.slice(40, 64) + a.slice(-24) : 'd';
        if (el.dataset.avKey === key) return;
        if (el.dataset.avDef === undefined) el.dataset.avDef = el.innerHTML;
        el.dataset.avKey = key;
        if (a) el.replaceChildren(avImg_(a)); else el.innerHTML = el.dataset.avDef;
    });
}
async function hydrateAvatars_() {
    if (avatarBusy_) return;
    avatarBusy_ = true;
    try {
        const apply = applyAvatars_;
        apply();
        const need = new Set();
        document.querySelectorAll('[data-av-uid]').forEach(el => {
            const uid = el.getAttribute('data-av-uid'); if (!uid || accountsList.some(x => x.ownerId === uid)) return;
            const c = avatarCache_[uid];
            if (!c || Date.now() - c.t > 600000) need.add(uid);
        });
        if (need.size) {
            const uids = Array.from(need).slice(0, 20);
            const res = await callGasAPI('get_avatars', { uids });
            const ok = res && res.success !== false && res.avatars;
            uids.forEach(u => { avatarCache_[u] = { a: ok ? (res.avatars[u] || '') : '', t: ok ? Date.now() : Date.now() - 540000 }; });
            try { localStorage.setItem('gc_avatars', JSON.stringify(avatarCache_)); } catch (e) {}
            apply();
        }
    } catch (e) {} finally { avatarBusy_ = false; }
}
async function avatarTick_(force) {
    if (avatarBusy_ || document.hidden) return;
    const ids = new Set(accountsList.map(a => a.ownerId));
    document.querySelectorAll('[data-av-uid]').forEach(el => { const u = el.getAttribute('data-av-uid'); if (u) ids.add(u); });
    if (!ids.size) return;
    avatarBusy_ = true;
    try {
        const uids = Array.from(ids).slice(0, 20);
        const res = await callGasAPI('get_avatars', { uids });
        if (res && res.success !== false && res.avatars) {
            let ownChanged = false;
            uids.forEach(u => {
                const a = res.avatars[u] || '';
                const own = accountsList.find(x => x.ownerId === u);
                if (own) { if ((own.avatar || '') !== a) { own.avatar = a; ownChanged = true; } }
                else avatarCache_[u] = { a, t: Date.now() };
            });
            try { localStorage.setItem('gc_avatars', JSON.stringify(avatarCache_)); } catch (e) {}
            if (ownChanged) saveAccountsToStorage();
            applyHeaderAvatar_();
            applyAvatars_();
        }
    } catch (e) {} finally { avatarBusy_ = false; }
    hydrateAvatars_();
}
let _avLive_ = null;
let _avLast_ = 0;
function avatarSoon_() { if (Date.now() - _avLast_ < 30000) return; clearTimeout(_avLive_); _avLive_ = setTimeout(() => { _avLast_ = Date.now(); avatarTick_(); }, 2500); }
setInterval(avatarTick_, 45000);
window.addEventListener('focus', avatarSoon_);
document.addEventListener('visibilitychange', () => { if (!document.hidden) avatarSoon_(); });
(function watchAvatars_() {
    const st = document.createElement('style');
    st.textContent = `[data-av-uid] > img { width:100%; height:100%; border-radius:50%; object-fit:cover; display:block; } .user-avatar[data-av-uid] { overflow:hidden; }`;
    document.head.appendChild(st);
    new MutationObserver(() => { try { avCacheSweep_(); applyAvatars_(); applyHeaderAvatar_(); } catch (e) {} clearTimeout(avatarTimer_); avatarTimer_ = setTimeout(hydrateAvatars_, 150); }).observe(document.documentElement, { childList: true, subtree: true });
})();
// ===== Tampilan ID: bisa digeser kiri-kanan + tombol salin =====
(function injectIdStyles_() {
    const st = document.createElement('style');
    st.textContent = `
        .id-row { display:flex; align-items:center; gap:4px; min-width:0; max-width:100%; width:fit-content; }
        .id-scroll { flex:0 1 auto; min-width:0; overflow-x:auto; white-space:nowrap; scrollbar-width:none; -ms-overflow-style:none; -webkit-overflow-scrolling:touch; cursor:grab; touch-action:pan-x; user-select:none; -webkit-user-select:none; font-family:ui-monospace, Menlo, Consolas, monospace; }
        .id-scroll::-webkit-scrollbar { display:none; }
        .id-copy { flex-shrink:0; display:flex; align-items:center; justify-content:center; border:none; background:transparent; color:var(--text-muted); cursor:pointer; padding:3px; border-radius:6px; }
        .id-copy:hover { background:var(--surface-subtle); color:var(--primary); }
        #owner-pop { pointer-events:auto !important; }
    `;
    document.head.appendChild(st);
    let drag = null;
    document.addEventListener('pointerdown', e => {
        const el = e.target.closest && e.target.closest('.id-scroll');
        if (!el || e.pointerType === 'touch') return;
        drag = { el, x: e.clientX, sl: el.scrollLeft, moved: false };
    }, true);
    window.addEventListener('pointermove', e => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (Math.abs(dx) > 3) drag.moved = true;
        drag.el.scrollLeft = drag.sl - dx;
    });
    window.addEventListener('pointerup', () => { if (drag && drag.moved) { const el = drag.el; el.style.pointerEvents = 'none'; setTimeout(() => { el.style.pointerEvents = ''; }, 0); } drag = null; });
})();
function idRowHTML_(id, label) {
    const v = String(id == null ? '' : id);
    const mine = accountsList.some(a => a.ownerId === v); // tombol salin hanya untuk ID akun sendiri
    return `<div class="id-row"><span class="id-scroll" title="${escapeHtml(v)}">${label === false ? '' : 'ID: '}${escapeHtml(v)}</span>${mine ? `<button class="id-copy" title="Salin ID" onclick="copyIdText_(event, this)" data-id="${escapeHtml(v)}"><span class="material-symbols-rounded" style="font-size:16px;">content_copy</span></button>` : ''}</div>`;
}
function copyIdText_(e, btn) {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    const id = btn.getAttribute('data-id') || '';
    const done = () => showToast("ID disalin!", false);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(id).then(done).catch(() => fallback());
    else fallback();
    function fallback() { const t = document.createElement('textarea'); t.value = id; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (x) {} document.body.removeChild(t); done(); }
}
function avatarHTML_(acc, size) {
    if (acc && acc.avatar) return `<img src="${acc.avatar}" alt="" style="width:${size}px; height:${size}px; border-radius:50%; object-fit:cover; flex-shrink:0; display:block;">`;
    return `<span class="material-symbols-rounded" style="font-size:${size}px; color:var(--primary); flex-shrink:0; line-height:1;">account_circle</span>`;
}
function applyHeaderAvatar_() {
    const acc = accountsList.find(a => a.ownerId === currentOwnerId);
    document.querySelectorAll('[onclick*="openProfileModal"]').forEach(el => {
        if (el.dataset.origHtml === undefined) el.dataset.origHtml = el.innerHTML;
        { const r = el.getBoundingClientRect(); if (r.width > 0 && Math.abs(r.width - r.height) < 6) el.classList.add('av-ring'); }
        const want = acc && acc.avatar ? 'img:' + acc.avatar.length : 'icon';
        if (el.dataset.avState === want) return;
        el.dataset.avState = want;
        if (acc && acc.avatar) el.replaceChildren(avImg_(acc.avatar, 'width:34px; height:34px; border-radius:50%; object-fit:cover; display:block;'));
        else el.innerHTML = el.dataset.origHtml;
    });
}
(function injectProfileStyles_() {
    const st = document.createElement('style');
    st.textContent = `
        #profile-pop { position:fixed; z-index:9992; width:min(300px, calc(100vw - 24px)); background:var(--bg-main, #fff); border:1px solid var(--border-color); border-radius:16px; box-shadow:var(--shadow-card, 0 8px 28px rgba(0,0,0,.18)); padding:8px; }
        #profile-pop .pp-head { display:flex; align-items:center; gap:12px; padding:12px 10px 14px; border-bottom:1px solid var(--border-color); margin-bottom:6px; }
        #profile-pop .pp-name { font-size:15.5px; font-weight:800; color:var(--text-primary); overflow-wrap:anywhere; }
        #profile-pop .pp-id { font-size:12px; color:var(--text-muted); margin-top:2px; min-width:0; }
        #profile-pop .pp-row { display:flex; align-items:center; gap:12px; padding:11px 10px; border-radius:10px; cursor:pointer; font-size:14px; font-weight:600; color:var(--text-primary); }
        #profile-pop .pp-row:hover { background:var(--surface-subtle, rgba(0,0,0,.05)); }
        #profile-pop .pp-row.danger { color:var(--danger); }
        #profile-pop .pp-sub { max-height:190px; overflow-y:auto; margin:2px 0 6px 12px; border-left:2px solid var(--border-color); padding-left:6px; overscroll-behavior:contain; }
        #profile-settings-ov { position:fixed; inset:0; z-index:9993; background:rgba(0,0,0,.45); display:flex; align-items:center; justify-content:center; padding:16px; }
        #profile-settings-ov .ps-card { width:min(380px, 100%); max-height:92vh; overflow-y:auto; background:var(--bg-main, #fff); border-radius:18px; padding:20px; }
        #profile-settings-ov label { display:block; font-size:12.5px; font-weight:700; color:var(--text-muted); margin:14px 0 6px; }
        #profile-settings-ov input[type=text], #profile-settings-ov input[type=password] { width:100%; box-sizing:border-box; padding:12px 14px; border:1px solid var(--border-color); border-radius:12px; font-size:14.5px; background:transparent; color:var(--text-primary); }
    `;
    document.head.appendChild(st);
})();
function _ppOutside_(e) { const p = document.getElementById('profile-pop'); if (p && !p.contains(e.target) && !e.target.closest('[onclick*="openProfileModal"]')) closeProfileModal(); }
function _ppEsc_(e) { if (e.key === 'Escape') closeProfileModal(); }
function openProfileModal() {
    const cur = accountsList.find(a => a.ownerId === currentOwnerId) || getActiveStoredAccount();
    if (!cur) return;
    if (document.getElementById('profile-pop')) { closeProfileModal(); return; }
    const pop = document.createElement('div'); pop.id = 'profile-pop';
    const row = (icon, label, fn, cls) => `<div class="pp-row ${cls || ''}" onclick="${fn}"><span class="material-symbols-rounded" style="font-size:22px;">${icon}</span><span>${label}</span></div>`;
    pop.innerHTML = `
        <div class="pp-head"><div style="position:relative; flex:0 0 auto;">${avatarHTML_(cur, 52)}<button type="button" title="Edit profil" style="position:absolute; top:-4px; right:-4px; width:24px; height:24px; padding:0; border-radius:50%; border:2px solid var(--surface,#fff); background:var(--primary); color:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer;" onclick="openProfileSettings_()"><span class="material-symbols-rounded" style="font-size:14px;">edit</span></button></div><div style="min-width:0; flex:1;"><div class="pp-name">${escapeHtml(cur.user)}</div><div class="pp-id">${idRowHTML_(cur.ownerId)}</div></div></div>
        ${row('settings', 'Pengaturan', 'openProfileSettings_()')}
        ${row('sync', 'Reload Data', 'closeProfileModal(); syncData();')}
        ${row('switch_account', 'Ganti Akun', 'toggleSwitchAccountList_()')}
        <div id="pp-switch-list" class="pp-sub" style="display:none;"></div>
        ${row('person_add', 'Tambah Akun', 'addAnotherAccount()')}
        ${row('logout', 'Keluar', 'logoutCurrent()')}
        ${row('delete_forever', 'Hapus Akun', 'deleteCurrentAccountFromMenu_()', 'danger')}
    `;
    const btn = document.querySelector('[onclick*="openProfileModal"]');
    const r = btn ? btn.getBoundingClientRect() : { bottom: 56, right: window.innerWidth - 12 };
    pop.style.top = Math.max(8, r.bottom + 8) + 'px';
    pop.style.right = Math.max(8, window.innerWidth - r.right) + 'px';
    document.body.appendChild(pop);
    document.addEventListener('pointerdown', _ppOutside_, true);
    document.addEventListener('keydown', _ppEsc_, true);
}
function closeProfileModal() {
    const p = document.getElementById('profile-pop'); if (p) p.remove();
    document.removeEventListener('pointerdown', _ppOutside_, true);
    document.removeEventListener('keydown', _ppEsc_, true);
    const m = document.getElementById('profile-modal'); if (m) m.style.display = 'none';
}
function toggleSwitchAccountList_() {
    const box = document.getElementById('pp-switch-list'); if (!box) return;
    if (box.style.display !== 'none') { box.style.display = 'none'; return; }
    const others = accountsList.filter(a => a.ownerId !== currentOwnerId);
    if (!others.length) { showToast("Belum ada akun lain. Gunakan Tambah Akun.", false); return; }
    box.innerHTML = others.map(a => `<div class="pp-row" onclick="switchAccountByName('${jsStr(a.ownerId)}')">${avatarHTML_(a, 32)}<div style="min-width:0;"><div style="font-size:14px; font-weight:700; overflow-wrap:anywhere;">${escapeHtml(a.user)}</div><div class="pp-id" style="margin:0;">${idRowHTML_(a.ownerId)}</div></div></div>`).join('');
    box.style.display = 'block';
}
function deleteCurrentAccountFromMenu_() {
    const cur = accountsList.find(a => a.ownerId === currentOwnerId); if (!cur) return;
    closeProfileModal();
    editingTargetAccount = cur;
    confirmDeleteAccountPermanently();
}

let _psAcc_ = null, _psAvatar_ = '';
function openProfileSettings_() {
    const cur = accountsList.find(a => a.ownerId === currentOwnerId); if (!cur) return;
    closeProfileModal();
    _psAcc_ = cur; _psAvatar_ = cur.avatar || '';
    const ov = document.createElement('div'); ov.id = 'profile-settings-ov';
    ov.innerHTML = `
        <div class="ps-card">
            <div style="display:flex; align-items:center; justify-content:space-between;"><div style="font-size:18px; font-weight:800; color:var(--text-primary);">Pengaturan Profil</div><button class="icon-btn" onclick="closeProfileSettings_()"><span class="material-symbols-rounded">close</span></button></div>
            <div style="display:flex; flex-direction:column; align-items:center; gap:10px; margin-top:16px;">
                <div style="position:relative;"><div id="ps-avatar">${avatarHTML_({ avatar: _psAvatar_ }, 88)}</div><button type="button" title="Ganti foto" style="position:absolute; top:-4px; right:-4px; width:24px; height:24px; padding:0; border-radius:50%; border:2px solid var(--surface,#fff); background:var(--primary); color:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; top:-2px; right:-2px;" onclick="document.getElementById('ps-file').click()"><span class="material-symbols-rounded" style="font-size:14px;">edit</span></button></div>
                <div style="display:flex; gap:8px;">
                    <button style="border:1px solid var(--border-color); background:transparent; color:var(--text-primary); font-weight:700; cursor:pointer; padding:8px 14px; border-radius:10px;" onclick="document.getElementById('ps-file').click()">Unggah Foto</button>
                    <button id="ps-remove" style="border:1px solid var(--border-color); background:transparent; color:var(--text-primary); font-weight:700; cursor:pointer; padding:8px 14px; border-radius:10px; ${_psAvatar_ ? '' : 'display:none;'}" onclick="removeProfilePhoto_()">Hapus Foto</button>
                </div>
                <input id="ps-file" type="file" accept="image/*" style="display:none;" onchange="pickProfilePhoto_(this)">
            </div>
            <label>Nama pengguna</label>
            <input id="ps-name" type="text" maxlength="60" value="${escapeHtml(cur.user)}">
            <label>Kata sandi</label>
            <input id="ps-pass" type="password" value="${escapeHtml(decryptPassword(cur.pass))}">
            <button style="border:none; background:var(--primary); color:#fff; cursor:pointer; width:100%; margin-top:20px; padding:13px; border-radius:12px; font-weight:800;" onclick="saveProfileSettings_()">Simpan</button>
        </div>`;
    ov.addEventListener('pointerdown', e => { if (e.target === ov) closeProfileSettings_(); });
    document.body.appendChild(ov);
}
function closeProfileSettings_() { const o = document.getElementById('profile-settings-ov'); if (o) o.remove(); _psAcc_ = null; }
function removeProfilePhoto_() {
    _psAvatar_ = '';
    document.getElementById('ps-avatar').innerHTML = avatarHTML_({ avatar: '' }, 88);
    document.getElementById('ps-remove').style.display = 'none';
}
async function pickProfilePhoto_(input) {
    const file = input.files && input.files[0]; input.value = '';
    if (!file) return;
    showLoadingOverlay("Menyiapkan foto...", false, false);
    let blob = null;
    try { blob = await computeImagePreviewBlob_(file, (file.name.split('.').pop() || '').toLowerCase()); } catch (e) {}
    hideLoadingOverlay();
    const url = URL.createObjectURL(blob || file);
    const img = new Image();
    img.onload = () => openPhotoCropper_(img, url);
    img.onerror = () => { URL.revokeObjectURL(url); showToast("Format gambar ini tidak bisa dibuka di perangkat ini.", true); };
    img.src = url;
}
let _pc_ = null;
function openPhotoCropper_(img, url) {
    const S = Math.max(180, Math.min(280, window.innerWidth - 96));
    const st = _pc_ = { img, url, S, w: img.naturalWidth, h: img.naturalHeight, zoom: 1, tx: 0, ty: 0, pts: new Map(), pinch: 0 };
    st.s0 = S / Math.min(st.w, st.h);
    const ov = document.createElement('div'); ov.id = 'pcrop-ov';
    ov.style.cssText = 'position:fixed; inset:0; z-index:9994; background:rgba(0,0,0,.6); display:flex; align-items:center; justify-content:center; padding:16px;';
    ov.innerHTML = `
        <div style="width:min(360px,100%); background:var(--bg-main,#fff); border-radius:18px; padding:20px; display:flex; flex-direction:column; align-items:center; gap:14px;">
            <div style="font-size:17px; font-weight:800; color:var(--text-primary); align-self:flex-start;">Atur Foto Profil</div>
            <div id="pc-stage" style="position:relative; width:${S}px; height:${S}px; border-radius:50%; overflow:hidden; background:#222; touch-action:none; cursor:grab; user-select:none; -webkit-user-select:none; border:3px solid var(--primary);">
                <img id="pc-img" src="${url}" alt="" draggable="false" style="position:absolute; left:0; top:0; max-width:none; pointer-events:none; user-select:none;">
            </div>
            <div style="font-size:12.5px; color:var(--text-muted); text-align:center;">Geser untuk mengatur posisi. Cubit atau gunakan slider untuk memperbesar.</div>
            <div id="pc-bg-row" style="display:none; width:100%; flex-direction:column; gap:8px;">
                <div style="font-size:12.5px; font-weight:700; color:var(--text-primary);">Warna latar (gambar transparan)</div>
                <div id="pc-bg-sw" style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;"></div>
            </div>
            <div style="display:flex; align-items:center; gap:10px; width:100%;">
                <span class="material-symbols-rounded" style="font-size:20px; color:var(--text-muted);">zoom_out</span>
                <input id="pc-zoom" type="range" min="1" max="4" step="0.01" value="1" style="flex:1; accent-color:var(--primary);">
                <span class="material-symbols-rounded" style="font-size:20px; color:var(--text-muted);">zoom_in</span>
            </div>
            <div style="display:flex; gap:10px; width:100%;">
                <button style="flex:1; padding:12px; border-radius:12px; border:1px solid var(--border-color); background:transparent; color:var(--text-primary); font-weight:700; cursor:pointer;" onclick="closePhotoCropper_()">Batal</button>
                <button style="flex:1; padding:12px; border-radius:12px; border:none; background:var(--primary); color:#fff; font-weight:800; cursor:pointer;" onclick="applyPhotoCrop_()">Terapkan</button>
            </div>
        </div>`;
    document.body.appendChild(ov);
    st.bg = '#ffffff';
    (function bgPicker() {
        let transparent = false;
        try {
            const t = document.createElement('canvas'); t.width = t.height = 48;
            const tc = t.getContext('2d', { willReadFrequently: true }); tc.drawImage(img, 0, 0, 48, 48);
            const d = tc.getImageData(0, 0, 48, 48).data;
            for (let i = 3; i < d.length; i += 4) if (d[i] < 250) { transparent = true; break; }
        } catch (e) {}
        const row = document.getElementById('pc-bg-row'), sw = document.getElementById('pc-bg-sw'), stg = document.getElementById('pc-stage');
        if (!transparent) { st.bg = ''; return; }
        row.style.display = 'flex';
        const paint = () => {
            stg.style.background = st.bg || 'repeating-conic-gradient(#bbb 0% 25%, #eee 0% 50%) 50% / 16px 16px';
            sw.querySelectorAll('[data-c]').forEach(b => { b.style.outline = (b.dataset.c === st.bg) ? '2px solid var(--primary)' : 'none'; });
            const ci = document.getElementById('pc-bg-custom'); if (ci && st.bg) ci.value = st.bg;
        };
        const colors = ['#ffffff', '#000000', '#34d399', '#3b82f6', '#f59e0b', '#ef4444', '#a855f7'];
        sw.innerHTML = '<button type="button" data-c="" title="Transparan" style="width:30px; height:30px; border-radius:50%; border:1px solid var(--border-color); cursor:pointer; background:repeating-conic-gradient(#bbb 0% 25%, #eee 0% 50%) 50% / 10px 10px;"></button>'
            + colors.map(c => `<button type="button" data-c="${c}" title="${c}" style="width:30px; height:30px; border-radius:50%; border:1px solid var(--border-color); cursor:pointer; background:${c};"></button>`).join('')
            + '<label title="Pilih warna sendiri" style="display:flex; align-items:center; gap:6px; font-size:12px; font-weight:700; color:var(--text-muted); cursor:pointer;"><input id="pc-bg-custom" type="color" value="#ffffff" style="width:34px; height:30px; padding:0; border:none; background:none; cursor:pointer;">Lainnya</label>';
        sw.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { st.bg = b.dataset.c; paint(); });
        document.getElementById('pc-bg-custom').oninput = e => { st.bg = e.target.value; paint(); };
        paint();
    })();
    const stage = document.getElementById('pc-stage');
    const scale = () => st.s0 * st.zoom;
    const clamp = () => { const s = scale(); st.tx = Math.min(0, Math.max(S - st.w * s, st.tx)); st.ty = Math.min(0, Math.max(S - st.h * s, st.ty)); };
    const render = () => { clamp(); const el = document.getElementById('pc-img'); if (!el) return; const s = scale(); el.style.width = (st.w * s) + 'px'; el.style.height = (st.h * s) + 'px'; el.style.transform = `translate(${st.tx}px, ${st.ty}px)`; };
    const setZoom = (z) => {
        z = Math.min(4, Math.max(1, z));
        const sOld = scale(), cx = (S / 2 - st.tx) / sOld, cy = (S / 2 - st.ty) / sOld;
        st.zoom = z; const sNew = scale();
        st.tx = S / 2 - cx * sNew; st.ty = S / 2 - cy * sNew;
        const sl = document.getElementById('pc-zoom'); if (sl) sl.value = z;
        render();
    };
    st.tx = (S - st.w * scale()) / 2; st.ty = (S - st.h * scale()) / 2; render();
    document.getElementById('pc-zoom').addEventListener('input', e => setZoom(Number(e.target.value)));
    stage.addEventListener('wheel', e => { e.preventDefault(); setZoom(st.zoom * (e.deltaY < 0 ? 1.08 : 0.92)); }, { passive: false });
    stage.addEventListener('pointerdown', e => { stage.setPointerCapture(e.pointerId); st.pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); st.pinch = 0; stage.style.cursor = 'grabbing'; });
    stage.addEventListener('pointermove', e => {
        const p = st.pts.get(e.pointerId); if (!p) return;
        if (st.pts.size === 1) { st.tx += e.clientX - p.x; st.ty += e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; render(); return; }
        p.x = e.clientX; p.y = e.clientY;
        const [a, b] = Array.from(st.pts.values());
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (st.pinch) setZoom(st.zoom * (d / st.pinch));
        st.pinch = d;
    });
    const end = e => { st.pts.delete(e.pointerId); st.pinch = 0; if (!st.pts.size) stage.style.cursor = 'grab'; };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
}
function closePhotoCropper_() {
    const ov = document.getElementById('pcrop-ov'); if (ov) ov.remove();
    if (_pc_) { try { URL.revokeObjectURL(_pc_.url); } catch (e) {} _pc_ = null; }
}
function applyPhotoCrop_() {
    const st = _pc_; if (!st) return;
    const s = st.s0 * st.zoom;
    const sx = -st.tx / s, sy = -st.ty / s, sw = st.S / s;
    let out = '';
    for (const size of [96, 80, 64, 48]) {
        const cv = document.createElement('canvas'); cv.width = cv.height = size;
        const cx2 = cv.getContext('2d');
        if (st.bg) { cx2.fillStyle = st.bg; cx2.fillRect(0, 0, size, size); }
        cx2.drawImage(st.img, sx, sy, sw, sw, 0, 0, size, size);
        for (const q of [0.7, 0.55, 0.4, 0.3]) {
            let d = cv.toDataURL('image/webp', q);
            if (!d.startsWith('data:image/webp')) d = cv.toDataURL('image/jpeg', q);
            if (d.length <= 3800) { out = d; break; }
        }
        if (out) break;
    }
    if (!out) return showToast("Foto terlalu rumit untuk dikecilkan. Coba foto lain.", true);
    _psAvatar_ = out;
    const av = document.getElementById('ps-avatar'); if (av) av.innerHTML = avatarHTML_({ avatar: out }, 88);
    const rm = document.getElementById('ps-remove'); if (rm) rm.style.display = '';
    closePhotoCropper_();
}
async function saveProfileSettings_() {
    const acc = _psAcc_; if (!acc) return;
    const newUser = rapikanNama_(document.getElementById('ps-name').value);
    const newPass = document.getElementById('ps-pass').value.trim();
    if (!newUser || !newPass) return showToast("Nama dan kata sandi wajib diisi.", true);
    const errNama = cekNamaAkun_(newUser); if (errNama) return showToast(errNama, true);
    const credChanged = newUser !== acc.user || newPass !== decryptPassword(acc.pass);
    const avatarChanged = _psAvatar_ !== (acc.avatar || '');
    if (!credChanged && !avatarChanged) { closeProfileSettings_(); return showToast("Tidak ada perubahan.", false); }
    showLoadingOverlay("Menyimpan profil...", false, false);
    let ok = true, msg = '';
    if (credChanged) {
        const encPass = encryptPassword(newPass);
        const res = await callGasAPI('update_credentials', { oldOwnerId: acc.ownerId, newUsername: newUser, newPassword: encPass });
        if (res && res.success) { acc.user = newUser; acc.pass = encPass; } else { ok = false; msg = (res && res.message) || "Gagal mengubah akun."; }
    }
    if (ok && avatarChanged) {
        const res = await callGasAPI('set_avatar', { ownerId: acc.ownerId, avatar: _psAvatar_ });
        if (res && res.success !== false) acc.avatar = _psAvatar_; else { ok = false; msg = (res && res.message) || "Gagal menyimpan foto."; }
    }
    hideLoadingOverlay();
    saveAccountsToStorage();
    if (currentOwnerId === acc.ownerId) currentUser = acc.user;
    try { delete avatarCache_[acc.ownerId]; localStorage.setItem('gc_avatars', JSON.stringify(avatarCache_)); } catch (e) {}
    applyHeaderAvatar_(); renderUI(); hydrateAvatars_();
    if (ok) { closeProfileSettings_(); showToast("Profil berhasil disimpan!", false); } else showToast(msg, true);
}

function openEditAccountModal(ownerId, event) {
    if (event) event.stopPropagation();
    editingTargetAccount = accountsList.find(a => a.ownerId === ownerId);
    if (!editingTargetAccount) return;
    document.getElementById('update-username').value = editingTargetAccount.user;
    document.getElementById('update-password').value = decryptPassword(editingTargetAccount.pass);
    document.getElementById('edit-account-modal').style.display = 'flex';
}
function closeEditAccountModal() { document.getElementById('edit-account-modal').style.display = 'none'; editingTargetAccount = null; }

function switchAccountByName(ownerId) { const acc = accountsList.find(a => a.ownerId === ownerId); if (acc) switchAccount(acc); }

async function switchAccount(acc) {
    if (!acc || !acc.ownerId) return;
    const token = ++accountSwitchToken;
    closeProfileModal();
    showLoadingOverlay(`Beralih ke akun ${acc.user}...`, false, false);
    try {
        const res = await callGasAPI('verify_account', { ownerId: acc.ownerId });
        if (token !== accountSwitchToken) return;
        if (!res || (!res.success && !res.networkError)) throw new Error((res && res.message) || 'Akun tidak valid.');
        if (res && typeof res.avatar === 'string') { acc.avatar = res.avatar; saveAccountsToStorage(); }
        setActiveAccount(acc);
        stateArray = { active: [], trash: [], folders: [] };
        selectedFileIds.clear(); selectedFolderPaths.clear();
        lastDataSignature = null;
        currentTab = 'home'; currentPath = '';
        document.getElementById('search-input').value = '';
        ['home', 'files', 'folders', 'trash'].forEach(t => {
            const sb = document.getElementById('nav-' + t); if (sb) sb.className = t === 'home' ? 'nav-item active' : 'nav-item';
            const bn = document.getElementById('bnav-' + t); if (bn) bn.className = t === 'home' ? 'bottom-nav-item active' : 'bottom-nav-item';
        });
        renderUI();
        document.getElementById('login-view').style.display = 'none';
        document.getElementById('app-layout').style.display = 'flex';
        await syncData();
        if (token === accountSwitchToken) startSharedWithMePolling();
    } catch (e) {
        showToast('Gagal berpindah akun: ' + e.message, true);
    } finally {
        try { avCacheSweep_(); } catch (e) {}
        if (token === accountSwitchToken) hideLoadingOverlay();
    }
}

async function updateCredentials() {
    if (!editingTargetAccount) return;
    const newUsername = rapikanNama_(document.getElementById('update-username').value);
    const newPassword = document.getElementById('update-password').value.trim();
    if (!newUsername || !newPassword) return showToast("Username dan Password baru wajib diisi", true);
    { const errNama = cekNamaAkun_(newUsername); if (errNama) return showToast(errNama, true); }

    showLoadingOverlay("Menyimpan Kredensial Baru...", false, false);
    const encPass = encryptPassword(newPassword);
    const res = await callGasAPI('update_credentials', { oldOwnerId: editingTargetAccount.ownerId, newUsername: newUsername, newPassword: encPass });
    hideLoadingOverlay();
    if (res && res.success) {
        const idx = accountsList.findIndex(a => a.ownerId === editingTargetAccount.ownerId);
        if (idx !== -1) { accountsList[idx].user = newUsername; accountsList[idx].pass = encPass; }
        if (currentOwnerId === editingTargetAccount.ownerId) currentUser = newUsername;
        saveAccountsToStorage();
        showToast("Kredensial berhasil diperbarui!", false);
        closeEditAccountModal();
        openProfileModal();
        renderUI();
    } else { showToast((res && res.message) || "Gagal mengubah akun.", true); }
}

function confirmDeleteAccountPermanently() {
    if (!editingTargetAccount) return;
    showConfirm(`Hapus akun ${editingTargetAccount.user} beserta semua berkasnya secara permanen dari server?`, "Hapus Akun Permanen", async () => {
        showLoadingOverlay("Menghapus akun dan berkas dari server...", false, false);
        const targetOwnerId = editingTargetAccount.ownerId;
        const targetUser = editingTargetAccount.user;
        await callGasAPI('delete_account_complete', { ownerId: targetOwnerId });
        hideLoadingOverlay();
        closeEditAccountModal();
        accountsList = accountsList.filter(acc => acc.user !== targetUser);
        saveAccountsToStorage();
        if (currentUser === targetUser) {
            activeAccountOwnerId = accountsList[0] ? accountsList[0].ownerId : '';
            if (accountsList.length > 0) switchAccount(getActiveStoredAccount()); else location.reload();
        } else { openProfileModal(); showToast("Akun berhasil dihapus.", false); }
    });
}

function addAnotherAccount() {
    closeProfileModal();
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    showLoginView(true);
    switchAuthView('sec-login');
}

function logoutCurrent() {
    accountsList = accountsList.filter(acc => acc.ownerId !== currentOwnerId);
    activeAccountOwnerId = accountsList[0] ? accountsList[0].ownerId : '';
    saveAccountsToStorage();
    if (accountsList.length > 0) switchAccount(getActiveStoredAccount()); else location.reload();
}

function toggleSidebar() {
    document.getElementById('app-sidebar').classList.toggle('open');
    document.getElementById('sidebar-backdrop').classList.toggle('open');
}
function openActionMenuModal() {
    const container = document.getElementById('action-menu-modal').querySelector('.modal-content > div:last-child');
    let pasteEl = document.getElementById('action-menu-paste-item');
    if (pasteEl) pasteEl.remove();
    if (clipboardItem && container && ['home','files'].includes(currentTab)) {
        const div = document.createElement('div');
        div.id = 'action-menu-paste-item';
        div.innerHTML = `
            <div class="action-menu-item" onclick="closeActionMenuModal(); pasteClipboardHere();">
                <span class="material-symbols-rounded" style="color:var(--primary);">${clipboardItem.mode === 'cut' ? 'content_cut' : 'content_paste'}</span><span>${clipboardItem.mode === 'cut' ? 'Pindahkan' : 'Tempel'} "${escapeHtml(clipboardItem.label)}" di sini</span>
            </div>
            <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 6px 0;">`;
        container.insertBefore(div, container.firstChild);
    }
    document.getElementById('action-menu-modal').style.display = 'flex';
}
function closeActionMenuModal() { document.getElementById('action-menu-modal').style.display = 'none'; }

function mimeFromExt(ext) {
    const f = (ext || '').toLowerCase();
    if (['mp4', 'mov'].includes(f)) return 'video/mp4'; if (f === 'webm') return 'video/webm';
    if (f === 'mkv') return 'video/x-matroska'; if (['jpg', 'jpeg'].includes(f)) return 'image/jpeg';
    if (f === 'png') return 'image/png'; if (f === 'webp') return 'image/webp';
    if (f === 'gif') return 'image/gif'; if (f === 'svg') return 'image/svg+xml';
    if (f === 'mp3') return 'audio/mpeg'; if (f === 'wav') return 'audio/wav';
    if (f === 'ogg') return 'audio/ogg'; if (f === 'm4a') return 'audio/mp4';
    if (f === 'pdf') return 'application/pdf';
    return 'application/octet-stream';
}

const CORS_PROXY_BUILDERS = [
    { label: 'Worker 1', build: (url) => WORKER_POOL[0] + '/proxy?token=' + WORKER_PASSWORD + '&url=' + encodeURIComponent(url) },
    { label: 'Worker 2', build: (url) => WORKER_POOL[1] + '/proxy?token=' + WORKER_PASSWORD + '&url=' + encodeURIComponent(url) },
    { label: 'corsproxy.io', build: (url) => 'https://corsproxy.io/?url=' + encodeURIComponent(url) },
    { label: 'allorigins', build: (url) => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(url) }
];
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function fetchWithRetryRaw(url, { retries = 2, timeoutMs = 60000, onProgress, signal } = {}) {
    let lastErr;
    for (let attempt = 1; attempt <= retries; attempt++) {
        const controller = new AbortController();
        const combinedSignal = signal || controller.signal;
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const response = await fetch(url, { signal: combinedSignal });
            clearTimeout(timer);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const contentLength = response.headers.get('content-length');
            const total = contentLength ? parseInt(contentLength, 10) : 0;
            if (!response.body) { const blob = await response.blob(); if (onProgress) onProgress(100); return blob; }
            const reader = response.body.getReader();
            let receivedLength = 0; const chunks = [];
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                if (value) { chunks.push(value); receivedLength += value.length; if (onProgress && total > 0) onProgress(Math.round((receivedLength / total) * 100)); }
            }
            return new Blob(chunks);
        } catch (e) {
            clearTimeout(timer); lastErr = e;
            if (signal && signal.aborted) throw new Error("Dibatalkan oleh pengguna");
            if (attempt < retries) await sleep(800 * attempt);
        }
    }
    throw lastErr || new Error('Gagal memuat dari server.');
}

async function fetchBinaryWithFallback(url, onProgress, signal) {
    url = String(url).replace(/^(https?:\/\/[^\/]+)\/{2,}/, '$1/');
    if (STORE_URL && String(url).startsWith(STORE_URL.replace(/\/$/, '') + '/')) {
        return await fetchWithRetryRaw(url, { retries: 3, timeoutMs: 60000, onProgress, signal });
    }
    for (const proxy of CORS_PROXY_BUILDERS) {
        try { return await fetchWithRetryRaw(proxy.build(url), { retries: 1, timeoutMs: 30000, onProgress, signal }); } catch (e) { if (signal && signal.aborted) throw e; }
    }
    throw new Error('Semua jalur koneksi gagal.');
}

async function reconstructFileParts(chunksMeta, onOverallProgress, signal) {
    const parts = [];
    for (let i = 0; i < chunksMeta.length; i++) {
        if (signal && signal.aborted) throw new Error("Dibatalkan oleh pengguna");
        const chunk = chunksMeta[i];
        const pathBlob = await fetchBinaryWithFallback(`${STORE_URL}/tg/getFile?file_id=${chunk.telegramFileId}`, null, signal);
        const pathText = await pathBlob.text();
        const pathData = JSON.parse(pathText);
        if (!pathData.ok) throw new Error(`Gagal mengambil data.`);
        const fileUrl = `${STORE_URL}/tg/file/${pathData.result.file_path}`;
        const buf = await fetchBinaryWithFallback(fileUrl, (percent) => {
            if (onOverallProgress) { const overall = Math.round(((i * 100) + percent) / chunksMeta.length); onOverallProgress(overall, i + 1, chunksMeta.length); }
        }, signal);
        parts.push(buf);
    }
    return parts;
}

function callGasAPIOnce_(gasUrl, action, payload) {
    return new Promise((resolve) => {
        payload.action = action; payload.apiKey = GAS_API_KEY; pakaiToken_(payload);
        const callbackName = 'gas_callback_' + Math.round(100000 * Math.random());
        let isResolved = false;
        const timeoutId = setTimeout(() => {
            if (!isResolved) { isResolved = true; delete window[callbackName]; resolve({ success: false, message: "Koneksi terputus, server sedang sibuk. Coba lagi nanti.", networkError: true }); }
        }, 30000);
        window[callbackName] = function (data) { if (isResolved) return; isResolved = true; clearTimeout(timeoutId); delete window[callbackName]; segarkan_(action, data); resolve(data); };
        const script = document.createElement('script');
        script.src = `${gasUrl}?callback=${callbackName}&data=${encodeURIComponent(JSON.stringify(payload))}`;
        script.onerror = () => { if (isResolved) return; isResolved = true; clearTimeout(timeoutId); delete window[callbackName]; resolve({ success: false, message: "Koneksi server gagal. Coba lagi nanti.", networkError: true }); };
        document.body.appendChild(script);
    });
}

let gasAktif_ = { i: 0, t: 0 };
try { gasAktif_ = JSON.parse(localStorage.getItem('gwadeving_gas')) || gasAktif_; } catch (e) {}
function gasOrder_() {
    if (Date.now() - gasAktif_.t > 864e5) gasAktif_ = { i: 0, t: 0 };
    const n = gasAktif_.i % (APP_SCRIPT_URLS.length || 1);
    return APP_SCRIPT_URLS.slice(n).concat(APP_SCRIPT_URLS.slice(0, n)).slice(0, 4);
}
function gasGagal_(url) {
    const at = APP_SCRIPT_URLS.indexOf(url);
    if (!navigator.onLine || at !== gasAktif_.i % APP_SCRIPT_URLS.length) return;
    gasAktif_ = { i: (at + 1) % APP_SCRIPT_URLS.length, t: gasAktif_.t || Date.now() };
    try { localStorage.setItem('gwadeving_gas', JSON.stringify(gasAktif_)); } catch (e) {}
}
function baca_(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
function tulis_(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
const token_ = baca_('gwadeving_token', {});
function pakaiToken_(p) {
    const uid = p.oldOwnerId || p.ownerId || p.uid;
    if (uid && token_[uid]) p.token = token_[uid];
    if (p.viewerUid && token_[p.viewerUid]) p.vtoken = token_[p.viewerUid];
}
function segarkan_(action, res) {
    if (res && res.token && res.ownerId) { token_[res.ownerId] = res.token; tulis_('gwadeving_token', token_); }
    if (!['get_all_data', 'get_chunks', 'resolve_share', 'login', 'verify_account', 'search_users', 'get_share', 'get_share_viewers', 'get_shared_with_me'].includes(action)) versiLive_++;
}
let sharedKeSaya_ = [];
const gudang_ = {};
function tarik_(uid, share) {
    const nama = share ? 's:' + share + ':' + (uid || '') : 'u:' + uid;
    const g = gudang_[nama] || (gudang_[nama] = (!share && baca_('gwadeving_data_' + uid, null)) || { v: 0, rows: {} });
    if (g.proses) return g.proses;
    if (g.live === versiLive_ && Date.now() - g.t < (liveOk_ ? 1800000 : 10000)) return Promise.resolve(g);
    const live = versiLive_;
    g.proses = fetch(STORE_URL.replace(/\/$/, '') + '/sync', { method: 'POST', body: JSON.stringify({ s: share || '', tok: token_[uid] || '', since: g.v }) })
        .then(async r => {
            if (!r.ok) return null;
            const d = await r.json();
            if (d.reset) g.rows = {};
            d.del.forEach(k => delete g.rows[k]);
            d.up.forEach(([t, k, row]) => { g.rows[k] = [t, row]; });
            const berubah = d.v !== g.v;
            Object.assign(g, { v: d.v, live, t: Date.now() });
            if (d.owner) pantauAkun_(d.owner);
            if (!share && berubah) tulis_('gwadeving_data_' + uid, { v: g.v, rows: g.rows });
            return g;
        }).catch(() => null).finally(() => { delete g.proses; });
    return g.proses;
}
async function bacaWorker_(action, p) {
    if (!STORE_URL || !['read_db', 'get_all_data', 'get_chunks', 'get_shared_with_me', 'search_users'].includes(action) || p.shareId) return null;
    if (action === 'search_users') {
        try {
            const r = await fetch(STORE_URL.replace(/\/$/, '') + '/cari', { method: 'POST', body: JSON.stringify({ tok: token_[p.ownerId] || '', q: p.query }) });
            if (!r.ok) return null;
            const jd = await r.json();
            return (jd && Array.isArray(jd.results) && jd.results.length) ? { success: true, ...jd } : null;
        } catch (e) { return null; }
    }
    try {
        const uid = action === 'read_db' ? currentOwnerId : (p.ownerId || p.uid);
        if (uid) pantauAkun_(uid);
        const daftar = [];
        if (uid && token_[uid]) daftar.push(await tarik_(uid));
        if (action === 'read_db' && pendingShareCode) daftar.push(await tarik_(typeof sharedViewerUid !== 'undefined' ? sharedViewerUid : '', pendingShareCode));
        if (!daftar.length || daftar.includes(null)) return null;
        const semua = Object.assign({}, ...daftar.map(g => g.rows));
        const tabel = { DB_01: [], DB_02: [], DB_03: [], DB_05: [], DB_07: [] };
        Object.values(semua).forEach(([t, row]) => tabel[t].push(row.map(String)));
        const keSaya = tabel.DB_07.filter(r => r[0] === uid).map(r => ({ shareId: r[1], itemId: r[2], itemType: r[3], ownerId: r[4], ownerName: r[5], role: r[6], itemName: r[7], privacy: 'restricted' }));
        delete tabel.DB_07;
        if (action === 'read_db') sharedKeSaya_ = keSaya;
        if (action === 'get_shared_with_me') return { success: true, items: keSaya };
        if (action === 'read_db') return { success: true, data: tabel };
        const milik = (t, col) => tabel[t].filter(r => r[col] === p.ownerId);
        const file = r => ({ id: r[0], name: r[1], originalName: r[2], format: r[3], folder: r[4], size: Number(r[5]) || 0, thumbId: r[6], up: upOfRow_(r) });
        if (action === 'get_chunks') {
            const row = milik('DB_01', 8).concat(milik('DB_02', 9)).find(r => r[0] === p.fileId);
            return row ? { success: true, data: JSON.parse(row[7]) } : null;
        }
        return { success: true, data: {
            active: milik('DB_01', 8).map(file),
            trash: milik('DB_02', 9).map(r => ({ ...file(r), expire: r[8] })),
            folders: milik('DB_03', 1).map(r => ({ path: r[0], owner: p.ownerId, id: r[3], created: r[2] || '' }))
        } };
    } catch (e) { return null; }
}
let versiLive_ = 1, liveOk_ = false, jedaSambung_ = 2000, ws_ = null;
const akun_ = [], sudahSegar_ = {};
function pantauAkun_(uid) {
    if (akun_.includes(uid)) return;
    akun_.push(uid);
    if (akun_.length > 10) akun_.shift();
    sambungLive_();
}
function sambungLive_() {
    if (!STORE_URL || !akun_.length) return;
    if (ws_) { ws_.onclose = null; ws_.close(); }
    ws_ = new WebSocket(STORE_URL.replace(/\/$/, '').replace(/^http/, 'ws') + '/live?' + akun_.map(o => 'o=' + encodeURIComponent(o)).join('&'));
    ws_.onopen = () => { liveOk_ = true; pong_ = Date.now(); jedaSambung_ = 2000; versiLive_++; };
    ws_.onmessage = e => { pong_ = Date.now(); if (e.data !== 'pong') { versiLive_++; try { avatarSoon_(); } catch (x) {} } };
    ws_.onclose = () => {
        liveOk_ = false;
        setTimeout(sambungLive_, jedaSambung_ + Math.random() * 1000);
        jedaSambung_ = Math.min(jedaSambung_ * 2, 60000);
    };
}
let pong_ = 0;
setInterval(() => {
    if (!ws_ || ws_.readyState !== 1) return;
    if (Date.now() - pong_ > 150000) { liveOk_ = false; sambungLive_(); }
    else ws_.send('ping');
}, 60000);
function segeraSegar_() {
    versiLive_++;
    if (!ws_ || ws_.readyState > 1) { jedaSambung_ = 2000; sambungLive_(); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) segeraSegar_(); });
window.addEventListener('online', segeraSegar_);
window.addEventListener('pageshow', e => { if (e.persisted) segeraSegar_(); });
function perluSegar_(kunci) {
    if (document.hidden) return false;
    const x = sudahSegar_[kunci] || { v: 0, t: 0 };
    if (x.v === versiLive_ && Date.now() - x.t < (liveOk_ ? 1800000 : 10000)) return false;
    sudahSegar_[kunci] = { v: versiLive_, t: Date.now() };
    return true;
}
let sesiUlangProses_ = null;
function sesiUlang_(uid) {
    if (sesiUlangProses_) return sesiUlangProses_;
    sesiUlangProses_ = (async () => {
        try {
            const acc = (typeof accountsList !== 'undefined' ? accountsList : []).find(a => a.ownerId === uid);
            if (!acc || !acc.user || !acc.pass) return false;
            const r = await callGasAPIInner_('login', { username: acc.user, password: acc.pass, ownerId: acc.ownerId });
            return !!(r && r.success && token_[uid]);
        } catch (e) { return false; }
        finally { setTimeout(() => { sesiUlangProses_ = null; }, 1500); }
    })();
    return sesiUlangProses_;
}
async function denganSesi_(fn, action, payload, extra) {
    let res = await fn(action, payload, extra);
    if (!res || !res.perluLogin) return res;
    const uid = (payload && (payload.oldOwnerId || payload.ownerId || payload.uid)) || '';
    if (uid) { delete token_[uid]; tulis_('gwadeving_token', token_); }
    if (uid && await sesiUlang_(uid)) return await fn(action, payload, extra);
    res.message = 'Sesi login berakhir. Silakan login ulang.';
    showToast(res.message, true);
    const sibuk = (typeof activeUploadXhrs !== 'undefined' && activeUploadXhrs.size > 0);
    if (uid && uid === currentOwnerId && !sibuk) setTimeout(() => { if (uid === currentOwnerId) logoutCurrent(); }, 2500);
    return res;
}
async function callGasAPI(action, payload = {}) { return denganSesi_(callGasAPIInner_, action, payload); }
async function callGasAPIFetch(action, payload = {}) { return denganSesi_(callGasAPIFetchInner_, action, payload); }
async function saveMetadataViaForm(payload, action = "save_metadata") { return denganSesi_((a, p, x) => saveMetadataViaFormInner_(p, a), action, payload); }

async function callGasAPIInner_(action, payload = {}) {
    const cepat = await bacaWorker_(action, payload);
    if (cepat) return cepat;
    payload = { ...payload, reqId: payload.reqId || newReqId_() };
    let lastResult = { success: false, message: "Tidak ada endpoint GAS yang terpasang.", networkError: true };
    for (let round = 0; round < 3; round++) {
        for (const [i, gasUrl] of gasOrder_().entries()) {
            lastResult = await callGasAPIOnce_(gasUrl, action, { ...payload });
            if (!lastResult.networkError) return lastResult;
            gasGagal_(gasUrl);
            console.warn(`[Gwadeving] Endpoint GAS #${i + 1} gagal/limit, coba endpoint berikutnya...`);
        }
        if (round < 2) await sleep(600 * (round + 1));
    }
    return lastResult;
}

async function callGasAPIFetchOnce_(gasUrl, action, payload) {
    payload.action = action; payload.apiKey = GAS_API_KEY; pakaiToken_(payload);
    try {
        const res = await fetch(`${gasUrl}?data=${encodeURIComponent(JSON.stringify(payload))}`, { method: 'GET' });
        if (!res.ok) return { success: false, message: 'Gagal terhubung ke server.', networkError: true };
        const data = await res.json(); segarkan_(action, data); return data;
    } catch (e) {
        return { success: false, message: 'Koneksi terputus, coba lagi nanti.', networkError: true };
    }
}

async function callGasAPIFetchInner_(action, payload = {}) {
    const cepat = await bacaWorker_(action, payload);
    if (cepat) return cepat;
    payload = { ...payload, reqId: payload.reqId || newReqId_() };
    let lastResult = { success: false, message: "Tidak ada endpoint GAS yang terpasang.", networkError: true };
    for (let round = 0; round < 3; round++) {
        for (const [i, gasUrl] of gasOrder_().entries()) {
            lastResult = await callGasAPIFetchOnce_(gasUrl, action, { ...payload });
            if (!lastResult.networkError) return lastResult;
            gasGagal_(gasUrl);
            console.warn(`[Gwadeving] Endpoint GAS #${i + 1} gagal/limit, coba endpoint berikutnya...`);
        }
        if (round < 2) await sleep(600 * (round + 1));
    }
    return lastResult;
}

async function saveMetadataOnce_(gasUrl, action, payload) {
    payload.action = action; payload.apiKey = GAS_API_KEY; pakaiToken_(payload);
    try {
        const res = await fetch(gasUrl, { method: 'POST', body: new URLSearchParams({ payload: JSON.stringify(payload) }) });
        if (!res.ok) return { success: false, message: 'Gagal terhubung ke server.', networkError: true };
        const data = await res.json(); segarkan_(action, data); return data;
    } catch (e) {
        return { success: false, message: 'Koneksi terputus, coba lagi nanti.', networkError: true };
    }
}

async function saveMetadataViaFormInner_(payload, action = "save_metadata") {
    payload = { ...payload, reqId: payload.reqId || newReqId_() };
    let lastResult = { success: false, message: "Tidak ada endpoint GAS yang terpasang.", networkError: true };
    for (let round = 0; round < 3; round++) {
        for (const [i, gasUrl] of gasOrder_().entries()) {
            lastResult = await saveMetadataOnce_(gasUrl, action, { ...payload });
            if (!lastResult.networkError) return lastResult;
            gasGagal_(gasUrl);
            console.warn(`[Gwadeving] Endpoint GAS #${i + 1} gagal/limit saat simpan metadata, coba endpoint berikutnya...`);
        }
        if (round < 2) await sleep(600 * (round + 1));
    }
    return lastResult;
}

let tablesPending_ = null;
function loadTables_() {
    if (!tablesPending_) {
        tablesPending_ = callGasAPIFetch('read_db').finally(() => { setTimeout(() => { tablesPending_ = null; }, 0); });
    }
    return tablesPending_.then(res => {
        if (!res.success) throw new Error(res.message || 'Gagal membaca database');
        return res.data;
    });
}

async function fetchRawData_(retries = 3) {
    let lastErr;
    for (let i = 0; i < retries; i++) {
        try {
            const t = await loadTables_();
            const toFileRow = (r, cols) => { const c = r.slice(0, cols); c[5] = Number(c[5]) || 0; return c; };
            return {
                fileRows: (t.DB_01 || []).map(r => toFileRow(r, 9)),
                trashRows: (t.DB_02 || []).map(r => toFileRow(r, 10)),
                folderRows: t.DB_03 || [],
                sharesRows: t.DB_05 || []
            };
        } catch (e) { lastErr = e; if (i < retries - 1) await sleep(500 * (i + 1)); }
    }
    throw lastErr;
}

function buildStateArrayFromRaw(raw, ownerId) {
    const activeMap = new Map(), trashMap = new Map(), folderMap = new Map();
    const exactShareMap = new Map();

    if (raw.sharesRows) {
        raw.sharesRows.forEach(r => {
            if (String(r[3]) === String(ownerId) && shareRowMatchesFolder_(raw, r)) {
                exactShareMap.set(r[1] + '_' + r[2], { shareId: r[0], privacy: r[5], allowedUsers: r[6], linkRole: r[9] || 'view', isInherited: false });
            }
        });
    }

    function getEffectiveShare(itemId, itemFolder, isFile) {
        const exact = exactShareMap.get(itemId + '_' + (isFile ? 'file' : 'folder'));
        if (exact) return exact;

        let currentParent = isFile ? itemFolder : (itemId.lastIndexOf('/') !== -1 ? itemId.substring(0, itemId.lastIndexOf('/')) : null);

        while (currentParent && currentParent !== '#*null*#') {
            const parentShare = exactShareMap.get(currentParent + '_folder');
            if (parentShare) {
                return { shareId: parentShare.shareId, privacy: parentShare.privacy, allowedUsers: parentShare.allowedUsers, isInherited: true };
            }
            const lastSlash = currentParent.lastIndexOf('/');
            if (lastSlash === -1) break;
            currentParent = currentParent.substring(0, lastSlash);
        }
        return { shareId: null, privacy: 'private', allowedUsers: '[]', isInherited: false };
    }

    for (const row of raw.folderRows) {
        if (String(row[1]) === String(ownerId)) {
            const sInfo = getEffectiveShare(row[0], null, false);
            folderMap.set(row[0], { path: row[0], owner: row[1], id: row[3] || '', created: row[2] || '', shareInfo: sInfo });
        }
    }

    for (const row of raw.fileRows) {
        if (String(row[8]) === String(ownerId)) {
            const sInfo = getEffectiveShare(row[0], row[4], true);
            activeMap.set(row[0], { id: row[0], name: row[1], originalName: row[2], format: row[3], folder: row[4], size: row[5], thumbId: row[6], up: upOfRow_(row), shareInfo: sInfo });
        }
    }

    for (const row of raw.trashRows) {
        if (String(row[9]) === String(ownerId)) {
            trashMap.set(row[0], { id: row[0], name: row[1], originalName: row[2], format: row[3], folder: row[4], size: row[5], thumbId: row[6], expire: row[8] });
        }
    }
    return { active: Array.from(activeMap.values()), trash: Array.from(trashMap.values()), folders: Array.from(folderMap.values()) };
}

function resolveItemNameClient(fileRows, folderRows, itemId, itemType, ownerId) {
    if (itemType === 'file') {
        for (const row of fileRows) { if (row[0] === itemId && String(row[8]) === ownerId) return row[1]; }
        return null;
    }
    for (const row of folderRows) { if (row[0] === itemId && String(row[1]) === ownerId) return itemId.split('/').pop(); }
    for (const row of fileRows) { if (String(row[8]) === ownerId && row[4] && (row[4] === itemId || String(row[4]).indexOf(itemId + '/') === 0)) return itemId.split('/').pop(); }
    return null;
}

function buildSharedWithMeFromRaw(raw, uid) {
    if (STORE_URL) return sharedKeSaya_.filter(it => it.itemType === 'folder');
    const results = [];
    for (const row of raw.sharesRows) {
        if (row[5] !== 'restricted' || row[2] !== 'folder') continue;
        if (!shareRowMatchesFolder_(raw, row)) continue;
        let allowed = [];
        try { allowed = JSON.parse(row[6] || '[]'); } catch (e) { continue; }
        if (!allowed.some(u => u.uid === uid)) continue;
        const itemId = row[1], ownerId = String(row[3]);
        const itemName = resolveItemNameClient(raw.fileRows, raw.folderRows, itemId, 'folder', ownerId);
        if (itemName === null) continue;
        results.push({ shareId: row[0], itemType: 'folder', itemName: itemName, ownerName: row[4], ownerId: ownerId });
    }
    return results;
}

async function realtimePollTick() {
    if (!currentOwnerId || realtimePollBusy) return;
    realtimePollBusy = true;
    try {
        if (isInWriteCooldown(currentOwnerId) || !perluSegar_('utama:' + currentOwnerId)) { realtimePollBusy = false; return; }

        const raw = await fetchRawData_();

        const data = buildStateArrayFromRaw(raw, currentOwnerId);
        const sig = JSON.stringify(data);
        if (sig !== lastDataSignature) {
            lastDataSignature = sig; stateArray = data;
            isOwnRealtimeRefresh = true;
            renderUI();
            refreshOpenPreviewMetaIfNeeded();
        }

        const shared = buildSharedWithMeFromRaw(raw, currentOwnerId);
        const sig2 = JSON.stringify(shared);
        if (sig2 !== lastSharedSignature) {
            lastSharedSignature = sig2; sharedWithMeItems = shared;
            if (currentTab === 'shared') renderSharedWithMeMain(document.getElementById('search-input') ? document.getElementById('search-input').value : '');
        }
    } catch (e) {
    } finally { realtimePollBusy = false; }
}
function startRealtimePolling() { stopRealtimePolling(); realtimePollTimer = setInterval(realtimePollTick, REALTIME_POLL_MS); }
function stopRealtimePolling() { if (realtimePollTimer) { clearInterval(realtimePollTimer); realtimePollTimer = null; } }

function refreshOpenPreviewMetaIfNeeded() {
    const modal = document.getElementById('preview-modal');
    if (!modal || modal.style.display === 'none') return;
    if (currentPreviewIndex < 0 || !previewQueue[currentPreviewIndex]) return;
    const openedId = previewQueue[currentPreviewIndex].id;
    const source = currentTab === 'trash' ? (stateArray.trash || []) : (stateArray.active || []);
    const fresh = source.find(f => f.id === openedId);
    if (!fresh) {
        closePreviewModal();
        showToast("Berkas yang sedang dibuka sudah tidak ada lagi di sini.", true);
        return;
    }
    previewQueue[currentPreviewIndex] = fresh;
    let displayName = fresh.name;
    const ext = (fresh.format || '').toLowerCase();
    if (ext && !displayName.toLowerCase().endsWith('.' + ext)) displayName += '.' + ext;
    const titleEl = document.getElementById('preview-filename');
    if (titleEl && titleEl.title !== displayName) setNameExt_(titleEl, fresh.name, ext);
    let fText = fresh.folder && fresh.folder !== "#*null*#" ? `Folder: ${fresh.folder.split('/').pop()}` : 'Beranda';
    if (currentTab === 'trash') fText = 'Di Dalam Sampah';
    const folderInfoEl = document.getElementById('preview-folder-info');
    if (folderInfoEl) folderInfoEl.innerHTML = `<span class="material-symbols-rounded" style="font-size: 14px;">${currentTab === 'trash' ? 'delete' : 'folder'}</span> ${escapeHtml(fText)}`;
}

function formatBytes(bytes) {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024, dm = 2, sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function getFileIcon(format) {
    const ext = (format || '').toLowerCase();
    if (ext === 'sys_folder') return 'folder';
    if (ext === 'gwn') return 'view_module';
    if (['mp4', 'mkv', 'webm', 'mov'].includes(ext)) return 'movie';
    if (['jpg', 'png', 'jpeg', 'webp', 'gif', 'svg', 'cr2', 'nef', 'arw', 'dng', 'raw', 'rw2', 'orf', 'pef', 'srw'].includes(ext)) return 'image';
    if (['mp3', 'wav', 'ogg', 'm4a'].includes(ext)) return 'audiotrack';
    if (['pdf'].includes(ext)) return 'picture_as_pdf';
    if (['xlsx', 'xls', 'csv'].includes(ext)) return 'table_view';
    if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return 'folder_zip';
    if (['html', 'css', 'js', 'json', 'xml', 'txt', 'py', 'md', 'php', 'sql', 'sh', 'bat', 'env', 'log', 'ini', 'conf', 'yaml', 'yml', 'c', 'cpp', 'h', 'hpp', 'java', 'rb', 'go', 'rs', 'ts', 'jsx', 'tsx', 'vue'].includes(ext)) return 'code';
    return 'draft';
}

function isInsideTrashedFolder(path, trashedFolderPaths) {
    if (!path) return false;
    if (trashedFolderPaths.has(path)) return true;
    let parts = path.split('/');
    let accum = '';
    for (let i=0; i<parts.length; i++) {
        accum = accum ? accum + '/' + parts[i] : parts[i];
        if (trashedFolderPaths.has(accum)) return true;
    }
    return false;
}

let autoPurgeBusy = false;
const autoPurgeCheckedOwners = new Set();
function getExpiredTrashCount_() {
    const now = serverNow_();
    return ((stateArray && stateArray.trash) || []).filter(t => { const ms = Date.parse(t.expire); return !isNaN(ms) && ms <= now; }).length;
}
async function autoPurgeExpiredTrash_(force) {
    const owner = currentOwnerId;
    if (!owner || autoPurgeBusy) return;
    if (!force && autoPurgeCheckedOwners.has(owner)) return;
    if (getExpiredTrashCount_() === 0) { autoPurgeCheckedOwners.add(owner); return; }
    autoPurgeBusy = true;
    try {
        const res = await callGasAPI('purge_expired_trash', { ownerId: owner });
        if (!res || !res.success) return;
        autoPurgeCheckedOwners.add(owner);
        if (owner !== currentOwnerId) return;
        if (res.purged > 0) {
            markRecentWrite(owner);
            const fresh = await callGasAPI('get_all_data', { ownerId: owner });
            if (fresh && fresh.success && fresh.data && owner === currentOwnerId) {
                stateArray = fresh.data;
                if (!stateArray.active) stateArray.active = []; if (!stateArray.trash) stateArray.trash = []; if (!stateArray.folders) stateArray.folders = [];
                lastDataSignature = JSON.stringify(stateArray);
                renderUI();
            }
            showToast(`${res.purged} item di Sampah sudah lewat 30 hari dan dihapus permanen.`, false);
        }
    } finally { autoPurgeBusy = false; }
}

let autoPurgeLastTick_ = 0;
document.addEventListener('visibilitychange', () => {
    if (document.hidden || !currentOwnerId) return;
    if (Date.now() - autoPurgeLastTick_ < 3600000) return;
    autoPurgeLastTick_ = Date.now();
    autoPurgeExpiredTrash_(true);
});

async function syncData() {
    try { return await syncDataInner_(); } finally { autoPurgeExpiredTrash_(false); }
}
async function syncDataInner_() {
    try {
        if (isInWriteCooldown(currentOwnerId)) throw new Error('write_cooldown_skip');
        const raw = await fetchRawData_();
        const data = buildStateArrayFromRaw(raw, currentOwnerId);
        lastDataSignature = JSON.stringify(data);
        stateArray = data;
        renderUI();
    } catch (e) {
        const res = await callGasAPI('get_all_data', { ownerId: currentOwnerId });
        if (res && res.success) {
            stateArray = res.data || { active: [], trash: [], folders: [] };
            if (!stateArray.active) stateArray.active = []; if (!stateArray.trash) stateArray.trash = []; if (!stateArray.folders) stateArray.folders = [];
            lastDataSignature = JSON.stringify(stateArray);
            renderUI();
        } else {
            if (res && res.networkError) { showToast("Gagal menyinkronkan data: server sedang sibuk. Coba lagi nanti.", true); return; }
            showToast((res && res.message) || "Gagal menyinkronkan data.", true);
            if (res && res.message && res.message.includes("Sesi tidak valid")) setTimeout(logoutCurrent, 2000);
        }
    }
}

function switchTab(tab) {
    if (tab === 'trash') autoPurgeExpiredTrash_(true);
    currentTab = tab; currentPath = ''; clearSelection();
    document.getElementById('search-input').value = '';
    ['home', 'files', 'folders', 'trash', 'shared'].forEach(t => {
        const sb = document.getElementById('nav-' + t); if (sb) sb.className = t === tab ? 'nav-item active' : 'nav-item';
        const bn = document.getElementById('bnav-' + t); if (bn) bn.className = t === tab ? 'bottom-nav-item active' : 'bottom-nav-item';
    });
    document.getElementById('app-sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.remove('open');
    renderUI();
}
function navigateToFolder(path) {
    currentTab = 'home'; currentPath = path; clearSelection();
    document.getElementById('search-input').value = '';
    ['home', 'files', 'folders', 'trash', 'shared'].forEach(t => {
        const sb = document.getElementById('nav-' + t); if (sb) sb.className = t === 'home' ? 'nav-item active' : 'nav-item';
        const bn = document.getElementById('bnav-' + t); if (bn) bn.className = t === 'home' ? 'bottom-nav-item active' : 'bottom-nav-item';
    });
    document.getElementById('app-sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.remove('open');
    renderUI();
}

// ===== Dropdown posisi folder (menjorok ke dalam, bisa di-scroll & di-grab) =====
(function injectFolderTreeStyles_() {
    const st = document.createElement('style');
    st.textContent = `
        .crumb-dd { display:inline-flex; align-items:center; gap:6px; padding:6px 10px; border:1px solid var(--border-color); border-radius:10px; cursor:pointer; font-size:13px; color:var(--text-primary); max-width:100%; }
        .crumb-dd, .crumb-dd span, .crumb-dd b { text-decoration:none !important; }
        .crumb-dd b { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:46vw; display:inline-block; vertical-align:bottom; }
        #folder-tree-pop { position:fixed; z-index:9992; background:var(--bg-main, #fff); border:1px solid var(--border-color); border-radius:14px; box-shadow:var(--shadow-card, 0 6px 24px rgba(0,0,0,.18)); overflow:auto; overscroll-behavior:contain; -webkit-overflow-scrolling:touch; touch-action:pan-x pan-y; cursor:grab; user-select:none; -webkit-user-select:none; scrollbar-width:none; padding:6px; }
        #folder-tree-pop::-webkit-scrollbar { display:none; }
        #folder-tree-pop.grabbing { cursor:grabbing; }
        #folder-tree-pop .ft-row { display:flex; align-items:center; gap:6px; padding:9px 10px; border-radius:10px; font-size:13.5px; white-space:nowrap; min-width:max-content; color:var(--text-primary); }
        #folder-tree-pop .ft-row:hover { background:var(--surface-subtle, rgba(0,0,0,.05)); }
        #folder-tree-pop .ft-row.cur { background:var(--primary-light, rgba(0,0,0,.06)); font-weight:800; color:var(--primary); }
        #folder-tree-pop .ft-row.kid { color:var(--text-muted); }
        .ft-arrow .material-symbols-rounded { transition: transform .2s; }
        .ft-arrow.open .material-symbols-rounded { transform: rotate(90deg); }
        #folder-tree-pop .ft-badge { font-size:11px; font-weight:700; padding:2px 8px; border-radius:999px; background:var(--primary); color:#fff; margin-left:6px; }
    `;
    document.head.appendChild(st);
})();
function closeFolderTree_() {
    const p = document.getElementById('folder-tree-pop'); if (p) { if (p._cleanup) p._cleanup(); p.remove(); }
    document.removeEventListener('pointerdown', _ftOutside_, true);
    document.removeEventListener('keydown', _ftEsc_, true);
}
function _ftOutside_(e) { const p = document.getElementById('folder-tree-pop'); if (p && !p.contains(e.target) && !e.target.closest('.crumb-dd')) closeFolderTree_(); }
function _ftEsc_(e) { if (e.key === 'Escape') closeFolderTree_(); }
const folderTreeOpen_ = new Set();
function showTreePopup_(btn, rows) {
    const pad = d => 10 + Math.min(d, 6) * 18;
    const html = rows.map((r, i) => `<div class="ft-row ${r.cur ? 'cur' : ''} ${r.kid ? 'kid' : ''}" data-i="${i}" style="padding-left:${pad(r.depth)}px; cursor:${r.go ? 'pointer' : 'default'}; ${r.disabled ? 'opacity:.5;' : ''}">${r.depth > 0 ? '<span class="material-symbols-rounded" style="font-size:16px; opacity:.55;">subdirectory_arrow_right</span>' : ''}<span class="material-symbols-rounded" style="font-size:20px;">${r.icon}</span><span>${escapeHtml(r.label)}</span>${r.cur ? '<span class="ft-badge">Kamu di sini</span>' : ''}</div>`).join('');
    const r0 = btn.getBoundingClientRect();
    const pop = document.createElement('div'); pop.id = 'folder-tree-pop'; pop.innerHTML = html;
    const left = Math.max(8, Math.min(r0.left, window.innerWidth - 8 - 120));
    pop.style.left = left + 'px'; pop.style.top = (r0.bottom + 6) + 'px';
    pop.style.width = Math.min(340, window.innerWidth - left - 8) + 'px';
    pop.style.maxHeight = Math.max(160, Math.min(window.innerHeight * 0.55, window.innerHeight - r0.bottom - 16)) + 'px';
    document.body.appendChild(pop);
    let drag = null, moved = false;
    pop.addEventListener('pointerdown', e => {
        if (e.pointerType === 'touch') return;
        drag = { x: e.clientX, y: e.clientY, sl: pop.scrollLeft, st: pop.scrollTop }; moved = false;
    });
    const mv = e => {
        if (!drag) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!moved && Math.abs(dx) + Math.abs(dy) > 5) { moved = true; pop.classList.add('grabbing'); }
        if (moved) { pop.scrollLeft = drag.sl - dx; pop.scrollTop = drag.st - dy; }
    };
    const up = () => { drag = null; pop.classList.remove('grabbing'); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    pop._cleanup = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    pop.addEventListener('click', e => {
        if (moved) { moved = false; return; }
        const rw = e.target.closest('.ft-row'); if (!rw) return;
        const r = rows[Number(rw.getAttribute('data-i'))];
        if (!r || !r.go) return;
        closeFolderTree_(); r.go();
    });
    document.addEventListener('pointerdown', _ftOutside_, true);
    document.addEventListener('keydown', _ftEsc_, true);
}
function toggleFolderTree_(ev) {
    if (ev) ev.stopPropagation();
    if (document.getElementById('folder-tree-pop')) { closeFolderTree_(); return; }
    const btn = ev && ev.currentTarget ? ev.currentTarget : document.querySelector('.crumb-dd');
    if (!btn) return;
    const segs = currentPath ? currentPath.split('/') : [];
    const go = p => () => { if (p !== currentPath) navigateToFolder(p); };
    const rows = [{ depth: 0, icon: 'home', label: 'Beranda', cur: segs.length === 0, go: go('') }];
    let built = '';
    segs.forEach((seg, i) => {
        built = built ? built + '/' + seg : seg;
        const isCur = i === segs.length - 1;
        rows.push({ depth: i + 1, icon: isCur ? 'folder_open' : 'folder', label: seg, cur: isCur, go: go(built) });
    });
    const kids = new Set();
    getAllFolderPaths().forEach(fp => {
        if (currentPath ? fp.startsWith(currentPath + '/') : true) {
            const rel = currentPath ? fp.substring(currentPath.length + 1) : fp;
            const first = rel.split('/')[0];
            if (first) kids.add(currentPath ? currentPath + '/' + first : first);
        }
    });
    Array.from(kids).sort((x, y) => x.localeCompare(y)).forEach(k => rows.push({ depth: segs.length + 1, icon: 'folder', label: k.split('/').pop(), kid: true, go: go(k) }));
    showTreePopup_(btn, rows);
}
function toggleSharedTree_(ev) {
    if (ev) ev.stopPropagation();
    if (document.getElementById('folder-tree-pop')) { closeFolderTree_(); return; }
    const btn = ev && ev.currentTarget ? ev.currentTarget : document.querySelector('#shared-breadcrumb .crumb-dd');
    if (!btn) return;
    const curParts = (sharedCurrentPath || '').split('/').filter(Boolean);
    const rootPartsCount = Math.max(curParts.length - sharedPathSegments.length, 0);
    const rows = [];
    curParts.forEach((seg, idx) => {
        const isLast = idx === curParts.length - 1;
        const can = !isLast && idx >= rootPartsCount - 1;
        rows.push({ depth: idx, icon: isLast ? 'folder_open' : 'folder', label: seg, cur: isLast, disabled: !isLast && !can, go: can ? () => jumpSharedBreadcrumb(idx - rootPartsCount) : null });
    });
    ((sharedContentsCache && sharedContentsCache.subfolders) || []).forEach(sf => {
        const n = sf.split('/').pop();
        rows.push({ depth: curParts.length, icon: 'folder', label: n, kid: true, go: () => enterSharedSubfolder(n) });
    });
    showTreePopup_(btn, rows);
}

function getAllFolderPaths() {
    const folders = new Set();
    if (stateArray.folders) {
        stateArray.folders.forEach(f => {
            if (f.path && f.owner === currentOwnerId) {
                folders.add(f.path);
                let parts = f.path.split('/'); let accum = '';
                for (let i = 0; i < parts.length - 1; i++) { accum = accum ? accum + '/' + parts[i] : parts[i]; folders.add(accum); }
            }
        });
    }
    return Array.from(folders).sort();
}

function getDirectSubFoldersAndFiles() {
    const allFolders = getAllFolderPaths(); const subFolders = new Set();
    allFolders.forEach(folder => {
        if (currentPath === '') { let firstSegment = folder.split('/')[0]; if (firstSegment) subFolders.add(firstSegment); }
        else {
            if (folder.startsWith(currentPath + '/')) {
                let relative = folder.substring(currentPath.length + 1);
                let nextSegment = relative.split('/')[0];
                if (nextSegment) subFolders.add(currentPath + '/' + nextSegment);
            }
        }
    });
    return Array.from(subFolders);
}

function getFolderStats(folderPath) {
    let count = 0, size = 0, subfCount = 0;
    if (stateArray.active) stateArray.active.forEach(f => { if (f.folder === folderPath || (f.folder && f.folder.startsWith(folderPath + '/'))) { count++; size += parseInt(f.size) || 0; } });
    getAllFolderPaths().forEach(f => { if (f.startsWith(folderPath + '/') && f !== folderPath) subfCount++; });
    return { files: count, subfolders: subfCount, size: size };
}

const RENDER_BATCH_SIZE = 60;
function renderInBatches_(container, items, buildItemFn, emptyHTML, minInitialCount) {
    if (container.__batchObserver) { container.__batchObserver.disconnect(); container.__batchObserver = null; }
    container.innerHTML = '';
    if (!items || items.length === 0) {
        if (emptyHTML) container.innerHTML = emptyHTML;
        return;
    }
    let renderedCount = 0;
    const sentinel = document.createElement('div');
    sentinel.style.cssText = 'grid-column:1/-1; height:1px;';
    // kalau ada item tertentu yang WAJIB langsung ada di DOM (mis. mau
    // di-scroll+highlight setelah render), batch PERTAMA dilebarkan sampai
    // minimal mencakup index item itu -- sisanya tetap lanjut per-batch
    // seperti biasa begitu user scroll, jadi list ratusan ribu item tetap
    // gak dirender sekaligus semuanya.
    const firstBatchSize = Math.max(RENDER_BATCH_SIZE, minInitialCount || 0);

    function renderNextBatch(batchSize) {
        const end = Math.min(renderedCount + (batchSize || RENDER_BATCH_SIZE), items.length);
        const frag = document.createDocumentFragment();
        for (let i = renderedCount; i < end; i++) {
            const node = buildItemFn(items[i]);
            if (node) frag.appendChild(node);
        }
        renderedCount = end;
        if (sentinel.parentNode) container.insertBefore(frag, sentinel);
        else container.appendChild(frag);
        if (renderedCount >= items.length) {
            sentinel.remove();
            if (container.__batchObserver) { container.__batchObserver.disconnect(); container.__batchObserver = null; }
        }
    }

    renderNextBatch(firstBatchSize);
    if (renderedCount < items.length) {
        container.appendChild(sentinel);
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) renderNextBatch(RENDER_BATCH_SIZE);
        }, { root: null, rootMargin: '600px' });
        observer.observe(sentinel);
        container.__batchObserver = observer;
    }
}

function upOfRow_(r) { const m = String(r && r[7] || '').match(/"up":"([^"]+)"/); return m ? m[1] : ''; }
function renderUI() {
    try { applyHeaderAvatar_(); } catch (e) {}
    const titleEl = document.getElementById('view-title');
    const breadcrumbEl = document.getElementById('breadcrumb-nav');
    const searchInput = document.getElementById('search-input');
    const q = searchInput ? searchInput.value : '';

    const ownFolderList = document.getElementById('folder-list');
    const ownFileList = document.getElementById('file-list');
    if (isOwnRealtimeRefresh) { if (ownFolderList) ownFolderList.classList.add('no-entrance-anim'); if (ownFileList) ownFileList.classList.add('no-entrance-anim'); }
    else { if (ownFolderList) ownFolderList.classList.remove('no-entrance-anim'); if (ownFileList) ownFileList.classList.remove('no-entrance-anim'); }
    isOwnRealtimeRefresh = false;

    if (currentTab === 'trash') {
        titleEl.innerText = "Sampah"; breadcrumbEl.innerHTML = "";
        document.getElementById('folder-container-wrapper').style.display = 'none';
        document.getElementById('files-section-title').innerText = 'Berkas di Sampah';
        renderFiles(q, 'trash');
    } else if (currentTab === 'files') {
        titleEl.innerText = "Berkas"; breadcrumbEl.innerHTML = "";
        document.getElementById('folder-container-wrapper').style.display = 'none';
        document.getElementById('files-section-title').innerText = 'Semua Berkas';
        renderFiles(q, 'allFiles');
    } else if (currentTab === 'folders') {
        titleEl.innerText = "Folder"; breadcrumbEl.innerHTML = "";
        document.getElementById('files-section-title').innerText = '';
        renderFolderTabOnly(q);
    } else if (currentTab === 'shared') {
        titleEl.innerText = "Dibagikan"; breadcrumbEl.innerHTML = "";
        document.getElementById('files-section-title').innerText = '';
    } else {
        if (currentPath === '') { titleEl.innerText = "Beranda"; breadcrumbEl.innerHTML = ""; }
        else {
            let segments = currentPath.split('/');
            titleEl.innerText = segments[segments.length - 1];
            titleEl.title = segments[segments.length - 1];
            const crumbHTML = `<span class="crumb-dd" onclick="toggleFolderTree_(event)"><span class="material-symbols-rounded" style="font-size:18px;">folder_open</span><span>Di dalam: <b>${escapeHtml(segments[segments.length - 1])}</b></span><span class="material-symbols-rounded" style="font-size:20px;">expand_more</span></span>`;
            breadcrumbEl.innerHTML = crumbHTML;
        }
        document.getElementById('files-section-title').innerText = 'Berkas';
        renderFoldersAndFiles(q);
    }
    if (currentTab === 'shared') renderSharedWithMeMain(q);
    updateSelectionToolbar();
    updateFabForPaste();
    try { vmApplyHome_(); vmEnsureOwner_(); } catch (e) {}
}

function renderFoldersAndFiles(filterText = '') {
    const folderList = document.getElementById('folder-list');
    let subFolders = getDirectSubFoldersAndFiles();

    if (filterText) subFolders = subFolders.filter(fp => fp.split('/').pop().toLowerCase().includes(filterText.toLowerCase()));
    subFolders = vmSortFolders_(subFolders.slice(), false);

    if (subFolders.length === 0) { document.getElementById('folder-container-wrapper').style.display = 'none'; folderList.innerHTML = ''; }
    else {
        document.getElementById('folder-container-wrapper').style.display = 'block';
        document.getElementById('folder-section-label').innerText = 'Folder';
        renderInBatches_(folderList, subFolders, buildFolderCard_, null);
    }
    renderFiles(filterText, 'home');
}

function buildFolderCard_(fullFolderPath) {
    let displayName = fullFolderPath.split('/').pop();
    const stats = getFolderStats(fullFolderPath);
    let metaText = `${stats.files} file`;
    if (stats.size > 0) metaText += ` • ${formatBytes(stats.size)}`;

    const folderObj = stateArray.folders.find(f => f.path === fullFolderPath);
    const isShared = folderObj && folderObj.shareInfo && folderObj.shareInfo.privacy !== 'private';
    const folderIcon = isShared ? 'folder_shared' : 'folder';

    let shareBadgeHTML = '';
    if (isShared) {
        if (folderObj.shareInfo.privacy === 'link') {
            shareBadgeHTML = `<div style="font-size:11px; color:var(--primary); font-weight:700; margin-top:4px; display:flex; align-items:center; gap:4px;"><span class="material-symbols-rounded" style="font-size:14px;">public</span> Publik</div>`;
        } else if (folderObj.shareInfo.privacy === 'restricted') {
            let count = 0;
            try { count = JSON.parse(folderObj.shareInfo.allowedUsers).length; } catch(e){}
            shareBadgeHTML = `<div style="font-size:11px; color:var(--primary); font-weight:700; margin-top:4px; display:flex; align-items:center; gap:4px;"><span class="material-symbols-rounded" style="font-size:14px;">group</span> Shared to ${count} orang</div>`;
        }
    }

    const card = document.createElement('div'); card.className = `folder-card ${selectedFolderPaths.has(fullFolderPath) ? 'selected' : ''} ${isSelectingMode ? 'selecting' : ''}`;
    const safeAttrPath = jsStr(fullFolderPath);
    card.innerHTML = `
        <input type="checkbox" class="folder-checkbox" ${selectedFolderPaths.has(fullFolderPath) ? 'checked' : ''} onchange="toggleSelectFolder('${safeAttrPath}', this)">
        <div class="folder-icon-box"><span class="material-symbols-rounded">${folderIcon}</span></div>
        <div class="folder-info">
            <span class="folder-name" title="${escapeHtml(displayName)}">${escapeHtml(displayName)}</span>
            <span class="folder-meta">${metaText}</span>
            ${shareBadgeHTML}
        </div>
        <button class="icon-btn" style="padding:4px; margin-right:-4px;" onclick="openFolderOptions(event, '${safeAttrPath}')"><span class="material-symbols-rounded" style="font-size:22px;">more_vert</span></button>
    `;
    attachLongPressHandlers(card, () => { suppressNextClick=true; isSelectingMode=true; const chk=card.querySelector('.folder-checkbox'); chk.checked=!selectedFolderPaths.has(fullFolderPath); toggleSelectFolder(fullFolderPath,chk); }, (e) => { if(e.target.closest('button')||e.target.closest('input')) return; if(isSelectingMode){const chk=card.querySelector('.folder-checkbox');chk.checked=!chk.checked;toggleSelectFolder(fullFolderPath,chk);} else navigateToFolder(fullFolderPath); });
    return card;
}

function renderFolderTabOnly(filterText = '') {
    document.getElementById('folder-container-wrapper').style.display = 'block';
    document.getElementById('folder-section-label').innerText = 'Semua Folder';
    document.getElementById('file-list').innerHTML = '';
    document.getElementById('select-all-container').style.display = 'none';
    const folderList = document.getElementById('folder-list');
    let all = getAllFolderPaths();
    if (filterText) all = all.filter(fp => fp.toLowerCase().includes(filterText.toLowerCase()));
    all.sort((x, y) => { const a = x.split('/'), b = y.split('/'); for (let i = 0; i < Math.min(a.length, b.length); i++) { const c = a[i].localeCompare(b[i]); if (c) return c; } return a.length - b.length; });
    const filtering = !!filterText;
    const roots = filtering ? Array.from(new Set(all.map(p => p.split('/')[0]))) : all.filter(p => p.indexOf('/') === -1);
    const isVisible_ = p => { const parts = p.split('/'); let acc = ''; for (let i = 0; i < parts.length - 1; i++) { acc = acc ? acc + '/' + parts[i] : parts[i]; if (!folderTreeOpen_.has(acc)) return false; } return true; };
    const rowFor_ = (fullFolderPath, repaint) => {
        const stats = getFolderStats(fullFolderPath);
        const depth_ = fullFolderPath.split('/').length - 1;
        let metaText = `${stats.files} file`; if (stats.size > 0) metaText += ` • ${formatBytes(stats.size)}`;
        const hasKids = !filtering && all.some(x => x.startsWith(fullFolderPath + '/'));
        const open = folderTreeOpen_.has(fullFolderPath);
        const wrap = document.createElement('div');
        wrap.style.paddingLeft = (Math.min(depth_, 4) * 14) + 'px';
        const card = document.createElement('div'); card.className = 'folder-card';
        card.onclick = (e) => { if (!e.target.closest('button')) navigateToFolder(fullFolderPath); };
        const safeAttrPath = jsStr(fullFolderPath);
        const arrow = hasKids
            ? `<button class="icon-btn ft-arrow ${open ? 'open' : ''}" data-arrow="1" title="${open ? 'Tutup' : 'Buka'}" style="padding:2px; flex-shrink:0;"><span class="material-symbols-rounded" style="font-size:24px;">chevron_right</span></button>`
            : `<span style="width:28px; flex-shrink:0;"></span>`;
        const inside = depth_ > 0 ? `<span class="material-symbols-rounded" style="font-size:18px; color:var(--text-muted); flex-shrink:0;">subdirectory_arrow_right</span>` : '';
        card.innerHTML = `
            ${arrow}${inside}
            <div class="folder-icon-box"><span class="material-symbols-rounded">${hasKids && open ? 'folder_open' : 'folder'}</span></div>
            <div class="folder-info"><span class="folder-name" title="${escapeHtml(fullFolderPath)}">${escapeHtml(fullFolderPath.split('/').pop())}</span><span class="folder-meta">${metaText}</span></div>
            <button class="icon-btn" style="padding:4px; margin-right:-4px;" onclick="openFolderOptions(event, '${safeAttrPath}')"><span class="material-symbols-rounded" style="font-size:22px;">more_vert</span></button>
        `;
        const ab = card.querySelector('[data-arrow]');
        if (ab) ab.onclick = (e) => { e.stopPropagation(); if (open) folderTreeOpen_.delete(fullFolderPath); else folderTreeOpen_.add(fullFolderPath); repaint(); };
        wrap.appendChild(card);
        return wrap;
    };
    renderInBatches_(folderList, roots, (root) => {
        const group = document.createElement('div'); group.className = 'ft-group'; group.style.gridColumn = '1 / -1';
        const paint = () => {
            group.innerHTML = '';
            all.filter(p => p === root || p.startsWith(root + '/')).filter(p => filtering || isVisible_(p))
                .forEach(p => group.appendChild(rowFor_(p, paint)));
        };
        paint();
        return group;
    }, `<div class="vm-empty" style="grid-column:1/-1; text-align:center; padding:60px 20px; color:var(--text-muted); font-size:14px;">Belum ada folder.</div>`);
}

let _filterT_ = null;
function filterFiles() { clearTimeout(_filterT_); _filterT_ = setTimeout(renderUI, 300); }

function renderFiles(filterText = '', mode = 'home') {
    const list = document.getElementById('file-list');
    let data;

    if (mode === 'trash') {
        const trashedFolderPaths = new Set((stateArray.trash || []).filter(f => f.format === 'sys_folder').map(f => f.id));
        data = (stateArray.trash || []).filter(f => {
            return !isInsideTrashedFolder(f.folder, trashedFolderPaths);
        });
    } else if (mode === 'allFiles') {
        data = stateArray.active || [];
    } else {
        data = (stateArray.active || []).filter(f => (f.folder && f.folder !== "#*null*#" ? f.folder : '') === currentPath);
    }

    data = Array.from(new Map(data.map(f => [String(f.id), f])).values());
    if (filterText) data = data.filter(f => f.name.toLowerCase().includes(filterText.toLowerCase()));
    if (mode === 'home') data = vmSortFiles_(data.slice());

    const selectAllCbContainer = document.getElementById('select-all-container');
    const selectAllCb = document.getElementById('select-all-cb');
    if (mode !== 'folders' && data.length > 0) {
        selectAllCbContainer.style.display = selectedFileIds.size > 0 ? 'flex' : 'none';
        if (selectedFileIds.size > 0) selectAllCb.checked = data.every(f => selectedFileIds.has(f.id));
    } else { selectAllCbContainer.style.display = 'none'; }

    let targetIdx = -1;
    if (pendingHighlightFileId) targetIdx = data.findIndex(f => String(f.id) === String(pendingHighlightFileId));

    renderInBatches_(list, data, buildFileCard_, `<div class="vm-empty" style="grid-column: 1/-1; text-align:center; padding: 60px 20px; color: var(--text-muted); font-size:14px;">Belum ada berkas di sini.</div>`, targetIdx >= 0 ? targetIdx + 1 : 0);

    if (targetIdx >= 0) {
        const targetId = pendingHighlightFileId;
        pendingHighlightFileId = null;
        requestAnimationFrame(() => requestAnimationFrame(() => scrollToAndHighlightFile(targetId)));
    } else if (pendingHighlightFileId && !filterText) {
        pendingHighlightFileId = null;
    }
}

function scrollToAndHighlightFile(fileId) {
    const el = document.getElementById('filecard-' + fileId);
    if (!el) return;
    // jangan pakai scrollIntoView -- di HP ia ikut menggeser viewport/dokumen
    // sehingga header (navbar) terdorong keluar layar. Scroll HANYA kontainer <main>.
    const mainEl = document.querySelector('main');
    if (mainEl) {
        const mr = mainEl.getBoundingClientRect(), er = el.getBoundingClientRect();
        mainEl.scrollTo({ top: mainEl.scrollTop + (er.top - mr.top) - (mr.height - er.height) / 2, behavior: 'smooth' });
    }
    window.scrollTo(0, 0); document.documentElement.scrollTop = 0; document.body.scrollTop = 0;
    el.classList.add('file-card-highlight-flash');
    setTimeout(() => { el.classList.remove('file-card-highlight-flash'); }, 3700);
}

function goToFileAndHighlight(fileId) {
    pendingHighlightFileId = fileId;
    switchTab('files');
}

// WAKTU: acuan SERVER + zona waktu perangkat dipantau berkala
// - Tampilan mengikuti zona perangkat SAAT INI (WIB, WITA, WIT, semua negara/zona IANA, termasuk offset
//   :30 / :45 dan jam musim panas); pindah zona -> tampilan ikut berubah otomatis.
// - Hitungan (countdown sampah, penanda waktu unggah) memakai jam SERVER, jadi tetap benar walau
//   jam di perangkat salah / diubah. Jam server diambil dari header "Date" hosting situs ini.
let serverOffsetMs_ = (() => { try { return Number(localStorage.getItem('gwadeving_srv_off')) || 0; } catch (e) { return 0; } })();
let serverSyncAt_ = 0;
function serverNow_() { return Date.now() + serverOffsetMs_; }
function userTimeZone_() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; }
}
let currentTz_ = userTimeZone_();
const WIB_OFFSET_MS_ = 7 * 3600 * 1000;
// Waktu (ms epoch) -> teks ISO-8601 versi WIB, mis. 2026-12-16T07:37:12.345+07:00. Tetap satu momen yang sama
// dan bisa dibaca Date.parse di mana pun, tetapi yang tersimpan di GAS sudah berupa jam WIB.
function wibIso_(ms) { return new Date(ms + WIB_OFFSET_MS_).toISOString().replace('Z', '+07:00'); }
// Pembaca timestamp serba-bisa: angka (ms), ISO WIB (+07:00), atau ISO UTC (Z).
function parseTs_(v) {
    if (v == null || v === '') return 0;
    if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
    const n = Number(v); if (Number.isFinite(n) && /^\d{10,}$/.test(String(v).trim())) return n;
    const t = Date.parse(String(v)); return isNaN(t) ? 0 : t;
}
const ID_ZONE_NAMES_ = { 'Asia/Jakarta': 'WIB', 'Asia/Pontianak': 'WIB', 'Asia/Makassar': 'WITA', 'Asia/Jayapura': 'WIT' };
function zoneName_(tz, d) {
    if (ID_ZONE_NAMES_[tz]) return ID_ZONE_NAMES_[tz];
    try { return new Intl.DateTimeFormat('id-ID', { timeZone: tz, timeZoneName: 'short' }).formatToParts(d || new Date()).find(p => p.type === 'timeZoneName').value; }
    catch (e) { return tz; }
}
function fmtParts_(ms, tz) {
    const d = new Date(ms);
    return {
        date: d.toLocaleDateString('id-ID', { timeZone: tz, day: 'numeric', month: 'long', year: 'numeric' }),
        time: d.toLocaleTimeString('id-ID', { timeZone: tz, hour: '2-digit', minute: '2-digit' }),
        name: zoneName_(tz, d)
    };
}
async function syncServerTime_(force) {
    if (!force && Date.now() - serverSyncAt_ < 30000) return;
    serverSyncAt_ = Date.now();
    let best = null;
    for (let i = 0; i < 3; i++) {
        try {
            const t0 = Date.now();
            const res = await fetch(location.pathname + '?_t=' + t0 + '_' + i, { method: 'HEAD', cache: 'no-store' });
            const t1 = Date.now();
            const dh = res.headers.get('Date');
            const sMs = dh ? Date.parse(dh) : NaN;
            if (isNaN(sMs)) continue;
            const rtt = t1 - t0;
            const off = (sMs + 500) - (t0 + t1) / 2;
            if (!best || rtt < best.rtt) best = { rtt, off };
        } catch (e) { break; }
    }
    if (!best) return;
    let off = Math.round(best.off);
    if (Math.abs(off) < 2000) off = 0;
    if (off !== serverOffsetMs_) {
        serverOffsetMs_ = off;
        try { localStorage.setItem('gwadeving_srv_off', String(off)); } catch (e) {}
        refreshTimeLabels_();
    }
}
function tzLabel_() { return zoneName_(currentTz_, new Date()); }
function setTs_(el, ms, fallbackText, fmt) {
    if (!el) return;
    if (ms) { el.dataset.ts = String(ms); el.dataset.tsfmt = fmt || 'long'; el.textContent = (fmt === 'short') ? tglPendek_(ms) : tglIndo_(ms); }
    else { delete el.dataset.ts; delete el.dataset.tsfmt; el.textContent = fallbackText || '-'; }
}
function trashTitle_(t) { return 'Dihapus permanen otomatis pada ' + tglIndo_(t) + '. Sebelum itu masih bisa dipulihkan.'; }
function refreshTimeLabels_() {
    document.querySelectorAll('[data-ts]').forEach(el => {
        const ms = Number(el.dataset.ts); if (!ms) return;
        el.textContent = el.dataset.tsfmt === 'short' ? tglPendek_(ms) : tglIndo_(ms);
        if (el.classList.contains('file-date')) el.title = 'Diunggah ' + tglIndo_(ms);
    });
    document.querySelectorAll('.trash-countdown[data-exp]').forEach(el => { const t = Date.parse(el.dataset.exp); if (t) el.title = trashTitle_(t); });
}
function checkTimeZone_(silent) {
    const tz = userTimeZone_();
    if (tz === currentTz_) return;
    currentTz_ = tz;
    refreshTimeLabels_();
    if (!silent) showToast('Zona waktu perangkat: ' + tzLabel_() + ' (' + tz.replace(/_/g, ' ') + '). Semua waktu diperbarui.', false);
}
let clockLastWall_ = 0, clockLastPerf_ = 0;
function startTimeWatchers_() {
    syncServerTime_(true);
    setInterval(() => syncServerTime_(false), 10 * 60 * 1000);
    setInterval(() => checkTimeZone_(false), 15000);
    setInterval(() => {
        const wall = Date.now(), perf = performance.now();
        if (clockLastWall_ && Math.abs((wall - clockLastWall_) - (perf - clockLastPerf_)) > 3000) { checkTimeZone_(false); syncServerTime_(false); }
        clockLastWall_ = wall; clockLastPerf_ = perf;
    }, 2000);
    const again = () => { checkTimeZone_(false); syncServerTime_(false); };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) again(); });
    window.addEventListener('online', again);
    window.addEventListener('focus', again);
}
function tglPendek_(ms) {
    const opt = { day: 'numeric', month: 'short', year: 'numeric' };
    try { return new Date(ms).toLocaleDateString('id-ID', Object.assign({ timeZone: currentTz_ }, opt)); }
    catch (e) { return new Date(ms).toLocaleDateString('id-ID', opt); }
}
function fileSubRowHTML_(subText, fileId, showDate = true) {
    const ms = showDate ? tglUnggahDariId_(fileId) : 0;
    const dateHTML = ms ? `<span class="file-date" data-ts="${ms}" data-tsfmt="short" title="Diunggah ${escapeHtml(tglIndo_(ms))}">${escapeHtml(tglPendek_(ms))}</span>` : '';
    return `<div class="file-sub-row"><span class="file-sub">${subText}</span>${dateHTML}</div>`;
}

function sisaSampahTeks_(exp) {
    const t = Date.parse(exp); if (!t) return null;
    const ms = t - serverNow_();
    if (ms <= 0) return { text: 'Segera dihapus permanen', urgent: true, done: true };
    const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4), sc = Math.floor(ms % 6e4 / 1e3);
    const two = n => String(n).padStart(2, '0');
    return { text: 'Sisa ' + (d > 0 ? d + ' hari ' : '') + two(h) + ':' + two(m) + ':' + two(sc), urgent: ms < 3 * 864e5, done: false };
}
function tickTrashCountdown_() {
    if (currentTab !== 'trash') return;
    const els = document.querySelectorAll('.trash-countdown[data-exp]');
    if (!els.length) return;
    let anyDone = false;
    els.forEach(el => {
        const r = sisaSampahTeks_(el.dataset.exp); if (!r) return;
        const tx = el.querySelector('.tc-text'); if (tx) tx.textContent = r.text;
        el.classList.toggle('urgent', r.urgent);
        if (r.done) anyDone = true;
    });
    if (anyDone && Date.now() - autoPurgeLastTick_ > 60000) { autoPurgeLastTick_ = Date.now(); autoPurgeExpiredTrash_(true); }
}
setInterval(tickTrashCountdown_, 1000);

function buildFileCard_(f) {
    const isSelected = selectedFileIds.has(f.id);
    const card = document.createElement('div');
    card.id = 'filecard-' + f.id;
    card.className = `file-card ${isSelected ? 'selected' : ''} ${isSelectingMode ? 'selecting' : ''}`;
    const ext = (f.format || '').toLowerCase();

    attachLongPressHandlers(card, () => {
        suppressNextClick = true; isSelectingMode = true; toggleSelectFile(f.id, { checked: !isSelected });
    }, (e) => {
        if (e.target.closest('button') || e.target.closest('input')) return;
        if (isSelectingMode) { let chk = card.querySelector('.file-checkbox'); chk.checked = !chk.checked; toggleSelectFile(f.id, chk); }
        else {
            if (ext === 'sys_folder') {
                showToast("Pulihkan folder ini dari sampah terlebih dahulu untuk membuka isinya.", false);
                return;
            }
            let displayFilename = f.name;
            if (ext && !displayFilename.toLowerCase().endsWith('.' + ext)) displayFilename += '.' + ext;
            previewFile(f.id, f.format, displayFilename);
        }
    });

    let initialIcon = getFileIcon(f.format);
    let displayFilename = f.name;
    if (ext && ext !== 'sys_folder' && !displayFilename.toLowerCase().endsWith('.' + ext)) displayFilename += '.' + ext;

    let publicBadgeHTML = '';
    if (f.shareInfo && f.shareInfo.privacy === 'link') {
        publicBadgeHTML = `<div style="font-size:11px; color:var(--primary); font-weight:700; margin-top:2px; display:flex; align-items:center; gap:3px;"><span class="material-symbols-rounded" style="font-size:13px;">public</span> Publik</div>`;
    }

    let subText = ext === 'sys_folder' ? 'Folder (Sampah)' : formatBytes(f.size);
    let trashCdHTML = '';
    const expRaw = (currentTab === 'trash') ? (f.expire || f.expireAt) : '';
    if (expRaw) {
        const cd = sisaSampahTeks_(expRaw);
        if (cd) trashCdHTML = `<div class="trash-countdown${cd.urgent ? ' urgent' : ''}" data-exp="${escapeHtml(String(expRaw))}" title="Dihapus permanen otomatis pada ${escapeHtml(tglIndo_(Date.parse(expRaw)))}. Sebelum itu masih bisa dipulihkan."><span class="material-symbols-rounded">hourglass_bottom</span><span class="tc-text">${cd.text}</span></div>`;
    }

    // nama file berasal dari input pengguna (bisa diisi siapa saja lewat
    // upload/rename/share), jadi WAJIB di-escape sebelum ditaruh di innerHTML,
    // supaya tidak bisa dipakai untuk XSS (mis. nama file "<img src=x onerror=...>").
    const safeFilename = escapeHtml(displayFilename);
    card.innerHTML = `
        <input type="checkbox" class="file-checkbox" ${isSelected ? 'checked' : ''} onchange="toggleSelectFile('${f.id}', this)">
        <button class="icon-btn file-menu-btn" onclick="openFileMenu(event, '${f.id}')"><span class="material-symbols-rounded" style="font-size:20px;">more_vert</span></button>
        <div class="file-thumbnail" id="thumb-${f.id}"><span class="material-symbols-rounded" style="font-size:42px; ${ext === 'sys_folder' ? 'color: var(--primary);' : ''}">${initialIcon}</span></div>
        <div class="file-info-area">
            <span class="file-title-text" title="${safeFilename}">${nameExtHTML_(f.name, ext)}</span>
            ${fileSubRowHTML_(subText, f.id, ext !== 'sys_folder')}
            ${trashCdHTML}
            ${publicBadgeHTML}
        </div>
    `;
    if (IMAGE_EXTENSIONS.has(ext) || VIDEO_EXTENSIONS.has(ext) || ['mp3', 'wav', 'ogg'].includes(ext)) loadCardThumbnail(f, ext, `thumb-${f.id}`);
    return card;
}

function attachLongPressHandlers(el, onLongPress, onTap) {
    let pressTimer = null; let longPressFired = false; let startX = 0, startY = 0; let moved = false;

    const start = (e) => {
        if (e.target.closest('button') || e.target.closest('input')) return;
        longPressFired = false; moved = false;
        const point = e.touches ? e.touches[0] : e;
        startX = point.clientX; startY = point.clientY;
        pressTimer = setTimeout(() => { if (!moved) { longPressFired = true; onLongPress(e); } }, LONG_PRESS_MS);
    };
    const move = (e) => {
        if (!pressTimer) return;
        const point = e.touches ? e.touches[0] : e;
        const dx = Math.abs(point.clientX - startX), dy = Math.abs(point.clientY - startY);
        if (dx > LONG_PRESS_MOVE_TOLERANCE || dy > LONG_PRESS_MOVE_TOLERANCE) { moved = true; clearTimeout(pressTimer); pressTimer = null; }
    };
    const end = () => { clearTimeout(pressTimer); pressTimer = null; };

    el.onmousedown = start; el.ontouchstart = start;
    el.onmousemove = move; el.ontouchmove = move;
    el.onmouseup = end; el.onmouseleave = end; el.ontouchend = end; el.ontouchcancel = end;
    el.onclick = (e) => {
        if (e.target.closest('button') || e.target.closest('input')) return;
        if (suppressNextClick || longPressFired || moved) { suppressNextClick = false; longPressFired = false; moved = false; return; }
        onTap(e);
    };
}

function toggleSelectFile(fileId, checkbox) {
    if (checkbox.checked) selectedFileIds.add(fileId); else selectedFileIds.delete(fileId);
    if (selectedFileIds.size === 0) isSelectingMode = false;
    renderUI();
}
function toggleSelectAll(checkbox) {
    let dataList = currentTab === 'trash' ? stateArray.trash : stateArray.active;
    let currentViewData = dataList.filter(f => currentTab === 'home' ? (f.folder && f.folder !== "#*null*#" ? f.folder : '') === currentPath : true);
    if (checkbox.checked) { isSelectingMode = true; currentViewData.forEach(f => selectedFileIds.add(f.id)); }
    else { currentViewData.forEach(f => selectedFileIds.delete(f.id)); if (selectedFileIds.size === 0) isSelectingMode = false; }
    renderUI();
}
function clearSelection() { selectedFileIds.clear(); selectedFolderPaths.clear(); isSelectingMode = false; renderUI(); }
function toggleSelectFolder(path, checkbox) { if (checkbox.checked) { selectedFolderPaths.add(path); isSelectingMode=true; } else selectedFolderPaths.delete(path); if(selectedFileIds.size+selectedFolderPaths.size===0)isSelectingMode=false; renderUI(); }

function copySelectedItemsToClipboard() {
    const items=[];
    selectedFileIds.forEach(id=>{const f=stateArray.active.find(x=>x.id===id);if(f)items.push({type:'file',id:f.id,label:f.name+(f.format?'.'+f.format:'')});});
    selectedFolderPaths.forEach(path=>items.push({type:'folder',path,label:path.split('/').pop()}));
    if(!items.length)return;
    clipboardItem={type:'multi',items,label:`${items.length} item`};
    clearSelection();
    updateFabForPaste();
    showToast(`${items.length} item disalin. Buka folder tujuan lalu tekan Tempel.`,false);
}

function updateSelectionToolbar() {
    const toolbar = document.getElementById('selection-toolbar');
    const actionContainer = document.getElementById('selection-action-container');
    const selectedCount = selectedFileIds.size + selectedFolderPaths.size;
    if (selectedCount > 0) {
        toolbar.classList.add('show');
        document.getElementById('selection-count').innerText = `${selectedCount} dipilih`;
        if (currentTab !== 'trash') {
            actionContainer.innerHTML = `
                <button class="icon-btn" onclick="copySelectedItemsToClipboard()" title="Salin"><span class="material-symbols-rounded">content_copy</span></button>
                <button class="icon-btn" onclick="downloadOwnSelectedBulk()" title="Download"><span class="material-symbols-rounded">download</span></button>
                <button class="icon-btn" onclick="cutSelectedItemsToClipboard()" title="Pindahkan"><span class="material-symbols-rounded">content_cut</span></button>
                <button class="icon-btn" onclick="processDeleteBulk()" style="color: var(--danger);" title="Pindah ke Sampah"><span class="material-symbols-rounded">delete</span></button>
            `;
        } else {
            actionContainer.innerHTML = `
                <button class="icon-btn" onclick="processRestoreBulk()" style="color: var(--primary);" title="Pulihkan"><span class="material-symbols-rounded">restore</span></button>
                <button class="icon-btn" onclick="processPermanentDeleteBulk()" style="color: var(--danger);" title="Hapus Permanen"><span class="material-symbols-rounded">delete_forever</span></button>
            `;
        }
    } else { toolbar.classList.remove('show'); }
}

function openMoveModal(mode) {
    moveTargetMode = mode;
    closeFileOptions(); closeFolderOptions();
    const list = document.getElementById('move-folder-list');

    let currentLocation = '';

    if (mode === 'file' && selectedFileForAction) {
        currentLocation = (selectedFileForAction.folder && selectedFileForAction.folder !== "#*null*#") ? selectedFileForAction.folder : '';
    } else if (mode === 'folder' && selectedFolderForAction) {
        const lastSlash = selectedFolderForAction.lastIndexOf('/');
        currentLocation = lastSlash !== -1 ? selectedFolderForAction.substring(0, lastSlash) : '';
    } else if (mode === 'bulk') {
        currentLocation = currentPath;
    }

    let isHomeDisabled = (currentLocation === '');

    if (isHomeDisabled) {
        list.innerHTML = `<div class="move-list-item" style="opacity: 0.4; cursor: not-allowed; pointer-events: none; background: var(--surface-subtle);"><span class="material-symbols-rounded">home</span> Beranda </div>`;
    } else {
        list.innerHTML = `<div class="move-list-item" onclick="executeMove('')"><span class="material-symbols-rounded">home</span> Beranda</div>`;
    }

    getAllFolderPaths().forEach(f => {
        let isDisabled = false;

        if (mode === 'folder' && (f === selectedFolderForAction || f.startsWith(selectedFolderForAction + '/'))) return;

        if (mode === 'bulk') {
            for (let selectedFolder of selectedFolderPaths) {
                if (f === selectedFolder || f.startsWith(selectedFolder + '/')) return;
            }
        }

        if (f === currentLocation) isDisabled = true;

        let escapedPath = jsStr(f);

        if (isDisabled) {
            list.innerHTML += `<div class="move-list-item" style="opacity: 0.4; cursor: not-allowed; pointer-events: none; background: var(--surface-subtle);"><span class="material-symbols-rounded">folder</span> ${escapeHtml(f)} </div>`;
        } else {
            list.innerHTML += `<div class="move-list-item" onclick="executeMove('${escapedPath}')"><span class="material-symbols-rounded">folder</span> ${escapeHtml(f)}</div>`;
        }
    });

    document.getElementById('move-destination-modal').style.display = 'flex';
}

function closeMoveModal() { document.getElementById('move-destination-modal').style.display = 'none'; }

async function executeMove(targetFolder) {
    closeMoveModal(); showLoadingOverlay("Memindahkan...", false, false);
    try {
        if (moveTargetMode === 'folder') {
            const oldPath = selectedFolderForAction;
            const newPath = targetFolder ? `${targetFolder}/${oldPath.split('/').pop()}` : oldPath.split('/').pop();
            const res = await callGasAPI('move_folder_dir', { oldPath: oldPath, newPath: newPath, ownerId: currentOwnerId });
            if (res && res.success === false) { hideLoadingOverlay(); return showToast(res.message || "Gagal memindahkan folder.", true); }
            if (stateArray.folders) stateArray.folders.forEach(f => { if (f.path === oldPath) f.path = newPath; else if (f.path.startsWith(oldPath + '/')) f.path = f.path.replace(oldPath, newPath); });
            if (stateArray.active) stateArray.active.forEach(f => { if (f.folder === oldPath) f.folder = newPath; else if (f.folder && f.folder.startsWith(oldPath + '/')) f.folder = f.folder.replace(oldPath, newPath); });
            showToast("Folder berhasil dipindahkan!", false);

        } else if (moveTargetMode === 'file') {
            const res = await callGasAPI('move_folder', { fileId: selectedFileForAction.id, folder: targetFolder, ownerId: currentOwnerId });
            if (res && res.success === false) { hideLoadingOverlay(); return showToast(res.message || "Gagal memindahkan file.", true); }
            selectedFileForAction.folder = targetFolder;
            showToast("Berkas berhasil dipindahkan!", false);

        } else if (moveTargetMode === 'bulk') {
            const fileIds = Array.from(selectedFileIds);
            const folderPaths = Array.from(selectedFolderPaths);

            let failCount = 0;
            let doneCount = 0;

            if (fileIds.length > 0) {
                const fileResults = await Promise.all(fileIds.map(id => callGasAPI('move_folder', { fileId: id, folder: targetFolder, ownerId: currentOwnerId })));
                fileIds.forEach((id, i) => {
                    if (fileResults[i] && fileResults[i].success === false) { failCount++; }
                    else {
                        doneCount++;
                        const file = stateArray.active.find(f => f.id === id);
                        if (file) file.folder = targetFolder;
                    }
                });
            }

            if (folderPaths.length > 0) {
                const folderResults = await Promise.all(folderPaths.map(oldPath => {
                    const newPath = targetFolder ? `${targetFolder}/${oldPath.split('/').pop()}` : oldPath.split('/').pop();
                    return callGasAPI('move_folder_dir', { oldPath: oldPath, newPath: newPath, ownerId: currentOwnerId })
                        .then(res => ({ oldPath, newPath, res }));
                }));

                folderResults.forEach(({oldPath, newPath, res}) => {
                    if (res && res.success === false) { failCount++; }
                    else {
                        doneCount++;
                        if (stateArray.folders) stateArray.folders.forEach(f => { if (f.path === oldPath) f.path = newPath; else if (f.path.startsWith(oldPath + '/')) f.path = f.path.replace(oldPath, newPath); });
                        if (stateArray.active) stateArray.active.forEach(f => { if (f.folder === oldPath) f.folder = newPath; else if (f.folder && f.folder.startsWith(oldPath + '/')) f.folder = f.folder.replace(oldPath, newPath); });
                    }
                });
            }

            clearSelection();
            if (failCount > 0) showToast(`${doneCount} item dipindahkan, ${failCount} gagal.`, true);
            else showToast("Semua item berhasil dipindahkan!", false);
        }
    } catch (e) { showToast("Terjadi kendala saat memindahkan.", true); }

    await syncData();
    renderUI();
    hideLoadingOverlay();
}

function updateFabForPaste() {
    try { updateSharedPasteFab_(); } catch (e) {}
    if (!_clip_) syncClipFromStorage_();
    const fab = document.querySelector('.fab-btn');
    if (!fab) return;

    if (currentTab !== 'home') {
        fab.style.display = 'none';
        return;
    } else {
        fab.style.display = 'flex';
    }

    if (clipboardItem) {
        fab.style.width = 'auto';
        fab.style.borderRadius = '28px';
        fab.style.padding = '0 16px';
        fab.innerHTML = `
            <div style="display:flex; align-items:center; gap:8px;">
                <span class="material-symbols-rounded" onclick="event.stopPropagation(); clearClipboard()" style="font-size:20px; cursor:pointer; padding:6px; margin-left:-8px; border-radius:50%; transition:0.2s;" onmouseover="this.style.background='rgba(255,255,255,0.2)'" onmouseout="this.style.background='transparent'">close</span>
                <div style="width:1.5px; height:24px; background:rgba(255,255,255,0.4);"></div>
                <span class="material-symbols-rounded" style="font-size: 24px; margin-left:4px;">${clipboardItem.mode === 'cut' ? 'content_cut' : 'content_paste'}</span>
                <span style="font-size:14.5px; font-weight:700; margin-right:4px;">${clipboardItem.mode === 'cut' ? 'Pindah' : 'Tempel'}</span>
            </div>
        `;
        fab.onclick = pasteClipboardHere;
    } else {
        fab.style.width = '56px';
        fab.style.borderRadius = '50%';
        fab.style.padding = '0';
        fab.innerHTML = `<span class="material-symbols-rounded" style="font-size: 26px;">add</span>`;
        fab.onclick = openActionMenuModal;
    }
}

function clearClipboard() {
    const wasCut = clipboardItem && clipboardItem.mode === 'cut';
    clipboardItem = null;
    updateFabForPaste();
    try { updateSharedPasteFab_(); } catch (e) {}
    showToast(wasCut ? "Batal memindahkan." : "Batal menyalin.", false);
}

function copyFileToClipboard() {
    closeFileOptions();
    if (!selectedFileForAction) return;
    let displayName = selectedFileForAction.name + (selectedFileForAction.format ? '.' + selectedFileForAction.format : '');
    clipboardItem = { type: 'file', id: selectedFileForAction.id, label: displayName };
    updateFabForPaste();
    showToast(`"${displayName}" disalin. Buka folder tujuan lalu tekan Tempel.`, false);
}

function copyFolderToClipboard() {
    closeFolderOptions();
    if (!selectedFolderForAction) return;
    const folderName = selectedFolderForAction.split('/').pop();
    clipboardItem = { type: 'folder', path: selectedFolderForAction, label: folderName };
    updateFabForPaste();
    showToast(`Folder "${folderName}" disalin. Buka folder tujuan lalu tekan Tempel.`, false);
}

function _cutHint_() { return 'Buka folder tujuan lalu tekan Pindah.'; }
function cutFileToClipboard() {
    closeFileOptions();
    if (!selectedFileForAction) return;
    const displayName = selectedFileForAction.name + (selectedFileForAction.format ? '.' + selectedFileForAction.format : '');
    clipboardItem = { type: 'file', id: selectedFileForAction.id, label: displayName, mode: 'cut' };
    updateFabForPaste();
    showToast(`"${displayName}" dipotong. ${_cutHint_()}`, false);
}
function cutFolderToClipboard() {
    closeFolderOptions();
    if (!selectedFolderForAction) return;
    const folderName = selectedFolderForAction.split('/').pop();
    clipboardItem = { type: 'folder', path: selectedFolderForAction, label: folderName, mode: 'cut' };
    updateFabForPaste();
    showToast(`Folder "${folderName}" dipotong. ${_cutHint_()}`, false);
}
function cutSelectedItemsToClipboard() {
    const items = [];
    selectedFileIds.forEach(id => { const f = stateArray.active.find(x => x.id === id); if (f) items.push({ type: 'file', id: f.id, label: f.name + (f.format ? '.' + f.format : '') }); });
    selectedFolderPaths.forEach(path => items.push({ type: 'folder', path, label: path.split('/').pop() }));
    if (!items.length) return;
    clipboardItem = { type: 'multi', items, label: `${items.length} item`, mode: 'cut' };
    clearSelection();
    updateFabForPaste();
    showToast(`${items.length} item dipotong. ${_cutHint_()}`, false);
}
async function moveClipboardHere_(items, targetFolder) {
    showLoadingOverlay(`Memindahkan ${items.length} item...`, true, false);
    let done = 0, failed = 0;
    try {
        for (const item of items) {
            if (item.type === 'file') {
                const f = (stateArray.active || []).find(x => x.id === item.id);
                const cur = f && f.folder && f.folder !== "#*null*#" ? f.folder : '';
                if (f && cur === targetFolder) { failed++; continue; }
                const res = await callGasAPI('move_folder', { fileId: item.id, folder: targetFolder, ownerId: currentOwnerId });
                if (res && res.success === false) failed++; else { done++; if (f) f.folder = targetFolder; }
            } else {
                const oldPath = item.path;
                const parent = oldPath.indexOf('/') !== -1 ? oldPath.substring(0, oldPath.lastIndexOf('/')) : '';
                if (targetFolder === oldPath || targetFolder.startsWith(oldPath + '/') || parent === targetFolder) { failed++; continue; }
                const newPath = targetFolder ? `${targetFolder}/${oldPath.split('/').pop()}` : oldPath.split('/').pop();
                const res = await callGasAPI('move_folder_dir', { oldPath, newPath, ownerId: currentOwnerId });
                if (res && res.success === false) failed++;
                else {
                    done++;
                    if (stateArray.folders) stateArray.folders.forEach(x => { if (x.path === oldPath) x.path = newPath; else if (x.path.startsWith(oldPath + '/')) x.path = x.path.replace(oldPath, newPath); });
                    if (stateArray.active) stateArray.active.forEach(x => { if (x.folder === oldPath) x.folder = newPath; else if (x.folder && x.folder.startsWith(oldPath + '/')) x.folder = x.folder.replace(oldPath, newPath); });
                }
            }
            updateLoadingOverlay(Math.round((done + failed) / items.length * 100), `Memindahkan (${done + failed}/${items.length})...`);
        }
    } finally {
        clipboardItem = null;
        updateFabForPaste();
        await syncData(); renderUI();
        hideLoadingOverlay();
        showToast(failed ? `${done} item dipindahkan, ${failed} gagal / sudah di folder ini.` : `${done} item berhasil dipindahkan.`, failed > 0);
    }
}

async function pasteClipboardHere() {
    if (!clipboardItem) return;
    const targetFolder = (currentTab === 'home') ? currentPath : '';
    const items = clipboardItem.type === 'multi' ? clipboardItem.items : [clipboardItem];
    if (clipboardItem.src === 'shared') return pasteSharedClipHere_(targetFolder, false);
    if (clipboardItem.mode === 'cut') return moveClipboardHere_(items, targetFolder);
    showLoadingOverlay(`Menyalin ${items.length} item...`, true, false);
    let done=0, failed=0;
    try {
        for (const item of items) {
            let res;
            if (item.type==='file') res=await callGasAPI('copy_file',{fileId:item.id,targetFolder,ownerId:currentOwnerId});
            else {
                if (targetFolder===item.path || targetFolder.startsWith(item.path+'/')) { failed++; continue; }
                res=await callGasAPI('copy_folder',{folderPath:item.path,targetParent:targetFolder,ownerId:currentOwnerId});
            }
            if(res&&res.success){
                if(item.type==='file'&&res.newFile) stateArray.active.push(res.newFile);
                if(item.type==='folder'){ if(!stateArray.folders)stateArray.folders=[];if(!stateArray.active)stateArray.active=[];(res.newFolders||[]).forEach(f=>stateArray.folders.push(f));(res.newFiles||[]).forEach(f=>stateArray.active.push(f)); }
                done++;
            } else failed++;
            updateLoadingOverlay(Math.round((done+failed)/items.length*100),`Menyalin (${done+failed}/${items.length})...`);
        }
    } finally {
        clipboardItem = null;
        updateFabForPaste();
        await syncData(); renderUI();
        hideLoadingOverlay();
        showToast(failed?`${done} item berhasil ditempel, ${failed} gagal.`:`${done} item berhasil ditempel.`,failed>0);
    }
}

function openFolderOptions(e, path) {
    e.stopPropagation();
    selectedFolderForAction = path;
    document.getElementById('opt-folder-title').innerText = path.split('/').pop();
    document.getElementById('opt-folder-title').title = path.split('/').pop();

    const container = document.getElementById('folder-opt-container');
    container.innerHTML = `
        <div class="action-menu-item" onclick="openShareModal('folder')"><span class="material-symbols-rounded">share</span> Bagikan Folder</div>
        ${(() => { const fo = stateArray.folders.find(x => x.path === path); return ''; })()}
        <div class="action-menu-item" onclick="openRenameFolderModal()"><span class="material-symbols-rounded">edit</span> Ganti Nama Folder</div>
        <div class="action-menu-item" onclick="downloadFolderAsZipOwner()"><span class="material-symbols-rounded">folder_zip</span> Download sebagai ZIP</div>
        <div class="action-menu-item" onclick="cutFolderToClipboard()"><span class="material-symbols-rounded">content_cut</span> Pindahkan Folder</div>
        <div class="action-menu-item" onclick="copyFolderToClipboard()"><span class="material-symbols-rounded">content_copy</span> Salin Items</div>
        <div class="action-menu-item" onclick="openFolderInfoModal()"><span class="material-symbols-rounded">info</span> Informasi</div>
        <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 6px 0;">
        <div class="action-menu-item danger" onclick="confirmDeleteFolder()"><span class="material-symbols-rounded">delete</span> Hapus Folder</div>
    `;

    document.getElementById('folder-options-modal').style.display = 'flex';
}

function closeFolderOptions() { document.getElementById('folder-options-modal').style.display = 'none'; }

async function createFolder() {
    const input = document.getElementById('new-folder-name');
    const folderName = input.value.trim();
    if (!folderName) return showToast("Nama folder tidak boleh kosong.", true);
    if (folderName.length > 300) return showToast("Nama folder terlalu panjang (maksimal 300 karakter).", true);
    if (/[<>]/.test(folderName)) return showToast("Nama folder tidak boleh mengandung karakter < atau >.", true);
    const fullPath = currentPath ? `${currentPath}/${folderName}` : folderName;
    closeCreateFolderModal(); showLoadingOverlay("Membuat folder...", false, false);
    const res = await callGasAPI('create_folder', { folderPath: fullPath, ownerId: currentOwnerId });
    if (res && res.success !== false) {
        if (!stateArray.folders) stateArray.folders = [];
        stateArray.folders.push({ path: fullPath, owner: currentOwnerId });
        input.value = ''; renderUI(); hideLoadingOverlay(); showToast("Folder dibuat!", false);
    } else { hideLoadingOverlay(); showToast((res && res.message) || "Gagal membuat folder.", true); }
}

function confirmDeleteFolder() {
    showConfirm("Pindahkan folder ini beserta seluruh isinya ke tempat sampah?", "Hapus Folder", async () => {
        const pathToDelete = selectedFolderForAction;
        closeFolderOptions();

        showLoadingOverlay("Memindahkan folder ke sampah...", false, false);
        try {
            const res = await callGasAPI('trash_folder', { folderPath: pathToDelete, ownerId: currentOwnerId });
            if (res && res.success !== false) {
                await syncData();
                showToast("Folder berhasil dipindahkan ke sampah.", false);
            } else {
                showToast((res && res.message) || "Gagal menghapus folder.", true);
            }
        } catch (error) {
            showToast("Gagal menghapus folder.", true);
        } finally {
            hideLoadingOverlay();
        }
    });
}
function openFileMenu(e, fileId) {
    e.stopPropagation();
    let dataList = currentTab === 'trash' ? stateArray.trash : stateArray.active;
    selectedFileForAction = dataList.find(f => f.id === fileId);
    if (!selectedFileForAction) return;

    let displayFilename = selectedFileForAction.name;
    const ext = (selectedFileForAction.format || '').toLowerCase();
    if (ext && !displayFilename.toLowerCase().endsWith('.' + ext)) displayFilename += '.' + ext;

    setNameExt_(document.getElementById('opt-file-title'), selectedFileForAction.name, ext);
    const container = document.getElementById('file-opt-container');
    let html = '';

    if (currentTab !== 'trash') {
        if (ext === 'gwn') html += `<div class="action-menu-item" onclick="vmApplyGwnFromMenu_('own')" style="color:var(--primary);"><span class="material-symbols-rounded" style="color:var(--primary);">view_module</span> Terapkan Tampilan</div><hr style="border: 0; border-top: 1px solid var(--border-color); margin: 6px 0;">`;
        html += `
            <div class="action-menu-item" onclick="openShareModal('file')"><span class="material-symbols-rounded">share</span> Bagikan</div>
            
            <div class="action-menu-item" onclick="openRenameModal()"><span class="material-symbols-rounded">edit</span> Ganti Nama</div>
            <div class="action-menu-item" onclick="openFileInfoModal()"><span class="material-symbols-rounded">info</span> Detail Berkas</div>
            <div class="action-menu-item" onclick="downloadSelectedFile()"><span class="material-symbols-rounded">download</span> Download Berkas</div>
            <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 6px 0;">
            <div class="action-menu-item" onclick="cutFileToClipboard()"><span class="material-symbols-rounded">content_cut</span> Pindahkan</div>
            <div class="action-menu-item" onclick="copyFileToClipboard()"><span class="material-symbols-rounded">content_copy</span> Salin Items</div>
            <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 6px 0;">
            <div class="action-menu-item danger" onclick="confirmDeleteIndividualFile()"><span class="material-symbols-rounded">delete</span> Buang ke Sampah</div>
        `;
    } else {
        html += `
            <div class="action-menu-item" onclick="openFileInfoModal()"><span class="material-symbols-rounded">info</span> Detail Berkas</div>
            <div class="action-menu-item" onclick="processRestoreIndividualFile()" style="color:var(--primary);"><span class="material-symbols-rounded" style="color:var(--primary);">restore</span> Pulihkan Berkas</div>
            <div class="action-menu-item danger" onclick="confirmPermanentDelete()"><span class="material-symbols-rounded">delete_forever</span> Hapus Permanen</div>
        `;
    }
    container.innerHTML = html;
    document.getElementById('file-options-modal').style.display = 'flex';
}

function closeFileOptions() { document.getElementById('file-options-modal').style.display = 'none'; }

const fileMetaCache_ = {};
function tglIndo_(ms) {
    try { const l = fmtParts_(ms, currentTz_); return `${l.date} pukul ${l.time} ${l.name}`; }
    catch (e) { return new Date(ms).toString(); }
}
function tglUnggahDariId_(id) { const m = /^FILE_(\d{12,14})_/.exec(String(id || '')); return m ? Number(m[1]) : 0; }
async function isiTanggalInfo_(item, fetchChunks) {
    const upEl = document.getElementById('info-uploaded');
    if (!upEl || !item) return;
    const lbl = document.getElementById('info-uploaded-label'); if (lbl) lbl.innerText = 'Diunggah:';
    const idMs = tglUnggahDariId_(item.id);
    if (idMs) { setTs_(upEl, idMs); return; }
    let meta = fileMetaCache_[item.id];
    if (meta) { setTs_(upEl, meta.up || 0, 'Tidak tercatat'); return; }
    setTs_(upEl, 0, 'Memuat...');
    try {
        const res = await fetchChunks();
        if (!res || !res.success || !res.data) throw new Error('chunk tidak ada');
        let chunks = res.data;
        if (typeof chunks === 'string') chunks = JSON.parse(chunks);
        if (!Array.isArray(chunks) || !chunks.length) throw new Error('chunk kosong');
        const c1 = chunks.find(c => c && c.part === 1) || chunks[0];
        meta = { up: parseTs_(c1.up) };
        fileMetaCache_[item.id] = meta;
    } catch (e) { meta = { up: 0 }; }
    const idNow = document.getElementById('info-id');
    if (!idNow || idNow.innerText !== String(item.id)) return;
    setTs_(upEl, meta.up || 0, 'Tidak tercatat');
}

function openFolderInfoModal() {
    closeFolderOptions();
    const path = selectedFolderForAction; if (!path) return;
    const fo = (stateArray.folders || []).find(x => x.path === path) || {};
    setNameExt_(document.getElementById('info-name'), path.split('/').pop(), '');
    document.getElementById('info-format').innerText = 'Folder';
    const files = (stateArray.active || []).filter(f => f.folder && (String(f.folder) === path || String(f.folder).startsWith(path + '/')));
    const subs = (stateArray.folders || []).filter(x => x.path !== path && x.path.startsWith(path + '/'));
    const total = files.reduce((a, f) => a + (Number(f.size) || 0), 0);
    document.getElementById('info-size').innerText = `${files.length} file • ${subs.length} folder • ${formatBytes(total)}`;
    const lbl = document.getElementById('info-uploaded-label'); if (lbl) lbl.innerText = 'Dibuat:';
    const ms = Date.parse(fo.created);
    setTs_(document.getElementById('info-uploaded'), ms, 'Tidak tercatat');
    const parent = path.indexOf('/') !== -1 ? path.substring(0, path.lastIndexOf('/')) : '';
    document.getElementById('info-location').innerText = parent || 'Beranda';
    document.getElementById('info-id').innerText = fo.id || '-';
    document.getElementById('info-exif-container').innerHTML = '';
    document.getElementById('file-info-modal').style.display = 'flex';
}
async function openSharedFolderInfoFromMenu() {
    closeFileOptions();
    const path = sharedMenuTargetFolderPath; if (!path) return;
    const ownerId = String((pendingShareResolved && pendingShareResolved.ownerId) || (sharedRootItem && sharedRootItem.ownerId) || '').trim();
    let raw = null; try { raw = await fetchRawData_(); } catch (e) {}
    const row = raw && raw.folderRows ? raw.folderRows.find(r => String(r[0] || '').trim() === path && String(r[1] || '').trim() === ownerId) : null;
    setNameExt_(document.getElementById('info-name'), path.split('/').pop(), '');
    document.getElementById('info-format').innerText = 'Folder';
    document.getElementById('info-size').innerText = '-';
    const lbl = document.getElementById('info-uploaded-label'); if (lbl) lbl.innerText = 'Dibuat:';
    const ms = row ? Date.parse(row[2]) : 0;
    setTs_(document.getElementById('info-uploaded'), ms, 'Tidak tercatat');
    const parent = path.indexOf('/') !== -1 ? path.substring(0, path.lastIndexOf('/')) : '';
    document.getElementById('info-location').innerText = parent || 'Beranda';
    document.getElementById('info-id').innerText = (row && row[3]) ? String(row[3]) : '-';
    document.getElementById('info-exif-container').innerHTML = '';
    document.getElementById('file-info-modal').style.display = 'flex';
}

function openFileInfoModal() {
    closeFileOptions();
    if (!selectedFileForAction) return;
    let displayFilename = selectedFileForAction.name;
    const ext = (selectedFileForAction.format || '').toLowerCase();
    if (ext && !displayFilename.toLowerCase().endsWith('.' + ext)) displayFilename += '.' + ext;

    setNameExt_(document.getElementById('info-name'), selectedFileForAction.name, ext);
    document.getElementById('info-format').innerText = ext || 'Tidak diketahui';
    document.getElementById('info-size').innerText = formatBytes(selectedFileForAction.size);
    document.getElementById('info-location').innerText = selectedFileForAction.folder ? selectedFileForAction.folder : 'Beranda';
    document.getElementById('info-id').innerText = selectedFileForAction.id;
    { const it = selectedFileForAction, own = currentOwnerId; isiTanggalInfo_(it, () => callGasAPI('get_chunks', { fileId: it.id, ownerId: own })); }

    const exifContainer = document.getElementById('info-exif-container');
    exifContainer.innerHTML = '';
    if (['jpg', 'jpeg', 'png', 'webp', 'tiff', 'tif', 'heic', 'heif', 'avif', 'cr2', 'nef', 'arw', 'dng', 'raw', 'rw2', 'orf', 'pef', 'srw'].includes(ext)) {
        const cachedUrl = fileUrlCache['full_' + selectedFileForAction.id];
        if (cachedUrl) parseAndShowExif(cachedUrl, exifContainer); else loadExifForCurrentFile();
    }
    document.getElementById('file-info-modal').style.display = 'flex';
}
function closeFileInfoModal() { document.getElementById('file-info-modal').style.display = 'none'; }

async function loadExifForCurrentFile() {
    const exifContainer = document.getElementById('info-exif-container');
    exifContainer.innerHTML = `<div style="font-size:12.5px; color:var(--primary); margin-top:12px; display:flex; align-items:center; gap:6px;"><span class="spinner" style="width:14px; height:14px; border-width:2px; border-top-color:var(--primary);"></span> Memuat metadata foto...</div>`;
    try {
        const res = await callGasAPI('get_chunks', { fileId: selectedFileForAction.id, ownerId: currentOwnerId });
        if (!res || !res.success || !res.data) throw new Error("Metadata chunk tidak ditemukan");
        let chunks = res.data;
        if (typeof chunks === 'string') chunks = JSON.parse(chunks);
        if (!Array.isArray(chunks) || chunks.length === 0) throw new Error("Data chunk kosong");
        chunks.sort((a, b) => a.part - b.part);
        const pathBlob = await fetchBinaryWithFallback(`${STORE_URL}/tg/getFile?file_id=${chunks[0].telegramFileId}`);
        const pathText = await pathBlob.text();
        const pathData = JSON.parse(pathText);
        if (!pathData.ok || !pathData.result) throw new Error("Gagal resolusi path file Telegram");
        const fileUrl = `${STORE_URL}/tg/file/${pathData.result.file_path}`;
        const imageBlob = await fetchBinaryWithFallback(fileUrl);
        await parseAndShowExif(imageBlob, exifContainer);
    } catch (e) { exifContainer.innerHTML = `<div style="font-size:12px; color:var(--text-muted); margin-top:12px;">Tidak ada metadata ekstra atau gagal memuat.</div>`; }
}

let _exifrLoadPromise = null;
function ensureExifrLoaded(timeoutMs = 6000) {
    if (window.exifr) return Promise.resolve(true);
    if (_exifrLoadPromise) return _exifrLoadPromise;
    _exifrLoadPromise = new Promise((resolve) => {
        const start = Date.now();
        const poll = setInterval(() => {
            if (window.exifr) { clearInterval(poll); resolve(true); return; }
            if (Date.now() - start > timeoutMs) {
                clearInterval(poll);
                const existing = document.querySelector('script[data-exifr-fallback]');
                if (existing) { resolve(!!window.exifr); return; }
                const s = document.createElement('script');
                s.src = 'https://cdn.jsdelivr.net/npm/exifr@7.1.3/dist/full.umd.js';
                s.setAttribute('data-exifr-fallback', '1');
                s.onload = () => resolve(!!window.exifr);
                s.onerror = () => resolve(false);
                document.head.appendChild(s);
            }
        }, 200);
    });
    return _exifrLoadPromise;
}

async function extractRawEmbeddedPreview(blobOrFile, timeoutMs = 15000) {
    if (!(await ensureExifrLoaded())) return null;

    const withTimeout = (promise) => Promise.race([
        promise,
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout ekstraksi preview RAW')), timeoutMs))
    ]);

    const candidates = [];
    let buf = null;
    try { buf = await blobOrFile.arrayBuffer(); } catch (e) { return null; }

    const addCandidate = (data) => { if (data && data.byteLength > 0) candidates.push(data); };

    try {
        const thumb = await withTimeout(exifr.thumbnail(buf, { chunked: false }));
        addCandidate(thumb);
    } catch (e) { }

    try {
        const output = await withTimeout(exifr.parse(buf, {
            tiff: true, ifd0: true, ifd1: true, mergeOutput: false,
            translateKeys: true, reviveValues: false, chunked: false
        }));
        [output && output.ifd0, output && output.ifd1].forEach(ifd => {
            if (!ifd) return;
            const pairs = [
                [ifd.ThumbnailOffset, ifd.ThumbnailLength],
                [ifd.JpegIFOffset, ifd.JpegIFByteCount],
                [ifd.Compression === 6 ? ifd.StripOffsets : undefined,
                 ifd.Compression === 6 ? ifd.StripByteCounts : undefined],
            ];
            pairs.forEach(([offset, length]) => {
                offset = Array.isArray(offset) ? offset[0] : offset;
                length = Array.isArray(length) ? length.reduce((a,b)=>a+b,0) : length;
                if (typeof offset === 'number' && typeof length === 'number' && length > 0 && offset + length <= buf.byteLength) {
                    addCandidate(buf.slice(offset, offset + length));
                }
            });
        });
    } catch (e) { }

    const runByteScanFallback = () => { try { return scanForEmbeddedJpegs(buf); } catch (e) { return []; } };

    const validateAndPick = async (list) => {
        list.sort((a, b) => b.byteLength - a.byteLength);
        for (const c of list) {
            try {
                const testBlob = new Blob([c], { type: 'image/jpeg' });
                const bitmap = await Promise.race([
                    createImageBitmap(testBlob),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('decode timeout')), 4000))
                ]);
                if (bitmap) { bitmap.close?.(); return c; }
            } catch (e) { }
        }
        return null;
    };

    let result = candidates.length > 0 ? await validateAndPick(candidates) : null;
    if (!result) {
        const scanned = runByteScanFallback();
        if (scanned.length > 0) result = await validateAndPick(scanned);
    }
    return result;
}

function scanForEmbeddedJpegs(buf) {
    const bytes = new Uint8Array(buf);
    const results = [];
    const MIN_SIZE = 4000;
    let i = 0;
    while (i < bytes.length - 1) {
        if (bytes[i] === 0xFF && bytes[i + 1] === 0xD8) {
            let j = i + 2;
            let end = -1;
            while (j < bytes.length - 1) {
                if (bytes[j] === 0xFF && bytes[j + 1] === 0xD9) { end = j + 2; break; }
                j++;
            }
            if (end !== -1) {
                if (end - i >= MIN_SIZE) results.push(bytes.slice(i, end).buffer);
                i = end;
                continue;
            } else {
                break;
            }
        }
        i++;
    }
    return results.slice(0, 4);
}

function hasGps_(o) {
    if (!o) return false;
    const la = Number(o.latitude), ln = Number(o.longitude);
    if (!Number.isFinite(la) || !Number.isFinite(ln)) return false;
    if (Math.abs(la) > 90 || Math.abs(ln) > 180) return false;
    return !(la === 0 && ln === 0);
}
function toDMS_(val, pos, neg) {
    const a = Math.abs(val), d = Math.floor(a), mf = (a - d) * 60, m = Math.floor(mf), sc = ((mf - m) * 60).toFixed(2);
    return `${d}°${m}'${sc}" ${val >= 0 ? pos : neg}`;
}
function gpsBlockHTML_(o) {
    const lat = Number(o.latitude), lng = Number(o.longitude);
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    return `<div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;"><span class="material-symbols-rounded" style="font-size:20px; color:var(--primary);">location_on</span><span>Lokasi: <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--primary); font-weight:700; overflow-wrap:anywhere;">${lat.toFixed(6)}, ${lng.toFixed(6)}</a></span></div>`;
}
async function parseAndShowExif(urlOrBlob, container) {
    const exifrReady = await ensureExifrLoaded();
    if (!exifrReady || !window.exifr) { container.innerHTML = `<div style="margin-top:12px; font-size:12px; color:var(--text-muted);">Library EXIFR gagal dimuat (cek koneksi internet), coba buka lagi.</div>`; return; }
    try {
        let output = await exifr.parse(urlOrBlob, { tiff: true, exif: true, gps: true, xmp: true, iptc: true, chunked: false });
        if (!hasGps_(output)) {
            try {
                const g = await exifr.gps(urlOrBlob);
                if (g && Number.isFinite(Number(g.latitude)) && Number.isFinite(Number(g.longitude))) output = Object.assign({}, output || {}, { latitude: g.latitude, longitude: g.longitude });
            } catch (e) {}
        }
        const hasPhoto_ = !!(output && (output.Make || output.Model || output.ISO || output.ExposureTime || output.FNumber || output.FocalLength));
        if (output && (hasPhoto_ || hasGps_(output))) {
            let html = `<div style="margin-top:16px; padding-top:16px; border-top:1px solid var(--border-color); font-size:13.5px;">`;
            if (hasPhoto_) {
                html += `<strong style="color:var(--text-primary); display:block; margin-bottom:10px;">Metadata Fotografi:</strong>`;
            if (output.Make || output.Model) {
                const brand = output.Make || ''; const model = output.Model || '';
                const fullName = model.toLowerCase().startsWith(brand.toLowerCase()) ? model : `${brand} ${model}`.trim();
                html += `<div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;"><span class="material-symbols-rounded" style="font-size:20px; color:var(--primary);">photo_camera</span><span>Kamera: <b>${escapeHtml(fullName)}</b></span></div>`;
            }
            if (output.ISO) html += `<div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;"><span class="material-symbols-rounded" style="font-size:20px; color:var(--primary);">iso</span><span>ISO: <b>${output.ISO}</b></span></div>`;
            if (output.ExposureTime) { const shutter = output.ExposureTime < 1 ? `1/${Math.round(1 / output.ExposureTime)}s` : `${output.ExposureTime}s`; html += `<div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;"><span class="material-symbols-rounded" style="font-size:20px; color:var(--primary);">shutter_speed</span><span>Shutter: <b>${shutter}</b></span></div>`; }
            if (output.FNumber) html += `<div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;"><span class="material-symbols-rounded" style="font-size:20px; color:var(--primary);">camera</span><span>Aperture: <b>f/${output.FNumber}</b></span></div>`;
            if (output.FocalLength) html += `<div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;"><span class="material-symbols-rounded" style="font-size:20px; color:var(--primary);">straighten</span><span>Focal Length: <b>${output.FocalLength}mm</b></span></div>`;
            }
            if (hasGps_(output)) {
                html += `<strong style="color:var(--text-primary); display:block; margin:${hasPhoto_ ? '6px' : '0'} 0 10px;">Metadata GPS:</strong>`;
                html += gpsBlockHTML_(output);
            }
            html += `</div>`;
            container.innerHTML = html;
        } else { container.innerHTML = `<div style="margin-top:12px; font-size:12px; color:var(--text-muted);">Tidak ada metadata kamera pada file ini.</div>`; }
    } catch (e) { container.innerHTML = `<div style="margin-top:12px; font-size:12px; color:var(--text-muted);">Tidak ada metadata ekstra.</div>`; }
}

function openRenameModal() {
    closeFileOptions();
    document.getElementById('rename-input').value = selectedFileForAction.name;
    document.getElementById('rename-ext-label').innerText = selectedFileForAction.format ? `.${selectedFileForAction.format}` : '';
    document.getElementById('rename-modal').style.display = 'flex';
}
function closeRenameModal() { if (renameAsk_ && renameAsk_.modalId === 'rename-modal') { finishRenameAsk_(null); return; } document.getElementById('rename-modal').style.display = 'none'; }
async function executeRenameFile() {
    if (renameAsk_ && renameAsk_.modalId === 'rename-modal') { finishRenameAsk_(document.getElementById('rename-input').value); return; }
    let newName = document.getElementById('rename-input').value.trim();
    if (newName.length > 300) { showToast("Nama file terlalu panjang (maksimal 300 karakter).", true); return; }
    if (/[<>]/.test(newName)) { showToast("Nama file tidak boleh mengandung karakter < atau >.", true); return; }
    const fileRef = selectedFileForAction;
    if (!newName || !fileRef || newName === fileRef.name) { closeRenameModal(); return; }
    const fileId = fileRef.id;
    closeRenameModal();

    showLoadingOverlay("Mengganti nama file...", false, false);
    const res = await callGasAPI('rename_file', { fileId: fileId, newName: newName, ownerId: currentOwnerId });
    if (!res || (res.success === false && !res.networkError)) {
        hideLoadingOverlay();
        showToast((res && res.message) || "Gagal mengganti nama file.", true);
        return;
    }
    updateLoadingOverlay(0, "Memverifikasi data...");
    const v = await verifyOwnerData_(d => d.active.some(f => f.id === fileId && f.name === newName));
    if (v.ok) {
        stateArray = v.data;
        markRecentWrite(currentOwnerId);
        lastDataSignature = JSON.stringify(stateArray);
        renderUI();
        hideLoadingOverlay();
        showToast("Nama file berhasil diganti!", false);
    } else {
        if (v.data) { stateArray = v.data; lastDataSignature = JSON.stringify(stateArray); }
        renderUI();
        hideLoadingOverlay();
        showToast("Gagal mengganti nama file: perubahan tidak terbaca di server. Silakan coba lagi.", true);
    }
}

async function downloadSelectedFile() {
    const fileRef = selectedFileForAction;
    let downloadName = fileRef.name;
    const ext = (fileRef.format || '').toLowerCase();
    if (ext && !downloadName.toLowerCase().endsWith('.' + ext)) downloadName += '.' + ext;
    closeFileOptions();

    if (fileUrlCache['full_' + fileRef.id]) {
        const a = document.createElement('a'); a.href = fileUrlCache['full_' + fileRef.id]; a.download = downloadName;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        return;
    }

    globalAbortController = new AbortController();
    showLoadingOverlay("Menyiapkan unduhan...", true, true);
    try {
        const res = await callGasAPI('get_chunks', { fileId: fileRef.id, ownerId: currentOwnerId });
        if (!res.success) throw new Error("Gagal memuat metadata berkas.");
        let chunks = res.data;
        if (typeof chunks === 'string') { try { chunks = JSON.parse(chunks); } catch (e) {} }
        if (!Array.isArray(chunks) || chunks.length === 0) throw new Error("Data tidak ditemukan.");
        chunks.sort((a, b) => a.part - b.part);

        const parts = await reconstructFileParts(chunks, (overall) => { updateLoadingOverlay(overall, `Mengunduh... ${overall}%`); }, globalAbortController.signal);
        const blob = new Blob(parts, { type: mimeFromExt(ext) });
        const blobUrl = URL.createObjectURL(blob);
        fileUrlCache['full_' + fileRef.id] = blobUrl;

        hideLoadingOverlay();
        const a = document.createElement('a'); a.href = blobUrl; a.download = downloadName;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => { URL.revokeObjectURL(blobUrl); delete fileUrlCache['full_' + fileRef.id]; }, 10000);
    } catch (e) { hideLoadingOverlay(); if (e.message !== "Dibatalkan oleh pengguna") showToast("Gagal mengunduh: " + (e.message || 'kesalahan'), true); }
}

function buildTimestampedZipName() {
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
    return `${stamp}-gwadeving.zip`;
}

async function downloadOwnSelectedBulk() {
    const fileIds = Array.from(selectedFileIds);
    const folderPaths = Array.from(selectedFolderPaths);
    const total = fileIds.length + folderPaths.length;
    if (total === 0) return;

    if (total === 1 && fileIds.length === 1) {
        selectedFileForAction = stateArray.active.find(f => f.id === fileIds[0]);
        if (selectedFileForAction) await downloadSelectedFile();
        return;
    }
    if (total === 1 && folderPaths.length === 1) {
        selectedFolderForAction = folderPaths[0];
        await downloadFolderAsZipOwner();
        return;
    }

    if (!window.JSZip) { showToast("Gagal memuat pustaka ZIP. Periksa koneksi internet Anda.", true); return; }
    sharedDownloadCancelled = false;
    globalAbortController = new AbortController();

    const zipEntries = [];
    for (const id of fileIds) {
        const f = stateArray.active.find(x => x.id === id);
        if (!f) continue;
        const ext = f.format ? '.' + f.format : '';
        zipEntries.push({ id: f.id, relPath: f.name + ext });
    }
    for (const path of folderPaths) {
        const folderName = path.split('/').pop();
        stateArray.active.forEach(f => {
            if (f.folder === path || (f.folder && f.folder.startsWith(path + '/'))) {
                const sub = f.folder === path ? '' : f.folder.substring(path.length + 1) + '/';
                const ext = f.format ? '.' + f.format : '';
                zipEntries.push({ id: f.id, relPath: folderName + '/' + sub + f.name + ext });
            }
        });
    }

    if (zipEntries.length === 0) { showToast("Tidak ada berkas untuk diunduh (folder yang dipilih kosong).", true); return; }

    showLoadingOverlay(`Menyiapkan ZIP (0/${zipEntries.length})...`, true, true);
    const zip = new JSZip();
    let n = 0, failed = 0;
    try {
        for (const entry of zipEntries) {
            if (sharedDownloadCancelled || globalAbortController.signal.aborted) throw new Error("Dibatalkan oleh pengguna");
            n++;
            updateLoadingOverlay(Math.round(n / zipEntries.length * 90), `Mengunduh (${n}/${zipEntries.length})...`);
            const chunkRes = await callGasAPI('get_chunks', { fileId: entry.id, ownerId: currentOwnerId });
            if (!chunkRes.success) { failed++; continue; }
            let chunks = chunkRes.data; if (typeof chunks === 'string') { try { chunks = JSON.parse(chunks); } catch (e) {} }
            chunks.sort((a, b) => a.part - b.part);
            const parts = await reconstructFileParts(chunks, null, globalAbortController.signal);
            zip.file(entry.relPath, new Blob(parts));
        }
        updateLoadingOverlay(95, "Membungkus ZIP...");
        const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
        const url = URL.createObjectURL(zipBlob);
        hideLoadingOverlay();
        const a = document.createElement('a'); a.href = url; a.download = buildTimestampedZipName();
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 20000);
        if (failed > 0) showToast(`ZIP dibuat, tapi ${failed} berkas gagal diunduh.`, true);
        else showToast("ZIP berhasil diunduh.", false);
    } catch (e) {
        hideLoadingOverlay();
        if (e.message !== "Dibatalkan oleh pengguna") showToast("Gagal membuat ZIP: " + (e.message || 'kesalahan'), true);
        else showToast("Unduhan dibatalkan.", true);
    }
}

function confirmDeleteIndividualFile() {
    showConfirm("Pindahkan berkas ini ke tempat sampah?", "Hapus Berkas", async () => {
        const fileId = selectedFileForAction.id;
        const idx = stateArray.active.findIndex(f => f.id === fileId);
        closeFileOptions();

        if (idx !== -1) {
            showLoadingOverlay("Menghapus berkas...", false, false);

            try {
                const fileToMove = stateArray.active.splice(idx, 1)[0];
                fileToMove.expireAt = wibIso_(serverNow_() + 30 * 24 * 60 * 60 * 1000);
                stateArray.trash.push(fileToMove);

                await callGasAPI('delete_file', { fileId: fileId, ownerId: currentOwnerId });

                renderUI();
            } catch (error) {
                showToast("Gagal menghapus berkas.", true);
            } finally {
                hideLoadingOverlay();
            }
        }
    });
}
async function processRestoreIndividualFile() {
    const fileId = selectedFileForAction.id;
    const format = selectedFileForAction.format;
    closeFileOptions();

    showLoadingOverlay("Memulihkan...", false, false);
    try {
        if (format === 'sys_folder') {
            await callGasAPI('restore_folder', { folderPath: fileId, ownerId: currentOwnerId });
        } else {
            await callGasAPI('restore_file', { fileId: fileId, ownerId: currentOwnerId });
        }
        await syncData();
        showToast("Item berhasil dipulihkan.", false);
    } catch(e) { showToast("Gagal memulihkan.", true); }
    finally { hideLoadingOverlay(); }
}
async function confirmPermanentDelete() {
    showConfirm("Hapus item ini secara permanen? Data tidak dapat dikembalikan.", "Hapus Permanen", async () => {
        const fileId = selectedFileForAction.id;
        const format = selectedFileForAction.format;
        closeFileOptions();

        showLoadingOverlay("Menghapus permanen...", false, false);
        try {
            if (format === 'sys_folder') {
                await callGasAPI('delete_permanent_folder', { folderPath: fileId, ownerId: currentOwnerId });
            } else {
                await callGasAPI('delete_permanent', { fileId: fileId, ownerId: currentOwnerId });
            }
            await syncData();
            showToast("Item dihapus secara permanen.", false);
        } catch(e) { showToast("Gagal menghapus permanen.", true); }
        finally { hideLoadingOverlay(); }
    });
}
function processDeleteBulk() {
    const fileCount = selectedFileIds.size;
    const folderCount = selectedFolderPaths.size;
    const total = fileCount + folderCount;

    if (total === 0) return;

    showConfirm(`Pindahkan ${total} item ke tempat sampah? (Folder beserta isinya akan ikut terhapus)`, "Hapus Item", async () => {
        const ids = Array.from(selectedFileIds);
        const folderPaths = Array.from(selectedFolderPaths);
        showLoadingOverlay("Memindahkan ke sampah...", false, false);

        try {
            let apiPromises = [];

            ids.forEach(id => {
                apiPromises.push(callGasAPI('delete_file', { fileId: id, ownerId: currentOwnerId }));
            });

            for (const path of folderPaths) {
                apiPromises.push(callGasAPI('trash_folder', { folderPath: path, ownerId: currentOwnerId }));
            }

            if (apiPromises.length > 0) { await Promise.all(apiPromises); }
            clearSelection();
            await syncData();
            showToast(`${total} item berhasil dipindahkan ke sampah.`, false);
        } catch (error) {
            showToast("Terjadi kesalahan saat menghapus data.", true);
        } finally {
            hideLoadingOverlay();
        }
    });
}

function processRestoreBulk() {
    showConfirm(`Pulihkan ${selectedFileIds.size} item terpilih?`, "Pulihkan Item", async () => {
        const ids = Array.from(selectedFileIds);
        showLoadingOverlay("Memulihkan...", false, false);
        try {
            let promises = [];
            ids.forEach(id => {
                const item = stateArray.trash.find(f => f.id === id);
                if (item) {
                    if (item.format === 'sys_folder') {
                        promises.push(callGasAPI('restore_folder', { folderPath: id, ownerId: currentOwnerId }));
                    } else {
                        promises.push(callGasAPI('restore_file', { fileId: id, ownerId: currentOwnerId }));
                    }
                }
            });
            await Promise.all(promises);
            clearSelection();
            await syncData();
            showToast("Semua item berhasil dipulihkan.", false);
        } catch(e) { showToast("Terjadi kendala saat memulihkan.", true); }
        finally { hideLoadingOverlay(); }
    });
}
function processPermanentDeleteBulk() {
    showConfirm(`Hapus permanen ${selectedFileIds.size} berkas? Tindakan ini tidak dapat dibatalkan.`, "Hapus Permanen", () => {
        const ids = Array.from(selectedFileIds);
        ids.forEach(id => { const idx = stateArray.trash.findIndex(f => f.id === id); if (idx !== -1) { stateArray.trash.splice(idx, 1); callGasAPI('delete_permanent', { fileId: id, ownerId: currentOwnerId }); } });
        clearSelection();
    });
}

async function loadCardThumbnail(file, ext, containerId) {
    if (fileUrlCache['thumb_' + file.id]) {
        await Promise.resolve();
        return applyThumbToContainer(fileUrlCache['thumb_' + file.id], ext, containerId);
    }
    try {
        await thumbWhenVisible_(containerId);
        const url = await thumbRun_(async () => {
            let fetchId = file.thumbId || null;
            if (!fetchId && !['mp4', 'webm', 'mov', 'mkv'].includes(ext)) {
                const res = await callGasAPI('get_chunks', { fileId: file.id, ownerId: currentOwnerId }).catch(() => null);
                if (res && res.success && res.data.length > 0) fetchId = res.data[0].telegramFileId;
            }
            return fetchId ? await getThumbUrl_(fetchId) : null;
        });
        if (!url) return;
        fileUrlCache['thumb_' + file.id] = url;
        applyThumbToContainer(url, ext, containerId);
    } catch (e) {}
}

// ===== Percepat thumbnail: hanya yang terlihat, dibatasi paralel, path dicache =====
const _thumbQ_ = []; let _thumbActive_ = 0; const THUMB_MAX_PARALLEL_ = 6;
function thumbRun_(fn) {
    return new Promise((res, rej) => { _thumbQ_.push({ fn, res, rej }); thumbPump_(); });
}
function thumbPump_() {
    while (_thumbActive_ < THUMB_MAX_PARALLEL_ && _thumbQ_.length) {
        const j = _thumbQ_.shift(); _thumbActive_++;
        j.fn().then(j.res, j.rej).finally(() => { _thumbActive_--; thumbPump_(); });
    }
}
function thumbWhenVisible_(containerId) {
    return new Promise(resolve => {
        const el = document.getElementById(containerId);
        if (!el || !('IntersectionObserver' in window)) return resolve();
        const io = new IntersectionObserver(es => {
            if (es.some(e => e.isIntersecting)) { io.disconnect(); resolve(); }
        }, { rootMargin: '400px' });
        io.observe(el);
    });
}
async function getThumbUrl_(fetchId) {
    const key = 'thp_' + fetchId;
    try {
        const c = JSON.parse(localStorage.getItem(key) || 'null');
        if (c && c.p && Date.now() - c.t < 45 * 60000) return `${STORE_URL}/tg/file/${c.p}`;
    } catch (e) {}
    let path = null;
    try {
        const ac = new AbortController();
        const tm = setTimeout(() => ac.abort(), 8000);
        const r = await fetch(`${STORE_URL}/tg/getFile?file_id=${fetchId}`, { signal: ac.signal });
        clearTimeout(tm);
        if (r.ok) { const d = await r.json(); path = d && d.result && d.result.file_path; }
    } catch (e) {}
    if (!path) {
        try {
            const pathBlob = await fetchBinaryWithFallback(`${STORE_URL}/tg/getFile?file_id=${fetchId}`);
            const d = JSON.parse(await pathBlob.text());
            path = d && d.result && d.result.file_path;
        } catch (e) {}
    }
    if (!path) return null;
    try { localStorage.setItem(key, JSON.stringify({ p: path, t: Date.now() })); } catch (e) {}
    return `${STORE_URL}/tg/file/${path}`;
}
function applyThumbToContainer(url, ext, containerId) {
    const container = document.getElementById(containerId); if (!container) return;
    const iconFallback = VIDEO_EXTENSIONS.has(ext) ? 'movie' : 'image';
    const onErrorAttr = `onerror="handleThumbLoadError(this, '${containerId}', '${iconFallback}')"`;
    if (VIDEO_EXTENSIONS.has(ext)) {
        container.innerHTML = `<img src="${url}" style="width:100%; height:100%; object-fit:cover;" decoding="async" ${onErrorAttr}><div class="video-play-overlay"><div class="play-badge"><span class="material-symbols-rounded">play_arrow</span></div></div>`;
    }
    else if (IMAGE_EXTENSIONS.has(ext)) {
        container.innerHTML = `<img src="${url}" alt="Thumb" decoding="async" ${onErrorAttr}>`;
    }
}
function handleThumbLoadError(imgEl, containerId, iconName) {
    try {
        const p = String(imgEl.src).split('/tg/file/')[1];
        if (p) Object.keys(localStorage).forEach(k => {
            if (k.indexOf('thp_') !== 0) return;
            try { if (JSON.parse(localStorage.getItem(k)).p === decodeURI(p)) localStorage.removeItem(k); } catch (e) {}
        });
    } catch (e) {}
    for (const key in fileUrlCache) { if (fileUrlCache[key] === imgEl.src) delete fileUrlCache[key]; }
    const container = document.getElementById(containerId); if (!container) return;
    container.innerHTML = `<span class="material-symbols-rounded" style="font-size:42px;">${iconName}</span>`;
}

function openUploadModal() {
    isUploadCancelled = false; uploadQueue = []; uploadDispatchList = []; renderUploadQueue();
    const btn = document.getElementById('btn-upload'); if (btn) { btn.style.display = ''; btn.disabled = false; }
    const dropzone = document.getElementById('upload-dropzone'); if (dropzone) dropzone.style.display = '';
    document.getElementById('upload-modal').style.display = 'flex';
}
function closeUploadModal() {
    isUploadCancelled = true;
    activeUploadXhrs.forEach(x => { try { x.abort(); } catch (e) {} });
    activeUploadXhrs.clear();
    if (currentActiveXhr) { currentActiveXhr.abort(); currentActiveXhr = null; }
    document.getElementById('upload-modal').style.display = 'none';
    uploadQueue.forEach(it => { if (it.previewUrl) URL.revokeObjectURL(it.previewUrl); });
    uploadQueue = [];
    uploadDispatchList = [];
    sharedUploadActive = false;
}

function openSharedFabMenu() {
    if (sharedUploadFabRole !== 'edit') { showToast("Anda tidak memiliki akses Edit di folder ini.", true); return; }
    document.getElementById('shared-fab-menu-modal').style.display = 'flex';
}
function closeSharedFabMenu() { document.getElementById('shared-fab-menu-modal').style.display = 'none'; }

function openSharedUploadModal() {
    if (sharedUploadFabRole !== 'edit') { showToast("Anda tidak memiliki akses Edit di folder ini.", true); return; }
    sharedUploadActive = true;
    openUploadModal();
}

function openSharedCreateFolderModal() {
    if (sharedUploadFabRole !== 'edit') { showToast("Anda tidak memiliki akses Edit di folder ini.", true); return; }
    document.getElementById('shared-new-folder-name').value = '';
    document.getElementById('shared-folder-modal').style.display = 'flex';
    setTimeout(() => document.getElementById('shared-new-folder-name').focus(), 50);
}
function closeSharedCreateFolderModal() { document.getElementById('shared-folder-modal').style.display = 'none'; }

async function executeSharedCreateFolder() {
    const input = document.getElementById('shared-new-folder-name');
    const trimmed = (input.value || '').trim();
    if (!trimmed) return showToast("Nama folder tidak boleh kosong.", true);
    if (trimmed.length > 300) return showToast("Nama terlalu panjang (maksimal 300 karakter).", true);
    if (/[<>\/]/.test(trimmed)) return showToast("Nama tidak boleh mengandung karakter < > /.", true);
    const newPath = sharedCurrentPath ? (sharedCurrentPath + '/' + trimmed) : trimmed;
    closeSharedCreateFolderModal();
    showLoadingOverlay("Membuat folder...", false, false);
    const res = await callGasAPI('shared_create_folder', { folderPath: newPath, shareId: pendingShareCode, viewerUid: sharedViewerUid });
    setTimeout(hideLoadingOverlay, 0); // render di bawah ini sinkron; overlay menunggu DOM tenang
    if (res && res.success) {
        if (!sharedContentsCache.subfolders.includes(newPath)) sharedContentsCache.subfolders.push(newPath);
        showToast("Folder berhasil dibuat.", false);
        if (!sharedIsSelecting) renderSharedFolderBody({ item: { name: sharedCurrentFolderName, contents: sharedContentsCache }, ownerId: pendingShareResolved && pendingShareResolved.ownerId, ownerName: pendingShareResolved && pendingShareResolved.ownerName, role: sharedUploadFabRole }, pendingShareCode, sharedViewerUid, sharedCurrentPath);
    } else {
        showToast((res && res.message) || "Gagal membuat folder.", true);
    }
}

function handleMultiFileSelect(input) {
    if (!input.files || input.files.length === 0) return;
    for (let i = 0; i < input.files.length; i++) {
        const file = input.files[i];
        const rawName = file.name || "Berkas";
        const lastDot = rawName.lastIndexOf('.');
        const ext = lastDot !== -1 ? rawName.substring(lastDot + 1) : '';
        const pureName = lastDot !== -1 ? rawName.substring(0, lastDot) : rawName;
        const item = {
            qid: ++uploadQueueSeq, file: file, customName: pureName, ext: ext,
            status: 'selected',
            progressPercent: 0, loadedBytes: 0, statusText: '',
            previewUrl: null, thumbBlob: null,
            cancelRequested: false, activeXhr: null, thumbAbortController: null
        };
        uploadQueue.push(item);
        prepareQueueItemPreview(item);
    }
    renderUploadQueue();
    setTimeout(() => { input.value = ""; }, 500);
}

async function computeImagePreviewBlob_(fileInput, format) {
    let previewBlob = null;
    let extractedJpegFallback = null;
    const needsHeavyDecode = ['heic', 'heif', 'tif', 'tiff'].includes(format);
    const decodeTimeoutMs = needsHeavyDecode ? 60000 : 15000;

    try {
        previewBlob = await Promise.race([
            convertImageToWebP(fileInput, 5 * 1024 * 1024, format),
            new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), decodeTimeoutMs))
        ]);
    } catch (e) { previewBlob = null; }

    if (!previewBlob && ['cr2', 'nef', 'arw', 'dng', 'raw', 'rw2', 'orf', 'pef', 'srw', 'heic', 'heif'].includes(format)) {
        try {
            const u8 = await extractRawEmbeddedPreview(fileInput);
            if (u8) {
                const extracted = new Blob([u8], { type: 'image/jpeg' });
                extractedJpegFallback = extracted;
                try {
                    previewBlob = await Promise.race([
                        convertImageToWebP(extracted, 5 * 1024 * 1024),
                        new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 9000))
                    ]);
                } catch (e) { previewBlob = null; }
            }
        } catch (e) { }
    }

    if (!previewBlob && extractedJpegFallback) previewBlob = extractedJpegFallback;
    return previewBlob;
}

// Antrean kerja thumbnail (maks 2 sekaligus agar HP tidak berat)
const _prevJobs_ = []; let _prevActive_ = 0;
function prevRun_(fn) {
    return new Promise((res) => { _prevJobs_.push({ fn, res }); prevPump_(); });
}
function prevPump_() {
    while (_prevActive_ < 2 && _prevJobs_.length) {
        const j = _prevJobs_.shift(); _prevActive_++;
        j.fn().then(j.res, () => j.res(null)).finally(() => { _prevActive_--; prevPump_(); });
    }
}
function updateQueueThumb_(item) {
    const card = document.getElementById(`upload-queue-card-${item.qid}`);
    const box = card && card.querySelector('.upload-queue-thumb');
    if (!box) { renderUploadQueue(); return; }
    box.innerHTML = queueThumbInnerHTML_(item);
}
function queueThumbInnerHTML_(qItem) {
    const iconName = getFileIcon(qItem.ext);
    if (qItem.thumbLoading) return `<div class="uq-skel"></div>`;
    return qItem.previewUrl
        ? `<img src="${qItem.previewUrl}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'material-symbols-rounded',textContent:'${iconName}'}));">`
        : `<span class="material-symbols-rounded">${iconName}</span>`;
}
function prepareQueueItemPreview(item) {
    const format = (item.ext || '').toLowerCase();
    const isImg = IMAGE_EXTENSIONS.has(format);
    const isVid = VIDEO_EXTENSIONS.has(format) || (item.file.type || '').startsWith('video/');
    if (!isImg && !isVid) return;
    item.thumbLoading = true;
    item.thumbPromise = prevRun_(() => isImg ? computeImagePreviewBlob_(item.file, format) : generateVideoThumbnail(item.file)).then(blob => {
        item.thumbLoading = false;
        if (!uploadQueue.includes(item)) return blob;
        if (blob) { item.thumbBlob = blob; item.previewUrl = URL.createObjectURL(blob); }
        else if (isImg) { item.previewUrl = URL.createObjectURL(item.file); }
        updateQueueThumb_(item);
        return blob;
    });
}

function updateQueueName(index, newName) { if (uploadQueue[index]) uploadQueue[index].customName = newName; }
function removeFromQueue(index) {
    const item = uploadQueue[index];
    if (!item || item.status !== 'selected') return;
    if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    uploadQueue.splice(index, 1);
    renderUploadQueue();
}

function cancelQueueItem(index) {
    const item = uploadQueue[index];
    if (!item || (item.status !== 'queued' && item.status !== 'uploading')) return;
    item.cancelRequested = true;
    if (item.activeXhr) { try { item.activeXhr.abort(); } catch (e) {} }
    if (item.thumbAbortController) { try { item.thumbAbortController.abort(); } catch (e) {} }
    item.status = 'cancelled';
    item.statusText = 'Dibatalkan';
    renderUploadQueue();
    updateAggregateUploadUI();
}

function retryQueueItem(index) {
    const item = uploadQueue[index];
    if (!item || (item.status !== 'error' && item.status !== 'cancelled')) return;
    item.cancelRequested = false;
    item.activeXhr = null; item.thumbAbortController = null;
    item.progressPercent = 0; item.loadedBytes = 0; item.statusText = '';
    item.status = 'uploading';
    renderUploadQueue();
    runSingleItemUpload(item);
}

async function runSingleItemUpload(item) {
    let ok = false;
    try { ok = await processQueueItem(item, 1, 1); }
    catch (e) { ok = false; item.statusText = (e && e.message) || 'Gagal.'; }
    if (item.status !== 'cancelled') item.status = ok ? 'done' : 'error';
    renderUploadQueue();
    updateAggregateUploadUI();
    if (ok) scheduleRemoveQueueItem(item.qid);
}

function scheduleRemoveQueueItem(qid) {
    setTimeout(() => {
        const stillThere = uploadQueue.some(it => it.qid === qid);
        if (!stillThere) return;
        const cardEl = document.getElementById(`upload-queue-card-${qid}`);
        const finalize = () => {
            const idx = uploadQueue.findIndex(it => it.qid === qid);
            if (idx !== -1) {
                if (uploadQueue[idx].previewUrl) URL.revokeObjectURL(uploadQueue[idx].previewUrl);
                uploadQueue.splice(idx, 1);
            }
            renderUploadQueue();
        };
        if (cardEl) {
            cardEl.classList.add('uq-card-removing');
            setTimeout(finalize, 320);
        } else {
            finalize();
        }
    }, 1000);
}

function updateQueueItemProgress(qid, percent, statusText) {
    const bar = document.getElementById(`uq-bar-${qid}`);
    const txt = document.getElementById(`uq-text-${qid}`);
    if (bar) bar.style.width = percent + '%';
    if (txt && statusText !== undefined) txt.innerText = statusText;
}

function updateAggregateUploadUI() {
    const progressBar = document.getElementById('upload-progress-bar');
    const percentEl = document.getElementById('upload-percentage');
    const fileNameText = document.getElementById('upload-filename');
    if (!progressBar && !percentEl && !fileNameText) return;
    const refList = uploadDispatchList.length > 0 ? uploadDispatchList : uploadQueue;
    let totalBytes = 0, loadedBytes = 0, doneCount = 0, errorCount = 0, uploadingCount = 0;
    refList.forEach(it => {
        const size = it.file ? it.file.size : 0;
        totalBytes += size;
        if (it.status === 'done') { loadedBytes += size; doneCount++; }
        else if (it.status === 'error' || it.status === 'cancelled') { errorCount++; }
        else if (it.status === 'uploading') { uploadingCount++; loadedBytes += (it.loadedBytes || 0); }
    });
    const percent = totalBytes > 0 ? Math.min(100, (loadedBytes / totalBytes) * 100).toFixed(1) : 0;
    if (progressBar) progressBar.style.width = percent + '%';
    if (percentEl) percentEl.innerText = percent + '%';
    if (fileNameText) fileNameText.innerText = `${doneCount}/${refList.length} selesai${errorCount ? ', ' + errorCount + ' gagal/dibatalkan' : ''}`;

    // Info realtime untuk user selama proses upload (pengganti pesan "Selesai!")
    const liveEl = document.getElementById('upload-status-text');
    if (liveEl) {
        const now = Date.now();
        if (!_aggSpeed_.t || loadedBytes < _aggSpeed_.bytes) {
            _aggSpeed_ = { t: now, bytes: loadedBytes, bps: 0 };
        } else if (now - _aggSpeed_.t >= 700) {
            const inst = (loadedBytes - _aggSpeed_.bytes) / ((now - _aggSpeed_.t) / 1000);
            _aggSpeed_.bps = _aggSpeed_.bps ? (_aggSpeed_.bps * 0.6 + inst * 0.4) : inst;
            _aggSpeed_.t = now; _aggSpeed_.bytes = loadedBytes;
        }
        const waiting = refList.some(it => it.status === 'queued' || it.status === 'uploading');
        if (waiting) measurePing_();
        if (!waiting) {
            liveEl.innerText = '';
        } else {
            const parts = [`Ping ${_pingMs_ != null ? _pingMs_ + ' ms' : '-'}`];
            parts.push(`${formatBytes(_aggSpeed_.bps > 0 ? _aggSpeed_.bps : 0)}/s`);
            liveEl.innerText = parts.join(' • ');
        }
    }
}

function renderUploadQueue() {
    const container = document.getElementById('upload-queue-list');
    if (uploadQueue.length === 0) { container.innerHTML = ``; return; }
    let htmlContent = '';
    uploadQueue.forEach((qItem, index) => {
        const thumbInner = queueThumbInnerHTML_(qItem);

        let statusHTML;
        if (qItem.status === 'selected') {
            statusHTML = '';
        } else if (qItem.status === 'done') {
            statusHTML = `<div class="uq-status uq-status-done"><span class="material-symbols-rounded" style="font-size:15px;">check_circle</span> Selesai</div>`;
        } else if (qItem.status === 'error') {
            statusHTML = `<div class="uq-status uq-status-error"><span class="material-symbols-rounded" style="font-size:15px;">error</span> ${escapeHtml(qItem.statusText || 'Gagal')}</div>`;
        } else if (qItem.status === 'cancelled') {
            statusHTML = `<div class="uq-status uq-status-cancelled"><span class="material-symbols-rounded" style="font-size:15px;">cancel</span> Dibatalkan</div>`;
        } else if (qItem.status === 'uploading') {
            statusHTML = `
                <div class="progress-track" style="height:5px; margin-top:6px;"><div class="progress-fill is-uploading" id="uq-bar-${qItem.qid}" style="width:${qItem.progressPercent || 0}%;"></div></div>
                <div class="uq-status" id="uq-text-${qItem.qid}" style="margin-top:3px;">${escapeHtml(qItem.statusText || 'Mengunggah...')}</div>`;
        } else {
            statusHTML = `<div class="uq-status uq-status-queued"><span class="material-symbols-rounded" style="font-size:15px;">schedule</span> Menunggu giliran</div>`;
        }

        const canEditName = qItem.status === 'selected';
        const nameField = canEditName
            ? `<div class="inline-input-group" style="margin-bottom:0;">
                   <input type="text" value="${escapeHtml(qItem.customName)}" oninput="updateQueueName(${index}, this.value)" placeholder="Nama berkas...">
                   <span class="ext-label">${escapeHtml(qItem.ext ? '.' + qItem.ext : '')}</span>
               </div>`
            : `<div class="uq-name">${nameExtHTML_(qItem.customName, qItem.ext)}</div>`;

        let actionHTML;
        if (qItem.status === 'selected') {
            actionHTML = `<button class="icon-btn" style="color:var(--danger); padding:8px; background:var(--danger-light); border-radius:var(--radius-sm); flex-shrink:0;" onclick="removeFromQueue(${index})" title="Hapus"><span class="material-symbols-rounded" style="font-size:18px;">delete</span></button>`;
        } else if (qItem.status === 'queued' || qItem.status === 'uploading') {
            actionHTML = `<button class="icon-btn" style="color:var(--text-muted); padding:8px; border-radius:var(--radius-sm); flex-shrink:0;" onclick="cancelQueueItem(${index})" title="Batalkan"><span class="material-symbols-rounded" style="font-size:18px;">close</span></button>`;
        } else if (qItem.status === 'error' || qItem.status === 'cancelled') {
            actionHTML = `<button class="icon-btn" style="color:var(--primary); padding:8px; background:var(--primary-light,rgba(52,211,153,0.12)); border-radius:var(--radius-sm); flex-shrink:0;" onclick="retryQueueItem(${index})" title="Ulangi"><span class="material-symbols-rounded" style="font-size:18px;">refresh</span></button>`;
        } else {
            actionHTML = '';
        }

        const cardClass = 'upload-queue-card' + (qItem.status === 'cancelled' ? ' uq-cancelled' : '');
        htmlContent += `
            <div class="${cardClass}" id="upload-queue-card-${qItem.qid}">
                <div class="upload-queue-thumb">${thumbInner}</div>
                <div class="upload-queue-info">
                    ${nameField}
                    <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${formatBytes(qItem.file ? qItem.file.size : 0)}</div>
                    ${statusHTML}
                </div>
                ${actionHTML}
            </div>`;
    });
    container.innerHTML = htmlContent;
}

let lastKnownUploadSpeedBps = 0;

function uploadChunkXHR(formData, startBytes, totalFileSize, onProgress, forceWorker, item) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        activeUploadXhrs.add(xhr);
        if (item) item.activeXhr = xhr;

        const activeWorker = forceWorker || getRandomWorker();
        const uploadUrl = `${STORE_URL}/upload`;

        xhr.open("POST", uploadUrl);

        const docBlob = (typeof formData.get === 'function') ? formData.get('document') : null;
        const chunkSize = docBlob ? docBlob.size : 0;
        const sendStart = Date.now();
        let gotRealEvent = false;
        let lastLoaded = 0;

        const emit = (loadedInChunk) => {
            if (loadedInChunk < lastLoaded) return;
            lastLoaded = loadedInChunk;
            const loadedTotal = startBytes + loadedInChunk;
            if (typeof onProgress === 'function') onProgress(loadedTotal, totalFileSize);
        };

        xhr.upload.onprogress = (e) => {
            gotRealEvent = true;
            const elapsed = (Date.now() - sendStart) / 1000;
            if (elapsed > 0 && e.loaded > 0) lastKnownUploadSpeedBps = e.loaded / elapsed;
            emit(e.loaded || 0);
        };

        const fallbackSpeed = lastKnownUploadSpeedBps > 0 ? lastKnownUploadSpeedBps : (300 * 1024);
        const fallbackTimer = setInterval(() => {
            if (gotRealEvent) { clearInterval(fallbackTimer); return; }
            const elapsed = (Date.now() - sendStart) / 1000;
            const estLoaded = Math.min(chunkSize * 0.95, fallbackSpeed * elapsed);
            emit(estLoaded);
        }, 350);

        xhr.onload = () => {
            clearInterval(fallbackTimer);
            activeUploadXhrs.delete(xhr);
            if (item && item.activeXhr === xhr) item.activeXhr = null;
            if (xhr.status !== 200) {
                let detail = '';
                try {
                    const errJson = JSON.parse(xhr.responseText);
                    detail = errJson.description || errJson.error || (typeof errJson === 'string' ? errJson : '');
                } catch (e) { detail = (xhr.responseText || '').slice(0, 200); }
                return reject(new Error('HTTP ' + xhr.status + (detail ? (': ' + detail) : '')));
            }
            try {
                const json = JSON.parse(xhr.responseText);
                if (!json.ok) return reject(new Error('Error Telegram: ' + (json.description || JSON.stringify(json)).toString().slice(0,200)));
                emit(chunkSize);
                resolve(json);
            } catch (e) { reject(e); }
        };

        xhr.onerror = () => { clearInterval(fallbackTimer); activeUploadXhrs.delete(xhr); if (item && item.activeXhr === xhr) item.activeXhr = null; reject(new Error('Koneksi terputus saat mengunggah')); };
        xhr.onabort = () => { clearInterval(fallbackTimer); activeUploadXhrs.delete(xhr); if (item && item.activeXhr === xhr) item.activeXhr = null; reject(new Error('Upload dibatalkan.')); };

        xhr.send(formData);
    });
}

function generateVideoThumbnail(file) {
    return new Promise((resolve) => {
        const video = document.createElement('video');
        video.style.position = 'fixed'; video.style.top = '-9999px';
        video.style.width = '1px'; video.style.height = '1px';
        video.muted = true; video.playsInline = true;

        const url = URL.createObjectURL(file);
        let isResolved = false; let timeoutId;

        const cleanup = (result) => {
            if (isResolved) return;
            isResolved = true;
            clearTimeout(timeoutId);
            URL.revokeObjectURL(url);
            if (video.parentNode) video.parentNode.removeChild(video);
            resolve(result);
        };

        timeoutId = setTimeout(() => cleanup(null), 8000);

        video.addEventListener('loadeddata', () => {
            try {
                video.currentTime = 0.1;
            } catch (e) { cleanup(null); }
        });

        video.addEventListener('seeked', () => {
            if (isResolved) return;

            setTimeout(() => {
                try {
                    const canvas = document.createElement('canvas');
                    let w = video.videoWidth || 640; let h = video.videoHeight || 360;

                    if (w > 800 || h > 800) {
                        const ratio = Math.min(800 / w, 800 / h);
                        w = Math.round(w * ratio); h = Math.round(h * ratio);
                    }

                    canvas.width = w; canvas.height = h;
                    const ctx = canvas.getContext('2d');

                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

                    canvas.toBlob(async (blob) => {
                        if (!blob) return cleanup(null);
                        try {
                            const converted = await convertImageToWebP(blob, 5 * 1024 * 1024);
                            cleanup(converted || blob);
                        }
                        catch (e) { cleanup(blob); }
                    }, 'image/jpeg', 0.9);
                } catch (e) { cleanup(null); }
            }, 400);
        });

        video.addEventListener('error', () => cleanup(null));
        video.addEventListener('abort', () => cleanup(null));
        video.src = url;
        document.body.appendChild(video);
        video.load();
    });
}

// Thumbnail yang baru jadi langsung dimasukkan ke kotak kecil di kiri kartu antrean.
function setQueueItemThumb_(item, blob) {
    if (!item || !blob || !uploadQueue.includes(item)) return;
    if (item.thumbBlob === blob && item.previewUrl) return;
    const old = item.previewUrl;
    item.thumbBlob = blob;
    item.previewUrl = URL.createObjectURL(blob);
    if (old) { try { URL.revokeObjectURL(old); } catch (e) {} }
    renderUploadQueue();
}

// Jalur abu tipis di bawah loading upload (penanda panjang maksimal), tanpa bayangan.
(function injectUploadBarStyles_() {
    const st = document.createElement('style');
    st.textContent = `
        .uq-skel { width:100%; height:100%; min-height:40px; border-radius:inherit; background:linear-gradient(90deg, rgba(148,163,184,.16) 25%, rgba(148,163,184,.34) 50%, rgba(148,163,184,.16) 75%); background-size:200% 100%; animation:uqSkel 1.2s ease-in-out infinite; }
        @keyframes uqSkel { 0% { background-position:200% 0; } 100% { background-position:-200% 0; } }
        #upload-progress-box .progress-track, .upload-queue-card .progress-track {
            background: linear-gradient(rgba(148,163,184,.22), rgba(148,163,184,.22)) bottom / 100% 1px no-repeat;
        }
    `;
    document.head.appendChild(st);
})();

// Ping ke Worker, diperbarui tiap ~3 detik selama upload.
let _pingMs_ = null, _pingBusy_ = false, _pingAt_ = 0;
async function measurePing_() {
    if (_pingBusy_ || Date.now() - _pingAt_ < 3000) return;
    _pingBusy_ = true; _pingAt_ = Date.now();
    try {
        const t0 = performance.now();
        await fetch(STORE_URL + '/?ping=' + Date.now(), { method: 'GET', mode: 'no-cors', cache: 'no-store' });
        _pingMs_ = Math.round(performance.now() - t0);
    } catch (e) { _pingMs_ = null; }
    _pingBusy_ = false;
}

let _aggSpeed_ = { t: 0, bytes: 0, bps: 0 };

async function startMultiUpload() {
    if (uploadQueue.length === 0) return showToast("Pilih file terlebih dahulu!", true);
    if (isUploadInProgress) return;

    for (let i = uploadQueue.length - 1; i >= 0; i--) {
        const it = uploadQueue[i];
        if (it.status !== 'selected') continue;
        const f = it.file;
        if (!f || f.size === 0) {
            showToast(`${it.customName}: file 0 byte / belum sepenuhnya terunduh (biasanya file iCloud/Files yang belum dibuka). Buka dulu filenya di app Files/Photos sampai terlihat penuh, lalu upload ulang.`, true);
            if (it.previewUrl) URL.revokeObjectURL(it.previewUrl);
            uploadQueue.splice(i, 1);
        }
    }
    const dispatchList = uploadQueue.filter(it => it.status === 'selected');
    if (dispatchList.length === 0) return;

    isUploadInProgress = true;
    isUploadCancelled = false;
    lastUploadFailureMessage = null;
    _aggSpeed_ = { t: 0, bytes: 0, bps: 0 };

    const btn = document.getElementById('btn-upload');
    btn.disabled = true;
    btn.style.display = 'none';
    const dropzone = document.getElementById('upload-dropzone');
    if (dropzone) dropzone.style.display = 'none';
    const box = document.getElementById('upload-progress-box');
    box.style.display = 'block';

    dispatchList.forEach(it => {
        it.status = 'queued'; it.progressPercent = 0; it.loadedBytes = 0; it.statusText = '';
        it.cancelRequested = false; it.activeXhr = null; it.thumbAbortController = null;
    });
    uploadDispatchList = dispatchList;
    renderUploadQueue();
    updateAggregateUploadUI();

    const totalFiles = dispatchList.length;
    let successCount = 0;
    let nextIndex = 0;

    async function worker() {
        while (true) {
            if (isUploadCancelled) return;
            const myIndex = nextIndex++;
            if (myIndex >= dispatchList.length) return;
            const item = dispatchList[myIndex];
            if (item.status === 'cancelled' || item.cancelRequested) continue;
            item.status = 'uploading';
            renderUploadQueue();
            let ok = false;
            try { ok = await processQueueItem(item, myIndex + 1, totalFiles); }
            catch (e) { ok = false; item.statusText = (e && e.message) || 'Gagal.'; }
            if (item.status !== 'cancelled') item.status = ok ? 'done' : 'error';
            if (ok) successCount++;
            renderUploadQueue();
            updateAggregateUploadUI();
            if (ok) scheduleRemoveQueueItem(item.qid);
        }
    }

    const workerCount = Math.min(MAX_CONCURRENT_UPLOADS, dispatchList.length);
    const runners = [];
    for (let w = 0; w < workerCount; w++) runners.push(worker());
    await Promise.all(runners);
    uploadDispatchList = [];

    btn.style.display = ''; btn.disabled = false;
    if (dropzone) dropzone.style.display = '';

    if (isUploadCancelled) {
        showToast(lastUploadFailureMessage ? `Upload berhenti: ${lastUploadFailureMessage}` : "Proses upload dibatalkan.", true);
        lastUploadFailureMessage = null;
        box.style.display = 'none'; isUploadInProgress = false;
        renderUploadQueue();
    } else {
        const failCount = totalFiles - successCount;
        const sText = document.getElementById('upload-status-text');
        if (sText) sText.innerText = failCount > 0 ? `${failCount} berkas gagal/dibatalkan` : '';
        if (sharedUploadActive) {
            if (!sharedIsSelecting) renderSharedFolderBody({ item: { name: sharedCurrentFolderName, contents: sharedContentsCache }, ownerId: pendingShareResolved && pendingShareResolved.ownerId, ownerName: pendingShareResolved && pendingShareResolved.ownerName, role: sharedUploadFabRole }, sharedUploadShareId, sharedViewerUid, sharedCurrentPath);
        } else {
            renderUI();
            await syncData();
        }
        isUploadInProgress = false;
        if (failCount > 0) {
            renderUploadQueue();
        } else {
            setTimeout(() => { closeUploadModal(); box.style.display = 'none'; uploadQueue = []; }, 800);
        }
    }
}

async function processQueueItem(item, currentIdx, totalFiles) {
    item.metaAttempted = false; item.uploadFileId = null; item.paused = false;
    const isShared = sharedUploadActive, shareId = sharedUploadShareId, viewerUid = sharedUploadViewerUid, ownerId = currentOwnerId;
    let ok = false;
    try { ok = await processQueueItemInner_(item, currentIdx, totalFiles); }
    catch (e) { ok = false; item.statusText = (e && e.message) || 'Gagal.'; }
    if (!ok && item.metaAttempted && item.uploadFileId) cleanupOrphanUpload_(item.uploadFileId, isShared, shareId, viewerUid, ownerId);
    return ok;
}
async function cleanupOrphanUpload_(fileId, isShared, shareId, viewerUid, ownerId) {
    const payload = isShared ? { fileId, shareId, viewerUid } : { fileId, ownerId };
    for (let i = 0; i < 4; i++) {
        const res = await callGasAPI('cleanup_upload', payload);
        if (res && (res.success || !res.networkError)) break;
        await waitForConnection_(() => false, 60000);
    }
    if (isShared) sharedContentsCache.files = (sharedContentsCache.files || []).filter(f => f.id !== fileId);
    else if (stateArray && stateArray.active) stateArray.active = stateArray.active.filter(f => f.id !== fileId);
}

async function processQueueItemInner_(item, currentIdx, totalFiles) {
    { const masalah = storeUrlProblem_(); if (masalah) { item.statusText = masalah; showToast(masalah, true); return false; } }
    const isSharedUp = sharedUploadActive, shareIdUp = sharedUploadShareId, viewerUidUp = sharedUploadViewerUid;
    const fileInput = item.file;
    const customName = item.customName.trim() || fileInput.name.split('.')[0];
    const format = item.ext.toLowerCase();
    const folderTarget = sharedUploadActive ? sharedCurrentPath : ((currentTab === 'home') ? currentPath : '');
    const uniqueId = 'FILE_' + serverNow_() + '_' + item.qid;
    item.uploadFileId = uniqueId;
    const prefix = totalFiles > 1 ? `[${currentIdx}/${totalFiles}] ` : '';
    let itemCancelled = false;

    const setStatusText = (txt) => { item.statusText = txt; updateQueueItemProgress(item.qid, item.progressPercent, txt); };
    setStatusText(`${prefix}Mengupload files...`);

    let thumbTelegramId = null;

    if (fileInput.type.startsWith('video/') || VIDEO_EXTENSIONS.has(format)) {
        let thumbBlob = item.thumbBlob || (item.thumbPromise ? await item.thumbPromise : await generateVideoThumbnail(fileInput));

        if (isUploadCancelled || item.cancelRequested) return false;

        if (thumbBlob) {
            setQueueItemThumb_(item, thumbBlob);
            const fdThumb = new FormData();
            fdThumb.append('chat_id', TELEGRAM_CHAT_ID);
            fdThumb.append('document', thumbBlob, 'cover.dat');

            const activeWorker = getRandomWorker();
            const uploadUrl = `${STORE_URL}/upload`;
            item.thumbAbortController = new AbortController();
            try {
                const tRes = await fetch(uploadUrl, { method: 'POST', body: fdThumb, signal: item.thumbAbortController.signal }).then(r => r.json());
                if (tRes.ok) {
                    if (tRes.result.document) thumbTelegramId = tRes.result.document.file_id;
                    else if (tRes.result.sticker) thumbTelegramId = tRes.result.sticker.file_id;
                }
            } catch (e) { console.error("Gagal upload thumb", e); }
            item.thumbAbortController = null;
        }
    }
    else if (IMAGE_EXTENSIONS.has(format)) {
        let previewBlob = item.thumbPromise ? await item.thumbPromise : await computeImagePreviewBlob_(fileInput, format);

        if (previewBlob) {
            setQueueItemThumb_(item, previewBlob);
            const fdThumb = new FormData();
            fdThumb.append('chat_id', TELEGRAM_CHAT_ID);
            fdThumb.append('document', previewBlob, 'cover.dat');

            const activeWorker = getRandomWorker();
            const uploadUrl = `${STORE_URL}/upload`;
            item.thumbAbortController = new AbortController();
            try {
                const tRes = await fetch(uploadUrl, { method: 'POST', body: fdThumb, signal: item.thumbAbortController.signal }).then(r => r.json());
                if (tRes.ok) {
                    if (tRes.result.document) thumbTelegramId = tRes.result.document.file_id;
                    else if (tRes.result.sticker) thumbTelegramId = tRes.result.sticker.file_id;
                }
            } catch (e) { console.error("Gagal upload thumb", e); }
            item.thumbAbortController = null;
        }
    }

    if (isUploadCancelled || item.cancelRequested) return false;

    setStatusText(`${prefix}Mengupload files...`);
    const totalChunks = Math.ceil(fileInput.size / CHUNK_SIZE);
    const uploadedChunks = [];
    let bytesSoFar = 0;
    let fileStartTime = Date.now();

    const CHUNK_MAX_ATTEMPTS = Math.max(3, WORKER_POOL.length * 2);
    for (let i = 0; i < totalChunks; i++) {
        if (isUploadCancelled || itemCancelled || item.cancelRequested) break;
        let chunkBlob = fileInput.slice(i * CHUNK_SIZE, Math.min((i + 1) * CHUNK_SIZE, fileInput.size));

        try {
            const buf = await chunkBlob.arrayBuffer();
            if (!buf || buf.byteLength === 0) {
                throw new Error('Bagian file ini terbaca 0 byte oleh browser (kemungkinan masalah akses file di iOS/Safari). Coba pilih ulang filenya, atau buka dulu file aslinya di app Foto/Files sebelum upload.');
            }
            chunkBlob = new Blob([buf], { type: chunkBlob.type || 'application/octet-stream' });
        } catch (readErr) {
            itemCancelled = true;
            item.statusText = readErr.message || 'Gagal membaca isi file dari device.';
            setStatusText(item.statusText);
            showToast(`${customName}: ${item.statusText}`, true);
            break;
        }

        const caption = `[${uniqueId}] ${customName}.${format} - Part ${i + 1}/${totalChunks}`;

        let chunkResult = null;
        let chunkErr = null;
        let pauseRounds = 0, fastRounds = 0;
        while (true) {
        chunkResult = null; chunkErr = null;
        for (let attempt = 0; attempt < CHUNK_MAX_ATTEMPTS; attempt++) {
            if (isUploadCancelled || itemCancelled || item.cancelRequested) break;
            const fd = new FormData();
            fd.append('chat_id', TELEGRAM_CHAT_ID);
            fd.append('document', chunkBlob, `part_${i + 1}.dat`);
            fd.append('caption', caption);
            const targetWorker = WORKER_POOL[attempt % WORKER_POOL.length];

            if (attempt > 0) setStatusText(`${prefix}Percobaan ulang chunk ${i + 1}/${totalChunks} (server ${(attempt % WORKER_POOL.length) + 1}/${WORKER_POOL.length})...`);

            try {
                chunkResult = await uploadChunkXHR(fd, bytesSoFar, fileInput.size, (loaded, total) => {
                    let percent = (loaded / total) * 100;
                    if (percent > 99) percent = 99;
                    percent = Number(percent.toFixed(1));
                    item.progressPercent = percent;
                    item.loadedBytes = loaded;

                    let now = Date.now();
                    let elapsed = (now - fileStartTime) / 1000;
                    let etaString = "Menghitung...";
                    if (elapsed > 0.5 && loaded > 0) {
                        let speed = loaded / elapsed;
                        let remaining = total - loaded;
                        let eta = remaining / speed;
                        if (eta !== Infinity && !isNaN(eta)) {
                            let mins = Math.floor(eta / 60);
                            let secs = Math.floor(eta % 60);
                            etaString = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
                        }
                    }
                    updateQueueItemProgress(item.qid, percent, `${prefix}${percent}% • ETA ${etaString}`);
                    updateAggregateUploadUI();
                }, targetWorker, item);
                chunkErr = null;
                break;
            } catch (e) {
                chunkErr = e;
                if (attempt < CHUNK_MAX_ATTEMPTS - 1 && !isUploadCancelled && !itemCancelled && !item.cancelRequested) {
                    await sleep(600 * (attempt + 1));
                }
            }
        }

        if (!chunkErr) break;
        if (isUploadCancelled || itemCancelled || item.cancelRequested) break;
        const errMsg = String((chunkErr && chunkErr.message) || chunkErr || '');
        const httpLimit = /HTTP (429|5\d\d)/i.test(errMsg);
        if (!isNetworkishError_(chunkErr) || pauseRounds >= 40 || fastRounds >= 8 || (httpLimit && pauseRounds >= 8)) break;
        // KONEKSI PUTUS/LAG: jangan mengulang dari awal & jangan gagal. Bagian
        // yang sudah terkirim (uploadedChunks) tetap aman di memori; upload
        // JEDA di sini, lalu lanjut dari bagian yang sama begitu tersambung.
        pauseRounds++;
        item.paused = true;
        if (httpLimit) {
            const ra = errMsg.match(/retry after (\d+)/i);
            const detik = ra ? Math.min(120, Number(ra[1]) + 1) : Math.min(60, 5 * Math.pow(2, pauseRounds - 1));
            for (let d = detik; d > 0 && !(isUploadCancelled || itemCancelled || item.cancelRequested); d--) {
                setStatusText(`${prefix}⏸ Server sibuk (${errMsg.slice(0, 60)}). Coba lagi ${d}s...`);
                await sleep(1000);
            }
        }
        item.loadedBytes = bytesSoFar;
        item.progressPercent = Math.min(99, Number(((bytesSoFar / fileInput.size) * 100).toFixed(1)));
        setStatusText(`${prefix}⏸ Terjeda ${item.progressPercent}% — ${errMsg.slice(0, 70)}. Lanjut otomatis saat tersambung...`);
        updateAggregateUploadUI();
        const tWait0 = Date.now();
        const backOnline = await waitForConnection_(() => isUploadCancelled || itemCancelled || item.cancelRequested);
        if (Date.now() - tWait0 < 4000 && !httpLimit) fastRounds++; else fastRounds = 0;
        item.paused = false;
        if (!backOnline) break;
        setStatusText(`${prefix}Tersambung lagi, melanjutkan bagian ${i + 1}/${totalChunks}...`);
        }
        if (chunkErr) {
            itemCancelled = true;
            // Kalau ini akibat pengguna sendiri menekan tombol Batalkan, status
            // & pesannya sudah diset duluan oleh cancelQueueItem() ("Dibatalkan")
            // -- jangan ditimpa jadi pesan error teknis + jangan munculkan toast.
            if (!item.cancelRequested) {
                let petunjuk = '';
                if (/HTTP 405|HTTP 404/i.test(chunkErr.message)) petunjuk = ' — request nyasar ke hosting web: cek STORE_URL (harus URL Worker).';
                else if (/Koneksi terputus|Failed to fetch|Load failed|NetworkError/i.test(chunkErr.message)) petunjuk = ' — Worker tidak terjangkau: cek STORE_URL, deploy Worker, dan koneksi.';
                else if (/HTTP (401|403)/i.test(chunkErr.message)) petunjuk = ' — cek secret BOT_TOKEN di Worker.';
                item.statusText = `Gagal (chunk ${i + 1}/${totalChunks}): ${chunkErr.message}${petunjuk}`;
                setStatusText(item.statusText);
                showToast(`${customName}: upload gagal dan dihentikan (${chunkErr.message})`, true);
            }
            break;
        }

        uploadedChunks.push({ part: i + 1, telegramFileId: chunkResult.result.document.file_id });
        bytesSoFar += chunkBlob.size;
    }

    if (isUploadCancelled) return false;
    if (itemCancelled) return false;
    if (item.cancelRequested) return false;

    if (uploadedChunks.length) {
        uploadedChunks[0].up = wibIso_(serverNow_());
    }
    item.metaAttempted = true;
    setStatusText(`${prefix}Mengupload files...`);
    const fileEntry = { id: uniqueId, name: customName, originalName: fileInput.name, format: format, folder: folderTarget, size: fileInput.size, thumbId: thumbTelegramId };
    const pushToLocalCache = () => {
        if (isSharedUp) { if (!sharedContentsCache.files.some(f => f.id === uniqueId)) sharedContentsCache.files.push(fileEntry); }
        else { if (!stateArray.active.some(f => f.id === uniqueId)) stateArray.active.push(fileEntry); }
    };
    const metaAction = isSharedUp ? 'shared_save_metadata' : 'save_metadata';
    const metaPayload = isSharedUp
        ? { fileId: uniqueId, customName: customName, originalName: fileInput.name, format: format, folder: folderTarget, fileSize: fileInput.size, totalChunks: totalChunks, chunks: uploadedChunks, thumbId: thumbTelegramId, shareId: shareIdUp, viewerUid: viewerUidUp }
        : { fileId: uniqueId, customName: customName, originalName: fileInput.name, format: format, folder: folderTarget, fileSize: fileInput.size, totalChunks: totalChunks, chunks: uploadedChunks, thumbId: thumbTelegramId, ownerId: currentOwnerId };
    metaPayload.reqId = newReqId_();

    const aborted = () => isUploadCancelled || item.cancelRequested;
    const savePromise = (async () => {
        let r;
        while (true) {
            r = await saveMetadataViaForm({ ...metaPayload }, metaAction);
            if (r && r.networkError && !aborted()) {
                item.paused = true;
                setStatusText(`${prefix}⏸ Terjeda — koneksi terputus saat menyimpan data. Lanjut otomatis...`);
                const back = await waitForConnection_(aborted, 10 * 60 * 1000);
                item.paused = false;
                if (!back) return r;
                setStatusText(`${prefix}Mengupload files...`);
                continue;
            }
            return r;
        }
    })().then(r => ({ kind: 'save', r })).catch(e => ({ kind: 'save', r: { success: false, message: (e && e.message) || 'Gagal.' } }));

    let watching = true;
    const watchPromise = (async () => {
        await sleep(900);
        while (watching && !aborted()) {
            try {
                const raw = await fetchRawData_();
                if ((raw.fileRows || []).some(r => String(r[0] || '').trim() === uniqueId)) return { kind: 'seen' };
            } catch (e) { }
            await sleep(1200);
        }
        return { kind: 'stopped' };
    })();

    let first = await Promise.race([savePromise, watchPromise]);
    if (first.kind === 'stopped') first = await savePromise;
    watching = false;

    if (first.kind === 'seen') {
        pushToLocalCache();
        item.progressPercent = 100;
        return true;
    }

    const metaRes = first.r;
    if (metaRes && metaRes.success !== false) {
        pushToLocalCache();
        item.progressPercent = 100;
        return true;
    }
    if (metaRes && metaRes.cancelled) return false;

    const verifyRes = isSharedUp
        ? await callGasAPI('get_chunks', { fileId: uniqueId, shareId: shareIdUp, viewerUid: viewerUidUp })
        : await callGasAPI('get_chunks', { fileId: uniqueId, ownerId: currentOwnerId });
    if (verifyRes && verifyRes.success) {
        pushToLocalCache();
        item.progressPercent = 100;
        return true;
    }
    item.statusText = `Metadata gagal disimpan: ${(metaRes && metaRes.message) || 'semua server penuh/limit'}`;
    setStatusText(item.statusText);
    showToast(`Gagal menyimpan metadata untuk ${customName}: ${(metaRes && metaRes.message) || 'semua server penuh/limit'}.`, true);
    return false;
}

function openCreateFolderModal() { document.getElementById('folder-modal').style.display = 'flex'; }
function closeCreateFolderModal() { document.getElementById('folder-modal').style.display = 'none'; }

// Snapshot pengaturan yang tersimpan. Link ditampilkan selama pengaturan di layar SAMA dengan
// kondisi tersimpan (mis. item turunan yang sudah publik karena folder induknya) -- tidak perlu
// menekan Simpan. Link baru disembunyikan kalau pengguna benar-benar mengubah sesuatu.
function snapshotShareCtx_() {
    return {
        privacy: shareCtx.privacy,
        linkRole: shareCtx.linkRole,
        users: JSON.stringify((shareCtx.allowedUsers || []).map(u => u.uid + ':' + u.role).sort())
    };
}
function shareUnchanged_() {
    const o = shareCtx.orig;
    if (!o) return !shareCtx.isDirty;
    const cur = snapshotShareCtx_();
    return cur.privacy === o.privacy && cur.linkRole === o.linkRole && cur.users === o.users;
}
async function openShareModal(itemType) {
    closeFileOptions(); closeFolderOptions();
    let targetId = itemType === 'file' ? selectedFileForAction.id : selectedFolderForAction;

    let itemObj = itemType === 'folder'
        ? stateArray.folders.find(f => f.path === targetId)
        : stateArray.active.find(f => f.id === targetId);

    shareCtx = { itemType: itemType, itemId: targetId, privacy: 'private', allowedUsers: [], shareId: null, isDirty: false, linkRole: 'view' };

    if (itemObj && itemObj.shareInfo) {
        shareCtx.privacy = itemObj.shareInfo.privacy;
        shareCtx.shareId = itemObj.shareInfo.isInherited ? null : itemObj.shareInfo.shareId;
        shareCtx.linkRole = itemObj.shareInfo.linkRole === 'edit' ? 'edit' : 'view';
        try { shareCtx.allowedUsers = JSON.parse(itemObj.shareInfo.allowedUsers || '[]'); } catch(e){}
        shareCtx.allowedUsers = shareCtx.allowedUsers.map(u => ({ uid: u.uid, username: u.username, role: u.role === 'edit' ? 'edit' : 'view' }));
    }
    shareCtx.inheritedLink = '';
    if (itemObj && itemObj.shareInfo && itemObj.shareInfo.isInherited && itemObj.shareInfo.shareId && itemObj.shareInfo.privacy !== 'private') {
        if (itemType === 'folder') shareCtx.inheritedLink = deepLinkFor_(itemObj.shareInfo.shareId, itemObj.id, targetId, '');
        else {
            const fp = (itemObj.folder && itemObj.folder !== '#*null*#') ? itemObj.folder : '';
            const fo = fp ? stateArray.folders.find(x => x.path === fp) : null;
            shareCtx.inheritedLink = deepLinkFor_(itemObj.shareInfo.shareId, fo && fo.id, fp, itemObj.id);
        }
    }
    shareCtx.orig = snapshotShareCtx_();

    let displayName = itemType === 'file'
        ? (selectedFileForAction.name + (selectedFileForAction.format ? '.' + selectedFileForAction.format : ''))
        : targetId.split('/').pop();

    setNameExt_(document.getElementById('share-modal-title'),
        itemType === 'file' ? selectedFileForAction.name : targetId.split('/').pop(),
        itemType === 'file' ? selectedFileForAction.format : '', 'Bagikan "', '"');
    document.getElementById('share-modal').style.display = 'flex';
    document.getElementById('share-link-box').style.display = 'none';

    renderShareModalState();
}
function closeShareModal() { document.getElementById('share-modal').style.display = 'none'; document.getElementById('user-search-results').style.display = 'none'; avCacheSweep_(); }

function selectPrivacy(privacy) {
    shareCtx.privacy = privacy;
    shareCtx.isDirty = true;
    renderShareModalState();
}
function toggleLinkRole() {
    shareCtx.linkRole = shareCtx.linkRole === 'edit' ? 'view' : 'edit';
    shareCtx.isDirty = true;

    renderShareModalState();
}

function toggleUserRole(idx) {
    const u = shareCtx.allowedUsers[idx]; if (!u) return;
    u.role = (u.role === 'edit') ? 'view' : 'edit';
    shareCtx.isDirty = true;
    renderAllowedUsersList();
}
const PRIVACY_DESC = {
    private: 'Cuma bisa dibuka dari akun Anda sendiri.',
    link: 'Siapapun dengan link ini bisa membuka, tanpa perlu login.',
    restricted: 'Hanya akun tertentu yang bisa membuka (maks. 10 orang).'
};

function renderShareModalState() {
    const select = document.getElementById('share-privacy-select');
    if (select) select.value = shareCtx.privacy;

    const descEl = document.getElementById('share-privacy-desc');
    if (descEl) descEl.innerText = PRIVACY_DESC[shareCtx.privacy] || '';

    const restrictedPanel = document.getElementById('share-restricted-panel');
    if (restrictedPanel) restrictedPanel.style.display = shareCtx.privacy === 'restricted' ? 'block' : 'none';

    const linkRolePanel = document.getElementById('share-link-role-panel');
    if (linkRolePanel) {
        linkRolePanel.style.display = shareCtx.privacy === 'link' ? 'flex' : 'none';

        const roleBtn = document.getElementById('share-link-role-btn');
        const roleIcon = document.getElementById('share-link-role-icon');
        const roleText = document.getElementById('share-link-role-text');

        if (roleBtn) {
            if (shareCtx.linkRole === 'edit') {
                roleBtn.classList.add('is-edit');
                if (roleIcon) roleIcon.innerText = 'edit';
                if (roleText) roleText.innerText = 'Edit';
            } else {
                roleBtn.classList.remove('is-edit');
                if (roleIcon) roleIcon.innerText = 'visibility';
                if (roleText) roleText.innerText = 'Lihat';
            }
        }
    }

    renderAllowedUsersList();

    const linkBox = document.getElementById('share-link-box');
    const inheritNote = document.getElementById('share-inherit-note');
    let linkToShow = '', isInheritedLink = false;
    if (shareCtx.privacy !== 'private' && shareUnchanged_()) {
        if (shareCtx.shareId) linkToShow = buildShareLink(shareCtx.shareId);
        else if (shareCtx.inheritedLink) { linkToShow = shareCtx.inheritedLink; isInheritedLink = true; }
    }
    if (linkToShow) {
        if (linkBox) linkBox.style.display = 'flex';
        const linkText = document.getElementById('share-link-text');
        if (linkText) linkText.innerText = linkToShow;
    } else {
        if (linkBox) linkBox.style.display = 'none';
    }
    if (inheritNote) inheritNote.style.display = isInheritedLink ? 'block' : 'none';

    const cascadeNote = document.getElementById('share-cascade-note');
    if (cascadeNote) {
        cascadeNote.style.display = (shareCtx.itemType === 'folder' && shareCtx.privacy !== 'private') ? 'block' : 'none';
    }
}

document.addEventListener('click', (e) => {
    const searchBox = document.getElementById('user-search-results');
    const searchInput = document.getElementById('share-user-search');
    if (searchBox && searchBox.style.display === 'block') {
        if (!searchBox.contains(e.target) && e.target !== searchInput) {
            searchBox.style.display = 'none';
        }
    }
});

function renderAllowedUsersList() {
    const container = document.getElementById('allowed-users-list');
    container.innerHTML = '';
    shareCtx.allowedUsers.forEach((u, idx) => {
        const isEdit = u.role === 'edit';
        const row = document.createElement('div'); row.className = 'allowed-user-row';
        row.innerHTML = `
            <div class="allowed-user-info">
                <div class="user-avatar" data-av-uid="${escapeHtml(u.uid)}"><span class="material-symbols-rounded" style="font-size:18px;">person</span></div>
                <div class="text-wrap">
                    <span class="usr-name" title="${escapeHtml(u.username)}">${escapeHtml(u.username)}</span>
                    <span class="usr-id" style="display:block; min-width:0;">${idRowHTML_(u.uid)}</span>
                </div>
            </div>
            <button type="button" class="role-toggle-pill ${isEdit ? 'is-edit' : ''}" onclick="toggleUserRole(${idx})" title="Ganti peran (Lihat/Edit)">
                <span class="material-symbols-rounded" style="font-size:14px;">${isEdit ? 'edit' : 'visibility'}</span>${isEdit ? 'Edit' : 'Lihat'}
            </button>
            <button class="btn-remove-user" onclick="removeUserFromShareList(${idx})" title="Hapus akses">
                <span class="material-symbols-rounded" style="font-size:22px;">close</span>
            </button>
        `;
        container.appendChild(row);
    });
    document.getElementById('allowed-users-count').innerText = `${shareCtx.allowedUsers.length} / 10 orang diberi akses`;
}

function onShareUserSearchInput() {
    clearTimeout(shareUserSearchTimer);
    const q = document.getElementById('share-user-search').value.trim();
    const box = document.getElementById('user-search-results');
    if (q.length === 0) { box.style.display = 'none'; return; }

    box.innerHTML = '<div style="padding:16px; text-align:center; color:var(--text-muted); font-size:13px; display:flex; align-items:center; justify-content:center; gap:8px;"><span class="spinner" style="width:16px; height:16px; border-width:2px; border-top-color:var(--primary);"></span> Mencari pengguna...</div>';
    box.style.display = 'block';

    shareUserSearchTimer = setTimeout(async () => {
        const res = await callGasAPI('search_users', { query: q, excludeUid: currentOwnerId, ownerId: currentOwnerId });
        box.innerHTML = '';
        if (res && res.success && res.results.length > 0) {
            res.results.forEach(u => {
                if (shareCtx.allowedUsers.some(a => a.uid === u.uid)) return;

                const item = document.createElement('div'); item.className = 'user-search-item';
                item.innerHTML = `
                    <div class="user-avatar" data-av-uid="${escapeHtml(u.uid)}"><span class="material-symbols-rounded" style="font-size:20px;">person</span></div>
                    <div class="user-details">
                        <span class="usr-name" title="${escapeHtml(u.username)}">${escapeHtml(u.username)}</span>
                        <span class="usr-id">ID: ${escapeHtml(u.uid)}</span>
                    </div>
                `;
                item.onclick = () => addUserToShareList(u);
                box.appendChild(item);
            });

            if(box.children.length === 0) {
                 box.innerHTML = '<div style="padding:16px; text-align:center; color:var(--text-muted); font-size:13px;">Pengguna sudah ditambahkan.</div>';
            }
        } else if (res && res.networkError) {
            box.innerHTML = '<div style="padding:16px; text-align:center; color:var(--danger, #d9534f); font-size:13px;">Gagal terhubung ke server. Coba lagi.</div>';
        } else {
            box.innerHTML = '<div style="padding:16px; text-align:center; color:var(--text-muted); font-size:13px;">Pengguna tidak ditemukan.</div>';
        }
    }, 350);
}

function addUserToShareList(user) {
    if (shareCtx.allowedUsers.length >= 10) { showToast("Maksimal 10 orang yang bisa diberi akses pribadi.", true); return; }
    if (shareCtx.allowedUsers.some(u => u.uid === user.uid)) return;
    shareCtx.allowedUsers.push({ uid: user.uid, username: user.username, role: 'view' });
    shareCtx.isDirty = true;
    document.getElementById('share-user-search').value = '';
    document.getElementById('user-search-results').style.display = 'none';
    renderAllowedUsersList();
    renderShareModalState();
}

function removeUserFromShareList(idx) {
    shareCtx.allowedUsers.splice(idx, 1);
    shareCtx.isDirty = true;
    renderAllowedUsersList();
    renderShareModalState();
}

function buildShareLink(shareId) { return `${location.origin}${location.pathname}?share=${shareId}`; }

// Link khusus FOLDER / FILE di dalam folder yang dibagikan
// Memakai kode share folder induk + ID folder (tetap valid walau folder di-rename) atau ID file.
// Karena kodenya milik induk, siapa yang boleh membukanya OTOMATIS mengikuti pengaturan akses
// induk secara realtime (publik / orang tertentu / dicabut) -- tidak ada salinan pengaturan.
function deepLinkFor_(shareId, folderId, folderPath, fileId) {
    let u = buildShareLink(shareId);
    if (folderId && /^[A-Za-z0-9_\-]{1,40}$/.test(String(folderId))) u += '&d=' + folderId;
    else if (folderPath) u += '&p=' + encodeURIComponent(folderPath);
    if (fileId) u += '&f=' + encodeURIComponent(fileId);
    return u;
}
function copyTextToClipboard_(text, okMsg) {
    const done = () => showToast(okMsg || 'Link disalin!', false);
    const fallback = () => {
        const tmp = document.createElement('textarea');
        tmp.value = text; tmp.style.position = 'fixed'; tmp.style.opacity = '0';
        document.body.appendChild(tmp); tmp.select();
        try { document.execCommand('copy'); done(); } catch (e) { showToast('Gagal menyalin link.', true); }
        document.body.removeChild(tmp);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(fallback);
    else fallback();
}
function ownerShareActive_(si) { return !!(si && si.shareId && si.privacy && si.privacy !== 'private'); }
const COPY_LINK_ITEM_HTML_ = (fn) => `<div class="action-menu-item" onclick="${fn}"><span class="material-symbols-rounded">link</span> Salin Link</div>`;
function ownerCopyFolderLink() {
    closeFolderOptions();
    const path = selectedFolderForAction; if (!path) return;
    const fo = stateArray.folders.find(x => x.path === path);
    const si = fo && fo.shareInfo;
    if (!ownerShareActive_(si)) { showToast('Folder ini belum dibagikan. Pakai "Bagikan Folder" dulu.', true); return; }
    copyTextToClipboard_(si.isInherited ? deepLinkFor_(si.shareId, fo.id, path, '') : buildShareLink(si.shareId));
}
function ownerCopyFileLink() {
    closeFileOptions();
    const fi = selectedFileForAction; if (!fi) return;
    const si = fi.shareInfo;
    if (!ownerShareActive_(si)) { showToast('File ini belum dibagikan. Pakai "Bagikan" dulu.', true); return; }
    if (!si.isInherited) { copyTextToClipboard_(buildShareLink(si.shareId)); return; }
    const folderPath = (fi.folder && fi.folder !== '#*null*#') ? fi.folder : '';
    const fo = folderPath ? stateArray.folders.find(x => x.path === folderPath) : null;
    copyTextToClipboard_(deepLinkFor_(si.shareId, fo && fo.id, folderPath, fi.id));
}
async function copySharedDeepLink(kind) {
    closeFileOptions();
    const code = pendingShareCode; if (!code) return;
    const ownerId = String((pendingShareResolved && pendingShareResolved.ownerId) || (sharedRootItem && sharedRootItem.ownerId) || '').trim();
    let raw = null; try { raw = await fetchRawData_(); } catch (e) {}
    const idOf = (path) => {
        if (!raw || !raw.folderRows || !path) return '';
        const r = raw.folderRows.find(x => String(x[0] || '').trim() === path && String(x[1] || '').trim() === ownerId);
        return r ? String(r[3] || '').trim() : '';
    };
    if (kind === 'folder') {
        const path = sharedMenuTargetFolderPath; if (!path) return;
        copyTextToClipboard_(deepLinkFor_(code, idOf(path), path, ''));
    } else {
        const it = sharedMenuTargetFile; if (!it) return;
        const folderPath = (it.folder && it.folder !== '#*null*#') ? String(it.folder) : '';
        copyTextToClipboard_(deepLinkFor_(code, idOf(folderPath), folderPath, it.id));
    }
}
async function resolveDeepTarget_(rootPath, ownerId, deep) {
    if (!deep || (!deep.d && !deep.p && !deep.f)) return null;
    let raw = null; try { raw = await fetchRawData_(); } catch (e) {}
    if (!raw) return null;
    ownerId = String(ownerId || '').trim();
    let targetPath = null, fileId = '';
    if (deep.f) {
        const fr = (raw.fileRows || []).find(r => String(r[0] || '').trim() === deep.f && String(r[8] || '').trim() === ownerId);
        if (fr) { fileId = String(fr[0]).trim(); let fp = String(fr[4] || '').trim(); targetPath = (fp === '#*null*#') ? '' : fp; }
    }
    if (targetPath === null && deep.d) {
        const dr = (raw.folderRows || []).find(r => String(r[3] || '').trim() === deep.d && String(r[1] || '').trim() === ownerId);
        if (dr) targetPath = String(dr[0] || '').trim();
    }
    if (targetPath === null && deep.p) {
        const pr = (raw.folderRows || []).find(r => String(r[0] || '').trim() === deep.p && String(r[1] || '').trim() === ownerId);
        if (pr) targetPath = deep.p;
    }
    if (targetPath === null || !rootPath) return null;
    const rl = rootPath.toLowerCase(), tl = targetPath.toLowerCase();
    if (tl !== rl && tl.indexOf(rl + '/') !== 0) return null;
    const segments = tl === rl ? [] : targetPath.slice(rootPath.length + 1).split('/').filter(Boolean);
    return { path: targetPath, segments, fileId };
}

async function saveShare() {
    if (shareCtx.privacy === 'restricted' && shareCtx.allowedUsers.length === 0) { showToast("Tambahkan minimal 1 orang, atau pilih opsi lain.", true); return; }
    showLoadingOverlay("Menyimpan pengaturan berbagi...", false, false);

    const res = await callGasAPI('save_share', {
        itemId: shareCtx.itemId, itemType: shareCtx.itemType, ownerId: currentOwnerId, ownerName: currentUser,
        privacy: shareCtx.privacy, allowedUsers: shareCtx.allowedUsers, linkRole: shareCtx.linkRole,
        cascade: shareCtx.itemType === 'folder'
    });

    hideLoadingOverlay();
    if (res && res.success) {
        shareCtx.shareId = res.shareId;
        shareCtx.inheritedLink = '';
        shareCtx.isDirty = false;
        shareCtx.orig = snapshotShareCtx_();
        markRecentWrite(res.shareId);
        showToast("Pengaturan berbagi disimpan!", false);
        renderShareModalState();
        renderUI();
    } else {
        showToast((res && res.message) || "Gagal menyimpan pengaturan berbagi.", true);
    }
}
function copyShareLink() {
    const text = document.getElementById('share-link-text').innerText;
    if (!text) return;
    navigator.clipboard && navigator.clipboard.writeText(text).then(() => showToast("Link disalin!", false)).catch(() => {
        const tmp = document.createElement('textarea'); tmp.value = text; document.body.appendChild(tmp); tmp.select();
        document.execCommand('copy'); document.body.removeChild(tmp); showToast("Link disalin!", false);
    });
}
function copyCurrentPageLink() {
    navigator.clipboard && navigator.clipboard.writeText(location.href).then(() => showToast("Link disalin!", false)).catch(() => showToast("Gagal menyalin link.", true));
}

function startSharedWithMePolling() {
    refreshSharedWithMe();
    startRealtimePolling();
}
async function refreshSharedWithMe() {
    if (!currentOwnerId) return;
    try {
        const raw = await fetchRawData_();
        const items = buildSharedWithMeFromRaw(raw, currentOwnerId);
        lastSharedSignature = JSON.stringify(items);
        sharedWithMeItems = items;
        if (currentTab === 'shared') renderSharedWithMeMain(document.getElementById('search-input') ? document.getElementById('search-input').value : '');
    } catch (e) {
        const res = await callGasAPI('get_shared_with_me', { uid: currentOwnerId });
        if (res && res.success) {
            sharedWithMeItems = (res.items || []).filter(it => it.itemType === 'folder');
            lastSharedSignature = JSON.stringify(sharedWithMeItems);
            if (currentTab === 'shared') renderSharedWithMeMain(document.getElementById('search-input') ? document.getElementById('search-input').value : '');
        }
    }
}
function renderSharedWithMeMain(filterText = '') {
    document.getElementById('folder-container-wrapper').style.display = 'block';
    document.getElementById('folder-section-label').innerText = 'Dibagikan Kepada Anda';
    document.getElementById('file-list').innerHTML = '';
    document.getElementById('select-all-container').style.display = 'none';
    const folderList = document.getElementById('folder-list');
    let items = sharedWithMeItems;
    if (filterText) items = items.filter(it => (it.itemName || '').toLowerCase().includes(filterText.toLowerCase()));
    renderInBatches_(folderList, items, (item) => {
        const card = document.createElement('div'); card.className = 'folder-card';
        card.onclick = (e) => { if (e && e.target.closest && e.target.closest('button')) return; window.open(buildShareLink(item.shareId), '_blank'); };
        card.innerHTML = `
            <div class="folder-icon-box"><span class="material-symbols-rounded">${item.itemType === 'folder' ? 'folder_shared' : 'description'}</span></div>
            <div class="folder-info">
                <span class="folder-name" title="${escapeHtml(item.itemName)}">${escapeHtml(item.itemName)}</span>
                <span class="folder-meta" style="overflow:visible;">Dibagikan oleh <b>${escapeHtml(item.ownerName || 'Pengguna')}</b></span>
            </div>
            <button class="icon-btn" style="padding:4px; margin-right:-4px;" onclick="openSharedListOptions_(event, '${jsStr(item.shareId)}')"><span class="material-symbols-rounded" style="font-size:22px;">more_vert</span></button>
        `;
        return card;
    }, `<div class="vm-empty" style="grid-column:1/-1; text-align:center; padding:60px 20px; color:var(--text-muted); font-size:14px;">Belum ada folder yang dibagikan ke Anda.</div>`);
}

function getViewerAccountForOwner(ownerId) { return accountsList.find(a => a.ownerId === ownerId) || null; }

async function authenticateToOwnerAccount(ownerAccount) {
    try {
        const verify = await callGasAPI('verify_account', { ownerId: ownerAccount.ownerId });
        if (!verify || (!verify.success && !verify.networkError)) return false;
    } catch (e) { return false; }
    accountsList = accountsList.filter(a => a.ownerId !== ownerAccount.ownerId);
    accountsList.unshift(ownerAccount);
    setActiveAccount(ownerAccount);
    saveAccountsToStorage();
    return true;
}

function resetSharedViewScroll() {
    const sv = document.getElementById('shared-view');
    if (sv) sv.scrollTop = 0;
}

function showSharedFullscreenLoader(text) {
    const headerEl = document.querySelector('#shared-view .shared-header');
    const headerH = headerEl ? headerEl.getBoundingClientRect().height : 0;
    let bottomH = 0;
    { const nav = document.querySelector('.bottom-nav'); if (nav) { const cs = getComputedStyle(nav), r = nav.getBoundingClientRect(); if (cs.display !== 'none' && cs.visibility !== 'hidden' && r.height > 0 && r.bottom > 0) bottomH = Math.max(0, window.innerHeight - r.top); } }
    document.getElementById('shared-body').innerHTML = `
        <div class="shared-fs-loader" style="position:fixed; left:0; right:0; top:${headerH}px; bottom:${bottomH}px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; background:var(--bg-main); z-index:10001;">
            <div class="spinner"></div>
            <p style="color:var(--text-secondary); font-size:13.5px;">${escapeHtml(text)}</p>
        </div>`;
}

async function handleSharedLink(code) {
    if (!isValidShareCode_(code)) {
        document.getElementById('login-view').style.display = 'none';
        document.getElementById('app-layout').style.display = 'none';
        document.getElementById('shared-view').style.display = 'flex';
        renderShare404();
        return;
    }
    pendingShareCode = code;
    sharedSelectedIds.clear(); sharedIsSelecting = false;
    document.getElementById('login-view').style.display = 'none';
    document.getElementById('app-layout').style.display = 'none';
    document.getElementById('shared-view').style.display = 'flex';
    resetSharedViewScroll();
    document.getElementById('shared-breadcrumb').style.display = 'none';
    showSharedFullscreenLoader('Memuat tautan yang dibagikan...');

    const activeAcc = getActiveStoredAccount();
    preShareOwnerId = activeAcc ? activeAcc.ownerId : '';
    preShareUser = activeAcc ? activeAcc.user : '';
    sharedViewerUid = activeAcc ? activeAcc.ownerId : '';
    sharedIsOwnerView = false;

    let res = await getSharedData_(code, sharedViewerUid);
    if (!res || !res.success) {
        res = await getSharedData_(code, sharedViewerUid, null, true);
    }
    pendingShareResolved = res;

    if (!res) { stopSharedPolling(); renderShare404(); updateSharedViewChrome(); return; }

    if (res.deleted) {
        const ownerAccount = res.ownerId ? getViewerAccountForOwner(res.ownerId) : null;
        if (ownerAccount) {
            let ok = true;
            if (sharedViewerUid !== ownerAccount.ownerId) {
                showLoadingOverlay(`Masuk ke akun ${ownerAccount.user}...`, false, false);
                ok = await authenticateToOwnerAccount(ownerAccount);
                hideLoadingOverlay();
            }
            if (ok) {
                if (res.inTrash) { await redirectOwnerToTrash(ownerAccount, res); return; }
                await redirectOwnerToDeletedError(ownerAccount, res); return;
            }
        }
        if (res.inTrash) { sharedTrashShown = true; renderShare404(); updateSharedViewChrome(); startSharedPolling(code); return; }
        stopSharedPolling(); renderShare404(); updateSharedViewChrome(); return;
    }

    if (!res.success) { stopSharedPolling(); renderShare404(); updateSharedViewChrome(); return; }

    if (!res.authorized) {
        const ownerAccount = res.ownerId ? getViewerAccountForOwner(res.ownerId) : null;
        if (ownerAccount) {
            showLoadingOverlay(`Masuk ke akun ${ownerAccount.user}...`, false, false);
            const switched = await authenticateToOwnerAccount(ownerAccount);
            hideLoadingOverlay();
            if (switched) {
                sharedViewerUid = ownerAccount.ownerId;
                res = await getSharedData_(code, sharedViewerUid);
                pendingShareResolved = res;
            }
        }
        if (!res || !res.success) {
            if (res && res.deleted) { stopSharedPolling(); renderShare404(); updateSharedViewChrome(); return; }
            renderSharedAuthWall(res); startSharedPolling(code); return;
        }
    }

    let deepTarget = null, deepMissed = false;
    if (res.itemType === 'folder' && res.item && res.authorized !== false && (sharedDeepParams_.d || sharedDeepParams_.p || sharedDeepParams_.f)) {
        deepTarget = await resolveDeepTarget_(res.item.path || '', res.ownerId, sharedDeepParams_);
        deepMissed = !deepTarget;
    }

    const ownerAccount = getViewerAccountForOwner(res.ownerId);
    if (ownerAccount) {
        let ok = true;
        if (sharedViewerUid !== ownerAccount.ownerId) {
            showLoadingOverlay(`Masuk ke akun ${ownerAccount.user}...`, false, false);
            ok = await authenticateToOwnerAccount(ownerAccount);
            hideLoadingOverlay();
        }
        if (ok) { await redirectOwnerToDrive(ownerAccount, deepTarget ? Object.assign({}, res, { item: Object.assign({}, res.item, { path: deepTarget.path }) }) : res); return; }
    }

    if (!res.authorized) { renderSharedAuthWall(res); updateSharedViewChrome(); startSharedPolling(code); return; }

    sharedRootItem = { path: res.item.path || '', name: res.item.name, itemType: res.itemType, ownerId: res.ownerId };
    sharedCurrentPath = res.item.path || '';
    sharedPathSegments = [];
    updateSharedViewChrome();

    document.getElementById('shared-owner-banner').style.display = 'flex';
    document.getElementById('shared-owner-banner').innerHTML = `<span class="material-symbols-rounded" style="font-size:18px;">${res.itemType === 'file' ? 'description' : 'folder_shared'}</span> <b>${res.itemType === 'file' ? 'File dibagikan' : 'Folder dibagikan'}</b>`;

    if (res.itemType === 'file') renderSharedFileBody(res, code, sharedViewerUid);
    else if (deepTarget && deepTarget.segments.length) {
        sharedPathSegments = deepTarget.segments.slice();
        await navigateSharedTo();
    } else renderSharedFolderBody(res, code, sharedViewerUid, res.item.path);
    resetSharedViewScroll();
    if (res.itemType === 'folder') {
        if (deepMissed) showToast('Folder atau file di link ini sudah tidak ada. Menampilkan folder utama yang dibagikan.', true);
        else if (deepTarget && deepTarget.fileId) {
            const target = (sharedContentsCache.files || []).find(f => f.id === deepTarget.fileId);
            if (target) setTimeout(() => openSharedFilePreviewModal(target, code, sharedViewerUid), 350);
            else showToast('File di link ini tidak ditemukan atau tidak bisa diakses.', true);
        }
    }

    startSharedPolling(code);
}

async function redirectOwnerToDrive(ownerAccount, res) {
    stopSharedPolling();
    pendingShareCode = null;
    pendingShareResolved = null;

    setActiveAccount(ownerAccount);

    document.getElementById('shared-view').style.display = 'none';
    document.getElementById('login-view').style.display = 'none';
    document.getElementById('app-layout').style.display = 'flex';
    document.getElementById('app-sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.remove('open');

    window.history.replaceState({}, document.title, location.origin + location.pathname);

    showLoadingOverlay("Membuka item Anda...", false, false);
    await syncData();

    const stillMissing = res.itemType === 'folder'
        ? !getAllFolderPaths().some(p => p.toLowerCase() === (res.item.path || '').toLowerCase())
        : !stateArray.active.some(f => f.id === res.item.id);
    if (stillMissing) {
        await new Promise(r => setTimeout(r, 1200));
        await syncData();
    }

    startSharedWithMePolling();
    hideLoadingOverlay();

    if (res.itemType === 'folder') {
        navigateToFolder(res.item.path || '');
        showToast("Ini adalah folder Anda sendiri — dialihkan ke Drive Anda.", false);
    } else {
        let displayName = res.item.name + (res.item.format ? '.' + res.item.format : '');
        const exactFile = stateArray.active.find(f => f.id === res.item.id);
        if (exactFile) goToFileAndHighlight(exactFile.id);
        else navigateToFolder((res.item.folder && res.item.folder !== "#*null*#") ? res.item.folder : '');
        showToast(`Ini adalah berkas Anda sendiri ("${displayName}") — dialihkan ke Drive Anda.`, false);
    }
}

async function redirectOwnerToTrash(ownerAccount, res) {
    stopSharedPolling();
    pendingShareCode = null;
    pendingShareResolved = null;

    setActiveAccount(ownerAccount);

    document.getElementById('shared-view').style.display = 'none';
    document.getElementById('login-view').style.display = 'none';
    document.getElementById('app-layout').style.display = 'flex';
    document.getElementById('app-sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.remove('open');

    window.history.replaceState({}, document.title, location.origin + location.pathname);

    showLoadingOverlay("Membuka Sampah Anda...", false, false);
    await syncData();

    if (res.item && res.item.id && !stateArray.trash.some(f => f.id === res.item.id)) {
        await new Promise(r => setTimeout(r, 1200));
        await syncData();
    }

    startSharedWithMePolling();
    hideLoadingOverlay();

    currentTab = 'trash';
    document.getElementById('search-input').value = '';
    let displayName = '';
    if (res.item && res.item.name) {
        displayName = res.item.name + (res.item.format && res.item.format !== 'sys_folder' ? '.' + res.item.format : '');
        if (res.item.id) pendingHighlightFileId = res.item.id;
    }
    renderUI();
    showToast(displayName ? `Item ini ("${displayName}") ada di Sampah Anda.` : "Item ini ada di Sampah Anda.", false);
}

async function redirectOwnerToDeletedError(ownerAccount, res) {
    stopSharedPolling();
    pendingShareCode = null;
    pendingShareResolved = null;

    document.getElementById('shared-view').style.display = 'none';
    document.getElementById('login-view').style.display = 'none';
    document.getElementById('app-layout').style.display = 'flex';
    document.getElementById('app-sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.remove('open');

    window.history.replaceState({}, document.title, location.origin + location.pathname);

    showLoadingOverlay("Membuka Drive Anda...", false, false);
    await syncData();
    startSharedWithMePolling();
    hideLoadingOverlay();

    navigateToFolder('');
    showToast(res.itemType === 'folder' ? "Folder ini sudah dihapus permanen." : "Berkas ini sudah dihapus permanen.", true);
}

function updateSharedViewChrome() {
    const closeBtn = document.getElementById('shared-close-btn');
    if (closeBtn) closeBtn.style.display = sharedViewerUid ? 'flex' : 'none';
    if (!sharedViewerUid) maybeShowGuestLoginBadge(); else closeShareLoginPrompt(true);
}
function maybeShowGuestLoginBadge() {
    if (sharedLoginPromptDismissed) return;
    document.getElementById('share-login-text').innerText = 'Login untuk membuka Drive Anda sendiri';
    document.getElementById('share-login-prompt').style.display = 'flex';
}

function updateSharedUploadFab(role, shareId, viewerUid) {
    sharedUploadFabRole = role === 'edit' ? 'edit' : 'view';
    sharedUploadShareId = shareId;
    sharedUploadViewerUid = viewerUid;
    const fab = document.getElementById('shared-upload-fab');
    if (fab) fab.style.display = sharedUploadFabRole === 'edit' ? 'flex' : 'none';
}
function hideSharedUploadFab() {
    sharedUploadFabRole = 'view';
    const fab = document.getElementById('shared-upload-fab');
    if (fab) fab.style.display = 'none';
}

function resolveSharedViewFromRaw(raw, shareCode, viewerUid, pathSegments, prevSnapshots) {
    if (prevSnapshots === undefined) prevSnapshots = sharedLevelSnapshots;
    if (!raw || !raw.sharesRows) return { ok: false, notFound: true };
    const shareRow = raw.sharesRows.find(r => String(r[0] || '').trim() === String(shareCode || '').trim());
    if (!shareRow) return { ok: false, notFound: true };

    const itemId = String(shareRow[1] || '').trim();
    const itemType = String(shareRow[2] || '').trim().toLowerCase();
    const ownerId = String(shareRow[3] || '').trim();
    const ownerName = String(shareRow[4] || '').trim();
    const privacy = String(shareRow[5] || 'private').trim();
    let allowedUsers = [];
    try { allowedUsers = JSON.parse(shareRow[6] || '[]'); } catch (e) {}
    const linkRole = String(shareRow[9] || 'view').trim();

    let activeItemRow = null;
    if (itemType === 'file') activeItemRow = raw.fileRows.find(r => String(r[0] || '').trim() === itemId && String(r[8] || '').trim() === ownerId);
    else if (itemType === 'folder') {
        activeItemRow = raw.folderRows.find(r => String(r[0] || '').trim() === itemId && String(r[1] || '').trim() === ownerId);
        if (activeItemRow && !shareRowMatchesFolder_(raw, shareRow)) activeItemRow = null;
    }

    if (!activeItemRow) {
        let trashItemRow = null;
        if (itemType === 'file') trashItemRow = raw.trashRows.find(r => String(r[0] || '').trim() === itemId && String(r[9] || '').trim() === ownerId);
        else if (itemType === 'folder') {
            const shareFid = String(shareRow[10] || '').trim();
            trashItemRow = raw.trashRows.find(r => String(r[3] || '').trim() === 'sys_folder' && String(r[9] || '').trim() === ownerId &&
                (shareFid ? String(r[6] || '').trim() === shareFid : String(r[0] || '').trim() === itemId));
        }
        return {
            ok: false, deleted: true, ownerId, ownerName, itemType, inTrash: !!trashItemRow,
            item: trashItemRow ? { id: trashItemRow[0], name: trashItemRow[1], format: trashItemRow[3], folder: trashItemRow[4] } : null
        };
    }

    const trimmedViewerUid = String(viewerUid || '').trim();
    let authorized = true;
    if (privacy === 'private' && trimmedViewerUid !== ownerId) authorized = false;
    if (privacy === 'restricted' && trimmedViewerUid !== ownerId && !allowedUsers.some(u => String(u.uid).trim() === trimmedViewerUid)) authorized = false;
    if (!authorized) return { ok: true, authorized: false, privacy, ownerId, ownerName };

    let role = 'view';
    if (privacy === 'link') role = linkRole === 'edit' ? 'edit' : 'view';
    else if (privacy === 'restricted') {
        const match = allowedUsers.find(u => String(u.uid).trim() === trimmedViewerUid);
        role = (match && match.role === 'edit') ? 'edit' : 'view';
    }

    if (itemType === 'file') {
        return {
            ok: true, authorized: true, itemType: 'file', ownerId, ownerName, role,
            item: { id: activeItemRow[0], name: activeItemRow[1], originalName: activeItemRow[2], format: activeItemRow[3], folder: activeItemRow[4], size: activeItemRow[5], thumbId: activeItemRow[6] }
        };
    }

    const allFolders = new Set();
    raw.folderRows.forEach(r => { if (String(r[1] || '').trim() === ownerId && r[0]) allFolders.add(String(r[0]).trim()); });
    raw.fileRows.forEach(r => {
        const fPath = String(r[4] || '').trim();
        if (String(r[8] || '').trim() === ownerId && fPath && fPath !== '#*null*#') allFolders.add(fPath);
    });
    const allFoldersLower = Array.from(allFolders).map(f => f.toLowerCase());

    const rootPath = itemId;
    const accessIdx = sharedBuildAccessIndex_(raw, ownerId);
    const newSnaps = [];
    let resolvedPath = rootPath;
    let resolvedSegments = [];
    let accessLost = false, followedRename = false;
    for (let i = 0; i < (pathSegments || []).length; i++) {
        let seg = pathSegments[i];
        const curSnap = sharedSnapshotChildren_(raw, ownerId, allFolders, resolvedPath);
        newSnaps[i] = curSnap;
        let candidate = resolvedPath + '/' + seg;
        if (!allFoldersLower.includes(candidate.toLowerCase())) {
            const renamed = sharedDetectRename_(prevSnapshots && prevSnapshots[i], curSnap, seg);
            if (!renamed) break;
            seg = renamed; candidate = resolvedPath + '/' + seg; followedRename = true;
        }
        const acc = sharedEffectiveFolderAccess_(accessIdx, rootPath, role, candidate, viewerUid);
        if (!acc.ok) { accessLost = true; break; }
        resolvedPath = candidate;
        resolvedSegments.push(seg);
    }
    newSnaps[resolvedSegments.length] = sharedSnapshotChildren_(raw, ownerId, allFolders, resolvedPath);
    newSnaps.length = resolvedSegments.length + 1;

    const here = sharedEffectiveFolderAccess_(accessIdx, rootPath, role, resolvedPath, viewerUid);
    const hereRole = here.ok ? here.role : 'view';

    const contents = { subfolders: [], files: [] };
    const subfolderRoles = {}, fileRoles = {};
    allFolders.forEach(f => {
        if (f.toLowerCase().startsWith(resolvedPath.toLowerCase() + '/') && f.toLowerCase() !== resolvedPath.toLowerCase()) {
            const rel = f.substring(resolvedPath.length + 1);
            const nextSeg = rel.split('/')[0];
            if (nextSeg) {
                const fullSub = resolvedPath + '/' + nextSeg;
                if (!contents.subfolders.some(sf => sf.toLowerCase() === fullSub.toLowerCase())) {
                    const a = sharedEffectiveFolderAccess_(accessIdx, rootPath, role, fullSub, viewerUid);
                    if (!a.ok) return;
                    contents.subfolders.push(fullSub);
                    subfolderRoles[fullSub] = a.role;
                }
            }
        }
    });
    raw.fileRows.forEach(r => {
        let fileFolder = String(r[4] || '').trim(); if (fileFolder === '#*null*#') fileFolder = '';
        if (String(r[8] || '').trim() === ownerId && fileFolder.toLowerCase() === resolvedPath.toLowerCase()) {
            const a = sharedEffectiveFileAccess_(accessIdx, rootPath, role, String(r[0]), resolvedPath, viewerUid);
            if (!a.ok) return;
            contents.files.push({ id: String(r[0]), name: String(r[1]), originalName: String(r[2]), format: String(r[3]), folder: r[4], size: r[5], thumbId: r[6], up: upOfRow_(r) });
            fileRoles[String(r[0])] = a.role;
        }
    });

    const subfolderShares = {}, fileShares = {};
    (raw.sharesRows || []).forEach(r => {
        if (String(r[3] || '').trim() !== ownerId) return;
        if (!shareRowMatchesFolder_(raw, r)) return;
        const sInfo = { shareId: r[0], privacy: String(r[5] || 'private').trim() };
        const sType = String(r[2] || '').trim().toLowerCase();
        if (sType === 'folder') subfolderShares[String(r[1] || '').trim()] = sInfo;
        else if (sType === 'file') fileShares[String(r[1] || '').trim()] = sInfo;
    });

    return {
        ok: true, authorized: true, itemType: 'folder', ownerId, ownerName, role: hereRole,
        path: resolvedPath, pathSegments: resolvedSegments, truncated: resolvedSegments.length !== (pathSegments || []).length,
        accessLost: accessLost, followedRename: followedRename, snapshots: newSnaps,
        item: { path: resolvedPath, name: resolvedPath.split('/').pop() || 'Beranda', contents, subfolderShares, fileShares, subfolderRoles, fileRoles,
            searchIndex: () => {
                const here_ = resolvedPath.toLowerCase(), base_ = here_ + '/';
                const folders = [], files = [];
                allFolders.forEach(fp => {
                    if (!fp.toLowerCase().startsWith(base_)) return;
                    if (sharedEffectiveFolderAccess_(accessIdx, rootPath, role, fp, viewerUid).ok) folders.push(fp);
                });
                raw.fileRows.forEach(r => {
                    if (String(r[8] || '').trim() !== ownerId) return;
                    let ff = String(r[4] || '').trim(); if (ff === '#*null*#') ff = '';
                    const fl = ff.toLowerCase();
                    if (fl !== here_ && !fl.startsWith(base_)) return;
                    if (!sharedEffectiveFileAccess_(accessIdx, rootPath, role, String(r[0]), ff, viewerUid).ok) return;
                    files.push({ id: String(r[0]), name: String(r[1]), originalName: String(r[2]), format: String(r[3]), folder: r[4], size: r[5], thumbId: r[6], up: upOfRow_(r), _nested: fl !== here_, _where: ff });
                });
                return { folders, files };
            }
        }
    };
}

let sharedUI = { signature: null };
let sharedTrashShown = false;
let sharedAuthWallShown = false;
function showSharedAuthWallLive_(info) {
    closePreviewModal(); hideSharedUploadFab(); hideLoadingOverlay();
    sharedDownloadCancelled = true;
    if (globalAbortController) { globalAbortController.abort(); globalAbortController = null; }
    if (sharedUploadActive && isUploadInProgress) {
        closeUploadModal(); isUploadInProgress = false;
        showToast("Upload dibatalkan: akses ke folder ini baru saja dicabut/diubah pemiliknya.", true);
    }
    if (!sharedAuthWallShown) { sharedAuthWallShown = true; renderSharedAuthWall(info || {}); }
}
let sharedNotFoundStreak = 0;

function startSharedPolling(code) {
    stopSharedPolling();
    sharedUI = { signature: null };
    sharedHasRenderedOnce = false;
    sharedAuthWallShown = false; sharedTrashShown = false; sharedNotFoundStreak = 0;

    sharedPollTimer = setInterval(async () => {
        if (pendingShareCode !== code || document.getElementById('shared-view').style.display === 'none') { stopSharedPolling(); return; }

        const uploadingHere = isUploadInProgress && sharedUploadActive;
        if (!uploadingHere && isInWriteCooldown(code)) return;
        if (!sharedNotFoundStreak && !perluSegar_('share:' + code)) return;

        const tickEpoch = sharedNavEpoch;

        const raw = await fetchRawData_().catch(() => null);
        if (!raw) return;

        const r = resolveSharedViewFromRaw(raw, code, sharedViewerUid, sharedPathSegments);
        if (tickEpoch !== sharedNavEpoch) return;

        if (!r.ok && r.notFound) {
            sharedNotFoundStreak++;
            if (sharedNotFoundStreak >= 2) {
                const live = await callGasAPIFetch('resolve_share', { shareId: code, viewerUid: sharedViewerUid, subPath: null });
                if (tickEpoch !== sharedNavEpoch) return;
                sharedNotFoundStreak = 0;
                if (live && live.notFound) {
                    stopSharedPolling(); closePreviewModal(); hideSharedUploadFab();
                    hideLoadingOverlay(); renderShare404();
                } else if (live && live.authorized === false) {
                    showSharedAuthWallLive_(live);
                } else if (live && live.deleted) {
                    closePreviewModal(); hideSharedUploadFab(); hideLoadingOverlay();
                    if (live.inTrash) { if (!sharedTrashShown) { sharedTrashShown = true; renderShare404(); } }
                    else { stopSharedPolling(); renderShare404(); }
                } else if (live && live.success === false && /akses ditolak/i.test(live.message || '')) {
                    showSharedAuthWallLive_({ ownerName: (pendingShareResolved && pendingShareResolved.ownerName) || 'Pemilik', privacy: 'restricted' });
                }
            }
            return;
        }
        sharedNotFoundStreak = 0;
        if (!r.ok && r.deleted && r.inTrash) {
            closePreviewModal(); hideSharedUploadFab(); hideLoadingOverlay();
            if (uploadingHere) { closeUploadModal(); isUploadInProgress = false; showToast("Upload dibatalkan: folder ini dipindahkan ke sampah oleh pemiliknya.", true); }
            if (!sharedTrashShown) { sharedTrashShown = true; renderShare404(); }
            return;
        }
        if (sharedTrashShown && r.ok) { sharedTrashShown = false; location.reload(); return; }
        if (sharedAuthWallShown && r.ok && r.authorized) { sharedAuthWallShown = false; location.reload(); return; }
        if (!r.ok && r.deleted) {
            stopSharedPolling(); closePreviewModal(); hideSharedUploadFab();
            sharedDownloadCancelled = true;
            if (globalAbortController) { globalAbortController.abort(); globalAbortController = null; }
            hideLoadingOverlay();
            renderShare404();
            return;
        }
        if (r.ok && !r.authorized) { showSharedAuthWallLive_(r); return; }
        if (!r.ok) return;

        if (r.itemType === 'folder') sharedLevelSnapshots = r.snapshots || [];

        if (uploadingHere) {
            const samePath = r.itemType === 'folder' && String(r.path || '').toLowerCase() === String(sharedCurrentPath || '').toLowerCase();
            if (r.role !== 'edit' || !samePath) {
                closeUploadModal();
                isUploadInProgress = false;
                showToast(r.role !== 'edit'
                    ? "Upload dibatalkan: izin Edit Anda di folder ini baru saja dicabut/diubah pemiliknya."
                    : "Upload dibatalkan: folder tujuan baru saja diubah/dipindah/dibatasi pemiliknya.", true);
            } else {
                return;
            }
        }
        if (r.itemType === 'folder' && r.truncated && !r.accessLost && !r.followedRename) {
            showToast("Folder ini sudah tidak ada lagi (dihapus/dipindah pemiliknya) — ditampilkan dari folder terdekat yang masih ada.", true);
        }
        if (r.itemType === 'folder' && r.accessLost) {
            showToast("Anda tidak lagi punya akses ke folder tempat Anda berada — ditampilkan dari folder terdekat yang masih bisa dibuka.", true);
        }

        pendingShareResolved = Object.assign({}, pendingShareResolved, { success: true, authorized: true, itemType: r.itemType, ownerId: r.ownerId, ownerName: r.ownerName, role: r.role, item: r.item });
        if (r.itemType === 'folder') { updateSharedUploadFab(r.role, code, sharedViewerUid); sharedPathSegments = r.pathSegments; }
        else hideSharedUploadFab();

        const filtered = r.itemType === 'folder'
            ? { t: 'folder', path: r.path, role: r.role, item: r.item }
            : { t: 'file', role: r.role, item: r.item };
        const sig = JSON.stringify(filtered);
        if (sig === sharedUI.signature) return;

        sharedUI = { signature: sig, itemType: r.itemType, path: r.itemType === 'folder' ? r.path : null, role: r.role, item: r.item };

        if (sharedIsSelecting) return;
        if (r.itemType === 'folder') {
            sharedIsRealtimeRefresh = sharedHasRenderedOnce;
            sharedHasRenderedOnce = true;
            await renderSharedFolderBody({ ownerId: r.ownerId, ownerName: r.ownerName, itemType: 'folder', item: r.item, role: r.role }, code, sharedViewerUid, r.path);
            refreshOpenSharedPreviewMetaIfNeeded();
        } else {
            updateSharedFileMetaDisplay(r.item);
        }
    }, 1000);
}

function updateSharedFileMetaDisplay(item) {
    const body = document.getElementById('shared-body');
    if (!body || !body.querySelector('#shared-preview-container')) return;
    let displayName = item.name + (item.format ? '.' + item.format : '');
    const titleEl = body.querySelector('h2');
    const sizeEl = body.querySelector('p');
    if (titleEl) { titleEl.innerText = displayName; titleEl.title = displayName; }
    if (sizeEl) sizeEl.innerText = formatBytes(item.size);
    const downloadBtn = body.querySelector('button.btn-primary');
    if (downloadBtn) downloadBtn.setAttribute('onclick', `downloadSharedFile('${jsStr(item.id)}','${jsStr(item.format || '')}','${jsStr(displayName)}','${jsStr(pendingShareCode)}','${jsStr(sharedViewerUid)}')`);
}

function refreshOpenSharedPreviewMetaIfNeeded() {
    const modal = document.getElementById('preview-modal');
    if (!modal || modal.style.display === 'none') return;
    if (currentSharedPreviewIndex < 0 || !sharedPreviewQueue[currentSharedPreviewIndex]) return;
    const openedId = sharedPreviewQueue[currentSharedPreviewIndex].id;
    const fresh = (sharedContentsCache.files || []).find(f => f.id === openedId);
    if (!fresh) {
        closePreviewModal();
        showToast("Berkas yang sedang dibuka sudah tidak ada lagi di sini.", true);
        return;
    }
    sharedPreviewQueue = sharedContentsCache.files || [];
    currentSharedPreviewIndex = sharedPreviewQueue.findIndex(f => f.id === fresh.id);
    let displayName = fresh.name;
    const ext = (fresh.format || '').toLowerCase();
    if (ext && !displayName.toLowerCase().endsWith('.' + ext)) displayName += '.' + ext;
    const titleEl = document.getElementById('preview-filename');
    if (titleEl && titleEl.title !== displayName) setNameExt_(titleEl, fresh.name, ext);
}

function stopSharedPolling() { if (sharedPollTimer) { clearInterval(sharedPollTimer); sharedPollTimer = null; } }

function renderShare404() {
    const _pf = document.getElementById('shared-paste-fab'); if (_pf) _pf.style.display = 'none';
    document.getElementById('shared-owner-banner').style.display = 'none';
    document.getElementById('shared-breadcrumb').style.display = 'none';
    hideSharedUploadFab();
    document.getElementById('shared-body').innerHTML = `
        <div class="shared-404">
            <span class="material-symbols-rounded">link_off</span>
            <h2 style="font-size:22px; font-weight:800; color:var(--text-primary);">404 — Tidak Ditemukan</h2>
            <p style="color:var(--text-muted); font-size:13.5px; max-width:340px;">Link berbagi ini tidak valid, akses Anda sudah dicabut, atau berkas/foldernya sudah dihapus oleh pemiliknya.</p>
        </div>`;
}

function renderSharedAuthWall(res) {
    document.getElementById('shared-breadcrumb').style.display = 'none';
    hideSharedUploadFab();
    document.getElementById('shared-body').innerHTML = `
        <div class="shared-auth-wall">
            <span class="material-symbols-rounded">lock_person</span>
            <h2 style="font-size:20px; font-weight:800; color:var(--text-primary);">Akses Terbatas</h2>
            <p style="color:var(--text-muted); font-size:13.5px; max-width:340px;">${res.privacy === 'private'
                ? escapeHtml(res.ownerName || 'Pemilik') + ' membatasi akses item ini (hanya pemilik). Login dengan akun pemilik untuk membukanya.'
                : escapeHtml(res.ownerName || 'Pemilik') + ' hanya memberikan akses ke akun tertentu untuk item ini. Login dengan akun yang diberi akses untuk membukanya.'}</p>
        </div>`;
    document.getElementById('share-login-text').innerText = 'Login untuk membuka item ini';
    document.getElementById('share-login-prompt').style.display = 'flex';
}

function closeShareLoginPrompt(silent) {
    document.getElementById('share-login-prompt').style.display = 'none';
    if (!silent) sharedLoginPromptDismissed = true;
}
function openLoginFromSharePrompt() { showLoginView(true); }

// ===== Pill "Dibagikan oleh" + popup detail pemilik (hover / tekan lama) =====
let _suppressClickUntil_ = 0;
(function initOwnerPill_() {
    const st = document.createElement('style');
    st.textContent = `
        .owner-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 10px 3px 4px; border-radius:999px; background:var(--primary); color:#fff; font-weight:700; font-size:12.5px; max-width:56vw; cursor:pointer; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; vertical-align:middle; }
        .owner-pill-name { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .owner-pill-av { width:22px; height:22px; display:inline-flex; align-items:center; justify-content:center; color:#fff; flex-shrink:0; }
        .owner-pill-av .material-symbols-rounded { font-size:22px; }
        #owner-pop { position:fixed; z-index:9992; display:flex; align-items:center; gap:12px; max-width:min(300px, calc(100vw - 16px)); padding:12px 14px; background:var(--bg-main, #fff); border:1px solid var(--border-color); border-radius:14px; box-shadow:var(--shadow-card, 0 6px 24px rgba(0,0,0,.18)); pointer-events:none; }
        #owner-pop .op-av { width:44px; height:44px; color:var(--primary); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        #owner-pop .op-av .material-symbols-rounded { font-size:44px; }
        #owner-pop .op-name { font-weight:800; font-size:14px; color:var(--text-primary); overflow-wrap:anywhere; }
        #owner-pop .op-lbl { font-size:11px; color:var(--text-muted); margin-top:4px; }
        #owner-pop .op-id { font-size:12.5px; font-weight:700; color:var(--text-primary); overflow-wrap:anywhere; font-family:ui-monospace, Menlo, Consolas, monospace; }
    `;
    document.head.appendChild(st);
    const hide = () => { const p = document.getElementById('owner-pop'); if (p) p.remove(); };
    const show = (pill) => {
        hide();
        const name = pill.getAttribute('data-owner-name') || 'Pengguna';
        const id = pill.getAttribute('data-owner-id') || '';
        const pop = document.createElement('div'); pop.id = 'owner-pop';
        pop.innerHTML = `<div class="op-av" data-av-uid="${escapeHtml(id)}"><span class="material-symbols-rounded">account_circle</span></div><div style="min-width:0; flex:1;"><div class="op-name">${escapeHtml(name)}</div><div class="op-lbl">ID pemilik</div><div class="op-id">${id ? idRowHTML_(id, false) : 'Tidak tersedia'}</div></div>`;
        document.body.appendChild(pop);
        const pr = pill.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
        let left = pr.left - w - 10, top;
        if (left < 8) { left = Math.max(8, Math.min(pr.left, window.innerWidth - w - 8)); top = pr.bottom + 8; if (top + h > window.innerHeight - 8) top = Math.max(8, pr.top - h - 8); }
        else top = Math.max(8, Math.min(pr.top + pr.height / 2 - h / 2, window.innerHeight - h - 8));
        pop.style.left = left + 'px'; pop.style.top = top + 'px';
    };
    const pillOf = (e) => e.target && e.target.closest ? e.target.closest('.owner-pill') : null;
    let _lastPill_ = null;
    document.addEventListener('click', e => {
        if (e.target.closest && e.target.closest('#owner-pop')) return;
        const p = pillOf(e);
        if (!p) { hide(); _lastPill_ = null; return; }
        e.stopPropagation(); e.preventDefault();
        if (document.getElementById('owner-pop') && _lastPill_ === p) { hide(); _lastPill_ = null; return; }
        _lastPill_ = p; show(p);
    }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
    window.addEventListener('scroll', hide, true);
})();
function ownerPillHTML_(name, id) {
    const n = String(name || 'Pengguna');
    return `<span class="owner-pill" data-owner-name="${escapeHtml(n)}" data-owner-id="${escapeHtml(id || '')}"><span class="owner-pill-av" data-av-uid="${escapeHtml(id || '')}"><span class="material-symbols-rounded">account_circle</span></span><span class="owner-pill-name mq"><span class="mq-in">${escapeHtml(n)}</span></span></span>`;
}

let sharedSearchQ_ = '';
let sharedStandalone_ = false;
let _sfT_ = null;
function filterSharedCards_(q) {
    sharedSearchQ_ = q || '';
    clearTimeout(_sfT_);
    const k0 = sharedSearchQ_.trim();
    if (!k0 && !sharedInSearch_) return syncSharedSearchLabels_((sharedContentsCache.subfolders || []).length > 0, true, false);
    _sfT_ = setTimeout(runSharedSearch_, k0 ? 180 : 0);
}
function syncSharedSearchLabels_(showF, showI, showEmpty) {
    const fl = document.getElementById('shared-folder-label'); if (fl) fl.style.display = showF ? '' : 'none';
    const il = document.getElementById('shared-file-label'); if (il) il.style.display = showI ? '' : 'none';
    const em = document.getElementById('shared-search-empty'); if (em) em.style.display = showEmpty ? 'block' : 'none';
}
function runSharedSearch_() {
    if (!sharedGridCtx_ || !document.getElementById('shared-folder-grid')) return;
    const k = sharedSearchQ_.trim().toLowerCase();
    const cache = sharedContentsCache || {};
    if (!k) {
        sharedInSearch_ = false;
        renderSharedGrids_(cache.subfolders || [], cache.files || [], false);
        return syncSharedSearchLabels_((cache.subfolders || []).length > 0, true, false);
    }
    if (!cache._idx) cache._idx = cache.searchIndex ? cache.searchIndex() : { folders: (cache.subfolders || []), files: (cache.files || []) };
    const folders = cache._idx.folders.filter(p => p.split('/').pop().toLowerCase().includes(k));
    const files = cache._idx.files.filter(f => (f.name + (f.format ? '.' + f.format : '')).toLowerCase().includes(k));
    sharedInSearch_ = true; sharedSearchFiles_ = files;
    renderSharedGrids_(folders, files, true);
    syncSharedSearchLabels_(folders.length > 0, files.length > 0, !folders.length && !files.length);
}

function renderSharedBreadcrumb(res, subPath) {
    const el = document.getElementById('shared-breadcrumb');
    if (res.itemType === 'file' && !res.item.folder) {
        el.style.display = 'flex';
        el.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;">Dibagikan oleh ${ownerPillHTML_(res.ownerName || 'Pengguna', res.ownerId)}</span>`;
        return;
    }
    el.style.display = 'flex';
    let html = `<span class="shared-owner-label" style="cursor:default;color:var(--text-muted);display:inline-flex;align-items:center;gap:6px;">Dibagikan oleh ${ownerPillHTML_(res.ownerName || 'Pengguna', res.ownerId)}</span>`;
    const curParts = (subPath || '').split('/').filter(Boolean);
    const rootPartsCount = Math.max(curParts.length - sharedPathSegments.length, 0);
    if (curParts.length) html += `<span class="crumb-dd" onclick="toggleSharedTree_(event)"><span class="material-symbols-rounded" style="font-size:18px;">folder_open</span><span class="mq"><b class="mq-in">${escapeHtml(curParts[curParts.length - 1])}</b></span><span class="material-symbols-rounded" style="font-size:20px;">expand_more</span></span>`;
    el.innerHTML = html;
    mqSchedule_();
}

function enterSharedSubfolder(segmentName) {
    sharedSearchQ_ = '';
    sharedNavEpoch++;
    sharedPathSegments.push(segmentName);
    navigateSharedTo();
}
function jumpSharedBreadcrumb(depthIndex) {
    sharedSearchQ_ = '';
    sharedNavEpoch++;
    sharedPathSegments = depthIndex < 0 ? [] : sharedPathSegments.slice(0, depthIndex + 1);
    navigateSharedTo();
}

async function navigateSharedTo() {
    const myEpoch = sharedNavEpoch;
    showLoadingOverlay("Membuka folder...", false, false);
    const raw = await fetchRawData_().catch(() => null);
    hideLoadingOverlay();
    if (myEpoch !== sharedNavEpoch) return;
    if (!raw) { renderShare404(); return; }

    const r = resolveSharedViewFromRaw(raw, pendingShareCode, sharedViewerUid, sharedPathSegments);

    if (!r.ok && r.notFound) { renderShare404(); return; }
    if (!r.ok && r.deleted) {
        if (sharedPathSegments.length > 0) {
            sharedNavEpoch++;
            sharedPathSegments = [];
            showToast("Folder ini sudah tidak ada lagi, kembali ke folder utama.", true);
            navigateSharedTo();
        } else {
            renderShare404();
        }
        return;
    }
    if (r.ok && !r.authorized) {
        if (sharedViewerUid && !sharedRelogTried_) { sharedRelogTried_ = true; if (await sesiUlang_(sharedViewerUid)) return navigateSharedTo(); }
        renderSharedAuthWall(r); return;
    }
    if (!r.ok || r.itemType !== 'folder') { renderShare404(); return; }

    sharedPathSegments = r.pathSegments;
    sharedLevelSnapshots = r.snapshots || [];
    pendingShareResolved = Object.assign({}, pendingShareResolved, { success: true, authorized: true, itemType: 'folder', ownerId: r.ownerId, ownerName: r.ownerName, role: r.role, item: r.item });
    renderSharedFolderBody({ ownerId: r.ownerId, ownerName: r.ownerName, itemType: 'folder', item: r.item, role: r.role }, pendingShareCode, sharedViewerUid, r.path);
    resetSharedViewScroll();
}

async function getSharedFileChunks(fileId, ownerId, shareId, viewerUid) {
    const res = await callGasAPIFetch('get_chunks', { fileId: fileId, shareId: shareId, viewerUid: viewerUid });
    if (!res || !res.success) { versiLive_++; sharedNotFoundStreak = Math.max(sharedNotFoundStreak, 1); }
    return res;
}

async function renderSharedFileBody(res, shareId, viewerUid) {
    hideSharedUploadFab();
    sharedFileShareRole = res.role === 'edit' ? 'edit' : 'view';
    const item = res.item;
    {
        const pseudo = { _standalone: true, role: res.role, ownerId: res.ownerId, ownerName: res.ownerName, itemType: undefined,
            item: { name: 'Berkas yang dibagikan', contents: { subfolders: [], files: [item] }, fileShares: {}, subfolderShares: {}, fileRoles: {}, subfolderRoles: {} } };
        return renderSharedFolderBody(pseudo, shareId, viewerUid, '');
    }
    let displayName = item.name + (item.format ? '.' + item.format : '');
    renderSharedBreadcrumb(res, '');
    const body = document.getElementById('shared-body');
    const safeDisplayName = jsStr(displayName);
    const renameBtnHTML = sharedFileShareRole === 'edit'
        ? `<button class="icon-btn" style="margin-top:16px;" onclick="sharedRenameStandaloneFile('${jsStr(item.id)}','${jsStr(item.name)}','${jsStr(shareId)}','${jsStr(viewerUid)}')" title="Ganti Nama"><span class="material-symbols-rounded">edit</span></button>`
        : '';
    body.innerHTML = `
        <div style="max-width:700px; margin:0 auto; background:#fff; border-radius:var(--radius-lg); padding:24px; box-shadow:var(--shadow-card);">
            <h2 title="${escapeHtml(displayName)}" style="font-size:18px; font-weight:800; margin-bottom:4px; min-width:0;">${nameExtHTML_(item.name, item.format)}</h2>
            <p style="font-size:12.5px; color:var(--text-muted); margin-bottom:18px;">${formatBytes(item.size)}</p>
            <div id="shared-preview-container" style="min-height:280px; background:#0f172a; border-radius:var(--radius-md); display:flex; align-items:center; justify-content:center; overflow:auto;"></div>
            <div style="display:flex; align-items:center; gap:10px;">
                <button class="btn-primary" style="margin-top:16px;" onclick="downloadSharedFile('${jsStr(item.id)}','${jsStr(item.format || '')}','${safeDisplayName}','${jsStr(shareId)}','${jsStr(viewerUid)}')"><span class="material-symbols-rounded">download</span> Unduh Berkas</button>
                ${renameBtnHTML}
            </div>
        </div>`;

    const container = document.getElementById('shared-preview-container');
    container.innerHTML = `<div style="text-align:center; padding:30px;"><div class="spinner" style="border-color: rgba(255,255,255,0.2); border-top-color: var(--accent);"></div><p style="color:#fff; margin-top:10px; font-size:13px;">Memuat pratinjau...</p></div>`;
    try {
        const chunkRes = await getSharedFileChunks(item.id, res.ownerId, shareId, viewerUid);
        if (!chunkRes.success) throw new Error(chunkRes.message || 'Gagal memuat berkas.');
        let chunks = chunkRes.data; if (typeof chunks === 'string') chunks = JSON.parse(chunks);
        chunks.sort((a, b) => a.part - b.part);
        const parts = await reconstructFileParts(chunks, null, null);
        const blob = new Blob(parts, { type: mimeFromExt(item.format) });
        const url = URL.createObjectURL(blob);
        renderPreviewContent(url, item.format, container, blob);
    } catch (e) { container.innerHTML = `<div style="color:#fff; text-align:center; padding:20px; font-size:13px;">Gagal memuat pratinjau: ${e.message}</div>`; }
}

let renameAsk_ = null;
function finishRenameAsk_(value) {
    const a = renameAsk_; if (!a) return false;
    renameAsk_ = null; a.cleanup();
    document.getElementById(a.modalId).style.display = 'none';
    a.resolve(value);
    return true;
}
function askRename_(kind, defaultValue, suffix) {
    return new Promise(resolve => {
        if (renameAsk_) finishRenameAsk_(null);
        const isFile = kind === 'file';
        const modalId = isFile ? 'rename-modal' : 'rename-folder-modal';
        const input = document.getElementById(isFile ? 'rename-input' : 'rename-folder-input');
        input.value = defaultValue == null ? '' : String(defaultValue);
        if (isFile) document.getElementById('rename-ext-label').innerText = suffix || '';
        const onKey = e => {
            if (e.key === 'Enter') { e.preventDefault(); finishRenameAsk_(input.value); }
            else if (e.key === 'Escape') finishRenameAsk_(null);
        };
        input.addEventListener('keydown', onKey);
        renameAsk_ = { modalId, resolve, cleanup: () => input.removeEventListener('keydown', onKey) };
        document.getElementById(modalId).style.display = 'flex';
        setTimeout(() => { input.focus(); input.select(); }, 50);
    });
}
async function sharedRenameStandaloneFile(fileId, currentName, shareId, viewerUid) {
    const newName = await askRename_('file', currentName, (pendingShareResolved && pendingShareResolved.item && pendingShareResolved.item.format) ? '.' + pendingShareResolved.item.format : '');
    if (newName === null) return;
    const trimmed = newName.trim();
    if (!trimmed) return showToast("Nama tidak boleh kosong.", true);
    if (trimmed === currentName) return;
    if (trimmed.length > 300) return showToast("Nama terlalu panjang (maksimal 300 karakter).", true);
    if (/[<>]/.test(trimmed)) return showToast("Nama tidak boleh mengandung karakter < atau >.", true);
    showLoadingOverlay("Menyimpan nama baru...", false, false);
    const res = await callGasAPI('shared_rename_file', { fileId: fileId, newName: trimmed, shareId: shareId, viewerUid: viewerUid });
    if (!res || (!res.success && !res.networkError)) {
        hideLoadingOverlay();
        return showToast((res && res.message) || "Gagal mengubah nama.", true);
    }
    updateLoadingOverlay(0, "Memverifikasi data...");
    const v = await verifySharedData_(shareId, viewerUid, null, r => r.item && r.item.name === trimmed);
    hideLoadingOverlay();
    if (v.ok) {
        markRecentWrite(shareId);
        showToast("Nama berhasil diubah.", false);
        const titleEl = document.querySelector('#shared-body h2');
        if (titleEl) {
            const dotIdx = titleEl.innerText.lastIndexOf('.');
            const ext = (pendingShareResolved && pendingShareResolved.item && pendingShareResolved.item.format)
                || (dotIdx !== -1 ? titleEl.innerText.substring(dotIdx + 1).trim() : '');
            setNameExt_(titleEl, trimmed, ext);
        }
        if (pendingShareResolved && pendingShareResolved.item) pendingShareResolved.item.name = trimmed;
    } else {
        showToast("Gagal mengubah nama: perubahan tidak terbaca di server. Silakan coba lagi.", true);
    }
}

async function downloadSharedFile(fileId, format, displayName, shareId, viewerUid, silentOverlay) {
    if (!silentOverlay) { showLoadingOverlay("Menyiapkan unduhan...", true, true); globalAbortController = new AbortController(); }
    try {
        const ownerIdForChunks = (pendingShareResolved && pendingShareResolved.ownerId) || (sharedRootItem && sharedRootItem.ownerId);
        const chunkRes = await getSharedFileChunks(fileId, ownerIdForChunks, shareId, viewerUid);
        if (!chunkRes.success) throw new Error(chunkRes.message || 'Gagal memuat berkas.');
        let chunks = chunkRes.data; if (typeof chunks === 'string') chunks = JSON.parse(chunks);
        chunks.sort((a, b) => a.part - b.part);
        const parts = await reconstructFileParts(chunks, (overall) => updateLoadingOverlay(overall, `Mengunduh... ${overall}%`), globalAbortController ? globalAbortController.signal : null);
        const blob = new Blob(parts, { type: mimeFromExt(format) });
        const url = URL.createObjectURL(blob);
        if (!silentOverlay) hideLoadingOverlay();
        const a = document.createElement('a'); a.href = url; a.download = displayName; document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        return true;
    } catch (e) { if (!silentOverlay) { hideLoadingOverlay(); showToast("Gagal mengunduh: " + e.message, true); } return false; }
}

async function downloadSharedSelectedBulk() {
    const fileIds = Array.from(sharedSelectedIds);
    const folderPaths = Array.from(sharedSelectedFolderPaths);
    const total = fileIds.length + folderPaths.length;
    if (total === 0) return;

    if (total === 1 && fileIds.length === 1) {
        const item = (sharedContentsCache.files || []).find(f => f.id === fileIds[0]) || (sharedSearchFiles_ || []).find(f => f.id === fileIds[0]);
        if (item) {
            const displayName = item.name + (item.format ? '.' + item.format : '');
            await downloadSharedFile(item.id, item.format, displayName, pendingShareCode, sharedViewerUid);
        }
        return;
    }
    if (total === 1 && folderPaths.length === 1) {
        await buildAndDownloadSharedZip(folderPaths[0], folderPaths[0].split('/').pop());
        return;
    }

    if (!window.JSZip) { showToast("Gagal memuat pustaka ZIP. Periksa koneksi internet Anda.", true); return; }
    sharedDownloadCancelled = false;
    globalAbortController = new AbortController();
    showLoadingOverlay(`Menyiapkan daftar isi (0/${total})...`, true, true);

    try {
        const zipEntries = [];
        for (const id of fileIds) {
            const item = (sharedContentsCache.files || []).find(f => f.id === id) || (sharedSearchFiles_ || []).find(f => f.id === id);
            if (!item) continue;
            zipEntries.push({ id: item.id, relPath: item.name + (item.format ? '.' + item.format : '') });
        }
        for (const path of folderPaths) {
            if (sharedDownloadCancelled || globalAbortController.signal.aborted) throw new Error("Dibatalkan oleh pengguna");
            const folderName = path.split('/').pop();
            const nested = await collectSharedFolderFilesRecursive(path, folderName);
            zipEntries.push(...nested);
        }

        if (zipEntries.length === 0) { hideLoadingOverlay(); showToast("Tidak ada berkas untuk diunduh (folder yang dipilih kosong).", true); return; }

        const zip = new JSZip();
        const ownerIdForChunks = pendingShareResolved && pendingShareResolved.ownerId;
        let n = 0, failed = 0;
        for (const entry of zipEntries) {
            if (sharedDownloadCancelled || globalAbortController.signal.aborted) throw new Error("Dibatalkan oleh pengguna");
            n++;
            updateLoadingOverlay(Math.round(n / zipEntries.length * 90), `Mengunduh (${n}/${zipEntries.length})...`);
            const chunkRes = await getSharedFileChunks(entry.id, ownerIdForChunks, pendingShareCode, sharedViewerUid);
            if (!chunkRes || !chunkRes.success) { failed++; continue; }
            let chunks = chunkRes.data; if (typeof chunks === 'string') { try { chunks = JSON.parse(chunks); } catch (e) {} }
            chunks.sort((a, b) => a.part - b.part);
            const parts = await reconstructFileParts(chunks, null, null);
            zip.file(entry.relPath, new Blob(parts));
        }
        updateLoadingOverlay(95, "Membungkus ZIP...");
        const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
        const url = URL.createObjectURL(zipBlob);
        hideLoadingOverlay();
        const a = document.createElement('a'); a.href = url; a.download = buildTimestampedZipName();
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 20000);
        if (failed > 0) showToast(`ZIP dibuat, tapi ${failed} berkas gagal diunduh.`, true);
        else showToast("ZIP berhasil diunduh.", false);
    } catch (e) {
        hideLoadingOverlay();
        if (e.message !== "Dibatalkan oleh pengguna") showToast("Gagal membuat ZIP: " + (e.message || 'kesalahan'), true);
        else showToast("Unduhan dibatalkan.", true);
    }
}

async function buildAndDownloadSharedZip(folderPath, folderName, silentOverlay) {
    if (!window.JSZip) { showToast("Gagal memuat pustaka ZIP. Periksa koneksi internet Anda.", true); return false; }
    try {
        if (!silentOverlay) { showLoadingOverlay(`Menyusun daftar isi folder "${folderName}"...`, true, true); globalAbortController = new AbortController(); }
        const fileList = await collectSharedFolderFilesRecursive(folderPath, '');
        if (fileList.length === 0) {
            if (!silentOverlay) { hideLoadingOverlay(); showToast(`Folder "${folderName}" kosong, tidak ada yang diunduh.`, true); }
            return false;
        }
        const zip = new JSZip();
        let n = 0;
        for (const f of fileList) {
            if (sharedDownloadCancelled || (globalAbortController && globalAbortController.signal.aborted)) throw new Error("Dibatalkan oleh pengguna");
            n++;
            updateLoadingOverlay(Math.round(n / fileList.length * 90), `Mengunduh isi "${folderName}" (${n}/${fileList.length}) ${f.name}...`);
            const ownerIdForChunks = pendingShareResolved && pendingShareResolved.ownerId;
            const chunkRes = await getSharedFileChunks(f.id, ownerIdForChunks, pendingShareCode, sharedViewerUid);
            if (!chunkRes || !chunkRes.success) continue;
            let chunks = chunkRes.data; if (typeof chunks === 'string') chunks = JSON.parse(chunks);
            chunks.sort((a, b) => a.part - b.part);
            const parts = await reconstructFileParts(chunks, null, null);
            zip.file(f.relPath, new Blob(parts));
        }
        updateLoadingOverlay(95, `Membungkus ZIP "${folderName}"...`);
        const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
        const url = URL.createObjectURL(zipBlob);
        if (!silentOverlay) hideLoadingOverlay();
        const a = document.createElement('a'); a.href = url; a.download = folderName + '.zip'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 20000);
        return true;
    } catch (e) {
        if (!silentOverlay) { hideLoadingOverlay(); if (e.message !== "Dibatalkan oleh pengguna") showToast("Gagal membuat ZIP: " + (e.message || 'kesalahan'), true); }
        return false;
    }
}

async function collectSharedFolderFilesRecursive(folderPath, relPrefix, rawData = null) {
    let results = [];
    let raw = rawData;
    if (!raw) raw = await fetchRawData_();

    const ownerId = pendingShareResolved.ownerId;

    const checkOverrideAccess = (targetId, tType, oId, vUid) => {
         const overrideRow = raw.sharesRows.find(r => r[1] === targetId && r[2] === tType && shareRowMatchesFolder_(raw, r));
         if (!overrideRow) return true;
         const oPriv = overrideRow[5];
         let oAllow = []; try { oAllow = JSON.parse(overrideRow[6] || '[]'); } catch(e){}
         if (oPriv === 'private' && vUid !== oId) return false;
         if (oPriv === 'restricted' && vUid !== oId && !oAllow.some(u => u.uid === vUid)) return false;
         return true;
    };

    for (const r of raw.fileRows) {
        if (String(r[8]) === ownerId && r[4] === folderPath) {
            if (checkOverrideAccess(r[0], 'file', ownerId, sharedViewerUid)) {
                const ext = r[3] ? '.' + r[3] : '';
                results.push({ id: r[0], name: r[1] + ext, relPath: (relPrefix ? relPrefix + '/' : '') + r[1] + ext });
            }
        }
    }

    const allFolders = raw.folderRows.filter(r => String(r[1]) === ownerId).map(r => r[0]);
    const subFoldersSet = new Set();
    allFolders.forEach(f => {
        if (f.startsWith(folderPath + '/')) {
            let rel = f.substring(folderPath.length + 1);
            let nextSeg = rel.split('/')[0];
            if (nextSeg) subFoldersSet.add(folderPath + '/' + nextSeg);
        }
    });

    for (let sf of subFoldersSet) {
        if (checkOverrideAccess(sf, 'folder', ownerId, sharedViewerUid)) {
            const segName = sf.split('/').pop();
            const nested = await collectSharedFolderFilesRecursive(sf, (relPrefix ? relPrefix + '/' : '') + segName, raw);
            results = results.concat(nested);
        }
    }
    return results;
}

async function renderSharedFolderBody(res, shareId, viewerUid, subPath) {
    const suppressEntranceAnim = sharedIsRealtimeRefresh;
    sharedIsRealtimeRefresh = false;
    sharedCurrentPath = subPath || '';
    sharedCurrentFolderName = res.item.name;
    sharedContentsCache = res.item.contents || { subfolders: [], files: [] };
    if (res.item.searchIndex) { sharedContentsCache.searchIndex = res.item.searchIndex; sharedContentsCache._idx = null; }
    sharedContentsCache.subfolderShares = res.item.subfolderShares || {};
    sharedContentsCache.fileShares = res.item.fileShares || {};
    sharedContentsCache.subfolderRoles = res.item.subfolderRoles || {};
    sharedContentsCache.fileRoles = res.item.fileRoles || {};
    sharedSelectedIds.clear(); sharedSelectedFolderPaths.clear(); sharedIsSelecting = false;
    updateSharedUploadFab(res.role, shareId, viewerUid);
    sharedStandalone_ = !!res._standalone;
    setTimeout(updateSharedPasteFab_, 0);
    if (sharedStandalone_) { const fb = document.getElementById('shared-upload-fab'); if (fb) fb.style.display = 'none'; }
    renderSharedBreadcrumb(Object.assign({ ownerId: pendingShareResolved ? pendingShareResolved.ownerId : res.ownerId, ownerName: pendingShareResolved ? pendingShareResolved.ownerName : res.ownerName }, res), subPath);

    const body = document.getElementById('shared-body');
    body.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; gap:12px; flex-wrap:wrap;">
            <h2 class="nm-scroll" title="${escapeHtml(res.item.name)}" style="font-size:22px; font-weight:800; flex:1 1 180px;">${escapeHtml(res.item.name)}</h2>
            <button class="icon-btn" title="Tampilan" onclick="openViewPrefs_()"><span class="material-symbols-rounded">view_module</span></button>
            <label id="shared-select-all-container" style="display:none; align-items:center; gap:6px; font-size:12.5px; font-weight:600; cursor:pointer; color:var(--primary);">
                <input type="checkbox" id="shared-select-all-cb" onchange="toggleSelectAllShared(this)" style="width:16px; height:16px; accent-color:var(--primary);">Pilih Semua
            </label>
        </div>
        <div style="position:relative; margin-bottom:18px; ${sharedStandalone_ ? 'display:none;' : ''}">
            <span class="material-symbols-rounded" style="position:absolute; left:13px; top:50%; transform:translateY(-50%); font-size:21px; color:var(--text-muted); pointer-events:none;">search</span>
            <input id="shared-search" type="search" placeholder="Cari di folder ini..." value="${escapeHtml(sharedSearchQ_)}" oninput="filterSharedCards_(this.value)" autocomplete="off" style="width:100%; box-sizing:border-box; padding:12px 14px 12px 44px; border:1px solid var(--border-color); border-radius:14px; background:var(--surface-subtle, transparent); color:var(--text-primary); font-size:14px; outline:none;">
        </div>
        <div class="selection-toolbar" id="shared-selection-toolbar">
            <div style="display:flex; align-items:center; gap: 8px;">
                <button class="icon-btn" onclick="clearSharedSelection()" title="Batalkan Pilihan"><span class="material-symbols-rounded">close</span></button>
                <span id="shared-selection-count" style="font-size: 13.5px; font-weight: 600;">0 dipilih</span>
            </div>
            <div style="display:flex; align-items:center; gap:4px;">
                <button class="icon-btn" id="shared-copy-sel-btn" style="display:none;" onclick="sharedCopySelected_()" title="Salin Terpilih"><span class="material-symbols-rounded">content_copy</span></button>
                <button class="icon-btn" onclick="downloadSharedSelectedBulk()" title="Download Terpilih"><span class="material-symbols-rounded">download</span></button>
            </div>
        </div>
        <div class="vm-host" id="shared-vm-host">
        <div id="shared-folder-label" style="font-size:13px; font-weight:800; color:var(--text-muted); margin:0 0 10px;">Folder</div>
        <div class="folder-grid" id="shared-folder-grid" style="margin-bottom:24px;"></div>
        <div id="shared-file-label" style="font-size:13px; font-weight:800; color:var(--text-muted); margin:0 0 10px;">Berkas</div>
        <div class="file-grid" id="shared-file-grid"></div>
        </div>
        <div id="shared-search-empty" style="display:none; text-align:center; padding:50px 20px; color:var(--text-muted); font-size:14px;">Tidak ditemukan.</div>`;
    setTimeout(() => filterSharedCards_(sharedSearchQ_), 0);

    sharedGridCtx_ = { shareId, viewerUid, suppressEntranceAnim };
    sharedInSearch_ = false;
    renderSharedGrids_(sharedContentsCache.subfolders || [], sharedContentsCache.files || [], false);
}
let sharedGridCtx_ = null, sharedInSearch_ = false, sharedSearchFiles_ = [];
function relParent_(fullPath) {
    const base = (sharedCurrentPath || '').length + 1;
    const rel = String(fullPath || '').substring(base);
    const i = rel.lastIndexOf('/');
    return i === -1 ? '' : rel.substring(0, i);
}
function enterSharedPathRel_(relPath) {
    sharedSearchQ_ = '';
    sharedNavEpoch++;
    sharedPathSegments = sharedPathSegments.concat(String(relPath).split('/').filter(Boolean));
    navigateSharedTo();
}
function renderSharedGrids_(subfolders, files, searchMode) {
    sharedLastArgs_ = [subfolders, files, searchMode];
    try { vmEnsureOwner_(); } catch (e) {}
    renderSharedGridsRaw_(vmSortFolders_((subfolders || []).slice(), true), vmSortFiles_((files || []).slice()), searchMode);
    vmApplyShared_();
}
function renderSharedGridsRaw_(subfolders, files, searchMode) {
    const { shareId, viewerUid, suppressEntranceAnim } = sharedGridCtx_;
    const folderGrid = document.getElementById('shared-folder-grid');
    const fileGrid = document.getElementById('shared-file-grid');
    if (!folderGrid || !fileGrid) return;
    folderGrid.innerHTML = ''; fileGrid.innerHTML = '';
    if (suppressEntranceAnim) { folderGrid.classList.add('no-entrance-anim'); fileGrid.classList.add('no-entrance-anim'); }
    if (subfolders.length === 0) folderGrid.style.display = 'none'; else folderGrid.style.display = 'grid';
    subfolders.forEach(sf => {
        const safePath = jsStr(sf);
        const isSelected = sharedSelectedFolderPaths.has(sf);
        const card = document.createElement('div'); card.className = `folder-card ${isSelected ? 'selected' : ''} ${sharedIsSelecting ? 'selecting' : ''}`;
        card.dataset.vmN = sf.split('/').pop(); card.dataset.vmD = ''; card.dataset.vmS = 0; card.dataset.vmE = '';
        card.innerHTML = `
            <input type="checkbox" class="folder-checkbox" ${isSelected ? 'checked' : ''} onchange="toggleSharedFolderSelect(event,'${safePath}', this)">
            <div class="folder-icon-box"><span class="material-symbols-rounded">folder</span></div>
            <div class="folder-info"><span class="folder-name" title="${escapeHtml(sf.split('/').pop())}">${escapeHtml(sf.split('/').pop())}</span>${searchMode && relParent_(sf) ? `<span class="folder-meta" style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">di: ${escapeHtml(relParent_(sf))}</span>` : ''}</div>
            <button class="icon-btn folder-menu-btn" onclick="openSharedFolderMenu(event, '${safePath}')"><span class="material-symbols-rounded" style="font-size:20px;">more_vert</span></button>
        `;
        attachLongPressHandlers(card, () => {
            suppressNextClick = true; sharedIsSelecting = true;
            const chk = card.querySelector('.folder-checkbox'); chk.checked = !isSelected; toggleSharedFolderSelect(null, sf, chk);
        }, (e) => {
            if (e.target.closest('button') || e.target.closest('input')) return;
            if (sharedIsSelecting) { const chk = card.querySelector('.folder-checkbox'); chk.checked = !chk.checked; toggleSharedFolderSelect(e, sf, chk); }
            else if (searchMode) enterSharedPathRel_(sf.substring((sharedCurrentPath || '').length + 1));
            else enterSharedSubfolder(sf.split('/').pop());
        });
        folderGrid.appendChild(card);
    });

    if (!searchMode && files.length === 0 && subfolders.length === 0) { fileGrid.innerHTML = `<div class="vm-empty" style="grid-column:1/-1; text-align:center; padding:60px 20px; color:var(--text-muted); font-size:14px;">Tidak ada berkas di sini.</div>`; }
    files.forEach(f => {
        const ext = (f.format || '').toLowerCase();
        let displayFilename = f.name + (ext ? '.' + ext : '');
        const isSelected = sharedSelectedIds.has(f.id);
        const card = document.createElement('div'); card.className = `file-card ${isSelected ? 'selected' : ''} ${sharedIsSelecting ? 'selecting' : ''}`;
        card.dataset.vmN = f.name || ''; card.dataset.vmD = f.up || ''; card.dataset.vmS = f.size || 0; card.dataset.vmE = ext;
        card.innerHTML = `
            <input type="checkbox" class="file-checkbox" ${isSelected ? 'checked' : ''} onchange="toggleSharedSelect(event,'${f.id}', this)">
            <button class="icon-btn file-menu-btn" onclick="openSharedFileMenu(event, '${f.id}')"><span class="material-symbols-rounded" style="font-size:20px;">more_vert</span></button>
            <div class="file-thumbnail" id="shared-thumb-${f.id}"><span class="material-symbols-rounded" style="font-size:42px;">${getFileIcon(f.format)}</span></div>
            <div class="file-info-area"><span class="file-title-text" title="${escapeHtml(displayFilename)}">${nameExtHTML_(f.name, ext)}</span>${fileSubRowHTML_(formatBytes(f.size), f.id)}${searchMode && f._nested ? `<span class="folder-meta" style="display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">di: ${escapeHtml(relParent_(f._where + '/x'))}</span>` : ''}</div>
        `;
        attachLongPressHandlers(card, () => {
            suppressNextClick = true; sharedIsSelecting = true;
            const chk = card.querySelector('.file-checkbox'); chk.checked = !isSelected; toggleSharedSelect(null, f.id, chk);
        }, (e) => {
            if (e.target.closest('button') || e.target.closest('input')) return;
            if (sharedIsSelecting) { const chk = card.querySelector('.file-checkbox'); chk.checked = !chk.checked; toggleSharedSelect(e, f.id, chk); }
            else openSharedFilePreviewModal(f, shareId, viewerUid);
        });
        fileGrid.appendChild(card);
        if (IMAGE_EXTENSIONS.has(ext) || VIDEO_EXTENSIONS.has(ext)) loadSharedCardThumbnail(f, ext, `shared-thumb-${f.id}`, shareId, viewerUid);
    });
    updateSharedSelectionToolbar();
}

function toggleSharedSelect(e, fileId, checkbox) {
    if (e) e.stopPropagation();
    if (checkbox.checked) sharedSelectedIds.add(fileId); else sharedSelectedIds.delete(fileId);
    sharedIsSelecting = (sharedSelectedIds.size + sharedSelectedFolderPaths.size) > 0;
    document.querySelectorAll('#shared-folder-grid .folder-card, #shared-file-grid .file-card').forEach(c => c.classList.toggle('selecting', sharedIsSelecting));
    const card = checkbox.closest ? checkbox.closest('.file-card') : null;
    if (card) card.classList.toggle('selected', checkbox.checked);
    updateSharedSelectionToolbar();
}
function toggleSharedFolderSelect(e, folderPath, checkbox) {
    if (e) e.stopPropagation();
    if (checkbox.checked) sharedSelectedFolderPaths.add(folderPath); else sharedSelectedFolderPaths.delete(folderPath);
    sharedIsSelecting = (sharedSelectedIds.size + sharedSelectedFolderPaths.size) > 0;
    document.querySelectorAll('#shared-folder-grid .folder-card, #shared-file-grid .file-card').forEach(c => c.classList.toggle('selecting', sharedIsSelecting));
    const card = checkbox.closest ? checkbox.closest('.folder-card') : null;
    if (card) card.classList.toggle('selected', checkbox.checked);
    updateSharedSelectionToolbar();
}
function toggleSelectAllShared(checkbox) {
    const folders = sharedContentsCache.subfolders || [];
    const files = sharedContentsCache.files || [];
    if (checkbox.checked) {
        sharedIsSelecting = true;
        folders.forEach(f => sharedSelectedFolderPaths.add(f));
        files.forEach(f => sharedSelectedIds.add(f.id));
    } else {
        folders.forEach(f => sharedSelectedFolderPaths.delete(f));
        files.forEach(f => sharedSelectedIds.delete(f.id));
        sharedIsSelecting = false;
    }
    document.querySelectorAll('#shared-folder-grid .folder-card, #shared-file-grid .file-card').forEach(c => {
        c.classList.toggle('selecting', sharedIsSelecting);
        c.classList.toggle('selected', checkbox.checked);
        const chk = c.querySelector('input[type=checkbox]'); if (chk) chk.checked = checkbox.checked;
    });
    updateSharedSelectionToolbar();
}
function clearSharedSelection() {
    sharedSelectedIds.clear(); sharedSelectedFolderPaths.clear(); sharedIsSelecting = false;
    document.querySelectorAll('#shared-folder-grid .folder-card, #shared-file-grid .file-card').forEach(c => {
        c.classList.remove('selecting', 'selected');
        const chk = c.querySelector('input[type=checkbox]'); if (chk) chk.checked = false;
    });
    updateSharedSelectionToolbar();
}
function updateSharedSelectionToolbar() {
    const toolbar = document.getElementById('shared-selection-toolbar'); if (!toolbar) return;
    const count = sharedSelectedIds.size + sharedSelectedFolderPaths.size;
    const totalItems = (sharedContentsCache.subfolders || []).length + (sharedContentsCache.files || []).length;
    const selectAllContainer = document.getElementById('shared-select-all-container');
    const selectAllCb = document.getElementById('shared-select-all-cb');
    if (selectAllContainer) selectAllContainer.style.display = (count > 0 && totalItems > 0) ? 'flex' : 'none';
    if (selectAllCb) selectAllCb.checked = totalItems > 0 && count === totalItems;
    const cb0 = document.getElementById('shared-copy-sel-btn'); if (cb0) cb0.style.display = sharedCanCopy_() ? '' : 'none';
    if (count > 0) { toolbar.classList.add('show'); document.getElementById('shared-selection-count').innerText = `${count} dipilih`; }
    else toolbar.classList.remove('show');
}

let sharedMenuTargetFile = null;
let sharedMenuTargetFolderPath = '';
function openSharedFileMenu(e, fileId) {
    e.stopPropagation();
    const item = (sharedContentsCache.files || []).find(f => f.id === fileId) || (sharedSearchFiles_ || []).find(f => f.id === fileId);
    if (!item) return;
    sharedMenuTargetFile = item;
    let displayName = item.name + (item.format ? '.' + item.format : '');
    setNameExt_(document.getElementById('opt-file-title'), item.name, item.format);
    let editItemsHTML = '';
    const fileItemRole = (sharedContentsCache.fileRoles || {})[fileId];
    if (sharedUploadFabRole === 'edit' && fileItemRole !== 'view') {
        editItemsHTML = `
        <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 6px 0;">
        <div class="action-menu-item" onclick="sharedRenameFileFromMenu()"><span class="material-symbols-rounded">edit</span> Ganti Nama</div>
        <div class="action-menu-item danger" onclick="sharedDeleteFileFromMenu()"><span class="material-symbols-rounded">delete</span> Buang ke Sampah</div>`;
    }
    if (sharedStandalone_ && editItemsHTML) editItemsHTML = `<hr style="border: 0; border-top: 1px solid var(--border-color); margin: 6px 0;"><div class="action-menu-item" onclick="sharedRenameFileFromMenu()"><span class="material-symbols-rounded">edit</span> Ganti Nama</div>`;
    const shareInfo = (sharedContentsCache.fileShares || {})[fileId];
    let copyLinkHTML = '';
    if (shareInfo && shareInfo.privacy) {
        copyLinkHTML = `<div class="action-menu-item" onclick="copySharedSubItemLink('${shareInfo.shareId}')"><span class="material-symbols-rounded">link</span> Salin Link</div>`;
    } else {
        copyLinkHTML = COPY_LINK_ITEM_HTML_("copySharedDeepLink('file')");
    }
    const gwnItemHTML = (item.format || '').toLowerCase() === 'gwn' ? `<div class="action-menu-item" onclick="vmApplyGwnFromMenu_('shared')" style="color:var(--primary);"><span class="material-symbols-rounded" style="color:var(--primary);">view_module</span> Terapkan Tampilan</div><hr style="border: 0; border-top: 1px solid var(--border-color); margin: 6px 0;">` : '';
    document.getElementById('file-opt-container').innerHTML = `
        ${gwnItemHTML}
        <div class="action-menu-item" onclick="openSharedFileInfoFromMenu()"><span class="material-symbols-rounded">info</span> Detail Berkas</div>
        <div class="action-menu-item" onclick="downloadSharedFileFromMenu()"><span class="material-symbols-rounded">download</span> Download Berkas</div>
        ${sharedCanCopy_() ? `<div class="action-menu-item" onclick="sharedCopyFromMenu_('file')"><span class="material-symbols-rounded">content_copy</span> Salin</div>` : ''}
        ${copyLinkHTML}
        ${editItemsHTML}
    `;
    document.getElementById('file-options-modal').style.display = 'flex';
}
function downloadSharedFileFromMenu() {
    closeFileOptions();
    if (!sharedMenuTargetFile) return;
    const item = sharedMenuTargetFile;
    let displayName = item.name + (item.format ? '.' + item.format : '');
    downloadSharedFile(item.id, item.format, displayName, pendingShareCode, sharedViewerUid);
}
async function sharedRenameFileFromMenu() {
    closeFileOptions();
    if (!sharedMenuTargetFile) return;
    const item = sharedMenuTargetFile;
    if (sharedStandalone_) return sharedRenameStandaloneFile(item.id, item.name, pendingShareCode, sharedViewerUid);
    const newName = await askRename_('file', item.name, item.format ? '.' + item.format : '');
    if (newName === null) return;
    const trimmed = newName.trim();
    if (!trimmed) return showToast("Nama tidak boleh kosong.", true);
    if (trimmed.length > 300) return showToast("Nama terlalu panjang (maksimal 300 karakter).", true);
    if (/[<>]/.test(trimmed)) return showToast("Nama tidak boleh mengandung karakter < atau >.", true);
    if (trimmed === item.name) return;
    const folderAtStart = item._nested ? (item._where || '') : sharedCurrentPath;
    showLoadingOverlay("Menyimpan nama baru...", false, false);
    const res = await callGasAPI('shared_rename_file', { fileId: item.id, newName: trimmed, shareId: pendingShareCode, viewerUid: sharedViewerUid });
    if (!res || (!res.success && !res.networkError)) {
        hideLoadingOverlay();
        return showToast((res && res.message) || "Gagal mengubah nama.", true);
    }
    updateLoadingOverlay(0, "Memverifikasi data...");
    const v = await verifySharedData_(pendingShareCode, sharedViewerUid, folderAtStart || null,
        r => r.item && r.item.contents && (r.item.contents.files || []).some(f => String(f.id) === String(item.id) && f.name === trimmed));
    if (v.ok) {
        markRecentWrite(pendingShareCode);
        item.name = trimmed;
        if (sharedInSearch_) await navigateSharedTo(); else renderSharedFolderBody(pendingShareResolved, pendingShareCode, sharedViewerUid, sharedCurrentPath);
        hideLoadingOverlay();
        showToast("Nama berhasil diubah.", false);
    } else { hideLoadingOverlay(); showToast("Gagal mengubah nama: perubahan tidak terbaca di server. Silakan coba lagi.", true); }
}
function sharedDeleteFileFromMenu() {
    closeFileOptions();
    if (!sharedMenuTargetFile) return;
    const item = sharedMenuTargetFile;
    showConfirm("Pindahkan berkas ini ke tempat sampah pemilik?", "Hapus Berkas", async () => {
        showLoadingOverlay("Menghapus berkas...", false, false);
        const res = await callGasAPI('shared_delete_file', { fileId: item.id, shareId: pendingShareCode, viewerUid: sharedViewerUid });
        if (res && res.success) {
            sharedContentsCache.files = (sharedContentsCache.files || []).filter(f => f.id !== item.id);
            if (sharedInSearch_) await navigateSharedTo(); else renderSharedFolderBody(pendingShareResolved, pendingShareCode, sharedViewerUid, sharedCurrentPath);
            hideLoadingOverlay();
            showToast("Berkas dipindahkan ke sampah.", false);
        } else { hideLoadingOverlay(); showToast((res && res.message) || "Gagal menghapus berkas.", true); }
    });
}
function openSharedFileInfoFromMenu() {
    closeFileOptions();
    if (!sharedMenuTargetFile) return;
    const item = sharedMenuTargetFile;
    let displayName = item.name + (item.format ? '.' + item.format : '');
    const ext = (item.format || '').toLowerCase();
    setNameExt_(document.getElementById('info-name'), item.name, item.format);
    document.getElementById('info-format').innerText = (item.format || 'Tidak diketahui');
    document.getElementById('info-size').innerText = formatBytes(item.size);
    document.getElementById('info-location').innerText = sharedCurrentPath || 'Beranda';
    document.getElementById('info-id').innerText = item.id;
    { const code = pendingShareCode, vu = sharedViewerUid, ow = (pendingShareResolved && pendingShareResolved.ownerId) || (sharedRootItem && sharedRootItem.ownerId);
      isiTanggalInfo_(item, () => getSharedFileChunks(item.id, ow, code, vu)); }
    const exifContainer = document.getElementById('info-exif-container');
    exifContainer.innerHTML = '';
    if (['jpg','jpeg','png','webp','tiff','tif','heic','heif','avif','cr2','nef','arw','dng','raw','rw2','orf','pef','srw'].includes(ext)) {
        loadExifForSharedFile(item, exifContainer);
    }
    document.getElementById('file-info-modal').style.display = 'flex';
}

async function loadExifForSharedFile(item, exifContainer) {
    exifContainer.innerHTML = `<div style="font-size:12.5px; color:var(--primary); margin-top:12px; display:flex; align-items:center; gap:6px;"><span class="spinner" style="width:14px; height:14px; border-width:2px; border-top-color:var(--primary);"></span> Memuat metadata foto...</div>`;
    try {
        const ownerIdForChunks = (pendingShareResolved && pendingShareResolved.ownerId) || (sharedRootItem && sharedRootItem.ownerId);
        const res = await getSharedFileChunks(item.id, ownerIdForChunks, pendingShareCode, sharedViewerUid);
        if (!res || !res.success || !res.data) throw new Error("Metadata chunk tidak ditemukan");
        let chunks = res.data;
        if (typeof chunks === 'string') chunks = JSON.parse(chunks);
        if (!Array.isArray(chunks) || chunks.length === 0) throw new Error("Data chunk kosong");
        chunks.sort((a, b) => a.part - b.part);
        const pathBlob = await fetchBinaryWithFallback(`${STORE_URL}/tg/getFile?file_id=${chunks[0].telegramFileId}`);
        const pathText = await pathBlob.text();
        const pathData = JSON.parse(pathText);
        if (!pathData.ok || !pathData.result) throw new Error("Gagal resolusi path file Telegram");
        const fileUrl = `${STORE_URL}/tg/file/${pathData.result.file_path}`;
        const imageBlob = await fetchBinaryWithFallback(fileUrl);
        await parseAndShowExif(imageBlob, exifContainer);
    } catch (e) { exifContainer.innerHTML = `<div style="font-size:12px; color:var(--text-muted); margin-top:12px;">Tidak ada metadata ekstra atau gagal memuat.</div>`; }
}

function openSharedFolderMenu(e, folderPath) {
    e.stopPropagation();
    sharedMenuTargetFolderPath = folderPath;
    document.getElementById('opt-file-title').innerText = folderPath.split('/').pop();
    document.getElementById('opt-file-title').title = folderPath.split('/').pop();
    let editItemsHTML = '';
    const folderItemRole = (sharedContentsCache.subfolderRoles || {})[folderPath];
    if (sharedUploadFabRole === 'edit' && folderItemRole !== 'view') {
        editItemsHTML = `
        <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 6px 0;">
        <div class="action-menu-item" onclick="sharedRenameFolderFromMenu()"><span class="material-symbols-rounded">edit</span> Ganti Nama</div>
        <div class="action-menu-item danger" onclick="sharedDeleteFolderFromMenu()"><span class="material-symbols-rounded">delete</span> Buang ke Sampah</div>`;
    }
    const shareInfo = (sharedContentsCache.subfolderShares || {})[folderPath];
    let copyLinkHTML = '';
    if (shareInfo && shareInfo.privacy) {
        copyLinkHTML = `<div class="action-menu-item" onclick="copySharedSubItemLink('${shareInfo.shareId}')"><span class="material-symbols-rounded">link</span> Salin Link</div>`;
    } else {
        copyLinkHTML = COPY_LINK_ITEM_HTML_("copySharedDeepLink('folder')");
    }
    document.getElementById('file-opt-container').innerHTML = `
        <div class="action-menu-item" onclick="openSharedFolderInfoFromMenu()"><span class="material-symbols-rounded">info</span> Informasi</div>
        <div class="action-menu-item" onclick="downloadSharedFolderFromMenu()"><span class="material-symbols-rounded">folder_zip</span> Download sebagai ZIP</div>
        ${sharedCanCopy_() ? `<div class="action-menu-item" onclick="sharedCopyFromMenu_('folder')"><span class="material-symbols-rounded">content_copy</span> Salin</div>` : ''}
        ${copyLinkHTML}
        ${editItemsHTML}
    `;
    document.getElementById('file-options-modal').style.display = 'flex';
}

function openSharedListOptions_(e, shareId) {
    e.stopPropagation();
    const it = (sharedWithMeItems || []).find(x => x.shareId === shareId); if (!it) return;
    document.getElementById('opt-folder-title').innerText = it.itemName;
    document.getElementById('opt-folder-title').title = it.itemName;
    document.getElementById('folder-opt-container').innerHTML = `
        <div class="action-menu-item" onclick="copySharedListLink_('${jsStr(shareId)}')"><span class="material-symbols-rounded">link</span> Salin Link</div>
        ${it.role === 'edit' ? `<div class="action-menu-item" onclick="copySharedListItem_('${jsStr(shareId)}')"><span class="material-symbols-rounded">content_copy</span> Salin</div>` : ''}
        <div class="action-menu-item" onclick="showSharedListProps_('${jsStr(shareId)}')"><span class="material-symbols-rounded">info</span> Properti</div>
    `;
    document.getElementById('folder-options-modal').style.display = 'flex';
}
function copySharedListLink_(shareId) {
    closeFolderOptions();
    const link = buildShareLink(shareId);
    navigator.clipboard && navigator.clipboard.writeText(link).then(() => showToast("Link disalin!", false)).catch(() => {
        const tmp = document.createElement('textarea'); tmp.value = link; document.body.appendChild(tmp); tmp.select();
        document.execCommand('copy'); document.body.removeChild(tmp); showToast("Link disalin!", false);
    });
}
function copySharedListItem_(shareId) {
    closeFolderOptions();
    const it = (sharedWithMeItems || []).find(x => x.shareId === shareId); if (!it) return;
    if (it.role !== 'edit') return showToast("Salin hanya bisa jika kamu punya akses edit.", true);
    const entry = it.itemType === 'folder' ? { type: 'folder', path: it.itemId } : { type: 'file', id: it.itemId };
    clipboardItem = Object.assign({ src: 'shared', shareId, label: it.itemName, mode: 'copy', items: [entry] }, entry);
    updateFabForPaste();
    showToast(`"${it.itemName}" disalin. Buka folder tujuan di Beranda lalu tekan Tempel.`, false);
}
async function showSharedListProps_(shareId) {
    const it = (sharedWithMeItems || []).find(x => x.shareId === shareId); if (!it) return;
    const box = document.getElementById('folder-opt-container');
    const row = (k, v) => `<div style="display:flex; gap:10px; padding:8px 4px; border-bottom:1px solid var(--border-color); font-size:13.5px;"><span style="flex:0 0 38%; color:var(--text-muted);">${k}</span><b style="flex:1; min-width:0; overflow-wrap:anywhere;">${v}</b></div>`;
    const base = row('Nama', escapeHtml(it.itemName)) + row('Jenis', it.itemType === 'folder' ? 'Folder' : 'Berkas')
        + row('Akses', it.role === 'edit' ? 'Bisa mengedit' : 'Hanya melihat');
    document.getElementById('opt-folder-title').innerText = 'Properti';
    box.innerHTML = base + `<div id="shared-props-extra" style="padding:10px 4px; color:var(--text-muted); font-size:13px;">Menghitung isi...</div>`;
    let extra = '';
    try {
        const raw = await fetchRawData_();
        const r = resolveSharedViewFromRaw(raw, shareId, currentOwnerId, []);
        if (r && r.ok && r.item && r.item.searchIndex) {
            const idx = r.item.searchIndex();
            extra = row('Isi', `${idx.folders.length} folder, ${idx.files.length} file`);
        }
    } catch (e) {}
    const ex = document.getElementById('shared-props-extra');
    if (ex) ex.outerHTML = extra || `<div style="padding:10px 4px; color:var(--text-muted); font-size:13px;">Isi folder tidak bisa dihitung sekarang.</div>`;
}
function sharedCanCopy_() {
    return !!(sharedUploadFabRole === 'edit' && (sharedViewerUid || currentOwnerId) && pendingShareCode && !sharedStandalone_);
}
function sharedCopyFromMenu_(kind) {
    closeFileOptions();
    if (!sharedCanCopy_()) return showToast("Salin hanya bisa jika kamu login dan punya akses edit.", true);
    let entry, label;
    if (kind === 'file') {
        const it = sharedMenuTargetFile; if (!it) return;
        entry = { type: 'file', id: it.id }; label = it.name + (it.format ? '.' + it.format : '');
    } else {
        const p = sharedMenuTargetFolderPath; if (!p) return;
        entry = { type: 'folder', path: p }; label = p.split('/').pop();
    }
    clipboardItem = Object.assign({ src: 'shared', shareId: pendingShareCode, label, mode: 'copy', items: [entry] }, entry);
    updateFabForPaste(); updateSharedPasteFab_();
    showToast(`"${label}" disalin. Tekan Tempel untuk menempelkan.`, false);
}
function sharedCopySelected_() {
    if (!sharedCanCopy_()) return showToast("Salin hanya bisa jika kamu login dan punya akses edit.", true);
    const entries = [
        ...Array.from(sharedSelectedFolderPaths).map(p => ({ type: 'folder', path: p })),
        ...Array.from(sharedSelectedIds).map(id => ({ type: 'file', id }))
    ];
    if (!entries.length) return;
    const label = entries.length === 1 ? 'Item' : `${entries.length} item`;
    clipboardItem = Object.assign({ src: 'shared', shareId: pendingShareCode, label, mode: 'copy', items: entries }, entries[0]);
    clearSharedSelection();
    updateFabForPaste(); updateSharedPasteFab_();
    showToast(`${label} disalin. Tekan Tempel untuk menempelkan.`, false);
}
async function pasteSharedClipHere_(targetFolder, fromSharedPage) {
    const c = clipboardItem; if (!c) return;
    const uid = sharedViewerUid || currentOwnerId;
    showLoadingOverlay("Memproses...", false, false);
    let res = null;
    try { res = await callGasAPI('shared_copy_out', { shareId: c.shareId, viewerUid: uid, targetParent: targetFolder || '', items: c.items || [] }); }
    catch (e) { res = null; }
    if (!res || res.success === false || !(res.done > 0)) {
        hideLoadingOverlay();
        return showToast((res && res.message) || "Gagal menyalin ke drive Anda. Pastikan kamu masih punya akses edit.", true);
    }
    clipboardItem = null; // tombol tempel hilang
    try { markRecentWrite(c.shareId); } catch (e) {}
    if (fromSharedPage) {
        await navigateSharedTo();            // kembali ke halaman & folder shared yang sama
        updateSharedPasteFab_();
    } else {
        await syncData(); renderUI();
        updateFabForPaste();                 // FAB kembali jadi tombol +
    }
    hideLoadingOverlay();
    showToast(`${res.done || 0} item berhasil disalin ke drive Anda.`, false);
}
function updateSharedPasteFab_() {
    let fab = document.getElementById('shared-paste-fab');
    if (!_clip_) syncClipFromStorage_();
    const c = _clip_;
    const bodyEl = document.getElementById('shared-body');
    const active = !!(bodyEl && bodyEl.offsetParent !== null && pendingShareCode && sharedGridCtx_ && !sharedStandalone_);
    const isSharedClip = !!(c && c.src === 'shared');
    if (!active || !c || (c.src && c.src !== 'own' && !isSharedClip) || (isSharedClip && !(sharedViewerUid || currentOwnerId))) { if (fab) fab.style.display = 'none'; const up0 = document.getElementById('shared-upload-fab'); if (up0) up0.style.visibility = ''; return; }
    if (!fab) { fab = document.createElement('div'); fab.id = 'shared-paste-fab'; document.body.appendChild(fab); }
    const pill = 'display:flex; align-items:center; gap:8px; height:52px; box-sizing:border-box; padding:0 22px; border:none; border-radius:999px; background:var(--primary); color:#fff; font-weight:700; font-size:14.5px; cursor:pointer; box-shadow:0 4px 14px rgba(0,0,0,.25); white-space:nowrap;';
    const xb = 'display:flex; align-items:center; justify-content:center; width:52px; height:52px; flex:0 0 52px; box-sizing:border-box; border:none; border-radius:50%; background:var(--surface-subtle,#e5e7eb); color:var(--text-primary,#111); cursor:pointer; box-shadow:0 4px 14px rgba(0,0,0,.25);';
    fab.style.cssText = 'position:fixed; right:16px; bottom:calc(var(--bottom-nav-height, 0px) + 16px); z-index:1400; display:flex; flex-direction:row; align-items:center; gap:10px; max-width:calc(100vw - 32px);';
    const up = document.getElementById('shared-upload-fab'); if (up) up.style.visibility = 'hidden'; // tombol + diganti Tempel
    const cut = !isSharedClip && c.mode === 'cut';
    const act = isSharedClip ? (sharedUploadFabRole === 'edit' ? 'pasteSharedIntoShared_()' : "pasteSharedClipHere_('', true)") : 'pasteIntoShared_()';
    fab.innerHTML = `<button type="button" style="${pill}" onclick="${act}"><span class="material-symbols-rounded" style="font-size:22px;">${cut ? 'content_cut' : 'content_paste'}</span><span>${cut ? 'Pindah' : 'Tempel'}</span></button><button type="button" style="${xb}" title="Batal" onclick="clearClipboard()"><span class="material-symbols-rounded" style="font-size:24px;">close</span></button>`;
}
// salinan dari folder shared (mana pun) -> folder shared yang sedang dibuka (butuh edit di tujuan)
async function pasteSharedIntoShared_() {
    const c = clipboardItem; if (!c || c.src !== 'shared') return;
    if (sharedUploadFabRole !== 'edit') return showToast("Akses ditolak: kamu hanya punya izin melihat di folder ini.", true);
    const items = c.items || [];
    if (c.shareId === pendingShareCode && items.some(i => i.type === 'folder'))
        return showToast("Folder tidak bisa disalin ke dalam folder yang dibagikan yang sama.", true);
    showLoadingOverlay("Memproses...", false, false);
    let res = null;
    try { res = await callGasAPI('shared_copy_between', { srcShareId: c.shareId, shareId: pendingShareCode, viewerUid: sharedViewerUid || currentOwnerId, targetFolder: sharedCurrentPath, items }); }
    catch (e) { res = null; }
    if (!res || res.success === false || !(res.done > 0)) {
        hideLoadingOverlay();
        return showToast((res && res.message) || "Gagal menempel. Pastikan kamu punya akses edit di kedua folder.", true);
    }
    clipboardItem = null;
    try { markRecentWrite(pendingShareCode); } catch (e) {}
    await navigateSharedTo();               // tetap di folder yang sama
    updateSharedPasteFab_();
    hideLoadingOverlay();
    showToast(`${res.done} item berhasil ditempel.`, false);
}
async function pasteIntoShared_() {
    const c = clipboardItem; if (!c || (c.src && c.src !== 'own')) return;
    if (sharedUploadFabRole !== 'edit') return showToast("Akses ditolak: kamu hanya punya izin melihat di folder ini.", true);
    const items = c.type === 'multi' ? c.items : [c];
    const payload = items.map(it => it.type === 'file' ? { type: 'file', id: it.id } : { type: 'folder', path: it.path });
    const isCut = c.mode === 'cut';
    showLoadingOverlay(isCut ? "Memproses..." : "Memproses...", false, false);
    let res = null;
    try { res = await callGasAPI('shared_paste_in', { shareId: pendingShareCode, viewerUid: sharedViewerUid, targetFolder: sharedCurrentPath, mode: isCut ? 'move' : 'copy', items: payload }); }
    catch (e) { res = null; }
    if (!res || res.success === false) { hideLoadingOverlay(); return showToast((res && res.message) || "Akses ditolak atau gagal menempel.", true); }
    if (isCut) clipboardItem = null;
    try { markRecentWrite(pendingShareCode); } catch (e) {}
    await navigateSharedTo();
    hideLoadingOverlay();
    showToast(`${res.done || 0} item ${isCut ? 'dipindahkan' : 'disalin'}.${isCut ? ' Kepemilikan kini milik pemilik folder.' : ''}`, false);
}
function copySharedSubItemLink(shareId) {
    closeFileOptions();
    const link = buildShareLink(shareId);
    navigator.clipboard && navigator.clipboard.writeText(link).then(() => showToast("Link disalin!", false)).catch(() => {
        const tmp = document.createElement('textarea'); tmp.value = link; document.body.appendChild(tmp); tmp.select();
        document.execCommand('copy'); document.body.removeChild(tmp); showToast("Link disalin!", false);
    });
}
async function sharedRenameFolderFromMenu() {
    closeFileOptions();
    if (!sharedMenuTargetFolderPath) return;
    const path = sharedMenuTargetFolderPath;
    const oldName = path.split('/').pop();
    const newName = await askRename_('folder', oldName);
    if (newName === null) return;
    const trimmed = newName.trim();
    if (!trimmed) return showToast("Nama tidak boleh kosong.", true);
    if (trimmed.length > 300) return showToast("Nama terlalu panjang (maksimal 300 karakter).", true);
    if (/[<>\/]/.test(trimmed)) return showToast("Nama tidak boleh mengandung karakter < > /.", true);
    if (trimmed === oldName) return;
    const parentPath = path.substring(0, path.lastIndexOf('/'));
    const newPath = parentPath ? parentPath + '/' + trimmed : trimmed;
    showLoadingOverlay("Menyimpan nama baru...", false, false);
    const res = await callGasAPI('shared_rename_folder', { folderPath: path, newName: trimmed, shareId: pendingShareCode, viewerUid: sharedViewerUid });
    if (!res || (!res.success && !res.networkError)) {
        hideLoadingOverlay();
        return showToast((res && res.message) || "Gagal mengubah nama folder.", true);
    }
    updateLoadingOverlay(0, "Memverifikasi data...");
    const lc = x => String(x || '').toLowerCase();
    const v = await verifySharedData_(pendingShareCode, sharedViewerUid, parentPath || null, r => {
        const subs = (r.item && r.item.contents && r.item.contents.subfolders) || [];
        return subs.some(f => lc(f) === lc(newPath)) && !subs.some(f => lc(f) === lc(path));
    });
    if (v.ok) {
        markRecentWrite(pendingShareCode);
        const rr = v.res;
        if (sharedInSearch_) await navigateSharedTo();
        else renderSharedFolderBody({ ownerId: rr.ownerId, ownerName: rr.ownerName, itemType: 'folder', item: rr.item, role: rr.role }, pendingShareCode, sharedViewerUid, (rr.item && rr.item.path) || sharedCurrentPath);
        hideLoadingOverlay();
        showToast("Nama folder berhasil diubah.", false);
    } else { hideLoadingOverlay(); showToast("Gagal mengubah nama folder: perubahan tidak terbaca di server. Silakan coba lagi.", true); }
}
function sharedDeleteFolderFromMenu() {
    closeFileOptions();
    if (!sharedMenuTargetFolderPath) return;
    const path = sharedMenuTargetFolderPath;
    showConfirm("Pindahkan folder ini beserta isinya ke tempat sampah pemilik?", "Hapus Folder", async () => {
        showLoadingOverlay("Menghapus folder...", false, false);
        const res = await callGasAPI('shared_delete_folder', { folderPath: path, shareId: pendingShareCode, viewerUid: sharedViewerUid });
        if (res && res.success) {
            await navigateSharedTo();
            hideLoadingOverlay();
            showToast("Folder dipindahkan ke sampah.", false);
        } else { hideLoadingOverlay(); showToast((res && res.message) || "Gagal menghapus folder.", true); }
    });
}
function downloadSharedFolderFromMenu() {
    closeFileOptions();
    if (!sharedMenuTargetFolderPath) return;
    buildAndDownloadSharedZip(sharedMenuTargetFolderPath, sharedMenuTargetFolderPath.split('/').pop(), false);
}

const CODE_EXTENSIONS = new Set(['js','ts','jsx','tsx','py','java','c','cpp','h','hpp','cs','go','rs','php','rb','swift','kt','kts','dart','lua','sh','bash','bat','ps1','html','htm','css','scss','sass','json','xml','yaml','yml','sql','vue','svelte','md','txt','log','ini','conf','env']);
const IMAGE_EXTENSIONS = new Set(['jpg','jpeg','png','webp','gif','bmp','svg','tif','tiff','avif','ico','heic','heif','cr2','nef','arw','dng','raw','rw2','orf','pef','srw']);
const VIDEO_EXTENSIONS = new Set(['mp4','webm','mov','mkv','m4v','avi','ogv']);
const AUDIO_EXTENSIONS = new Set(['mp3','wav','ogg','m4a','aac','flac','opus','weba']);

function trackPreviewUrl(url) { if (url && url.startsWith('blob:')) previewObjectUrls.add(url); return url; }
function escapeHtml(s) { return String(s ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
function previewLoading(container, text='Memuat pratinjau...', percent=null) {
    container.innerHTML = `<div style="width:min(520px,90%);text-align:center;color:#fff;"><div class="spinner" style="margin:auto;border-color:rgba(255,255,255,.2);border-top-color:var(--accent);"></div><p style="margin-top:12px;">${escapeHtml(text)}</p>${percent!==null?`<div class="progress-track preview-progress" style="margin:14px auto 0;background:rgba(255,255,255,.15)"><div class="progress-fill" id="preview-progress-bar" style="width:${percent}%"></div></div><div id="preview-progress-text" style="margin-top:7px;font-size:12px;opacity:.8">${percent}%</div>`:''}</div>`;
}
function tryDecodeViaImgTag(blob, timeoutMs = 4000) {
    return new Promise((resolve) => {
        const url = URL.createObjectURL(blob);
        let done = false;
        const finish = (val) => { if (done) return; done = true; try { URL.revokeObjectURL(url); } catch(e){} resolve(val); };
        const timer = setTimeout(() => finish(null), timeoutMs);
        const img = new Image();
        img.onload = () => {
            clearTimeout(timer);
            try {
                const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
                if (!w || !h) { finish(null); return; }
                const canvas = document.createElement('canvas');
                canvas.width = w; canvas.height = h;
                canvas.getContext('2d').drawImage(img, 0, 0);
                finish(canvas);
            } catch (e) { finish(null); }
        };
        img.onerror = () => { clearTimeout(timer); finish(null); };
        img.src = url;
    });
}

// ===== DECODER FORMAT KHUSUS: HEIC/HEIF + TIFF =====
// Chrome/Firefox/Edge tidak bisa membaca HEIC/HEIF/TIFF secara native. Di sini kita
// muat library decoder (pertama cari di folder vendor/, lalu CDN sebagai cadangan),
// ubah jadi JPEG biasa, baru dipakai untuk thumbnail & preview.
const RAW_IMAGE_EXTS_ = new Set(['cr2','nef','arw','dng','raw','rw2','orf','pef','srw']);
const HEIC_LIB_URLS_ = [
    'vendor/heic2any.min.js',
    'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js',
    'https://unpkg.com/heic2any@0.0.4/dist/heic2any.min.js'
];
const HEICTO_LIB_URLS_ = [
    'vendor/heic-to.js',
    'https://cdn.jsdelivr.net/npm/heic-to@1/dist/iife/heic-to.js'
];
const PAKO_LIB_URLS_ = [
    'vendor/pako.min.js',
    'https://cdn.jsdelivr.net/npm/pako@2.1.0/dist/pako.min.js'
];
const UTIF_LIB_URLS_ = [
    'vendor/UTIF.js',
    'https://cdn.jsdelivr.net/npm/utif@3.1.0/UTIF.js',
    'https://unpkg.com/utif@3.1.0/UTIF.js'
];
const _libLoadPromises_ = {};
function loadScriptOnce_(urls, isReady, key) {
    if (isReady()) return Promise.resolve(true);
    if (_libLoadPromises_[key]) return _libLoadPromises_[key];
    const p = (async () => {
        for (const url of urls) {
            const loaded = await new Promise(resolve => {
                const sc = document.createElement('script');
                sc.src = url; sc.async = true;
                sc.onload = () => resolve(true);
                sc.onerror = () => { sc.remove(); resolve(false); };
                document.head.appendChild(sc);
            });
            if (loaded && isReady()) return true;
        }
        return false;
    })();
    _libLoadPromises_[key] = p;
    p.then(ok => { if (!ok) delete _libLoadPromises_[key]; });
    return p;
}

// Deteksi format asli lewat byte awal file (nama/ekstensi file kadang bohong,
// misalnya HEIC yang dinamai .jpg).
async function sniffImageKind_(blob) {
    const head = new Uint8Array(await blob.slice(0, 16).arrayBuffer());
    const txt = (a, b) => String.fromCharCode.apply(null, Array.from(head.slice(a, b)));
    if (txt(4, 8) === 'ftyp') {
        const brand = txt(8, 12);
        if (/^(heic|heix|hevc|hevx|heim|heis|mif1|msf1)$/.test(brand)) return 'heic';
        if (/^(avif|avis)$/.test(brand)) return 'avif';
    }
    const le = head[0] === 0x49 && head[1] === 0x49 && head[2] === 0x2A && head[3] === 0x00;
    const be = head[0] === 0x4D && head[1] === 0x4D && head[2] === 0x00 && head[3] === 0x2A;
    if (le || be) return 'tiff';
    return null;
}

async function decodeHeic_(blob) {
    if (await loadScriptOnce_(HEIC_LIB_URLS_, () => !!window.heic2any, 'heic2any')) {
        try {
            const out = await window.heic2any({ blob: new Blob([blob], { type: 'image/heic' }), toType: 'image/jpeg', quality: 0.92 });
            const b = Array.isArray(out) ? out[0] : out;
            if (b && b.size > 0) return b;
        } catch (e) { console.warn('heic2any gagal, coba decoder cadangan', e); }
    }
    if (await loadScriptOnce_(HEICTO_LIB_URLS_, () => !!(window.HeicTo || window.heicTo), 'heicto')) {
        try {
            const fn = window.HeicTo || window.heicTo;
            const out = await fn({ blob: blob, type: 'image/jpeg', quality: 0.92 });
            if (out && out.size > 0) return out;
        } catch (e) { console.warn('heic-to gagal', e); }
    }
    return null;
}

async function decodeTiff_(blob) {
    await loadScriptOnce_(PAKO_LIB_URLS_, () => !!window.pako, 'pako'); // opsional, untuk TIFF terkompresi
    if (!(await loadScriptOnce_(UTIF_LIB_URLS_, () => !!window.UTIF, 'utif'))) return null;
    try {
        const buf = await blob.arrayBuffer();
        const ifds = window.UTIF.decode(buf);
        if (!ifds || !ifds.length) return null;
        const area = f => ((f.t256 && f.t256[0]) || f.width || 0) * ((f.t257 && f.t257[0]) || f.height || 0);
        let best = ifds[0];
        ifds.forEach(f => { if (area(f) > area(best)) best = f; });
        window.UTIF.decodeImage(buf, best, ifds);
        const rgba = window.UTIF.toRGBA8(best);
        const w = best.width, h = best.height;
        if (!w || !h || !rgba) return null;
        const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h;
        tmp.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(rgba.buffer, rgba.byteOffset, rgba.byteLength), w, h), 0, 0);
        const out = document.createElement('canvas'); out.width = w; out.height = h;
        const octx = out.getContext('2d');
        octx.fillStyle = '#ffffff'; octx.fillRect(0, 0, w, h);
        octx.drawImage(tmp, 0, 0);
        return await new Promise(r => out.toBlob(r, 'image/jpeg', 0.92));
    } catch (e) { console.warn('Decode TIFF gagal', e); return null; }
}

// Mengembalikan Blob JPEG yang bisa dirender browser, atau null kalau bukan HEIC/TIFF / gagal.
async function decodeSpecialImage_(blob, extHint) {
    const ext = String(extHint || '').toLowerCase();
    let kind = null;
    try { kind = await sniffImageKind_(blob); } catch (e) {}
    const isHeic = kind === 'heic' || ext === 'heic' || ext === 'heif';
    const isTiff = ((kind === 'tiff') && !RAW_IMAGE_EXTS_.has(ext)) || ext === 'tif' || ext === 'tiff';
    if (isHeic) { const r = await decodeHeic_(blob); if (r) return r; }
    if (isTiff) { const r = await decodeTiff_(blob); if (r) return r; }
    return null;
}

async function convertImageToWebP(blob, maxBytes=5*1024*1024, extHint) {
    if (!blob) return null;
    const t = String(blob.type || '');
    // File HEIC/TIFF dari picker sering punya type kosong -> jangan langsung ditolak.
    const looksImage = t.startsWith('image/') || t === '' || t === 'application/octet-stream' || (extHint && IMAGE_EXTENSIONS.has(String(extHint).toLowerCase()));
    if (!looksImage) return null;
    if (blob.type === 'image/webp' && blob.size <= maxBytes) return blob;

    let work = blob;
    let source = await createImageBitmap(work).catch(()=>null);
    let isBitmap = !!source;
    if (!source) source = await tryDecodeViaImgTag(work);
    if (!source) {
        const decoded = await decodeSpecialImage_(work, extHint).catch(()=>null);
        if (decoded) {
            work = decoded;
            source = await createImageBitmap(work).catch(()=>null);
            isBitmap = !!source;
            if (!source) source = await tryDecodeViaImgTag(work);
        }
    }
    if (!source) return null;

    let w = source.width, h = source.height;
    let scale = Math.min(1, Math.sqrt(maxBytes / Math.max(work.size,1)) * 1.25);
    w = Math.max(1, Math.round(w * scale)); h = Math.max(1, Math.round(h * scale));
    for (let attempt=0; attempt<6; attempt++) {
        const canvas=document.createElement('canvas'); canvas.width=w; canvas.height=h;
        const ctx=canvas.getContext('2d'); ctx.drawImage(source,0,0,w,h);
        let quality=0.86;
        for (let q=0;q<7;q++) {
            const out=await new Promise(r=>canvas.toBlob(r,'image/webp',quality));
            if (out && out.size<=maxBytes) { if (isBitmap) source.close?.(); return out; }
            quality-=0.08;
        }
        w=Math.max(320,Math.round(w*.72)); h=Math.max(320,Math.round(h*.72));
    }
    if (isBitmap) source.close?.();
    return null;
}

async function drawAudioWave(container, audioUrl) {
    container.innerHTML = `
        <div class="custom-audio-player" style="background-color: transparent; width: 100%; display: flex; flex-direction: column; gap: 24px;">
            
            <!-- Perhatikan cursor diubah jadi not-allowed saat awal loading -->
            <div id="waveform-container" style="position: relative; width: 100%; height: 130px; background-color: #232332; border-radius: 12px; overflow: hidden; cursor: not-allowed; border: 1px solid rgba(255,255,255,0.05); touch-action: none;">
                
                <div id="wave-loading" style="position: absolute; inset: 0; display: flex; justify-content: center; align-items: center; color: #888; font-size: 13px; z-index: 20;">
                    <span class="spinner" style="width: 14px; height: 14px; border-width: 2px; border-top-color: #34d399; margin-right: 8px;"></span> Menyiapkan grafik audio...
                </div>

                <div id="wave-gradient" style="position: absolute; top: 0; left: 0; height: 100%; width: 0%; background: linear-gradient(90deg, rgba(52, 211, 153, 0.4) 0%, rgba(52, 211, 153, 0.05) 100%); z-index: 1;"></div>
                <canvas id="waveform-bg" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 2;"></canvas>
                <canvas id="waveform-progress" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; clip-path: inset(0 100% 0 0); z-index: 3;"></canvas>
                <div id="playhead-line" style="position: absolute; top: 0; left: 0; width: 2px; height: 100%; background-color: #34d399; z-index: 4; transform: translateX(-50%); box-shadow: 0 0 6px rgba(52, 211, 153, 0.8); pointer-events: none;"></div>

                <div style="position: absolute; bottom: 8px; left: 12px; color: #6b7280; font-size: 12px; font-family: monospace; z-index: 5;" id="time-current">00:00.0</div>
                <div style="position: absolute; bottom: 8px; right: 12px; color: #6b7280; font-size: 12px; font-family: monospace; z-index: 5;" id="time-total">00:00.0</div>
            </div>

            <div style="display: flex; justify-content: center; align-items: center; gap: 40px; margin-bottom: 10px;">
                <button id="btn-rw" disabled class="icon-btn" style="color: #fff; transition: 0.2s; opacity: 0.3; cursor: not-allowed;" title="Mundur 10 detik">
                    <span class="material-symbols-rounded" style="font-size: 32px;">replay_10</span>
                </button>
                <button id="btn-play" disabled class="icon-btn" style="color: #1a1a24; background-color: #fff; border-radius: 50%; width: 60px; height: 60px; display: flex; justify-content: center; align-items: center; transition: 0.2s; opacity: 0.3; cursor: not-allowed;" title="Play/Pause">
                    <span class="material-symbols-rounded" style="font-size: 38px;">play_arrow</span>
                </button>
                <button id="btn-ff" disabled class="icon-btn" style="color: #fff; transition: 0.2s; opacity: 0.3; cursor: not-allowed;" title="Maju 10 detik">
                    <span class="material-symbols-rounded" style="font-size: 32px;">forward_10</span>
                </button>
            </div>
            
            <audio id="preview-audio" src="${audioUrl}" style="display: none;"></audio>
        </div>
    `;

    const audio = document.getElementById('preview-audio');
    const canvasBg = document.getElementById('waveform-bg');
    const canvasProg = document.getElementById('waveform-progress');
    const waveContainer = document.getElementById('waveform-container');
    const waveGradient = document.getElementById('wave-gradient');
    const playheadLine = document.getElementById('playhead-line');
    const loadingText = document.getElementById('wave-loading');

    const btnPlay = document.getElementById('btn-play');
    const btnRw = document.getElementById('btn-rw');
    const btnFf = document.getElementById('btn-ff');
    const timeCurrent = document.getElementById('time-current');
    const timeTotal = document.getElementById('time-total');

    if (!audio || !canvasBg || !canvasProg) return;

    const formatTime = (time) => {
        if (isNaN(time) || !isFinite(time)) return "00:00.0";
        const m = Math.floor(time / 60).toString().padStart(2, '0');
        const s = Math.floor(time % 60).toString().padStart(2, '0');
        const ms = Math.floor((time % 1) * 10).toString();
        return `${m}:${s}.${ms}`;
    };

    btnPlay.onclick = () => {
        if (audio.paused) {
            audio.play();
            btnPlay.innerHTML = '<span class="material-symbols-rounded" style="font-size: 38px;">pause</span>';
        } else {
            audio.pause();
            btnPlay.innerHTML = '<span class="material-symbols-rounded" style="font-size: 38px;">play_arrow</span>';
        }
    };

    btnRw.onclick = () => { audio.currentTime = Math.max(0, audio.currentTime - 10); };
    btnFf.onclick = () => { audio.currentTime = Math.min(audio.duration, audio.currentTime + 10); };

    let isDragging = false;
    let isWaveformReady = false;

    audio.ontimeupdate = () => {
        if (isDragging) return;
        const percent = (audio.currentTime / audio.duration) * 100 || 0;
        timeCurrent.innerText = formatTime(audio.currentTime);

        canvasProg.style.clipPath = `inset(0 ${100 - percent}% 0 0)`;
        playheadLine.style.left = `${percent}%`;
        waveGradient.style.width = `${percent}%`;
    };

    audio.onended = () => {
        btnPlay.innerHTML = '<span class="material-symbols-rounded" style="font-size: 38px;">play_arrow</span>';
    };

    audio.onloadedmetadata = () => {
        timeTotal.innerText = formatTime(audio.duration);
        if (!isWaveformReady) {
            isWaveformReady = true;
            waveContainer.style.cursor = 'pointer';
            btnPlay.disabled = false; btnPlay.style.opacity = '1'; btnPlay.style.cursor = 'pointer';
            btnRw.disabled = false; btnRw.style.opacity = '1'; btnRw.style.cursor = 'pointer';
            btnFf.disabled = false; btnFf.style.opacity = '1'; btnFf.style.cursor = 'pointer';
        }
    };

    const updatePositionFromEvent = (clientX) => {
        const rect = waveContainer.getBoundingClientRect();
        let percent = (clientX - rect.left) / rect.width;
        percent = Math.max(0, Math.min(1, percent));

        canvasProg.style.clipPath = `inset(0 ${100 - (percent * 100)}% 0 0)`;
        playheadLine.style.left = `${percent * 100}%`;
        waveGradient.style.width = `${percent * 100}%`;

        if (audio.duration) {
            timeCurrent.innerText = formatTime(percent * audio.duration);
        }
        return percent;
    };

    waveContainer.addEventListener('pointerdown', (e) => {
        if (!isWaveformReady) return;
        isDragging = true;
        waveContainer.setPointerCapture(e.pointerId);
        updatePositionFromEvent(e.clientX);
    });

    waveContainer.addEventListener('pointermove', (e) => {
        if (!isWaveformReady || !isDragging) return;
        updatePositionFromEvent(e.clientX);
    });

    waveContainer.addEventListener('pointerup', (e) => {
        if (!isWaveformReady || !isDragging) return;
        isDragging = false;
        waveContainer.releasePointerCapture(e.pointerId);

        const percent = updatePositionFromEvent(e.clientX);
        if (audio.duration) {
            audio.currentTime = percent * audio.duration;
            if (audio.paused) {
                audio.play();
                btnPlay.innerHTML = '<span class="material-symbols-rounded" style="font-size: 38px;">pause</span>';
            }
        }
    });

    try {
        const response = await fetch(audioUrl);
        const arrayBuffer = await response.arrayBuffer();

        let audioCtx;
        try { audioCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 8000 }); }
        catch (e) { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
        const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
        audioCtx.close?.();

        const rawData = audioBuffer.getChannelData(0);
        const samples = 110;
        const blockSize = Math.floor(rawData.length / samples) || 1;
        const maxPeeksPerBlock = 250;
        const stride = Math.max(1, Math.floor(blockSize / maxPeeksPerBlock));
        const filteredData = [];

        for (let i = 0; i < samples; i++) {
            let blockStart = blockSize * i;
            let blockEnd = Math.min(blockStart + blockSize, rawData.length);
            let sum = 0, count = 0;
            for (let j = blockStart; j < blockEnd; j += stride) {
                sum += Math.abs(rawData[j]);
                count++;
            }
            filteredData.push(count > 0 ? sum / count : 0);
        }

        const multiplier = Math.max(...filteredData) || 1;
        const normalizedData = filteredData.map(n => n / multiplier);

        const drawCanvas = (canvas, color) => {
            canvas.width = waveContainer.clientWidth || 500;
            canvas.height = waveContainer.clientHeight || 130;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = color;

            const barWidth = canvas.width / samples;
            const barSpacing = 2;

            for (let i = 0; i < samples; i++) {
                const height = Math.max(3, normalizedData[i] * (canvas.height - 40));
                const x = i * barWidth;
                const y = (canvas.height - height) / 2;

                ctx.beginPath();
                if (ctx.roundRect) {
                    ctx.roundRect(x, y, barWidth - barSpacing, height, 4);
                } else {
                    ctx.fillRect(x, y, barWidth - barSpacing, height);
                }
                ctx.fill();
            }
        };

        drawCanvas(canvasBg, '#4b5563');
        drawCanvas(canvasProg, '#34d399');

        loadingText.style.display = 'none';

        isWaveformReady = true;
        waveContainer.style.cursor = 'pointer';

        btnPlay.disabled = false; btnPlay.style.opacity = '1'; btnPlay.style.cursor = 'pointer';
        btnRw.disabled = false; btnRw.style.opacity = '1'; btnRw.style.cursor = 'pointer';
        btnFf.disabled = false; btnFf.style.opacity = '1'; btnFf.style.cursor = 'pointer';

    } catch (err) {
        console.error("Gagal merender waveform:", err);
        loadingText.innerHTML = '<span class="material-symbols-rounded" style="font-size:16px; margin-right:5px;">error</span> Gagal memuat grafik';

        isWaveformReady = true;
        waveContainer.style.cursor = 'pointer';

        btnPlay.disabled = false; btnPlay.style.opacity = '1'; btnPlay.style.cursor = 'pointer';
        btnRw.disabled = false; btnRw.style.opacity = '1'; btnRw.style.cursor = 'pointer';
        btnFf.disabled = false; btnFf.style.opacity = '1'; btnFf.style.cursor = 'pointer';
    }
}

async function renderPreviewContent(url, ext, container, blob) {
    ext = (ext||'').toLowerCase();
    if (container) {
        container.classList.remove('fade-in-content');
        void container.offsetWidth;
        container.classList.add('fade-in-content');
    }
    try {
        if (IMAGE_EXTENSIONS.has(ext)) {
            let displayUrl = url;
            let isRawExtractedPreview = false;
            // HEIC/HEIF/TIFF: kalau browser tidak bisa baca native, decode dulu jadi JPEG.
            if (blob && blob.type !== 'image/webp') {
                let sniffed = null;
                if (['jpg','jpeg','png'].includes(ext)) { try { sniffed = await sniffImageKind_(blob); } catch (e) {} }
                const needSpecial = ['heic','heif','tif','tiff'].includes(ext) || sniffed === 'heic' || sniffed === 'tiff';
                if (needSpecial) {
                    let nativeOk = false;
                    try { const bm = await createImageBitmap(blob); if (bm.close) bm.close(); nativeOk = true; } catch (e) {}
                    if (!nativeOk) {
                        previewLoading(container, 'Mengonversi gambar agar bisa ditampilkan...');
                        let dec = null;
                        try { dec = await decodeSpecialImage_(blob, ext); } catch (e) {}
                        if (!dec && (ext === 'heic' || ext === 'heif')) {
                            try { const u8 = await extractRawEmbeddedPreview(blob); if (u8) dec = new Blob([u8], { type: 'image/jpeg' }); } catch (e) {}
                        }
                        if (dec) displayUrl = trackPreviewUrl(URL.createObjectURL(dec));
                    }
                }
            }
            // Browser TIDAK bisa render file RAW kamera (cr2/nef/arw/dst) secara
            // native sebagai <img>. Solusinya: ambil preview JPEG yang sudah
            // ter-embed di dalam file RAW-nya pakai exifr, lalu itu yang ditampilkan.
            // Catatan: kalau file RAW ini sudah punya cover hasil konversi (blob.type
            // sudah 'image/webp'), JANGAN ekstrak ulang — itu cover-nya sendiri sudah
            // valid untuk ditampilkan langsung. Ekstraksi exifr cuma perlu dilakukan
            // kalau blob yang dikirim memang masih file RAW mentah aslinya.
            if (['cr2','nef','arw','dng','raw','rw2','orf','pef','srw'].includes(ext) && blob && blob.type !== 'image/webp') {
                try {
                    const thumbData = await extractRawEmbeddedPreview(blob);
                    if (thumbData) {
                        const rawThumbBlob = new Blob([thumbData], { type: 'image/jpeg' });
                        displayUrl = trackPreviewUrl(URL.createObjectURL(rawThumbBlob));
                        isRawExtractedPreview = true;
                    }
                } catch (e) { }
            }
            const imgStyle = isRawExtractedPreview
                ? 'width:100%; max-height:85vh; object-fit:contain; border-radius:10px;'
                : 'max-width:100%; max-height:85vh; object-fit:contain; border-radius:10px;';
            container.innerHTML=`<div style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;"><img class="preview-media" src="${displayUrl}" alt="Preview" style="${imgStyle}" onerror="this.closest('div').innerHTML='<div style=&quot;color:#fff;text-align:center;max-width:420px;&quot;><span class=&quot;material-symbols-rounded&quot; style=&quot;font-size:48px;&quot;>broken_image</span><p style=&quot;margin-top:10px;font-size:13px;&quot;>Browser Anda tidak bisa menampilkan pratinjau format ini secara langsung.</p><button class=&quot;btn-primary&quot; style=&quot;margin-top:14px;padding:8px 18px;&quot; onclick=&quot;downloadSelectedFile()&quot;>Download Berkas</button></div>'"></div>`;
            try { livePhotoAttach_(container, blob, ext).catch(() => {}); } catch (e) {}
            return;
        }
        if (VIDEO_EXTENSIONS.has(ext)) {
            const u=trackPreviewUrl(url);
            container.innerHTML = buildCustomVideoPlayerHTML(u);
            const v = document.getElementById('preview-video');
            v.addEventListener('error', () => {
                const code = v.error && v.error.code;
                const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
                let msg = 'Video ini memakai codec yang tidak didukung browser Anda dan tidak bisa diputar langsung.';
                if (code === 4 && isSafari) {
                    msg = 'Video gagal diputar di Safari. Ini sering terjadi karena server streaming belum mendukung "Range request" (dibutuhkan Safari, tapi tidak selalu oleh browser lain) -- bukan berarti codec videonya pasti tidak didukung.';
                }
                container.innerHTML = `<div style="color:#fff;text-align:center;max-width:420px;"><span class="material-symbols-rounded" style="font-size:48px;">movie_off</span><p style="margin-top:10px;font-size:13px;">${escapeHtml(msg)}</p><button class="btn-primary" style="margin-top:14px;padding:8px 18px;" onclick="downloadSelectedFile()">Download Berkas</button></div>`;
            });
            initCustomVideoPlayer(v);
            return;
        }
        if (AUDIO_EXTENSIONS.has(ext)) { drawAudioWave(container,url); return; }
        if (ext==='pdf') {
            if(!window.pdfjsLib) throw new Error('PDF.js belum tersedia');
            const data=new Uint8Array(await blob.arrayBuffer()); const pdf=await pdfjsLib.getDocument({data}).promise;
            container.innerHTML='<div id="pdf-pages" style="width:100%; height:auto; max-height:85vh; overflow:auto; text-align:center; padding:10px;"></div>';
            const host=document.getElementById('pdf-pages');
            for(let i=1;i<=pdf.numPages;i++){
                const page=await pdf.getPage(i);
                const vp=page.getViewport({scale:2.0});
                const c=document.createElement('canvas');
                c.width=vp.width; c.height=vp.height;
                c.style.maxWidth='100%'; c.style.height='auto'; c.style.margin='0 auto 16px';
                host.appendChild(c);
                await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
            }
            return;
        }
        if (['xlsx','xls','xlsm','csv','ods'].includes(ext)) {
            if(!window.XLSX) throw new Error('SheetJS belum tersedia'); const wb=XLSX.read(await blob.arrayBuffer(),{type:'array'});
            container.innerHTML='<div class="preview-table" id="preview-sheet" style="width:100%; height:auto; max-height:85vh; overflow:auto; padding:16px;"></div>'; const host=document.getElementById('preview-sheet');
            wb.SheetNames.forEach((name,idx)=>{const title=document.createElement('h4');title.textContent=name;title.style.margin='0 0 8px';host.appendChild(title);const table=XLSX.utils.sheet_to_html(wb.Sheets[name],{editable:false});host.insertAdjacentHTML('beforeend',table);if(idx<wb.SheetNames.length-1)host.insertAdjacentHTML('beforeend','<hr style="margin:16px 0;border:0;border-top:1px solid #cbd5e1">');}); return;
        }
        if (ext==='docx' && window.docx) {
            container.innerHTML='<div id="docx-host" style="width:100%; height:auto; max-height:85vh; overflow:auto; background:#fff; color:#111; padding:20px; border-radius:10px;"></div>';
            await docx.renderAsync(blob,document.getElementById('docx-host')); return;
        }
        if (CODE_EXTENSIONS.has(ext) || String(blob.type).startsWith('text/')) {
            const text=await blob.text();
            container.innerHTML=`<pre class="preview-code" style="width:100%; height:auto; max-height:85vh; overflow:auto; padding:16px; font-size:15px; border-radius:8px;"><code class="language-${escapeHtml(ext||'plaintext')}">${escapeHtml(text)}</code></pre>`;
            if(window.hljs) hljs.highlightElement(container.querySelector('code')); return;
        }
        if (['pptx','ppt','odp'].includes(ext)) { container.innerHTML='<div style="color:#fff;text-align:center;max-width:520px;padding:20px;">Format presentasi ini belum dapat dirender penuh di browser. Silakan download untuk membuka dengan aplikasi presentasi.</div>'; return; }

        container.innerHTML=`<div style="color:#fff;text-align:center;max-width:520px;padding:20px;"><span class="material-symbols-rounded" style="font-size:54px;">draft</span><p style="margin-top:12px">Preview untuk <b>.${escapeHtml(ext||'file')}</b> belum didukung browser.</p></div>`;
    } catch(e) { container.innerHTML=`<div style="color:#ef4444;text-align:center;padding:24px;">Gagal memuat preview: ${escapeHtml(e.message)}</div>`; }
}

function buildCustomVideoPlayerHTML(src) {
    return `
    <div class="custom-video-player" id="custom-video-wrap">
        <video id="preview-video" class="preview-media" playsinline preload="metadata" src="${src}"></video>
        <div class="video-center-btn" id="video-center-btn"><span class="material-symbols-rounded">play_arrow</span></div>
        <div class="video-spinner" id="video-spinner" style="display:none;"><span class="spinner"></span></div>
        <div class="video-controls-bar" id="video-controls-bar">
            <div class="video-seek-wrap" id="video-seek-wrap">
                <div class="video-seek-buffered" id="video-seek-buffered"></div>
                <div class="video-seek-played" id="video-seek-played"></div>
                <div class="video-seek-handle" id="video-seek-handle"></div>
            </div>
            <div class="video-controls-row">
                <button type="button" class="video-ctrl-btn" id="video-btn-play" title="Play/Pause"><span class="material-symbols-rounded">play_arrow</span></button>
                <span class="video-time" id="video-time-current">00:00</span>
                <span class="video-time-sep">/</span>
                <span class="video-time" id="video-time-duration">00:00</span>
                <div class="video-ctrl-spacer"></div>
                <button type="button" class="video-ctrl-btn" id="video-btn-mute" title="Bisukan"><span class="material-symbols-rounded">volume_up</span></button>
                <input type="range" id="video-volume" class="video-volume-slider" min="0" max="1" step="0.01" value="1" title="Volume">
                <button type="button" class="video-ctrl-btn" id="video-btn-fullscreen" title="Layar Penuh"><span class="material-symbols-rounded">fullscreen</span></button>
            </div>
        </div>
    </div>`;
}

function formatVideoTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    sec = Math.floor(sec);
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

function initCustomVideoPlayer(video) {
    const wrap = document.getElementById('custom-video-wrap');
    if (!wrap || !video) return;
    const seekWrap = document.getElementById('video-seek-wrap');
    const seekPlayed = document.getElementById('video-seek-played');
    const seekBuffered = document.getElementById('video-seek-buffered');
    const seekHandle = document.getElementById('video-seek-handle');
    const btnPlay = document.getElementById('video-btn-play');
    const btnMute = document.getElementById('video-btn-mute');
    const btnFullscreen = document.getElementById('video-btn-fullscreen');
    const volumeSlider = document.getElementById('video-volume');
    const timeCurrent = document.getElementById('video-time-current');
    const timeDuration = document.getElementById('video-time-duration');
    const centerBtn = document.getElementById('video-center-btn');
    const spinner = document.getElementById('video-spinner');
    const controlsBar = document.getElementById('video-controls-bar');

    const setPlayIcon = (isPlaying) => {
        btnPlay.innerHTML = `<span class="material-symbols-rounded">${isPlaying ? 'pause' : 'play_arrow'}</span>`;
        centerBtn.innerHTML = `<span class="material-symbols-rounded">${isPlaying ? 'pause' : 'play_arrow'}</span>`;
    };
    const togglePlay = () => { if (video.paused || video.ended) video.play().catch(()=>{}); else video.pause(); };

    btnPlay.addEventListener('click', togglePlay);
    centerBtn.addEventListener('click', togglePlay);
    video.addEventListener('click', togglePlay);

    video.addEventListener('play', () => { setPlayIcon(true); wrap.classList.add('is-playing'); });
    video.addEventListener('pause', () => { setPlayIcon(false); wrap.classList.remove('is-playing'); });
    video.addEventListener('waiting', () => { spinner.style.display = 'flex'; });
    video.addEventListener('playing', () => { spinner.style.display = 'none'; });
    video.addEventListener('canplay', () => { spinner.style.display = 'none'; });

    video.addEventListener('loadedmetadata', () => { timeDuration.innerText = formatVideoTime(video.duration); });
    video.addEventListener('timeupdate', () => {
        if (!video.duration) return;
        const pct = (video.currentTime / video.duration) * 100;
        seekPlayed.style.width = pct + '%';
        seekHandle.style.left = pct + '%';
        timeCurrent.innerText = formatVideoTime(video.currentTime);
    });
    video.addEventListener('progress', () => {
        if (!video.duration || video.buffered.length === 0) return;
        try {
            const end = video.buffered.end(video.buffered.length - 1);
            seekBuffered.style.width = Math.min(100, (end / video.duration) * 100) + '%';
        } catch (e) {}
    });
    video.addEventListener('ended', () => { setPlayIcon(false); wrap.classList.remove('is-playing'); });

    let isScrubbing = false;
    const seekToClientX = (clientX) => {
        if (!video.duration) return;
        const rect = seekWrap.getBoundingClientRect();
        let ratio = (clientX - rect.left) / rect.width;
        ratio = Math.max(0, Math.min(1, ratio));
        video.currentTime = ratio * video.duration;
        seekPlayed.style.width = (ratio * 100) + '%';
        seekHandle.style.left = (ratio * 100) + '%';
        timeCurrent.innerText = formatVideoTime(ratio * video.duration);
    };
    seekWrap.addEventListener('mousedown', (e) => { isScrubbing = true; seekToClientX(e.clientX); e.preventDefault(); });
    seekWrap.addEventListener('touchstart', (e) => { isScrubbing = true; seekToClientX(e.touches[0].clientX); }, { passive: true });
    window.addEventListener('mousemove', (e) => { if (isScrubbing) seekToClientX(e.clientX); });
    window.addEventListener('touchmove', (e) => { if (isScrubbing) seekToClientX(e.touches[0].clientX); }, { passive: true });
    window.addEventListener('mouseup', () => { isScrubbing = false; });
    window.addEventListener('touchend', () => { isScrubbing = false; });

    btnMute.addEventListener('click', () => {
        video.muted = !video.muted;
        btnMute.innerHTML = `<span class="material-symbols-rounded">${video.muted || video.volume === 0 ? 'volume_off' : 'volume_up'}</span>`;
        if (!video.muted && video.volume === 0) { video.volume = 1; volumeSlider.value = 1; }
    });
    volumeSlider.addEventListener('input', () => {
        video.volume = parseFloat(volumeSlider.value);
        video.muted = video.volume === 0;
        btnMute.innerHTML = `<span class="material-symbols-rounded">${video.muted ? 'volume_off' : 'volume_up'}</span>`;
    });

    btnFullscreen.addEventListener('click', () => {
        if (document.fullscreenElement) { document.exitFullscreen().catch(()=>{}); }
        else if (wrap.requestFullscreen) { wrap.requestFullscreen().catch(()=>{}); }
        else if (video.webkitEnterFullscreen) { video.webkitEnterFullscreen(); }
    });

    let hideTimer = null;
    const showControls = () => {
        wrap.classList.add('show-controls');
        clearTimeout(hideTimer);
        if (!video.paused) hideTimer = setTimeout(() => wrap.classList.remove('show-controls'), 2800);
    };
    wrap.addEventListener('mousemove', showControls);
    wrap.addEventListener('touchstart', showControls, { passive: true });
    video.addEventListener('play', showControls);
    showControls();
}

async function getOwnerFileBlob(fileId, onProgress, signal) {
    const res=await callGasAPI('get_chunks',{fileId,ownerId:currentOwnerId}); if(!res||!res.success) throw new Error((res&&res.message)||'Metadata file tidak ditemukan.');
    let chunks=res.data; if(typeof chunks==='string') chunks=JSON.parse(chunks); chunks.sort((a,b)=>a.part-b.part);
    const parts=await reconstructFileParts(chunks,onProgress,signal); return new Blob(parts);
}
function previewFile(fileId, format, displayName) {
    let currentViewData = [];
    if (currentTab === 'trash') {
        const trashedFolderPaths = new Set((stateArray.trash || []).filter(f => f.format === 'sys_folder').map(f => f.id));
        currentViewData = (stateArray.trash || []).filter(f => !isInsideTrashedFolder(f.folder, trashedFolderPaths));
    } else if (currentTab === 'files') {
        currentViewData = stateArray.active || [];
    } else {
        currentViewData = (stateArray.active || []).filter(f => (f.folder && f.folder !== "#*null*#" ? f.folder : '') === currentPath);
    }

    previewQueue = currentViewData.filter(f => f.format !== 'sys_folder');
    currentPreviewIndex = previewQueue.findIndex(f => f.id === fileId);

    if (currentPreviewIndex === -1) return;

    document.getElementById('preview-modal').style.display = 'flex';
    enableNativeZoom();
    loadPreviewItem(currentPreviewIndex);
}

async function loadPreviewItem(index) {
    if(globalAbortController) {
        globalAbortController.abort();
    }
    const controller = new AbortController();
    globalAbortController = controller;

    currentPreviewIndex = index;
    const item = previewQueue[index];
    const format = item.format;
    const ext = (format || '').toLowerCase();

    let displayName = item.name;
    if (ext && !displayName.toLowerCase().endsWith('.' + ext)) displayName += '.' + ext;

    const titleEl = document.getElementById('preview-filename');
    setNameExt_(titleEl, item.name, ext);
    titleEl.style.whiteSpace = 'nowrap';
    titleEl.style.overflow = 'hidden';
    titleEl.style.textOverflow = 'ellipsis';
    titleEl.style.display = 'block';

    let fText = item.folder && item.folder !== "#*null*#" ? `Folder: ${item.folder.split('/').pop()}` : 'Beranda';
    if(currentTab === 'trash') fText = 'Di Dalam Sampah';
    document.getElementById('preview-folder-info').innerHTML = `<span class="material-symbols-rounded" style="font-size: 14px;">${currentTab === 'trash' ? 'delete' : 'folder'}</span> ${escapeHtml(fText)}`;

    const actionContainer = document.getElementById('preview-action-btns');
    if (currentTab === 'trash') {
        actionContainer.innerHTML = `
            <button class="icon-btn" onclick="previewActionRestore('${item.id}')" title="Pulihkan Berkas"><span class="material-symbols-rounded" style="color:#34d399;">restore</span></button>
            <button class="icon-btn" onclick="previewActionPermDelete('${item.id}')" title="Hapus Permanen"><span class="material-symbols-rounded" style="color:var(--danger);">delete_forever</span></button>
        `;
    } else {
        actionContainer.innerHTML = `
            <button class="icon-btn" onclick="previewActionDownload('${item.id}')" title="Download"><span class="material-symbols-rounded" style="color:#fff;">download</span></button>
            <button class="icon-btn" onclick="previewActionTrash('${item.id}')" title="Pindah ke Sampah"><span class="material-symbols-rounded" style="color:var(--danger);">delete</span></button>
        `;
    }

    updatePreviewNavButtons(index, previewQueue.length);
    clearPreviewCache();
    const c = document.getElementById('preview-container');
    if (ext === 'gwn') { vmRenderGwnPreview_(c, item, { mode: 'own' }); return; }

    const isSupported = IMAGE_EXTENSIONS.has(ext) || VIDEO_EXTENSIONS.has(ext) || AUDIO_EXTENSIONS.has(ext) || CODE_EXTENSIONS.has(ext) || ['pdf','xlsx','xls','xlsm','csv','ods','docx'].includes(ext);

    if (!isSupported) {
        c.innerHTML = `<div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; color:#fff; text-align:center; padding:20px; min-height: 250px;">
            <span class="material-symbols-rounded" style="font-size:64px; color:var(--text-muted);">draft</span>
            <h3 style="margin-top:16px; font-size:18px;">Format tidak disupport</h3>
            <p style="margin-top:8px; font-size:14px; color:var(--text-muted); max-width:400px;">File <b>.${escapeHtml(ext||'file')}</b> tidak dapat dipreview. Gunakan tombol navigasi untuk melihat file selanjutnya.</p>
        </div>`;
        return;
    }

    previewLoading(c, 'Menyiapkan preview...', 0);

    try {
        if (VIDEO_EXTENSIONS.has(ext) || AUDIO_EXTENSIONS.has(ext)) {
            const res = await callGasAPI('get_chunks', { fileId: item.id, ownerId: currentOwnerId });
            if (!res || !res.success) throw new Error(res.message || 'Metadata file tidak ditemukan.');
            let chunks = res.data; if (typeof chunks === 'string') chunks = JSON.parse(chunks);
            chunks.sort((a, b) => a.part - b.part);

            previewLoading(c, 'Memproses...', 100);

            const directUrls = await getDirectTelegramUrls(chunks, controller.signal);

            const encodedUrls = encodeURIComponent(btoa(JSON.stringify(directUrls)));
            const mime = mimeFromExt(ext);
            const activeWorker = getRandomWorker();

            const streamUrl = `${activeWorker}/stream?token=${WORKER_PASSWORD}&size=${item.size}&mime=${encodeURIComponent(mime)}&urls=${encodedUrls}`;

            await renderPreviewContent(streamUrl, format, c, null);
        }
        else {
            let blob;
            let needOrig = ext === 'gif';
            if (!needOrig && item.thumbId && ['webp', 'avif', 'apng'].includes(ext)) needOrig = await isAnimatedImage_(item, ext, controller.signal);
            if (IMAGE_EXTENSIONS.has(ext) && item.thumbId && !needOrig) { // file asli hanya untuk gambar beranimasi
                const pathBlob = await fetchBinaryWithFallback(`${STORE_URL}/tg/getFile?file_id=${item.thumbId}`);
                const pathText = await pathBlob.text();
                const pathData = JSON.parse(pathText);
                if (pathData.result) {
                    const url = `${STORE_URL}/tg/file/${pathData.result.file_path}`;
                    const rawBlob = await fetchBinaryWithFallback(url, (p)=>{
                        if (controller.signal.aborted) return;
                        const b = document.getElementById('preview-progress-bar'), t = document.getElementById('preview-progress-text');
                        if(b) b.style.width = p + '%';
                        if(t) t.innerText = p + '%';
                    }, controller.signal);
                    blob = new Blob([rawBlob], { type: 'image/webp' });
                }
            }

            if (!blob) {
                blob = await getOwnerFileBlob(item.id, (p)=>{
                    if (controller.signal.aborted) return;
                    const b = document.getElementById('preview-progress-bar'), t = document.getElementById('preview-progress-text');
                    if(b) b.style.width = p + '%';
                    if(t) t.innerText = p + '%';
                }, controller.signal);
            }

            const u = trackPreviewUrl(URL.createObjectURL(blob));
            await renderPreviewContent(u, format, c, blob);
        }
    }
    catch(e){
        if(e.name !== 'AbortError' && !e.message.includes('Dibatalkan')) {
            c.innerHTML = `<div style="color:#ef4444;text-align:center;padding:24px;">Gagal memuat preview: ${escapeHtml(e.message)}</div>`;
        }
    }
    finally {
        if(globalAbortController === controller) globalAbortController = null;
    }
}
async function loadSharedCardThumbnail(file, ext, containerId, shareId, viewerUid) {
    try {
        let fetchId = file.thumbId || null;
        if (!fetchId && !['mp4', 'webm', 'mov', 'mkv'].includes(ext)) {
            const ownerIdForChunks = (pendingShareResolved && pendingShareResolved.ownerId) || (sharedRootItem && sharedRootItem.ownerId);
            const res = await getSharedFileChunks(file.id, ownerIdForChunks, shareId, viewerUid).catch(() => null);
            if (res && res.success && res.data && res.data.length > 0) fetchId = res.data[0].telegramFileId;
        }
        if (!fetchId) return;
        const url = await getThumbUrl_(fetchId);
        if (!url) return;
        applyThumbToContainer(url, ext, containerId);
    } catch (e) {}
}

function openSharedFilePreviewModal(item, shareId, viewerUid) {
    sharedPreviewQueue = sharedContentsCache.files || [];
    if(sharedPreviewQueue.length === 0) sharedPreviewQueue = [item];

    currentSharedPreviewIndex = sharedPreviewQueue.findIndex(f => f.id === item.id);

    if (currentSharedPreviewIndex === -1) return;

    document.getElementById('preview-modal').style.display = 'flex';
    enableNativeZoom();
    loadSharedPreviewItem(currentSharedPreviewIndex, shareId, viewerUid);
}

async function loadSharedPreviewItem(index, shareId, viewerUid) {
    if(globalAbortController) {
        globalAbortController.abort();
    }
    const controller = new AbortController();
    globalAbortController = controller;

    currentSharedPreviewIndex = index;
    const item = sharedPreviewQueue[index];
    const format = item.format;
    const ext = (format || '').toLowerCase();

    let displayName = item.name;
    if (ext && !displayName.toLowerCase().endsWith('.' + ext)) displayName += '.' + ext;

    const titleEl = document.getElementById('preview-filename');
    setNameExt_(titleEl, item.name, ext);
    titleEl.style.whiteSpace = 'nowrap';
    titleEl.style.overflow = 'hidden';
    titleEl.style.textOverflow = 'ellipsis';
    titleEl.style.display = 'block';

    document.getElementById('preview-folder-info').innerHTML = `<span class="material-symbols-rounded" style="font-size: 14px;">cloud</span> Tautan Berbagi Bersama`;

    document.getElementById('preview-action-btns').innerHTML = `
        <button class="icon-btn" onclick="previewActionSharedDownload('${item.id}')" title="Download"><span class="material-symbols-rounded" style="color:#fff;">download</span></button>
    `;

    updatePreviewNavButtons(index, sharedPreviewQueue.length);
    clearPreviewCache();
    const c = document.getElementById('preview-container');
    if (ext === 'gwn') { vmRenderGwnPreview_(c, item, { mode: 'shared', shareId, viewerUid }); return; }

    const isSupported = IMAGE_EXTENSIONS.has(ext) || VIDEO_EXTENSIONS.has(ext) || AUDIO_EXTENSIONS.has(ext) || CODE_EXTENSIONS.has(ext) || ['pdf','xlsx','xls','xlsm','csv','ods','docx'].includes(ext);

    if (!isSupported) {
        c.innerHTML = `<div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; color:#fff; text-align:center; padding:20px; min-height: 250px;">
            <span class="material-symbols-rounded" style="font-size:64px; color:var(--text-muted);">draft</span>
            <h3 style="margin-top:16px; font-size:18px;">Format tidak disupport</h3>
            <p style="margin-top:8px; font-size:14px; color:var(--text-muted); max-width:400px;">File <b>.${escapeHtml(ext||'file')}</b> tidak dapat dipreview. Gunakan tombol navigasi untuk file selanjutnya.</p>
        </div>`;
        return;
    }

    previewLoading(c, 'Menyiapkan preview...', 0);

    try {
        const ownerIdForChunks = (pendingShareResolved && pendingShareResolved.ownerId) || (sharedRootItem && sharedRootItem.ownerId);
        const chunkRes = await getSharedFileChunks(item.id, ownerIdForChunks, shareId, viewerUid);
        if (!chunkRes.success) throw new Error(chunkRes.message || 'Gagal memuat.');
        let chunks = chunkRes.data; if (typeof chunks === 'string') chunks = JSON.parse(chunks);
        chunks.sort((a, b) => a.part - b.part);

        if (VIDEO_EXTENSIONS.has(ext) || AUDIO_EXTENSIONS.has(ext)) {
            previewLoading(c, 'Memproses...', 100);

            const directUrls = await getDirectTelegramUrls(chunks, controller.signal);

            const encodedUrls = encodeURIComponent(btoa(JSON.stringify(directUrls)));
            const mime = mimeFromExt(ext);
            const activeWorker = getRandomWorker();

            const streamUrl = `${activeWorker}/stream?token=${WORKER_PASSWORD}&size=${item.size}&mime=${encodeURIComponent(mime)}&urls=${encodedUrls}`;

            await renderPreviewContent(streamUrl, format, c, null);
        }
        else {
            const parts = await reconstructFileParts(chunks, (p) => {
                if (controller.signal.aborted) return;
                const b = document.getElementById('preview-progress-bar'), t = document.getElementById('preview-progress-text');
                if(b) b.style.width = p + '%';
                if(t) t.innerText = p + '%';
            }, controller.signal);

            const blob = new Blob(parts, { type: mimeFromExt(item.format) });
            const url = URL.createObjectURL(blob);
            await renderPreviewContent(url, item.format, c, blob);
        }
    } catch (e) {
        if(e.name !== 'AbortError' && !e.message.includes('Dibatalkan')) {
            c.innerHTML = `<div style="color:#ef4444; text-align:center; padding:24px;">Gagal memuat: ${escapeHtml(e.message)}</div>`;
        }
    } finally {
        if(globalAbortController === controller) globalAbortController = null;
    }
}
function closePreviewModal() {
    const modal = document.getElementById('preview-modal');
    if (modal) modal.style.display = 'none';
    if (globalAbortController) { try { globalAbortController.abort(); } catch(e) {} globalAbortController = null; }
    clearPreviewCache();
    disableNativeZoom();
}

function clearPreviewCache() {
    previewObjectUrls.forEach(u => { try { URL.revokeObjectURL(u); } catch(e) {} });
    previewObjectUrls.clear();
    const c = document.getElementById('preview-container'); if (c) c.innerHTML = '';
}

function exitSharedView() {
    stopSharedPolling();
    closePreviewModal();
    hideSharedUploadFab();
    document.getElementById('shared-view').style.display = 'none';
    document.getElementById('share-login-prompt').style.display = 'none';
    sharedLoginPromptDismissed = false;
    const ownerIdToRestore = preShareOwnerId;
    pendingShareCode = null; pendingShareResolved = null; sharedRootItem = null; sharedCurrentPath = ''; sharedSearchQ_ = '';
    sharedViewerUid = ''; sharedRelogTried_ = false; preShareOwnerId = ''; preShareUser = ''; avCacheSweep_();
    window.history.replaceState({}, document.title, location.origin + location.pathname);

    const acc = accountsList.find(a => a.ownerId === ownerIdToRestore) || getActiveStoredAccount();
    if (acc) {
        setActiveAccount(acc);
        document.getElementById('login-view').style.display = 'none';
        document.getElementById('app-layout').style.display = 'flex';
        renderUI();
        syncData(); startSharedWithMePolling();
    } else {
        document.getElementById('app-layout').style.display = 'none';
        showLoginView(false);
        switchAuthView('sec-login');
    }
}

function togglePassword(icon, inputId) {
    const input = document.getElementById(inputId);
    if (!input || !icon) return;
    const visible = input.type === 'password';
    input.type = visible ? 'text' : 'password';
    icon.innerText = visible ? 'visibility' : 'visibility_off';
    icon.style.color = visible ? 'var(--primary)' : 'var(--text-muted)';
    icon.setAttribute('aria-label', visible ? 'Sembunyikan password' : 'Tampilkan password');
}

function openRenameFolderModal() {
    closeFolderOptions();
    document.getElementById('rename-folder-input').value = selectedFolderForAction.split('/').pop();
    document.getElementById('rename-folder-modal').style.display = 'flex';
}
function closeRenameFolderModal() { if (renameAsk_ && renameAsk_.modalId === 'rename-folder-modal') { finishRenameAsk_(null); return; } document.getElementById('rename-folder-modal').style.display = 'none'; }

async function executeRenameFolder() {
    if (renameAsk_ && renameAsk_.modalId === 'rename-folder-modal') { finishRenameAsk_(document.getElementById('rename-folder-input').value); return; }
    let newName = document.getElementById('rename-folder-input').value.trim();
    if (!newName) return showToast("Nama tidak boleh kosong.", true);
    if (newName.length > 300) return showToast("Nama folder terlalu panjang (maksimal 300 karakter).", true);
    if (/[<>\/]/.test(newName)) return showToast("Nama folder tidak boleh mengandung karakter < > /.", true);

    const oldPath = selectedFolderForAction;
    const oldName = oldPath.split('/').pop();
    if (newName === oldName) return closeRenameFolderModal();

    const parentPath = oldPath.substring(0, oldPath.lastIndexOf('/'));
    const newPath = parentPath ? `${parentPath}/${newName}` : newName;

    closeRenameFolderModal();
    showLoadingOverlay("Mengganti nama folder...", false, false);
    const res = await callGasAPI('rename_folder_dir', { oldPath: oldPath, newPath: newPath, ownerId: currentOwnerId });
    if (!res || (res.success === false && !res.networkError)) {
        hideLoadingOverlay();
        showToast((res && res.message) || "Gagal mengganti nama folder.", true);
        return;
    }
    updateLoadingOverlay(0, "Memverifikasi data...");
    const under = (p, base) => p === base || (p && p.startsWith(base + '/'));
    const v = await verifyOwnerData_(d => {
        const newExists = d.folders.some(f => under(f.path, newPath)) || d.active.some(f => under(f.folder, newPath));
        const oldGone = !d.folders.some(f => under(f.path, oldPath)) && !d.active.some(f => under(f.folder, oldPath));
        return newExists && oldGone;
    });
    hideLoadingOverlay();
    if (v.ok) {
        stateArray = v.data;
        if (currentPath === oldPath || currentPath.startsWith(oldPath + '/')) currentPath = newPath + currentPath.substring(oldPath.length);
        markRecentWrite(currentOwnerId);
        lastDataSignature = JSON.stringify(stateArray);
        renderUI();
        showToast("Nama folder berhasil diganti!", false);
    } else {
        if (v.data) { stateArray = v.data; lastDataSignature = JSON.stringify(stateArray); }
        renderUI();
        showToast("Gagal mengganti nama folder: perubahan tidak terverifikasi di server (atau folder lama masih ada). Silakan coba lagi.", true);
    }
}

async function downloadFolderAsZipOwner() {
    closeFolderOptions();
    const folderPath = selectedFolderForAction;
    const folderName = folderPath.split('/').pop();
    if (!window.JSZip) return showToast("Gagal memuat pustaka ZIP.", true);

    const fileList = [];
    stateArray.active.forEach(f => {
        if (f.folder === folderPath || (f.folder && f.folder.startsWith(folderPath + '/'))) {
            let relPath = f.folder === folderPath ? '' : f.folder.substring(folderPath.length + 1) + '/';
            const ext = f.format ? '.' + f.format : '';
            fileList.push({ id: f.id, name: f.name + ext, relPath: relPath + f.name + ext });
        }
    });

    if (fileList.length === 0) return showToast("Folder kosong.", true);

    showLoadingOverlay(`Menyiapkan ZIP "${folderName}"...`, true, true);
    globalAbortController = new AbortController();
    const zip = new JSZip();
    let n = 0;

    try {
        for (const f of fileList) {
            if (globalAbortController.signal.aborted) throw new Error("Dibatalkan");
            n++;
            updateLoadingOverlay(Math.round(n / fileList.length * 90), `Mengunduh file (${n}/${fileList.length})...`);

            const chunkRes = await callGasAPI('get_chunks', { fileId: f.id, ownerId: currentOwnerId });
            if (!chunkRes.success) continue;
            let chunks = chunkRes.data; if (typeof chunks === 'string') chunks = JSON.parse(chunks);
            chunks.sort((a, b) => a.part - b.part);
            const parts = await reconstructFileParts(chunks, null, globalAbortController.signal);
            zip.file(f.relPath, new Blob(parts));
        }
        updateLoadingOverlay(95, "Membungkus ZIP...");
        const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
        const url = URL.createObjectURL(zipBlob);
        hideLoadingOverlay();
        const a = document.createElement('a'); a.href = url; a.download = folderName + '.zip';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 20000);
    } catch (e) {
        hideLoadingOverlay();
        if (e.message !== "Dibatalkan") showToast("Gagal membuat ZIP.", true);
    }
}

async function getSharedData_(shareCode, viewerUid, subPath = null, forceLive = false) {
    try {
        if (forceLive) {
            return await callGasAPIFetch('resolve_share', { shareId: shareCode, viewerUid: viewerUid, subPath: subPath });
        }

        if (isInWriteCooldown(shareCode)) {
            return await callGasAPIFetch('resolve_share', { shareId: shareCode, viewerUid: viewerUid, subPath: subPath });
        }

        const raw = await fetchRawData_().catch(() => null);

        if (raw && raw.sharesRows && raw.sharesRows.length > 0) {
            const shareRow = raw.sharesRows.find(r => String(r[0] || '').trim() === String(shareCode || '').trim());
            if (!shareRow) {
                return await callGasAPIFetch('resolve_share', { shareId: shareCode, viewerUid: viewerUid, subPath: subPath });
            }

            const itemId = String(shareRow[1] || '').trim();
            const itemType = String(shareRow[2] || '').trim().toLowerCase();
            const ownerId = String(shareRow[3] || '').trim();
            const ownerName = String(shareRow[4] || '').trim();
            const privacy = String(shareRow[5] || 'private').trim();
            let allowedUsers = [];
            try { allowedUsers = JSON.parse(shareRow[6] || '[]'); } catch(e){}
            const linkRole = String(shareRow[9] || 'view').trim();

            let activeItemRow = null;
            if (itemType === 'file') {
                activeItemRow = raw.fileRows.find(r => String(r[0] || '').trim() === itemId && String(r[8] || '').trim() === ownerId);
            } else if (itemType === 'folder') {
                activeItemRow = raw.folderRows.find(r => String(r[0] || '').trim() === itemId && String(r[1] || '').trim() === ownerId);
                if (activeItemRow && !shareRowMatchesFolder_(raw, shareRow)) activeItemRow = null;
            }

            if (!activeItemRow) {
                const liveConfirm = await callGasAPIFetch('resolve_share', { shareId: shareCode, viewerUid: viewerUid, subPath: subPath });
                if (liveConfirm && liveConfirm.success) return liveConfirm;

                let trashItemRow = null;
                if (itemType === 'file') {
                    trashItemRow = raw.trashRows.find(r => String(r[0] || '').trim() === itemId && String(r[9] || '').trim() === ownerId);
                } else if (itemType === 'folder') {
                    const shareFid = String(shareRow[10] || '').trim();
                    trashItemRow = raw.trashRows.find(r => String(r[3] || '').trim() === 'sys_folder' && String(r[9] || '').trim() === ownerId &&
                        (shareFid ? String(r[6] || '').trim() === shareFid : String(r[0] || '').trim() === itemId));
                }
                return {
                    success: false, deleted: true, ownerId, ownerName, itemType,
                    inTrash: !!trashItemRow,
                    item: trashItemRow ? { id: trashItemRow[0], name: trashItemRow[1], format: trashItemRow[3], folder: trashItemRow[4] } : null
                };
            }

            let authorized = true;
            if (privacy === 'private' && String(viewerUid || '').trim() !== ownerId) authorized = false;
            if (privacy === 'restricted' && String(viewerUid || '').trim() !== ownerId && !allowedUsers.some(u => String(u.uid).trim() === String(viewerUid || '').trim())) authorized = false;

            if (!authorized) return { success: true, authorized: false, privacy, ownerId, ownerName };

            const trimmedViewerUid = String(viewerUid || '').trim();
            let role = 'view';
            if (privacy === 'link') role = linkRole === 'edit' ? 'edit' : 'view';
            else if (privacy === 'restricted') {
                const match = allowedUsers.find(u => String(u.uid).trim() === trimmedViewerUid);
                role = (match && match.role === 'edit') ? 'edit' : 'view';
            }

            if (itemType === 'file') {
                return {
                    success: true, authorized: true, itemType: 'file', ownerId, ownerName, privacy, role,
                    item: { id: activeItemRow[0], name: activeItemRow[1], originalName: activeItemRow[2], format: activeItemRow[3], folder: activeItemRow[4], size: activeItemRow[5], thumbId: activeItemRow[6] }
                };
            }

            const rootPath = itemId;
            const accessIdx0 = sharedBuildAccessIndex_(raw, ownerId);
            let currentBrowsePath = (subPath !== null && subPath !== undefined && String(subPath).trim() !== '') ? String(subPath).trim() : rootPath;
            if (!sharedEffectiveFolderAccess_(accessIdx0, rootPath, role, currentBrowsePath, viewerUid).ok) currentBrowsePath = rootPath;
            const rootRole0 = role;
            const effHere0 = sharedEffectiveFolderAccess_(accessIdx0, rootPath, rootRole0, currentBrowsePath, viewerUid);
            role = effHere0.ok ? effHere0.role : role;

            const contents = { subfolders: [], files: [] };
            const allFolders = new Set();

            raw.folderRows.forEach(r => {
                if (String(r[1] || '').trim() === ownerId && r[0]) allFolders.add(String(r[0]).trim());
            });

            raw.fileRows.forEach(r => {
                const fPath = String(r[4] || '').trim();
                if (String(r[8] || '').trim() === ownerId && fPath && fPath !== '#*null*#') {
                    allFolders.add(fPath);
                }
            });

            allFolders.forEach(f => {
                if (f.toLowerCase().startsWith(currentBrowsePath.toLowerCase() + '/') && f.toLowerCase() !== currentBrowsePath.toLowerCase()) {
                    let rel = f.substring(currentBrowsePath.length + 1);
                    let nextSeg = rel.split('/')[0];
                    if (nextSeg) {
                        let fullSub = currentBrowsePath + '/' + nextSeg;
                        if (!contents.subfolders.includes(fullSub)) contents.subfolders.push(fullSub);
                    }
                }
            });

            for (const r of raw.fileRows) {
                let fileFolder = String(r[4] || '').trim();
                if (fileFolder === '#*null*#') fileFolder = '';

                let targetFolder = currentBrowsePath;
                if (targetFolder === '#*null*#') targetFolder = '';

                if (String(r[8] || '').trim() === ownerId && fileFolder.toLowerCase() === targetFolder.toLowerCase()) {
                    contents.files.push({
                        id: String(r[0]),
                        name: String(r[1]),
                        originalName: String(r[2]),
                        format: String(r[3]),
                        folder: r[4],
                        size: r[5],
                        thumbId: r[6]
                    });
                }
            }

            const subfolderRoles0 = {}, fileRoles0 = {};
            contents.subfolders = contents.subfolders.filter(f => {
                const a = sharedEffectiveFolderAccess_(accessIdx0, rootPath, rootRole0, f, viewerUid);
                if (a.ok) subfolderRoles0[f] = a.role;
                return a.ok;
            });
            contents.files = contents.files.filter(f => {
                const a = sharedEffectiveFileAccess_(accessIdx0, rootPath, rootRole0, f.id, currentBrowsePath, viewerUid);
                if (a.ok) fileRoles0[f.id] = a.role;
                return a.ok;
            });

            if (contents.subfolders.length === 0 && contents.files.length === 0) {
                const liveConfirmEmpty = await callGasAPIFetch('resolve_share', { shareId: shareCode, viewerUid: viewerUid, subPath: subPath });
                if (liveConfirmEmpty && liveConfirmEmpty.success) return liveConfirmEmpty;
            }

            const subfolderShares = {}, fileShares = {};
            (raw.sharesRows || []).forEach(r => {
                if (String(r[3] || '').trim() !== ownerId) return;
                if (!shareRowMatchesFolder_(raw, r)) return;
                const sInfo = { shareId: r[0], privacy: String(r[5] || 'private').trim() };
                const sType = String(r[2] || '').trim().toLowerCase();
                if (sType === 'folder') subfolderShares[String(r[1] || '').trim()] = sInfo;
                else if (sType === 'file') fileShares[String(r[1] || '').trim()] = sInfo;
            });

            return {
                success: true,
                authorized: true,
                itemType: 'folder',
                ownerId: ownerId,
                ownerName: ownerName,
                privacy: privacy,
                role: role,
                item: {
                    path: currentBrowsePath,
                    name: currentBrowsePath.split('/').pop() || 'Beranda',
                    contents: contents,
                    subfolderShares: subfolderShares,
                    fileShares: fileShares,
                    subfolderRoles: subfolderRoles0,
                    fileRoles: fileRoles0
                }
            };
        }

        const res = await callGasAPIFetch('resolve_share', { shareId: shareCode, viewerUid: viewerUid, subPath: subPath });
        return res;
    } catch (e) {
        return await callGasAPIFetch('resolve_share', { shareId: shareCode, viewerUid: viewerUid, subPath: subPath });
    }
}

let swipeStartX = 0; let swipeStartY = 0; let isPreviewSwiping = false;

function updatePreviewNavButtons(index, total) {
    const btnPrev = document.getElementById('btn-prev-preview');
    const btnNext = document.getElementById('btn-next-preview');
    if (btnPrev && btnNext) {
        btnPrev.style.opacity = index > 0 ? '1' : '0.2';
        btnPrev.style.pointerEvents = index > 0 ? 'auto' : 'none';
        btnNext.style.opacity = index < total - 1 ? '1' : '0.2';
        btnNext.style.pointerEvents = index < total - 1 ? 'auto' : 'none';

        btnPrev.style.display = total <= 1 ? 'none' : 'flex';
        btnNext.style.display = total <= 1 ? 'none' : 'flex';
    }
}

function navigatePreview(direction) {
    if (pendingShareCode) {
        if (!sharedPreviewQueue || sharedPreviewQueue.length === 0) return;
        let nextIndex = currentSharedPreviewIndex + direction;
        if (nextIndex >= 0 && nextIndex < sharedPreviewQueue.length) {
            loadSharedPreviewItem(nextIndex, pendingShareCode, sharedViewerUid);
        }
    } else {
        if (!previewQueue || previewQueue.length === 0) return;
        let nextIndex = currentPreviewIndex + direction;
        if (nextIndex >= 0 && nextIndex < previewQueue.length) {
            loadPreviewItem(nextIndex);
        }
    }
}

function previewActionDownload(id) {
    selectedFileForAction = stateArray.active.find(f => f.id === id);
    if(selectedFileForAction) downloadSelectedFile();
}
function previewActionTrash(id) {
    selectedFileForAction = stateArray.active.find(f => f.id === id);
    if(selectedFileForAction) { closePreviewModal(); confirmDeleteIndividualFile(); }
}
function previewActionRestore(id) {
    selectedFileForAction = stateArray.trash.find(f => f.id === id);
    if(selectedFileForAction) { closePreviewModal(); processRestoreIndividualFile(); }
}
function previewActionPermDelete(id) {
    selectedFileForAction = stateArray.trash.find(f => f.id === id);
    if(selectedFileForAction) { closePreviewModal(); confirmPermanentDelete(); }
}
function previewActionSharedDownload(id) {
    const item = sharedPreviewQueue.find(f => f.id === id);
    if(item) {
        let displayName = item.name + (item.format ? '.' + item.format : '');
        downloadSharedFile(item.id, item.format, displayName, pendingShareCode, sharedViewerUid);
    }
}

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js'); });
}

// SECURITY LAYER (anti klik-kanan, anti-inspect, anti-drag gambar)
// Catatan penting: ini semua bersifat "deterrent" (mempersulit orang awam),
// BUKAN proteksi mutlak. Siapapun yang cukup paham teknis tetap bisa
// mem-bypass ini (matikan JS, lihat Network tab, dsb). Tidak ada satupun
// blok ini yang mengubah logic/fungsi aplikasi yang sudah ada di atas.
(function () {
    document.addEventListener('contextmenu', function (e) {
        const tag = e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
    });

    document.addEventListener('dragstart', function (e) {
        if (e.target.tagName === 'IMG') e.preventDefault();
    });

    document.addEventListener('keydown', function (e) {
        const key = (e.key || '').toUpperCase();
        const blockCombo =
            key === 'F12' ||
            (e.ctrlKey && e.shiftKey && (key === 'I' || key === 'J' || key === 'C')) ||
            (e.metaKey && e.altKey && (key === 'I' || key === 'J' || key === 'C')) ||
            (e.ctrlKey && key === 'U') ||
            (e.metaKey && key === 'U');
        if (blockCombo) e.preventDefault();
    });

    const warningEl = document.getElementById('devtools-warning');
    let devtoolsWasOpen = false;
    let strikes = 0;
    // HP/tablet: JANGAN dicek sama sekali. Di iPhone/Android, keyboard layar,
    // address bar yang mengecil/membesar, dan rotasi layar mengubah innerHeight
    // sehingga selisih outer-inner gampang >160px -- itu bukan DevTools.
    const isTouchDevice = (navigator.maxTouchPoints || 0) > 0 || /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent || '') ||
        (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    function isTyping() {
        const a = document.activeElement;
        return !!a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable);
    }
    function checkDevtools() {
        if (!warningEl || isTouchDevice) return;
        const vv = window.visualViewport;
        if (isTyping() || (vv && Math.abs(vv.scale - 1) > 0.01) || document.hidden) { strikes = 0; return; }
        const threshold = 200;
        const widthDiff = window.outerWidth - window.innerWidth;
        const heightDiff = window.outerHeight - window.innerHeight;
        const looksOpen = widthDiff > threshold || heightDiff > threshold;
        strikes = looksOpen ? Math.min(strikes + 1, 3) : 0;
        const isOpen = looksOpen ? strikes >= 3 : false;
        if (isOpen !== devtoolsWasOpen) {
            devtoolsWasOpen = isOpen;
            warningEl.classList.toggle('show', isOpen);
        }
    }
    if (warningEl) warningEl.classList.remove('show');
    setInterval(checkDevtools, 1000);
})();

// ===================== PENGATURAN TAMPILAN (Beranda & Dibagikan) =====================
// Ukuran kartu, sembunyikan ekstensi, gabung/pisah folder-berkas, posisi folder, urutan.
// Disimpan lokal (per akun) + di server (per akun) dan bisa diekspor/diimpor sebagai berkas .gwn.
const VM_DEFAULT_ = { v: 1, size: 'xl', hideExt: false, merge: false, folderPos: 'top', sortBy: 'default', sortDir: 'asc', updated: 0 };
const VM_SIZES_ = { xl: ['Ekstra Besar', '', 1], large: ['Besar', '', 2], medium: ['Sedang', '', 3], small: ['Kecil', '', 4], list: ['Daftar', '', 1] };
const vmPhone_ = () => window.matchMedia('(max-width:600px)').matches;
const vmEff_ = sz => (vmPhone_() && (sz === 'medium' || sz === 'small')) ? 'large' : sz;
const VM_SORTS_ = { default: 'Bawaan', name: 'Nama', date: 'Tanggal', size: 'Ukuran', type: 'Tipe file' };
let vmDraft_ = null;
let vmPrefs_ = Object.assign({}, VM_DEFAULT_), vmOwner_ = '', vmSaveTimer_ = null, vmBusy_ = false;

function vmSanitize_(p) {
    p = p && typeof p === 'object' ? p : {};
    const o = Object.assign({}, VM_DEFAULT_);
    if (VM_SIZES_[p.size]) o.size = p.size;
    o.hideExt = !!p.hideExt; o.merge = !!p.merge;
    if (['top', 'bottom', 'mixed'].includes(p.folderPos)) o.folderPos = p.folderPos;
    if (VM_SORTS_[p.sortBy]) o.sortBy = p.sortBy;
    if (p.sortDir === 'desc') o.sortDir = 'desc';
    o.updated = Math.min(Number(p.updated) || 0, Date.now() + 864e5);
    return o;
}
function vmKey_(uid) { return 'gwd_vprefs_' + (uid || 'anon'); }
function vmLoadLocal_(uid) { try { return vmSanitize_(JSON.parse(localStorage.getItem(vmKey_(uid)) || '{}')); } catch (e) { return Object.assign({}, VM_DEFAULT_); } }
function vmStoreLocal_() { try { localStorage.setItem(vmKey_(vmOwner_ === 'anon' ? '' : vmOwner_), JSON.stringify(vmPrefs_)); } catch (e) {} }
function vmPushServer_() {
    if (!vmOwner_ || vmOwner_ === 'anon') return; // tamu tidak punya server
    clearTimeout(vmSaveTimer_);
    vmSaveTimer_ = setTimeout(async () => {
        try { await callGasAPI('set_prefs', { ownerId: vmOwner_, prefs: JSON.stringify(vmPrefs_) }); } catch (e) {}
    }, 700);
}
function vmDraftSet_(patch) {
    const base = vmDraft_ || vmPrefs_;
    if (patch.sortDir && base.sortBy === 'default' && !patch.sortBy) patch.sortBy = 'name';
    vmDraft_ = vmSanitize_(Object.assign({}, base, patch));
    vmSyncModal_();
}
function vmSet_(patch, silent) {
    vmDraft_ = null;
    vmPrefs_ = vmSanitize_(Object.assign({}, vmPrefs_, patch, { updated: Date.now() }));
    vmStoreLocal_(); vmPushServer_(); vmRefreshAll_();
    if (!silent) vmSyncModal_();
}
// dipanggil dari renderUI: muat pengaturan akun aktif (lokal dulu, lalu cocokkan dengan server)
function vmViewerUid_() { return (typeof sharedViewerUid !== 'undefined' && sharedViewerUid && pendingShareCode) ? sharedViewerUid : (currentOwnerId || ''); }
async function vmEnsureOwner_() {
    const uid = vmViewerUid_();
    if (vmOwner_ === (uid || 'anon') || vmBusy_) return;
    vmBusy_ = true;
    try {
        vmOwner_ = uid || 'anon'; vmPrefs_ = vmLoadLocal_(uid); vmRefreshAll_(); vmSyncModal_();
        if (!uid) return; // tamu: hanya lokal
        const res = await callGasAPI('get_prefs', { ownerId: uid });
        if (vmViewerUid_() !== uid) return;
        let srv = null; try { srv = res && res.prefs ? vmSanitize_(JSON.parse(res.prefs)) : null; } catch (e) {}
        if (srv && srv.updated > vmPrefs_.updated) { vmPrefs_ = srv; vmStoreLocal_(); vmRefreshAll_(); vmSyncModal_(); }
        else if (vmPrefs_.updated > ((srv && srv.updated) || 0)) vmPushServer_();
    } catch (e) {} finally { vmBusy_ = false; }
}

// ---------- CSS ----------
(function vmStyles_() {
    const st = document.createElement('style');
    const VM_MINW = { xl: 280, large: 140, medium: 104, small: 84, list: 340 };
    const cols = (n, k) => `grid-template-columns:repeat(auto-fill,minmax(min(100%,${VM_MINW[k]}px),1fr))!important;`;
    let css = `
    .vm-host { display:contents; }
    #vm-host-home[data-vm-on][data-vm-merge="0"] { display:block; position:relative; }
    .vm-bar-btn { margin-left:auto; }
    .vm-host[data-vm-on] .nm-scroll, .vm-host[data-vm-on] .file-title-text { min-width:0; }
    .vm-host[data-vm-hideext="1"] .nm-ext { display:none!important; }
    .vm-host[data-vm-on][data-vm-merge="1"] { display:grid!important; gap:12px; align-items:stretch; }
    .vm-host[data-vm-merge="1"] #folder-container-wrapper, .vm-host[data-vm-merge="1"] #folder-list, .vm-host[data-vm-merge="1"] #file-list,
    .vm-host[data-vm-merge="1"] #shared-folder-grid, .vm-host[data-vm-merge="1"] #shared-file-grid { display:contents!important; }
    .vm-host[data-vm-merge="1"] .vm-titlerow { grid-column:1/-1; order:-1; margin:0!important; }
    .vm-host[data-vm-merge="1"] .vm-host[data-vm-merge="1"] .folder-section-title, .vm-host[data-vm-merge="1"] #shared-folder-label, .vm-host[data-vm-merge="1"] #shared-file-label { display:none!important; }
    .vm-host[data-vm-merge="1"] #file-list > div[style*="height:1px"], .vm-host[data-vm-merge="1"] #folder-list > div[style*="height:1px"],
    .vm-host[data-vm-merge="1"] #shared-file-grid > div[style*="grid-column"] { order:9999999; grid-column:1/-1; }
    .vm-host[data-vm-merge="1"] #shared-folder-grid { margin:0!important; }
    .vm-host[data-vm-merge="1"] .folder-card, .vm-host[data-vm-merge="1"] .file-card { height:100%; box-sizing:border-box; }
    `;
    css += `
    .vm-host { position:relative; }
    .vm-host > #vm-home-btn { position:absolute; top:0; right:0; margin:0; z-index:3; display:flex; }
    .vm-host[data-vm-merge="1"] > #vm-home-btn { right:auto; left:0; }
    .vm-host[data-vm-on] #folder-section-label, .vm-host[data-vm-on] .vm-titlerow { min-height:36px; display:flex; align-items:center; }
    .vm-host[data-vm-on][data-vm-merge="0"] .vm-titlerow { padding-right:128px; }
    .vm-host[data-vm-on][data-vm-merge="1"] { padding-top:44px; }
    .vm-host[data-vm-on][data-vm-merge="1"] .vm-titlerow { position:absolute; top:0; right:0; padding-right:0; }
    .vm-tool-btn { display:inline-flex; align-items:center; gap:6px; height:36px; padding:0 14px; border:1px solid var(--border-color); border-radius:999px; background:transparent; color:var(--text-primary); font:inherit; font-size:13px; font-weight:700; cursor:pointer; }
    .vm-tool-btn .material-symbols-rounded { font-size:20px; }
    .vm-host[data-vm-merge="1"] #files-section-title, .vm-host[data-vm-merge="1"] #folder-section-label { display:none!important; }
    .vm-host[data-vm-merge="1"] .vm-titlerow { justify-content:flex-end!important; }
    .vm-host[data-vm-merge="1"] .vm-titlerow:not(:has(#select-all-container[style*="flex"])) { display:none!important; }
    .file-info-area, .folder-card { min-width:0; }
    .file-info-area * { overflow-wrap:anywhere; }
    .vm-host[data-vm-on][data-vm="xl"] .file-card, .vm-host[data-vm-on][data-vm="xl"] .folder-card { font-size:clamp(13px,3.6vw,16px); }
    .vm-host[data-vm-on][data-vm="large"] .file-card, .vm-host[data-vm-on][data-vm="large"] .folder-card { font-size:clamp(12px,3.2vw,14.5px); }
    .vm-host[data-vm-on][data-vm="medium"] .file-card, .vm-host[data-vm-on][data-vm="medium"] .folder-card { font-size:clamp(11px,2.8vw,13px); }
    .vm-host[data-vm-on][data-vm="small"] .file-card, .vm-host[data-vm-on][data-vm="small"] .folder-card { font-size:clamp(10px,2.5vw,12px); }
    .vm-host[data-vm-on][data-vm="small"] .folder-meta, .vm-host[data-vm-on][data-vm="small"] .file-info-area > *:not(:first-child) { display:none!important; }
    @media (max-width:420px) {
        .vm-host[data-vm-on][data-vm="medium"] .folder-meta, .vm-host[data-vm-on][data-vm="medium"] .file-info-area > *:not(:first-child) { display:none!important; }
        .vm-host[data-vm-on] .file-grid, .vm-host[data-vm-on] .folder-grid, .vm-host[data-vm-on][data-vm-merge="1"] { gap:8px; }
        .bottom-nav-item span:last-child { font-size:10px; }
        .vm-tool-btn { height:34px; padding:0 12px; }
    }
    @media (min-width:900px) { .vm-host[data-vm-on] .file-grid, .vm-host[data-vm-on] .folder-grid, .vm-host[data-vm-on][data-vm-merge="1"] { gap:16px; } }
    .modal-content { max-width:min(560px,calc(100vw - 24px)); max-height:90vh; max-height:90dvh; overflow-y:auto; box-sizing:border-box; }
    .search-bar input, .selection-toolbar { min-width:0; }
    .selection-toolbar { flex-wrap:wrap; gap:6px; }
    img, video, canvas { max-width:100%; }
    html { -webkit-text-size-adjust:100%; text-size-adjust:100%; }
    #breadcrumb-nav { flex-wrap:wrap; align-items:center; gap:8px; }
    #shared-view > .shared-header, #shared-owner-banner { flex-shrink:0!important; }
    #shared-breadcrumb { flex:0 0 auto!important; height:auto!important; min-height:52px; box-sizing:border-box; padding-top:8px!important; padding-bottom:8px!important; overflow:visible!important; }
    #shared-breadcrumb { flex-wrap:nowrap!important; align-items:center; justify-content:space-between; gap:8px; }
    #shared-breadcrumb .shared-owner-label { order:2; margin-left:auto; flex:0 1 auto; min-width:0; white-space:nowrap; }
    #shared-breadcrumb .crumb-dd { order:1; margin-left:0; flex:0 1 auto; min-width:0; max-width:62%; white-space:nowrap; }
    #shared-breadcrumb .crumb-dd > span:nth-child(2) { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .owner-pill { height:36px; box-sizing:border-box; padding:0 12px 0 6px!important; font-size:13px!important; }
    .crumb-dd { height:36px; box-sizing:border-box; padding:0 12px!important; font-size:13px!important; min-width:0; }
    .shared-owner-label { min-height:36px; font-size:13px; }
    `;
    Object.keys(VM_SIZES_).forEach(k => {
        const n = VM_SIZES_[k][2], sel = g => `.vm-host[data-vm-on][data-vm="${k}"]${g}`;
        css += `${sel(' .folder-grid')}, ${sel(' .file-grid')}, ${sel('[data-vm-merge="1"]')} { ${cols(n, k)} }\n`;
    });
    css += `
    .vm-host[data-vm-on][data-vm="small"] .file-card, .vm-host[data-vm-on][data-vm="small"] .folder-card { font-size:11.5px; }
    .vm-host[data-vm-on][data-vm="small"] .file-thumbnail .material-symbols-rounded { font-size:30px!important; }
    .vm-host[data-vm-on][data-vm="small"] .folder-icon-box { transform:scale(.8); transform-origin:left center; }
    .vm-host[data-vm-on][data-vm="medium"] .file-thumbnail .material-symbols-rounded { font-size:36px!important; }
    .vm-host[data-vm-on][data-vm="list"] .file-card { display:flex!important; flex-direction:row!important; align-items:center!important; gap:10px; min-height:0!important; height:auto!important; padding:6px 44px 6px 10px!important; position:relative; }
    .vm-host[data-vm-on][data-vm="list"] .file-card .file-thumbnail { width:42px!important; height:42px!important; min-height:0!important; aspect-ratio:auto!important; flex:0 0 42px!important; margin:0!important; border-radius:10px; overflow:hidden; }
    .vm-host[data-vm-on][data-vm="list"] .file-card .file-thumbnail .material-symbols-rounded { font-size:24px!important; }
    .vm-host[data-vm-on][data-vm="list"] .file-card .file-info-area { flex:1; min-width:0; padding:0!important; }
    .vm-host[data-vm-on][data-vm="list"] .file-card .file-menu-btn, .vm-host[data-vm-on][data-vm="list"] .file-card > .icon-btn { position:absolute!important; top:50%!important; right:4px!important; transform:translateY(-50%)!important; }
    .vm-host[data-vm-on][data-vm="list"] .folder-card { padding-top:6px!important; padding-bottom:6px!important; }
    .av-ring { padding:0!important; width:auto!important; height:auto!important; min-width:0!important; min-height:0!important; line-height:0!important; display:inline-flex!important; align-items:center; justify-content:center; border-radius:50%!important; border:2px solid var(--primary)!important; box-shadow:none!important; box-sizing:border-box!important; overflow:hidden; }
    .vm-host[data-vm-on]:is([data-vm="large"],[data-vm="medium"],[data-vm="small"]) .folder-card { flex-direction:column!important; align-items:flex-start!important; gap:8px!important; position:relative; padding:12px!important; }
    .vm-host[data-vm-on]:is([data-vm="large"],[data-vm="medium"],[data-vm="small"]) .folder-card > .icon-btn { position:absolute!important; top:6px; right:6px; margin:0!important; }
    .vm-host[data-vm-on]:is([data-vm="large"],[data-vm="medium"],[data-vm="small"]) .folder-card .folder-info { width:100%; min-width:0; }
    .vm-host[data-vm-on]:is([data-vm="large"],[data-vm="medium"],[data-vm="small"]) .folder-name, .vm-host[data-vm-on]:is([data-vm="large"],[data-vm="medium"],[data-vm="small"]) .file-title-text { white-space:normal!important; overflow:hidden!important; display:-webkit-box!important; -webkit-line-clamp:2; -webkit-box-orient:vertical; word-break:break-word; text-overflow:ellipsis; }
    .vm-host[data-vm-on]:is([data-vm="large"],[data-vm="medium"],[data-vm="small"]) .folder-meta, .vm-host[data-vm-on]:is([data-vm="large"],[data-vm="medium"],[data-vm="small"]) .file-info-area > *:not(:first-child) { white-space:normal!important; overflow:visible!important; }
    .vm-host[data-vm-on][data-vm="list"] .play-badge { width:22px!important; height:22px!important; }
    .vm-host[data-vm-on][data-vm="list"] .play-badge .material-symbols-rounded { font-size:15px!important; }
    .vm-host[data-vm-on]:is([data-vm="medium"],[data-vm="small"]) .play-badge { width:32px!important; height:32px!important; }
    .vm-host[data-vm-on]:is([data-vm="medium"],[data-vm="small"]) .play-badge .material-symbols-rounded { font-size:20px!important; }
    #vm-modal .vm-r { display:flex; align-items:center; gap:12px; padding:8px 0; }
    #vm-modal .vm-ri { flex:0 0 auto; width:38px; height:38px; display:flex; align-items:center; justify-content:center; border-radius:12px; background:var(--surface-subtle,rgba(0,0,0,.05)); color:var(--text-muted); font-size:22px; }
    #vm-modal .vm-seg { display:flex; flex-wrap:wrap; gap:4px; padding:4px; border-radius:999px; background:var(--surface-subtle,rgba(0,0,0,.05)); min-width:0; }
    #vm-modal .vm-ic { display:flex; align-items:center; gap:6px; height:36px; min-width:36px; padding:0 9px; justify-content:center; border:none; border-radius:999px; background:transparent; color:var(--text-muted); font:inherit; font-size:12.5px; font-weight:700; cursor:pointer; transition:background .15s, color .15s; }
    #vm-modal .vm-ic .material-symbols-rounded { font-size:21px; }
    #vm-modal .vm-ic.on { background:var(--surface,#fff); color:var(--primary); box-shadow:0 1px 4px rgba(0,0,0,.14); }
    #vm-modal .vm-ic b { font-weight:700; white-space:nowrap; }
    #vm-modal .vm-ic[disabled] { opacity:.35; pointer-events:none; }
    #vm-modal .vm-dir { margin-left:2px; border-radius:999px; box-shadow:none; background:var(--primary-light,rgba(52,211,153,.14)); }
    #vm-modal .vm-bar { display:flex; align-items:center; gap:10px; margin-top:14px; }
    #vm-modal .vm-round { width:44px; height:44px; flex:0 0 auto; display:flex; align-items:center; justify-content:center; border:none; border-radius:50%; background:var(--surface-subtle,rgba(0,0,0,.06)); color:var(--text-primary); cursor:pointer; }
    #vm-modal .vm-done { margin-left:auto; background:var(--primary); color:#fff; width:52px; height:52px; }
    .vm-host[data-vm-merge="1"] .vm-empty { order:99999!important; }
    .vm-host[data-vm-on][data-vm-merge="1"].vm-has-cards .vm-empty { display:none!important; }
    .vm-host[data-vm-merge="1"] .vm-empty { padding:24px 20px!important; }
    #vm-modal .vm-opt-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(104px,1fr)); gap:8px; margin:8px 0 14px; }
    #vm-modal .vm-opt { border:1.5px solid var(--border-color); border-radius:12px; padding:9px 6px; text-align:center; cursor:pointer; background:transparent; color:inherit; font-size:12.5px; font-weight:700; line-height:1.3; }
    #vm-modal .vm-opt small { display:block; font-weight:500; color:var(--text-muted); font-size:11px; }
    #vm-modal .vm-opt.on { border-color:var(--primary); background:var(--primary-light, rgba(52,211,153,.14)); }
    #vm-modal .vm-opt[disabled] { opacity:.4; pointer-events:none; }
    #vm-modal .vm-lbl { font-size:12.5px; font-weight:800; color:var(--text-muted); margin-top:4px; }
    #vm-modal .vm-row { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:9px 0; font-size:14px; }
    #vm-modal select { padding:8px 10px; border-radius:10px; border:1px solid var(--border-color); background:transparent; color:inherit; font:inherit; }
    #vm-modal .vm-sw { width:42px; height:24px; accent-color:var(--primary); }
    `;
    css += `
    [onclick*="openProfileModal"] { position:relative; border-radius:50%; }
    [onclick*="openProfileModal"]::after { content:''; position:absolute; inset:-2px; border-radius:50%; padding:1.5px; pointer-events:none;
        background:linear-gradient(135deg,#6ee7b7 0%,#10b981 50%,#047857 100%);
        -webkit-mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite:xor;
        mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); mask-composite:exclude; }
    `;
    st.textContent = css; document.head.appendChild(st);
})();

// ---------- penerapan ke grid ----------
function vmCmp_(a, b, key, dir) {
    let x, y;
    if (key === 'name') { x = a.n; y = b.n; }
    else if (key === 'date') { x = a.d || ''; y = b.d || ''; }
    else if (key === 'size') { x = a.s || 0; y = b.s || 0; }
    else if (key === 'type') { x = a.e || ''; y = b.e || ''; }
    else return 0;
    let c = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'id', { numeric: true, sensitivity: 'base' });
    if (!c && key !== 'name') c = String(a.n).localeCompare(String(b.n), 'id', { numeric: true, sensitivity: 'base' });
    return dir === 'desc' ? -c : c;
}
function vmSortFiles_(arr) {
    const p = vmPrefs_; if (p.sortBy === 'default') return arr;
    return arr.map(f => ({ f, n: f.name || '', d: f.up || '', s: Number(f.size) || 0, e: (f.format || '').toLowerCase() }))
        .sort((a, b) => vmCmp_(a, b, p.sortBy, p.sortDir)).map(x => x.f);
}
function vmSortFolders_(paths, isShared) {
    const p = vmPrefs_; if (p.sortBy === 'default') return paths;
    const meta = new Map((stateArray.folders || []).map(f => [f.path, f]));
    return paths.map(path => { const m = !isShared && meta.get(path); return { path, n: path.split('/').pop(), d: (m && (m.created || m.up)) || '', s: isShared ? 0 : ((getFolderStats(path) || {}).size || 0), e: '' }; })
        .sort((a, b) => vmCmp_(a, b, p.sortBy, p.sortDir)).map(x => x.path);
}
// host Beranda: dibuat sekali, membungkus bagian folder + judul berkas + daftar berkas
function vmHomeHost_() {
    let host = document.getElementById('vm-host-home'); if (host) return host;
    const wrap = document.getElementById('folder-container-wrapper'), list = document.getElementById('file-list'), tit = document.getElementById('files-section-title');
    if (!wrap || !list || !tit) return null;
    const titleRow = tit.parentElement;
    host = document.createElement('div'); host.id = 'vm-host-home'; host.className = 'vm-host';
    wrap.parentNode.insertBefore(host, wrap);
    host.appendChild(wrap); host.appendChild(titleRow); host.appendChild(list);
    titleRow.classList.add('vm-titlerow');
    const sb = document.querySelector('main .search-bar');
    {
        const row = document.createElement('div'); row.id = 'vm-home-btn'; row.className = 'vm-toolrow';
        row.innerHTML = '<button type="button" class="vm-tool-btn"><span class="material-symbols-rounded">view_module</span><span>Tampilan</span></button>';
        row.firstChild.onclick = openViewPrefs_;
        host.insertBefore(row, host.firstChild);
    }
    return host;
}
function vmApplyHost_(host, on, parts) {
    if (!host) return;
    const p = vmPrefs_, arr = v => (v ? (Array.isArray(v) ? v : [v]) : []).filter(Boolean);
    const F = arr(parts.folders), T = arr(parts.tit), G = arr(parts.files);
    const put = list => list.forEach(el => { if (el.parentNode === host) host.appendChild(el); });
    if (on) {
        host.setAttribute('data-vm-on', '1'); host.dataset.vm = vmEff_(p.size);
        host.dataset.vmHideext = p.hideExt ? '1' : '0';
        host.dataset.vmMerge = p.merge ? '1' : '0';
        put((!p.merge && p.folderPos === 'bottom') ? T.concat(G, F) : F.concat(T, G)); // mode terpisah: folder atas/bawah
    } else {
        host.removeAttribute('data-vm-on'); delete host.dataset.vm; host.dataset.vmMerge = '0'; host.dataset.vmHideext = '0';
        put(F.concat(T, G));
        host.querySelectorAll('.folder-card, .file-card').forEach(c => { c.style.order = ''; });
    }
    vmOrderMerged_(host);
}
function vmOrderMerged_(host) {
    if (!host || host.dataset.vmMerge !== '1' || !host.hasAttribute('data-vm-on')) return;
    const fc = Array.from(host.querySelectorAll('.folder-card')), gc = Array.from(host.querySelectorAll('.file-card'));
    host.classList.toggle('vm-has-cards', fc.length + gc.length > 0);
    const pos = vmPrefs_.folderPos;
    if (pos === 'mixed' && vmPrefs_.sortBy !== 'default') {
        const key = c => ({ c, n: c.dataset.vmN || '', d: c.dataset.vmD || '', s: Number(c.dataset.vmS) || 0, e: c.dataset.vmE || '' });
        const all = fc.concat(gc).map(key).sort((a, b) => vmCmp_(a, b, vmPrefs_.sortBy, vmPrefs_.sortDir));
        all.forEach((x, i) => { x.c.style.order = i; });
    } else {
        const first = pos === 'bottom' ? gc : fc, second = pos === 'bottom' ? fc : gc;
        first.forEach((c, i) => { c.style.order = i; }); second.forEach((c, i) => { c.style.order = 100000 + i; });
    }
}
function vmApplyHome_() {
    const host = vmHomeHost_(); if (!host) return;
    vmApplyHost_(host, currentTab === 'home', { folders: document.getElementById('folder-container-wrapper'), tit: document.getElementById('files-section-title').parentElement, files: document.getElementById('file-list') });
    const b = document.getElementById('vm-home-btn'); if (b) b.style.display = currentTab === 'home' ? '' : 'none';
}
function vmApplyShared_() {
    const host = document.getElementById('shared-vm-host'); if (!host) return;
    const g = id => document.getElementById(id);
    vmApplyHost_(host, true, { folders: [g('shared-folder-label'), g('shared-folder-grid')], tit: [g('shared-file-label')], files: [g('shared-file-grid')] });
}
let sharedLastArgs_ = null;
function vmRefreshAll_() {
    try {
        if (currentTab === 'home') renderUI(); else vmApplyHome_();
        if (document.getElementById('shared-vm-host') && sharedLastArgs_ && sharedGridCtx_) renderSharedGrids_(sharedLastArgs_[0], sharedLastArgs_[1], sharedLastArgs_[2]);
    } catch (e) {}
}
// nomor urut campuran dihitung ulang tiap kartu ditambahkan (render per-batch)
new MutationObserver(ms => {
    if (!vmPrefs_.merge) return;
    if (!ms.some(m => m.target.closest && m.target.closest('.vm-host'))) return;
    clearTimeout(vmObsT_);
    vmObsT_ = setTimeout(() => { ['vm-host-home', 'shared-vm-host'].forEach(id => vmOrderMerged_(document.getElementById(id))); }, 150);
}).observe(document.body, { childList: true, subtree: true });
let vmObsT_ = null;
// penanda data kartu (dipakai untuk urutan campuran)
(function vmWrapBuilders_() {
    const bf = buildFileCard_, bd = buildFolderCard_;
    buildFileCard_ = function (f) { const c = bf(f); if (c) { c.dataset.vmN = f.name || ''; c.dataset.vmS = f.size || 0; c.dataset.vmD = f.up || ''; c.dataset.vmE = (f.format || '').toLowerCase(); } return c; };
    buildFolderCard_ = function (path) {
        const c = bd(path);
        if (c) { const m = (stateArray.folders || []).find(x => x.path === path); c.dataset.vmN = path.split('/').pop(); c.dataset.vmD = (m && (m.created || m.up)) || ''; c.dataset.vmS = (getFolderStats(path) || {}).size || 0; c.dataset.vmE = ''; }
        return c;
    };
})();

// ---------- modal pengaturan ----------
function openViewPrefs_() {
    closeProfileModal(); vmDraft_ = null;
    const old = document.getElementById('vm-modal'); if (old) old.remove();
    const m = document.createElement('div'); m.className = 'modal'; m.id = 'vm-modal'; m.style.display = 'flex';
    m.innerHTML = `<div class="modal-content" style="max-width:460px; width:calc(100% - 24px); max-height:90vh; display:flex; flex-direction:column;">
        <div class="modal-header"><h3>Tampilan</h3><button class="icon-btn" onclick="closeViewPrefs_()"><span class="material-symbols-rounded">close</span></button></div>
        <div id="vm-body" style="overflow-y:auto; min-height:0; flex:1;"></div></div>`;
    m.addEventListener('pointerdown', e => { if (e.target === m) closeViewPrefs_(); });
    document.body.appendChild(m); vmSyncModal_();
}
function closeViewPrefs_() {
    const d = vmDraft_; vmDraft_ = null;
    const m = document.getElementById('vm-modal'); if (m) m.remove();
    const z = o => JSON.stringify(Object.assign({}, o, { updated: 0 }));
    if (d && z(d) !== z(vmPrefs_)) vmSet_(d, true);
}
function vmSyncModal_() {
    const body = document.getElementById('vm-body'); if (!body) return;
    const p = vmDraft_ || vmPrefs_, btn = (grp, key, label, sub, on, dis) => `<button type="button" class="vm-opt ${on ? 'on' : ''}" ${dis ? 'disabled' : ''} onclick="vmDraftSet_({${grp}:'${key}'})">${label}${sub ? `<small>${sub}</small>` : ''}</button>`;
    const mk = (grp, items, cur, dis) => `<div class="vm-seg">${items.map(([k, ic, lb, val]) => `<button type="button" class="vm-ic ${cur === k ? 'on' : ''}" title="${lb}" aria-label="${lb}" ${dis && dis(k) ? 'disabled' : ''} onclick="vmDraftSet_({${grp}:${val}})"><span class="material-symbols-rounded">${ic}</span>${cur === k ? `<b>${lb}</b>` : ''}</button>`).join('')}</div>`;
    const row = (ic, t, inner) => `<div class="vm-r"><span class="material-symbols-rounded vm-ri" title="${t}">${ic}</span>${inner}</div>`;
    const SI = { list: 'view_list', xl: 'view_agenda', large: 'grid_view', medium: 'view_comfy', small: 'apps' };
    const sizes = Object.keys(VM_SIZES_).filter(k => !vmPhone_() || (k !== 'medium' && k !== 'small')).map(k => [k, SI[k], VM_SIZES_[k][0], `'${k}'`]);
    const SO = { default: 'low_priority', name: 'sort_by_alpha', date: 'schedule', size: 'data_usage', type: 'category' };
    const sorts = Object.keys(VM_SORTS_).map(k => [k, SO[k], VM_SORTS_[k], `'${k}'`]);
    const asc = p.sortDir === 'asc';
    const dirTip = asc ? (p.sortBy === 'date' ? 'Terlama dulu' : p.sortBy === 'size' ? 'Terkecil dulu' : 'A → Z') : (p.sortBy === 'date' ? 'Terbaru dulu' : p.sortBy === 'size' ? 'Terbesar dulu' : 'Z → A');
    body.innerHTML = `
        ${row('aspect_ratio', 'Ukuran tampilan', mk('size', sizes, vmEff_(p.size)))}
        ${row('folder_copy', 'Folder & berkas', mk('merge', [['sep', 'splitscreen', 'Dipisah', 'false'], ['mer', 'merge', 'Digabung', 'true']], p.merge ? 'mer' : 'sep'))}
        ${row('folder', 'Posisi folder', mk('folderPos', [['top', 'vertical_align_top', 'Di atas', "'top'"], ['bottom', 'vertical_align_bottom', 'Di bawah', "'bottom'"], ['mixed', 'swap_vert', 'Campur', "'mixed'"]], p.folderPos, k => k === 'mixed' && !p.merge))}
        ${row('sort', 'Urutkan', mk('sortBy', sorts, p.sortBy) + `<button type="button" class="vm-ic on vm-dir" title="${dirTip}" aria-label="${dirTip}" onclick="vmDraftSet_({sortDir:'${asc ? 'desc' : 'asc'}'})"><span class="material-symbols-rounded">${asc ? 'arrow_upward' : 'arrow_downward'}</span><b>${dirTip}</b></button>`)}
        ${row(p.hideExt ? 'visibility_off' : 'visibility', 'Ekstensi file', `<div class="vm-seg"><button type="button" class="vm-ic ${p.hideExt ? 'on' : ''}" title="Sembunyikan ekstensi file" aria-label="Sembunyikan ekstensi file" onclick="vmDraftSet_({hideExt:${!p.hideExt}})"><span class="material-symbols-rounded">${p.hideExt ? 'visibility_off' : 'visibility'}</span><b>${p.hideExt ? 'Ekstensi disembunyikan' : 'Ekstensi tampil'}</b></button></div>`)}
        <div class="vm-bar">
            <button type="button" class="vm-round" title="Unduh (.gwn)" aria-label="Unduh (.gwn)" onclick="vmDownload_()"><span class="material-symbols-rounded">download</span></button>
            <button type="button" class="vm-round" title="Muat (.gwn)" aria-label="Muat (.gwn)" onclick="document.getElementById('vm-file').click()"><span class="material-symbols-rounded">upload_file</span></button>
            <button type="button" class="vm-round" title="Atur ulang" aria-label="Atur ulang" onclick="vmDraftSet_(Object.assign({}, VM_DEFAULT_))"><span class="material-symbols-rounded">restart_alt</span></button>
            <input type="file" id="vm-file" accept=".gwn,application/json" style="display:none;" onchange="vmImport_(this)">
            <button type="button" class="vm-round vm-done" title="Selesai" aria-label="Selesai" onclick="closeViewPrefs_()"><span class="material-symbols-rounded">check</span></button>
        </div>`;
}
function vmDownload_() {
    const data = JSON.stringify({ gwn: 1, type: 'view-prefs', exportedAt: new Date().toISOString(), prefs: vmPrefs_ }, null, 2);
    const url = URL.createObjectURL(new Blob([data], { type: 'application/octet-stream' }));
    const a = document.createElement('a'); a.href = url; a.download = 'tampilan.gwn'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    showToast("Pengaturan tampilan diunduh.", false);
}
async function vmImport_(input) {
    const file = input.files && input.files[0]; input.value = ''; if (!file) return;
    if (file.size > 20000) return showToast("Berkas .gwn tidak valid (terlalu besar).", true);
    try {
        const j = JSON.parse(await file.text());
        if (!j || j.gwn !== 1 || j.type !== 'view-prefs' || !j.prefs) throw new Error('format');
        vmSet_(vmSanitize_(j.prefs));
        showToast("Pengaturan tampilan dimuat dan diterapkan.", false);
    } catch (e) { showToast("Berkas .gwn tidak valid.", true); }
}

// ===================== BERKAS .gwn DI DRIVE: pratinjau + "Terapkan Tampilan" =====================
async function vmReadGwn_(item, ctx) {
    if (Number(item.size) > 20000) throw new Error('Bukan berkas tampilan .gwn yang valid.');
    let chunks;
    if (ctx.mode === 'shared') {
        const res = await getSharedFileChunks(item.id, '', ctx.shareId, ctx.viewerUid);
        if (!res || !res.success) throw new Error('Berkas tidak bisa dibuka.');
        chunks = res.data;
    } else {
        const res = await callGasAPI('get_chunks', { fileId: item.id, ownerId: currentOwnerId });
        if (!res || !res.success) throw new Error('Berkas tidak bisa dibuka.');
        chunks = res.data;
    }
    if (typeof chunks === 'string') chunks = JSON.parse(chunks);
    if (!Array.isArray(chunks) || !chunks.length) throw new Error('Berkas kosong.');
    chunks.sort((a, b) => a.part - b.part);
    const parts = await reconstructFileParts(chunks, () => {}, (globalAbortController || new AbortController()).signal);
    const j = JSON.parse(await new Blob(parts).text());
    if (!j || j.gwn !== 1 || j.type !== 'view-prefs' || !j.prefs) throw new Error('Bukan berkas tampilan .gwn yang valid.');
    return vmSanitize_(j.prefs);
}
function vmSummary_(p) {
    const pos = { top: 'Folder di atas', bottom: 'Folder di bawah', mixed: 'Folder & berkas campur' }[p.folderPos];
    return [`${VM_SIZES_[p.size][0]}`, p.merge ? 'Folder & berkas digabung' : 'Folder & berkas dipisah', pos, `Urutan: ${VM_SORTS_[p.sortBy]}${p.sortBy !== 'default' ? (p.sortDir === 'desc' ? ' ↓' : ' ↑') : ''}`, p.hideExt ? 'Ekstensi disembunyikan' : 'Ekstensi tampil'];
}
// klik "Terapkan Tampilan": langsung diterapkan ke akun yang sedang dipakai
async function vmApplyGwnFile_(item, ctx, parsed) {
    showLoadingOverlay("Memproses...", false, false);
    try {
        const p = parsed || await vmReadGwn_(item, ctx);
        await vmEnsureOwner_();
        vmSet_(p);
        hideLoadingOverlay();
        showToast("Berhasil: tampilan sudah diterapkan ke akunmu.", false);
        return true;
    } catch (e) { hideLoadingOverlay(); showToast("Gagal menerapkan tampilan: " + ((e && e.message) || "terjadi kesalahan."), true); return false; }
}
function vmApplyGwnFromMenu_(mode) {
    closeFileOptions();
    const item = mode === 'shared' ? sharedMenuTargetFile : selectedFileForAction; if (!item) return;
    vmApplyGwnFile_(item, mode === 'shared' ? { mode: 'shared', shareId: pendingShareCode, viewerUid: sharedViewerUid } : { mode: 'own' });
}
async function vmRenderGwnPreview_(c, item, ctx) {
    const title = escapeHtml(item.name + (item.format ? '.' + item.format : ''));
    c.innerHTML = `<div style="display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; color:#fff; padding:20px; max-width:380px; margin:auto;">
        <img src="logo.png" alt="" style="width:92px; height:92px; border-radius:22px; object-fit:contain;">
        <h3 style="margin-top:16px; font-size:17px; overflow-wrap:anywhere;">${title}</h3>
        <p style="margin-top:6px; font-size:14px; color:var(--text-muted);">Pakai file ini untuk mengubah tampilan cloud!</p>
        <div id="gwn-sum" style="margin-top:14px; font-size:12.5px; color:var(--text-muted); line-height:1.7;"><span class="spinner"></span> Memuat...</div>
        <button class="btn-primary" id="gwn-apply" disabled style="margin-top:16px; min-width:200px; opacity:.5;">Terapkan Tampilan</button></div>`;
    let parsed = null;
    try { parsed = await vmReadGwn_(item, ctx); } catch (e) {
        const s = c.querySelector('#gwn-sum'); if (s) s.innerHTML = `<span style="color:var(--danger);">${escapeHtml(e.message || 'Berkas tidak valid.')}</span>`; return;
    }
    const s = c.querySelector('#gwn-sum'), b = c.querySelector('#gwn-apply'); if (!s || !b) return;
    s.innerHTML = vmSummary_(parsed).map(t => `<div>${escapeHtml(t)}</div>`).join('');
    b.disabled = false; b.style.opacity = '1';
    b.onclick = async () => { b.disabled = true; const ok = await vmApplyGwnFile_(item, ctx, parsed); if (ok) closePreviewModal(); else b.disabled = false; };
}

try { window.matchMedia('(max-width:600px)').addEventListener('change', () => { try { vmApplyHome_(); vmApplyShared_(); } catch (e) {} }); } catch (e) {}

(function injectToastStyle_() {
    const st = document.createElement('style'); st.id = 'toast-redesign-style';
    st.textContent = `
    #toast-notification.toast { position:fixed!important; top:calc(env(safe-area-inset-top,0px) + 70px)!important; right:12px!important; left:auto!important; bottom:auto!important; width:min(380px,calc(100vw - 24px))!important; max-width:none!important; min-width:0!important; box-sizing:border-box!important; display:flex!important; align-items:flex-start!important; gap:10px!important; padding:12px 8px 12px 12px!important; margin:0!important; border-radius:14px!important; background:var(--surface,#fff)!important; color:var(--text-primary,#0f172a)!important; border:1px solid var(--border-color,#e5e7eb)!important; border-left:4px solid var(--primary,#10b981)!important; box-shadow:0 10px 30px rgba(15,23,42,.16)!important; z-index:10000!important; opacity:0!important; visibility:hidden!important; pointer-events:none!important; transform:translateX(24px) scale(.98)!important; transition:transform .25s ease, opacity .25s ease, visibility 0s linear .25s!important; }
    #toast-notification.toast.show { opacity:1!important; visibility:visible!important; pointer-events:auto!important; transform:none!important; transition:transform .25s ease, opacity .25s ease!important; }
    #toast-notification.toast.error { border-left-color:#ef4444!important; }
    #toast-notification #toast-icon { flex:0 0 auto; width:28px; height:28px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:18px!important; background:rgba(16,185,129,.14); color:var(--primary,#10b981)!important; }
    #toast-notification.error #toast-icon { background:rgba(239,68,68,.14); color:#ef4444!important; }
    #toast-notification #toast-message { flex:1 1 auto; min-width:0; padding-top:4px; font-size:13.5px; line-height:1.4; font-weight:600; white-space:normal!important; word-break:break-word; display:-webkit-box; -webkit-line-clamp:4; -webkit-box-orient:vertical; overflow:hidden; color:inherit; }
    #toast-notification #toast-copy-btn { margin:2px 0 0 0!important; align-self:flex-start; }
    #toast-notification .toast-close { flex:0 0 auto; margin:0!important; color:var(--text-muted,#64748b)!important; }
    `;
    document.head.appendChild(st);
})();

function mqRun_() {
    document.querySelectorAll('.mq').forEach(m => {
        const i = m.firstElementChild; if (!i) return;
        i.style.animation = 'none';
        const d = Math.ceil(i.getBoundingClientRect().width - m.clientWidth);
        if (d > 2) { i.style.setProperty('--mq-d', `-${d}px`); void i.offsetWidth; i.style.animation = `mq-slide ${Math.max(5, d / 22 + 4)}s ease-in-out infinite alternate`; }
    });
}
let _mqT_ = null;
function mqSchedule_() { clearTimeout(_mqT_); _mqT_ = setTimeout(() => requestAnimationFrame(mqRun_), 120); setTimeout(mqRun_, 700); }
window.addEventListener('resize', mqSchedule_);
(function injectMqStyle_() {
    const st = document.createElement('style');
    st.textContent = `
    @keyframes mq-slide { 0%, 18% { transform:translateX(0); } 82%, 100% { transform:translateX(var(--mq-d, 0)); } }
    .mq { display:block; overflow:hidden; white-space:nowrap; min-width:0; }
    .mq-in { display:inline-block; will-change:transform; }
    #shared-breadcrumb .owner-pill { min-width:0; max-width:100%; }
    #shared-breadcrumb .owner-pill-name.mq { flex:0 1 auto; }
    #shared-breadcrumb .shared-owner-label { max-width:48%; }
    `;
    document.head.appendChild(st);
})();

(function fixUiBits_() {
    const _st = window.showToast;
    if (typeof _st === 'function') {
        window.showToast = showToast = function () {
            if (!document.documentElement.classList.contains('toast-ready')) { document.documentElement.classList.add('toast-ready'); void document.body.offsetWidth; }
            return _st.apply(this, arguments);
        };
    }
    ['popstate', 'hashchange'].forEach(ev => window.addEventListener(ev, () => setTimeout(() => { try { updateSharedPasteFab_(); } catch (e) {} }, 60)));
    const st = document.createElement('style');
    st.textContent = `
    html:not(.toast-ready) #toast-notification { display:none!important; }
    body:has(.shared-fs-loader) .fab-btn, body:has(.shared-fs-loader) #shared-paste-fab { visibility:hidden!important; }
    #upload-queue-list { max-height:min(44vh,320px)!important; }
    #upload-queue-list > *, .upload-queue-card { flex:0 0 auto!important; min-height:fit-content; }
    `;
    document.head.appendChild(st);
})();

// ===== Live Photo =====
function livePhotoFindMp4_(u8) {
    const bad = /^(heic|heix|hevc|hevx|mif1|msf1|avif|avis|heim|heis)/;
    for (let i = u8.length - 12; i >= 12; i--) {
        if (u8[i] === 0x66 && u8[i + 1] === 0x74 && u8[i + 2] === 0x79 && u8[i + 3] === 0x70) {
            const size = ((u8[i - 4] << 24) | (u8[i - 3] << 16) | (u8[i - 2] << 8) | u8[i - 1]) >>> 0;
            const brand = String.fromCharCode(u8[i + 4], u8[i + 5], u8[i + 6], u8[i + 7]);
            if (size >= 16 && size <= 1024 && !bad.test(brand) && i > 64) return i - 4;
        }
    }
    return -1;
}
async function livePhotoAttach_(container, blob, ext) {
    const item = previewQueue[currentPreviewIndex]; if (!item) return;
    const my = item.id, sig = globalAbortController ? globalAbortController.signal : undefined;
    const same = () => (previewQueue[currentPreviewIndex] || {}).id === my;
    const base = n => String(n || '').replace(/\.[^.]+$/, '').toLowerCase();
    const sib = previewQueue.find(f => f.id !== my && (f.folder || '') === (item.folder || '') && base(f.name) === base(item.name) && ['mov', 'mp4'].includes(String(f.format || '').toLowerCase()));
    let getVideo = null;
    if (sib) {
        getVideo = () => getOwnerFileBlob(sib.id, null, sig);
    } else if (['jpg', 'jpeg', 'heic', 'heif'].includes(ext) && (item.size || 0) <= 20 * 1024 * 1024) {
        const full = (blob && blob.type !== 'image/webp') ? blob : await getOwnerFileBlob(item.id, null, sig);
        if (!full || !same()) return;
        const u8 = new Uint8Array(await full.arrayBuffer());
        const at = livePhotoFindMp4_(u8);
        if (at < 0) return;
        const vb = new Blob([u8.subarray(at)], { type: 'video/mp4' });
        getVideo = async () => vb;
    }
    if (!getVideo || !same()) return;
    const img = container.querySelector('img.preview-media'); if (!img || !img.parentElement) return;
    const wrap = img.parentElement; wrap.style.position = 'relative';
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'live-badge';
    btn.innerHTML = '<span class="material-symbols-rounded">motion_photos_on</span>LIVE';
    wrap.appendChild(btn);
    let vid = null, busy = false;
    const stop = () => { if (vid) { vid.pause(); vid.remove(); vid = null; } img.style.visibility = ''; btn.classList.remove('on'); };
    btn.onclick = async (e) => {
        e.stopPropagation();
        if (vid) return stop();
        if (busy) return; busy = true; btn.classList.add('on');
        try {
            const vb = await getVideo();
            if (!same()) return;
            vid = document.createElement('video'); vid.className = 'live-video';
            vid.src = trackPreviewUrl(URL.createObjectURL(new Blob([vb], { type: 'video/mp4' })));
            vid.playsInline = true; vid.onended = stop; vid.onerror = stop;
            wrap.insertBefore(vid, btn); img.style.visibility = 'hidden';
            await vid.play();
        } catch (err) { stop(); } finally { busy = false; }
    };
}
(function injectLiveStyle_() {
    const st = document.createElement('style');
    st.textContent = `
    .live-badge { position:absolute; top:10px; left:10px; z-index:5; display:flex; align-items:center; gap:4px; height:28px; padding:0 10px 0 6px; border:none; border-radius:999px; background:rgba(0,0,0,.55); color:#fff; font-size:12px; font-weight:800; letter-spacing:.5px; cursor:pointer; backdrop-filter:blur(6px); }
    .live-badge .material-symbols-rounded { font-size:18px; }
    .live-badge.on { background:var(--primary,#10b981); }
    .live-video { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; border-radius:10px; }
    `;
    document.head.appendChild(st);
})();

// Cek animasi cukup dari 64 KB pertama (aliran dihentikan, bukan unduh penuh)
async function isAnimatedImage_(item, ext, signal) {
    try {
        const res = await callGasAPI('get_chunks', { fileId: item.id, ownerId: currentOwnerId });
        if (!res || !res.success) return false;
        let ch = res.data; if (typeof ch === 'string') ch = JSON.parse(ch);
        ch.sort((a, b) => a.part - b.part);
        const pb = await fetchBinaryWithFallback(`${STORE_URL}/tg/getFile?file_id=${ch[0].telegramFileId}`, null, signal);
        const pd = JSON.parse(await pb.text()); if (!pd.ok) return false;
        const ac = new AbortController(); if (signal) signal.addEventListener('abort', () => ac.abort());
        const r = await fetch(`${STORE_URL}/tg/file/${pd.result.file_path}`.replace(/^(https?:\/\/[^\/]+)\/{2,}/, '$1/'), { signal: ac.signal });
        if (!r.ok || !r.body) return false;
        const reader = r.body.getReader(); const bufs = []; let n = 0;
        while (n < 65536) { const { done, value } = await reader.read(); if (done) break; bufs.push(value); n += value.length; }
        ac.abort();
        const u8 = new Uint8Array(n); let p = 0; bufs.forEach(b => { u8.set(b, p); p += b.length; });
        const at = (o, t) => { for (let i = 0; i < t.length; i++) if (u8[o + i] !== t.charCodeAt(i)) return false; return true; };
        const find = (t, from, to) => { for (let i = from || 0; i <= Math.min(u8.length, to || u8.length) - t.length; i++) if (at(i, t)) return i; return -1; };
        if (at(0, 'RIFF') && at(8, 'WEBP')) return (at(12, 'VP8X') && (u8[20] & 2) !== 0) || find('ANIM', 12, 4096) >= 0;
        if (find('ftyp', 0, 16) >= 0) return find('avis', 0, 64) >= 0;
        if (at(1, 'PNG')) { const a = find('acTL'); const d = find('IDAT'); return a >= 0 && (d < 0 || a < d); }
        return false;
    } catch (e) { return false; }
}

// Pesan "Belum ada ..." hanya tampil jika tab itu benar-benar kosong
function syncEmptyNotes_() {
    const fl = document.getElementById('folder-list'), fi = document.getElementById('file-list');
    if (!fl || !fi) return;
    const tab = typeof currentTab === 'string' ? currentTab : 'home';
    const tr = document.querySelector('#vm-host-home .vm-titlerow');
    const set = (c, show) => c.querySelectorAll('.vm-empty').forEach(e => { e.style.display = show ? '' : 'none'; });
    const restoreTitle = () => { if (tr && tr.dataset.vmHid) { tr.style.display = ''; delete tr.dataset.vmHid; } };
    if (tab !== 'home') { set(fl, true); set(fi, true); restoreTitle(); return; } // tab lain: perilaku asli
    const hasF = !!fl.querySelector('.folder-card, .ft-group'), hasG = !!fi.querySelector('.file-card');
    set(fl, false); set(fi, !hasF && !hasG);
    if (tr) {
        if (!hasG) { if (tr.style.display !== 'none') { tr.dataset.vmHid = '1'; tr.style.display = 'none'; } }
        else restoreTitle();
    }
}
(function watchEmptyNotes_() {
    let t = null;
    const run = () => { clearTimeout(t); t = setTimeout(syncEmptyNotes_, 40); };
    ['folder-list', 'file-list'].forEach(id => { const el = document.getElementById(id); if (el) new MutationObserver(run).observe(el, { childList: true }); });
    window.addEventListener('load', run);
})();

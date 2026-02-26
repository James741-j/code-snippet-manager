// Code Snippet Manager
const langColors = { javascript:'#f7df1e', python:'#3776ab', html:'#e34f26', typescript:'#3178c6', rust:'#dea584', go:'#00add8', sql:'#336791', bash:'#4eaa25' };

let snippets = [
    { id:1, name:'Debounce Function', desc:'Utility debounce with cancel support', lang:'javascript', code:'function debounce(fn, delay) {\n  let timer;\n  const debounced = (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), delay);\n  };\n  debounced.cancel = () => clearTimeout(timer);\n  return debounced;\n}', tags:['utility','performance'], fav:true, created: Date.now()-86400000*5 },
    { id:2, name:'Python HTTP Server', desc:'Simple HTTP server with CORS headers', lang:'python', code:'from http.server import HTTPServer, SimpleHTTPRequestHandler\n\nclass CORSHandler(SimpleHTTPRequestHandler):\n    def end_headers(self):\n        self.send_header("Access-Control-Allow-Origin", "*")\n        super().end_headers()\n\nHTTPServer(("", 8000), CORSHandler).serve_forever()', tags:['server','http'], fav:false, created: Date.now()-86400000*3 },
    { id:3, name:'CSS Grid Layout', desc:'Responsive grid with auto-fill', lang:'html', code:'.grid {\n  display: grid;\n  grid-template-columns:\n    repeat(auto-fill, minmax(300px, 1fr));\n  gap: 1.5rem;\n  padding: 2rem;\n}', tags:['css','layout','responsive'], fav:true, created: Date.now()-86400000*2 },
    { id:4, name:'TypeScript Generic Fetch', desc:'Type-safe fetch wrapper with error handling', lang:'typescript', code:'async function api<T>(\n  url: string,\n  options?: RequestInit\n): Promise<T> {\n  const res = await fetch(url, {\n    headers: { "Content-Type": "application/json" },\n    ...options,\n  });\n  if (!res.ok) throw new Error(res.statusText);\n  return res.json() as Promise<T>;\n}', tags:['api','types','fetch'], fav:false, created: Date.now()-86400000 },
    { id:5, name:'Rust Error Handling', desc:'Custom error types with thiserror', lang:'rust', code:'use thiserror::Error;\n\n#[derive(Error, Debug)]\npub enum AppError {\n    #[error("Not found: {0}")]\n    NotFound(String),\n    #[error("Unauthorized")]\n    Unauthorized,\n    #[error(transparent)]\n    Internal(#[from] anyhow::Error),\n}', tags:['error','types'], fav:true, created: Date.now()-86400000*4 },
    { id:6, name:'Go HTTP Handler', desc:'Basic Go HTTP handler with JSON response', lang:'go', code:'package main\n\nimport (\n    "encoding/json"\n    "net/http"\n)\n\nfunc handler(w http.ResponseWriter, r *http.Request) {\n    w.Header().Set("Content-Type", "application/json")\n    json.NewEncoder(w).Encode(map[string]string{\n        "status": "ok",\n        "message": "Hello, World!",\n    })\n}\n\nfunc main() {\n    http.HandleFunc("/", handler)\n    http.ListenAndServe(":8080", nil)\n}', tags:['http','api','handler'], fav:false, created: Date.now()-86400000*6 },
    { id:7, name:'SQL Window Functions', desc:'Advanced SQL with ROW_NUMBER and PARTITION', lang:'sql', code:'SELECT\n  department,\n  employee_name,\n  salary,\n  ROW_NUMBER() OVER (\n    PARTITION BY department\n    ORDER BY salary DESC\n  ) as rank\nFROM employees\nWHERE rank <= 3;', tags:['query','analytics'], fav:false, created: Date.now()-86400000*7 },
    { id:8, name:'Bash Deploy Script', desc:'Automated deploy with rollback', lang:'bash', code:'#!/bin/bash\nset -e\n\nDEPLOY_DIR="/var/www/app"\nBACKUP_DIR="/var/backups/app"\n\necho "📦 Creating backup..."\ncp -r $DEPLOY_DIR "$BACKUP_DIR/$(date +%Y%m%d_%H%M%S)"\n\necho "🚀 Deploying..."\ngit pull origin main\nnpm ci && npm run build\npm2 restart app\n\necho "✅ Deploy complete!"', tags:['devops','deploy','automation'], fav:true, created: Date.now()-86400000*8 },
];

let currentView = 'grid';
let editingId = null;
let nextId = 9;

function renderSnippets(list = snippets) {
    const grid = document.getElementById('snippetsGrid');
    grid.className = `snippets-grid ${currentView === 'list' ? 'list-view' : ''}`;
    grid.innerHTML = list.map(s => `
        <div class="snippet-card" onclick="openSnippet(${s.id})">
            <div class="snippet-header">
                <div><div class="snippet-name">${s.name}</div><div class="snippet-desc">${s.desc}</div></div>
                <button class="snippet-fav" onclick="event.stopPropagation();toggleFav(${s.id})">${s.fav ? '⭐' : '☆'}</button>
            </div>
            <div class="snippet-code"><pre>${escapeHtml(s.code)}</pre></div>
            <div class="snippet-footer">
                <span class="snippet-lang" style="background:${langColors[s.lang]}20;color:${langColors[s.lang]}">${s.lang}</span>
                <div class="snippet-tags">${s.tags.map(t => `<span class="snippet-tag">${t}</span>`).join('')}</div>
                <div class="snippet-actions">
                    <button class="snippet-action" onclick="event.stopPropagation();copyCode(${s.id})" title="Copy">📋</button>
                    <button class="snippet-action" onclick="event.stopPropagation();deleteSnippet(${s.id})" title="Delete">🗑️</button>
                </div>
            </div>
        </div>
    `).join('');
    document.getElementById('allCount').textContent = snippets.length;
    document.getElementById('favCount').textContent = snippets.filter(s => s.fav).length;
    renderTags();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function renderTags() {
    const allTags = [...new Set(snippets.flatMap(s => s.tags))];
    document.getElementById('tagCloud').innerHTML = allTags.map(t => `<span class="tag-pill" onclick="filterByTag('${t}')">${t}</span>`).join('');
}

function filterSnippets() {
    const q = document.getElementById('searchInput').value.toLowerCase();
    renderSnippets(snippets.filter(s => s.name.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q) || s.tags.some(t => t.includes(q)) || s.code.toLowerCase().includes(q)));
}

function filterByCollection(col, el) {
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    if (el) el.classList.add('active');
    document.getElementById('viewTitle').textContent = col === 'all' ? 'All Snippets' : col === 'favorites' ? 'Favorites' : 'Recent';
    if (col === 'all') renderSnippets();
    else if (col === 'favorites') renderSnippets(snippets.filter(s => s.fav));
    else renderSnippets([...snippets].sort((a,b) => b.created - a.created).slice(0, 5));
}

function filterByLang(lang, el) {
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    if (el) el.classList.add('active');
    document.getElementById('viewTitle').textContent = lang.charAt(0).toUpperCase() + lang.slice(1);
    renderSnippets(snippets.filter(s => s.lang === lang));
}

function filterByTag(tag) {
    document.getElementById('viewTitle').textContent = `Tag: ${tag}`;
    renderSnippets(snippets.filter(s => s.tags.includes(tag)));
}

function sortSnippets(by) {
    const sorted = [...snippets];
    if (by === 'newest') sorted.sort((a,b) => b.created - a.created);
    else if (by === 'oldest') sorted.sort((a,b) => a.created - b.created);
    else sorted.sort((a,b) => a.name.localeCompare(b.name));
    renderSnippets(sorted);
}

function setView(view, btn) {
    currentView = view;
    document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderSnippets();
}

function toggleFav(id) {
    const s = snippets.find(x => x.id === id);
    if (s) { s.fav = !s.fav; renderSnippets(); }
}

function copyCode(id) {
    const s = snippets.find(x => x.id === id);
    if (s) { navigator.clipboard.writeText(s.code); showToast('Copied to clipboard! 📋'); }
}

function deleteSnippet(id) {
    if (confirm('Delete this snippet?')) {
        snippets = snippets.filter(s => s.id !== id);
        renderSnippets();
        showToast('Snippet deleted');
    }
}

function openEditor(id) {
    editingId = id || null;
    const panel = document.getElementById('editorPanel');
    panel.classList.add('active');
    if (id) {
        const s = snippets.find(x => x.id === id);
        document.getElementById('editorTitle').textContent = 'Edit Snippet';
        document.getElementById('snippetName').value = s.name;
        document.getElementById('snippetDesc').value = s.desc;
        document.getElementById('snippetLang').value = s.lang;
        document.getElementById('snippetTags').value = s.tags.join(', ');
        document.getElementById('codeEditor').value = s.code;
    } else {
        document.getElementById('editorTitle').textContent = 'New Snippet';
        document.getElementById('snippetName').value = '';
        document.getElementById('snippetDesc').value = '';
        document.getElementById('codeEditor').value = '';
        document.getElementById('snippetTags').value = '';
    }
    updateLineNumbers();
}

function openSnippet(id) { openEditor(id); }
function closeEditor() { document.getElementById('editorPanel').classList.remove('active'); }

function saveSnippet() {
    const name = document.getElementById('snippetName').value.trim();
    const code = document.getElementById('codeEditor').value.trim();
    if (!name || !code) { showToast('Name and code required!'); return; }
    const data = {
        name,
        desc: document.getElementById('snippetDesc').value || 'No description',
        lang: document.getElementById('snippetLang').value,
        code,
        tags: document.getElementById('snippetTags').value.split(',').map(t => t.trim()).filter(Boolean),
        created: Date.now(),
    };
    if (editingId) {
        const idx = snippets.findIndex(s => s.id === editingId);
        if (idx > -1) snippets[idx] = { ...snippets[idx], ...data };
    } else {
        snippets.push({ id: nextId++, ...data, fav: false });
    }
    renderSnippets();
    closeEditor();
    showToast(editingId ? 'Snippet updated! ✅' : 'Snippet created! ✅');
}

function updateLineNumbers() {
    const editor = document.getElementById('codeEditor');
    const lines = editor.value.split('\n').length;
    document.getElementById('lineNumbers').innerHTML = Array.from({ length: lines }, (_, i) => i + 1).join('<br>');
    document.getElementById('codeLang').textContent = document.getElementById('snippetLang').value;
}

function syncScroll() {
    document.getElementById('lineNumbers').scrollTop = document.getElementById('codeEditor').scrollTop;
}

function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('active');
    setTimeout(() => t.classList.remove('active'), 2500);
}

// Tab key in editor
document.addEventListener('DOMContentLoaded', () => {
    const editor = document.getElementById('codeEditor');
    editor.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = editor.selectionStart;
            editor.value = editor.value.substring(0, start) + '  ' + editor.value.substring(editor.selectionEnd);
            editor.selectionStart = editor.selectionEnd = start + 2;
            updateLineNumbers();
        }
    });
});

renderSnippets();

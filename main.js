// Default Data (Fallback)
const defaultModsData = [
    // --- SOUND MODS ---
    { title: "MELHOR MOD DE SOM CLEAN", img: "https://img.youtube.com/vi/yI93n2tM_zY/maxresdefault.jpg", type: "download", category: "sound", downloads: "25K", link: "https://www.youtube.com/watch?v=yI93n2tM_zY" },
    { title: "MOD DE SOM REALISTA RJ", img: "https://img.youtube.com/vi/5353544ztvbfL/maxresdefault.jpg", type: "download", category: "sound", downloads: "12K", link: "#" },
    { title: "SOUND PACK GLOCK", img: "https://img.youtube.com/vi/1uJtFlw/maxresdefault.jpg", type: "download", category: "sound", downloads: "8.5K", link: "#" },
    { title: "SOM DE TIRO ABAFADO", img: "https://img.youtube.com/vi/-wW1lFzXk6U/maxresdefault.jpg", type: "download", category: "sound", downloads: "10K", link: "#" },
    // --- RESHADE / VISUALS ---
    { title: "RESHADE REALISTA 2024", img: "https://via.placeholder.com/600x338/222/00f3ff?text=RESHADE+PREMIUM", type: "download", category: "reshade", downloads: "50K", link: "#" },
    { title: "CITIZEN PURPLE SKY", img: "https://img.youtube.com/vi/4IdnrTD/maxresdefault.jpg", type: "download", category: "reshade", downloads: "18K", link: "#" },
    { title: "PACK GRÁFICO 4K", img: "https://via.placeholder.com/600x338/000/8a2be2?text=GRAPHICS+4K", type: "booster", category: "reshade", downloads: "Privado", link: "#" },
    { title: "TRACER EFEITO RAIO", img: "https://img.youtube.com/vi/2085676PTKWaT/maxresdefault.jpg", type: "booster", category: "visual", downloads: "Privado", link: "#" },
    // --- FPS ---
    { title: "CITIZEN 2.0 VIP", img: "https://img.youtube.com/vi/3424305ZABOop/maxresdefault.jpg", type: "download", category: "fps", downloads: "30K", link: "#" }
];

// Load from LocalStorage or use Default
let modsData = JSON.parse(localStorage.getItem('portugaModsData')) || defaultModsData;

document.addEventListener('DOMContentLoaded', () => {
    filterTabs('all'); // Init with all
    initModalEvents();
    initAdminEvents();

    window.addEventListener('scroll', () => {
        const header = document.querySelector('header');
        if (window.scrollY > 50) header.classList.add('scrolled');
        else header.classList.remove('scrolled');
    });
});

window.filterTabs = function (category) {
    // UI Updates
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === category) btn.classList.add('active');
    });

    const titleEl = document.getElementById('grid-title');
    if (!titleEl) return;

    if (category === 'all') titleEl.innerHTML = '<i class="fa-solid fa-fire"></i> Destaques';
    if (category === 'sound') titleEl.innerHTML = '<i class="fa-solid fa-volume-high"></i> Mods de Som';
    if (category === 'reshade') titleEl.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Reshade & Visuals';
    if (category === 'fps') titleEl.innerHTML = '<i class="fa-solid fa-gauge-high"></i> Citizen';
    if (category === 'tutorials') titleEl.innerHTML = '<i class="fa-solid fa-graduation-cap"></i> Tutoriais';

    // Grid Logic
    renderGrid(category);
}

function renderGrid(category) {
    const grid = document.getElementById('main-grid');
    if (!grid) return;
    grid.innerHTML = '';

    let filtered = modsData;
    if (category !== 'all') {
        filtered = modsData.filter(m => {
            if (category === 'reshade') return m.category === 'reshade' || m.category === 'visual';
            return m.category === category;
        });
    }

    filtered.forEach(mod => {
        grid.appendChild(createCard(mod));
    });
}

function createCard(mod) {
    const div = document.createElement('div');
    div.className = 'video-item';

    const isBooster = mod.type === 'booster';
    const btnText = isBooster ? 'VIP Access' : 'Download';
    const btnIcon = isBooster ? 'fa-lock' : 'fa-download';
    const btnClass = isBooster ? 'card-action-btn booster' : 'card-action-btn';

    // Delete Button Logic (Allow deleting ANY mod)
    // Always show delete button. Action is protected by password.
    let deleteBtnHTML = `<button onclick="event.stopPropagation(); deleteMod('${mod.title}')" style="position:absolute; top:10px; right:10px; background:red; color:#fff; border:none; padding:5px 8px; border-radius:5px; cursor:pointer; z-index:10;"><i class="fa-solid fa-trash"></i></button>`;

    div.innerHTML = `
        <div class="video-inner" style="position:relative;">
            ${deleteBtnHTML}
            <div class="video-thumbnail-container" onclick="openModal('${mod.img}', '${mod.link}')">
                <img src="${mod.img}" class="video-thumb" onerror="this.src='https://via.placeholder.com/300x169/222/fff?text=NO+IMAGE'">
                <div class="play-icon-overlay"><i class="fa-solid fa-circle-play"></i></div>
                <div class="mod-title-overlay">
                    ${mod.title}
                    <div style="font-size:10px; font-weight:400; color:#ccc; margin-top:2px;">${mod.downloads} Downloads</div>
                </div>
            </div>
            <div class="${btnClass}" onclick="openModal('${mod.img}', '${mod.link}')">
                <i class="fa-solid ${btnIcon}"></i> ${btnText}
            </div>
        </div>
    `;
    return div;
}

// Reuse existing Modal Logic
let currentStep = 1;
let currentDownloadLink = '#';

function initModalEvents() {
    const closeBtn = document.getElementById('close-modal');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    const steps = [
        { btn: 'btn-like', next: 'btn-comment' },
        { btn: 'btn-comment', next: 'btn-sub' },
        { btn: 'btn-sub', next: null }
    ];

    steps.forEach((s) => {
        const el = document.getElementById(s.btn);
        if (el) {
            el.addEventListener('click', () => {
                markBtnDone(s.btn);
                if (s.next) {
                    enableBtn(s.next);
                } else {
                    setTimeout(() => setStep(2), 600);
                }
            });
        }
    });

    const finalBtn = document.querySelector('.final-dl-btn');
    if (finalBtn) {
        finalBtn.addEventListener('click', () => {
            if (currentDownloadLink && currentDownloadLink !== '#') {
                window.open(currentDownloadLink, '_blank');
            } else {
                alert('Este arquivo é privado ou o link ainda não foi gerado.');
            }
        });
    }
}

function openModal(imgSrc, link) {
    document.getElementById('step-modal-overlay').classList.add('active');
    if (imgSrc) {
        const thumb = document.getElementById('modal-video-thumb');
        if (thumb) thumb.src = imgSrc;
    }
    currentDownloadLink = link || '#';
    setStep(1);
    resetStep1Btns();
}

function closeModal() {
    document.getElementById('step-modal-overlay').classList.remove('active');
}

function setStep(step) {
    currentStep = step;
    for (let i = 1; i <= 4; i++) {
        const node = document.getElementById(`step-node-${i}`);
        node.classList.remove('active', 'completed');
        if (i < step) node.classList.add('completed');
        if (i === step) node.classList.add('active');
        const content = document.getElementById(`step-content-${i}`);
        content.classList.remove('active');
        if (i === step) content.classList.add('active');
    }
    if (step === 2) startVideoSimulation();
    if (step === 3) startAdSimulation();
}

function resetStep1Btns() {
    ['btn-like', 'btn-comment', 'btn-sub'].forEach(id => {
        const b = document.getElementById(id);
        if (b) {
            b.classList.remove('done', 'ready');
            b.disabled = true;
            b.innerHTML = b.innerHTML.replace(' (OK)', '');
        }
    });
    const first = document.getElementById('btn-like');
    if (first) {
        first.disabled = false;
        first.classList.add('ready');
    }
}

function markBtnDone(id) {
    const btn = document.getElementById(id);
    if (btn) {
        btn.classList.remove('ready');
        btn.classList.add('done');
        if (!btn.innerHTML.includes('OK')) btn.innerHTML += ' (OK)';
    }
}

function enableBtn(id) {
    const b = document.getElementById(id);
    if (b) {
        b.disabled = false;
        b.classList.add('ready');
    }
}

function startVideoSimulation() {
    const bar = document.getElementById('video-bar');
    const txt = document.getElementById('video-timer');
    let pct = 0;

    if (bar) bar.style.width = '0%';
    if (txt) txt.innerText = "Carregando...";

    const int = setInterval(() => {
        pct += 2;
        if (bar) bar.style.width = pct + '%';
        if (txt) txt.innerText = `Visualizando Preview... ${pct}%`;
        if (pct >= 100) {
            clearInterval(int);
            if (txt) {
                txt.innerText = "Verificação Concluída!";
                txt.style.color = "#00f3ff";
            }
            setTimeout(() => setStep(3), 800);
        }
    }, 40);
}

function startAdSimulation() {
    const disp = document.getElementById('ad-timer-display');
    let sec = 5;
    if (disp) disp.innerText = sec + 's';
    const int = setInterval(() => {
        sec--;
        if (disp) disp.innerText = sec + 's';
        if (sec <= 0) {
            clearInterval(int);
            setTimeout(() => setStep(4), 500);
        }
    }, 1000);
}

// --- ADMIN SYSTEM & AUTH ---
const ADMIN_USER = {
    email: "admin@portuga.com",
    pass: "admin"
};

function checkSession() {
    const isLoggedIn = localStorage.getItem('admin_logged_in') === 'true';
    if (isLoggedIn) {
        document.body.classList.add('admin-mode');
        document.querySelector('.user-icon').classList.add('logged-in');
    } else {
        document.body.classList.remove('admin-mode');
        document.querySelector('.user-icon').classList.remove('logged-in');
    }
}

// Run on load
checkSession();

window.handleUserIconClick = function () {
    const isLoggedIn = localStorage.getItem('admin_logged_in') === 'true';
    if (isLoggedIn) {
        if (confirm("Deseja sair da conta de Admin?")) {
            logout();
        }
    } else {
        openLoginModal();
    }
}

window.openLoginModal = function () {
    const el = document.getElementById('login-modal-overlay');
    if (el) el.classList.add('active');
}

window.closeLoginModal = function () {
    const el = document.getElementById('login-modal-overlay');
    if (el) el.classList.remove('active');
}

window.performLogin = function () {
    const email = document.getElementById('login-email').value;
    const pass = document.getElementById('login-pass').value;

    if (email === ADMIN_USER.email && pass === ADMIN_USER.pass) {
        localStorage.setItem('admin_logged_in', 'true');
        alert("Login realizado com sucesso! Bem-vindo, Admin.");
        closeLoginModal();
        checkSession();
        // Clear inputs
        document.getElementById('login-email').value = '';
        document.getElementById('login-pass').value = '';
    } else {
        alert("E-mail ou senha incorreto.");
    }
}

window.logout = function () {
    localStorage.removeItem('admin_logged_in');
    checkSession();
    alert("Você saiu da conta.");
}

function isAdmin() {
    return localStorage.getItem('admin_logged_in') === 'true';
}

// Admin Protected Actions
window.openAdminModal = function () {
    if (!isAdmin()) {
        alert("Acesso Negado: Você precisa ser admin para acessar esta função.");
        return;
    }

    // Create Modal HTML Dynamically if not exists
    if (!document.getElementById('admin-modal-overlay')) {
        const div = document.createElement('div');
        div.id = 'admin-modal-overlay';
        div.className = 'step-modal-overlay'; // Reuse class
        div.innerHTML = `
            <div class="step-modal-container" style="max-width: 500px;">
                <button class="close-modal-main-btn" onclick="closeAdminModal()"><i class="fa-solid fa-xmark"></i></button>
                <h2 style="color:#fff; margin-bottom:20px;">Upload de Conteúdo</h2>
                
                <div style="display:flex; flex-direction:column; gap:15px;">
                    <input type="text" id="admin-title" placeholder="Título do Mod / Vídeo" style="padding:10px; border-radius:5px; border:none; background:#222; color:#fff;">
                    <input type="text" id="admin-img" placeholder="Link da Imagem / Thumbnail" style="padding:10px; border-radius:5px; border:none; background:#222; color:#fff;">
                    <input type="text" id="admin-link" placeholder="Link de Download" style="padding:10px; border-radius:5px; border:none; background:#222; color:#fff;">
                    
                    <select id="admin-category" style="padding:10px; border-radius:5px; border:none; background:#222; color:#fff;">
                        <option value="sound">Mod de Som</option>
                        <option value="reshade">Reshade / Visual</option>
                        <option value="fps">Citizen</option>
                        <option value="tutorials">Tutoriais</option>
                    </select>

                    <button onclick="saveNewMod()" style="background:#00f3ff; color:#000; font-weight:bold; padding:15px; border:none; border-radius:50px; cursor:pointer;">ADICIONAR AGORA</button>
                </div>
            </div>
        `;
        document.body.appendChild(div);
    }

    document.getElementById('admin-modal-overlay').classList.add('active');
}

window.closeAdminModal = function () {
    const el = document.getElementById('admin-modal-overlay');
    if (el) el.classList.remove('active');
}

window.saveNewMod = function () {
    if (!isAdmin()) return;

    const title = document.getElementById('admin-title').value;
    const img = document.getElementById('admin-img').value;
    const link = document.getElementById('admin-link').value;
    const cat = document.getElementById('admin-category').value;

    if (!title || !img) {
        alert('Por favor preencha Título e Imagem.');
        return;
    }

    const newMod = {
        title: title,
        img: img,
        category: cat,
        type: 'download',
        downloads: '0',
        link: link || '#',
        isCustom: true // Marca como customizado para permitir exclusão
    };

    // Add to top list
    modsData.unshift(newMod);

    // Save to LocalStorage
    localStorage.setItem('portugaModsData', JSON.stringify(modsData));

    alert('Mod Adicionado com Sucesso!');
    closeAdminModal();
    filterTabs('all'); // Refresh grid
}

window.deleteMod = function (title) {
    if (!isAdmin()) {
        alert("Acesso Negado. Apenas o admin pode deletar.");
        return;
    }

    if (confirm(`Tem certeza que deseja excluir "${title}"?`)) {
        modsData = modsData.filter(m => m.title !== title);
        localStorage.setItem('portugaModsData', JSON.stringify(modsData));
        filterTabs('all'); // Refresh grid
        alert("Mod excluído com sucesso!");
    }
}

function initAdminEvents() {
    // Initial check
    checkSession();
}


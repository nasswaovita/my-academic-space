// ==========================================
// 1. KONEKSI SUPABASE & PENYIMPANAN HYBRID
// ==========================================
const SUPABASE_URL = 'https://cjnneqbktzddanjwsgujq.supabase.co';
const SUPABASE_KEY = 'sb_publishable_TN4buuITwZugC8qF4pNpXg_EzYunvPw';
const db = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const LOCAL_MATKUL_KEY = "nasswa_academic_matkul_v1";
const LOCAL_ARCHIVE_KEY = "nasswa_academic_archive_backup_v1";
const LOCAL_PROJECT_KEY = "nasswa_academic_projects_backup_v1";

let MATKUL_LIST = [];
let ARCHIVE_CACHE = [];
let PROJECTS_CACHE = [];
let PENDING_UPLOAD_TASK_ID = null;

// ==========================================
// 2. DATA BAWAAN MATA KULIAH, TUGAS, MATERI & PROJECT
// ==========================================
const DEFAULT_MATKUL = [
    { slug: "manajemen-proyek-ti", nama: "Manajemen Proyek TI", hari: "Senin", waktu: "07.30–10.00", ruang: "D 406", icon: "📋", color_class: "pink-card" },
    { slug: "pemrograman-platform", nama: "Pemrograman Berbasis Platform", hari: "Senin", waktu: "10.00–12.30", ruang: "D 406", icon: "💻", color_class: "lavender-card" },
    { slug: "interaksi-manusia-komputer", nama: "Interaksi Manusia & Komputer", hari: "Fleksibel", waktu: "Menyesuaikan", ruang: "Ruang Kuliah", icon: "🖱️", color_class: "cream-card" },
    { slug: "analisis-design-pl", nama: "Analisis dan Design PL", hari: "Senin", waktu: "13.00–15.30", ruang: "D 406", icon: "🧩", color_class: "pink-card" },
    { slug: "tata-tulis-ilmiah", nama: "Tata Tulis Ilmiah", hari: "Selasa", waktu: "Mulai 09.10", ruang: "D 406", icon: "📖", color_class: "lavender-card" },
    { slug: "teknologi-ar-vr", nama: "Teknologi AR/VR", hari: "Selasa", waktu: "13.00–15.30", ruang: "D 406", icon: "🥽", color_class: "cream-card" },
    { slug: "ai-computing-platform", nama: "AI Computing Platform", hari: "Rabu", waktu: "18.00–22.00", ruang: "D 303", icon: "🤖", color_class: "pink-card" },
    { slug: "aik-4", nama: "AIK 4", hari: "Kamis", waktu: "10.00–11.40", ruang: "D 405", icon: "🌸", color_class: "lavender-card" }
];

const DATA_BAWAAN_DEFAULT = [
    {
        id: "default-tugas-1",
        course_slug: "pemrograman-platform",
        course_name: "Pemrograman Berbasis Platform",
        type: "tugas",
        title: "Cetak Biru Inklusivitas Digital (Kelompok 2)",
        deadline: "2026-11-20",
        completed: true,
        note: "Presentasi UX, Aksesibilitas & Design System · Sudah dikumpulkan",
        link_url: "",
        file_name: "",
        file_url: "",
        created_at: "2026-11-16T08:00:00Z",
        isDefault: true
    },
    {
        id: "default-tugas-2",
        course_slug: "analisis-design-pl",
        course_name: "Analisis dan Design PL",
        type: "tugas",
        title: "Dokumen StockMate (Extreme Programming)",
        deadline: "2026-11-22",
        completed: true,
        note: "Quiz Assignment · Sudah dikumpulkan",
        link_url: "",
        file_name: "Jawaban_Quiz_StockMate_Nasswa_Ovita_FINAL (1).pdf",
        file_url: "Jawaban_Quiz_StockMate_Nasswa_Ovita_FINAL%20(1).pdf",
        created_at: "2026-11-16T08:00:00Z",
        isDefault: true
    },
    {
        id: "default-tugas-3",
        course_slug: "interaksi-manusia-komputer",
        course_name: "Interaksi Manusia & Komputer",
        type: "tugas",
        title: "Analisis Error Prevention E-Commerce (Shopee)",
        deadline: "2026-11-24",
        completed: false,
        note: "Evaluasi heuristik Nielsen & Ben Shneiderman",
        link_url: "",
        file_name: "",
        file_url: "",
        created_at: "2026-11-16T08:00:00Z",
        isDefault: true
    },
    {
        id: "default-materi-1",
        course_slug: "teknologi-ar-vr",
        course_name: "Teknologi AR/VR",
        type: "materi",
        title: "Studi Kasus Ossom VR (Simulasi Medis vs Militer)",
        deadline: null,
        completed: false,
        note: "Referensi reliabilitas & keamanan aplikasi XR",
        link_url: "",
        file_name: "",
        file_url: "",
        created_at: "2026-11-16T08:00:00Z",
        isDefault: true
    }
];

const DEFAULT_PROJECTS = [
    {
        id: "proj-academic-space",
        course_slug: "pemrograman-platform",
        course_name: "Pemrograman Berbasis Platform",
        title: "My Academic Space",
        status: "In Progress",
        tech: "HTML5, CSS3, JavaScript, Supabase",
        link_url: "https://github.com/nasswaovita/my-academic-space",
        file_name: "",
        file_url: "",
        description: "Website pengelolaan arsip perkuliahan, materi, jadwal, dan pengingat deadline Semester 5 dengan tema editorial Girly Polka.",
        isDefault: true
    },
    {
        id: "proj-stockmate",
        course_slug: "analisis-design-pl",
        course_name: "Analisis dan Design PL",
        title: "StockMate POS & Inventory",
        status: "In Progress",
        tech: "Web App, Inventory, POS",
        link_url: "",
        file_name: "",
        file_url: "",
        description: "Sistem manajemen inventaris dan Point of Sale (POS) berbasis web menggunakan metode Extreme Programming.",
        isDefault: true
    },
    {
        id: "proj-klik-cart",
        course_slug: "interaksi-manusia-komputer",
        course_name: "Interaksi Manusia & Komputer",
        title: "Klik Cart E-Commerce",
        status: "In Progress",
        tech: "E-Commerce, UI/UX",
        link_url: "",
        file_name: "",
        file_url: "",
        description: "Aplikasi katalog belanja online dengan validasi varian produk dan pencegahan error checkout berbasis prinsip heuristik UX.",
        isDefault: true
    }
];

// ==========================================
// 3. HELPER STORAGE LOKAL & FORMAT
// ==========================================
function getLocalBackup(key) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function saveLocalBackup(key, list) {
    try {
        localStorage.setItem(key, JSON.stringify(list));
    } catch (e) {
        console.warn("Penyimpanan lokal penuh untuk file besar.");
    }
}

function getDeadlineInfo(deadlineStr, isCompleted) {
    if (isCompleted) return { text: "Selesai ✓", cls: "badge-done", diffDays: 9999 };
    if (!deadlineStr) return { text: "Tanpa Deadline", cls: "badge-normal", diffDays: 999 };

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(deadlineStr + "T00:00:00");
    const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
    const formatted = target.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

    if (diffDays < 0) return { text: `Terlewat (${formatted})`, cls: "badge-urgent", diffDays };
    if (diffDays === 0) return { text: `Hari Ini! (${formatted})`, cls: "badge-urgent", diffDays };
    if (diffDays === 1) return { text: `Besok (${formatted})`, cls: "badge-urgent", diffDays };
    if (diffDays <= 3) return { text: `${diffDays} hari lagi (${formatted})`, cls: "badge-soon", diffDays };
    return { text: formatted, cls: "badge-normal", diffDays };
}

function sortTasksByUrgency(tasks) {
    return [...tasks].sort((a, b) => {
        const compA = a.completed ? 1 : 0;
        const compB = b.completed ? 1 : 0;
        if (compA !== compB) return compA - compB;
        return getDeadlineInfo(a.deadline, a.completed).diffDays - getDeadlineInfo(b.deadline, b.completed).diffDays;
    });
}

function escapeHTML(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function formatUploadDate(isoDate) {
    if (!isoDate) return "Baru saja";
    return new Date(isoDate).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function fileToBase64(file) {
    return new Promise((resolve) => {
        if (!file || file.size > 4 * 1024 * 1024) {
            resolve("");
            return;
        }
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve("");
        reader.readAsDataURL(file);
    });
}

async function uploadFileHelper(file, folderPrefix) {
    let fileUrl = "";
    let uploadedCloud = false;

    if (db && file) {
        try {
            const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
            const filePath = `${folderPrefix}/${Date.now()}_${safeName}`;
            const { error } = await db.storage.from('berkas-akademik').upload(filePath, file);
            if (!error) {
                const { data } = db.storage.from('berkas-akademik').getPublicUrl(filePath);
                fileUrl = data.publicUrl;
                uploadedCloud = true;
            }
        } catch (e) {}
    }

    if (!uploadedCloud && file) {
        fileUrl = await fileToBase64(file);
    }

    return fileUrl;
}

// ==========================================
// 4. MANAJEMEN MATA KULIAH
// ==========================================
async function fetchMataKuliah() {
    const localMatkul = getLocalBackup(LOCAL_MATKUL_KEY);
    let remoteMatkul = [];

    if (db) {
        try {
            const { data, error } = await db.from('mata_kuliah').select('*').order('created_at', { ascending: true });
            if (!error && Array.isArray(data)) remoteMatkul = data;
        } catch (e) {}
    }

    const map = new Map();
    [...DEFAULT_MATKUL, ...remoteMatkul, ...localMatkul].forEach(mk => {
        map.set(mk.slug, mk);
    });
    MATKUL_LIST = Array.from(map.values());

    renderMatkulCardsAndSelect();
    initCoursePageHeader();
}

function renderMatkulCardsAndSelect() {
    const grid = document.getElementById("index-matkul-grid");
    if (grid) {
        grid.innerHTML = MATKUL_LIST.map(mk => {
            const tugasAktif = ARCHIVE_CACHE.filter(i => i.course_slug === mk.slug && i.type === "tugas" && !i.completed).length;
            const tugasSelesai = ARCHIVE_CACHE.filter(i => i.course_slug === mk.slug && i.type === "tugas" && i.completed).length;
            const jumlahMateri = ARCHIVE_CACHE.filter(i => i.course_slug === mk.slug && i.type === "materi").length;
            return `
                <a href="mata-kuliah.html?id=${encodeURIComponent(mk.slug)}" class="dashboard-card ${escapeHTML(mk.color_class || 'pink-card')}">
                    <span class="card-icon">${escapeHTML(mk.icon || '📘')}</span>
                    <h3>${escapeHTML(mk.nama)}</h3>
                    <p>${escapeHTML(mk.hari)} · ${escapeHTML(mk.waktu)} · ${escapeHTML(mk.ruang)}</p>
                    <div style="display:flex; gap:6px; flex-wrap:wrap; margin: 8px 0;">
                        <span class="badge-pill badge-normal">⏳ ${tugasAktif} Aktif</span>
                        <span class="badge-pill badge-done">✓ ${tugasSelesai} Terkumpul</span>
                        <span class="badge-pill badge-course">📚 ${jumlahMateri} Materi</span>
                    </div>
                    <span class="card-link">Buka Ruang Kelas →</span>
                </a>
            `;
        }).join("");
    }

    // Populate semua dropdown pilihan mata kuliah (Catat Tugas & Project System)
    ["quick-matkul", "proj-matkul"].forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            const currentVal = select.value;
            select.innerHTML = MATKUL_LIST.map(mk =>
                `<option value="${escapeHTML(mk.slug)}">${escapeHTML(mk.nama)}</option>`
            ).join("");
            if (currentVal) select.value = currentVal;
        }
    });
}

async function tambahMataKuliahBaru({ nama, hari, waktu, ruang }) {
    const cleanNama = nama.trim();
    if (!cleanNama) return;

    const slug = cleanNama.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString().slice(-3);
    const colors = ["pink-card", "lavender-card", "cream-card"];
    const icons = ["📘", "🌷", "✨", "💻", "📖", "🎀"];
    const newMatkul = {
        slug,
        nama: cleanNama,
        hari: hari.trim() || "Menyesuaikan",
        waktu: waktu.trim() || "Menyesuaikan",
        ruang: ruang.trim() || "Ruang Kuliah",
        icon: icons[MATKUL_LIST.length % icons.length],
        color_class: colors[MATKUL_LIST.length % colors.length]
    };

    let savedCloud = false;
    if (db) {
        try {
            const { error } = await db.from('mata_kuliah').insert([newMatkul]);
            if (!error) savedCloud = true;
        } catch (e) {}
    }

    if (!savedCloud) {
        const localMk = getLocalBackup(LOCAL_MATKUL_KEY);
        localMk.push(newMatkul);
        saveLocalBackup(LOCAL_MATKUL_KEY, localMk);
    }

    alert(`Folder mata kuliah "${cleanNama}" berhasil ditambahkan ♡`);
    await fetchMataKuliah();
}

function initCoursePageHeader() {
    const titleEl = document.getElementById("course-title");
    if (!titleEl) return;

    const params = new URLSearchParams(window.location.search);
    const courseId = params.get("id") || (MATKUL_LIST[0] && MATKUL_LIST[0].slug) || "manajemen-proyek-ti";
    const info = MATKUL_LIST.find(m => m.slug === courseId) || MATKUL_LIST[0];

    if (!info) return;

    document.body.setAttribute("data-course-id", info.slug);
    document.body.setAttribute("data-course-name", info.nama);
    document.title = `${info.nama} | Akademik Nasswa`;

    titleEl.textContent = info.nama;
    document.getElementById("course-day").textContent = info.hari;
    document.getElementById("course-time").textContent = info.waktu;
    document.getElementById("course-room").textContent = info.ruang;
}

// ==========================================
// 5. OPERASI TUGAS, MATERI & PENGUMPULAN FILE
// ==========================================
async function fetchArchiveData() {
    const localItems = getLocalBackup(LOCAL_ARCHIVE_KEY);
    let remoteItems = [];

    if (db) {
        try {
            const { data, error } = await db
                .from('materi_tugas')
                .select('*')
                .order('created_at', { ascending: false });
            if (!error && Array.isArray(data)) {
                remoteItems = data;
            }
        } catch (e) {}
    }

    ARCHIVE_CACHE = [...localItems, ...remoteItems, ...DATA_BAWAAN_DEFAULT];
    renderMatkulCardsAndSelect();
    populateTaskCollectionDropdown();
    renderAllSections();
}

// Mengisi Dropdown "Form Pengumpulan Tugas" dengan tugas-tugas yang BELUM selesai
function populateTaskCollectionDropdown() {
    const select = document.getElementById("collect-task-select");
    const submitBtn = document.getElementById("collect-submit-btn");
    if (!select) return;

    const activeTasks = sortTasksByUrgency(ARCHIVE_CACHE.filter(i => i.type === "tugas" && !i.completed));
    if (activeTasks.length === 0) {
        select.innerHTML = `<option value="">🎉 Semua tugas sudah dikumpulkan!</option>`;
        if (submitBtn) submitBtn.disabled = true;
    } else {
        select.innerHTML = activeTasks.map(t => {
            const dl = t.deadline ? ` (Deadline: ${t.deadline})` : "";
            return `<option value="${escapeHTML(t.id)}">[${escapeHTML(t.course_name)}] ${escapeHTML(t.title)}${dl}</option>`;
        }).join("");
        if (submitBtn) submitBtn.disabled = false;
    }
}

async function tambahItemAkademik({ courseId, courseName, type, title, deadline, note, linkUrl, fileInput }) {
    const cleanTitle = (title || "").trim();
    if (!cleanTitle) return;

    const file = (fileInput && fileInput.files && fileInput.files[0]) ? fileInput.files[0] : null;
    const uploadedFileName = file ? file.name : "";
    const uploadedFileUrl = file ? await uploadFileHelper(file, `${courseId}/${type}`) : "";

    let savedToCloud = false;
    if (db) {
        try {
            const { error } = await db.from('materi_tugas').insert([{
                course_slug: courseId,
                course_name: courseName,
                type: type,
                title: cleanTitle,
                deadline: (type === "tugas" && deadline) ? deadline : null,
                completed: false,
                note: (note || "").trim(),
                link_url: (linkUrl || "").trim(),
                file_name: uploadedFileName,
                file_url: uploadedFileUrl
            }]);
            if (!error) savedToCloud = true;
        } catch (e) {}
    }

    if (!savedToCloud) {
        const localList = getLocalBackup(LOCAL_ARCHIVE_KEY);
        localList.unshift({
            id: "local-" + Date.now(),
            course_slug: courseId,
            course_name: courseName,
            type: type,
            title: cleanTitle,
            deadline: (type === "tugas" && deadline) ? deadline : null,
            completed: false,
            note: (note || "").trim(),
            link_url: (linkUrl || "").trim(),
            file_name: uploadedFileName,
            file_url: uploadedFileUrl,
            created_at: new Date().toISOString(),
            isLocalOnly: true
        });
        saveLocalBackup(LOCAL_ARCHIVE_KEY, localList);
    }

    const pesan = type === "tugas"
        ? `Tugas "${cleanTitle}" dicatat ke daftar tugas aktif ${courseName} ♡`
        : `Materi "${cleanTitle}" tersimpan ke folder ${courseName} ♡`;
    alert(pesan);
    await fetchArchiveData();
}

// Proses Pengumpulan File Tugas -> OTOMATIS TERCENTANG & PINDAH KE RUANG KELAS
async function submitTaskFileAndComplete(taskId, file, extraNote = "") {
    if (!taskId || !file) return;
    const item = ARCHIVE_CACHE.find(i => i.id === taskId);
    if (!item) return;

    const fileUrl = await uploadFileHelper(file, `${item.course_slug}/tugas`);
    const fileName = file.name;
    const updatedNote = extraNote.trim()
        ? (item.note ? `${item.note} · ${extraNote.trim()}` : extraNote.trim())
        : item.note;

    item.file_name = fileName;
    item.file_url = fileUrl;
    item.note = updatedNote;
    item.completed = true;

    renderAllSections();
    renderMatkulCardsAndSelect();
    populateTaskCollectionDropdown();

    if (item.isLocalOnly) {
        const localList = getLocalBackup(LOCAL_ARCHIVE_KEY);
        const idx = localList.findIndex(i => i.id === taskId);
        if (idx !== -1) {
            localList[idx].file_name = fileName;
            localList[idx].file_url = fileUrl;
            localList[idx].note = updatedNote;
            localList[idx].completed = true;
            saveLocalBackup(LOCAL_ARCHIVE_KEY, localList);
        }
    } else if (!item.isDefault && db) {
        try {
            await db.from('materi_tugas').update({
                file_name: fileName,
                file_url: fileUrl,
                note: updatedNote,
                completed: true
            }).eq('id', taskId);
        } catch (e) {}
    }

    alert(`Tugas "${item.title}" berhasil dikumpulkan & otomatis masuk ke Ruang Kelas ${item.course_name} ✓`);
    await fetchArchiveData();
}

function triggerUploadForTask(taskId) {
    PENDING_UPLOAD_TASK_ID = taskId;
    const uploader = document.getElementById("hidden-task-uploader");
    if (uploader) {
        uploader.value = "";
        uploader.click();
    }
}

async function toggleTaskComplete(id, isDefault = false, isLocalOnly = false) {
    const item = ARCHIVE_CACHE.find(i => i.id === id);
    if (!item) return;

    const newStatus = !item.completed;
    item.completed = newStatus;
    renderAllSections();
    renderMatkulCardsAndSelect();
    populateTaskCollectionDropdown();

    if (isLocalOnly) {
        const localList = getLocalBackup(LOCAL_ARCHIVE_KEY);
        const idx = localList.findIndex(i => i.id === id);
        if (idx !== -1) {
            localList[idx].completed = newStatus;
            saveLocalBackup(LOCAL_ARCHIVE_KEY, localList);
        }
    } else if (!isDefault && db) {
        try {
            await db.from('materi_tugas').update({ completed: newStatus }).eq('id', id);
        } catch (e) {}
    }
}

async function hapusItemAkademik(id, isDefault = false, isLocalOnly = false) {
    if (!confirm("Hapus item ini dari folder arsip?")) return;

    if (isDefault) {
        ARCHIVE_CACHE = ARCHIVE_CACHE.filter(item => item.id !== id);
        renderAllSections();
        renderMatkulCardsAndSelect();
        populateTaskCollectionDropdown();
        return;
    }

    if (isLocalOnly) {
        const updated = getLocalBackup(LOCAL_ARCHIVE_KEY).filter(item => item.id !== id);
        saveLocalBackup(LOCAL_ARCHIVE_KEY, updated);
    } else if (db) {
        try {
            await db.from('materi_tugas').delete().eq('id', id);
        } catch (e) {}
    }

    await fetchArchiveData();
}

// ==========================================
// 6. OPERASI CATATAN & PROJECT SYSTEM (TERHUBUNG KE RUANG KELAS)
// ==========================================
async function initCourseNotes(courseId) {
    const noteArea = document.getElementById("course-note");
    const saveButton = document.getElementById("save-note");
    const saveStatus = document.getElementById("save-status");
    if (!noteArea || !saveButton) return;

    noteArea.value = localStorage.getItem("catatan-" + courseId) || "";

    if (db) {
        try {
            const { data } = await db.from('catatan_matkul').select('isi_catatan').eq('course_slug', courseId).maybeSingle();
            if (data && data.isi_catatan !== null) noteArea.value = data.isi_catatan;
        } catch (e) {}
    }

    saveButton.addEventListener("click", async () => {
        localStorage.setItem("catatan-" + courseId, noteArea.value);
        saveStatus.textContent = "Catatan berhasil disimpan ♡";
        if (db) {
            try {
                await db.from('catatan_matkul').upsert({
                    course_slug: courseId,
                    isi_catatan: noteArea.value,
                    updated_at: new Date().toISOString()
                });
            } catch (e) {}
        }
    });
}

async function fetchProjectsData() {
    const localProjects = getLocalBackup(LOCAL_PROJECT_KEY);
    let remoteProjects = [];

    if (db) {
        try {
            const { data, error } = await db.from('projects').select('*').order('created_at', { ascending: false });
            if (!error && Array.isArray(data)) remoteProjects = data;
        } catch (e) {}
    }

    PROJECTS_CACHE = [...localProjects, ...remoteProjects, ...DEFAULT_PROJECTS];
    renderProjects();
    renderCoursePageProjects();
}

function buildProjectCardsHTML(list, showCourseBadge = true) {
    if (list.length === 0) {
        return `<div class="empty-state"><span class="empty-icon">💻</span><p>Belum ada project system tersimpan.</p></div>`;
    }

    return `<div class="dashboard-grid" style="margin-top: 14px; margin-bottom: 0;">` + list.map(proj => {
        const badgeColor = proj.status === "Completed" ? "badge-done" : proj.status === "Planning" ? "badge-soon" : "badge-normal";
        const tags = (proj.tech || "").split(",").map(t => t.trim()).filter(Boolean);
        const tagsHTML = tags.map(t => `<span class="badge-pill badge-course">#${escapeHTML(t)}</span>`).join(" ");

        return `
            <div class="dashboard-card cream-card" style="display:flex; flex-direction:column; justify-content:space-between;">
                <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
                        <span class="badge-pill ${badgeColor}">${escapeHTML(proj.status)}</span>
                        <button type="button" class="btn-mini btn-delete" onclick="hapusProject('${proj.id}', ${!!proj.isDefault}, ${!!proj.isLocalOnly})">Hapus</button>
                    </div>
                    ${showCourseBadge && proj.course_name ? `<div style="margin-bottom:6px;"><span class="badge-pill badge-course">📁 ${escapeHTML(proj.course_name)}</span></div>` : ""}
                    <h3 style="margin-bottom:8px;">${escapeHTML(proj.title)}</h3>
                    <p style="margin-bottom:12px;">${escapeHTML(proj.description)}</p>
                    <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:12px;">${tagsHTML}</div>
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:6px;">
                    ${proj.file_url && proj.file_name ? `<a href="${escapeHTML(proj.file_url)}" download="${escapeHTML(proj.file_name)}" target="_blank" rel="noopener noreferrer" class="btn-mini" style="background:#e8f8ee; border-color:#7bc699;">📄 ${escapeHTML(proj.file_name)}</a>` : ""}
                    ${proj.link_url ? `<a href="${escapeHTML(proj.link_url)}" target="_blank" rel="noopener noreferrer" class="btn-mini">🔗 Buka Project →</a>` : (!proj.file_name ? `<span style="font-size:12px; color:#8d7f86;">Belum ada file/tautan</span>` : "")}
                </div>
            </div>
        `;
    }).join("") + `</div>`;
}

function renderProjects() {
    const container = document.getElementById("index-project-list");
    if (!container) return;
    container.innerHTML = buildProjectCardsHTML(PROJECTS_CACHE, true);
}

function renderCoursePageProjects() {
    const container = document.getElementById("course-project-list");
    const courseId = document.body.getAttribute("data-course-id");
    if (!container || !courseId) return;

    const filtered = PROJECTS_CACHE.filter(p => p.course_slug === courseId);
    container.innerHTML = buildProjectCardsHTML(filtered, false);
}

async function hapusProject(id, isDefault = false, isLocalOnly = false) {
    if (!confirm("Hapus project ini?")) return;
    if (isDefault) {
        PROJECTS_CACHE = PROJECTS_CACHE.filter(p => p.id !== id);
        renderProjects();
        renderCoursePageProjects();
        return;
    }
    if (isLocalOnly) {
        saveLocalBackup(LOCAL_PROJECT_KEY, getLocalBackup(LOCAL_PROJECT_KEY).filter(p => p.id !== id));
    } else if (db) {
        try { await db.from('projects').delete().eq('id', id); } catch (e) {}
    }
    await fetchProjectsData();
}

// ==========================================
// 7. RENDER TAMPILAN BERANDA & RUANG KELAS
// ==========================================
function renderDeadlineBanner(containerId, filterCourseId = null) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let tasks = ARCHIVE_CACHE.filter(item => item.type === "tugas" && !item.completed);
    if (filterCourseId) tasks = tasks.filter(item => item.course_slug === filterCourseId);

    const urgentTasks = sortTasksByUrgency(tasks).filter(t => t.deadline && getDeadlineInfo(t.deadline, false).diffDays <= 3);
    if (urgentTasks.length === 0) {
        container.innerHTML = "";
        return;
    }

    const listText = urgentTasks.map(t => {
        const info = getDeadlineInfo(t.deadline, false);
        return `<strong>${escapeHTML(t.title)}</strong> (${escapeHTML(t.course_name)} · <em>${info.text}</em>)`;
    }).join(" &nbsp;•&nbsp; ");

    container.innerHTML = `
        <div class="deadline-banner" role="status">
            <span class="bell-icon">🔔</span>
            <div>
                <div class="banner-title">Pengingat Deadline Terdekat (${urgentTasks.length} Tugas Belum Selesai)</div>
                <div class="banner-desc">${listText}</div>
            </div>
        </div>
    `;
}

function renderArchiveItemHTML(item, showCourseBadge = false) {
    const isTugas = item.type === "tugas";
    const deadlineInfo = isTugas ? getDeadlineInfo(item.deadline, item.completed) : null;
    const isDef = !!item.isDefault;
    const isLoc = !!item.isLocalOnly;

    let actionButtons = "";
    if (item.link_url) {
        actionButtons += `<a href="${escapeHTML(item.link_url)}" target="_blank" rel="noopener noreferrer" class="btn-mini">🔗 Buka Link</a>`;
    }

    if (item.file_url && item.file_name) {
        actionButtons += `<a href="${escapeHTML(item.file_url)}" download="${escapeHTML(item.file_name)}" target="_blank" rel="noopener noreferrer" class="btn-mini" style="background:#e8f8ee; border-color:#7bc699;">📄 ${escapeHTML(item.file_name)}</a>`;
        if (isTugas) {
            actionButtons += `<button type="button" class="btn-mini" onclick="triggerUploadForTask('${item.id}')">Ganti File</button>`;
        }
    } else if (item.file_name) {
        actionButtons += `<span class="btn-mini" style="cursor:default;">📎 ${escapeHTML(item.file_name)}</span>`;
    } else if (isTugas && !item.completed) {
        actionButtons += `<button type="button" class="btn-mini" style="background:#ffe4ef; font-weight:600;" onclick="triggerUploadForTask('${item.id}')">📎 Upload File</button>`;
    }

    actionButtons += `<button type="button" class="btn-mini btn-delete" onclick="hapusItemAkademik('${item.id}', ${isDef}, ${isLoc})">Hapus</button>`;

    const checkboxHTML = isTugas
        ? `<input type="checkbox" class="task-checkbox" title="Centang selesai manual" ${item.completed ? "checked" : ""} onchange="toggleTaskComplete('${item.id}', ${isDef}, ${isLoc})">`
        : `<span style="font-size:18px; line-height:1;">📄</span>`;

    return `
        <div class="archive-item ${item.completed ? "is-done" : ""}">
            <div class="archive-left">
                ${checkboxHTML}
                <div>
                    <div class="archive-title">${escapeHTML(item.title)}</div>
                    <div class="archive-meta">
                        ${showCourseBadge ? `<span class="badge-pill badge-course">${escapeHTML(item.course_name)}</span>` : ""}
                        ${isTugas ? `<span class="badge-pill ${deadlineInfo.cls}">⏰ ${deadlineInfo.text}</span>` : `<span class="badge-pill badge-normal">📅 Diunggah ${formatUploadDate(item.created_at)}</span>`}
                        ${item.note ? `<span>· ${escapeHTML(item.note)}</span>` : ""}
                    </div>
                </div>
            </div>
            <div class="archive-actions">${actionButtons}</div>
        </div>
    `;
}

// DI BERANDA: Hanya menampilkan folder mata kuliah yang sedang punya tugas aktif (belum selesai)
function renderHomeActiveTaskFolders() {
    const container = document.getElementById("index-tugas-folders");
    if (!container) return;

    const activeTasks = ARCHIVE_CACHE.filter(i => i.type === "tugas" && !i.completed);
    if (activeTasks.length === 0) {
        container.innerHTML = `<div class="empty-state" style="margin-top:16px;"><span class="empty-icon">🎉</span><p>Tidak ada tugas aktif! Semua tugas sudah dikumpulkan ke Ruang Kelas.</p></div>`;
        return;
    }

    const grouped = {};
    activeTasks.forEach(item => {
        if (!grouped[item.course_slug]) {
            grouped[item.course_slug] = { name: item.course_name, items: [] };
        }
        grouped[item.course_slug].items.push(item);
    });

    container.innerHTML = Object.entries(grouped).map(([cId, group]) => {
        const sortedItems = sortTasksByUrgency(group.items);
        return `
            <div class="folder-group" style="margin-top: 18px;">
                <div class="folder-header">
                    <span class="folder-name">📁 ${escapeHTML(group.name)} <small style="font-weight:500; opacity:0.8;">(${sortedItems.length} Tugas Aktif)</small></span>
                    <a href="mata-kuliah.html?id=${encodeURIComponent(cId)}" class="btn-mini">Buka Ruang Kelas →</a>
                </div>
                <div class="archive-list">
                    ${sortedItems.map(item => renderArchiveItemHTML(item, false)).join("")}
                </div>
            </div>
        `;
    }).join("");
}

function renderHomeMateriFolders() {
    const container = document.getElementById("index-materi-folders");
    if (!container) return;

    const materiItems = ARCHIVE_CACHE.filter(i => i.type === "materi");
    if (materiItems.length === 0) {
        container.innerHTML = `<div class="empty-state" style="margin-top:16px;"><span class="empty-icon">🌷</span><p>Belum ada materi tersimpan.</p></div>`;
        return;
    }

    const grouped = {};
    materiItems.forEach(item => {
        if (!grouped[item.course_slug]) {
            grouped[item.course_slug] = { name: item.course_name, items: [] };
        }
        grouped[item.course_slug].items.push(item);
    });

    container.innerHTML = Object.entries(grouped).map(([cId, group]) => `
        <div class="folder-group" style="margin-top: 18px;">
            <div class="folder-header">
                <span class="folder-name">📁 ${escapeHTML(group.name)} <small style="font-weight:500; opacity:0.8;">(${group.items.length} Materi)</small></span>
                <a href="mata-kuliah.html?id=${encodeURIComponent(cId)}" class="btn-mini">Buka Ruang Kelas →</a>
            </div>
            <div class="archive-list">
                ${group.items.map(item => renderArchiveItemHTML(item, false)).join("")}
            </div>
        </div>
    `).join("");
}

// DI RUANG KELAS (mata-kuliah.html): Memisahkan Tugas Belum Dikumpulkan vs Arsip Tugas Sudah Dikumpulkan
function renderCoursePageFolders() {
    const courseId = document.body.getAttribute("data-course-id");
    if (!courseId) return;

    renderDeadlineBanner("deadline-notify-box", courseId);
    const allData = ARCHIVE_CACHE.filter(item => item.course_slug === courseId);
    const aktifEl = document.getElementById("tugas-aktif-list");
    const selesaiEl = document.getElementById("tugas-selesai-list");
    const materiEl = document.getElementById("materi-list");

    if (aktifEl) {
        const aktifItems = sortTasksByUrgency(allData.filter(i => i.type === "tugas" && !i.completed));
        aktifEl.innerHTML = aktifItems.length === 0
            ? `<div class="empty-state"><span class="empty-icon">✨</span><p>Tidak ada tugas yang belum dikumpulkan di mata kuliah ini.</p></div>`
            : `<div class="archive-list">${aktifItems.map(item => renderArchiveItemHTML(item, false)).join("")}</div>`;
    }

    if (selesaiEl) {
        const selesaiItems = allData.filter(i => i.type === "tugas" && i.completed);
        selesaiEl.innerHTML = selesaiItems.length === 0
            ? `<div class="empty-state"><span class="empty-icon">📂</span><p>Belum ada arsip tugas yang dikumpulkan.</p></div>`
            : `<div class="archive-list">${selesaiItems.map(item => renderArchiveItemHTML(item, false)).join("")}</div>`;
    }

    if (materiEl) {
        const materiItems = allData.filter(i => i.type === "materi");
        materiEl.innerHTML = materiItems.length === 0
            ? `<div class="empty-state"><span class="empty-icon">📚</span><p>Belum ada materi di mata kuliah ini.</p></div>`
            : `<div class="archive-list" style="margin-top:16px;">${materiItems.map(item => renderArchiveItemHTML(item, false)).join("")}</div>`;
    }
}

function renderAllSections() {
    renderDeadlineBanner("deadline-notify-box", null);
    renderHomeActiveTaskFolders();
    renderHomeMateriFolders();
    renderCoursePageFolders();
    renderCoursePageProjects();
}

// ==========================================
// 8. INISIALISASI EVENT & FORM
// ==========================================
document.addEventListener("DOMContentLoaded", async () => {
    await fetchMataKuliah();
    await fetchArchiveData();
    await fetchProjectsData();

    const currentCourseId = document.body.getAttribute("data-course-id");
    if (currentCourseId) {
        await initCourseNotes(currentCourseId);
    }

    // Listener upload langsung dari tombol kartu tugas
    const hiddenUploader = document.getElementById("hidden-task-uploader");
    if (hiddenUploader) {
        hiddenUploader.addEventListener("change", async (e) => {
            if (e.target.files && e.target.files[0] && PENDING_UPLOAD_TASK_ID) {
                const tId = PENDING_UPLOAD_TASK_ID;
                PENDING_UPLOAD_TASK_ID = null;
                await submitTaskFileAndComplete(tId, e.target.files[0]);
            }
        });
    }

    // Form Tambah Mata Kuliah Baru
    const toggleMatkulBtn = document.getElementById("toggle-matkul-form");
    const cancelMatkulBtn = document.getElementById("cancel-matkul-form");
    const addMatkulForm = document.getElementById("add-matkul-form");

    if (toggleMatkulBtn && addMatkulForm) {
        toggleMatkulBtn.addEventListener("click", () => {
            addMatkulForm.style.display = addMatkulForm.style.display === "none" ? "block" : "none";
        });
    }
    if (cancelMatkulBtn && addMatkulForm) {
        cancelMatkulBtn.addEventListener("click", () => {
            addMatkulForm.style.display = "none";
            addMatkulForm.reset();
        });
    }
    if (addMatkulForm) {
        addMatkulForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            await tambahMataKuliahBaru({
                nama: document.getElementById("mk-nama").value,
                hari: document.getElementById("mk-hari").value,
                waktu: document.getElementById("mk-waktu").value,
                ruang: document.getElementById("mk-ruang").value
            });
            addMatkulForm.reset();
            addMatkulForm.style.display = "none";
        });
    }

    // Form Tahap 1: Catat Tugas / Simpan Materi di Beranda
    const quickForm = document.getElementById("quick-submit-form");
    if (quickForm) {
        const kategoriSelect = document.getElementById("quick-kategori");
        const deadlineGroup = document.getElementById("deadline-group");
        const fileGroup = document.getElementById("file-group");
        const submitBtn = document.getElementById("quick-submit-btn");

        kategoriSelect.addEventListener("change", () => {
            const isTugas = kategoriSelect.value === "tugas";
            deadlineGroup.style.display = isTugas ? "flex" : "none";
            fileGroup.style.display = isTugas ? "none" : "flex";
            submitBtn.textContent = isTugas ? "+ Catat ke Daftar Tugas ♡" : "+ Simpan ke Folder Materi ♡";
        });

        quickForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            submitBtn.disabled = true;
            submitBtn.textContent = "Menyimpan...";

            const courseSelect = document.getElementById("quick-matkul");
            await tambahItemAkademik({
                courseId: courseSelect.value,
                courseName: courseSelect.options[courseSelect.selectedIndex].text,
                type: kategoriSelect.value,
                title: document.getElementById("quick-judul").value,
                deadline: document.getElementById("quick-deadline").value,
                note: document.getElementById("quick-catatan").value,
                linkUrl: document.getElementById("quick-link").value,
                fileInput: document.getElementById("quick-file")
            });

            quickForm.reset();
            deadlineGroup.style.display = "flex";
            fileGroup.style.display = "none";
            submitBtn.disabled = false;
            submitBtn.textContent = "+ Catat ke Daftar Tugas ♡";
        });
    }

    // Form Tahap 2: Pengumpulan Tugas (Upload File -> Auto Centang & Masuk Ruang Kelas)
    const collectForm = document.getElementById("task-collection-form");
    if (collectForm) {
        collectForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const taskId = document.getElementById("collect-task-select").value;
            const fileInput = document.getElementById("collect-task-file");
            const noteInput = document.getElementById("collect-task-note").value;
            const btn = document.getElementById("collect-submit-btn");

            if (!taskId) {
                alert("Tidak ada tugas aktif yang dipilih.");
                return;
            }
            if (!fileInput.files || !fileInput.files[0]) {
                alert("Pilih file tugas terlebih dahulu.");
                return;
            }

            btn.disabled = true;
            btn.textContent = "Mengunggah berkas...";
            await submitTaskFileAndComplete(taskId, fileInput.files[0], noteInput);
            collectForm.reset();
            btn.disabled = false;
            btn.textContent = "✓ Kumpulkan & Tandai Selesai ♡";
        });
    }

    // Form Catat Tugas di Ruang Kelas (mata-kuliah.html)
    const courseTaskForm = document.getElementById("course-task-form");
    if (courseTaskForm) {
        courseTaskForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const cId = document.body.getAttribute("data-course-id");
            const cName = document.body.getAttribute("data-course-name");
            await tambahItemAkademik({
                courseId: cId,
                courseName: cName,
                type: "tugas",
                title: document.getElementById("ct-judul").value,
                deadline: document.getElementById("ct-deadline").value,
                note: document.getElementById("ct-catatan").value,
                linkUrl: document.getElementById("ct-link").value,
                fileInput: null
            });
            courseTaskForm.reset();
        });
    }

    // Form Simpan Materi di Ruang Kelas (mata-kuliah.html)
    const courseMateriForm = document.getElementById("course-materi-form");
    if (courseMateriForm) {
        courseMateriForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const cId = document.body.getAttribute("data-course-id");
            const cName = document.body.getAttribute("data-course-name");
            await tambahItemAkademik({
                courseId: cId,
                courseName: cName,
                type: "materi",
                title: document.getElementById("cm-judul").value,
                deadline: null,
                note: document.getElementById("cm-catatan").value,
                linkUrl: document.getElementById("cm-link").value,
                fileInput: document.getElementById("cm-file")
            });
            courseMateriForm.reset();
        });
    }

    // Form Project System (Terhubung ke Mata Kuliah & Masuk Ruang Kelas)
    const projectForm = document.getElementById("project-submit-form");
    if (projectForm) {
        projectForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById("proj-submit-btn");
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = "Menyimpan Project...";

            const matkulSelect = document.getElementById("proj-matkul");
            const courseSlug = matkulSelect.value;
            const courseName = matkulSelect.options[matkulSelect.selectedIndex].text;
            const fileInput = document.getElementById("proj-file");
            const file = (fileInput && fileInput.files && fileInput.files[0]) ? fileInput.files[0] : null;
            const fileName = file ? file.name : "";
            const fileUrl = file ? await uploadFileHelper(file, `${courseSlug}/project`) : "";

            const payload = {
                course_slug: courseSlug,
                course_name: courseName,
                title: document.getElementById("proj-judul").value.trim(),
                status: document.getElementById("proj-status").value,
                tech: document.getElementById("proj-tech").value.trim(),
                link_url: document.getElementById("proj-link").value.trim(),
                file_name: fileName,
                file_url: fileUrl,
                description: document.getElementById("proj-deskripsi").value.trim()
            };

            let savedCloud = false;
            if (db) {
                try {
                    const { error } = await db.from('projects').insert([payload]);
                    if (!error) savedCloud = true;
                } catch (e) {}
            }

            if (!savedCloud) {
                const localProj = getLocalBackup(LOCAL_PROJECT_KEY);
                localProj.unshift({
                    id: "local-proj-" + Date.now(),
                    ...payload,
                    isLocalOnly: true
                });
                saveLocalBackup(LOCAL_PROJECT_KEY, localProj);
            }

            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
            alert(`Project "${payload.title}" berhasil disimpan & masuk ke Ruang Kelas ${courseName} ♡`);
            projectForm.reset();
            await fetchProjectsData();
        });
    }
});
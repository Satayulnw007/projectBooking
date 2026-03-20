// ============================================================
//  search.js  —  หน้าค้นหาหนังสือ
// ============================================================

let allBooks = [];
let filteredBooks = [];
let currentCategory = 'all';
let currentStatus = 'all';
let currentPage = 1;
const PAGE_SIZE = 8;

// ── Init ──────────────────────────────────────────────────────

window.onload = async () => {
    // รับค่าจาก URL (จาก home quick-search)
    const q = new URLSearchParams(window.location.search).get('q') || '';
    if (q) document.getElementById('search-input').value = q;

    await loadBooks();
};

// ── Load Books ────────────────────────────────────────────────

async function loadBooks() {
    try {
        const res = await axios.get(`${BASE_URL}/books`);
        allBooks = res.data;
        filterBooks();
    } catch (e) {
        console.error('loadBooks error:', e);
        document.getElementById('result-count').innerText = 'โหลดข้อมูลไม่สำเร็จ';
        document.getElementById('book-grid').innerHTML =
            '<p class="col-span-4 text-center text-slate-400 py-12">ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้</p>';
    }
}

// ── Filter & Search ───────────────────────────────────────────

function filterBooks() {
    const q = (document.getElementById('search-input').value || '').toLowerCase().trim();

    filteredBooks = allBooks.filter(b => {
        const matchCat = currentCategory === 'all' || b.category === currentCategory;
        const matchStatus = currentStatus === 'all' || b.status === currentStatus;
        const matchQ = !q ||
            (b.title || '').toLowerCase().includes(q) ||
            (b.author || '').toLowerCase().includes(q) ||
            (b.category || '').toLowerCase().includes(q);
        return matchCat && matchStatus && matchQ;
    });

    currentPage = 1;
    renderPage();
}

function filterByCategory(cat) {
    currentCategory = cat;
    document.querySelectorAll('.cat-btn').forEach(btn => {
        btn.classList.remove('active-filter');
        btn.classList.add('bg-white/10', 'text-white/80');
    });
    const active = document.getElementById(`cat-${cat}`);
    if (active) {
        active.classList.add('active-filter');
        active.classList.remove('bg-white/10', 'text-white/80');
    }
    filterBooks();
}

function filterByStatus(status) {
    currentStatus = status;
    document.querySelectorAll('.status-btn').forEach(btn => {
        btn.classList.remove('active-status');
    });
    const active = document.getElementById(`btn-${status}`);
    if (active) active.classList.add('active-status');
    filterBooks();
}

// ── Render ────────────────────────────────────────────────────

function renderPage() {
    const total = filteredBooks.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    currentPage = Math.min(currentPage, totalPages);

    const start = (currentPage - 1) * PAGE_SIZE;
    const pageBooks = filteredBooks.slice(start, start + PAGE_SIZE);

    document.getElementById('result-count').innerText =
        `พบ ${total} รายการ (หน้า ${currentPage}/${totalPages})`;

    const grid = document.getElementById('book-grid');
    const noResult = document.getElementById('no-result');

    if (!pageBooks.length) {
        grid.innerHTML = '';
        noResult.classList.remove('hidden');
        document.getElementById('pagination').innerHTML = '';
        return;
    }

    noResult.classList.add('hidden');
    grid.innerHTML = pageBooks.map(b => renderBookCard(b)).join('');
    renderPagination(totalPages);
}

function renderBookCard(b) {
    const isImage = b.cover && /\.(jpg|jpeg|png|webp|gif)$/i.test(b.cover);
    const coverHTML = isImage
        ? `<img src="${IMG_URL}/${b.cover}" alt="${b.title}"
               class="w-full h-full object-cover"
               onerror="this.parentElement.innerHTML='<div class=\\'flex items-center justify-center h-full text-5xl\\'>📚</div>'">`
        : `<div class="flex items-center justify-center h-full text-5xl">${b.cover || '📚'}</div>`;

    const isAvailable = b.status === 'available';
    const statusBadge = isAvailable
        ? `<span class="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400">
               <span class="w-1.5 h-1.5 rounded-full bg-green-500 status-dot"></span>ว่าง
           </span>`
        : `<span class="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
               <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span>ถูกยืม
           </span>`;

    return `
    <div class="book-card bg-white dark:bg-card-dark rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden">
        <div class="relative w-full bg-slate-100 dark:bg-slate-800" style="height:200px;">
            ${coverHTML}
            <div class="absolute top-3 right-3">${statusBadge}</div>
        </div>
        <div class="p-4 flex flex-col flex-1">
            <div class="flex-1">
                <span class="inline-block text-[10px] font-bold text-primary bg-primary/8 px-2 py-0.5 rounded-full mb-2">${b.category || '—'}</span>
                <h3 class="font-bold text-sm leading-snug mb-1 text-slate-900 dark:text-white line-clamp-2">${b.title}</h3>
                <p class="text-slate-400 text-xs mb-2">โดย ${b.author || '—'}</p>
            </div>
            <div class="flex items-center gap-0.5 my-2">${renderStarsReadOnly(b.rating || 0)}</div>
            ${isAvailable
            ? `<button onclick="borrowBook(${b.id})"
                       class="w-full bg-primary text-white text-xs font-bold py-2.5 rounded-xl hover:bg-primary-dark active:scale-95 transition-all shadow-sm shadow-primary/20">
                       ยืมหนังสือ
                   </button>`
            : `<button disabled
                       class="w-full bg-slate-100 dark:bg-slate-800 text-slate-400 text-xs font-bold py-2.5 rounded-xl cursor-not-allowed">
                       ไม่ว่าง
                   </button>`
        }
        </div>
    </div>`;
}

function renderPagination(totalPages) {
    const pg = document.getElementById('pagination');
    if (totalPages <= 1) { pg.innerHTML = ''; return; }

    let html = '';

    html += `<button onclick="goPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}
        class="px-3 py-2 rounded-lg text-xs font-semibold text-slate-500 dark:text-slate-400
               hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all">‹</button>`;

    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            html += `<button onclick="goPage(${i})"
                class="px-3 py-2 rounded-lg text-xs font-semibold transition-all
                       ${i === currentPage
                    ? 'bg-primary text-white shadow-sm shadow-primary/30'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}">${i}</button>`;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            html += `<span class="px-1 text-slate-300 dark:text-slate-600 text-xs self-end pb-1">…</span>`;
        }
    }

    html += `<button onclick="goPage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}
        class="px-3 py-2 rounded-lg text-xs font-semibold text-slate-500 dark:text-slate-400
               hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all">›</button>`;

    pg.innerHTML = html;
}

function goPage(page) {
    const totalPages = Math.ceil(filteredBooks.length / PAGE_SIZE);
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    renderPage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Borrow ────────────────────────────────────────────────────

async function borrowBook(bookId) {
    const user_id = getUserId();
    if (!user_id) {
        showToast('⚠️ กรุณาเข้าสู่ระบบก่อนยืมหนังสือ');
        setTimeout(() => {
            window.location.href = '/frontend/pages/register/reg.html';
        }, 1200);
        return;
    }

    try {
        // ตรวจสอบโควตา
        const borrowRes = await axios.get(`${BASE_URL}/borrows?user_id=${user_id}`);
        const activeCount = borrowRes.data.filter(b => b.status === 'active').length;
        if (activeCount >= 5) {
            showToast('⚠️ คุณยืมหนังสือครบโควตา 5 เล่มแล้ว กรุณาคืนก่อน');
            return;
        }

        // คำนวณวันกำหนดคืน (7 วัน)
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 7);
        const dueDateStr = dueDate.toISOString().split('T')[0];

        await axios.post(`${BASE_URL}/borrows`, {
            user_id: parseInt(user_id),
            book_id: bookId,
            due_date: dueDateStr,
        });

        showToast('📗 ยืมหนังสือสำเร็จ! กำหนดคืนใน 7 วัน');
        addNotification(`ยืมหนังสือสำเร็จ กำหนดคืน ${dueDate.toLocaleDateString('th-TH')}`, 'success');
        await loadBooks(); // refresh สถานะ
    } catch (e) {
        console.error('borrowBook error:', e);
        const msg = e.response?.data?.message || 'ยืมหนังสือไม่สำเร็จ กรุณาลองใหม่';
        showToast(`❌ ${msg}`);
    }
}
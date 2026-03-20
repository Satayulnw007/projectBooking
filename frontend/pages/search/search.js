let books = [];
let currentStatus = 'all';
let currentCategory = 'all';
let currentPage = 1;
const BOOKS_PER_PAGE = 8;
let filteredBooks = [];

window.onload = async () => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) document.getElementById('search-input').value = q;

    try {
        const response = await axios.get(`${BASE_URL}/books`);
        books = response.data;
        filterBooks();
    } catch (error) {
        console.error('error', error);
        showToast('❌ ไม่สามารถโหลดข้อมูลหนังสือได้');
        document.getElementById('result-count').innerText = 'เกิดข้อผิดพลาด';
    }
};

function statusLabel(s) {
    if (s === 'available') return `<span class="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400">
        <span class="w-1.5 h-1.5 rounded-full bg-green-500 status-dot"></span>ว่าง</span>`;
    if (s === 'borrowed') return `<span class="text-xs px-2.5 py-1 rounded-full font-semibold bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">ถูกยืม</span>`;
    return `<span class="text-xs px-2.5 py-1 rounded-full font-semibold bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">จองแล้ว</span>`;
}

function actionBtn(book) {
    if (book.status === 'available') return `<button onclick="borrowBook(${book.id})" class="w-full mt-4 bg-primary text-white text-xs font-bold py-2.5 rounded-xl hover:bg-primary-dark active:scale-95 transition-all shadow-md shadow-primary/20">ยืมหนังสือ</button>`;
    if (book.status === 'borrowed') return `<button disabled class="w-full mt-4 bg-slate-100 dark:bg-slate-800 text-slate-400 text-xs font-bold py-2.5 rounded-xl cursor-not-allowed">ไม่ว่าง</button>`;
    return `<button disabled class="w-full mt-4 bg-amber-50 dark:bg-amber-950/30 text-amber-500 text-xs font-bold py-2.5 rounded-xl cursor-not-allowed">จองแล้ว</button>`;
}

function renderBooks(list) {
    const grid = document.getElementById('book-grid');
    const noResult = document.getElementById('no-result');
    const count = document.getElementById('result-count');

    filteredBooks = list;
    const totalPages = Math.ceil(list.length / BOOKS_PER_PAGE);

    if (currentPage > totalPages) currentPage = 1;

    if (!list.length) {
        grid.innerHTML = '';
        noResult.classList.remove('hidden');
        count.innerText = 'ไม่พบรายการ';
        renderPagination(0, 0);
        return;
    }

    noResult.classList.add('hidden');

    const start = (currentPage - 1) * BOOKS_PER_PAGE;
    const end = start + BOOKS_PER_PAGE;
    const pageBooks = list.slice(start, end);

    count.innerText = `พบ ${list.length} รายการ (หน้า ${currentPage}/${totalPages || 1})`;

    grid.innerHTML = pageBooks.map(b => {
        const stars = Math.round(b.rating || 0);
        const isImage = b.cover && b.cover.match(/\.(jpg|jpeg|png|webp|gif)$/i);
        const coverHTML = isImage
            ? `<img src="${IMG_URL}/${b.cover}" alt="${b.title}" class="w-full h-full object-cover" onerror="this.parentElement.innerHTML='<div class=\\'flex items-center justify-center h-full text-6xl\\'>📚</div>'">`
            : `<div class="flex items-center justify-center h-full text-6xl">${b.cover || '📚'}</div>`;
        return `
        <div class="book-card bg-white dark:bg-card-dark rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden">
            <div class="relative w-full bg-slate-100 dark:bg-slate-800" style="height:320px;">
                ${coverHTML}
                <div class="absolute top-3 right-3">${statusLabel(b.status)}</div>
            </div>
            <div class="p-4 flex flex-col flex-1">
                <div class="flex-1">
                    <h3 class="font-bold text-sm leading-snug mb-1 text-slate-900 dark:text-white line-clamp-2">${b.title}</h3>
                    <p class="text-slate-400 dark:text-slate-500 text-xs mb-2">${b.author}</p>
                    <span class="inline-block text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2.5 py-1 rounded-lg font-medium">${b.category}</span>
                </div>
                <div class="flex items-center gap-0.5 my-2">${renderStarsReadOnly(stars)}</div>
                ${actionBtn(b)}
            </div>
        </div>`;
    }).join('');

    renderPagination(totalPages, currentPage);
}

function renderPagination(totalPages, page) {
    const container = document.getElementById('pagination');
    if (!container) return;

    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }

    const pages = [];

    pages.push(`
        <button onclick="goToPage(${page - 1})" ${page === 1 ? 'disabled' : ''}
            class="w-9 h-9 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all disabled:opacity-30 disabled:cursor-not-allowed">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15 19l-7-7 7-7"/></svg>
        </button>`);

    let pageNums = [];
    if (totalPages <= 7) {
        for (let i = 1; i <= totalPages; i++) pageNums.push(i);
    } else {
        pageNums.push(1);
        if (page > 3) pageNums.push('...');
        for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
            pageNums.push(i);
        }
        if (page < totalPages - 2) pageNums.push('...');
        pageNums.push(totalPages);
    }

    pageNums.forEach(p => {
        if (p === '...') {
            pages.push(`<span class="w-9 h-9 flex items-center justify-center text-slate-400 text-sm">…</span>`);
        } else {
            const isActive = p === page;
            pages.push(`
                <button onclick="goToPage(${p})"
                    class="w-9 h-9 flex items-center justify-center rounded-xl text-sm font-semibold transition-all
                    ${isActive
                    ? 'bg-primary text-white shadow-md shadow-primary/30'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}">
                    ${p}
                </button>`);
        }
    });

    pages.push(`
        <button onclick="goToPage(${page + 1})" ${page === totalPages ? 'disabled' : ''}
            class="w-9 h-9 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all disabled:opacity-30 disabled:cursor-not-allowed">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M9 5l7 7-7 7"/></svg>
        </button>`);

    container.innerHTML = pages.join('');
}

function goToPage(page) {
    const totalPages = Math.ceil(filteredBooks.length / BOOKS_PER_PAGE);
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    renderBooks(filteredBooks);
    document.getElementById('book-grid').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function filterBooks() {
    currentPage = 1;
    const q = document.getElementById('search-input').value.toLowerCase();
    const list = books.filter(b => {
        const matchStatus = currentStatus === 'all' || b.status === currentStatus;
        const matchCat = currentCategory === 'all' || b.category === currentCategory;
        const matchQ = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.category.toLowerCase().includes(q);
        return matchStatus && matchCat && matchQ;
    });
    renderBooks(list);
}

function filterByStatus(status) {
    currentStatus = status;
    document.querySelectorAll('.status-btn').forEach(b => b.classList.remove('active-status'));
    document.getElementById('btn-' + status).classList.add('active-status');
    filterBooks();
}

function filterByCategory(cat) {
    currentCategory = cat;
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active-filter'));
    document.getElementById('cat-' + cat).classList.add('active-filter');
    filterBooks();
}

async function borrowBook(id) {
    const user_id = getUserId();
    if (!user_id) {
        showToast('❌ กรุณาลงทะเบียนก่อนยืมหนังสือ');
        setTimeout(() => { window.location.href = '/frontend/pages/register/reg.html'; }, 1500);
        return;
    }
    try {
        const borrowRes = await axios.get(`${BASE_URL}/borrows?user_id=${user_id}`);
        const activeCount = borrowRes.data.filter(b => b.status === 'active').length;
        if (activeCount >= 5) {
            showToast('❌ คุณยืมหนังสือครบ 5 เล่มแล้ว กรุณาคืนก่อน');
            return;
        }
        const today = new Date().toISOString().split('T')[0];
        const due = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        await axios.post(`${BASE_URL}/borrows`, {
            user_id: Number(user_id), book_id: id, borrow_date: today, due_date: due
        });
        const book = books.find(b => b.id === id);
        book.status = 'borrowed';
        filterBooks();
        showToast(`✅ ยืม "${book.title}" สำเร็จ!`);
        addNotification(`ยืม "${book.title}" สำเร็จ กำหนดคืน ${due}`, 'success');
    } catch (error) {
        console.error('borrowBook error:', error.response?.data || error.message);
        showToast('❌ ยืมหนังสือไม่สำเร็จ');
    }
}

function showToast(msg) {
    const t = document.getElementById('toast');
    t.innerText = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3000);
}
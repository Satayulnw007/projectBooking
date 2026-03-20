window.onload = async () => {
    const user = getUser();
    if (user) {
        const cta = document.getElementById('hero-cta');
        if (cta) {
            cta.href = '/frontend/pages/booking/booking.html';
            cta.innerHTML = 'การยืมของฉัน <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>';
        }
    }

    try {
        const res = await axios.get(`${BASE_URL}/books`);
        const books = res.data;

        // Animate counters
        animateCounter('stat-books', books.length);
        animateCounter('stat-available', books.filter(b => b.status === 'available').length);
        animateCounter('stat-borrowed', books.filter(b => b.status === 'borrowed').length);
        const cats = new Set(books.map(b => b.category));
        animateCounter('stat-categories', cats.size);

        const featured = books.filter(b => b.status === 'available').slice(0, 4);
        renderFeatured(featured.length ? featured : books.slice(0, 4));

        if (user) checkDueSoon();
    } catch (e) {
        console.error('โหลดข้อมูลไม่ได้:', e);
        ['stat-books', 'stat-available', 'stat-borrowed', 'stat-categories'].forEach(id => {
            document.getElementById(id).innerText = '—';
        });
        document.getElementById('featured-books').innerHTML =
            '<p class="text-slate-400 text-sm col-span-4 text-center py-12">ไม่สามารถโหลดข้อมูลได้</p>';
    }
};

function animateCounter(id, target) {
    const el = document.getElementById(id);
    if (!el) return;
    let start = 0;
    const duration = 800;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
        start = Math.min(start + step, target);
        el.innerText = Math.floor(start);
        if (start >= target) clearInterval(timer);
    }, 16);
}

async function checkDueSoon() {
    const user_id = getUserId();
    if (!user_id) return;
    try {
        const res = await axios.get(`${BASE_URL}/borrows?user_id=${user_id}`);
        const active = res.data.filter(b => b.status === 'active');
        const today = new Date();
        active.forEach(b => {
            const diff = (new Date(b.due_date) - today) / (1000 * 60 * 60 * 24);
            if (diff <= 3 && diff >= 0) {
                addNotification(`📚 "${b.title}" ครบกำหนดใน ${Math.ceil(diff)} วัน`, 'warning');
            } else if (diff < 0) {
                addNotification(`⚠️ "${b.title}" เกินกำหนดคืนแล้ว!`, 'warning');
            }
        });
    } catch { }
}

function renderFeatured(books) {
    const grid = document.getElementById('featured-books');
    grid.innerHTML = books.map(b => {
        const isImage = b.cover && b.cover.match(/\.(jpg|jpeg|png|webp|gif)$/i);
        const coverHTML = isImage
            ? `<img src="${IMG_URL}/${b.cover}" alt="${b.title}" class="w-full h-full object-cover" onerror="this.parentElement.innerHTML='<div class=\\'flex items-center justify-center h-full text-6xl\\'>📚</div>'">`
            : `<div class="flex items-center justify-center h-full text-6xl">${b.cover || '📚'}</div>`;
        const statusBadge = b.status === 'available'
            ? '<span class="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400"><span class="w-1.5 h-1.5 rounded-full bg-green-500"></span>ว่าง</span>'
            : '<span class="text-xs px-2.5 py-1 rounded-full font-semibold bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">ถูกยืม</span>';
        const stars = Math.round(b.rating || 0);
        return `
        <div class="book-card bg-white dark:bg-card-dark rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden">
            <div class="relative w-full bg-slate-100 dark:bg-slate-800" style="height:200px;">
                ${coverHTML}
                <div class="absolute top-3 right-3">${statusBadge}</div>
            </div>
            <div class="p-4 flex flex-col flex-1">
                <div class="flex-1">
                    <h3 class="font-bold text-sm leading-snug mb-1 text-slate-900 dark:text-white line-clamp-2">${b.title}</h3>
                    <p class="text-slate-400 text-xs mb-2">${b.author}</p>
                </div>
                <div class="flex items-center gap-0.5 my-2">${renderStarsReadOnly(stars)}</div>
                <a href="/frontend/pages/search/search.html" class="block w-full text-center bg-primary text-white text-xs font-bold py-2.5 rounded-xl hover:bg-primary-dark active:scale-95 transition-all shadow-sm shadow-primary/20">ดูรายละเอียด</a>
            </div>
        </div>`;
    }).join('');
}

function goSearch() {
    const q = document.getElementById('quick-search').value;
    window.location.href = `/frontend/pages/search/search.html?q=${encodeURIComponent(q)}`;
}
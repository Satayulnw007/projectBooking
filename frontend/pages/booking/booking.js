window.onload = async () => {
    const user_id = getUserId();
    if (!user_id) {
        const notLoggedInEl = document.getElementById('not-logged-in');
        if (notLoggedInEl) notLoggedInEl.classList.remove('hidden');
        return;
    }
    const borrowSection = document.getElementById('borrow-section');
    if (borrowSection) borrowSection.classList.remove('hidden');
    await loadBorrows(user_id);
};

// --- Data Loading ---
async function loadBorrows(user_id) {
    try {
        const res = await axios.get(`${BASE_URL}/borrows?user_id=${user_id}`);
        const all = res.data;
        const active = all.filter(b => b.status === 'active');
        const returned = all.filter(b => b.status === 'returned');

        if (document.getElementById('count-active')) document.getElementById('count-active').innerText = active.length;
        if (document.getElementById('count-returned')) document.getElementById('count-returned').innerText = returned.length;
        if (document.getElementById('count-quota')) document.getElementById('count-quota').innerText = Math.max(0, 5 - active.length);

        renderActiveTable(active);
        renderHistoryTable(returned);
    } catch (error) {
        console.error('loadBorrows error:', error);
        if (typeof showToast === 'function') showToast('❌ โหลดข้อมูลไม่สำเร็จ');
    }
}

// --- Table Rendering ---
function renderActiveTable(list) {
    const tbody = document.getElementById('active-table');
    if (!tbody) return;

    if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="px-5 py-10 text-center text-slate-400">ไม่มีหนังสือที่กำลังยืมอยู่</td></tr>';
        return;
    }

    tbody.innerHTML = list.map(b => {
        const overdue = isOverdue(b.due_date);
        return `
        <tr class="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
            <td class="px-5 py-4">
                <div class="flex items-center gap-3">
                    <img src="${IMG_URL}/${b.image}" 
                         class="w-10 h-14 rounded object-cover shadow-sm" 
                         onerror="this.onerror=null; this.src='https://placehold.co/40x60/e2e8f0/64748b?text=Book'">
                    <div>
                        <div class="text-sm font-bold text-slate-700 dark:text-slate-200">${b.title}</div>
                        <div class="text-[10px] text-slate-400">ID: ${b.book_id}</div>
                    </div>
                </div>
            </td>
            <td class="px-5 py-4 text-xs text-slate-500">${new Date(b.borrow_date).toLocaleDateString('th-TH')}</td>
            <td class="px-5 py-4 text-xs font-medium ${overdue ? 'text-red-500 underline' : 'text-slate-500'}">
                ${new Date(b.due_date).toLocaleDateString('th-TH')}
                ${overdue ? '<span class="block text-[9px] font-bold">(เกินกำหนด!)</span>' : ''}
            </td>
            <td class="px-5 py-4 text-center">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium ${overdue ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'} dark:bg-amber-900/30 dark:text-amber-400 border border-amber-100 dark:border-amber-800">
                    ${overdue ? 'ค้างส่ง' : 'กำลังยืม'}
                </span>
            </td>
            <td class="px-5 py-4 text-right">
                <button onclick="returnBook(${b.id}, ${b.book_id})" class="text-xs font-bold text-white bg-primary px-3 py-1.5 rounded-lg hover:bg-primary-dark transition-all active:scale-95">คืนหนังสือ</button>
            </td>
        </tr>`;
    }).join('');
}

function renderHistoryTable(list) {
    const tbody = document.getElementById('history-table');
    if (!tbody) return;

    if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="px-5 py-10 text-center text-slate-400">ไม่มีประวัติการยืม</td></tr>';
        return;
    }

    tbody.innerHTML = list.map(b => `
        <tr class="border-b border-slate-50 dark:border-slate-800/50">
            <td class="px-5 py-4">
                <div class="flex items-center gap-3">
                    <img src="${IMG_URL}/${b.image}" 
                         class="w-8 h-10 rounded object-cover" 
                         onerror="this.onerror=null; this.src='https://placehold.co/40x60/f1f5f9/94a3b8?text=No+Img'">
                    <div>
                        <div class="text-sm font-bold text-slate-700 dark:text-slate-200">${b.title}</div>
                        <div class="flex items-center mt-1">${typeof renderStarsReadOnly === 'function' ? renderStarsReadOnly(b.rating || 0) : '⭐ ' + (b.rating || 0)}</div>
                    </div>
                </div>
            </td>
            <td class="px-5 py-4 text-xs text-slate-500">${new Date(b.borrow_date).toLocaleDateString('th-TH')}</td>
            <td class="px-5 py-4 text-xs text-slate-500">${b.return_date ? new Date(b.return_date).toLocaleDateString('th-TH') : '—'}</td>
            <td class="px-5 py-4">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                    คืนแล้ว
                </span>
            </td>
        </tr>`).join('');
}

// --- Helper Functions ---
function isOverdue(dueDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    return due < today;
}

// --- ฟังก์ชันคืนหนังสือพร้อมระบบให้คะแนน ---
async function returnBook(borrowId, bookId) {
    let selectedStars = 5;

    const isDark = document.documentElement.classList.contains('dark');
    const modal = document.createElement('div');
    modal.id = 'rating-modal';
    modal.style.cssText = `
        position:fixed; top:0; left:0; width:100%; height:100%;
        background:rgba(0,0,0,0.5); z-index:9999;
        display:flex; align-items:center; justify-content:center;
        backdrop-filter: blur(4px);
    `;

    modal.innerHTML = `
        <div style="background:${isDark ? '#1e293b' : 'white'}; padding:24px; border-radius:20px; width:320px; text-align:center; box-shadow:0 20px 25px -5px rgba(0,0,0,0.1);">
            <h3 style="font-weight:700; margin-bottom:8px; color:${isDark ? '#f1f5f9' : '#1e293b'}">คืนหนังสือสำเร็จ!</h3>
            <p style="font-size:14px; color:#64748b; margin-bottom:16px;">กรุณาให้คะแนนความพึงพอใจ</p>
            <div id="star-container" style="font-size:32px; cursor:pointer; margin-bottom:20px; letter-spacing:8px;">
                ${[1, 2, 3, 4, 5].map(s => `<span class="star" data-value="${s}" style="color:#f59e0b">★</span>`).join('')}
            </div>
            <div style="display:flex; gap:10px;">
                <button id="skip-rating" style="flex:1; padding:10px; border-radius:12px; border:1px solid #e2e8f0; background:transparent; color:#64748b; font-weight:600; cursor:pointer;">ข้าม</button>
                <button id="submit-return" style="flex:1; padding:10px; border-radius:12px; border:none; background:#e8520f; color:white; font-weight:700; cursor:pointer;">ส่งรีวิว</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    const stars = modal.querySelectorAll('.star');
    stars.forEach(s => {
        s.onclick = () => {
            selectedStars = parseInt(s.dataset.value);
            stars.forEach(innerS => {
                innerS.style.color = parseInt(innerS.dataset.value) <= selectedStars ? '#f59e0b' : '#e2e8f0';
            });
        };
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) finalizeReturn(false);
    });

    const finalizeReturn = async (withRating) => {
        if (withRating) {
            try {
                await axios.put(`${BASE_URL}/books/${bookId}/rating`, { rating: selectedStars });
                saveRating(bookId, selectedStars);
            } catch (e) {
                console.warn('Rating system error, continuing return process...');
            }
        }

        try {
            await axios.put(`${BASE_URL}/borrows/${borrowId}/return`);
            modal.remove();
            if (typeof showToast === 'function') showToast('📗 คืนหนังสือเรียบร้อยแล้ว');
            await loadBorrows(getUserId());
        } catch (error) {
            modal.remove();
            if (typeof showToast === 'function') showToast('❌ คืนหนังสือไม่สำเร็จ');
        }
    };

    modal.querySelector('#submit-return').onclick = () => finalizeReturn(true);
    modal.querySelector('#skip-rating').onclick = () => finalizeReturn(false);
}
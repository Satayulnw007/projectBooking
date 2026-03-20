window.onload = async () => {
    const user = getUser();
    const user_id = getUserId();

    if (!user || !user_id) {
        document.getElementById('not-logged-in').classList.remove('hidden');
        return;
    }

    document.getElementById('profile-section').style.display = 'grid';

    document.getElementById('profile-avatar-large').innerText = (user.firstname || user.email || 'U')[0].toUpperCase();
    document.getElementById('profile-name-hero').innerText = `${user.firstname || ''} ${user.lastname || ''}`.trim() || 'สมาชิก';
    document.getElementById('profile-email-hero').innerText = user.email || '';

    document.getElementById('edit-firstname').value = user.firstname || '';
    document.getElementById('edit-lastname').value = user.lastname || '';
    document.getElementById('edit-email').value = user.email || '';
    document.getElementById('edit-phone').value = user.phone || '';

    try {
        const res = await axios.get(`${BASE_URL}/borrows?user_id=${user_id}`);
        const all = res.data;
        const active = all.filter(b => b.status === 'active');
        const returned = all.filter(b => b.status === 'returned');
        document.getElementById('stat-total').innerText = all.length;
        document.getElementById('stat-active-prof').innerText = active.length;
        document.getElementById('stat-returned-prof').innerText = returned.length;
    } catch { }

    renderRatedBooks();
};

async function saveProfile() {
    const user_id = getUserId();
    const msg = document.getElementById('profile-message');
    const data = {
        firstname: document.getElementById('edit-firstname').value,
        lastname: document.getElementById('edit-lastname').value,
        email: document.getElementById('edit-email').value,
        phone: document.getElementById('edit-phone').value,
    };
    if (!data.firstname || !data.lastname || !data.email || !data.phone) {
        msg.innerHTML = '<div class="p-3 bg-red-100 text-red-700 rounded-lg text-sm font-semibold">กรุณากรอกข้อมูลให้ครบถ้วน</div>';
        return;
    }
    try {
        await axios.put(`${BASE_URL}/users/${user_id}`, data);
        localStorage.setItem('user', JSON.stringify({ ...getUser(), ...data }));
        msg.innerHTML = '<div class="p-3 bg-green-100 text-green-700 rounded-lg text-sm font-semibold">✅ บันทึกข้อมูลสำเร็จ</div>';
        showToast('✅ บันทึกข้อมูลสำเร็จ');
        addNotification('แก้ไขข้อมูลโปรไฟล์เรียบร้อย', 'success');
        updateNavAuth();
        setTimeout(() => { msg.innerHTML = ''; }, 3000);
    } catch (e) {
        msg.innerHTML = '<div class="p-3 bg-red-100 text-red-700 rounded-lg text-sm font-semibold">❌ บันทึกไม่สำเร็จ กรุณาลองใหม่</div>';
    }
}

async function renderRatedBooks() {
    const ratings = getRatings(); 
    const keys = Object.keys(ratings);
    const container = document.getElementById('rated-books-list');

    if (!keys.length) {
        container.innerHTML = '<p class="text-slate-400 text-sm text-center py-6">ยังไม่ได้ให้คะแนนหนังสือเล่มใด</p>';
        return;
    }

    try {
        const res = await axios.get(`${BASE_URL}/books`);
        const allBooks = res.data;

        container.innerHTML = keys.map(bookId => {
            const stars = ratings[bookId];

            const book = allBooks.find(b => String(b.id) === String(bookId));
            const bookTitle = book ? book.title : `หนังสือ #${bookId}`;

            const filled = '★'.repeat(stars);
            const empty = '☆'.repeat(5 - stars);

            return `
            <div class="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                <span class="text-sm text-slate-600 dark:text-slate-300 font-medium">${bookTitle}</span>
                <span class="text-amber-400 font-bold">${filled}<span class="text-slate-300">${empty}</span></span>
            </div>`;
        }).join('');

    } catch (error) {
        console.error("โหลดข้อมูลหนังสือไม่ได้:", error);
        container.innerHTML = '<p class="text-slate-400 text-xs text-center py-6">ไม่สามารถโหลดชื่อหนังสือได้</p>';
    }
}

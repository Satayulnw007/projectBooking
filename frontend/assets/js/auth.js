// ============================================================
//  auth.js – Shared across all pages (Final Optimized Version)
// ============================================================

const BASE_URL = 'http://localhost:8888';
const IMG_URL = `${BASE_URL}/images`;

// --- Core Auth Functions ---
function getUser() {
    try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
}
function getUserId() { return localStorage.getItem('user_id'); }

function logout() {
    localStorage.clear(); 
    window.location.href = '/frontend/pages/home/home.html';
}

// --- UI / Navigation ---
function updateNavAuth() {
    const user = getUser();
    const navGuest = document.getElementById('nav-guest');
    const navUser = document.getElementById('nav-user');
    const userName = document.getElementById('nav-username');
    const navAvatar = document.getElementById('nav-avatar');

    if (user) {
        if (navGuest) navGuest.classList.add('hidden');
        if (navUser) navUser.classList.remove('hidden');
        if (userName) userName.innerText = user.firstname || user.email || 'สมาชิก';
        if (navAvatar) navAvatar.innerText = (user.firstname || user.email || 'U')[0].toUpperCase();
    } else {
        if (navGuest) navGuest.classList.remove('hidden');
        if (navUser) navUser.classList.add('hidden');
    }
}

// --- Toast & Feedback ---
function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.innerText = message;
    toast.classList.add('show');
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-16px)';
        setTimeout(() => toast.classList.remove('show'), 300);
    }, 3000);
}

// --- Theme Management ---
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    document.documentElement.classList.toggle('light', savedTheme !== 'dark');
    updateThemeIcon();
}

function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    document.documentElement.classList.toggle('light', !isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeIcon();
}

function updateThemeIcon() {
    const btn = document.querySelector('#theme-btn');
    if (btn) {
        const isDark = document.documentElement.classList.contains('dark');
        btn.innerHTML = isDark ? moonSVG() : sunSVG();
    }
}

// --- Ratings (LocalStorage) ---
function getRatings() {
    try { return JSON.parse(localStorage.getItem('ratings')) || {}; } catch { return {}; }
}

function saveRating(bookId, stars) {
    const ratings = getRatings();
    ratings[String(bookId)] = stars;
    localStorage.setItem('ratings', JSON.stringify(ratings));
}

// --- Notifications ---
function getNotifications() {
    try { return JSON.parse(localStorage.getItem('notifications')) || []; } catch { return []; }
}

function addNotification(msg, type = 'info') {
    const list = getNotifications();
    list.unshift({ id: Date.now(), msg, type, read: false, time: new Date().toISOString() });
    localStorage.setItem('notifications', JSON.stringify(list.slice(0, 30)));
    refreshNotifBadge();
}

function refreshNotifBadge() {
    const badge = document.getElementById('notif-badge');
    if (!badge) return;
    const unread = getNotifications().filter(n => !n.read).length;
    if (unread > 0) {
        badge.innerText = unread > 9 ? '9+' : unread;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

function toggleNotifDropdown() {
    const d = document.getElementById('notif-dropdown');
    if (!d) return;
    const isHidden = d.classList.toggle('hidden');
    if (!isHidden) renderNotifDropdown();
}

function renderNotifDropdown() {
    const list = getNotifications();
    const container = document.getElementById('notif-list');
    if (!container) return;
    if (!list.length) {
        container.innerHTML = '<p class="text-center text-xs py-8" style="color:var(--text-muted)">ไม่มีการแจ้งเตือน</p>';
        return;
    }
    container.innerHTML = list.slice(0, 10).map(n => {
        const icon = n.type === 'warning' ? '⚠️' : n.type === 'success' ? '✅' : 'ℹ️';
        const time = new Date(n.time).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
        return `
        <div class="flex gap-3 px-4 py-3 transition-colors" style="opacity:${n.read ? '0.6' : '1'}; border-bottom:1px solid var(--border);" onmouseover="this.style.background='var(--border)'" onmouseout="this.style.background='transparent'">
            <span class="text-base mt-0.5 flex-shrink-0">${icon}</span>
            <div class="flex-1 min-w-0">
                <p class="text-sm leading-snug ${n.read ? '' : 'font-semibold'}" style="color:var(--text-primary)">${n.msg}</p>
                <p class="text-xs mt-1" style="color:var(--text-muted)">${time}</p>
            </div>
            ${!n.read ? '<span style="width:8px;height:8px;border-radius:50%;background:#e8520f;flex-shrink:0;margin-top:6px;display:block;"></span>' : ''}
        </div>`;
    }).join('');
}

function toggleUserDropdown() {
    const d = document.getElementById('user-dropdown');
    if (d) d.classList.toggle('hidden');
}

function markAllRead() {
    const list = getNotifications().map(n => ({ ...n, read: true }));
    localStorage.setItem('notifications', JSON.stringify(list));
    refreshNotifBadge();
    renderNotifDropdown();
}

// --- Star Rating UI ---
function renderStarsReadOnly(currentStars) {
    const rating = Math.round(currentStars || 0);
    return [1, 2, 3, 4, 5].map(s =>
        `<span class="text-lg ${s <= rating ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600'}">
            ${s <= rating ? '★' : '☆'}
        </span>`
    ).join('');
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    updateNavAuth();
    refreshNotifBadge();

    // ปิด dropdown เมื่อกดนอก
    document.addEventListener('click', (e) => {
        const notifBtn = document.getElementById('notif-btn');
        const notifDropdown = document.getElementById('notif-dropdown');
        const userBtn = document.getElementById('nav-user-btn');
        const userDropdown = document.getElementById('user-dropdown');

        if (notifDropdown && !notifDropdown.classList.contains('hidden')) {
            if (!notifBtn?.contains(e.target) && !notifDropdown.contains(e.target)) {
                notifDropdown.classList.add('hidden');
            }
        }
        if (userDropdown && !userDropdown.classList.contains('hidden')) {
            if (!userBtn?.contains(e.target) && !userDropdown.contains(e.target)) {
                userDropdown.classList.add('hidden');
            }
        }
    });
});

// --- SVG Icons ---
function sunSVG() { return `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z"/></svg>`; }
function moonSVG() { return `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>`; }
(function injectNav() {
    const currentPath = window.location.pathname;
    function isActive(path) {
        return currentPath.includes(path)
            ? 'text-primary font-bold bg-orange-50 dark:bg-orange-950/20 md:bg-transparent md:after:absolute md:after:bottom-0 md:after:left-0 md:after:right-0 md:after:h-0.5 md:after:bg-primary md:after:rounded-full'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white';
    }

    const html = `
    <header class="lib-header w-full border-b border-slate-100 dark:border-slate-800/80 bg-white/95 dark:bg-[#0f0a06]/95 backdrop-blur-xl sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex items-center justify-between h-16">
                <a href="/frontend/pages/home/home.html" class="flex items-center gap-2.5 group">
                    <svg width="26" height="34" viewBox="0 0 26 34" fill="none" class="group-hover:scale-110 transition-transform flex-shrink-0">
                        <path d="M2 2 L24 2 L24 32 L13 24 L2 32 Z" fill="#e8520f"/>
                        <line x1="8" y1="10" x2="18" y2="10" stroke="white" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                    <span class="text-base font-black tracking-tight text-slate-900 dark:text-white">ห้องสมุด<span class="text-primary">ดิจิทัล</span></span>
                </a>

                <div class="flex items-center gap-1">
                    
                    <div class="relative">
                        <button id="notif-btn" onclick="toggleNotifDropdown()" class="w-9 h-9 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
                            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
                            <span id="notif-badge" class="hidden" style="position:absolute;top:6px;right:6px;background:#e8520f;color:white;font-size:9px;font-weight:700;width:16px;height:16px;border-radius:9999px;align-items:center;justify-content:center;border:2px solid white;"></span>
                        </button>
                        <div id="notif-dropdown" class="hidden absolute right-[-10px] sm:right-0 top-12 w-[90vw] sm:w-80 z-50 shadow-xl rounded-2xl overflow-hidden" style="background:var(--card); border:1px solid var(--border);">
                            <div class="flex items-center justify-between px-4 py-3" style="border-bottom:1px solid var(--border);">
                                <span class="text-sm font-bold" style="color:var(--text-primary)">การแจ้งเตือน</span>
                                <button onclick="markAllRead()" class="text-xs text-primary font-semibold hover:underline">อ่านทั้งหมด</button>
                            </div>
                            <div id="notif-list" class="max-h-72 overflow-y-auto"></div>
                        </div>
                    </div>

                    <button onclick="toggleTheme()" id="theme-btn" class="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"></button>

                    <button id="mobile-hamburger" class="md:hidden w-9 h-9 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                        <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path id="hamburger-icon" d="M4 6h16M4 12h16m-7 6h7"/></svg>
                    </button>

                    <nav class="hidden md:flex items-center gap-1 ml-4 border-l border-slate-100 dark:border-slate-800 pl-4">
                        <a href="/frontend/pages/home/home.html" class="text-sm px-3 py-2 rounded-lg transition-all ${isActive('home')}">หน้าแรก</a>
                        <a href="/frontend/pages/search/search.html" class="text-sm px-3 py-2 rounded-lg transition-all ${isActive('search')}">ค้นหาหนังสือ</a>
                        <a href="/frontend/pages/booking/booking.html" class="text-sm px-3 py-2 rounded-lg transition-all ${isActive('booking')}">การยืมของฉัน</a>
                        
                        <div id="nav-guest" class="ml-2">
                             <a href="/frontend/pages/register/reg.html" class="text-sm font-bold bg-primary text-white px-4 py-2 rounded-xl hover:bg-primary/90 transition-all">เข้าสู่ระบบ</a>
                        </div>

                        <div id="nav-user" class="hidden relative ml-2">
                            <button id="nav-user-btn" onclick="toggleUserDropdown()" class="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
                                <span id="nav-avatar" class="w-8 h-8 rounded-lg bg-primary text-white text-xs font-black flex items-center justify-center shadow-sm"></span>
                                <svg class="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M19 9l-7 7-7-7"/></svg>
                            </button>
                            <div id="user-dropdown" class="hidden absolute right-0 top-11 w-48 bg-white dark:bg-[#1a100a] rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 z-50 overflow-hidden py-1">
                                <a href="/frontend/pages/profile/profile.html" class="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                    <svg class="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                                    โปรไฟล์
                                </a>
                                <hr class="border-slate-100 dark:border-slate-800 mx-3">
                                <button onclick="logout()" class="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors">
                                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                                    ออกจากระบบ
                                </button>
                            </div>
                        </div>
                    </nav>
                </div>
            </div>
        </div>

        <div id="mobile-panel" class="hidden md:hidden border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#1a100a] px-4 py-4 space-y-2 shadow-xl">
            <a href="/frontend/pages/home/home.html" class="block px-4 py-3 rounded-xl text-base font-medium ${isActive('home')}">หน้าแรก</a>
            <a href="/frontend/pages/search/search.html" class="block px-4 py-3 rounded-xl text-base font-medium ${isActive('search')}">ค้นหาหนังสือ</a>
            <a href="/frontend/pages/booking/booking.html" class="block px-4 py-3 rounded-xl text-base font-medium ${isActive('booking')}">การยืมของฉัน</a>
            <hr class="border-slate-100 dark:border-slate-800 my-2">
            <div id="mobile-auth-area"></div>
        </div>
    </header>`;

    const placeholder = document.getElementById('nav-placeholder');
    if (placeholder) placeholder.outerHTML = html;

    // Hamburger Logic
    const burgerBtn = document.getElementById('mobile-hamburger');
    const mobilePanel = document.getElementById('mobile-panel');
    if (burgerBtn) {
        burgerBtn.onclick = () => {
            mobilePanel.classList.toggle('hidden');
            const icon = document.getElementById('hamburger-icon');
            // Toggle between Hamburger and Close icon
            if (mobilePanel.classList.contains('hidden')) {
                icon.setAttribute('d', 'M4 6h16M4 12h16m-7 6h7');
            } else {
                icon.setAttribute('d', 'M6 18L18 6M6 6l12 12');
            }
        };
    }

    // Set correct theme icon
    updateThemeIcon();
    updateNavAuth();
    refreshNotifBadge();
})();
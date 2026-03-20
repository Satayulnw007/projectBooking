let mode = 'CREATE';
let selectedId = null;

window.onload = async () => {
    if (getUserId()) {
        window.location.href = '/frontend/pages/home/home.html';
        return;
    }
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    if (id) {
        mode = 'EDIT';
        selectedId = id;
        switchTab('register');
        try {
            const response = await axios.get(`${BASE_URL}/users/${id}`);
            const user = response.data;
            document.getElementById('firstname').value = user.firstname;
            document.getElementById('lastname').value = user.lastname;
            document.getElementById('email').value = user.email;
            document.getElementById('phone').value = user.phone;
        } catch (error) { console.log('error', error); }
    }
};

function switchTab(tab) {
    const loginForm = document.getElementById('form-login');
    const registerForm = document.getElementById('form-register');
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const msg = document.getElementById('message');
    msg.innerHTML = '';
    if (tab === 'login') {
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        tabLogin.classList.add('tab-form-active');
        tabLogin.classList.remove('text-slate-400');
        tabRegister.classList.remove('tab-form-active');
        tabRegister.classList.add('text-slate-400');
    } else {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
        tabRegister.classList.add('tab-form-active');
        tabRegister.classList.remove('text-slate-400');
        tabLogin.classList.remove('tab-form-active');
        tabLogin.classList.add('text-slate-400');
    }
}

async function loginUser() {
    const messageDOM = document.getElementById('message');
    const email = document.getElementById('login-email').value.trim();
    if (!email) { messageDOM.innerHTML = errorBox('กรุณากรอกอีเมล'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { messageDOM.innerHTML = errorBox('รูปแบบอีเมลไม่ถูกต้อง'); return; }
    showLoader('กำลังเข้าสู่ระบบ...');
    try {
        const res = await axios.get(`${BASE_URL}/users?email=${encodeURIComponent(email)}`);
        const list = Array.isArray(res.data) ? res.data : [res.data];
        const user = list.find(u => u.email === email);
        if (!user) throw { message: 'ไม่พบบัญชีผู้ใช้นี้ กรุณาสมัครสมาชิกก่อน' };
        saveUserAndRedirect(user);
    } catch (error) {
        hideLoader();
        const msg = error.message || error.response?.data?.message || 'เข้าสู่ระบบไม่สำเร็จ';
        messageDOM.innerHTML = errorBox(msg);
    }
}

const validateData = (d) => {
    const errors = [];
    if (!d.firstname) errors.push('กรุณากรอกชื่อ !!!');
    if (!d.lastname) errors.push('กรุณากรอกนามสกุล !!!');
    if (!d.email) errors.push('กรุณากรอกอีเมล !!!');
    if (!d.phone) errors.push('กรุณากรอกเบอร์โทรศัพท์ !!!');
    return errors;
};

async function submitData() {
    const messageDOM = document.getElementById('message');
    const userData = {
        firstname: document.getElementById('firstname').value.trim(),
        lastname: document.getElementById('lastname').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
    };
    try {
        const errors = validateData(userData);
        if (errors.length > 0) throw { message: 'กรุณากรอกข้อมูลให้ครบถ้วน !!!', errors };

        showLoader('กำลังตรวจสอบข้อมูล...');

        if (mode === 'CREATE') {
            const checkRes = await axios.get(`${BASE_URL}/users?email=${encodeURIComponent(userData.email)}`);
            const existingUsers = Array.isArray(checkRes.data) ? checkRes.data : [checkRes.data];
            const isEmailTaken = existingUsers.some(u => u && u.email === userData.email);
            if (isEmailTaken) {
                hideLoader();
                messageDOM.innerHTML = errorBox('อีเมลนี้ถูกใช้งานไปแล้ว กรุณาใช้เมลอื่นหรือเข้าสู่ระบบ');
                return;
            }
            showLoader('กำลังบันทึกข้อมูล...');
            const response = await axios.post(`${BASE_URL}/users`, userData);
            const user = response.data.user || response.data;
            saveUserAndRedirect(user);
        } else {
            await axios.put(`${BASE_URL}/users/${selectedId}`, userData);
            showSuccess('บันทึกข้อมูลสำเร็จ!');
            setTimeout(() => { window.location.href = '/frontend/pages/home/home.html'; }, 1500);
        }
    } catch (error) {
        hideLoader();
        let errorsArray = error.errors || [];
        if (error.response) {
            error.message = error.response.data?.message || 'เกิดข้อผิดพลาด';
            errorsArray = error.response.data?.errors || [];
        }
        let html = `<div class="p-3 bg-red-100 text-red-700 rounded-lg"><div class="font-semibold text-sm">${error.message || 'เกิดข้อผิดพลาด'}</div>`;
        if (errorsArray.length) {
            html += `<ul class="list-disc list-inside mt-1 text-xs">`;
            errorsArray.forEach(e => { html += `<li>${e}</li>`; });
            html += `</ul>`;
        }
        html += `</div>`;
        messageDOM.innerHTML = html;
    }
}

function saveUserAndRedirect(user) {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('user_id', String(user.id));
    addNotification(`ยินดีต้อนรับ ${user.firstname || 'สมาชิก'}! 🎉`, 'success');
    showSuccess('เข้าสู่ระบบสำเร็จ!');
    setTimeout(() => { window.location.href = '/frontend/pages/home/home.html'; }, 1500);
}

function showLoader(text) {
    const overlay = document.getElementById('loading-overlay');
    const spinner = document.getElementById('spinner');
    const checkmark = document.getElementById('checkmark');
    const loadingText = document.getElementById('loading-text');
    overlay.classList.add('show');
    spinner.style.display = 'block';
    checkmark.classList.remove('show');
    loadingText.innerText = text;
}

function hideLoader() {
    document.getElementById('loading-overlay').classList.remove('show');
}

function showSuccess(text) {
    const spinner = document.getElementById('spinner');
    const checkmark = document.getElementById('checkmark');
    const loadingText = document.getElementById('loading-text');
    spinner.style.display = 'none';
    checkmark.classList.add('show');
    loadingText.innerText = text;
}

function errorBox(msg) {
    return `<div class="p-3 bg-red-100 text-red-700 rounded-lg font-semibold text-sm">${msg}</div>`;
}
// --- ১. ডাবল সিকিউরিটি চেক ---
const targetRedirectLink = 'index.html';
const isLogged = sessionStorage.getItem('tbdits_logged_in');
const loggedInUser = JSON.parse(sessionStorage.getItem('tbdits_user') || 'null');

if (!isLogged || !loggedInUser) {
    window.location.replace(targetRedirectLink);
}

// --- ২. পেজ ভিজিবল করা ---
document.body.style.display = 'flex';

const userDisplay = document.getElementById('userDisplay');
if (loggedInUser && loggedInUser.username) {
    userDisplay.textContent = loggedInUser.username;
}

const userProfileBtn = document.getElementById('userProfileBtn');
const userDropdownMenu = document.getElementById('userDropdownMenu');

userProfileBtn.onclick = (e) => {
    e.stopPropagation();
    userDropdownMenu.classList.toggle('show');
};

window.onclick = () => {
    if (userDropdownMenu.classList.contains('show')) {
        userDropdownMenu.classList.remove('show');
    }
};

// সম্পূর্ণ সেশন ক্লিয়ার করে লগআউট করা
function handleLogout() {
    sessionStorage.removeItem('tbdits_active_windows');
    sessionStorage.removeItem('tbdits_logged_in');
    sessionStorage.removeItem('tbdits_user');
    window.location.replace(targetRedirectLink);
}

document.getElementById('dropdownLogoutBtn').onclick = handleLogout;

// --- Smart & Enterprise Password Change Popup Modal ---
function analyzePassword(pw) {
    const val = pw || '';
    const checks = {
        minLen: val.length >= 4,
        strongLen: val.length >= 8,
        mixedCase: /[A-Z]/.test(val) && /[a-z]/.test(val),
        numOrSym: /[0-9]/.test(val) || /[^A-Za-z0-9]/.test(val)
    };

    if (!val) {
        return { score: 0, label: 'Ready', color: '#94a3b8', width: '0%', checks };
    }

    const points =
        (checks.minLen ? 1 : 0) +
        (checks.strongLen ? 1 : 0) +
        (checks.mixedCase ? 1 : 0) +
        (checks.numOrSym ? 1 : 0);

    if (points <= 1) {
        return { score: 1, label: 'Weak', color: '#ef4444', width: '33%', checks };
    }
    if (points <= 2) {
        return { score: 2, label: 'Medium', color: '#f59e0b', width: '66%', checks };
    }
    return { score: 3, label: 'Strong', color: '#10b981', width: '100%', checks };
}

function ensurePasswordChangeModal() {
    let overlay = document.getElementById('dashboardPasswordModalOverlay');
    if (overlay) return overlay;

    if (!document.getElementById('dashboardPasswordModalStyle')) {
        const style = document.createElement('style');
        style.id = 'dashboardPasswordModalStyle';
        style.textContent = `
            #dashboardPasswordModalOverlay {
                display: none;
                position: fixed;
                inset: 0;
                background: rgba(15, 23, 42, 0.68);
                backdrop-filter: blur(8px);
                z-index: 12000;
                justify-content: center;
                align-items: center;
                padding: 16px;
                animation: dashPwPopIn 0.18s cubic-bezier(0.16, 1, 0.3, 1);
            }
            @keyframes dashPwPopIn {
                from { opacity: 0; transform: translateY(8px) scale(0.985); }
                to { opacity: 1; transform: translateY(0) scale(1); }
            }
            #dashboardPasswordModalOverlay.open {
                display: flex;
            }
            #dashboardPasswordModalCard {
                background: #ffffff;
                color: #0f172a;
                width: 100%;
                max-width: 456px;
                border-radius: 22px;
                overflow: hidden;
                box-shadow: 0 30px 70px rgba(2, 6, 23, 0.42), 0 0 0 1px rgba(226, 232, 240, 0.95);
                font-family: 'Plus Jakarta Sans', Arial, sans-serif;
            }
            .dash-pw-header {
                background: linear-gradient(135deg, #0b132b 0%, #172554 50%, #1d4ed8 100%);
                padding: 20px 24px;
                color: #ffffff;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 14px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.12);
            }
            .dash-pw-header-copy {
                flex: 1;
                min-width: 0;
            }
            .dash-pw-header h3 {
                margin: 0;
                font-size: 19px;
                font-weight: 800;
                line-height: 1.25;
                letter-spacing: -0.25px;
                color: #ffffff;
            }
            .dash-pw-subtext {
                margin: 5px 0 0 0;
                font-size: 12.5px;
                line-height: 1.4;
                color: rgba(219, 234, 254, 0.92);
                font-weight: 500;
            }
            .dash-pw-user-pill {
                flex-shrink: 0;
                background: rgba(255, 255, 255, 0.14);
                border: 1px solid rgba(255, 255, 255, 0.25);
                color: #eff6ff;
                font-size: 11.5px;
                font-weight: 700;
                line-height: 1;
                padding: 8px 13px;
                border-radius: 999px;
                white-space: nowrap;
                box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18);
            }
            .dash-pw-body {
                padding: 20px 24px 22px;
                background: #ffffff;
            }
            .dash-pw-group {
                margin-bottom: 14px;
            }
            .dash-pw-label-row {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 6px;
            }
            .dash-pw-label-row label {
                font-size: 12px;
                font-weight: 700;
                color: #1e293b;
                letter-spacing: 0.15px;
                margin: 0;
            }
            .dash-pw-match-badge {
                font-size: 11px;
                font-weight: 700;
                padding: 2px 9px;
                border-radius: 999px;
                display: none;
            }
            .dash-pw-match-badge.show {
                display: inline-block;
            }
            .dash-pw-match-ok {
                background: #dcfce7;
                color: #15803d;
            }
            .dash-pw-match-no {
                background: #fee2e2;
                color: #b91c1c;
            }
            .dash-pw-input-wrap {
                position: relative;
                display: flex;
                align-items: center;
            }
            .dash-pw-field-icon {
                position: absolute;
                left: 12px;
                color: #64748b;
                font-size: 17px;
                pointer-events: none;
                display: flex;
                align-items: center;
                transition: color 0.15s ease;
            }
            .dash-pw-input-wrap input {
                width: 100%;
                padding: 10.5px 42px 10.5px 38px;
                border: 1.5px solid #cbd5e1;
                border-radius: 11px;
                font-size: 13.5px;
                color: #0f172a;
                background: #f8fafc;
                box-sizing: border-box;
                outline: none;
                transition: border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
            }
            .dash-pw-input-wrap input:focus {
                background: #ffffff;
                border-color: #2563eb;
                box-shadow: 0 0 0 3.5px rgba(37, 99, 235, 0.14);
            }
            .dash-pw-input-wrap input:focus + .dash-pw-toggle-btn,
            .dash-pw-input-wrap:focus-within .dash-pw-field-icon {
                color: #2563eb;
            }
            .dash-pw-toggle-btn {
                position: absolute;
                right: 7px;
                background: transparent;
                border: none;
                color: #64748b;
                width: 30px;
                height: 30px;
                border-radius: 8px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 18px;
                transition: color 0.15s ease, background-color 0.15s ease;
            }
            .dash-pw-toggle-btn:hover {
                color: #1e3a8a;
                background: #e2e8f0;
            }
            .dash-pw-meter {
                margin-top: 8px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
            }
            .dash-pw-meter-bar {
                flex: 1;
                height: 6px;
                background: #e2e8f0;
                border-radius: 999px;
                overflow: hidden;
            }
            .dash-pw-meter-fill {
                height: 100%;
                width: 0%;
                transition: width 0.25s ease, background-color 0.25s ease;
                border-radius: 999px;
            }
            .dash-pw-meter-text {
                font-size: 11px;
                font-weight: 700;
                color: #64748b;
                min-width: 56px;
                text-align: right;
            }
            .dash-pw-checklist {
                margin-top: 9px;
                padding: 10px 12px;
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 12px;
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 6px 12px;
            }
            .dash-pw-req-item {
                font-size: 11.5px;
                font-weight: 600;
                color: #64748b;
                display: flex;
                align-items: center;
                gap: 6px;
                transition: color 0.15s ease;
            }
            .dash-pw-req-item.met {
                color: #15803d;
            }
            .dash-pw-req-item i {
                font-size: 14px;
                flex-shrink: 0;
            }
            .dash-pw-msg {
                font-size: 12.5px;
                font-weight: 600;
                min-height: 18px;
                margin-top: 10px;
                margin-bottom: 10px;
                padding: 0 2px;
            }
            .dash-pw-error {
                color: #dc2626;
            }
            .dash-pw-success-card {
                display: none;
                text-align: center;
                padding: 14px 8px 6px;
            }
            .dash-pw-success-card.show {
                display: block;
            }
            .dash-pw-success-badge {
                width: 58px;
                height: 58px;
                margin: 0 auto 12px;
                border-radius: 50%;
                background: #dcfce7;
                color: #15803d;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 32px;
                box-shadow: 0 8px 22px rgba(21, 128, 61, 0.2);
            }
            .dash-pw-success-title {
                font-size: 17.5px;
                font-weight: 800;
                color: #14532d;
                margin-bottom: 6px;
            }
            .dash-pw-success-desc {
                font-size: 13px;
                color: #475569;
                line-height: 1.55;
                margin-bottom: 12px;
            }
            .dash-pw-meta-box {
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 12px;
                padding: 11px 14px;
                font-size: 12px;
                color: #334155;
                margin-bottom: 16px;
                text-align: left;
                line-height: 1.65;
            }
            .dash-pw-actions {
                display: flex;
                align-items: center;
                justify-content: flex-end;
                gap: 10px;
                margin-top: 6px;
                padding-top: 10px;
                border-top: 1px solid #f1f5f9;
            }
            .dash-pw-btn {
                padding: 9.5px 18px;
                border-radius: 11px;
                font-size: 13px;
                font-weight: 700;
                line-height: 1.2;
                cursor: pointer;
                border: 1px solid #cbd5e1;
                background: #ffffff;
                color: #334155;
                white-space: nowrap;
                transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
            }
            .dash-pw-btn:hover {
                background: #f1f5f9;
                color: #0f172a;
            }
            #dashboardPasswordModalCard .dash-pw-btn-primary,
            #dashboardPasswordModalCard .dash-pw-btn-primary:hover,
            #dashboardPasswordModalCard .dash-pw-btn-primary:focus,
            #dashboardPasswordModalCard .dash-pw-btn-primary:active {
                background: #1d4ed8;
                background-image: none;
                border-color: #1d4ed8;
                color: #ffffff;
                box-shadow: 0 4px 14px rgba(29, 78, 216, 0.25);
                filter: none;
                opacity: 1;
            }
            #dashboardPasswordModalCard .dash-pw-btn-primary:hover {
                background: #1e40af;
                border-color: #1e40af;
                color: #ffffff;
            }
            #dashboardPasswordModalCard .dash-pw-btn-primary:disabled {
                background: #60a5fa;
                border-color: #60a5fa;
                color: #ffffff;
                cursor: not-allowed;
                box-shadow: none;
            }
        `;
        document.head.appendChild(style);
    }

    overlay = document.createElement('div');
    overlay.id = 'dashboardPasswordModalOverlay';
    overlay.innerHTML = `
        <div id="dashboardPasswordModalCard">
            <div class="dash-pw-header">
                <div class="dash-pw-header-copy">
                    <h3>Change Password</h3>

                </div>
                <span class="dash-pw-user-pill" id="dashPwUserPill">Account: -</span>
            </div>
            <div class="dash-pw-body">
                <form id="dashChangePasswordForm">
                    <div class="dash-pw-group">
                        <div class="dash-pw-label-row">
                            <label for="dashCurrentPassword">Current Password</label>
                        </div>
                        <div class="dash-pw-input-wrap">
                            <span class="dash-pw-field-icon"><i class='bx bx-key'></i></span>
                            <input type="password" id="dashCurrentPassword" placeholder="Enter current password" required />
                            <button type="button" class="dash-pw-toggle-btn" data-target="dashCurrentPassword" title="Show / Hide Password">
                                <i class='bx bx-show'></i>
                            </button>
                        </div>
                    </div>

                    <div class="dash-pw-group">
                        <div class="dash-pw-label-row">
                            <label for="dashNewPassword">New Password</label>
                        </div>
                        <div class="dash-pw-input-wrap">
                            <span class="dash-pw-field-icon"><i class='bx bx-lock-open-alt'></i></span>
                            <input type="password" id="dashNewPassword" placeholder="Enter new password (min 4 chars)" required />
                            <button type="button" class="dash-pw-toggle-btn" data-target="dashNewPassword" title="Show / Hide Password">
                                <i class='bx bx-show'></i>
                            </button>
                        </div>
                        <div class="dash-pw-meter">
                            <div class="dash-pw-meter-bar">
                                <div class="dash-pw-meter-fill" id="dashPwMeterFill"></div>
                            </div>
                            <span class="dash-pw-meter-text" id="dashPwMeterText">Ready</span>
                        </div>
                        <div class="dash-pw-checklist">
                            <div class="dash-pw-req-item" id="reqMinLen"><i class='bx bx-circle'></i><span>Min 4 characters</span></div>
                            <div class="dash-pw-req-item" id="reqStrongLen"><i class='bx bx-circle'></i><span>8+ characters</span></div>
                            <div class="dash-pw-req-item" id="reqMixedCase"><i class='bx bx-circle'></i><span>Upper & lower case</span></div>
                            <div class="dash-pw-req-item" id="reqNumSym"><i class='bx bx-circle'></i><span>Number or symbol</span></div>
                        </div>
                    </div>

                    <div class="dash-pw-group">
                        <div class="dash-pw-label-row">
                            <label for="dashConfirmPassword">Confirm New Password</label>
                            <span class="dash-pw-match-badge" id="dashPwMatchBadge"></span>
                        </div>
                        <div class="dash-pw-input-wrap">
                            <span class="dash-pw-field-icon"><i class='bx bx-check-shield'></i></span>
                            <input type="password" id="dashConfirmPassword" placeholder="Re-enter new password to verify" required />
                            <button type="button" class="dash-pw-toggle-btn" data-target="dashConfirmPassword" title="Show / Hide Password">
                                <i class='bx bx-show'></i>
                            </button>
                        </div>
                    </div>

                    <div id="dashPwStatusMsg" class="dash-pw-msg"></div>
                    <div class="dash-pw-actions">
                        <button type="button" id="dashCancelPasswordBtn" class="dash-pw-btn">Cancel</button>
                        <button type="submit" id="dashSavePasswordBtn" class="dash-pw-btn dash-pw-btn-primary">Update Password</button>
                    </div>
                </form>

                <div id="dashPwSuccessCard" class="dash-pw-success-card">
                    <div class="dash-pw-success-badge"><i class='bx bx-check'></i></div>
                    <div class="dash-pw-success-title">Password Updated Successfully!</div>
                    <div class="dash-pw-success-desc">
                        Your new password is now active. Use it on your next login.
                    </div>
                    <div class="dash-pw-meta-box" id="dashPwMetaBox"></div>
                    <div class="dash-pw-actions" style="justify-content:center; border-top:none; padding-top:0;">
                        <button type="button" id="dashDonePasswordBtn" class="dash-pw-btn dash-pw-btn-primary">Done</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    const form = document.getElementById('dashChangePasswordForm');
    const successCard = document.getElementById('dashPwSuccessCard');
    const metaBox = document.getElementById('dashPwMetaBox');
    const currInput = document.getElementById('dashCurrentPassword');
    const newInput = document.getElementById('dashNewPassword');
    const confInput = document.getElementById('dashConfirmPassword');
    const msgEl = document.getElementById('dashPwStatusMsg');
    const cancelBtn = document.getElementById('dashCancelPasswordBtn');
    const doneBtn = document.getElementById('dashDonePasswordBtn');
    const saveBtn = document.getElementById('dashSavePasswordBtn');
    const meterFill = document.getElementById('dashPwMeterFill');
    const meterText = document.getElementById('dashPwMeterText');
    const matchBadge = document.getElementById('dashPwMatchBadge');

    const reqMinLen = document.getElementById('reqMinLen');
    const reqStrongLen = document.getElementById('reqStrongLen');
    const reqMixedCase = document.getElementById('reqMixedCase');
    const reqNumSym = document.getElementById('reqNumSym');

    function setReqState(el, isMet) {
        if (!el) return;
        el.classList.toggle('met', isMet);
        const icon = el.querySelector('i');
        if (icon) {
            icon.className = isMet ? 'bx bxs-check-circle' : 'bx bx-circle';
        }
    }

    function resetVisibilityIcons() {
        overlay.querySelectorAll('.dash-pw-toggle-btn').forEach(btn => {
            const targetId = btn.getAttribute('data-target');
            const inp = document.getElementById(targetId);
            if (inp) inp.type = 'password';
            const icon = btn.querySelector('i');
            if (icon) icon.className = 'bx bx-show';
        });
    }

    function updateStrengthAndMatch() {
        const info = analyzePassword(newInput.value);
        if (meterFill) {
            meterFill.style.width = info.width;
            meterFill.style.backgroundColor = info.color;
        }
        if (meterText) {
            meterText.textContent = info.label;
            meterText.style.color = info.color;
        }

        setReqState(reqMinLen, info.checks.minLen);
        setReqState(reqStrongLen, info.checks.strongLen);
        setReqState(reqMixedCase, info.checks.mixedCase);
        setReqState(reqNumSym, info.checks.numOrSym);

        if (matchBadge) {
            if (!confInput.value) {
                matchBadge.className = 'dash-pw-match-badge';
                matchBadge.textContent = '';
            } else if (newInput.value === confInput.value) {
                matchBadge.className = 'dash-pw-match-badge show dash-pw-match-ok';
                matchBadge.textContent = 'Matched';
            } else {
                matchBadge.className = 'dash-pw-match-badge show dash-pw-match-no';
                matchBadge.textContent = 'Not matched';
            }
        }
    }

    newInput.addEventListener('input', updateStrengthAndMatch);
    confInput.addEventListener('input', updateStrengthAndMatch);

    overlay.querySelectorAll('.dash-pw-toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const inp = document.getElementById(targetId);
            const icon = btn.querySelector('i');
            if (!inp) return;
            const isHidden = inp.type === 'password';
            inp.type = isHidden ? 'text' : 'password';
            if (icon) icon.className = isHidden ? 'bx bx-hide' : 'bx bx-show';
        });
    });

    function closeModal() {
        resetVisibilityIcons();
        overlay.classList.remove('open');
    }

    cancelBtn.addEventListener('click', closeModal);
    doneBtn.addEventListener('click', closeModal);

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const currPass = currInput.value;
        const newPass = newInput.value;
        const confPass = confInput.value;

        msgEl.className = 'dash-pw-msg dash-pw-error';

        if (!currPass) {
            msgEl.textContent = 'Please enter your current password.';
            currInput.focus();
            return;
        }
        if (newPass.length < 4) {
            msgEl.textContent = 'New password must be at least 4 characters.';
            newInput.focus();
            return;
        }
        if (newPass !== confPass) {
            msgEl.textContent = 'New password and confirm password do not match.';
            confInput.focus();
            return;
        }
        if (currPass === newPass) {
            msgEl.textContent = 'New password must be different from current password.';
            newInput.focus();
            return;
        }

        saveBtn.disabled = true;
        saveBtn.textContent = 'Updating...';
        msgEl.textContent = '';

        try {
            if (typeof window.updateUserPasswordInFirebase === 'function') {
                await window.updateUserPasswordInFirebase(currPass, newPass);
            } else {
                const latestSessionUser = JSON.parse(sessionStorage.getItem('tbdits_user') || 'null') || loggedInUser;
                if (latestSessionUser && latestSessionUser.password && String(latestSessionUser.password) !== String(currPass)) {
                    throw new Error('Current password is incorrect.');
                }
                const updatedUser = { ...(latestSessionUser || {}), password: newPass };
                sessionStorage.setItem('tbdits_user', JSON.stringify(updatedUser));
            }

            const currentSessionUser = JSON.parse(sessionStorage.getItem('tbdits_user') || 'null') || loggedInUser;
            const activeAccount = (currentSessionUser && (currentSessionUser.username || currentSessionUser.userId)) || 'User';
            const updatedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            resetVisibilityIcons();
            form.style.display = 'none';
            if (metaBox) {
                metaBox.innerHTML = `<div><strong>Account:</strong> ${activeAccount}</div><div><strong>Status:</strong> Updated at ${updatedAt}</div>`;
            }
            successCard.classList.add('show');
        } catch (err) {
            msgEl.className = 'dash-pw-msg dash-pw-error';
            msgEl.textContent = err.message || 'Failed to update password.';
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = 'Update Password';
        }
    });

    overlay._resetModal = () => {
        form.reset();
        form.style.display = 'block';
        successCard.classList.remove('show');
        resetVisibilityIcons();
        updateStrengthAndMatch();
        msgEl.textContent = '';
        msgEl.className = 'dash-pw-msg';
    };

    return overlay;
}

document.getElementById('changePasswordBtn').onclick = (e) => {
    e.stopPropagation();
    userDropdownMenu.classList.remove('show');

    const overlay = ensurePasswordChangeModal();
    const currentSessionUser = JSON.parse(sessionStorage.getItem('tbdits_user') || 'null') || loggedInUser;
    const uname = (currentSessionUser && (currentSessionUser.username || currentSessionUser.userId)) || 'User';

    const pillEl = document.getElementById('dashPwUserPill');
    const currInput = document.getElementById('dashCurrentPassword');

    if (pillEl) pillEl.textContent = `Account: ${uname}`;
    if (typeof overlay._resetModal === 'function') {
        overlay._resetModal();
    }

    overlay.classList.add('open');
    setTimeout(() => currInput && currInput.focus(), 50);
};

// --- ৩. ফিচার লিস্ট ও গ্রিড রেন্ডারিং ---
const features = [
    { id: 'reports', label: 'Sales Reports', icon: 'bx bxs-file', link: 'reports.html' },
    { id: 'sales', label: 'Sales of Point', icon: 'bx bxs-cart', link: 'ColudPOS.html' },
    { id: 'customers', label: 'Customers', icon: 'bx bxs-user', link: 'customers.html' },
    { id: 'products', label: 'Products', icon: 'bx bxs-box', link: 'products.html' },
    { id: 'user-permission', label: 'User Control', icon: 'bx bxs-user-check', link: 'UserControl.html' },
    { id: 'inventory', label: 'Inventory', icon: 'bx bxs-data', link: 'inventory.html' },
    { id: 'help', label: 'Help', icon: 'bx bxs-help-circle', link: 'help.html' },
    { id: 'logout', label: 'Logout', icon: 'bx bxs-log-out-circle' }
];

const iconGrid = document.getElementById('iconGrid');
const popupManager = document.getElementById('popupManager');
const minimizedDock = document.getElementById('minimizedDock');

// Admin role dynamic check
const isFullAccess = loggedInUser && (loggedInUser.role === 'admin' || loggedInUser.username === 'jems');
const userPermissions = Array.isArray(loggedInUser && loggedInUser.permissions)
    ? loggedInUser.permissions
    : (Array.isArray(loggedInUser && loggedInUser.privileges) ? loggedInUser.privileges : []);
if (isFullAccess) {
    iconGrid.classList.add('full-access');
} else {
    iconGrid.classList.add('partial-access');
}

let activeWindowsState = JSON.parse(sessionStorage.getItem('tbdits_active_windows')) || {};

iconGrid.innerHTML = '';
features.forEach(f => {
    if (!isFullAccess && !userPermissions.includes(f.label)) return;

    const card = document.createElement('div');
    card.className = 'icon-card';
    card.innerHTML = `<i class='${f.icon}'></i><span>${f.label}</span>`;
    card.onclick = () => {
        if (f.id === 'logout') {
            handleLogout();
        } else if (f.link) {
            openPopup(f.id, f.label, f.link, 'open');
        }
    };
    iconGrid.appendChild(card);
});

const renderedCardsCount = iconGrid.querySelectorAll('.icon-card').length;
iconGrid.classList.remove('single-row', 'full-access', 'partial-access');

if (renderedCardsCount <= 4) {
    iconGrid.classList.add('single-row');
} else if (isFullAccess) {
    iconGrid.classList.add('full-access');
} else {
    iconGrid.classList.add('partial-access');
}

const openWindows = {};


function saveState() {
    const stateObj = {};
    for (let id in openWindows) {
        stateObj[id] = {
            label: openWindows[id].label,
            link: openWindows[id].link,
            status: openWindows[id].status
        };
    }
    sessionStorage.setItem('tbdits_active_windows', JSON.stringify(stateObj));
}

function openPopup(id, label, link, status = 'open') {
    if (openWindows[id]) {
        openWindows[id].status = status;
        if (status === 'open') {
            openWindows[id].overlay.style.display = 'flex';
            if (openWindows[id].dockItem) {
                openWindows[id].dockItem.remove();
                openWindows[id].dockItem = null;
            }
        } else {
            openWindows[id].overlay.style.display = 'none';
            createDockItem(id);
        }
        saveState();
        return;
    }

    const overlay = document.createElement('div');
    overlay.style.cssText = "position: fixed; top:0; left:0; width:100%; height:100%; background: rgba(0,0,0,0.6); z-index: 9999; display: flex; justify-content: center; align-items: center;";

    const content = document.createElement('div');
    content.style.cssText = "width: 100%; height: 100%; background: #e4ebf5; position: relative; display: flex; flex-direction: column; box-shadow: 0 10px 30px rgba(0,0,0,0.3);";

    const topBar = document.createElement('div');
    topBar.style.cssText = "height: 32px; background: #e4ebf5; border-bottom: 1px solid rgba(255,255,255,0.8); display: flex; align-items: center; justify-content: space-between; padding: 0 15px; box-shadow: 0px 2px 6px rgba(203, 205, 209, 0.4); z-index: 1000;";

    const titleSpan = document.createElement('span');
    titleSpan.textContent = label;
    titleSpan.style.cssText = "font-family: Arial, sans-serif; font-size: 15px; font-weight: 700; color: #1e3a8a; letter-spacing: 0.5px;";

    const btnGroup = document.createElement('div');
    btnGroup.style.cssText = "display: flex; gap: 6px;";

    const minBtn = document.createElement('button');
    minBtn.innerHTML = "<i class='bx bx-minus'></i>";
    minBtn.title = "Minimize";
    minBtn.style.cssText = "background: #e4ebf5; color: #1e3a8a; border: none; width: 22px; height: 22px; border-radius: 5px; cursor: pointer; font-size: 13px; font-weight: bold; display: flex; align-items: center; justify-content: center; box-shadow: 2px 2px 5px #cbced1, -2px -2px 5px #ffffff; transition: all 0.2s;";
    minBtn.onclick = () => minimizeWindow(id);

    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = "<i class='bx bx-x'></i>";
    closeBtn.title = "Close";
    closeBtn.style.cssText = "background: #e4ebf5; color: #ef4444; border: none; width: 22px; height: 22px; border-radius: 5px; cursor: pointer; font-size: 16px; font-weight: bold; display: flex; align-items: center; justify-content: center; box-shadow: 2px 2px 5px #cbced1, -2px -2px 5px #ffffff; transition: all 0.2s;";
    closeBtn.onclick = () => closeWindow(id);

    btnGroup.appendChild(minBtn);
    btnGroup.appendChild(closeBtn);
    topBar.appendChild(titleSpan);
    topBar.appendChild(btnGroup);

    const iframe = document.fromElement ? null : document.createElement('iframe');
    iframe.src = link;
    iframe.style.cssText = "width:100%; flex: 1; border:none; background: #fff;";

    content.appendChild(topBar);
    content.appendChild(iframe);
    overlay.appendChild(content);
    popupManager.appendChild(overlay);

    openWindows[id] = { overlay: overlay, label: label, link: link, status: status, dockItem: null };

    if (status === 'minimized') {
        overlay.style.display = 'none';
        createDockItem(id);
    } else {
        overlay.style.display = 'flex';
    }
    saveState();
}

function minimizeWindow(id) {
    const win = openWindows[id];
    if (!win) return;

    win.overlay.style.display = 'none';
    win.status = 'minimized';
    createDockItem(id);
    saveState();
}

function createDockItem(id) {
    const win = openWindows[id];
    if (!win) return;

    if (win.dockItem) {
        win.dockItem.remove();
    }

    const dockItem = document.createElement('div');
    dockItem.style.cssText = "pointer-events: auto; background: #e4ebf5; color: #1e3a8a; padding: 8px 14px; border-radius: 10px; box-shadow: 4px 4px 10px #cbced1, -4px -4px 10px #ffffff; cursor: pointer; display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 12px; border: 1px solid rgba(255,255,255,0.8); transition: all 0.2s;";
    dockItem.innerHTML = `<i class='bx bx-window-alt' style="font-size: 15px; color: #275efe;"></i><span>${win.label}</span><i class='bx bx-expand' style="font-size: 13px; color: #627490; margin-left: 3px;"></i>`;

    dockItem.onclick = () => {
        win.overlay.style.display = 'flex';
        win.status = 'open';
        dockItem.remove();
        win.dockItem = null;
        saveState();
    };

    minimizedDock.appendChild(dockItem);
    win.dockItem = dockItem;
}

function closeWindow(id) {
    const win = openWindows[id];
    if (!win) return;

    win.overlay.remove();
    if (win.dockItem) {
        win.dockItem.remove();
    }
    delete openWindows[id];
    saveState();
}

window.addEventListener('DOMContentLoaded', () => {
    if (activeWindowsState) {
        for (let id in activeWindowsState) {
            const item = activeWindowsState[id];
            if (item.status === 'open' || item.status === 'minimized') {
                openPopup(id, item.label, item.link, item.status);
            }
        }
    }
});

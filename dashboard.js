const targetRedirectLink = 'index.html';
const isLogged = sessionStorage.getItem('tbdits_logged_in');
const loggedInUser = JSON.parse(sessionStorage.getItem('tbdits_user') || 'null');

if (!isLogged || !loggedInUser) {
    window.location.replace(targetRedirectLink);
}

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

// --- Password Change Popup Modal (Self-contained) ---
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
                background: rgba(15, 23, 42, 0.55);
                z-index: 12000;
                justify-content: center;
                align-items: center;
                padding: 16px;
            }
            #dashboardPasswordModalOverlay.open {
                display: flex;
            }
            #dashboardPasswordModalCard {
                background: #ffffff;
                color: #0f172a;
                width: 100%;
                max-width: 400px;
                border-radius: 12px;
                padding: 22px 24px;
                box-shadow: 0 20px 45px rgba(15, 23, 42, 0.28);
                border: 1px solid #e2e8f0;
                font-family: 'Plus Jakarta Sans', Arial, sans-serif;
            }
            #dashboardPasswordModalCard h3 {
                margin: 0 0 4px 0;
                font-size: 18px;
                font-weight: 700;
                color: #1e3a8a;
                display: flex;
                align-items: center;
                gap: 8px;
            }
            .dash-pw-subtext {
                font-size: 12px;
                color: #64748b;
                margin-bottom: 14px;
            }
            .dash-pw-group {
                margin-bottom: 12px;
            }
            .dash-pw-group label {
                display: block;
                font-size: 12px;
                font-weight: 600;
                color: #334155;
                margin-bottom: 5px;
            }
            .dash-pw-group input {
                width: 100%;
                padding: 9px 11px;
                border: 1px solid #cbd5e1;
                border-radius: 8px;
                font-size: 13px;
                color: #0f172a;
                box-sizing: border-box;
                outline: none;
            }
            .dash-pw-group input:focus {
                border-color: #2563eb;
                box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
            }
            .dash-pw-msg {
                font-size: 12px;
                font-weight: 600;
                min-height: 18px;
                margin-bottom: 10px;
            }
            .dash-pw-error {
                color: #dc2626;
            }
            .dash-pw-success {
                color: #16a34a;
            }
            .dash-pw-actions {
                display: flex;
                justify-content: flex-end;
                gap: 8px;
                margin-top: 6px;
            }
            .dash-pw-btn {
                padding: 8px 14px;
                border-radius: 8px;
                font-size: 13px;
                font-weight: 600;
                cursor: pointer;
                border: 1px solid #cbd5e1;
                background: #f8fafc;
                color: #334155;
            }
            .dash-pw-btn-primary {
                background: #2563eb;
                border-color: #2563eb;
                color: #ffffff;
            }
            .dash-pw-btn-primary:hover {
                background: #1d4ed8;
            }
            .dash-pw-btn-primary:disabled {
                opacity: 0.65;
                cursor: not-allowed;
            }
        `;
        document.head.appendChild(style);
    }

    overlay = document.createElement('div');
    overlay.id = 'dashboardPasswordModalOverlay';
    overlay.innerHTML = `
        <div id="dashboardPasswordModalCard">
            <h3><i class='bx bxs-key'></i> Change Password</h3>
            <p class="dash-pw-subtext" id="dashPwUserLabel">Account: -</p>
            <form id="dashChangePasswordForm">
                <div class="dash-pw-group">
                    <label for="dashCurrentPassword">Current Password</label>
                    <input type="password" id="dashCurrentPassword" placeholder="Enter current password" required />
                </div>
                <div class="dash-pw-group">
                    <label for="dashNewPassword">New Password</label>
                    <input type="password" id="dashNewPassword" placeholder="Enter new password (min 4 chars)" required />
                </div>
                <div class="dash-pw-group">
                    <label for="dashConfirmPassword">Confirm New Password</label>
                    <input type="password" id="dashConfirmPassword" placeholder="Re-enter new password" required />
                </div>
                <div id="dashPwStatusMsg" class="dash-pw-msg"></div>
                <div class="dash-pw-actions">
                    <button type="button" id="dashCancelPasswordBtn" class="dash-pw-btn">Cancel</button>
                    <button type="submit" id="dashSavePasswordBtn" class="dash-pw-btn dash-pw-btn-primary">Update Password</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(overlay);

    const form = document.getElementById('dashChangePasswordForm');
    const currInput = document.getElementById('dashCurrentPassword');
    const newInput = document.getElementById('dashNewPassword');
    const confInput = document.getElementById('dashConfirmPassword');
    const msgEl = document.getElementById('dashPwStatusMsg');
    const cancelBtn = document.getElementById('dashCancelPasswordBtn');
    const saveBtn = document.getElementById('dashSavePasswordBtn');

    function closeModal() {
        overlay.classList.remove('open');
    }

    cancelBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
    });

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

            msgEl.className = 'dash-pw-msg dash-pw-success';
            msgEl.textContent = 'Password updated successfully!';
            setTimeout(() => {
                closeModal();
            }, 900);
        } catch (err) {
            msgEl.className = 'dash-pw-msg dash-pw-error';
            msgEl.textContent = err.message || 'Failed to update password.';
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = 'Update Password';
        }
    });

    return overlay;
}

document.getElementById('changePasswordBtn').onclick = (e) => {
    e.stopPropagation();
    userDropdownMenu.classList.remove('show');

    const overlay = ensurePasswordChangeModal();
    const currentSessionUser = JSON.parse(sessionStorage.getItem('tbdits_user') || 'null') || loggedInUser;
    const uname = (currentSessionUser && (currentSessionUser.username || currentSessionUser.userId)) || 'User';

    const labelEl = document.getElementById('dashPwUserLabel');
    const msgEl = document.getElementById('dashPwStatusMsg');
    const formEl = document.getElementById('dashChangePasswordForm');
    const currInput = document.getElementById('dashCurrentPassword');

    if (labelEl) labelEl.textContent = `Account: ${uname}`;
    if (msgEl) {
        msgEl.textContent = '';
        msgEl.className = 'dash-pw-msg';
    }
    if (formEl) formEl.reset();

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

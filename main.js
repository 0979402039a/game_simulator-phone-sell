import { state, addMoney, deductMoney, advanceTime, advanceDay, resetMonth } from './state.js';
import * as UI from './ui.js';
import { initLeaderboardListener, updatePlayerScore } from './firebase.js';

let gameLoopInterval = null;

document.addEventListener('DOMContentLoaded', () => {
    // Main Menu
    initLeaderboardListener();
    UI.updateMockLeaderboard('mock-leaderboard-menu');
    
    document.getElementById('start-btn').addEventListener('click', () => {
        const nameInput = document.getElementById('shop-name-input').value;
        if (nameInput.trim()) state.shopName = nameInput;
        
        updatePlayerScore();
        UI.showScreen('game-screen');
        UI.updateHUD();
    });

    // Shop Toggle
    document.getElementById('shop-toggle-btn').addEventListener('click', (e) => {
        if (!state.isShopOpen) {
            state.isShopOpen = true;
            e.target.textContent = "ปิดร้าน";
            e.target.classList.replace('success-btn', 'danger-btn');
            startGameLoop();
        } else {
            closeShop();
        }
    });

    // Tablet
    document.getElementById('tablet-btn').addEventListener('click', () => {
        document.getElementById('tablet-screen').classList.remove('hidden');
        renderTabletStore();
    });
    
    document.getElementById('close-tablet-btn').addEventListener('click', () => {
        document.getElementById('tablet-screen').classList.add('hidden');
    });

    // Tablet Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            if (e.target.dataset.tab === 'parts') {
                renderTabletStore();
            } else {
                renderTabletInventory();
            }
        });
    });

    // Workbench
    document.getElementById('close-workbench-btn').addEventListener('click', () => {
        document.getElementById('workbench-screen').classList.add('hidden');
    });
    
    document.getElementById('finish-job-btn').addEventListener('click', finishJob);

    // Month Summary
    document.getElementById('next-month-btn').addEventListener('click', () => {
        document.getElementById('summary-screen').classList.add('hidden');
        resetMonth();
        UI.updateHUD();
    });

    // Game Over
    document.getElementById('restart-btn').addEventListener('click', () => {
        location.reload();
    });
});

function startGameLoop() {
    UI.showNotification("เปิดร้านแล้ว ลูกค้าจะทยอยเข้ามา");
    gameLoopInterval = setInterval(() => {
        if (!state.isShopOpen) return;
        
        // Advance time 5 minutes every second (fast pace)
        const isEndOfDay = advanceTime(5);
        UI.updateHUD();
        
        if (isEndOfDay) {
            closeShop();
            handleEndOfDay();
            return;
        }

        // Random chance for customer
        if (!state.currentCustomer && Math.random() < 0.1) {
            spawnCustomer();
        }

    }, 1000);
}

function closeShop() {
    state.isShopOpen = false;
    const btn = document.getElementById('shop-toggle-btn');
    btn.textContent = "เปิดร้าน";
    btn.classList.replace('danger-btn', 'success-btn');
    clearInterval(gameLoopInterval);
    if (state.currentCustomer) {
        UI.hideCustomer();
        state.currentCustomer = null;
    }
}

function handleEndOfDay() {
    UI.showNotification("หมดเวลาเปิดร้าน สรุปยอดรายวัน...");
    const isEndOfMonth = advanceDay();
    UI.updateHUD();
    
    if (isEndOfMonth) {
        handleEndOfMonth();
    }
}

function handleEndOfMonth() {
    // Deduct rent
    const canPay = deductMoney(state.rent);
    
    if (!canPay) {
        document.getElementById('gameover-screen').classList.remove('hidden');
        return;
    }
    
    // Show Summary
    document.getElementById('summary-income').textContent = state.monthlyIncome.toLocaleString();
    document.getElementById('summary-expense').textContent = state.monthlyExpense.toLocaleString();
    
    const profit = state.monthlyIncome - state.monthlyExpense - state.rent;
    const profitEl = document.getElementById('summary-profit');
    profitEl.textContent = `฿${profit.toLocaleString()}`;
    profitEl.className = profit >= 0 ? 'profit-positive' : 'profit-negative';
    
    updatePlayerScore();
    UI.updateMockLeaderboard('summary-leaderboard');
    document.getElementById('summary-screen').classList.remove('hidden');
}

function spawnCustomer() {
    // Generate a random job
    const types = ['ซ่อมคอม (เปลี่ยน CPU)', 'อัปเกรด RAM', 'ประกอบคอมใหม่'];
    const jobType = types[Math.floor(Math.random() * types.length)];
    
    let dialogue = "";
    state.currentJob = { cpu: null, mb: null, ram: null, required: {} };

    if (jobType === 'ซ่อมคอม (เปลี่ยน CPU)') {
        dialogue = "คอมผมเปิดไม่ติด ช่างบอก CPU เสีย ช่วยเปลี่ยน CPU ให้หน่อยครับ (ใช้แบบประหยัดพอนะ)";
        state.currentJob.required = { type: 'cpu', id: 'cpu_budget', fee: 3000 };
    } else if (jobType === 'อัปเกรด RAM') {
        dialogue = "เล่นเกมกระตุกมาก ขอเพิ่ม RAM 16GB ครับ";
        state.currentJob.required = { type: 'ram', id: 'ram_16', fee: 2800 };
    } else {
        dialogue = "อยากได้คอมใหม่ทั้งชุด เอาแรงๆ สำหรับเล่นเกมครับ (ใส่ CPU Gaming, MB Pro, RAM 16GB)";
        state.currentJob.required = { type: 'build', ids: ['cpu_gaming', 'mb_pro', 'ram_16'], fee: 15000 };
    }
    
    state.currentCustomer = { dialogue, jobType };
    
    UI.showCustomer(dialogue);
    
    // Setup button listeners (remove old ones first)
    const acceptBtn = document.getElementById('accept-job-btn');
    const rejectBtn = document.getElementById('reject-job-btn');
    
    const newAcceptBtn = acceptBtn.cloneNode(true);
    const newRejectBtn = rejectBtn.cloneNode(true);
    acceptBtn.parentNode.replaceChild(newAcceptBtn, acceptBtn);
    rejectBtn.parentNode.replaceChild(newRejectBtn, rejectBtn);
    
    newAcceptBtn.addEventListener('click', () => {
        document.getElementById('dialogue-choices').style.display = 'none';
        document.getElementById('customer-dialogue').textContent = "รอรับของอยู่นะครับ...";
        openWorkbench();
    });
    
    newRejectBtn.addEventListener('click', () => {
        UI.hideCustomer();
        state.currentCustomer = null;
    });
}

function renderTabletStore() {
    const container = document.getElementById('tablet-content');
    container.innerHTML = '';
    
    state.itemsData.forEach(item => {
        const div = document.createElement('div');
        div.className = 'item-card';
        div.innerHTML = `
            <h4>${item.name}</h4>
            <p>ราคา: ฿${item.buyPrice.toLocaleString()}</p>
            <button class="btn success-btn">สั่งซื้อ</button>
        `;
        div.querySelector('button').addEventListener('click', () => {
            if (deductMoney(item.buyPrice)) {
                state.inventory.push({ ...item, uid: Date.now() + Math.random() });
                UI.updateHUD();
                UI.showNotification(`สั่งซื้อ ${item.name} สำเร็จ`);
            } else {
                UI.showNotification(`เงินไม่พอสั่งซื้อ!`, 'danger');
            }
        });
        container.appendChild(div);
    });
}

function renderTabletInventory() {
    const container = document.getElementById('tablet-content');
    container.innerHTML = '';
    
    // Group inventory
    const counts = {};
    state.inventory.forEach(i => {
        counts[i.name] = (counts[i.name] || 0) + 1;
    });
    
    if (Object.keys(counts).length === 0) {
        container.innerHTML = '<p style="color:white; text-align:center; width:100%;">ไม่มีสินค้าในคลัง</p>';
        return;
    }
    
    for (const [name, count] of Object.entries(counts)) {
        const div = document.createElement('div');
        div.className = 'item-card';
        div.innerHTML = `
            <h4>${name}</h4>
            <p>จำนวน: ${count} ชิ้น</p>
        `;
        container.appendChild(div);
    }
}

function openWorkbench() {
    document.getElementById('workbench-screen').classList.remove('hidden');
    renderWorkbenchInventory();
    
    // Clear slots
    document.querySelectorAll('.slot').forEach(el => {
        el.querySelector('.installed').textContent = 'ไม่มี';
        el.querySelector('.installed').classList.remove('has-item');
    });
    state.currentJob.cpu = null;
    state.currentJob.mb = null;
    state.currentJob.ram = null;
}

function renderWorkbenchInventory() {
    const list = document.getElementById('workbench-inventory-list');
    list.innerHTML = '';
    
    state.inventory.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'inventory-item';
        div.innerHTML = `
            <span>${item.name}</span>
            <button class="btn primary-btn">ใส่</button>
        `;
        div.querySelector('button').addEventListener('click', () => {
            installPart(item, index);
        });
        list.appendChild(div);
    });
}

function installPart(item, inventoryIndex) {
    if (state.currentJob[item.type] !== null) {
        UI.showNotification(`มี ${item.type.toUpperCase()} อยู่ในเครื่องแล้ว ถอดออกก่อน`, 'danger');
        return;
    }
    
    // Install
    state.currentJob[item.type] = item;
    const slot = document.querySelector(`.${item.type}-slot .installed`);
    slot.textContent = item.name;
    slot.classList.add('has-item');
    
    // Remove from inventory
    state.inventory.splice(inventoryIndex, 1);
    renderWorkbenchInventory();
}

function finishJob() {
    const req = state.currentJob.required;
    let success = false;
    
    if (req.type === 'cpu') {
        if (state.currentJob.cpu && state.currentJob.cpu.id === req.id) success = true;
    } else if (req.type === 'ram') {
        if (state.currentJob.ram && state.currentJob.ram.id === req.id) success = true;
    } else if (req.type === 'build') {
        if (state.currentJob.cpu?.id === req.ids[0] && 
            state.currentJob.mb?.id === req.ids[1] && 
            state.currentJob.ram?.id === req.ids[2]) {
            success = true;
        }
    }
    
    if (success) {
        addMoney(req.fee);
        UI.updateHUD();
        UI.showNotification(`ซ่อมเสร็จแล้ว! ได้รับเงิน ฿${req.fee.toLocaleString()}`);
        document.getElementById('workbench-screen').classList.add('hidden');
        UI.hideCustomer();
        state.currentCustomer = null;
    } else {
        UI.showNotification(`ประกอบผิด! เช็คสเปคที่ลูกค้าสั่งดีๆ`, 'danger');
    }
}

import { state } from './state.js';

export function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

export function updateHUD() {
    document.getElementById('hud-shop-name').textContent = state.shopName;
    document.getElementById('hud-money').textContent = state.money.toLocaleString();
    document.getElementById('hud-day').textContent = state.day;
    
    const hours = Math.floor(state.time / 60);
    const mins = state.time % 60;
    document.getElementById('hud-time').textContent = `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

export function updateMockLeaderboard(elementId) {
    const list = document.getElementById(elementId);
    list.innerHTML = '';
    
    // We rely purely on state.leaderboard which is populated from Firebase
    const combined = [...state.leaderboard];
    
    combined.forEach((entry, index) => {
        const li = document.createElement('li');
        if (entry.isPlayer) {
            li.style.color = 'var(--success)';
            li.style.fontWeight = 'bold';
        }
        li.innerHTML = `<span>${index + 1}. ${entry.name}</span> <span>฿${entry.sales.toLocaleString()}</span>`;
        list.appendChild(li);
    });
}

export function showCustomer(dialogue) {
    const area = document.getElementById('customer-area');
    const dialogueEl = document.getElementById('customer-dialogue');
    const choicesEl = document.getElementById('dialogue-choices');
    
    dialogueEl.textContent = dialogue;
    choicesEl.style.display = 'flex';
    area.classList.remove('hidden');
}

export function hideCustomer() {
    document.getElementById('customer-area').classList.add('hidden');
}

// Notifications
export function showNotification(message, type = 'success') {
    const div = document.createElement('div');
    div.textContent = message;
    div.style.position = 'fixed';
    div.style.top = '20px';
    div.style.left = '50%';
    div.style.transform = 'translateX(-50%)';
    div.style.background = type === 'success' ? 'var(--success)' : 'var(--danger)';
    div.style.color = 'white';
    div.style.padding = '10px 20px';
    div.style.borderRadius = '8px';
    div.style.zIndex = '100';
    div.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
    div.style.animation = 'slideDown 0.3s ease';
    
    document.body.appendChild(div);
    
    setTimeout(() => {
        div.style.opacity = '0';
        div.style.transition = 'opacity 0.3s';
        setTimeout(() => div.remove(), 300);
    }, 2000);
}

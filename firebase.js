import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getDatabase, ref, set, onValue, get, child } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";
import { state } from "./state.js";
import * as UI from "./ui.js";

const firebaseConfig = {
    apiKey: "AIzaSyAFmRKNNxY9tbXNCXsVvAt0QHG4BTDWXi8",
    authDomain: "dcom-d0376.firebaseapp.com",
    databaseURL: "https://dcom-d0376-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "dcom-d0376",
    storageBucket: "dcom-d0376.firebasestorage.app",
    messagingSenderId: "697719059452",
    appId: "1:697719059452:web:782cd66fa2c4ae655f7879",
    measurementId: "G-14CMS2V1ZE"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Keep track of our specific unique ID to prevent overwriting others with same name
let playerId = localStorage.getItem('pc_repair_player_id');
if (!playerId) {
    playerId = 'player_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('pc_repair_player_id', playerId);
}

export function initLeaderboardListener() {
    const leaderboardRef = ref(db, 'leaderboard');
    
    onValue(leaderboardRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const newLeaderboard = [];
            for (const key in data) {
                newLeaderboard.push({
                    id: key,
                    name: data[key].name,
                    sales: data[key].sales,
                    isPlayer: key === playerId
                });
            }
            
            // Sort by sales descending
            newLeaderboard.sort((a, b) => b.sales - a.sales);
            
            // Keep top 10
            state.leaderboard = newLeaderboard.slice(0, 10);
        } else {
            state.leaderboard = [];
        }
        
        // Update both screens if they are active
        if (document.getElementById('main-menu').classList.contains('active')) {
            UI.updateMockLeaderboard('mock-leaderboard-menu');
        } else if (document.getElementById('summary-screen').classList.contains('active')) {
            UI.updateMockLeaderboard('summary-leaderboard');
        }
    });
}

export function updatePlayerScore() {
    // Only update if shopName is set
    if (!state.shopName || state.shopName.trim() === "") return;
    
    const playerRef = ref(db, 'leaderboard/' + playerId);
    set(playerRef, {
        name: state.shopName,
        sales: state.money // using total money or total sales. Total money is a good indicator of success!
    }).catch(error => {
        console.error("Firebase error: ", error);
    });
}

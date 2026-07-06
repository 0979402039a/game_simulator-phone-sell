export const state = {
    shopName: "ร้านของฉัน",
    money: 10000,
    day: 1,
    time: 8 * 60, // 8:00 AM in minutes
    isShopOpen: false,
    inventory: [], // Array of item objects
    monthlyIncome: 0,
    monthlyExpense: 0,
    rent: 2000,
    leaderboard: [],
    itemsData: [
        { id: "cpu_budget", type: "cpu", name: "CPU Budget (2 Cores)", buyPrice: 1500, sellPrice: 2000 },
        { id: "cpu_gaming", type: "cpu", name: "CPU Gaming (6 Cores)", buyPrice: 4000, sellPrice: 5500 },
        { id: "mb_basic", type: "mb", name: "Mainboard Basic", buyPrice: 1200, sellPrice: 1800 },
        { id: "mb_pro", type: "mb", name: "Mainboard Pro RGB", buyPrice: 3500, sellPrice: 5000 },
        { id: "ram_8", type: "ram", name: "RAM 8GB", buyPrice: 800, sellPrice: 1200 },
        { id: "ram_16", type: "ram", name: "RAM 16GB", buyPrice: 1500, sellPrice: 2200 },
    ],
    currentCustomer: null,
    currentJob: null // { cpu: null, mb: null, ram: null, required: { type: 'repair'|'build', parts: [...] } }
};

export function addMoney(amount) {
    state.money += amount;
    if (amount > 0) state.monthlyIncome += amount;
}

export function deductMoney(amount) {
    if (state.money >= amount) {
        state.money -= amount;
        state.monthlyExpense += amount;
        return true;
    }
    return false;
}

export function advanceTime(minutes) {
    state.time += minutes;
    if (state.time >= 18 * 60) { // 6:00 PM close
        return true; // end of day
    }
    return false;
}

export function advanceDay() {
    state.day += 1;
    state.time = 8 * 60; // reset to 8 AM
    if (state.day > 30) {
        return true; // end of month
    }
    return false;
}

export function resetMonth() {
    state.day = 1;
    state.monthlyIncome = 0;
    state.monthlyExpense = 0;
}

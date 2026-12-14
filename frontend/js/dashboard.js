import { apiCall, isAuthenticated, logout } from './api.js';

document.addEventListener('DOMContentLoaded', async () => {
    if (!isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }

    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        document.getElementById('user-name-display').textContent = user.name;
        document.getElementById('user-avatar').src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0D8ABC&color=fff`;
    }

    await loadDashboardData();
});

async function loadDashboardData() {
    try {
        const data = await apiCall('/dashboard', { method: 'GET' });
        
        const formatINR = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
        
        document.getElementById('total-balance').textContent = formatINR(data.totalBalance);
        document.getElementById('total-income').textContent = formatINR(data.totalIncome);
        document.getElementById('total-expense').textContent = formatINR(data.totalExpense);

        renderChart(data.expenseByCategory);
        renderRecentTransactions(data.recentIncomes, data.recentExpenses);
    } catch (error) {
        console.error('Failed to load dashboard:', error);
    }
}

function renderChart(expenseByCategory) {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    const labels = Object.keys(expenseByCategory);
    const data = Object.values(expenseByCategory);

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels.length ? labels : ['No Data'],
            datasets: [{
                data: data.length ? data : [1],
                backgroundColor: data.length ? [
                    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'
                ] : ['#E0E0E0'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                }
            }
        }
    });
}

function renderRecentTransactions(incomes, expenses) {
    const tbody = document.getElementById('recent-transactions-body');
    tbody.innerHTML = '';

    const allTx = [
        ...incomes.map(i => ({...i, txType: 'Income'})),
        ...expenses.map(e => ({...e, txType: 'Expense'}))
    ];

    allTx.sort((a, b) => new Date(b.date) - new Date(a.date));
    const recentTx = allTx.slice(0, 8);

    if (recentTx.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center">No transactions found</td></tr>`;
        return;
    }

    recentTx.forEach(tx => {
        const color = tx.txType === 'Income' ? 'green' : 'red';
        const sign = tx.txType === 'Income' ? '+' : '-';
        const formattedAmount = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(tx.amount);
        const row = `
            <tr>
                <td>${tx.date}</td>
                <td>${tx.title}</td>
                <td><span style="color: ${color}; font-weight: 500;">${tx.txType}</span></td>
                <td style="color: ${color}; font-weight: bold;">${sign}${formattedAmount}</td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', row);
    });
}

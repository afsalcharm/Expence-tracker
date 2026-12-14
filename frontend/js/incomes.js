import { apiCall, isAuthenticated, logout, showMessage } from './api.js';

let currentIncomes = [];
let editModeId = null;

document.addEventListener('DOMContentLoaded', async () => {
    if (!isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('logout-btn')?.addEventListener('click', logout);
    document.getElementById('income-form').addEventListener('submit', handleFormSubmit);
    document.getElementById('cancel-edit-btn').addEventListener('click', resetForm);

    await loadCategories();
    await loadIncomes();
});

async function loadCategories() {
    try {
        const categories = await apiCall('/categories/type/INCOME', { method: 'GET' });
        const select = document.getElementById('category');
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Failed to load categories', error);
    }
}

async function loadIncomes() {
    try {
        currentIncomes = await apiCall('/incomes', { method: 'GET' });
        renderIncomes();
    } catch (error) {
        console.error('Failed to load incomes', error);
    }
}

function renderIncomes() {
    const tbody = document.getElementById('income-table-body');
    tbody.innerHTML = '';

    if (currentIncomes.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center">No incomes found.</td></tr>`;
        return;
    }

    currentIncomes.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(inc => {
        const formattedAmount = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(inc.amount);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${inc.date}</td>
            <td>${inc.title}</td>
            <td>${inc.category ? inc.category.name : 'Unknown'}</td>
            <td style="color: green; font-weight: bold;">+${formattedAmount}</td>
            <td>
                <button class="action-btn edit-btn" data-id="${inc.id}"><i class="fas fa-edit"></i></button>
                <button class="action-btn delete-btn" data-id="${inc.id}"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    document.querySelectorAll('.edit-btn').forEach(btn => btn.addEventListener('click', handleEdit));
    document.querySelectorAll('.delete-btn').forEach(btn => btn.addEventListener('click', handleDelete));
}

async function handleFormSubmit(e) {
    e.preventDefault();
    const categoryId = parseInt(document.getElementById('category').value);
    if (isNaN(categoryId)) {
        showMessage('Please select a category.', true);
        return;
    }

    const payload = {
        title: document.getElementById('title').value,
        amount: parseFloat(document.getElementById('amount').value),
        date: document.getElementById('date').value,
        categoryId: categoryId,
        description: document.getElementById('description').value
    };

    try {
        if (editModeId) {
            await apiCall(`/incomes/${editModeId}`, { method: 'PUT', body: JSON.stringify(payload) });
            showMessage('Income updated successfully!');
        } else {
            await apiCall('/incomes', { method: 'POST', body: JSON.stringify(payload) });
            showMessage('Income added successfully!');
        }
        resetForm();
        await loadIncomes();
    } catch (error) {
        showMessage(error.message, true);
    }
}

function handleEdit(e) {
    const id = parseInt(e.currentTarget.getAttribute('data-id'));
    const inc = currentIncomes.find(x => x.id === id);
    if (!inc) return;

    editModeId = id;
    document.getElementById('title').value = inc.title;
    document.getElementById('amount').value = inc.amount;
    document.getElementById('date').value = inc.date;
    document.getElementById('category').value = inc.category.id;
    document.getElementById('description').value = inc.description;

    document.getElementById('form-title').innerHTML = '<i class="fas fa-edit"></i> Edit Income';
    document.getElementById('submit-btn').textContent = 'Update Income';
    document.getElementById('cancel-edit-btn').classList.remove('hidden');
}

async function handleDelete(e) {
    if (!confirm('Are you sure you want to delete this income?')) return;
    const id = parseInt(e.currentTarget.getAttribute('data-id'));
    try {
        await apiCall(`/incomes/${id}`, { method: 'DELETE' });
        showMessage('Income deleted successfully!');
        await loadIncomes();
    } catch (error) {
        showMessage(error.message, true);
    }
}

function resetForm() {
    document.getElementById('income-form').reset();
    editModeId = null;
    document.getElementById('form-title').innerHTML = '<i class="fas fa-plus-circle"></i> Add New Income';
    document.getElementById('submit-btn').textContent = 'Save Income';
    document.getElementById('cancel-edit-btn').classList.add('hidden');
}

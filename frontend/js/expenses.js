import { apiCall, isAuthenticated, logout, showMessage } from './api.js';

let currentExpenses = [];
let editModeId = null;

document.addEventListener('DOMContentLoaded', async () => {
    if (!isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('logout-btn')?.addEventListener('click', logout);
    document.getElementById('expense-form').addEventListener('submit', handleFormSubmit);
    document.getElementById('cancel-edit-btn').addEventListener('click', resetForm);

    await loadCategories();
    await loadExpenses();
});

async function loadCategories() {
    try {
        const categories = await apiCall('/categories/type/EXPENSE', { method: 'GET' });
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

async function loadExpenses() {
    try {
        currentExpenses = await apiCall('/expenses', { method: 'GET' });
        renderExpenses();
    } catch (error) {
        console.error('Failed to load expenses', error);
    }
}

function renderExpenses() {
    const tbody = document.getElementById('expense-table-body');
    tbody.innerHTML = '';

    if (currentExpenses.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center">No expenses found.</td></tr>`;
        return;
    }

    currentExpenses.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(exp => {
        const formattedAmount = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(exp.amount);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${exp.date}</td>
            <td>${exp.title}</td>
            <td>${exp.category ? exp.category.name : 'Unknown'}</td>
            <td style="color: red; font-weight: bold;">-${formattedAmount}</td>
            <td>
                <button class="action-btn edit-btn" data-id="${exp.id}"><i class="fas fa-edit"></i></button>
                <button class="action-btn delete-btn" data-id="${exp.id}"><i class="fas fa-trash"></i></button>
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
            await apiCall(`/expenses/${editModeId}`, { method: 'PUT', body: JSON.stringify(payload) });
            showMessage('Expense updated successfully!');
        } else {
            await apiCall('/expenses', { method: 'POST', body: JSON.stringify(payload) });
            showMessage('Expense added successfully!');
        }
        resetForm();
        await loadExpenses();
    } catch (error) {
        showMessage(error.message, true);
    }
}

function handleEdit(e) {
    const id = parseInt(e.currentTarget.getAttribute('data-id'));
    const exp = currentExpenses.find(x => x.id === id);
    if (!exp) return;

    editModeId = id;
    document.getElementById('title').value = exp.title;
    document.getElementById('amount').value = exp.amount;
    document.getElementById('date').value = exp.date;
    document.getElementById('category').value = exp.category.id;
    document.getElementById('description').value = exp.description;

    document.getElementById('form-title').innerHTML = '<i class="fas fa-edit"></i> Edit Expense';
    document.getElementById('submit-btn').textContent = 'Update Expense';
    document.getElementById('cancel-edit-btn').classList.remove('hidden');
}

async function handleDelete(e) {
    if (!confirm('Are you sure you want to delete this expense?')) return;
    const id = parseInt(e.currentTarget.getAttribute('data-id'));
    try {
        await apiCall(`/expenses/${id}`, { method: 'DELETE' });
        showMessage('Expense deleted successfully!');
        await loadExpenses();
    } catch (error) {
        showMessage(error.message, true);
    }
}

function resetForm() {
    document.getElementById('expense-form').reset();
    editModeId = null;
    document.getElementById('form-title').innerHTML = '<i class="fas fa-plus-circle"></i> Add New Expense';
    document.getElementById('submit-btn').textContent = 'Save Expense';
    document.getElementById('cancel-edit-btn').classList.add('hidden');
}

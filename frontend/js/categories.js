import { apiCall, isAuthenticated, logout, showMessage } from './api.js';

document.addEventListener('DOMContentLoaded', async () => {
    if (!isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('logout-btn')?.addEventListener('click', logout);
    document.getElementById('category-form').addEventListener('submit', handleFormSubmit);

    await loadCategories();
});

async function loadCategories() {
    try {
        const categories = await apiCall('/categories', { method: 'GET' });
        renderCategories(categories);
    } catch (error) {
        console.error('Failed to load categories', error);
    }
}

function renderCategories(categories) {
    const tbody = document.getElementById('category-table-body');
    tbody.innerHTML = '';

    if (categories.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center">No categories found.</td></tr>`;
        return;
    }

    categories.forEach(cat => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><div style="width: 20px; height: 20px; border-radius: 50%; background-color: ${cat.color || '#ccc'};"></div></td>
            <td style="font-weight: 500;">${cat.name}</td>
            <td>
                <span style="padding: 4px 8px; border-radius: 12px; font-size: 0.8rem; background: ${cat.type === 'INCOME' ? '#d1fae5' : '#fee2e2'}; color: ${cat.type === 'INCOME' ? '#065f46' : '#991b1b'};">
                    ${cat.type}
                </span>
            </td>
            <td>
                <button class="action-btn delete-btn" data-id="${cat.id}"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    document.querySelectorAll('.delete-btn').forEach(btn => btn.addEventListener('click', handleDelete));
}

async function handleFormSubmit(e) {
    e.preventDefault();
    const payload = {
        name: document.getElementById('name').value,
        type: document.getElementById('type').value,
        color: document.getElementById('color').value,
        icon: 'fa-tag'
    };

    try {
        await apiCall('/categories', { method: 'POST', body: JSON.stringify(payload) });
        showMessage('Category added successfully!');
        document.getElementById('category-form').reset();
        await loadCategories();
    } catch (error) {
        showMessage(error.message, true);
    }
}

async function handleDelete(e) {
    if (!confirm('Are you sure you want to delete this category? (Note: It may be linked to existing transactions)')) return;
    const id = parseInt(e.currentTarget.getAttribute('data-id'));
    try {
        await apiCall(`/categories/${id}`, { method: 'DELETE' });
        showMessage('Category deleted successfully!');
        await loadCategories();
    } catch (error) {
        showMessage(error.message, true);
    }
}

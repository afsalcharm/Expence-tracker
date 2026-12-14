const API_URL = 'http://localhost:8080/expenses';

// DOM Elements
const expenseForm = document.getElementById('expense-form');
const expenseIdInput = document.getElementById('expense-id');
const titleInput = document.getElementById('title');
const amountInput = document.getElementById('amount');
const dateInput = document.getElementById('date');
const categoryInput = document.getElementById('category');
const descriptionInput = document.getElementById('description');
const submitBtn = document.getElementById('submit-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');
const formMessage = document.getElementById('form-message');
const expenseTableBody = document.getElementById('expense-table-body');
const searchInput = document.getElementById('search-input');

// Summary Cards
const totalExpensesEl = document.getElementById('total-expenses');
const monthlyExpensesEl = document.getElementById('monthly-expenses');
const topCategoryEl = document.getElementById('top-category');

// State
let expenses = [];
let isEditing = false;

// Format Currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
};

// Format Date
const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
};

// Initialize app
const init = async () => {
    // Set default date to today
    dateInput.valueAsDate = new Date();
    await fetchExpenses();
    
    // Event Listeners
    expenseForm.addEventListener('submit', handleFormSubmit);
    cancelEditBtn.addEventListener('click', cancelEdit);
    searchInput.addEventListener('input', (e) => renderExpenses(e.target.value));
};

// Fetch Expenses from API
const fetchExpenses = async () => {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch expenses');
        
        expenses = await response.json();
        renderExpenses();
        updateSummary();
    } catch (error) {
        console.error('Error:', error);
        expenseTableBody.innerHTML = `<tr><td colspan="5" class="text-center" style="color: var(--danger)">Error loading expenses. Ensure backend is running.</td></tr>`;
    }
};

// Render Expenses in Table
const renderExpenses = (searchTerm = '') => {
    expenseTableBody.innerHTML = '';
    
    const filteredExpenses = expenses.filter(exp => 
        exp.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        exp.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filteredExpenses.length === 0) {
        expenseTableBody.innerHTML = `<tr><td colspan="5" class="text-center">No expenses found</td></tr>`;
        return;
    }

    // Sort by date descending
    filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));

    filteredExpenses.forEach(expense => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${formatDate(expense.date)}</td>
            <td><strong>${expense.title}</strong>
                ${expense.description ? `<br><small style="color: var(--text-muted)">${expense.description}</small>` : ''}
            </td>
            <td><span class="category-badge">${expense.category}</span></td>
            <td class="amount-text">${formatCurrency(expense.amount)}</td>
            <td class="actions-cell">
                <button class="btn-icon edit" onclick="editExpense(${expense.id})" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon delete" onclick="deleteExpense(${expense.id})" title="Delete">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </td>
        `;
        expenseTableBody.appendChild(tr);
    });
};

// Update Summary Cards
const updateSummary = () => {
    // Total Expenses
    const total = expenses.reduce((acc, curr) => acc + curr.amount, 0);
    totalExpensesEl.textContent = formatCurrency(total);

    // Monthly Expenses
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const monthlyTotal = expenses.filter(exp => {
        const expDate = new Date(exp.date);
        return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
    }).reduce((acc, curr) => acc + curr.amount, 0);
    
    monthlyExpensesEl.textContent = formatCurrency(monthlyTotal);

    // Top Category
    if (expenses.length === 0) {
        topCategoryEl.textContent = 'N/A';
    } else {
        const categoryTotals = expenses.reduce((acc, exp) => {
            acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
            return acc;
        }, {});
        
        const topCategory = Object.keys(categoryTotals).reduce((a, b) => 
            categoryTotals[a] > categoryTotals[b] ? a : b
        );
        
        topCategoryEl.textContent = topCategory;
    }
};

// Handle Form Submit (Add or Update)
const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    const expenseData = {
        title: titleInput.value.trim(),
        amount: parseFloat(amountInput.value),
        date: dateInput.value,
        category: categoryInput.value,
        description: descriptionInput.value.trim()
    };

    try {
        let response;
        if (isEditing) {
            const id = expenseIdInput.value;
            response = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(expenseData)
            });
        } else {
            response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(expenseData)
            });
        }

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Something went wrong');
        }

        showMessage(isEditing ? 'Expense updated successfully!' : 'Expense added successfully!', 'success');
        resetForm();
        await fetchExpenses();
        
    } catch (error) {
        showMessage(error.message, 'error');
    }
};

// Edit Expense
const editExpense = (id) => {
    const expense = expenses.find(exp => exp.id === id);
    if (!expense) return;

    isEditing = true;
    expenseIdInput.value = expense.id;
    titleInput.value = expense.title;
    amountInput.value = expense.amount;
    dateInput.value = expense.date;
    categoryInput.value = expense.category;
    descriptionInput.value = expense.description || '';

    submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Expense';
    cancelEditBtn.classList.remove('hidden');
    
    // Scroll to form
    document.querySelector('.expense-form-container').scrollIntoView({ behavior: 'smooth' });
};

// Cancel Edit
const cancelEdit = () => {
    resetForm();
};

// Delete Expense
const deleteExpense = async (id) => {
    if (!confirm('Are you sure you want to delete this expense?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to delete expense');

        showMessage('Expense deleted successfully!', 'success');
        await fetchExpenses();
        
    } catch (error) {
        showMessage(error.message, 'error');
    }
};

// Show Message
const showMessage = (msg, type) => {
    formMessage.textContent = msg;
    formMessage.className = `message ${type}`;
    formMessage.classList.remove('hidden');
    
    setTimeout(() => {
        formMessage.classList.add('hidden');
    }, 3000);
};

// Reset Form
const resetForm = () => {
    expenseForm.reset();
    isEditing = false;
    expenseIdInput.value = '';
    dateInput.valueAsDate = new Date(); // Reset to today
    submitBtn.innerHTML = 'Add Expense';
    cancelEditBtn.classList.add('hidden');
};

// Run app
document.addEventListener('DOMContentLoaded', init);

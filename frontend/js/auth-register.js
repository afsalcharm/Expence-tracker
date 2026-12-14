import { apiCall } from './api.js';

document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('register-form');
    const formMessage = document.getElementById('form-message');

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                const response = await apiCall('/auth/register', {
                    method: 'POST',
                    body: JSON.stringify({ name, email, password })
                });

                localStorage.setItem('token', response.token);
                localStorage.setItem('user', JSON.stringify({ name: response.name, email: response.email }));
                
                window.location.href = 'index.html';
            } catch (error) {
                formMessage.textContent = error.message || 'Registration failed.';
                formMessage.classList.remove('hidden');
            }
        });
    }
});

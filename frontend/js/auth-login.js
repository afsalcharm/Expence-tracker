import { apiCall } from './api.js';

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const formMessage = document.getElementById('form-message');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                const response = await apiCall('/auth/login', {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                });

                localStorage.setItem('token', response.token);
                localStorage.setItem('user', JSON.stringify({ name: response.name, email: response.email }));
                
                window.location.href = 'index.html';
            } catch (error) {
                formMessage.textContent = 'Login failed. Please check your credentials.';
                formMessage.classList.remove('hidden');
            }
        });
    }
});

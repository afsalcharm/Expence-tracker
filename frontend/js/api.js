const API_BASE_URL = 'https://expensetrackerspringboot-production.up.railway.app/api';

export const apiCall = async (endpoint, options = {}) => {
    const token = localStorage.getItem('token');
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        cache: 'no-store',
        ...options,
        headers
    };

    try {
        console.log(`[API Request] ${options.method || 'GET'} ${API_BASE_URL}${endpoint}`, options.body ? JSON.parse(options.body) : '');
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        
        if (!response.ok) {
            if (response.status === 403 || response.status === 401) {
                // Token might be expired or invalid
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = 'login.html';
                throw new Error('Authentication failed. Please login again.');
            }
            const errorText = await response.text();
            let errMsg = errorText;
            try {
                const errObj = JSON.parse(errorText);
                errMsg = errObj.error || errObj.message || errorText;
            } catch(e) {}
            throw new Error(errMsg || 'Something went wrong');
        }

        // Return empty object for 204 No Content
        if (response.status === 204) return {};
        
        const json = await response.json();
        console.log(`[API Response] ${endpoint}`, json);
        return json;
    } catch (error) {
        console.error(`[API Error] ${endpoint}`, error);
        throw error;
    }
};

export const isAuthenticated = () => {
    return !!localStorage.getItem('token');
};

export const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
};

export const showMessage = (msg, isError = false) => {
    const el = document.getElementById('form-message');
    if (!el) return;
    el.textContent = msg;
    el.className = `message ${isError ? 'error' : 'success'}`;
    el.classList.remove('hidden');
    setTimeout(() => {
        el.classList.add('hidden');
    }, 3000);
};


const API = (() => {
    const BASE = 'http://localhost:8080/api';

    function token() { return localStorage.getItem('nb_token') || ''; }
    function role()  { return localStorage.getItem('nb_role')  || ''; }
    function userId(){ return localStorage.getItem('nb_userId') || ''; }

    function headers() {
        return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token() };
    }

    async function req(method, path, body = null) {
        const opts = { method, headers: headers() };
        if (body) opts.body = JSON.stringify(body);
        const res = await fetch(BASE + path, opts);

        // Auto-logout on 401
        if (res.status === 401) { doLogout(); return null; }
        if (res.status === 204) return null;

        const data = await res.json().catch(() => null);
        if (!res.ok) throw new Error(data?.message || data?.error || `HTTP ${res.status}`);
        return data;
    }

    return {
        isAdmin: () => role() === 'ROLE_ADMIN',
        getRole: () => role(),
        getUserId: () => userId(),

        // Orders
        getOrders:    (df='all') => req('GET', `/orders?dateFilter=${df}`),
        getOrder:     (id)       => req('GET', `/orders/${id}`),
        createOrder:  (o)        => req('POST', '/orders', o),
        updateOrder:  (id, o)    => req('PUT',  `/orders/${id}`, o),
        patchStatus:  (id, st)   => req('PATCH',`/orders/${id}/status`, { status: st }),
        deleteOrder:  (id)       => req('DELETE',`/orders/${id}`),

        analyticsByProduct: () => req('GET', '/orders/analytics/by-product'),
        analyticsByStatus:  () => req('GET', '/orders/analytics/by-status'),
        analyticsByCreator: () => req('GET', '/orders/analytics/by-creator'),

        // Dashboard & Widgets
        saveLayout:   (json) => req('POST', '/dashboard/layout', { layoutJson: json }),
        getLayout:    ()     => req('GET',  '/dashboard/layout'),
        getWidgets:   ()     => req('GET',  '/widgets'),
        createWidget: (w)    => req('POST', '/widgets', w),
        updateWidget: (id,w) => req('PUT',  `/widgets/${id}`, w),
        deleteWidget: (id)   => req('DELETE',`/widgets/${id}`),

        // Auth / Users
        getUsers:     ()     => req('GET',  '/auth/users'),
        promoteUser:  (id)   => req('PUT',  `/auth/users/${id}/promote`),
        demoteUser:   (id)   => req('PUT',  `/auth/users/${id}/demote`),
        toggleUser:   (id)   => req('PUT',  `/auth/users/${id}/toggle`),
        deleteUser:   (id)   => req('DELETE',`/auth/users/${id}`),
    };
})();

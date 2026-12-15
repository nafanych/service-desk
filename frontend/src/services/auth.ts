import { apiRequest } from "@/utils/fetch";

export const authService = {
    getSession() {
        return apiRequest('session', 'GET');
    },

    loginAccount(mail: string, password: string) {
        return apiRequest('login', 'POST', { mail, password });
    },

    logoutAccount() {
        return apiRequest('logout', 'POST');
    },

    registerAccount(fullName: string, mail: string, password: string) {
        return apiRequest('register', 'POST', { fullName, mail, password });
    },
};

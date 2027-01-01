<template>
    <header>
        <div class="container-left">
            <Logo />

            <nav>
                <RouterLink
                  v-for="navItem in navItems"
                  :key="navItem.path"
                  :to="navItem.path"
                  :class="{ 'navItem-active': isActive(navItem.path) }"
                  class="navItem"
                >
                    {{ navItem.label }}

                    <div class="effect" v-if="isActive(navItem.path)"></div>
                </RouterLink>
            </nav>
        </div>

        <div class="container-right">
            <div class="notifications">
                <img src="/images/svg/bell.svg" />
            </div>
            
            <div class="linear"></div>
            
            <div
                class="profile"
                @click="openProfile"
                @mouseleave="hoverProfile = false"
                @keydown.esc="hoverProfile = false"
            >
                <div class="avatar">
                    {{ getFirstAndLastSymbolName() }}
                </div>
                <div class="user-data">
                    <div v-if="accountStore.accountData" class="fullname">
                        {{ accountStore.accountData.firstName }} {{ accountStore.accountData.lastName }}
                    </div>
                    <div class="role">{{ accountStore.getFullRoleName() }}</div>
                </div>
                <button
                    class="menu-bar"
                    type="button"
                    aria-label="меню профиля"
                    :aria-expanded="hoverProfile"
                    @mouseenter="hoverProfile = !!accountStore.accountData"
                >
                    <img src="/images/svg/arrow_bottom.svg" alt="" />
                </button>
                <div v-if="accountStore.accountData && hoverProfile" class="profile-menu" @click.stop>
                    <button class="account-leave" type="button" :disabled="isLoggingOut" :aria-busy="isLoggingOut" @click="logout">
                        <span>Выйти из профиля</span>
                    </button>
                </div>
            </div>
        </div>
    </header>
</template>

<script setup lang="ts">
import { useAccountStore } from '@/stores/accountStore';
import { authService } from '@/services/auth';
import { openPath } from '@/utils/openPath';
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import Logo from '../ui/Logo.vue';

const route = useRoute();
const accountStore = useAccountStore();

const hoverProfile = ref(false);
const isLoggingOut = ref(false);

const openProfile = () => {
    if (!accountStore.accountData) {
        openPath('/login');
        return;
    }

    hoverProfile.value = true;
};

const logout = async () => {
    if (isLoggingOut.value) return;

    isLoggingOut.value = true;

    try {
        await authService.logoutAccount();
        accountStore.accountData = null;
        hoverProfile.value = false;
    } catch (error) {
        console.error('не удалось выйти из профиля', error);
    } finally {
        isLoggingOut.value = false;
    }
};

const navItems = computed(() => {
    const admin = accountStore.accountData?.role === 'admin';

    if (admin && route.path.startsWith('/admin/')) {
        return [
            { label: 'Пользователи', path: '/admin/users' },
            { label: 'Журнал действий', path: '/admin/activity' }
        ];
    }

    const items = [
        { label: 'Главная', path: '/' },
        { label: 'Мои заявки', path: '/my-applications' }
    ];

    if (accountStore.canModerate) {
        items.push({ label: 'Очередь заявок', path: '/queue' });
    }

    if (admin) {
        items.push({ label: 'Администрирование', path: '/admin/users' });
    }

    return items;
});

const getFirstAndLastSymbolName = (): string => {
    const data = accountStore.accountData;
    if (!data || !data.firstName || !data.lastName) return '?';

    const firstSymbol = data.firstName[0] ?? '';
    const lastSymbol = data.lastName[0] ?? '';

    return `${firstSymbol}${lastSymbol}`.toUpperCase();
};

const isActive = (path: string): boolean => {
    if (path === '/my-applications' || path === '/queue') {
        return route.path.startsWith(path);
    }

    return route.path === path;
};
</script>

<style lang="css" scoped>
.profile-menu {
    position: absolute;
    top: 100%;
    right: 0;
    z-index: 10;
    padding-top: 8px;
}

.account-leave {
    display: block;
    padding: 12px 18px;
    border: 1px solid #E2E7F1;
    border-radius: 12px;
    background-color: #fff;
    box-shadow: 0 6px 20px rgb(23 35 66 / 10%);
    color: var(--text-color-desc);
    font-size: var(--fontSize-l);
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
    transition: background-color 0.2s, color 0.2s;
}

.account-leave:hover,
.account-leave:focus-visible {
    background-color: #F7F9FD;
    color: var(--color-main);
}

.menu-bar {
    padding: 0 0 0 11px;
    border: 0;
    background: transparent;
    cursor: pointer;
}

.fullname {
    font-size: var(--fontSize-l);
    color: var(--text-color-title);
    font-weight: 700;
}

.role {
    font-size: var(--fontSize-m);
    color: var(--text-color-main);
}

.avatar {
    width: 40px;
    height: 40px;

    background-color: #E4ECFF;
    border-radius: 50%;

    color: var(--color-main);
    font-size: var(--fontSize-l);
    font-weight: 700;

    display: flex;
    justify-content: center;
    align-items: center;
}

.profile {
    position: relative;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 11px;
}

.linear {
    width: 1px;
    height: 32px;
    background-color: #E2E7F1;
    
    margin-left: 17px;
    margin-right: 17px;
}

.notifications {
    display: flex;
    justify-content: center;
    align-items: center;
}

.container-left, .container-right {
    display: flex;
    align-items: center;
    height: 100%;
}

.container-left {
    gap: 54px;
}

nav {
    display: flex;
    gap: 34px;
    height: 100%;
}

.navItem {
    position: relative;

    display: flex;
    align-items: center;
    height: 100%;

    text-decoration: none;
    color: var(--text-color-main);
    font-size: var(--fontSize-x);
}

.navItem-active {
    color: var(--color-main);
}

.effect {
    position: absolute;
    bottom: -2px;
    left: 0;

    width: 100%;
    height: 3px;
    background-color: var(--color-main);
}

header {
    position: relative;

    width: 100%;
    height: 80px;
    border-bottom: 2px solid #E2E7F1;

    padding-left: 120px;
    padding-right: 120px;

    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
}


@media (max-width: 990px) {
    .user-data {
        display: none
    }
}
</style>

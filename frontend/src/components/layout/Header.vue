
<template>
    <header>
        <div class="container-left">
            <div class="logo-container" @click="reloadPage">
                <div class="logo">
                    <img src="/images/svg/logo.svg" />
                </div>
                <div class="title">Service Desk</div>
            </div>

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
            
            <div class="profile">
                <div class="avatar">
                    {{ getFirstAndLastSymbolName() }}
                </div>
                <div class="user-data">
                    <div class="fullname">{{ accountStore.accountData.firstName }} {{ accountStore.accountData.lastName }}</div>
                    <div class="role">{{ accountStore.getFullRoleName() }}</div>
                </div>
                <div class="menu-bar">
                    <img src="/images/svg/arrow_bottom.svg" />
                </div>
            </div>
        </div>
    </header>
</template>

<script setup lang="ts">
import { useAccountStore } from '@/stores/accountStore';
import { useRoute } from 'vue-router';

const route = useRoute();
const accountStore = useAccountStore();

const navItems = [
    { label: 'Главная', path: '/' },
    { label: 'Мои заявки', path: '/my-applications' },
];

const getFirstAndLastSymbolName = (): string => {
    const data = accountStore.accountData;
    if (!data) return '';

    const firstSymbol = accountStore.accountData.firstName[0] ?? '';
    const lastSymbol = accountStore.accountData.lastName[0] ?? '';

    return `${firstSymbol}${lastSymbol}`.toUpperCase();
};

const isActive = (path: string): boolean => {
    return route.path === path;
};

const reloadPage = () => window.location.reload();
</script>

<style lang="css" scoped>
.menu-bar {
    padding-left: 11px;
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

.title {
    color: var(--text-color-title);
    font-weight: 800;
    font-size: 21px;
    padding-left: 11px;
}

.logo {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background-color: var(--color-main);

    display: flex;
    align-items: center;
    justify-content: center;
}

.logo-container {
    cursor: pointer;
    display: flex;
    align-items: center;
    padding-right: 54px;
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
};
</style>
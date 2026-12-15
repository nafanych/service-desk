<template>
    <RouterLink class="logo-container" to="/">
        <div class="logo">
            <img src="/images/svg/logo.svg" alt="" />
        </div>
        Service Desk
    </RouterLink>
</template>

<style lang="css" scoped>
.logo-container {
    display: flex;
    width: fit-content;
    align-items: center;
    gap: 11px;

    text-decoration: none;
    color: var(--text-color-title);
    font-family: 'Manrope', sans-serif;
    font-size: 21px;
    font-weight: 800;
}

.logo {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background-color: var(--color-main);

    display: flex;
    justify-content: center;
    align-items: center;
}
</style>

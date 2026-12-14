
<template>
    <div class="service-card">
        <div class="top-content">
            <div class="icon">
                <img :src="setImg()" alt="" />
            </div>

            <div class="url-open-icon">
                <img src="/images/svg/url.svg" alt="" />
            </div>
        </div>
        <div class="bottom-content">
            <div class="title">{{ props.title }}</div>
            <div class="desc">{{ props.desc }}</div>
        </div>
    </div>
</template>

<script setup lang="ts">

interface ServiceCard {
    title: string;
    desc: string;
    icon: string;
    path: string;
};

const props = defineProps<ServiceCard>();

const setImg = () => `./images/svg/${props.icon}.svg`;
</script>

<style lang="css" scoped>
.desc {
    color: var(--text-color-main);
    font-size: var(--fontSize-x);
    font-weight: 300;
}

.title {
    color: var(--text-color-title);
    font-size: var(--fontSize-xxl);
    font-weight: 800;
}

.bottom-content {
    padding-top: 12px;
}

.top-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.service-card {
    cursor: pointer;
    flex: 30%;
    height: 158px;

    border-radius: 21px;

    background-color: #fff;
    border: 1px solid #E2E7F1;

    padding: 21px;

    transition: 0.2s linear;
}

.service-card:hover {
    transform: scale(1.01);
}
</style>

<template>
    <div class="service-container">
        <div class="title">Услуги поддержки</div>
        <div class="services">
            <Service
                v-for="service in servicesCards"
                :title="service.title"
                :desc="service.desc"
                :icon="service.icon"
                :path="service.path"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import Service from './Service.vue';

const servicesCards = [
    { title: 'Техника', desc: 'Компьютеры, мониторы и принтеры', icon: 'pc', path: '/' },
    { title: 'Доступы', desc: 'Учётные записи, пароли и права', icon: 'key', path: '/' },
    { title: 'Программы', desc: 'Установка и обновление приложений', icon: 'window', path: '/' },
    { title: 'Сеть и интернет', desc: 'Wi-Fi и подключение к сети', icon: 'wifi', path: '/' },
    { title: 'Почта', desc: 'Настройка почты и общих ящиков', icon: 'mail', path: '/' },
    { title: 'Другие вопросы', desc: 'Если не нашли подходящую услугу', icon: 'who', path: '/' },
];
</script>

<style lang="css" scoped>
.service-container {
    padding-top: 42px;
}

.title {
    color: var(--text-color-title);
    font-size: 28px;
    font-weight: 900;
}

.services {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    gap: 20px 18px;

    padding-top: 22px;
}
</style>
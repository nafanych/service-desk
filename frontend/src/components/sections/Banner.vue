
<template>
    <div class="banner-container">
        <div class="banner">
            <div class="content">
                <div class="title">Чем вам помочь?</div>
                <div class="description">Поможем настроить рабочее место, установить программы<br>и восстановить доступ к сервисам компании.</div>

                <div class="buttons">
                    <Button
                        label="Создать заявку"
                        target-path="/my-applications/create"
                        variant-style="blue"
                        icon="add"
                    />

                    <Button
                        label="Мои заявки"
                        target-path="/my-applications"
                        variant-style="blue-no-background"
                        icon="arrow_left"
                        icon-pos="right"
                    />
                </div>
            </div>
            
            <div class="illustration"><img src="/images/svg/event_1.svg" class="svg-effect" /></div>
        </div>
    </div>
</template>

<script setup lang="ts">
import Button from '../ui/Button.vue';
</script>

<style lang="css" scoped>
.buttons {
    padding-top: 42px;

    display: flex;
    gap: 26px;
}

.description {
    padding-top: 12px;
    color: #4D6080;
    font-size: var(--fontSize-xl);
}

.title {
    font-size: 48px;
    font-weight: 900;

    color: var(--text-color-title);
}

.content {
    padding-top: 43px;
    padding-left: 52px;
}

.banner-container {
    padding-top: 36px;
    display: flex;
}

.banner {
    position: relative;
    width: 100%;
    min-height: 292px;
    background: linear-gradient(90deg, #EDF4FF 0%, #DCE7FF 100%);
    border-radius: 24px;

    display: flex;
    justify-content: space-between;
}

@media (max-width: 1200px) {
    .title {
        font-size: 32px;
    }
}
.svg-effect {
    display: block;
    max-width: 100%;
}
</style>
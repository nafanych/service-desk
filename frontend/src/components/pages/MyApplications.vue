
<template>
    <main>
        <div class="content">
            <div class="top-bar">
                <div class="title">Мои заявки</div>
                <Button
                    label="Создать заявку"
                    target-path="/my-applications/create"
                    variant-style="blue"
                    svg="add"
                />
            </div>

            <div class="toolbar">
                <Input
                    type="text"
                    placeholder="Найти по теме или номеру"
                    icon="search"
                />

                
            </div>

            <div class="applications-table">

            </div>
        </div>
    </main>
</template>

<script setup lang="ts">
import Button from '../ui/Button.vue';
import Input from '../ui/Input.vue';
</script>

<style lang="css" scoped>
.toolbar {
    padding-top: 38px;
}

.title {
    font-size: 36px;
    font-weight: 800;
    color: var(--text-color-title);
}

.top-bar {
    display: flex;
    justify-content: space-between;
}

.content {
    padding-top: 47px;
}
</style>
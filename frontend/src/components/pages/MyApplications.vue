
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
                <div class="input-container">
                    <Input
                        type="text"
                        placeholder="Найти по теме или номеру"
                        icon="search"
                    />
                </div>
                
                <div class="sections-container">
                    <CustomSelect
                        :sections="['Все статусы', 'Новые', 'На проверке', 'В работе', 'Закрытые', 'Отклоненные']"
                    />

                    <CustomSelect
                        :sections="['Все категории', 'Техника', 'Доступы', 'Программы', 'Сеть и интернет', 'Почта', 'Другие вопросы']"
                    />

                    <CustomSelect
                        :sections="['Все приоритеты', 'Высокий', 'Средний', 'Низкий']"
                    />
                </div>
            </div>

            <Applications />
        </div>
    </main>
</template>

<script setup lang="ts">
import Applications from '../sections/Applications.vue';
import Button from '../ui/Button.vue';
import CustomSelect from '../ui/CustomSelect.vue';
import Input from '../ui/Input.vue';
</script>

<style lang="css" scoped>
.toolbar {
    display: flex;
    padding-top: 38px;
    padding-bottom: 28px;
}

.sections-container {
    padding-left: 12px;
    width: 60%;

    display: flex;
    flex-wrap: wrap;
    gap: 14px;
}

.input-container {
    width: 40%;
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
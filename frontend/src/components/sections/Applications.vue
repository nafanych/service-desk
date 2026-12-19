
<template>
    <div class="top-header grid-table">
        <span>Номер</span>
        <span>Тема</span>
        <span>Статус</span>
        <span>Приоритет</span>
        <span>Исполнитель</span>
        <span>Изменено</span>
    </div>

    <div class="applications-list grid-table">
        <div class="application" v-for="application in applications">
            <span>{{ application.id }}</span>
            <span>{{ application.theme }} {{ application.title }}</span>
            <span>{{ application.status }}</span>
            <span>{{ application.priority }}</span>
            <span>{{ application.executor }}</span>
            <span>{{ application.edit }}</span>
        </div>
    </div>
</template>

<script setup lang="ts">

const applications = [
    {
        id: 1,
        theme: 'Почта',
        title: 'Не приходит код',
        status: 'В работе',
        priority: 'Высокий',
        executor: 'Васько Вася',
        edit: '20.12.26 / 3:28'
    }
];
</script>

<style lang="css" scoped>
.top-header {
    height: 47px;
    padding: 14px;
    background-color: #F9FBFE;
    border: 1.2px solid #D6DDE9;

    border-radius: 10px;
}

.grid-table {
    display: grid;
    flex-wrap: wrap;
    align-items: center;
    grid-template-columns: 8% 30% 14% 14% 16% 14% 4%;
}

span {
    color: var(--text-color-main);
    font-size: var(--fontSize-m);
    font-weight: 500;
}
</style>
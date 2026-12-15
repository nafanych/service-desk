
<template>
    <div class="content-page">
        <div class="title">{{ isRegister ? 'Регистрация' : 'Вход в Service Desk' }}</div>
        <div class="desc">{{ isRegister ? 'Создайте аккаунт сотрудника' : 'Войдите с рабочей почтой' }}</div>

        <div class="inputs">
            <Input
                v-if="isRegister"
                v-model="fullName"
                label="Имя и фамилия"
                type="text"
            />

            <Input
                v-model="mail"
                label="Рабочая почта"
                type="text"
            />

            <Input
                v-model="password"
                label="Пароль"
                type="password"
            />
        </div>

        <div class="bottom-buttons">
            <div v-if="authError" class="auth-error" role="alert">
                {{ authError }}
            </div>

            <Button
                :label="isRegister ? 'Зарегистрироваться' : 'Войти'"
                variant-style="blue"
                @click="submit"
            />

            <Button
                :label="isRegister ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'"
                variant-style="blue-no-background"
                :target-path="isRegister ? '/login' : '/register'"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { authService } from '@/services/auth';
import { useAccountStore } from '@/stores/accountStore';
import Button from '../ui/Button.vue';
import Input from '../ui/Input.vue';

interface AuthProps {
    mode: 'login' | 'register';
};

const props = defineProps<AuthProps>();
const router = useRouter();
const accountStore = useAccountStore();
const isRegister = computed(() => props.mode === 'register');

const fullName = ref('');
const mail = ref('');
const password = ref('');
const authError = ref('');
const isSubmitting = ref(false);

watch(isRegister, () => {
    authError.value = '';
});

const submit = async () => {
    if (isSubmitting.value) return;

    isSubmitting.value = true;
    authError.value = '';

    try {
        const result = isRegister.value
            ? await authService.registerAccount(fullName.value, mail.value, password.value)
            : await authService.loginAccount(mail.value, password.value);

        accountStore.accountData = result.data.account;
        password.value = '';
        await router.push('/');
    } catch (error) {
        authError.value = error instanceof Error ? error.message : 'не удалось выполнить запрос';
    } finally {
        isSubmitting.value = false;
    }
};

</script>

<style lang="css" scoped>
.auth-error {
    color: #b42318;
    font-size: 16.8px;
}

.bottom-buttons {
    padding-top: 40.8px;

    display: flex;
    flex-direction: column;
    gap: 12px;
}

.inputs {
    width: 100%;
    padding-top: 43px;

    display: flex;
    flex-direction: column;
    gap: 32px;
}

.desc {
    padding-top: 9.2px;
    color: var(--text-color-main);
    font-size: 19.2px;
    font-weight: 300;
}

.title {
    color: var(--text-color-title);
    font-size: 40.8px;
    font-weight: 800;
}

.content-page {
    position: absolute;
    transform: translate(-50%, -50%);
    top: 50%;
    left: 50%;

    padding: 56.7px;

    width: 624px;
    height: auto;

    background-color: #fff;
    border-radius: 24px;
}
</style>

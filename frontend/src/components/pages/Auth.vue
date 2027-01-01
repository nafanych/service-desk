<template>
    <div class="container">
        <div class="w45">
            <div class="support">
                <Logo />

                <img class="illustration" src="/images/svg/event_1.svg" alt="" />

                <div class="title">Поддержка сотрудников</div>
                <div class="desc">
                    Оставляйте заявки, прикрепляйте файлы<br>
                    и следите за ответами специалистов
                </div>
            </div>
        </div>

        <div class="w55">
            <div :key="mode" class="content-page fade-in">
                <div class="title">{{ isRegister ? 'Регистрация' : 'Вход в Service Desk' }}</div>
                <div class="desc">{{ isRegister ? 'Создайте аккаунт сотрудника' : 'Войдите с рабочей почтой.' }}</div>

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
                        :loading="isSubmitting"
                        @click="submit"
                    />

                    <div class="switch-form">
                        {{ isRegister ? 'Уже есть аккаунт?' : 'Нет аккаунта?' }}
                        <Button
                            :label="isRegister ? 'Войти' : 'Зарегистрироваться'"
                            variant-style="blue-no-background"
                            :target-path="isRegister ? '/login' : '/register'"
                        />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { authService } from '@/services/auth';
import { useAccountStore } from '@/stores/accountStore';
import Button from '../ui/Button.vue';
import Input from '../ui/Input.vue';
import Logo from '../ui/Logo.vue';

interface AuthProps {
    mode: 'login' | 'register';
};

const props = defineProps<AuthProps>();
const router = useRouter();
const route = useRoute();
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
        const redirect = route.query.redirect;

        if (typeof redirect === 'string' && /^\/my-applications(\/(create|\d+))?$/.test(redirect)) {
            await router.push(redirect);
        } else {
            await router.push('/');
        }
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
    font-size: var(--fontSize-l);
}

.switch-form {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 8px;

    color: var(--text-color-main);
    letter-spacing: -0.008em;
}

.switch-form .button-content {
    height: 24px;
    padding: 0;
    font-weight: 600;
}

.bottom-buttons .button-content--blue {
    height: 48px;
    font-weight: 600;
}

.bottom-buttons {
    padding-top: 36px;

    display: flex;
    flex-direction: column;
    gap: 23px;
}

.inputs {
    width: 100%;
    padding-top: 36px;

    display: flex;
    flex-direction: column;
    gap: 26px;
}

.desc {
    padding-top: 8px;
    color: var(--text-color-main);
    font-size: 16px;
    line-height: 24px;
    letter-spacing: -0.008em;
}

.title {
    color: var(--text-color-title);
    font-family: 'Manrope', sans-serif;
    font-size: 34px;
    line-height: 48px;
    letter-spacing: -0.02em;
    font-weight: 800;
}

.content-page {
    width: 424px;
    max-width: 100%;
    padding-block: 49px 40px;
}

.w55 {
    flex: 5;
    min-width: 0;
    display: flex;
    justify-content: center;
    align-items: center;
}

.illustration {
    display: block;
    max-width: 100%;
    margin: 110px auto 70px;
}

.support .title {
    font-size: 36px;
    line-height: 50px;
}

.support .desc {
    padding-top: 22px;
    font-size: var(--fontSize-xxl);
    line-height: 30px;
    letter-spacing: -0.02em;
}

.support {
    width: 77.5%;
    margin: 0 auto;
    padding-block: 58px 40px;
}

.w45 {
    flex: 4;
    min-width: 0;
    background: linear-gradient(90deg, #EEF4FF, #DDE8FF);
}

.container {
    width: 100%;
    min-height: 100dvh;
    display: flex;
    background-color: #fff;
    font-family: 'Inter', sans-serif;
    font-size: var(--fontSize-x);
}

@media (min-width: 1680px) and (min-height: 960px) {
    .support, .content-page {
        zoom: 1.2;
    }
}

@media (max-width: 1280px) {
    .support .title {
        font-size: 28px;
        line-height: 36px;
    }

    .support .desc br {
        display: none;
    }
}

@media (max-width: 900px) {
    .w45 {
        display: none;
    }

    .w55 {
        padding-inline: 24px;
    }

    .title {
        font-size: 28px;
        line-height: 38px;
    }
}
</style>

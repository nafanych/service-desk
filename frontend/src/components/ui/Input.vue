
<template>
    <div class="input-wrapper">
        <div class="label" v-if="props.label">{{ props.label }}</div>

        <div class="input-content">
            <img v-if="props.icon" :src="iconPath" />
            <input
                v-model="model"
                :type="props.type"
                :placeholder="props.placeholder"
            />
        </div>
        
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface InputProp {
    label?: string;
    type: 'text' | 'number' | 'password' | 'mail';
    icon?: string;
    placeholder?: string;
};

const props = withDefaults(defineProps<InputProp>(), {
    type: 'text'
});

const iconPath = computed(() => `/images/svg/${props.icon}.svg`);
const model = defineModel<string | number>();
</script>

<style lang="css" scoped>
.label {
    padding-bottom: 9.6px;
    color: var(--text-color-desc);
    font-size: 16.8px;
    font-weight: 500;
}

.input-content {
    display: flex;
    align-items: center;

    width: 100%;
    height: 46.8px;
    border: 1.2px solid #D6DDE9;
    border-radius: 10.4px;
}

img {
    margin-left: 12px;
}

input {
    width: 100%;
    height: 100%;
    padding-right: 12px;
    padding-left: 12px;
    
    background-color: transparent;
    border: none;
    outline: none;

    color: var(--text-color-title);
    font-size: var(--fontSize-x);
}

input::placeholder {
    font-size: var(--fontSize-x);
}

.input-wrapper {
    width: auto;
    height: auto;

    display: flex;
    flex-direction: column;
}

.form-field .label {
    padding-bottom: 8px;

    font-size: var(--fontSize-l);
    line-height: 20px;
}

.form-field .input-content {
    height: 46px;

    border: 1px solid #D6DDE9;
    border-radius: 9px;
}

.form-field .input-content:focus-within {
    outline: 1px solid var(--color-main);
}

.form-field input {
    padding-left: 15px;

    color: var(--text-color-desc);
    user-select: text;
}

.search-field .input-content {
    height: 46px;

    border: 1px solid #DCE2ED;
    border-radius: 10px;
    background-color: #fff;
}

.search-field .input-content:focus-within {
    border-color: var(--color-main);
}

.search-field img {
    margin-left: 15px;
}

.search-field input {
    min-width: 0;
    padding-left: 10px;

    letter-spacing: -0.008em;
    user-select: text;
}

.search-field input::placeholder {
    color: #8190A8;
}
</style>
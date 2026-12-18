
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

const iconPath = computed(() => `./images/svg/${props.icon}.svg`);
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
</style>
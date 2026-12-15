
<template>
    <div class="input-content">
        <div class="label">{{ props.label }}</div>
        <input
            v-model="model"
            :type="props.type"
            :placeholder="props.placeholder"
        />
    </div>
</template>

<script setup lang="ts">

interface InputProp {
    label: string;
    type: 'text' | 'number' | 'password' | 'mail';
    placeholder?: string;
};

const props = withDefaults(defineProps<InputProp>(), {
    type: 'text'
});

const model = defineModel<string | number>();
</script>

<style lang="css" scoped>
.label {
    color: var(--text-color-desc);
    font-size: 16.8px;
    font-weight: 500;
}

input {
    width: 100%;
    margin-top: 9.6px;
    height: 46.8px;
    border: 1.2px solid #D6DDE9;
    border-radius: 10.4px;

    padding-left: 19.2px;

    display: flex;
    align-items: center;
    outline: none;

    color: var(--text-color-title);
    font-size: 18px;
}

.input-content {
    width: auto;
}
</style>
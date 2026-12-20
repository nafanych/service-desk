<template>
    <div
        ref="container"
        class="section-container"
        @keydown.esc="close"
        @focusout="onFocusOut"
    >
        <button
            ref="trigger"
            class="section"
            type="button"
            :aria-expanded="open"
            @click="open = !open"
        >
            {{ currentSection }}
            <img :src="open ? '/images/svg/arrow_top.svg' : '/images/svg/arrow_bottom.svg'" alt="" />
        </button>

        <div v-if="open" class="sections-list">
            <button
                v-for="section in filteredSections"
                :key="section"
                class="section"
                type="button"
                @click="select(section)"
            >
                {{ section }}
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';

const props = defineProps<{ sections: string[] }>();
const currentSection = defineModel<string>({ required: true });
const open = ref(false);
const container = ref<HTMLElement>();
const trigger = ref<HTMLButtonElement>();
const filteredSections = computed(() => props.sections.filter(section => section !== currentSection.value));

function close() {
    open.value = false;
    trigger.value?.focus();
}

function select(section: string) {
    currentSection.value = section;
    close();
}

function onFocusOut(event: FocusEvent) {
    if (!container.value?.contains(event.relatedTarget as Node | null)) {
        open.value = false;
    }
}

function onOutsideClick(event: PointerEvent) {
    if (!container.value?.contains(event.target as Node)) {
        open.value = false;
    }
}

onMounted(() => document.addEventListener('pointerdown', onOutsideClick));
onUnmounted(() => document.removeEventListener('pointerdown', onOutsideClick));
</script>

<style lang="css" scoped>
.section-container {
    position: relative;
}

.section {
    display: flex;
    justify-content: space-between;
    align-items: center;

    width: 100%;
    padding: 0 15px;
    height: 46px;

    color: var(--text-color-desc);
    font-size: var(--fontSize-l);
    font-weight: 500;
    line-height: 20px;
    letter-spacing: -0.008em;

    background-color: #fff;
    border: 1px solid #DCE2ED;
    border-radius: 10px;
    cursor: pointer;
}

.form-field .section {
    font-size: var(--fontSize-x);
    font-weight: 400;

    border-color: #D6DDE9;
    border-radius: 9px;
}

.section:hover,
.section:focus-visible,
.section[aria-expanded="true"] {
    color: var(--color-main);
    background-color: #F9FBFE;
}

.section:focus-visible {
    outline: 1px solid var(--color-main);
    outline-offset: -2px;
}

.sections-list {
    position: absolute;
    top: calc(100% + 6px);
    z-index: 1;

    width: 100%;
    max-height: 45vh;
    overflow-y: auto;

    border: 1px solid #DCE2ED;
    border-radius: 10px;
    background-color: #fff;
}

.sections-list .section {
    border: none;
    border-radius: 0;
}
</style>
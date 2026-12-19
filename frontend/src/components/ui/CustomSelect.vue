<template>
    <div class="section-container" ref="clickContainer">
        <div class="section current-section" @click="isSectionsListOpen = !isSectionsListOpen">
            <div class="section-label">{{ currentSection }}</div>
            <div class="arrow">
                <img :src="setArrowImg" />
            </div>
        </div>

        <div class="sections-list" v-if="isSectionsListOpen">
            <div class="section section-list"
                v-for="section in filteredSections"
                :key="section"
                @click="clickSection(section)"
            >
                {{ section }}
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';

interface CustomSelectProp {
    sections: string[];
};

const props = withDefaults(defineProps<CustomSelectProp>(), {});

const currentSection = ref(props.sections[0]);
const isSectionsListOpen = ref(false);
const clickContainer = ref<HTMLElement | null>(null);

const filteredSections = computed(() => props.sections.filter((section) => section !== currentSection.value));
const setArrowImg = computed(() => isSectionsListOpen.value ? `./images/svg/arrow_top.svg` : `./images/svg/arrow_bottom.svg`);

const clickSection = (newSection: string) => {
    currentSection.value = newSection;
    isSectionsListOpen.value = false;
};

const handleClickOutside = (event: MouseEvent) => {
    if (!isSectionsListOpen.value) return;

    if (clickContainer.value && !clickContainer.value.contains(event.target as Node)) {
        isSectionsListOpen.value = false;
    };
};

onMounted(() => document.addEventListener('click', handleClickOutside));
onUnmounted(() => document.removeEventListener('click', handleClickOutside));
</script>

<style lang="css" scoped>
.section {
    display: flex;
    justify-content: space-between;
    align-items: center;

    padding: 12px;
    height: 46px;

    color: var(--text-color-desc);
    font-size: var(--fontSize-l);
    font-weight: 500;

    border: 1.2px solid #D6DDE9;
    border-radius: 10.4px;
}

.sections-list {
    display: flex;
    flex-direction: column;
    padding-top: 14px;
    gap: 14px;
}

.arrow {
    display: flex;
    align-items: center;
    justify-content: center;

    padding-left: 69px;
}

.section-container {
    flex: 1;
    cursor: pointer;
}
</style>

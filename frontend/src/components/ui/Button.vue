<template>
  <button type="button"
    :class="[
      'button-content', 
      `button-content--${props.variantStyle}`,
      { 'button-content--icon-right': props.iconPos === 'right' }
    ]"
    @click="buttonClick"
  >
    <img v-if="props.icon" :src="iconPath" alt="" />
    <span>{{ props.label }}</span>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

interface ButtonProp {
  label: string;
  variantStyle?: 'blue' | 'blue-no-background'; 
  icon?: string;
  iconPos?: 'left' | 'right';
  targetPath?: string;
}

const props = withDefaults(defineProps<ButtonProp>(), {
  variantStyle: 'blue',
  iconPos: 'left',
});

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void;
}>();

const iconPath = computed(() => `/images/svg/${props.icon}.svg`);

const buttonClick = (event: MouseEvent) => {
  emit('click', event);

  if (props.targetPath) {
      router.push(props.targetPath);
  };
};
</script>

<style lang="css" scoped>
.button-content {
  border: none;
  font: inherit;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 9px;
  
  width: auto;
  height: 46px;
  padding: 0 20px;
  border-radius: 10px;
  cursor: pointer;
}

.button-content--icon-right {
  flex-direction: row-reverse;
}

.button-content--blue {
  font-weight: 700;
  color: #fff;
  background-color: var(--color-main);
}

.button-content--blue-no-background {
  font-weight: 700;
  color: var(--color-main);
  background-color: transparent;
}
.button-content:focus-visible {
  outline: 2px solid var(--color-main);
  outline-offset: 3px;
}
</style>

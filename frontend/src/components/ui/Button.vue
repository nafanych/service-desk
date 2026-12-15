<template>
  <div 
    :class="[
      'button-content', 
      `button-content--${props.variantStyle}`,
      { 'button-content--icon-right': props.svgPos === 'right' }
    ]"
    @click="buttonClick"
  >
    <img v-if="props.svg" :src="svgPath" alt="" />
    <span>{{ props.label }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

interface ButtonProp {
  label: string;
  variantStyle?: 'blue' | 'blue-no-background'; 
  svg?: string;
  svgPos?: 'left' | 'right';
  targetPath?: string;
}

const props = withDefaults(defineProps<ButtonProp>(), {
  variantStyle: 'blue',
  svgPos: 'left',
});

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void;
}>();

const svgPath = computed(() => `./images/svg/${props.svg}.svg`);

const buttonClick = (event: MouseEvent) => {
  emit('click', event);

  if (props.targetPath) {
      router.push(props.targetPath);
  };
};
</script>

<style lang="css" scoped>
.button-content {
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
</style>

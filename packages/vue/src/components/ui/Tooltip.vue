<script setup lang="ts">
import { TooltipRoot, useForwardPropsEmits, type TooltipRootProps, type TooltipRootEmits } from 'reka-ui'

const props = defineProps<TooltipRootProps>()
const emits = defineEmits<TooltipRootEmits>()
// Forward only set props: Vue casts an absent `open` to false, so the tooltip never showed.
const forwarded = useForwardPropsEmits(props, emits)
</script>

<template>
  <TooltipRoot v-bind="forwarded">
    <slot />
  </TooltipRoot>
</template>

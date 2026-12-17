<script setup lang="ts">
import {
  ContextMenuSub as ContextMenuSubPrimitive,
  useForwardPropsEmits,
  type ContextMenuSubProps,
  type ContextMenuSubEmits,
} from 'reka-ui'

const props = defineProps<ContextMenuSubProps>()
const emits = defineEmits<ContextMenuSubEmits>()
// Forward only set props: Vue casts an absent `open` to false, so the submenu never opened.
const forwarded = useForwardPropsEmits(props, emits)
</script>

<template>
  <ContextMenuSubPrimitive v-bind="forwarded">
    <slot />
  </ContextMenuSubPrimitive>
</template>

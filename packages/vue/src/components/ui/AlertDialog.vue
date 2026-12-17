<script setup lang="ts">
import {
  AlertDialogRoot,
  useForwardPropsEmits,
  type AlertDialogProps,
  type AlertDialogEmits,
} from 'reka-ui'

const props = defineProps<AlertDialogProps>()
const emits = defineEmits<AlertDialogEmits>()
// Forward only set props: Vue casts an absent `open` to false, pinning the dialog closed.
const forwarded = useForwardPropsEmits(props, emits)
</script>

<template>
  <AlertDialogRoot v-bind="forwarded">
    <slot />
  </AlertDialogRoot>
</template>

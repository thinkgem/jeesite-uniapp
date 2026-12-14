<!--
 * Copyright (c) 2013-Now https://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author ThinkGem
-->
<script setup lang="ts">
import { computed } from 'vue'
import { usePermission } from '@/hooks/usePermission'

/**
 * 备选组件
 *
 * 按钮级权限推荐直接使用：
 *   v-if="hasPermission('sys:user:view')"
 *
 * 此组件适合需要包裹插槽内容、或模板中不方便引入 usePermission 的场景。
 */

// #ifdef MP-WEIXIN
defineOptions({
  name: 'JsAuthority',
  // 去掉小程序自定义组件的包裹层，避免影响 flex 布局
  virtualHost: true,
})
// #endif

const props = withDefaults(defineProps<{
  /** 权限字符串，支持字符串或字符串数组 */
  value?: string | string[]
}>(), {
  value: '',
})

const { hasPermission } = usePermission()

const showSlot = computed(() => {
  if (!props.value) {
    return true
  }
  return hasPermission(props.value)
})
</script>

<template>
  <slot v-if="showSlot" />
</template>

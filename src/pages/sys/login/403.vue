<!--
 * Copyright (c) 2013-Now https://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author ThinkGem
-->
<script setup lang="ts">
import { isPageTabbar } from '@/tabbar/store'
import { HOME_PAGE } from '@/utils'

defineOptions({
  name: 'NoPermission',
})

definePage({
  style: {
    navigationBarTitleText: '%common.noPermission%',
  },
})

/**
 * 返回首页
 */
function goHome() {
  if (isPageTabbar(HOME_PAGE)) {
    uni.switchTab({ url: HOME_PAGE })
  }
  else {
    uni.reLaunch({ url: HOME_PAGE })
  }
}
</script>

<template>
  <view class="no-permission-page">
    <js-icon icon="i-carbon-warning-alt" :size="80" color="#f0a020" />
    <text class="title">{{ $t('common.noPermission') }}</text>
    <text class="desc">{{ $t('common.noPermissionDesc') }}</text>
    <wd-button type="primary" round @click="goHome">
      {{ $t('common.backHome') }}
    </wd-button>
  </view>
</template>

<style lang="scss" scoped>
.no-permission-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60rpx;
  background-color: #f8f8f8;

  .title {
    margin-top: 40rpx;
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
  }

  .desc {
    margin: 20rpx 0 60rpx;
    font-size: 26rpx;
    color: #999;
    text-align: center;
  }
}
</style>

/**
 * Copyright (c) 2013-Now https://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author ThinkGem
 */
import type { AuthInfo } from '@/api/types/login'
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getAuthInfo } from '@/api/sys/login'
import { useUserStore } from './user'

/**
 * 权限 Store
 *
 * 权限码来源：GET /a/authInfo -> { stringPermissions: string[], roles: string[] }
 * 权限码按 ":" 拆分后保存，匹配规则与 PC 端保持一致（前缀匹配）。
 */
export const usePermissionStore = defineStore(
  'permission',
  () => {
    // 权限码列表，如 'sys:user:view' -> ['sys', 'user', 'view']
    const permCodeList = ref<string[][]>([])
    // 角色编码列表
    const roles = ref<string[]>([])
    // 是否已完成一次加载
    const isLoaded = ref(false)
    // 最近一次加载时间
    const lastUpdateTime = ref(0)

    // 并发控制：避免登录页、首页、路由守卫同时请求 authInfo
    let loadingPromise: Promise<void> | null = null

    /**
     * 拉取权限信息
     * @param force 是否强制刷新
     */
    async function changePermissionCode(force = false) {
      if (!force && isLoaded.value) {
        return
      }
      if (loadingPromise) {
        return loadingPromise
      }
      loadingPromise = (async () => {
        const authInfo = await getAuthInfo() as AuthInfo
        const permissions = Array.isArray(authInfo?.stringPermissions)
          ? authInfo.stringPermissions
          : []
        permCodeList.value = permissions
          .filter(item => !!item)
          .map(item => item.split(':'))
        roles.value = Array.isArray(authInfo?.roles) ? authInfo.roles : []
        // 同步给用户 Store，兼容现有 tabbar / 菜单的角色过滤
        useUserStore().setRoles(roles.value)
        isLoaded.value = true
        lastUpdateTime.value = Date.now()
      })()
      try {
        await loadingPromise
      }
      finally {
        loadingPromise = null
      }
    }

    /**
     * 清空权限（退出登录时调用）
     */
    function reset() {
      permCodeList.value = []
      roles.value = []
      isLoaded.value = false
      lastUpdateTime.value = 0
      loadingPromise = null
    }

    return {
      permCodeList,
      roles,
      isLoaded,
      lastUpdateTime,
      changePermissionCode,
      reset,
    }
  },
  {
    persist: true,
  },
)

/**
 * Copyright (c) 2013-Now https://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author ThinkGem
 */
import { usePermissionStore } from '@/store/permission'
import { useUserStore } from '@/store/user'

type PermissionValue = string | string[] | undefined

/**
 * 权限判断，匹配规则与 PC 端 usePermission 保持一致
 *
 * - 空值默认放行
 * - 支持字符串或字符串数组，数组表示拥有任意一个即可
 * - 权限码按 ":" 做前缀匹配，如后端有 `sys:user:view`，传入 `sys:user` 也会命中
 */
export function usePermission() {
  const permissionStore = usePermissionStore()

  function hasPermission(value?: PermissionValue, def = true): boolean {
    if (!value) {
      return def
    }
    // 权限尚未加载完成时，非空权限一律视为无权限，避免按钮先展示后隐藏
    if (!permissionStore.isLoaded) {
      return false
    }

    const values = Array.isArray(value) ? value : [value]
    const permiCodeList = permissionStore.permCodeList

    for (const val of values) {
      if (!val) {
        continue
      }
      const currPermi = val.split(':')
      for (const permi of permiCodeList) {
        if (isPermitted(permi, currPermi)) {
          return true
        }
      }
    }
    return false
  }

  /**
   * 角色判断，支持字符串或字符串数组
   */
  function hasRole(value?: PermissionValue, def = true): boolean {
    if (!value) {
      return def
    }
    const values = Array.isArray(value) ? value : [value]
    const userInfo = useUserStore().userInfo as any
    const roles: string[] = permissionStore.roles.length
      ? permissionStore.roles
      : Array.isArray(userInfo?.roles) && userInfo.roles.length
        ? userInfo.roles
        : userInfo?.role
          ? [userInfo.role]
          : []
    return values.some(role => roles.includes(role))
  }

  /**
   * 强制刷新权限
   */
  function refreshPermission() {
    return permissionStore.changePermissionCode(true)
  }

  return {
    hasPermission,
    hasRole,
    refreshPermission,
  }
}

/**
 * 判断后端权限是否覆盖当前需要的权限（前缀匹配）
 */
function isPermitted(permi: string[], currPermi: string[]) {
  for (const i in permi) {
    if (permi[i] !== currPermi[i]) {
      return false
    }
  }
  return true
}

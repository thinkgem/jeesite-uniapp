/**
 * Copyright (c) 2013-Now https://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author ThinkGem
 */
import type { MenuNode } from '@/api/types/menu'
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getMenuRoute } from '@/api/sys/login'
import { useConfig } from '@/hooks/useConfig'
import { usePermission } from '@/hooks/usePermission'
import { getAllPages } from '@/utils/index'
import { usePermissionStore } from './permission'

/**
 * 默认菜单：后端菜单接口不可用时兜底
 * 需要权限控制的菜单项，配置 permi 即可，如 permi: 'sys:user:view'
 */
const DEFAULT_MENU_LIST: MenuNode[] = [
  {
    menuCode: 'a-1',
    menuName: '增删改查',
    menuIcon: 'i-carbon-document',
    menuColor: '',
    url: '',
    children: [
      {
        menuCode: 'a13',
        menuName: '列表',
        menuIcon: 'i-carbon-thumbs-up',
        menuColor: '',
        url: '/pages/testData/list',
        permi: 'test:testData:view',
      },
      {
        menuCode: 'a11',
        menuName: '新增',
        menuIcon: 'i-carbon-add-alt',
        menuColor: '',
        url: '/pages/testData/form',
        permi: 'test:testData:edit',
      },
      {
        menuCode: 'a10',
        menuName: '请假',
        menuIcon: 'i-carbon-time',
        menuColor: '',
        url: '/pages/oa/oaLeave/list',
      },
    ],
  },
  {
    menuCode: 'a',
    menuName: '公文管理',
    menuIcon: 'i-carbon-home',
    menuColor: '#919328',
    url: '',
    children: [
      {
        menuCode: 'a1',
        menuName: '收文',
        menuIcon: 'i-carbon-email',
        menuColor: '#919328',
        url: '/pages/testData/form',
      },
      {
        menuCode: 'a2',
        menuName: '发文',
        menuIcon: 'i-carbon-bookmark',
        menuColor: '#919328',
        url: '/pages/testData/form',
      },
      {
        menuCode: 'a3',
        menuName: '查询',
        menuIcon: 'i-carbon-search',
        menuColor: '#919328',
        url: '/pages/testData/list',
      },
    ],
  },
  {
    menuCode: 'a-2',
    menuName: '功能列表',
    menuIcon: '',
    menuColor: '#0d9311',
    url: '',
    children: [
      {
        menuCode: 'a21',
        menuName: '找回密码',
        menuIcon: '',
        menuColor: '#0d9311',
        url: '/pages/sys/login/forget',
      },
      {
        menuCode: 'a22',
        menuName: '注册用户',
        menuIcon: '',
        menuColor: '#0d9311',
        url: '/pages/sys/login/register',
      },
      {
        menuCode: 'a23',
        menuName: '个人资料',
        menuIcon: '',
        menuColor: '#0d9311',
        url: '/pages/sys/user/info',
      },
      {
        menuCode: 'a24',
        menuName: '关于我们',
        menuIcon: '',
        menuColor: '#0d9311',
        url: '/pages/sys/user/about',
      },
      {
        menuCode: 'a25',
        menuName: '修改密码',
        menuIcon: '',
        menuColor: '#0d9311',
        url: '/pages/sys/user/pwd',
      },
      {
        menuCode: 'a26',
        menuName: '意见反馈',
        menuIcon: '',
        menuColor: '#0d9311',
        url: '/pages/sys/user/comment',
      },
      {
        menuCode: 'a27',
        menuName: '系统设置',
        menuIcon: '',
        menuColor: '#0d9311',
        url: '/pages/sys/user/setting',
      },
      {
        menuCode: 'a28',
        menuName: '列表演示',
        menuIcon: '',
        menuColor: '#0d9311',
        url: '/pages/testData/list',
      },
      {
        menuCode: 'a29',
        menuName: '表单演示',
        menuIcon: '',
        menuColor: '#0d9311',
        url: '/pages/testData/form',
      },
    ],
  },
]

/**
 * 获取一份全新的默认菜单，避免多个实例共享同一份数据
 */
function getDefaultMenuList(): MenuNode[] {
  return DEFAULT_MENU_LIST.map(item => ({
    ...item,
    children: item.children?.map(child => ({ ...child })),
  }))
}

/**
 * 兼容后端可能返回的多种结构
 */
function extractMenuArray(res: any): any[] {
  if (Array.isArray(res)) {
    return res
  }
  if (Array.isArray(res?.list)) {
    return res.list
  }
  if (Array.isArray(res?.menuList)) {
    return res.menuList
  }
  if (Array.isArray(res?.data)) {
    return res.data
  }
  if (Array.isArray(res?.data?.list)) {
    return res.data.list
  }
  if (Array.isArray(res?.data?.menuList)) {
    return res.data.menuList
  }
  return []
}

/**
 * 将后端路由转换为移动端页面路由
 * 例如：/test/testData/list -> /pages/testData/list
 */
function resolveMenuUrl(url: string, pagePaths: Set<string>): string {
  if (!url) {
    return ''
  }
  // 已经是移动端页面路由
  if (url.startsWith('/pages/')) {
    return url
  }
  // 外部链接交给 webview 页面
  if (/^https?:\/\//.test(url)) {
    return `/pages/sys/common/webview?url=${encodeURIComponent(url)}`
  }
  const queryIndex = url.indexOf('?')
  const pathPart = queryIndex >= 0 ? url.slice(0, queryIndex) : url
  const queryPart = queryIndex >= 0 ? url.slice(queryIndex + 1) : ''
  const segments = pathPart.split('/').filter(Boolean)
  // 从前往后逐段去掉模块标识，直到匹配到已注册的移动端页面
  for (let i = 0; i < segments.length; i++) {
    const candidate = `/pages/${segments.slice(i).join('/')}`
    if (pagePaths.has(candidate)) {
      return queryPart ? `${candidate}?${queryPart}` : candidate
    }
  }
  // 找不到对应页面时保留原地址，由点击时给出友好提示
  return url
}

/**
 * 将后端 menuRoute 节点映射为页面菜单节点
 * 后端已返回 children 树结构，这里只做字段映射，不重建树
 */
function mapMenuNode(raw: any, pagePaths: Set<string>): MenuNode | null {
  if (!raw) {
    return null
  }
  const meta = raw.meta || {}
  const hideMenu = meta.hideMenu ?? raw.hideMenu
  if (hideMenu === true || hideMenu === '1' || hideMenu === 'true') {
    return null
  }
  const children = Array.isArray(raw.children)
    ? raw.children
        .map(child => mapMenuNode(child, pagePaths))
        .filter((item): item is MenuNode => !!item)
    : []
  const menuName = meta.title || raw.menuName || raw.name || ''
  if (!menuName && children.length === 0) {
    return null
  }
  return {
    ...raw,
    menuCode: String(raw.id || raw.menuCode || raw.name || menuName),
    menuName,
    menuIcon: meta.icon || raw.menuIcon || raw.icon || '',
    menuColor: meta.color || raw.menuColor || raw.color || '',
    url: resolveMenuUrl(raw.url || meta.url || '', pagePaths),
    permi: meta.permission || raw.permission || raw.permi || '',
    children,
  }
}

/**
 * 按权限过滤菜单，父菜单没有 url 且子菜单全部被过滤时，父菜单也隐藏
 */
function filterMenuList(list: MenuNode[]): MenuNode[] {
  const permissionStore = usePermissionStore()
  // 权限尚未加载时不做过滤，避免菜单整体不可见；接口侧仍有后端鉴权
  if (!permissionStore.isLoaded) {
    return list
  }
  const { hasPermission } = usePermission()
  const filter = (items: MenuNode[]): MenuNode[] => {
    return items
      .filter(item => !item.permi || hasPermission(item.permi))
      .map(item => ({
        ...item,
        children: filter(item.children || []),
      }))
      .filter(item => !!item.url || (item.children?.length || 0) > 0)
  }
  return filter(list)
}

export const useMenuStore = defineStore(
  'menu',
  () => {
    const menuList = ref<MenuNode[]>(getDefaultMenuList())
    const isLoaded = ref(false)
    const lastUpdateTime = ref(0)

    let loadingPromise: Promise<void> | null = null

    /**
     * 拉取后端菜单；失败或为空时使用默认菜单
     * @param force 是否强制刷新
     */
    async function fetchMenus(force = false) {
      if (loadingPromise) {
        return loadingPromise
      }
      if (!force && isLoaded.value) {
        return
      }
      // 未开启后端菜单路由时，直接使用本地固定菜单
      if (!useConfig().enableMenuRoute) {
        menuList.value = filterMenuList(getDefaultMenuList())
        isLoaded.value = true
        lastUpdateTime.value = Date.now()
        return
      }
      loadingPromise = (async () => {
        try {
          const permissionStore = usePermissionStore()
          if (!permissionStore.isLoaded) {
            try {
              await permissionStore.changePermissionCode()
            }
            catch (error) {
              console.error('加载权限信息失败:', error)
            }
          }
          const res = await getMenuRoute()
          const rawList = extractMenuArray(res)
          const pagePaths = new Set(getAllPages().map(page => page.path))
          const list = rawList
            .map(item => mapMenuNode(item, pagePaths))
            .filter((item): item is MenuNode => !!item)
          menuList.value = list.length
            ? filterMenuList(list)
            : filterMenuList(getDefaultMenuList())
          isLoaded.value = true
          lastUpdateTime.value = Date.now()
        }
        catch (error) {
          console.error('获取菜单失败，使用本地默认菜单:', error)
          menuList.value = filterMenuList(getDefaultMenuList())
          isLoaded.value = true
        }
      })()
      try {
        await loadingPromise
      }
      finally {
        loadingPromise = null
      }
    }

    /**
     * 恢复默认菜单（退出登录时调用）
     */
    function reset() {
      menuList.value = getDefaultMenuList()
      isLoaded.value = false
      lastUpdateTime.value = 0
      loadingPromise = null
    }

    return {
      menuList,
      isLoaded,
      lastUpdateTime,
      fetchMenus,
      reset,
    }
  },
  {
    persist: true,
  },
)

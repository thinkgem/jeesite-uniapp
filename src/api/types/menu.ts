/**
 * Copyright (c) 2013-Now https://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author ThinkGem
 */

/**
 * 移动端菜单节点
 */
export interface MenuNode {
  /** 菜单编码 */
  menuCode: string
  /** 菜单名称 */
  menuName: string
  /** 图标，支持 unocss 类名或图片地址 */
  menuIcon?: string
  /** 图标/文字颜色 */
  menuColor?: string
  /** 跳转地址，必须是已注册的页面路由 */
  url?: string
  /** 权限字符串，配置后无该权限的用户不可见 */
  permi?: string | string[]
  /** 子菜单，后端已返回树结构 */
  children?: MenuNode[]
  [key: string]: any
}

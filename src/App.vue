<script setup lang="ts">
import { onHide, onLaunch, onShow } from '@dcloudio/uni-app'
import { navigateToInterceptor } from '@/router/interceptor'
import { useMenuStore } from '@/store/menu'
import { usePermissionStore } from '@/store/permission'
import { useTokenStore } from '@/store/token'

onLaunch((options) => {
  console.log('App.vue onLaunch', options)
  // 每次刷新网页/启动应用时重新加载权限和菜单，避免使用过期的本地缓存
  refreshAuthInfo()
})

/**
 * 刷新权限码、角色和菜单
 */
async function refreshAuthInfo() {
  const tokenStore = useTokenStore()
  if (!tokenStore.hasLogin) {
    // 未登录或会话已失效时，清理本地权限和菜单缓存
    usePermissionStore().reset()
    useMenuStore().reset()
    return
  }
  try {
    await usePermissionStore().changePermissionCode(true)
  }
  catch (error) {
    console.error('加载权限信息失败:', error)
  }
  useMenuStore().fetchMenus(true)
}

onShow((options) => {
  console.log('App.vue onShow', options)
  // 处理直接进入页面路由的情况：如h5直接输入路由、微信小程序分享后进入等
  // https://github.com/unibest-tech/unibest/issues/192
  if (options?.path) {
    navigateToInterceptor.invoke({ url: `/${options.path}`, query: options.query })
  }
  else {
    navigateToInterceptor.invoke({ url: '/' })
  }
})

onHide(() => {
  console.log('App Hide')
})
</script>

<style lang="scss">

</style>

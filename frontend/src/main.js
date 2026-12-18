import { createApp } from 'vue'
import App from './App.vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import {
  Grid,
  ArrowRight,
  Calendar,
  Checked,
  ChatDotRound,
  Refresh,
  Menu,
  Switch,
  TopRight,
  Search,
  Location,
  Clock,
  InfoFilled,
  Plus,
  Top,
  Lock,
  OfficeBuilding
} from '@element-plus/icons-vue'
import '@/assets/css/global.css'

const app = createApp(App)

// 此原型使用本地页面状态切换；正式业务开发时再接入路由。
app.use(ElementPlus, {
  locale: zhCn
})
for (const [key, component] of Object.entries({
  Grid,
  ArrowRight,
  Calendar,
  Checked,
  ChatDotRound,
  Refresh,
  Menu,
  Switch,
  TopRight,
  Search,
  Location,
  Clock,
  InfoFilled,
  Plus,
  Top,
  Lock,
  OfficeBuilding
})) {
  app.component(key, component)
}

app.mount('#app')

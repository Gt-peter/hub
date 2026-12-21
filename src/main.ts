import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { dismissInitialLoader } from './animations/loader'
import './style.css'

const app = createApp(App).use(router)
app.mount('#app')

// 첫 라우트가 준비되면 초승달 로더를 걷어내며 메인 화면 공개
router.isReady().then(() => requestAnimationFrame(dismissInitialLoader))

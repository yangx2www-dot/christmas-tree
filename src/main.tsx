import '@fontsource/cinzel/latin-600.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// 等首屏完全渲染后再后台静默加载霞鹜文楷中文字体，绝不抢占微信/手机端首屏带宽
const loadChineseDisplayFont = () => {
  if (document.getElementById('lxgw-wenkai-css')) return
  const link = document.createElement('link')
  link.id = 'lxgw-wenkai-css'
  link.rel = 'stylesheet'
  link.href = 'https://cdn.bootcdn.net/ajax/libs/lxgw-wenkai-screen-webfont/1.7.0/style.min.css'
  document.head.appendChild(link)
}

if (typeof window !== 'undefined') {
  window.addEventListener(
    'load',
    () => {
      window.setTimeout(loadChineseDisplayFont, 900)
    },
    { once: true },
  )
}

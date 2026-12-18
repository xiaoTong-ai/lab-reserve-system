import { readFile, writeFile, copyFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve, dirname } from 'node:path'
import { build } from 'vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outputDir = resolve(root, '../output')
await mkdir(outputDir, { recursive: true })
await build({ root, base: './' })
const index = await readFile(resolve(root, 'dist/index.html'), 'utf8')
const script = index.match(/<script[^>]+src="([^"]+)"[^>]*><\/script>/)
const style = index.match(/<link[^>]+href="([^"]+\.css)"[^>]*>/)
if (!script || !style) throw new Error('构建输出结构发生变化，无法导出独立 HTML')
const js = await readFile(resolve(root, 'dist', script[1]), 'utf8')
const css = await readFile(resolve(root, 'dist', style[1]), 'utf8')
const output = index.replace(script[0], () => `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>`).replace(style[0], () => `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`)
await writeFile(resolve(outputDir, 'frontend-demo.html'), output, 'utf8')
await copyFile(resolve(outputDir, 'development-plan.html'), resolve(root, 'dist/development-plan.html'))
// 开发服务器与构建预览均可访问功能计划；独立 HTML 使用同目录计划文件。
await copyFile(resolve(outputDir, 'development-plan.html'), resolve(root, 'public/development-plan.html'))
console.log('已导出 output/frontend-demo.html，可直接在浏览器打开，无需网络或后端。')

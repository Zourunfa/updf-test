import { createApp } from 'vue';
import index from './index.vue'
let component = null
export default function Loading(options) {
	// 使用单利模式，确保调用该弹窗时只会有一个弹窗和Dom
	if (component == null) {
		// 创建一个节点，并将组件挂载上去
		const mountNode = document.createElement('div')
		document.body.appendChild(mountNode)
		const app = createApp(index, {
			...options, remove() {
				app.unmount(mountNode) //创建完后要进行销毁
				document.body.removeChild(mountNode)
				component = null
			}
		})
		component = app.mount(mountNode)
	}
	return component
}
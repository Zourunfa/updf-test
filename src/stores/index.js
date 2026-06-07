import { useWebviewerStore } from './modules/webviewerStore'
import { useAppStore } from './modules/appStore'
import { useUserStore } from './modules/userStore'
import { useFileStore } from './modules/fileStore'
import { useChatStore } from './modules/chatStore'

export const webviewerStore = useWebviewerStore()
export const appStore = useAppStore()
export const userStore = useUserStore()
export const fileStore = useFileStore()
export const chatStore = useChatStore()
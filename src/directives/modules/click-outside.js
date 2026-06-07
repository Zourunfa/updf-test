import { getSelectedText } from "@/libs/tools";

// 点击区域外事件，比如：<div v-click-outside="handleClickOutside"></div>
const clickOutside = {
  // 初始化指令
  mounted(el, binding, vnode) {
    function clickHandler(e) {
      // 这里判断点击的元素是否是本身，是本身，则返回
      if (el.contains(e.target)) {
        return false;
      }
      // 判断指令中是否绑定了函数
      if (binding.value && typeof binding.value === 'function') {
        // 防止因为在选中文字时误点
        if (!getSelectedText()) {
          // 如果绑定了函数 则调用那个函数，此处binding.value就是handleClose方法
          binding.value(e)
        }
      }
    }
    // 给当前元素绑定个私有变量，方便在unbind中可以解除事件监听
    // 加上100ms延迟，防止和其他点击显示元素事件冲突
    setTimeout(() => {
      el.__vueClickOutside__ = clickHandler;
      document.body.addEventListener("click", clickHandler);
    }, 100);
  },
  beforeUnmount(el, binding) {
    // 解除事件监听
    document.body.removeEventListener("click", el.__vueClickOutside__);
    delete el.__vueClickOutside__; // 删除属性
  }
}

export default clickOutside
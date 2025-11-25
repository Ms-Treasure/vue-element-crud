// 权限指令
export const permission = {
  inserted(el, binding) {
    const { value } = binding
    const permissions = ['logistics:add', 'logistics:edit', 'logistics:delete'] // 模拟权限列表
    
    if (value && !permissions.includes(value)) {
      el.parentNode && el.parentNode.removeChild(el)
    }
  }
}
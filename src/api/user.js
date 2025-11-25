import request from '@/utils/request'

// 模拟数据 - 在实际项目中替换为真实API调用
const mockUsers = [
  {
    id: 1,
    name: '张三',
    email: 'zhangsan@example.com',
    phone: '13800138001',
    role: '管理员',
    avatar: 'https://picsum.photos/40/40?random=1',
    createTime: '2023-01-01 10:00:00'
  },
  {
    id: 2,
    name: '李四',
    email: 'lisi@example.com',
    phone: '13800138002',
    role: '编辑',
    avatar: 'https://picsum.photos/40/40?random=2',
    createTime: '2023-01-02 11:00:00'
  },
  {
    id: 3,
    name: '王五',
    email: 'wangwu@example.com',
    phone: '13800138003',
    role: '用户',
    avatar: 'https://picsum.photos/40/40?random=3',
    createTime: '2023-01-03 12:00:00'
  }
]

// 获取用户列表
export function getUsers(params) {
  // 模拟API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      let data = [...mockUsers]
      
      // 模拟搜索
      if (params && params.name) {
        data = data.filter(user => user.name.includes(params.name))
      }
      
      resolve({
        code: 0,
        data: data,
        message: 'success'
      })
    }, 500)
  })
}

// 添加用户
export function addUser(data) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newUser = {
        ...data,
        id: Math.max(...mockUsers.map(user => user.id)) + 1,
        avatar: `https://picsum.photos/40/40?random=${Date.now()}`,
        createTime: new Date().toLocaleString()
      }
      mockUsers.push(newUser)
      
      resolve({
        code: 0,
        data: newUser,
        message: '添加成功'
      })
    }, 300)
  })
}

// 更新用户
export function updateUser(id, data) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockUsers.findIndex(user => user.id === id)
      if (index !== -1) {
        mockUsers[index] = { ...mockUsers[index], ...data }
        resolve({
          code: 0,
          data: mockUsers[index],
          message: '更新成功'
        })
      } else {
        resolve({
          code: 1,
          message: '用户不存在'
        })
      }
    }, 300)
  })
}

// 删除用户
export function deleteUser(id) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockUsers.findIndex(user => user.id === id)
      if (index !== -1) {
        mockUsers.splice(index, 1)
        resolve({
          code: 0,
          message: '删除成功'
        })
      } else {
        resolve({
          code: 1,
          message: '用户不存在'
        })
      }
    }, 300)
  })
}
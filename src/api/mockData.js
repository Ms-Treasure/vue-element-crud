// 模拟 FastMock 返回的数据结构
export const mockUserList = {
  code: 200,
  message: 'success',
  data: {
    list: [
      {
        id: 1,
        name: '张三',
        email: 'zhangsan@example.com',
        phone: '13800138001',
        age: 25,
        gender: 'male',
        status: 1,
        createTime: '2023-01-15 10:00:00',
        updateTime: '2023-01-15 10:00:00'
      },
      {
        id: 2,
        name: '李四',
        email: 'lisi@example.com',
        phone: '13800138002',
        age: 30,
        gender: 'female',
        status: 1,
        createTime: '2023-01-16 14:30:00',
        updateTime: '2023-01-16 14:30:00'
      },
      {
        id: 3,
        name: '王五',
        email: 'wangwu@example.com',
        phone: '13800138003',
        age: 28,
        gender: 'male',
        status: 0,
        createTime: '2023-01-17 09:15:00',
        updateTime: '2023-01-17 09:15:00'
      }
    ],
    pagination: {
      currentPage: 1,
      pageSize: 10,
      total: 3,
      totalPages: 1
    }
  }
}

// 模拟成功响应
export const mockSuccessResponse = (data = null) => ({
  code: 200,
  message: '操作成功',
  data
})

// 模拟错误响应
export const mockErrorResponse = (message = '操作失败') => ({
  code: 500,
  message,
  data: null
})
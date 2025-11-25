import request from '@/utils/request'

// FastMock 基础URL
const BASE_URL = 'https://www.fastmock.site/mock/your-project-id'

// 用户管理相关API
export const userApi = {
  // 获取用户列表
  getUsers: (params) => request({
    url: `${BASE_URL}/api/users`,
    method: 'get',
    params
  }),

  // 获取用户详情
  getUserById: (id) => request({
    url: `${BASE_URL}/api/users/${id}`,
    method: 'get'
  }),

  // 添加用户
  addUser: (data) => request({
    url: `${BASE_URL}/api/users`,
    method: 'post',
    data
  }),

  // 更新用户
  updateUser: (id, data) => request({
    url: `${BASE_URL}/api/users/${id}`,
    method: 'put',
    data
  }),

  // 删除用户
  deleteUser: (id) => request({
    url: `${BASE_URL}/api/users/${id}`,
    method: 'delete'
  }),

  // 批量删除用户
  batchDeleteUsers: (ids) => request({
    url: `${BASE_URL}/api/users/batch`,
    method: 'delete',
    data: { ids }
  })
}
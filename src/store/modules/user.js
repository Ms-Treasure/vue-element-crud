import { getUsers, addUser, updateUser, deleteUser } from '@/api/user'

const state = {
  users: [],
  loading: false
}

const mutations = {
  SET_USERS: (state, users) => {
    state.users = users
  },
  SET_LOADING: (state, loading) => {
    state.loading = loading
  }
}

const actions = {
  // 获取用户列表
  async getUsers({ commit }, params = {}) {
    commit('SET_LOADING', true)
    try {
      const response = await getUsers(params)
      commit('SET_USERS', response.data)
      return response
    // eslint-disable-next-line no-useless-catch
    } catch (error) {
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },

  // 添加用户
  async addUser({ dispatch }, userData) {
    // eslint-disable-next-line no-useless-catch
    try {
      const response = await addUser(userData)
      // 重新获取用户列表以确保数据一致性
      await dispatch('getUsers')
      return response
    } catch (error) {
      throw error
    }
  },

  // 更新用户
  async updateUser({ dispatch }, { id, userData }) {
    // eslint-disable-next-line no-useless-catch
    try {
      const response = await updateUser(id, userData)
      await dispatch('getUsers')
      return response
    } catch (error) {
      throw error
    }
  },

  // 删除用户
  async deleteUser({ dispatch }, id) {
    // eslint-disable-next-line no-useless-catch
    try {
      const response = await deleteUser(id)
      await dispatch('getUsers')
      return response
    } catch (error) {
      throw error
    }
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
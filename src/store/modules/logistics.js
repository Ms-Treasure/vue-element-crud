import { 
  getLogisticsOrders, 
  addLogisticsOrder, 
  updateLogisticsOrder, 
  deleteLogisticsOrder,
  getLogisticsStatusOptions,
  batchDeleteLogisticsOrders
} from '@/api/logistics'

const state = {
  orders: [],
  statusOptions: [],
  loading: false
}

const mutations = {
  SET_ORDERS: (state, orders) => {
    state.orders = orders
  },
  SET_STATUS_OPTIONS: (state, options) => {
    state.statusOptions = options
  },
  SET_LOADING: (state, loading) => {
    state.loading = loading
  }
}

const actions = {
  // 获取物流订单列表
  async getLogisticsOrders({ commit }, params = {}) {
    commit('SET_LOADING', true)
    try {
      const response = await getLogisticsOrders(params)
      commit('SET_ORDERS', response.data)
      return response
    } catch (error) {
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },

  // 获取物流状态选项
  async getStatusOptions({ commit }) {
    try {
      const response = await getLogisticsStatusOptions()
      commit('SET_STATUS_OPTIONS', response.data)
      return response
    } catch (error) {
      throw error
    }
  },

  // 添加物流订单
  async addLogisticsOrder({ dispatch }, orderData) {
    try {
      const response = await addLogisticsOrder(orderData)
      await dispatch('getLogisticsOrders')
      return response
    } catch (error) {
      throw error
    }
  },

  // 更新物流订单
  async updateLogisticsOrder({ dispatch }, { id, orderData }) {
    try {
      const response = await updateLogisticsOrder(id, orderData)
      await dispatch('getLogisticsOrders')
      return response
    } catch (error) {
      throw error
    }
  },

  // 删除物流订单
  async deleteLogisticsOrder({ dispatch }, id) {
    try {
      const response = await deleteLogisticsOrder(id)
      await dispatch('getLogisticsOrders')
      return response
    } catch (error) {
      throw error
    }
  },

  // 批量删除物流订单
  async batchDeleteLogisticsOrders({ dispatch }, ids) {
    try {
        const response = await batchDeleteLogisticsOrders(ids)
        await dispatch('getLogisticsOrders')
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
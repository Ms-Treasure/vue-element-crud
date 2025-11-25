import Vue from 'vue'
import Vuex from 'vuex'
import user from './modules/user'
import logistics from './modules/logistics'

Vue.use(Vuex)

export default new Vuex.Store({
  modules: {
    user,
    logistics
  }
})
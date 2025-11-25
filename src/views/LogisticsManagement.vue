<template>
  <div class="logistics-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1 class="page-title">物流管理系统</h1>
      <p class="page-description">管理物流订单，跟踪货物状态</p>
    </div>

    <!-- 操作工具栏 -->
    <div class="action-toolbar">
      <div class="toolbar-left">
        <el-button 
          type="primary" 
          icon="el-icon-plus" 
          @click="handleAdd"
          v-permission="'logistics:add'"
        >
          新增订单
        </el-button>
        <el-button 
          icon="el-icon-download"
          @click="handleExport"
        >
          导出数据
        </el-button>
        <el-button 
          icon="el-icon-refresh"
          @click="handleRefresh"
          :loading="loading"
        >
          刷新
        </el-button>
      </div>
      <div class="toolbar-right">
        <el-tooltip content="表格设置" placement="top">
          <el-button icon="el-icon-setting" @click="handleTableSetting" />
        </el-tooltip>
      </div>
    </div>

    <!-- 搜索组件 -->
    <LogisticsSearch
      ref="searchRef"
      :status-options="statusOptions"
      @search="handleSearch"
      @reset="handleResetSearch"
    />

    <!-- 批量操作组件 -->
    <BatchActions
      :selected-items="selectedItems"
      :status-options="statusOptions"
      module-name="物流订单"
      @clear-selection="clearSelection"
      @select-all="selectAllOnPage"
      @batch-delete="handleBatchDelete"
      @batch-export="handleBatchExport"
      @batch-print="handleBatchPrint"
      @batch-update-status="handleBatchUpdateStatus"
    />

    <!-- 表格组件 -->
    <LogisticsTable
      ref="tableRef"
      :table-data="tableData"
      :loading="loading"
      :status-options="statusOptions"
      @selection-change="handleSelectionChange"
      @sort-change="handleSortChange"
      @edit="handleEdit"
      @view="handleView"
      @delete="handleDelete"
      @track="handleTrack"
    />

    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pagination.currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pagination.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
        background
      />
    </div>

    <!-- 表单对话框 -->
    <LogisticsForm
      :visible="formDialog.visible"
      :form-data="formDialog.data"
      :status-options="statusOptions"
      :loading="formDialog.loading"
      :is-edit="formDialog.isEdit"
      @update:visible="updateFormDialogVisible"
      @close="handleFormClose"
      @submit="handleFormSubmit"
    />

    <!-- 详情对话框 -->
    <LogisticsDetail
      :visible="detailDialog.visible"
      :detail-data="detailDialog.data"
      :editable="true"
      @update:visible="updateDetailDialogVisible"
      @close="handleDetailClose"
      @edit="handleDetailEdit"
      @print="handleDetailPrint"
    />
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex'
import LogisticsSearch from '@/components/Logistics/LogisticsSearch.vue'
import LogisticsTable from '@/components/Logistics/LogisticsTable.vue'
import BatchActions from '@/components/Logistics/BatchActions.vue'
import LogisticsForm from '@/components/Logistics/LogisticsForm.vue'
import LogisticsDetail from '@/components/Logistics/LogisticsDetail.vue'

export default {
  name: 'LogisticsManagement',
  components: {
    LogisticsSearch,
    LogisticsTable,
    BatchActions,
    LogisticsForm,
    LogisticsDetail
  },
  data() {
    return {
      selectedItems: [],
      searchParams: {},
      sortParams: {},
      pagination: {
        currentPage: 1,
        pageSize: 10,
        total: 0
      },
      formDialog: {
        visible: false,
        data: {},
        loading: false,
        isEdit: false
      },
      detailDialog: {
        visible: false,
        data: {}
      }
    }
  },
  computed: {
    ...mapState('logistics', {
      orders: state => state.orders,
      statusOptions: state => state.statusOptions,
      loading: state => state.loading
    }),
    tableData() {
      const start = (this.pagination.currentPage - 1) * this.pagination.pageSize
      const end = start + this.pagination.pageSize
      return this.orders.slice(start, end)
    }
  },
  created() {
    this.initPage()
  },
  methods: {
    ...mapActions('logistics', [
      'getLogisticsOrders', 
      'getStatusOptions', 
      'addLogisticsOrder', 
      'updateLogisticsOrder', 
      'deleteLogisticsOrder',
      'batchDeleteLogisticsOrders'
    ]),

    // 初始化页面
    async initPage() {
      await Promise.all([
        this.fetchOrders(),
        this.fetchStatusOptions()
      ])
      this.pagination.total = this.orders.length
    },

    // 获取数据
    async fetchOrders() {
      try {
        const params = { ...this.searchParams, ...this.sortParams }
        await this.getLogisticsOrders(params)
        this.pagination.total = this.orders.length
      } catch (error) {
        this.$message.error('获取订单列表失败')
      }
    },

    async fetchStatusOptions() {
      try {
        await this.getStatusOptions()
      } catch (error) {
        this.$message.error('获取状态选项失败')
      }
    },

    // 搜索相关
    handleSearch(params) {
      this.searchParams = params
      this.pagination.currentPage = 1
      this.fetchOrders()
    },

    handleResetSearch() {
      this.searchParams = {}
      this.pagination.currentPage = 1
      this.fetchOrders()
    },

    // 排序
    handleSortChange({ prop, order }) {
      this.sortParams = { sortBy: prop, sortOrder: order }
      this.fetchOrders()
    },

    // 分页
    handleSizeChange(size) {
      this.pagination.pageSize = size
      this.pagination.currentPage = 1
    },

    handleCurrentChange(page) {
      this.pagination.currentPage = page
    },

    // 选择相关
    handleSelectionChange(selection) {
      this.selectedItems = selection
    },

    clearSelection() {
      this.$refs.tableRef.clearSelection()
    },

    selectAllOnPage() {
      this.$refs.tableRef.selectAllOnPage()
    },

    // 操作处理
    handleAdd() {
      this.formDialog = {
        visible: true,
        data: {},
        loading: false,
        isEdit: false
      }
    },

    handleEdit(row) {
      this.formDialog = {
        visible: true,
        data: { ...row },
        loading: false,
        isEdit: true
      }
    },

    handleView(row) {
      this.detailDialog = {
        visible: true,
        data: { ...row }
      }
    },

    async handleDelete(row) {
      try {
        await this.$confirm(`确定删除物流订单 "${row.orderNumber}" 吗？`, '提示', {
          confirmButtonText: '确定删除',
          cancelButtonText: '取消',
          type: 'warning'
        })

        await this.deleteLogisticsOrder(row.id)
        this.$message.success('删除成功')

        // 重新获取数据
        await this.fetchOrders()
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('删除失败')
        }
      }
    },

    handleTrack(row) {
      this.$message.info(`开始跟踪订单: ${row.orderNumber}`)
      // 这里可以跳转到物流跟踪页面
    },

    // 批量操作
    async handleBatchDelete() {
      if (this.selectedItems.length === 0) {
        this.$message.warning('请选择要删除的订单')
        return
      }

      try {
        const orderNumbers = this.selectedItems.map(item => item.orderNumber).join(', ')
        await this.$confirm(
          `确定要删除选中的 ${this.selectedItems.length} 个物流订单吗？<br>订单号：${orderNumbers}`,
          '批量删除确认',
          {
            confirmButtonText: '确定删除',
            cancelButtonText: '取消',
            type: 'warning',
            dangerouslyUseHTMLString: true
          }
        )

        const ids = this.selectedItems.map(item => item.id)
        await this.batchDeleteLogisticsOrders(ids)
        this.$message.success(`成功删除 ${this.selectedItems.length} 个订单`)

        this.clearSelection()
        await this.fetchOrders()
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('批量删除失败')
        }
      }
    },

    handleBatchExport() {
      if (this.selectedItems.length === 0) {
        this.$message.warning('请选择要导出的订单')
        return
      }
      this.$message.success(`准备导出 ${this.selectedItems.length} 个订单数据`)
    },

    handleBatchPrint() {
      if (this.selectedItems.length === 0) {
        this.$message.warning('请选择要打印的订单')
        return
      }
      this.$message.info(`开始打印 ${this.selectedItems.length} 个运单`)
    },

    async handleBatchUpdateStatus({ ids, newStatus }) {
      try {
        // 这里应该调用批量更新状态的API
        this.$message.success(`成功更新 ${ids.length} 个订单状态为 ${newStatus}`)
        await this.fetchOrders()
      } catch (error) {
        this.$message.error('批量更新状态失败')
      }
    },

    // 表单处理
    updateFormDialogVisible(visible) {
      this.formDialog.visible = visible
    },

    handleFormClose() {
      this.formDialog.visible = false
    },

    async handleFormSubmit(formData) {
      try {
        this.formDialog.loading = true

        if (this.formDialog.isEdit) {
          await this.updateLogisticsOrder({ id: formData.id, orderData: formData })
          this.$message.success('更新成功')
        } else {
          await this.addLogisticsOrder(formData)
          this.$message.success('添加成功')
        }

        this.formDialog.visible = false
        await this.fetchOrders()
      } catch (error) {
        this.$message.error('操作失败')
      } finally {
        this.formDialog.loading = false
      }
    },

    // 详情处理
    updateDetailDialogVisible(visible) {
      this.detailDialog.visible = visible
    },

    handleDetailClose() {
      this.detailDialog.visible = false
    },

    handleDetailEdit(detail) {
      this.handleEdit(detail)
    },

    handleDetailPrint(detail) {
      this.$message.info(`打印订单: ${detail.orderNumber}`)
    },

    // 其他操作
    handleExport() {
      this.$message.info('导出所有数据')
    },

    handleRefresh() {
      this.fetchOrders()
    },

    handleTableSetting() {
      this.$message.info('表格设置')
    }
  }
}
</script>

<style scoped>
.logistics-management {
  padding: 20px;
  background: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.page-header {
  margin-bottom: 24px;
  padding: 0 8px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.page-description {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.action-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 16px 20px;
  background: white;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.toolbar-left {
  display: flex;
  gap: 12px;
}

.toolbar-right {
  display: flex;
  gap: 8px;
}

.pagination-container {
  margin-top: 20px;
  padding: 16px;
  background: white;
  border-radius: 4px;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
</style>
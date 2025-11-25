<template>
  <div class="logistics-management">
    <div class="header">
      <h1>物流管理</h1>
      <div class="header-actions">
        <el-button 
          type="danger" 
          icon="el-icon-delete"  
          :disabled="multipleSelection.length === 0"
          @click="handleBatchDelete"
        >
          批量删除 ({{ multipleSelection.length }})
        </el-button>
        <el-button type="primary" icon="el-icon-plus" @click="handleAdd">
          新增物流订单
        </el-button>
      </div>
    </div>

    <!-- 搜索区域 -->
    <div class="search-box">
      <el-form :inline="true" :model="searchForm" class="demo-form-inline">
        <el-form-item label="订单号">
          <el-input
            v-model="searchForm.orderNumber"
            placeholder="请输入订单号"
            clearable
            style="width: 200px;"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 150px;"
          >
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" icon="el-icon-search">
            搜索
          </el-button>
          <el-button @click="resetSearch" icon="el-icon-refresh">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 物流订单表格 -->
    <el-table
      :data="tableData"
      v-loading="loading"
      stripe
      style="width: 100%"
      @selection-change="handleSelectionChange"
      ref="multipleTable"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column prop="orderNumber" label="订单号" width="160" />
      <el-table-column label="发件人" width="120">
        <template slot-scope="scope">
          <div>{{ scope.row.sender }}</div>
          <div style="font-size: 12px; color: #909399;">{{ scope.row.senderPhone }}</div>
        </template>
      </el-table-column>
      <el-table-column label="收件人" width="120">
        <template slot-scope="scope">
          <div>{{ scope.row.receiver }}</div>
          <div style="font-size: 12px; color: #909399;">{{ scope.row.receiverPhone }}</div>
        </template>
      </el-table-column>
      <el-table-column prop="goodsType" label="货物类型" width="120" />
      <el-table-column prop="weight" label="重量(kg)" width="100" align="center">
        <template slot-scope="scope">
          <el-tag size="small">{{ scope.row.weight }} kg</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template slot-scope="scope">
          <el-tag :type="getStatusType(scope.row.status)" size="small">
            {{ scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="currentLocation" label="当前位置" width="150" />
      <el-table-column prop="estimatedDelivery" label="预计送达" width="120" />
      <el-table-column prop="createTime" label="创建时间" width="160" />
      <el-table-column label="操作" width="220" fixed="right">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="primary"
            @click="handleEdit(scope.$index, scope.row)"
          >
            编辑
          </el-button>
          <el-button
            size="mini"
            type="success"
            @click="handleView(scope.$index, scope.row)"
          >
            详情
          </el-button>
          <el-button
            size="mini"
            type="danger"
            @click="handleDelete(scope.$index, scope.row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 批量操作栏 -->
    <div v-if="multipleSelection.length > 0" class="batch-actions">
      <el-alert
        :title="`已选择 ${multipleSelection.length} 个项目`"
        type="info"
        :closable="false"
        show-icon
      >
        <template #default>
          <el-button type="text" @click="clearSelection">取消选择</el-button>
          <el-button type="text" @click="handleBatchDelete">批量删除</el-button>
        </template>
      </el-alert>
    </div>

    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[5, 10, 20, 50]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      />
    </div>

    <!-- 添加/编辑对话框 -->
    <el-dialog
      :title="dialogTitle"
      :visible.sync="dialogFormVisible"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        :model="form"
        :rules="rules"
        ref="formRef"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发件人" prop="sender">
              <el-input v-model="form.sender" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发件人电话" prop="senderPhone">
              <el-input v-model="form.senderPhone" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="发件地址" prop="senderAddress">
          <el-input 
            v-model="form.senderAddress" 
            type="textarea" 
            :rows="2" 
            placeholder="请输入详细地址"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="收件人" prop="receiver">
              <el-input v-model="form.receiver" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收件人电话" prop="receiverPhone">
              <el-input v-model="form.receiverPhone" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="收件地址" prop="receiverAddress">
          <el-input 
            v-model="form.receiverAddress" 
            type="textarea" 
            :rows="2" 
            placeholder="请输入详细地址"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="货物类型" prop="goodsType">
              <el-select v-model="form.goodsType" style="width: 100%;">
                <el-option label="电子产品" value="电子产品" />
                <el-option label="服装" value="服装" />
                <el-option label="食品" value="食品" />
                <el-option label="文件" value="文件" />
                <el-option label="家具" value="家具" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="重量(kg)" prop="weight">
              <el-input-number 
                v-model="form.weight" 
                :min="0.1" 
                :max="100" 
                :step="0.1" 
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="form.status" style="width: 100%;">
                <el-option
                  v-for="item in statusOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预计送达" prop="estimatedDelivery">
              <el-date-picker
                v-model="form.estimatedDelivery"
                type="date"
                placeholder="选择日期"
                style="width: 100%;"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="当前位置" prop="currentLocation">
          <el-input v-model="form.currentLocation" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitLoading">
          确定
        </el-button>
      </div>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog
      title="物流订单详情"
      :visible.sync="detailDialogVisible"
      width="700px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单号">
          {{ currentOrder.orderNumber }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentOrder.status)">
            {{ currentOrder.status }}
          </el-tag>
        </el-descriptions-item>
        
        <el-descriptions-item label="发件人" :span="2">
          {{ currentOrder.sender }} ({{ currentOrder.senderPhone }})
        </el-descriptions-item>
        
        <el-descriptions-item label="发件地址" :span="2">
          {{ currentOrder.senderAddress }}
        </el-descriptions-item>
        
        <el-descriptions-item label="收件人" :span="2">
          {{ currentOrder.receiver }} ({{ currentOrder.receiverPhone }})
        </el-descriptions-item>
        
        <el-descriptions-item label="收件地址" :span="2">
          {{ currentOrder.receiverAddress }}
        </el-descriptions-item>
        
        <el-descriptions-item label="货物类型">
          {{ currentOrder.goodsType }}
        </el-descriptions-item>
        <el-descriptions-item label="重量">
          {{ currentOrder.weight }} kg
        </el-descriptions-item>
        
        <el-descriptions-item label="当前位置">
          {{ currentOrder.currentLocation }}
        </el-descriptions-item>
        <el-descriptions-item label="预计送达">
          {{ currentOrder.estimatedDelivery }}
        </el-descriptions-item>
        
        <el-descriptions-item label="创建时间">
          {{ currentOrder.createTime }}
        </el-descriptions-item>
        <el-descriptions-item label="更新时间">
          {{ currentOrder.updateTime }}
        </el-descriptions-item>
      </el-descriptions>
      
      <div slot="footer" class="dialog-footer">
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex'

export default {
  name: 'LogisticsManagementAll',
  data() {
    // 手机号验证规则
    const validatePhone = (rule, value, callback) => {
      const phoneRegex = /^1[3-9]\d{9}$/
      if (!phoneRegex.test(value)) {
        callback(new Error('请输入有效的手机号码'))
      } else {
        callback()
      }
    }
    
    return {
      searchForm: {
        orderNumber: '',
        status: ''
      },
      currentPage: 1,
      pageSize: 10,
      dialogFormVisible: false,
      detailDialogVisible: false,
      dialogTitle: '新增物流订单',
      submitLoading: false,
      form: {
        id: '',
        sender: '',
        senderPhone: '',
        senderAddress: '',
        receiver: '',
        receiverPhone: '',
        receiverAddress: '',
        goodsType: '',
        weight: 0.1,
        status: '待发货',
        currentLocation: '',
        estimatedDelivery: ''
      },
      rules: {
        sender: [
          { required: true, message: '请输入发件人姓名', trigger: 'blur' }
        ],
        senderPhone: [
          { required: true, message: '请输入发件人电话', trigger: 'blur' },
          { validator: validatePhone, trigger: 'blur' }
        ],
        senderAddress: [
          { required: true, message: '请输入发件地址', trigger: 'blur' }
        ],
        receiver: [
          { required: true, message: '请输入收件人姓名', trigger: 'blur' }
        ],
        receiverPhone: [
          { required: true, message: '请输入收件人电话', trigger: 'blur' },
          { validator: validatePhone, trigger: 'blur' }
        ],
        receiverAddress: [
          { required: true, message: '请输入收件地址', trigger: 'blur' }
        ],
        goodsType: [
          { required: true, message: '请选择货物类型', trigger: 'change' }
        ],
        weight: [
          { required: true, message: '请输入重量', trigger: 'blur' }
        ],
        status: [
          { required: true, message: '请选择状态', trigger: 'change' }
        ]
      },
      currentOrder: {},
      currentEditId: null,
      multipleSelection: [], // 多选数组
    }
  },
  computed: {
     ...mapState('logistics', {
      orders: state => state.orders,
      statusOptions: state => state.statusOptions,
      loading: state => state.loading
    }),
    tableData() {
      const start = (this.currentPage - 1) * this.pageSize
      const end = start + this.pageSize
      return this.orders.slice(start, end)
    },
    total() {
      return this.orders.length
    }
  },
  created() {
    this.fetchOrders()
    this.fetchStatusOptions()
  },
  methods: {
    ...mapActions('logistics', [
      'getLogisticsOrders', 
      'getStatusOptions', 
      'addLogisticsOrder', 
      'updateLogisticsOrder', 
      'deleteLogisticsOrder',
      'batchDeleteLogisticsOrders'  // 添加批量删除action
    ]),
    
    // 多选处理
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    
    // 清除选择
    clearSelection() {
      this.$refs.multipleTable.clearSelection()
    },
    
    // 批量删除
    async handleBatchDelete() {
      if (this.multipleSelection.length === 0) {
        this.$message.warning('请选择要删除的订单')
        return
      }
      
      try {
        const orderNumbers = this.multipleSelection.map(item => item.orderNumber).join(', ')
        await this.$confirm(
          `确定要删除选中的 ${this.multipleSelection.length} 个物流订单吗？<br>订单号：${orderNumbers}`,
          '批量删除确认',
          {
            confirmButtonText: '确定删除',
            cancelButtonText: '取消',
            type: 'warning',
            dangerouslyUseHTMLString: true
          }
        )
        
        const ids = this.multipleSelection.map(item => item.id)
        const response = await this.batchDeleteLogisticsOrders(ids)
        
        this.$message({
          type: 'success',
          message: response.message,
          duration: 3000
        })
        
        // 清除选择
        this.clearSelection()
        
        // 如果当前页没有数据了，跳转到前一页
        if (this.tableData.length === 0 && this.currentPage > 1) {
          this.currentPage -= 1
          this.fetchOrders()
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('批量删除失败')
        }
      }
    },
    
     // 获取状态选项
    async fetchStatusOptions() {
      try {
        await this.getStatusOptions()
      } catch (error) {
        this.$message.error('获取状态选项失败')
      }
    },
    
    // 搜索
    handleSearch() {
      this.currentPage = 1
      this.fetchOrders()
    },
    
    // 重置搜索
    resetSearch() {
      this.searchForm = {
        orderNumber: '',
        status: ''
      }
      this.currentPage = 1
      this.fetchOrders()
    },
    
    // 分页处理
    handleSizeChange(val) {
      this.pageSize = val
      this.currentPage = 1
    },
    
    handleCurrentChange(val) {
      this.currentPage = val
    },
    
    // 获取状态标签类型
    getStatusType(status) {
      const statusMap = {
        '待发货': 'info',
        '已发货': 'primary',
        '运输中': 'warning',
        '派送中': 'success',
        '已签收': 'success',
        '已取消': 'danger'
      }
      return statusMap[status] || 'info'
    },
    
    // 添加订单
    handleAdd() {
      this.dialogTitle = '新增物流订单'
      this.form = {
        id: '',
        sender: '',
        senderPhone: '',
        senderAddress: '',
        receiver: '',
        receiverPhone: '',
        receiverAddress: '',
        goodsType: '',
        weight: 0.1,
        status: '待发货',
        currentLocation: '',
        estimatedDelivery: ''
      }
      this.currentEditId = null
      this.dialogFormVisible = true
      this.$nextTick(() => {
        if (this.$refs.formRef) {
          this.$refs.formRef.clearValidate()
        }
      })
    },
    
    // 编辑订单
    handleEdit(index, row) {
      this.dialogTitle = '编辑物流订单'
      this.form = { ...row }
      this.currentEditId = row.id
      this.dialogFormVisible = true
      this.$nextTick(() => {
        if (this.$refs.formRef) {
          this.$refs.formRef.clearValidate()
        }
      })
    },
    
    // 查看详情
    handleView(index, row) {
      this.currentOrder = { ...row }
      this.detailDialogVisible = true
    },
    
    // 删除订单
    async handleDelete(index, row) {
      try {
        await this.$confirm(`确定删除物流订单 "${row.orderNumber}" 吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        await this.deleteLogisticsOrder(row.id)
        this.$message({
          type: 'success',
          message: '删除成功!'
        })
        
        // 如果当前页没有数据了，跳转到前一页
        if (this.tableData.length === 1 && this.currentPage > 1) {
          this.currentPage -= 1
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('删除失败')
        }
      }
    },
    
    // 对话框关闭
    handleDialogClose() {
      this.$refs.formRef.clearValidate()
    },
    
    // 提交表单
    async submitForm() {
      try {
        const valid = await this.$refs.formRef.validate()
        if (!valid) return
        
        this.submitLoading = true
        
        if (this.dialogTitle === '新增物流订单') {
          // 添加新订单
          await this.addLogisticsOrder(this.form)
          this.$message({
            type: 'success',
            message: '物流订单添加成功!'
          })
        } else {
          // 编辑订单
          await this.updateLogisticsOrder({ 
            id: this.currentEditId, 
            orderData: this.form 
          })
          this.$message({
            type: 'success',
            message: '物流订单更新成功!'
          })
        }
        
        this.dialogFormVisible = false
      } catch (error) {
        this.$message.error('操作失败')
      } finally {
        this.submitLoading = false
      }
    },
    
    // 获取订单列表（添加清除选择）
    async fetchOrders() {
      try {
        const params = { ...this.searchForm }
        await this.getLogisticsOrders(params)
        // 每次重新获取数据时清除选择
        this.clearSelection()
      } catch (error) {
        this.$message.error('获取订单列表失败')
      }
    },
  }
}
</script>

<style scoped>
.logistics-management {
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #ebeef5;
}

.header h1 {
  color: #409EFF;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.search-box {
  margin-bottom: 20px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 4px;
}

.batch-actions {
  margin: 15px 0;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

/* 详情对话框样式 */
::v-deep .el-descriptions__label {
  width: 100px;
  text-align: right;
  font-weight: bold;
}

::v-deep .el-descriptions__content {
  padding-left: 10px;
}

/* 批量操作按钮样式 */
::v-deep .batch-actions .el-alert {
  padding: 8px 16px;
}

::v-deep .batch-actions .el-alert__content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
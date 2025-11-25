<template>
  <div class="batch-actions" v-if="selectedItems.length > 0">
    <el-alert
      :title="alertTitle"
      type="info"
      :closable="false"
      show-icon
    >
      <template #default>
        <div class="action-buttons">
          <el-button type="text" @click="handleClearSelection" size="small">
            取消选择
          </el-button>
          <el-button type="text" @click="handleSelectAllOnPage" size="small">
            全选当前页
          </el-button>
          <el-divider direction="vertical" />
          <el-button 
            type="text" 
            @click="handleBatchAction('delete')" 
            size="small"
            class="danger-action"
          >
            批量删除
          </el-button>
          <el-button 
            type="text" 
            @click="handleBatchAction('updateStatus')" 
            size="small"
          >
            批量更新状态
          </el-button>
          <el-button 
            type="text" 
            @click="handleBatchAction('export')" 
            size="small"
          >
            导出选中
          </el-button>
          <el-button 
            type="text" 
            @click="handleBatchAction('print')" 
            size="small"
          >
            打印运单
          </el-button>
        </div>
      </template>
    </el-alert>

    <!-- 批量更新状态对话框 -->
    <el-dialog
      title="批量更新状态"
      :visible.sync="statusDialogVisible"
      width="400px"
    >
      <el-form :model="statusForm" label-width="80px">
        <el-form-item label="新状态">
          <el-select v-model="statusForm.newStatus" style="width: 100%;">
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="statusDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmBatchUpdateStatus">
          确定
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'BatchActions',
  props: {
    selectedItems: {
      type: Array,
      default: () => []
    },
    statusOptions: {
      type: Array,
      default: () => []
    },
    moduleName: {
      type: String,
      default: '项目'
    }
  },
  data() {
    return {
      statusDialogVisible: false,
      statusForm: {
        newStatus: ''
      }
    }
  },
  computed: {
    alertTitle() {
      return `已选择 ${this.selectedItems.length} 个${this.moduleName}`
    }
  },
  methods: {
    handleClearSelection() {
      this.$emit('clear-selection')
    },
    
    handleSelectAllOnPage() {
      this.$emit('select-all')
    },
    
    handleBatchAction(action) {
      switch (action) {
        case 'delete':
          this.$emit('batch-delete')
          break
        case 'updateStatus':
          this.statusDialogVisible = true
          break
        case 'export':
          this.$emit('batch-export')
          break
        case 'print':
          this.$emit('batch-print')
          break
      }
    },
    
    confirmBatchUpdateStatus() {
      if (!this.statusForm.newStatus) {
        this.$message.warning('请选择新状态')
        return
      }
      
      this.$emit('batch-update-status', {
        ids: this.selectedItems.map(item => item.id),
        newStatus: this.statusForm.newStatus
      })
      
      this.statusDialogVisible = false
      this.statusForm.newStatus = ''
    }
  }
}
</script>

<style scoped>
.batch-actions {
  margin: 16px 0;
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
}

.danger-action {
  color: #f56c6c;
}

.danger-action:hover {
  color: #f78989;
}

::v-deep .batch-actions .el-alert {
  padding: 12px 16px;
}

::v-deep .batch-actions .el-alert__content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
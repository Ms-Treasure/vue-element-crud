<template>
  <div class="logistics-table">
    <!-- 表格 -->
    <el-table
      :data="tableData"
      v-loading="loading"
      stripe
      style="width: 100%"
      @selection-change="handleSelectionChange"
      @sort-change="handleSortChange"
      ref="multipleTable"
      :default-sort="defaultSort"
    >
      <el-table-column type="selection" width="55" align="center" />
      
      <el-table-column 
        prop="orderNumber" 
        label="订单号" 
        width="160"
        sortable="custom"
        :show-overflow-tooltip="true"
      />
      
      <el-table-column label="发件信息" width="180">
        <template slot-scope="scope">
          <div class="contact-info">
            <div class="name">{{ scope.row.sender }}</div>
            <div class="phone">{{ scope.row.senderPhone }}</div>
            <div class="address" :title="scope.row.senderAddress">
              {{ scope.row.senderAddress }}
            </div>
          </div>
        </template>
      </el-table-column>
      
      <el-table-column label="收件信息" width="180">
        <template slot-scope="scope">
          <div class="contact-info">
            <div class="name">{{ scope.row.receiver }}</div>
            <div class="phone">{{ scope.row.receiverPhone }}</div>
            <div class="address" :title="scope.row.receiverAddress">
              {{ scope.row.receiverAddress }}
            </div>
          </div>
        </template>
      </el-table-column>
      
      <el-table-column 
        prop="goodsType" 
        label="货物类型" 
        width="120"
        :filters="goodsTypeFilters"
        :filter-method="filterGoodsType"
      >
        <template slot-scope="scope">
          <el-tag :type="getGoodsTypeTagType(scope.row.goodsType)" size="small">
            {{ scope.row.goodsType }}
          </el-tag>
        </template>
      </el-table-column>
      
      <el-table-column 
        prop="weight" 
        label="重量(kg)" 
        width="100" 
        align="center"
        sortable="custom"
      >
        <template slot-scope="scope">
          <span class="weight-text">{{ scope.row.weight }} kg</span>
        </template>
      </el-table-column>
      
      <el-table-column 
        prop="status" 
        label="状态" 
        width="120"
        :filters="statusFilters"
        :filter-method="filterStatus"
      >
        <template slot-scope="scope">
          <el-tag 
            :type="getStatusType(scope.row.status)" 
            size="small"
            effect="light"
          >
            {{ scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      
      <el-table-column 
        prop="currentLocation" 
        label="当前位置" 
        width="150"
        :show-overflow-tooltip="true"
      />
      
      <el-table-column 
        prop="estimatedDelivery" 
        label="预计送达" 
        width="120"
        sortable="custom"
      />
      
      <el-table-column 
        prop="createTime" 
        label="创建时间" 
        width="160"
        sortable="custom"
      />
      
      <el-table-column label="操作" width="200" fixed="right" align="center">
        <template slot-scope="scope">
          <el-button-group>
            <el-tooltip content="编辑" placement="top">
              <el-button
                size="mini"
                type="primary"
                icon="el-icon-edit"
                @click="handleEdit(scope.row)"
              />
            </el-tooltip>
            
            <el-tooltip content="详情" placement="top">
              <el-button
                size="mini"
                type="success"
                icon="el-icon-view"
                @click="handleView(scope.row)"
              />
            </el-tooltip>
            
            <el-tooltip content="删除" placement="top">
              <el-button
                size="mini"
                type="danger"
                icon="el-icon-delete"
                @click="handleDelete(scope.row)"
              />
            </el-tooltip>
            
            <el-tooltip content="跟踪" placement="top">
              <el-button
                size="mini"
                type="warning"
                icon="el-icon-location-outline"
                @click="handleTrack(scope.row)"
              />
            </el-tooltip>
          </el-button-group>
        </template>
      </el-table-column>
    </el-table>

    <!-- 空状态 -->
    <div v-if="!loading && tableData.length === 0" class="empty-state">
      <el-empty description="暂无物流订单数据" />
    </div>
  </div>
</template>

<script>
export default {
  name: 'LogisticsTable',
  props: {
    tableData: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    },
    statusOptions: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      multipleSelection: [],
      defaultSort: { prop: 'createTime', order: 'descending' },
      goodsTypeFilters: [
        { text: '电子产品', value: '电子产品' },
        { text: '服装', value: '服装' },
        { text: '食品', value: '食品' },
        { text: '文件', value: '文件' },
        { text: '家具', value: '家具' },
        { text: '其他', value: '其他' }
      ]
    }
  },
  computed: {
    statusFilters() {
      return this.statusOptions.map(option => ({
        text: option.label,
        value: option.value
      }))
    }
  },
  methods: {
    // 选择变化
    handleSelectionChange(selection) {
      this.multipleSelection = selection
      this.$emit('selection-change', selection)
    },
    
    // 排序变化
    handleSortChange({ column, prop, order }) {
      this.$emit('sort-change', { prop, order })
    },
    
    // 过滤方法
    filterGoodsType(value, row) {
      return row.goodsType === value
    },
    
    filterStatus(value, row) {
      return row.status === value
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
    
    // 获取货物类型标签类型
    getGoodsTypeTagType(goodsType) {
      const goodsTypeMap = {
        '电子产品': 'primary',
        '服装': 'success',
        '食品': 'warning',
        '文件': 'info',
        '家具': 'danger',
        '其他': ''
      }
      return goodsTypeMap[goodsType] || ''
    },
    
    // 操作处理
    handleEdit(row) {
      this.$emit('edit', row)
    },
    
    handleView(row) {
      this.$emit('view', row)
    },
    
    handleDelete(row) {
      this.$emit('delete', row)
    },
    
    handleTrack(row) {
      this.$emit('track', row)
    },
    
    // 外部调用方法
    clearSelection() {
      this.$refs.multipleTable.clearSelection()
    },
    
    toggleRowSelection(rows) {
      rows.forEach(row => {
        this.$refs.multipleTable.toggleRowSelection(row)
      })
    },
    
    selectAllOnPage() {
      this.tableData.forEach(row => {
        this.$refs.multipleTable.toggleRowSelection(row, true)
      })
    }
  }
}
</script>

<style scoped>
.logistics-table {
  position: relative;
}

.contact-info {
  line-height: 1.4;
}

.contact-info .name {
  font-weight: 500;
  color: #303133;
}

.contact-info .phone {
  font-size: 12px;
  color: #909399;
  margin: 2px 0;
}

.contact-info .address {
  font-size: 12px;
  color: #606266;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.weight-text {
  font-weight: 500;
  color: #409EFF;
}

.empty-state {
  padding: 40px 0;
  text-align: center;
  background: white;
  border-radius: 4px;
}

::v-deep .el-table .cell {
  line-height: 1.4;
}

::v-deep .el-button-group .el-button {
  margin: 0 2px;
}
</style>
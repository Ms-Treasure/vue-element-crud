<template>
  <div class="logistics-search">
    <el-form :inline="true" :model="searchForm" class="search-form">
      <el-form-item label="订单号">
        <el-input
          v-model="searchForm.orderNumber"
          placeholder="请输入订单号"
          clearable
          style="width: 200px;"
          @keyup.enter.native="handleSearch"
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
      <el-form-item label="发件人">
        <el-input
          v-model="searchForm.sender"
          placeholder="请输入发件人"
          clearable
          style="width: 150px;"
          @keyup.enter.native="handleSearch"
        />
      </el-form-item>
      <el-form-item label="收件人">
        <el-input
          v-model="searchForm.receiver"
          placeholder="请输入收件人"
          clearable
          style="width: 150px;"
          @keyup.enter.native="handleSearch"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSearch" icon="el-icon-search">
          搜索
        </el-button>
        <el-button @click="handleReset" icon="el-icon-refresh">
          重置
        </el-button>
        <el-button type="text" @click="toggleAdvancedSearch">
          {{ showAdvanced ? '简化搜索' : '高级搜索' }}
          <i :class="showAdvanced ? 'el-icon-arrow-up' : 'el-icon-arrow-down'"></i>
        </el-button>
      </el-form-item>
    </el-form>

    <!-- 高级搜索区域 -->
    <div v-if="showAdvanced" class="advanced-search">
      <el-form :inline="true" :model="searchForm" class="advanced-form">
        <el-form-item label="货物类型">
          <el-select
            v-model="searchForm.goodsType"
            placeholder="请选择货物类型"
            clearable
            style="width: 150px;"
          >
            <el-option label="电子产品" value="电子产品" />
            <el-option label="服装" value="服装" />
            <el-option label="食品" value="食品" />
            <el-option label="文件" value="文件" />
            <el-option label="家具" value="家具" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="searchForm.createTimeRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
            style="width: 240px;"
          />
        </el-form-item>
        <el-form-item label="重量范围(kg)">
          <el-input-number
            v-model="searchForm.minWeight"
            :min="0"
            :max="100"
            :step="0.1"
            placeholder="最小重量"
            style="width: 110px;"
          />
          <span style="margin: 0 8px;">-</span>
          <el-input-number
            v-model="searchForm.maxWeight"
            :min="0"
            :max="100"
            :step="0.1"
            placeholder="最大重量"
            style="width: 110px;"
          />
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
export default {
  name: 'LogisticsSearch',
  props: {
    statusOptions: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      searchForm: {
        orderNumber: '',
        status: '',
        sender: '',
        receiver: '',
        goodsType: '',
        createTimeRange: [],
        minWeight: null,
        maxWeight: null
      },
      showAdvanced: false
    }
  },
  methods: {
    handleSearch() {
      // 格式化搜索参数
      const searchParams = { ...this.searchForm }
      
      // 处理时间范围
      if (searchParams.createTimeRange && searchParams.createTimeRange.length === 2) {
        searchParams.startTime = searchParams.createTimeRange[0]
        searchParams.endTime = searchParams.createTimeRange[1]
        delete searchParams.createTimeRange
      }
      
      // 过滤空值
      Object.keys(searchParams).forEach(key => {
        if (searchParams[key] === '' || searchParams[key] === null || searchParams[key] === undefined) {
          delete searchParams[key]
        }
      })
      
      this.$emit('search', searchParams)
    },
    
    handleReset() {
      this.searchForm = {
        orderNumber: '',
        status: '',
        sender: '',
        receiver: '',
        goodsType: '',
        createTimeRange: [],
        minWeight: null,
        maxWeight: null
      }
      this.$emit('reset')
    },
    
    toggleAdvancedSearch() {
      this.showAdvanced = !this.showAdvanced
    },
    
    // 外部调用方法：设置搜索条件
    setSearchForm(form) {
      this.searchForm = { ...this.searchForm, ...form }
    },
    
    // 外部调用方法：获取搜索条件
    getSearchForm() {
      return { ...this.searchForm }
    }
  }
}
</script>

<style scoped>
.logistics-search {
  margin-bottom: 20px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 4px;
  border: 1px solid #e9ecef;
}

.search-form {
  margin-bottom: 0;
}

.advanced-search {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed #dcdfe6;
}

.advanced-form {
  margin-bottom: 0;
}

::v-deep .el-form-item {
  margin-bottom: 16px;
  margin-right: 16px;
}

::v-deep .el-form-item__label {
  font-weight: 500;
}
</style>
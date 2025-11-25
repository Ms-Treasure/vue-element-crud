<template>
  <el-dialog
    title="物流订单详情"
    :visible.sync="dialogVisible"
    width="800px"
    @close="handleClose"
  >
    <el-descriptions :column="2" border class="detail-descriptions">
      <el-descriptions-item label="订单号" :span="2">
        <span class="detail-value highlight">{{ detail.orderNumber }}</span>
      </el-descriptions-item>
      
      <el-descriptions-item label="状态" :span="2">
        <el-tag :type="getStatusType(detail.status)" size="medium" effect="light">
          {{ detail.status }}
        </el-tag>
      </el-descriptions-item>
      
      <!-- 发件人信息 -->
      <el-descriptions-item label="发件人" :span="2">
        <div class="contact-detail">
          <span class="name">{{ detail.sender }}</span>
          <span class="phone">({{ detail.senderPhone }})</span>
        </div>
      </el-descriptions-item>
      
      <el-descriptions-item label="发件地址" :span="2">
        <div class="address-detail">{{ detail.senderAddress }}</div>
      </el-descriptions-item>
      
      <!-- 收件人信息 -->
      <el-descriptions-item label="收件人" :span="2">
        <div class="contact-detail">
          <span class="name">{{ detail.receiver }}</span>
          <span class="phone">({{ detail.receiverPhone }})</span>
        </div>
      </el-descriptions-item>
      
      <el-descriptions-item label="收件地址" :span="2">
        <div class="address-detail">{{ detail.receiverAddress }}</div>
      </el-descriptions-item>
      
      <!-- 货物信息 -->
      <el-descriptions-item label="货物类型">
        <el-tag :type="getGoodsTypeTagType(detail.goodsType)">
          {{ detail.goodsType }}
        </el-tag>
      </el-descriptions-item>
      
      <el-descriptions-item label="重量">
        <span class="detail-value">{{ detail.weight }} kg</span>
      </el-descriptions-item>
      
      <!-- 物流信息 -->
      <el-descriptions-item label="当前位置">
        <span class="detail-value">{{ detail.currentLocation || '暂无位置信息' }}</span>
      </el-descriptions-item>
      
      <el-descriptions-item label="预计送达">
        <span class="detail-value">{{ detail.estimatedDelivery || '未设置' }}</span>
      </el-descriptions-item>
      
      <!-- 时间信息 -->
      <el-descriptions-item label="创建时间">
        <span class="detail-value">{{ detail.createTime }}</span>
      </el-descriptions-item>
      
      <el-descriptions-item label="更新时间">
        <span class="detail-value">{{ detail.updateTime || '暂无更新' }}</span>
      </el-descriptions-item>
    </el-descriptions>

    <!-- 物流跟踪时间线 -->
    <div v-if="showTimeline" class="timeline-section">
      <div class="section-title">物流跟踪</div>
      <el-timeline>
        <el-timeline-item
          v-for="(track, index) in trackingData"
          :key="index"
          :timestamp="track.time"
          :type="track.type"
          :color="track.color"
        >
          {{ track.location }} - {{ track.description }}
        </el-timeline-item>
      </el-timeline>
    </div>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">关闭</el-button>
      <el-button type="primary" @click="handleEdit" v-if="editable">
        编辑
      </el-button>
      <el-button type="success" @click="handlePrint">
        打印运单
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'LogisticsDetail',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    detailData: {
      type: Object,
      default: () => ({})
    },
    editable: {
      type: Boolean,
      default: true
    },
    showTimeline: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      dialogVisible: false,
      detail: {},
      trackingData: [
        {
          time: '2023-12-15 10:00:00',
          location: '北京分拨中心',
          description: '订单已创建',
          type: 'primary',
          color: '#409EFF'
        },
        {
          time: '2023-12-16 09:30:00',
          location: '北京转运中心',
          description: '已发货',
          type: 'success',
          color: '#67C23A'
        },
        {
          time: '2023-12-16 15:20:00',
          location: '途中',
          description: '运输中',
          type: 'warning',
          color: '#E6A23C'
        }
      ]
    }
  },
  watch: {
    visible: {
      immediate: true,
      handler(newVal) {
        this.dialogVisible = newVal
        if (newVal && this.detailData) {
          this.detail = { ...this.detailData }
        }
      }
    },
    detailData: {
      deep: true,
      handler(newVal) {
        if (newVal) {
          this.detail = { ...newVal }
        }
      }
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('update:visible', false)
      this.$emit('close')
    },
    
    handleEdit() {
      this.$emit('edit', this.detail)
      this.handleClose()
    },
    
    handlePrint() {
      this.$emit('print', this.detail)
      this.$message.success('正在生成打印预览...')
    },
    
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
    }
  }
}
</script>

<style scoped>
.detail-descriptions {
  margin-bottom: 20px;
}

.detail-value {
  font-weight: 500;
  color: #303133;
}

.highlight {
  color: #409EFF;
  font-size: 16px;
}

.contact-detail {
  display: flex;
  align-items: center;
  gap: 8px;
}

.contact-detail .name {
  font-weight: 500;
}

.contact-detail .phone {
  color: #909399;
  font-size: 13px;
}

.address-detail {
  line-height: 1.5;
  color: #606266;
}

.timeline-section {
  margin-top: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 4px;
}

.section-title {
  font-weight: 600;
  margin-bottom: 12px;
  color: #303133;
  font-size: 14px;
}

.dialog-footer {
  text-align: right;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

::v-deep .el-descriptions__label {
  width: 100px;
  text-align: right;
  font-weight: 600;
  background: #fafafa;
}

::v-deep .el-descriptions__content {
  padding-left: 12px;
}
</style>
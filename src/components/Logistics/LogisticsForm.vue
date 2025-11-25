<template>
  <el-dialog
    :title="dialogTitle"
    :visible.sync="dialogVisible"
    width="700px"
    @close="handleClose"
    :close-on-click-modal="false"
  >
    <el-form
      :model="form"
      :rules="rules"
      ref="formRef"
      label-width="100px"
      class="logistics-form"
    >
      <!-- 发件人信息 -->
      <el-card shadow="never" class="form-section">
        <div slot="header" class="section-header">
          <span class="section-title">发件人信息</span>
        </div>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发件人" prop="sender">
              <el-input 
                v-model="form.sender" 
                placeholder="请输入发件人姓名"
                maxlength="20"
                show-word-limit
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="senderPhone">
              <el-input 
                v-model="form.senderPhone" 
                placeholder="请输入发件人电话"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="发件地址" prop="senderAddress">
          <el-input 
            v-model="form.senderAddress" 
            type="textarea" 
            :rows="2" 
            placeholder="请输入详细地址"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-card>

      <!-- 收件人信息 -->
      <el-card shadow="never" class="form-section">
        <div slot="header" class="section-header">
          <span class="section-title">收件人信息</span>
        </div>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="收件人" prop="receiver">
              <el-input 
                v-model="form.receiver" 
                placeholder="请输入收件人姓名"
                maxlength="20"
                show-word-limit
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="receiverPhone">
              <el-input 
                v-model="form.receiverPhone" 
                placeholder="请输入收件人电话"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="收件地址" prop="receiverAddress">
          <el-input 
            v-model="form.receiverAddress" 
            type="textarea" 
            :rows="2" 
            placeholder="请输入详细地址"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-card>

      <!-- 货物信息 -->
      <el-card shadow="never" class="form-section">
        <div slot="header" class="section-header">
          <span class="section-title">货物信息</span>
        </div>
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
                :precision="2"
                style="width: 100%;"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>

      <!-- 物流信息 -->
      <el-card shadow="never" class="form-section">
        <div slot="header" class="section-header">
          <span class="section-title">物流信息</span>
        </div>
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
                :picker-options="pickerOptions"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="当前位置" prop="currentLocation">
          <el-input 
            v-model="form.currentLocation" 
            placeholder="请输入当前位置"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
      </el-card>
    </el-form>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose" :disabled="submitLoading">
        取消
      </el-button>
      <el-button 
        type="primary" 
        @click="handleSubmit" 
        :loading="submitLoading"
        icon="el-icon-check"
      >
        确定
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'LogisticsForm',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    formData: {
      type: Object,
      default: () => ({})
    },
    statusOptions: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    },
    isEdit: {
      type: Boolean,
      default: false
    }
  },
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
      dialogVisible: false,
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
          { required: true, message: '请输入发件人姓名', trigger: 'blur' },
          { min: 2, max: 20, message: '姓名长度在 2 到 20 个字符', trigger: 'blur' }
        ],
        senderPhone: [
          { required: true, message: '请输入发件人电话', trigger: 'blur' },
          { validator: validatePhone, trigger: 'blur' }
        ],
        senderAddress: [
          { required: true, message: '请输入发件地址', trigger: 'blur' },
          { min: 5, max: 200, message: '地址长度在 5 到 200 个字符', trigger: 'blur' }
        ],
        receiver: [
          { required: true, message: '请输入收件人姓名', trigger: 'blur' },
          { min: 2, max: 20, message: '姓名长度在 2 到 20 个字符', trigger: 'blur' }
        ],
        receiverPhone: [
          { required: true, message: '请输入收件人电话', trigger: 'blur' },
          { validator: validatePhone, trigger: 'blur' }
        ],
        receiverAddress: [
          { required: true, message: '请输入收件地址', trigger: 'blur' },
          { min: 5, max: 200, message: '地址长度在 5 到 200 个字符', trigger: 'blur' }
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
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() < Date.now() - 8.64e7 // 不能选择今天之前的日期
        }
      }
    }
  },
  computed: {
    dialogTitle() {
      return this.isEdit ? '编辑物流订单' : '新增物流订单'
    }
  },
  watch: {
    visible: {
      immediate: true,
      handler(newVal) {
        this.dialogVisible = newVal
        if (newVal) {
          this.$nextTick(() => {
            this.initForm()
          })
        }
      }
    },
    formData: {
      deep: true,
      handler(newVal) {
        if (newVal && Object.keys(newVal).length > 0) {
          this.form = { ...this.form, ...newVal }
        }
      }
    },
    loading: {
      handler(newVal) {
        this.submitLoading = newVal
      }
    }
  },
  methods: {
    initForm() {
      if (this.isEdit && this.formData) {
        this.form = { ...this.form, ...this.formData }
      } else {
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
      }
      
      // 清除验证
      this.$nextTick(() => {
        if (this.$refs.formRef) {
          this.$refs.formRef.clearValidate()
        }
      })
    },
    
    handleClose() {
      this.dialogVisible = false
      this.$emit('update:visible', false)
      this.$emit('close')
    },
    
    async handleSubmit() {
      try {
        const valid = await this.$refs.formRef.validate()
        if (!valid) return
        
        this.submitLoading = true
        this.$emit('submit', { ...this.form })
      } catch (error) {
        console.error('表单验证失败:', error)
      } finally {
        this.submitLoading = false
      }
    }
  }
}
</script>

<style scoped>
.logistics-form {
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 10px;
}

.form-section {
  margin-bottom: 16px;
  border: 1px solid #ebeef5;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title {
  font-weight: 600;
  color: #303133;
  font-size: 14px;
}

.dialog-footer {
  text-align: right;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

/* 自定义滚动条 */
.logistics-form::-webkit-scrollbar {
  width: 6px;
}

.logistics-form::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.logistics-form::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.logistics-form::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
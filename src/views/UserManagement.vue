<template>
  <div class="user-management">
    <div class="header">
      <h1>用户管理</h1>
      <el-button type="primary" icon="el-icon-plus" @click="handleAdd">
        新增用户
      </el-button>
    </div>

    <!-- 搜索区域 -->
    <div class="search-box">
      <el-input
        v-model="searchKeyword"
        placeholder="请输入姓名搜索"
        style="width: 300px;"
        clearable
        @clear="handleSearch"
        @keyup.enter.native="handleSearch"
      >
        <el-button slot="append" icon="el-icon-search" @click="handleSearch" />
      </el-input>
      <el-button type="info" icon="el-icon-refresh" @click="resetSearch">
        重置
      </el-button>
    </div>

    <!-- 用户表格 -->
    <el-table
      :data="tableData"
      v-loading="loading"
      stripe
      style="width: 100%"
    >
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column label="头像" width="80">
        <template slot-scope="scope">
          <el-avatar :size="40" :src="scope.row.avatar" />
        </template>
      </el-table-column>
      <el-table-column prop="name" label="姓名" width="120" />
      <el-table-column prop="email" label="邮箱" />
      <el-table-column prop="phone" label="电话" width="150" />
      <el-table-column prop="role" label="角色" width="120">
        <template slot-scope="scope">
          <el-tag :type="getRoleType(scope.row.role)">
            {{ scope.row.role }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="180" />
      <el-table-column label="操作" width="180">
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
            type="danger"
            @click="handleDelete(scope.$index, scope.row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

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
      width="500px"
      @close="handleDialogClose"
    >
      <el-form
        :model="form"
        :rules="rules"
        ref="formRef"
        label-width="80px"
      >
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" autocomplete="off" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" autocomplete="off" />
        </el-form-item>
        <el-form-item label="电话" prop="phone">
          <el-input v-model="form.phone" autocomplete="off" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" placeholder="请选择角色" style="width: 100%;">
            <el-option label="管理员" value="管理员" />
            <el-option label="编辑" value="编辑" />
            <el-option label="用户" value="用户" />
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitLoading">
          确定
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex'

export default {
  name: 'UserManagement',
  data() {
    // 表单验证规则
    const validateEmail = (rule, value, callback) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(value)) {
        callback(new Error('请输入有效的邮箱地址'))
      } else {
        callback()
      }
    }
    
    const validatePhone = (rule, value, callback) => {
      const phoneRegex = /^1[3-9]\d{9}$/
      if (!phoneRegex.test(value)) {
        callback(new Error('请输入有效的手机号码'))
      } else {
        callback()
      }
    }
    
    return {
      searchKeyword: '',
      currentPage: 1,
      pageSize: 10,
      dialogFormVisible: false,
      dialogTitle: '新增用户',
      submitLoading: false,
      form: {
        id: '',
        name: '',
        email: '',
        phone: '',
        role: ''
      },
      rules: {
        name: [
          { required: true, message: '请输入姓名', trigger: 'blur' },
          { min: 2, max: 10, message: '姓名长度在 2 到 10 个字符', trigger: 'blur' }
        ],
        email: [
          { required: true, message: '请输入邮箱', trigger: 'blur' },
          { validator: validateEmail, trigger: 'blur' }
        ],
        phone: [
          { required: true, message: '请输入手机号', trigger: 'blur' },
          { validator: validatePhone, trigger: 'blur' }
        ],
        role: [
          { required: true, message: '请选择角色', trigger: 'change' }
        ]
      },
      currentEditId: null
    }
  },
  computed: {
    ...mapState('user', {
      users: state => state.users,
      loading: state => state.loading
    }),
    tableData() {
      const start = (this.currentPage - 1) * this.pageSize
      const end = start + this.pageSize
      return this.users.slice(start, end)
    },
    total() {
      return this.users.length
    }
  },
  created() {
    this.fetchUsers()
  },
  methods: {
    ...mapActions('user', ['getUsers', 'addUser', 'updateUser', 'deleteUser']),
    
    // 获取用户列表
    async fetchUsers() {
      try {
        const params = this.searchKeyword ? { name: this.searchKeyword } : {}
        await this.getUsers(params)
      } catch (error) {
        this.$message.error('获取用户列表失败')
      }
    },
    
    // 搜索用户
    handleSearch() {
      this.currentPage = 1
      this.fetchUsers()
    },
    
    // 重置搜索
    resetSearch() {
      this.searchKeyword = ''
      this.currentPage = 1
      this.fetchUsers()
    },
    
    // 分页处理
    handleSizeChange(val) {
      this.pageSize = val
      this.currentPage = 1
    },
    
    handleCurrentChange(val) {
      this.currentPage = val
    },
    
    // 获取角色标签类型
    getRoleType(role) {
      const roleMap = {
        '管理员': 'danger',
        '编辑': 'warning',
        '用户': 'success'
      }
      return roleMap[role] || 'info'
    },
    
    // 添加用户
    handleAdd() {
      this.dialogTitle = '新增用户'
      this.form = {
        id: '',
        name: '',
        email: '',
        phone: '',
        role: ''
      }
      this.currentEditId = null
      this.dialogFormVisible = true
      this.$nextTick(() => {
        if (this.$refs.formRef) {
          this.$refs.formRef.clearValidate()
        }
      })
    },
    
    // 编辑用户
    handleEdit(index, row) {
      this.dialogTitle = '编辑用户'
      this.form = { ...row }
      this.currentEditId = row.id
      this.dialogFormVisible = true
      this.$nextTick(() => {
        if (this.$refs.formRef) {
          this.$refs.formRef.clearValidate()
        }
      })
    },
    
    // 删除用户
    async handleDelete(index, row) {
      try {
        await this.$confirm(`确定删除用户 "${row.name}" 吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        await this.deleteUser(row.id)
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
        
        if (this.dialogTitle === '新增用户') {
          // 添加新用户
          await this.addUser(this.form)
          this.$message({
            type: 'success',
            message: '用户添加成功!'
          })
        } else {
          // 编辑用户
          await this.updateUser({ id: this.currentEditId, userData: this.form })
          this.$message({
            type: 'success',
            message: '用户信息更新成功!'
          })
        }
        
        this.dialogFormVisible = false
      } catch (error) {
        this.$message.error('操作失败')
      } finally {
        this.submitLoading = false
      }
    }
  }
}
</script>

<style scoped>
.user-management {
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

.search-box {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>
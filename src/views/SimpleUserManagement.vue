<template>
  <div class="simple-user-management">
    <div class="header">
      <h1>用户管理系统</h1>
      <p>基于 FastMock API 的简单增删改查示例</p>
    </div>

    <!-- 操作工具栏 -->
    <div class="toolbar">
      <el-button type="primary" icon="el-icon-plus" @click="handleAdd">
        新增用户
      </el-button>
      <el-button 
        type="danger" 
        icon="el-icon-delete" 
        :disabled="selectedUsers.length === 0"
        @click="handleBatchDelete"
      >
        批量删除 ({{ selectedUsers.length }})
      </el-button>
      <el-button icon="el-icon-refresh" @click="fetchUsers" :loading="loading">
        刷新
      </el-button>
      
      <!-- 搜索框 -->
      <div class="search-box">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索姓名或邮箱..."
          clearable
          style="width: 300px;"
          @clear="handleSearch"
          @keyup.enter.native="handleSearch"
        >
          <el-button slot="append" icon="el-icon-search" @click="handleSearch" />
        </el-input>
      </div>
    </div>

    <!-- 用户表格 -->
    <el-table
      :data="userList"
      v-loading="loading"
      stripe
      style="width: 100%"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="姓名" width="120" />
      <el-table-column prop="email" label="邮箱" />
      <el-table-column prop="phone" label="手机号" width="130" />
      <el-table-column prop="age" label="年龄" width="80" align="center" />
      <el-table-column prop="gender" label="性别" width="80" align="center">
        <template slot-scope="scope">
          <el-tag :type="scope.row.gender === 'male' ? 'primary' : 'success'" size="small">
            {{ scope.row.gender === 'male' ? '男' : '女' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="80" align="center">
        <template slot-scope="scope">
          <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'" size="small">
            {{ scope.row.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="160" />
      <el-table-column label="操作" width="200" fixed="right">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="primary"
            @click="handleEdit(scope.row)"
          >
            编辑
          </el-button>
          <el-button
            size="mini"
            type="danger"
            @click="handleDelete(scope.row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 空状态 -->
    <div v-if="!loading && userList.length === 0" class="empty-state">
      <el-empty description="暂无用户数据" />
    </div>

    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pagination.currentPage"
        :page-sizes="[5, 10, 20, 50]"
        :page-size="pagination.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
        background
      />
    </div>

    <!-- 用户表单对话框 -->
    <el-dialog
      :title="formTitle"
      :visible.sync="dialogVisible"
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
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="年龄" prop="age">
          <el-input-number
            v-model="form.age"
            :min="1"
            :max="100"
            controls-position="right"
          />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="form.gender">
            <el-radio label="male">男</el-radio>
            <el-radio label="female">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch
            v-model="form.status"
            :active-value="1"
            :inactive-value="0"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>
      
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="formLoading">
          确定
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { userApi } from '@/api/fastmock'
import { mockUserList, mockSuccessResponse } from '@/api/mockData'

export default {
  name: 'SimpleUserManagement',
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
      // 用户数据
      userList: [],
      selectedUsers: [],
      
      // 加载状态
      loading: false,
      formLoading: false,
      
      // 搜索
      searchKeyword: '',
      
      // 分页
      pagination: {
        currentPage: 1,
        pageSize: 10,
        total: 0
      },
      
      // 对话框
      dialogVisible: false,
      formTitle: '新增用户',
      isEditing: false,
      editingUserId: null,
      
      // 表单数据
      form: {
        name: '',
        email: '',
        phone: '',
        age: 25,
        gender: 'male',
        status: 1
      },
      
      // 表单验证规则
      rules: {
        name: [
          { required: true, message: '请输入姓名', trigger: 'blur' },
          { min: 2, max: 20, message: '姓名长度在 2 到 20 个字符', trigger: 'blur' }
        ],
        email: [
          { required: true, message: '请输入邮箱', trigger: 'blur' },
          { validator: validateEmail, trigger: 'blur' }
        ],
        phone: [
          { required: true, message: '请输入手机号', trigger: 'blur' },
          { validator: validatePhone, trigger: 'blur' }
        ],
        age: [
          { required: true, message: '请输入年龄', trigger: 'blur' }
        ]
      }
    }
  },
  
  created() {
    this.fetchUsers()
  },
  
  methods: {
    // 获取用户列表
    async fetchUsers() {
      this.loading = true
      try {
        // 真实 API 调用
        // const response = await userApi.getUsers({
        //   page: this.pagination.currentPage,
        //   pageSize: this.pagination.pageSize,
        //   keyword: this.searchKeyword
        // })
        
        // 模拟 API 响应（实际使用时替换为上面的真实调用）
        await new Promise(resolve => setTimeout(resolve, 500)) // 模拟网络延迟
        
        const response = mockUserList
        
        if (response.code === 200) {
          this.userList = response.data.list
          this.pagination.total = response.data.pagination.total
        } else {
          this.$message.error(response.message || '获取用户列表失败')
        }
      } catch (error) {
        console.error('获取用户列表失败:', error)
        this.$message.error('获取用户列表失败')
      } finally {
        this.loading = false
      }
    },
    
    // 搜索用户
    handleSearch() {
      this.pagination.currentPage = 1
      this.fetchUsers()
    },
    
    // 选择用户
    handleSelectionChange(selection) {
      this.selectedUsers = selection
    },
    
    // 分页处理
    handleSizeChange(size) {
      this.pagination.pageSize = size
      this.pagination.currentPage = 1
      this.fetchUsers()
    },
    
    handleCurrentChange(page) {
      this.pagination.currentPage = page
      this.fetchUsers()
    },
    
    // 新增用户
    handleAdd() {
      this.formTitle = '新增用户'
      this.isEditing = false
      this.editingUserId = null
      this.resetForm()
      this.dialogVisible = true
    },
    
    // 编辑用户
    handleEdit(user) {
      this.formTitle = '编辑用户'
      this.isEditing = true
      this.editingUserId = user.id
      this.form = { ...user }
      this.dialogVisible = true
    },
    
    // 删除用户
    async handleDelete(user) {
      try {
        await this.$confirm(`确定删除用户 "${user.name}" 吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        // 真实 API 调用
        // await userApi.deleteUser(user.id)
        
        // 模拟 API 响应
        await new Promise(resolve => setTimeout(resolve, 300))
        const response = mockSuccessResponse()
        
        if (response.code === 200) {
          this.$message.success('删除成功')
          this.fetchUsers()
        } else {
          this.$message.error(response.message || '删除失败')
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('删除用户失败:', error)
          this.$message.error('删除失败')
        }
      }
    },
    
    // 批量删除
    async handleBatchDelete() {
      if (this.selectedUsers.length === 0) {
        this.$message.warning('请选择要删除的用户')
        return
      }
      
      try {
        const userNames = this.selectedUsers.map(user => user.name).join(', ')
        await this.$confirm(
          `确定要删除选中的 ${this.selectedUsers.length} 个用户吗？<br>用户：${userNames}`,
          '批量删除确认',
          {
            confirmButtonText: '确定删除',
            cancelButtonText: '取消',
            type: 'warning',
            dangerouslyUseHTMLString: true
          }
        )
        
        const userIds = this.selectedUsers.map(user => user.id)
        
        // 真实 API 调用
        // await userApi.batchDeleteUsers(userIds)
        
        // 模拟 API 响应
        await new Promise(resolve => setTimeout(resolve, 500))
        const response = mockSuccessResponse()
        
        if (response.code === 200) {
          this.$message.success(`成功删除 ${this.selectedUsers.length} 个用户`)
          this.selectedUsers = []
          this.fetchUsers()
        } else {
          this.$message.error(response.message || '批量删除失败')
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('批量删除失败:', error)
          this.$message.error('批量删除失败')
        }
      }
    },
    
    // 提交表单
    async handleSubmit() {
      try {
        const valid = await this.$refs.formRef.validate()
        if (!valid) return
        
        this.formLoading = true
        
        if (this.isEditing) {
          // 更新用户 - 真实 API 调用
          // await userApi.updateUser(this.editingUserId, this.form)
          
          // 模拟 API 响应
          await new Promise(resolve => setTimeout(resolve, 300))
          const response = mockSuccessResponse(this.form)
          
          if (response.code === 200) {
            this.$message.success('用户更新成功')
            this.dialogVisible = false
            this.fetchUsers()
          } else {
            this.$message.error(response.message || '更新失败')
          }
        } else {
          // 新增用户 - 真实 API 调用
          // await userApi.addUser(this.form)
          
          // 模拟 API 响应
          await new Promise(resolve => setTimeout(resolve, 300))
          const newUser = {
            ...this.form,
            id: Date.now(), // 模拟生成ID
            createTime: new Date().toLocaleString(),
            updateTime: new Date().toLocaleString()
          }
          const response = mockSuccessResponse(newUser)
          
          if (response.code === 200) {
            this.$message.success('用户添加成功')
            this.dialogVisible = false
            this.fetchUsers()
          } else {
            this.$message.error(response.message || '添加失败')
          }
        }
      } catch (error) {
        console.error('操作失败:', error)
        this.$message.error('操作失败')
      } finally {
        this.formLoading = false
      }
    },
    
    // 重置表单
    resetForm() {
      this.form = {
        name: '',
        email: '',
        phone: '',
        age: 25,
        gender: 'male',
        status: 1
      }
      
      if (this.$refs.formRef) {
        this.$refs.formRef.clearValidate()
      }
    },
    
    // 对话框关闭
    handleDialogClose() {
      this.resetForm()
    }
  }
}
</script>

<style scoped>
.simple-user-management {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.header {
  text-align: center;
  margin-bottom: 30px;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header h1 {
  color: #409EFF;
  margin: 0 0 10px 0;
  font-size: 28px;
}

.header p {
  color: #909399;
  margin: 0;
  font-size: 14px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.search-box {
  margin-left: auto;
}

.empty-state {
  padding: 40px 0;
  text-align: center;
  background: white;
  border-radius: 8px;
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  text-align: center;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.dialog-footer {
  text-align: right;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .simple-user-management {
    padding: 10px;
  }
  
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-box {
    margin-left: 0;
    margin-top: 10px;
  }
  
  .search-box .el-input {
    width: 100%;
  }
}
</style>
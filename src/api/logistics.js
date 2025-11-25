import request from '@/utils/request'

// 模拟物流数据
const mockLogistics = [
  {
    id: 1,
    orderNumber: 'LOG20230001',
    sender: '张三',
    senderPhone: '13800138001',
    senderAddress: '北京市朝阳区xxx街道',
    receiver: '李四',
    receiverPhone: '13800138002',
    receiverAddress: '上海市浦东新区xxx路',
    goodsType: '电子产品',
    weight: 2.5,
    status: '已发货',
    currentLocation: '北京转运中心',
    estimatedDelivery: '2023-12-20',
    createTime: '2023-12-15 10:00:00',
    updateTime: '2023-12-16 15:30:00'
  },
  {
    id: 2,
    orderNumber: 'LOG20230002',
    sender: '王五',
    senderPhone: '13800138003',
    senderAddress: '广州市天河区xxx大厦',
    receiver: '赵六',
    receiverPhone: '13800138004',
    receiverAddress: '深圳市南山区xxx科技园',
    goodsType: '文件',
    weight: 0.5,
    status: '运输中',
    currentLocation: '广州分拨中心',
    estimatedDelivery: '2023-12-18',
    createTime: '2023-12-15 14:20:00',
    updateTime: '2023-12-16 09:15:00'
  },
  {
    id: 3,
    orderNumber: 'LOG20230003',
    sender: '钱七',
    senderPhone: '13800138005',
    senderAddress: '杭州市西湖区xxx小区',
    receiver: '孙八',
    receiverPhone: '13800138006',
    receiverAddress: '南京市鼓楼区xxx街道',
    goodsType: '服装',
    weight: 3.0,
    status: '已签收',
    currentLocation: '南京配送站',
    estimatedDelivery: '2023-12-17',
    createTime: '2023-12-14 09:00:00',
    updateTime: '2023-12-17 16:45:00'
  }
]

// 获取物流订单列表
export function getLogisticsOrders(params) {
  return new Promise((resolve) => {
    setTimeout(() => {
      let data = [...mockLogistics]
      
      // 模拟搜索
      if (params && params.orderNumber) {
        data = data.filter(order => order.orderNumber.includes(params.orderNumber))
      }
      if (params && params.status) {
        data = data.filter(order => order.status === params.status)
      }
       if (params && params.sender) {
        data = data.filter(order => order.sender === params.sender)
      }
      
      resolve({
        code: 0,
        data: data,
        message: 'success'
      })
    }, 500)
  })
}

// 添加物流订单
export function addLogisticsOrder(data) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newOrder = {
        ...data,
        id: Math.max(...mockLogistics.map(order => order.id)) + 1,
        orderNumber: `LOG${new Date().getFullYear()}${String(mockLogistics.length + 1).padStart(4, '0')}`,
        createTime: new Date().toLocaleString(),
        updateTime: new Date().toLocaleString()
      }
      mockLogistics.push(newOrder)
      
      resolve({
        code: 0,
        data: newOrder,
        message: '添加成功'
      })
    }, 300)
  })
}

// 更新物流订单
export function updateLogisticsOrder(id, data) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockLogistics.findIndex(order => order.id === id)
      if (index !== -1) {
        mockLogistics[index] = { 
          ...mockLogistics[index], 
          ...data,
          updateTime: new Date().toLocaleString()
        }
        resolve({
          code: 0,
          data: mockLogistics[index],
          message: '更新成功'
        })
      } else {
        resolve({
          code: 1,
          message: '订单不存在'
        })
      }
    }, 300)
  })
}

// 删除物流订单
export function deleteLogisticsOrder(id) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockLogistics.findIndex(order => order.id === id)
      if (index !== -1) {
        mockLogistics.splice(index, 1)
        resolve({
          code: 0,
          message: '删除成功'
        })
      } else {
        resolve({
          code: 1,
          message: '订单不存在'
        })
      }
    }, 300)
  })
}

// 获取物流状态选项
export function getLogisticsStatusOptions() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 0,
        data: [
          { label: '待发货', value: '待发货' },
          { label: '已发货', value: '已发货' },
          { label: '运输中', value: '运输中' },
          { label: '派送中', value: '派送中' },
          { label: '已签收', value: '已签收' },
          { label: '已取消', value: '已取消' }
        ],
        message: 'success'
      })
    }, 200)
  })
}

// 批量删除物流订单
export function batchDeleteLogisticsOrders(ids) {
  return new Promise((resolve) => {
    setTimeout(() => {
      // 过滤掉要删除的订单
      const remainingOrders = mockLogistics.filter(order => !ids.includes(order.id))
      mockLogistics.length = 0
      mockLogistics.push(...remainingOrders)
      
      resolve({
        code: 0,
        message: `成功删除 ${ids.length} 个订单`
      })
    }, 300)
  })
}
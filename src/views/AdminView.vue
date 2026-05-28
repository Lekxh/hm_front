<script setup lang="ts">
import { ref, onMounted } from 'vue'
import * as shopApi from '@/api/shop'
import type { Shop, ShopForm } from '@/types'
import { getShopType } from '@/utils/format'
import ShopFormDialog from '@/components/shop/ShopFormDialog.vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const shops = ref<Shop[]>([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const size = 8
const typeId = ref<number | undefined>(undefined)

const dialogVisible = ref(false)
const editingShop = ref<Shop | null>(null)

const shopTypes = [
  { id: undefined, name: '全部' },
  { id: 1, name: '美食' },
  { id: 2, name: '咖啡' },
  { id: 3, name: '娱乐' },
  { id: 4, name: '购物' },
  { id: 5, name: '生活服务' },
  { id: 6, name: '运动健身' },
  { id: 7, name: '酒店' },
]

async function loadShops() {
  loading.value = true
  try {
    const res = await shopApi.getShopList({ typeId: typeId.value, page: page.value, size })
    if (res.code === 200) {
      const list = Array.isArray(res.data) ? res.data : (res.data?.records ?? [])
      shops.value = list
      total.value = res.data?.total ?? (Array.isArray(res.data) ? res.data.length : 0)
    }
  } finally {
    loading.value = false
  }
}

function onTypeChange(id: number | undefined) {
  typeId.value = id
  page.value = 1
  loadShops()
}

function onPageChange(p: number) {
  page.value = p
  loadShops()
}

function openCreate() {
  editingShop.value = null
  dialogVisible.value = true
}

function openEdit(shop: Shop) {
  editingShop.value = shop
  dialogVisible.value = true
}

async function handleSubmit(form: ShopForm) {
  if ((form as any).id) {
    const res = await shopApi.updateShop(form)
    if (res.code === 200) {
      ElMessage.success('修改成功')
      dialogVisible.value = false
      loadShops()
    } else {
      ElMessage.error(res.msg || '修改失败')
    }
  } else {
    const res = await shopApi.createShop(form)
    if (res.code === 200) {
      ElMessage.success('新增成功')
      dialogVisible.value = false
      loadShops()
    } else {
      ElMessage.error(res.msg || '新增失败')
    }
  }
}

async function handleDelete(shop: Shop) {
  try {
    await ElMessageBox.confirm(`确定删除"${shop.name}"吗？此操作不可恢复。`, '删除确认', {
      type: 'warning',
      confirmButtonText: '确定删除',
    })
  } catch {
    return
  }

  const res = await shopApi.deleteShop(shop.id)
  if (res.code === 200) {
    ElMessage.success('已删除')
    if (shops.value.length === 1 && page.value > 1) {
      page.value--
    }
    loadShops()
  } else {
    ElMessage.error(res.msg || '删除失败')
  }
}

onMounted(() => {
  loadShops()
})
</script>

<template>
  <div class="admin-page">
    <div class="admin-header">
      <h2>店铺管理</h2>
      <el-button type="primary" @click="openCreate" round>
        <el-icon style="margin-right:4px"><Plus /></el-icon>
        新增店铺
      </el-button>
    </div>

    <div class="type-filter">
      <el-button
        v-for="t in shopTypes"
        :key="t.id ?? 'all'"
        :type="typeId === t.id ? 'primary' : 'default'"
        size="small"
        round
        @click="onTypeChange(t.id)"
      >
        {{ t.name }}
      </el-button>
    </div>

    <div class="shop-table-wrapper" v-loading="loading">
      <el-table :data="shops" stripe style="width: 100%" size="default" row-key="id">
        <el-table-column prop="id" label="ID" width="50" align="center" />
        <el-table-column prop="name" label="名称" min-width="120" show-overflow-tooltip />
        <el-table-column label="类型" width="80" align="center">
          <template #default="{ row }">
            <el-tag size="small">{{ getShopType(row.typeId) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="score" label="评分" width="60" align="center" />
        <el-table-column label="人均" width="70" align="center">
          <template #default="{ row }">¥{{ row.priceAvg }}</template>
        </el-table-column>
        <el-table-column prop="sold" label="销量" width="70" align="center" />
        <el-table-column label="状态" width="60" align="center">
          <template #default="{ row }">
            <span :style="{ color: row.status === 1 ? '#67c23a' : '#f56c6c' }">
              {{ row.status === 1 ? '营业' : '停业' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="openEdit(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="!loading && !shops.length" class="empty-hint">暂无店铺数据</div>
    </div>

    <div class="pagination-wrap" v-if="total > size">
      <el-pagination
        v-model:current-page="page"
        :page-size="size"
        :total="total"
        layout="prev, pager, next"
        background
        small
        @current-change="onPageChange"
      />
    </div>

    <ShopFormDialog
      v-model:visible="dialogVisible"
      :shop="editingShop"
      @submit="handleSubmit"
    />
  </div>
</template>

<style scoped>
.admin-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 0 0 16px;
}

.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: #fff;
  margin-bottom: 8px;
}

.admin-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.type-filter {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 8px 16px;
  -webkit-overflow-scrolling: touch;
}

.type-filter::-webkit-scrollbar {
  display: none;
}

.type-filter .el-button {
  flex-shrink: 0;
}

.shop-table-wrapper {
  margin: 8px 12px;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  min-height: 200px;
}

.empty-hint {
  text-align: center;
  padding: 40px;
  color: #999;
  font-size: 14px;
}

.pagination-wrap {
  display: flex;
  justify-content: center;
  padding: 16px;
}
</style>

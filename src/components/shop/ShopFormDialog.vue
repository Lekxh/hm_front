<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import type { Shop, ShopForm } from '@/types'
import { getShopType } from '@/utils/format'

const props = defineProps<{
  visible: boolean
  shop?: Shop | null
}>()

const emit = defineEmits<{
  'update:visible': [val: boolean]
  submit: [form: ShopForm]
}>()

const formRef = ref()
const submitting = ref(false)

const defaultForm = (): ShopForm & { id?: number } => ({
  name: '',
  address: '',
  typeId: 1,
  tags: '',
  avatar: '',
  score: undefined,
  priceAvg: undefined,
  sold: 0,
  longitude: 121.47,
  latitude: 31.23,
  status: 1,
})

const form = ref(defaultForm())
const isEdit = ref(false)

const shopTypes = [
  { id: 1, name: '美食' },
  { id: 2, name: '咖啡' },
  { id: 3, name: '娱乐' },
  { id: 4, name: '购物' },
  { id: 5, name: '生活服务' },
  { id: 6, name: '运动健身' },
  { id: 7, name: '酒店' },
  { id: 8, name: '旅游景点' },
]

const title = computed(() => isEdit.value ? '编辑店铺' : '新增店铺')

const rules = {
  name: [{ required: true, message: '请输入店铺名称', trigger: 'blur' }],
  address: [{ required: true, message: '请输入地址', trigger: 'blur' }],
  typeId: [{ required: true, message: '请选择类型', trigger: 'change' }],
  longitude: [{ required: true, message: '请输入经度', trigger: 'blur' }],
  latitude: [{ required: true, message: '请输入纬度', trigger: 'blur' }],
}

watch(
  () => props.visible,
  (v) => {
    if (v) {
      if (props.shop) {
        isEdit.value = true
        form.value = {
          id: props.shop.id,
          name: props.shop.name,
          address: props.shop.address,
          typeId: props.shop.typeId,
          tags: props.shop.tags || '',
          avatar: props.shop.avatar || '',
          score: props.shop.score,
          priceAvg: props.shop.priceAvg,
          sold: props.shop.sold,
          longitude: props.shop.longitude,
          latitude: props.shop.latitude,
          status: props.shop.status,
        }
      } else {
        isEdit.value = false
        form.value = defaultForm()
      }
      formRef.value?.clearValidate()
    }
  },
)

async function handleSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    emit('submit', { ...form.value })
  } finally {
    submitting.value = false
  }
}

function handleClose() {
  emit('update:visible', false)
}
</script>

<template>
  <el-dialog
    :model-value="visible"
    :title="title"
    width="92%"
    :close-on-click-modal="false"
    @update:model-value="emit('update:visible', $event)"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="72px" size="default">
      <el-form-item label="名称" prop="name">
        <el-input v-model="form.name" placeholder="店铺名称" maxlength="50" show-word-limit />
      </el-form-item>

      <el-form-item label="地址" prop="address">
        <el-input v-model="form.address" placeholder="详细地址" />
      </el-form-item>

      <el-form-item label="类型" prop="typeId">
        <el-select v-model="form.typeId" style="width: 100%">
          <el-option v-for="t in shopTypes" :key="t.id" :label="t.name" :value="t.id" />
        </el-select>
      </el-form-item>

      <el-form-item label="标签">
        <el-input v-model="form.tags" placeholder="用逗号分隔，如: 咖啡,甜品" />
      </el-form-item>

      <el-form-item label="头像URL">
        <el-input v-model="form.avatar" placeholder="图片链接" />
      </el-form-item>

      <el-row :gutter="12">
        <el-col :span="8">
          <el-form-item label="评分" label-width="60px">
            <el-input-number v-model="form.score" :min="0" :max="5" :step="0.1" :precision="1" controls-position="right" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="人均" label-width="60px">
            <el-input-number v-model="form.priceAvg" :min="0" :step="1" controls-position="right" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="销量" label-width="60px">
            <el-input-number v-model="form.sold" :min="0" :step="1" controls-position="right" style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="12">
        <el-col :span="12">
          <el-form-item label="经度" prop="longitude">
            <el-input-number v-model="form.longitude" :step="0.001" :precision="6" controls-position="right" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="纬度" prop="latitude">
            <el-input-number v-model="form.latitude" :step="0.001" :precision="6" controls-position="right" style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="状态">
        <el-switch v-model="form.status" :active-value="1" :inactive-value="0" active-text="营业" inactive-text="停业" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">
        {{ isEdit ? '保存' : '创建' }}
      </el-button>
    </template>
  </el-dialog>
</template>

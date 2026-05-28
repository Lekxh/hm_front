<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as blogApi from '@/api/blog'
import * as shopApi from '@/api/shop'
import type { Shop } from '@/types'

const route = useRoute()
const router = useRouter()

const shopId = Number(route.params.shopId)
const shop = ref<Shop | null>(null)
const submitting = ref(false)

const form = reactive({
  title: '',
  content: '',
  images: '',
})

async function loadShop() {
  try {
    const res = await shopApi.getShopDetail(shopId)
    if (res.code === 200) shop.value = res.data
  } catch { /* ignore */ }
}

async function submit() {
  if (!form.title.trim() || !form.content.trim()) {
    ElMessage.warning('标题和内容不能为空')
    return
  }
  submitting.value = true
  try {
    const res = await blogApi.publishBlog({
      shopId,
      title: form.title.trim(),
      content: form.content.trim(),
      images: form.images.trim() || undefined,
    })
    if (res.code === 200) {
      ElMessage.success('发布成功')
      router.replace(`/blogs/${res.data.id}`)
    } else {
      ElMessage.error(res.msg || '发布失败')
    }
  } catch (e: any) {
    ElMessage.error(e.message || '发布失败')
  } finally {
    submitting.value = false
  }
}

loadShop()
</script>

<template>
  <div class="publish-page">
    <div v-if="shop" class="publish-shop">
      @{{ shop.name }}
    </div>

    <el-form class="publish-form" @submit.prevent="submit">
      <el-form-item>
        <el-input
          v-model="form.title"
          placeholder="点评标题"
          size="large"
          maxlength="50"
          show-word-limit
        />
      </el-form-item>
      <el-form-item>
        <el-input
          v-model="form.content"
          type="textarea"
          placeholder="写下你的点评..."
          :rows="6"
          maxlength="1000"
          show-word-limit
        />
      </el-form-item>
      <el-form-item>
        <el-input
          v-model="form.images"
          placeholder="图片链接（多个用英文逗号分隔）"
        />
      </el-form-item>
      <el-button
        type="primary"
        size="large"
        class="publish-btn"
        :loading="submitting"
        native-type="submit"
        round
      >
        发布点评
      </el-button>
    </el-form>
  </div>
</template>

<style scoped>
.publish-page {
  padding: 16px;
}

.publish-shop {
  font-size: 15px;
  color: #67c23a;
  font-weight: 600;
  margin-bottom: 16px;
  padding: 10px 14px;
  background: #fff;
  border-radius: 10px;
}

.publish-form {
  background: #fff;
  padding: 16px;
  border-radius: 12px;
}

.publish-btn {
  width: 100%;
  margin-top: 8px;
}
</style>

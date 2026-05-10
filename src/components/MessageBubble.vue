<template>
  <div :class="['message-bubble', message.role]">
    <div class="message-header">
      <div class="avatar">
        <el-avatar :size="32">
          <span v-if="message.role === 'user'">👤</span>
          <span v-else>🤖</span>
        </el-avatar>
      </div>
      <div class="message-info">
        <span class="role">{{ message.role === 'user' ? '你' : 'AI助手' }}</span>
        <span class="time">{{ formatTime(message.timestamp) }}</span>
      </div>
    </div>
    
    <div class="message-content">
      <!-- 渲染Markdown内容 -->
      <div 
        v-html="parsedContent" 
        class="markdown-content"
      ></div>
      
      <!-- 如果是AI消息且正在流式输出 -->
      <span 
        v-if="message.isStreaming" 
        class="streaming-cursor"
      >▌</span>
    </div>
    
    <!-- 消息操作 -->
    <div class="message-actions" v-if="!message.isStreaming">
      <el-button size="small" text @click="copyMessage">
        <el-icon><CopyDocument /></el-icon>
      </el-button>
      <el-button size="small" text @click="regenerate">
        <el-icon><Refresh /></el-icon>
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { CopyDocument, Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { Message } from '@/types/chat'
import { parseMarkdown } from '@/utils/markdownParser'

const props = defineProps<{
  message: Message
}>()

const emit = defineEmits<{
  copyCode: [code: string]
}>()

// 解析Markdown内容
const parsedContent = computed(() => {
  return parseMarkdown(props.message.content)
})

// 格式化时间
function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 复制消息
function copyMessage() {
  navigator.clipboard.writeText(props.message.content)
  ElMessage.success('已复制到剪贴板')
}

// 重新生成
function regenerate() {
  // 实现重新生成逻辑
  console.log('重新生成消息')
}

// 复制代码块（从子组件触发）
function handleCopyCode(code: string) {
  emit('copyCode', code)
}
</script>

<style scoped>
.message-bubble {
  margin-bottom: 24px;
  max-width: 85%;
}

.message-bubble.user {
  margin-left: auto;
}

.message-header {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.message-info {
  margin-left: 12px;
}

.role {
  font-weight: bold;
  color: #303133;
  margin-right: 8px;
}

.time {
  font-size: 12px;
  color: #909399;
}

.message-content {
  background: white;
  padding: 16px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  position: relative;
  line-height: 1.6;
}

.user .message-content {
  background: #409eff;
  color: white;
}

.markdown-content {
  word-break: break-word;
}

.markdown-content :deep(pre) {
  margin: 16px 0;
  padding: 16px;
  background: #1e1e1e;
  border-radius: 8px;
  overflow-x: auto;
}

.markdown-content :deep(code) {
  font-family: 'Monaco', 'Consolas', monospace;
}

.markdown-content :deep(.math) {
  font-size: 1.1em;
  margin: 8px 0;
}

.markdown-content :deep(img.emoji) {
  height: 1.2em;
  vertical-align: middle;
}

.streaming-cursor {
  display: inline-block;
  animation: blink 1s infinite;
  color: #409eff;
  font-weight: bold;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

.message-actions {
  margin-top: 8px;
  display: flex;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s;
}

.message-bubble:hover .message-actions {
  opacity: 1;
}
</style>
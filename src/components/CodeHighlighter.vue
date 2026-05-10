<template>
  <div class="code-highlighter" :class="[themeClass, { 'foldable': isFoldable }]">
    <!-- 代码块头部 -->
    <div class="code-header" v-if="showHeader">
      <div class="header-left">
        <!-- 文件图标 -->
        <div class="file-icon" v-if="showFileIcon">
          <svg viewBox="0 0 24 24" width="16" height="16">
            <path :fill="getFileIconColor(language)" :d="getFileIcon(language)" />
          </svg>
        </div>
        
        <!-- 语言标签 -->
        <span class="language-label" :style="{ color: getLanguageColor(language) }">
          {{ getLanguageDisplayName(language) }}
        </span>
        
        <!-- 文件名 -->
        <span class="filename" v-if="filename">
          {{ filename }}
        </span>
        
        <!-- 代码统计 -->
        <div class="code-stats" v-if="showStats">
          <span class="stat-item">
            <el-icon><Document /></el-icon>
            {{ lines }} 行
          </span>
          <span class="stat-item" v-if="characterCount > 0">
            <el-icon><Edit /></el-icon>
            {{ characterCount }} 字符
          </span>
        </div>
      </div>
      
      <div class="header-right">
        <!-- 主题切换 -->
        <el-button
          v-if="showThemeToggle"
          size="small"
          text
          @click="toggleTheme"
          class="theme-toggle"
        >
          <el-icon v-if="theme === 'dark'"><Sunny /></el-icon>
          <el-icon v-else><Moon /></el-icon>
        </el-button>
        
        <!-- 代码操作按钮 -->
        <div class="code-actions">
          <!-- 折叠/展开按钮 -->
          <el-button
            v-if="isFoldable && lines > foldThreshold"
            size="small"
            text
            @click="toggleFold"
            class="fold-toggle"
          >
            <el-icon v-if="isFolded"><ArrowDown /></el-icon>
            <el-icon v-else><ArrowUp /></el-icon>
            {{ isFolded ? `展开 ${lines - visibleLines} 行` : '收起' }}
          </el-button>
          
          <!-- 复制按钮 -->
          <el-button
            v-if="showCopyButton"
            size="small"
            text
            @click="copyCode"
            :loading="copying"
            class="copy-button"
          >
            <el-icon v-if="!copying && !copied"><CopyDocument /></el-icon>
            <el-icon v-else-if="copied"><SuccessFilled /></el-icon>
            {{ copyButtonText }}
          </el-button>
          
          <!-- 下载按钮 -->
          <el-button
            v-if="showDownloadButton"
            size="small"
            text
            @click="downloadCode"
            class="download-button"
          >
            <el-icon><Download /></el-icon>
          </el-button>
          
          <!-- 运行按钮（仅支持部分语言） -->
          <el-button
            v-if="canExecute && showRunButton"
            size="small"
            text
            @click="executeCode"
            :loading="executing"
            :disabled="executing"
            class="run-button"
          >
            <el-icon><VideoPlay /></el-icon>
            运行
          </el-button>
          
          <!-- 更多操作菜单 -->
          <el-dropdown
            v-if="showMoreActions"
            trigger="click"
            @command="handleCommand"
            class="more-actions"
          >
            <el-button size="small" text>
              <el-icon><More /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="format">
                  <el-icon><MagicStick /></el-icon>
                  格式化代码
                </el-dropdown-item>
                <el-dropdown-item command="share">
                  <el-icon><Share /></el-icon>
                  分享代码
                </el-dropdown-item>
                <el-dropdown-item command="analyze" divided>
                  <el-icon><Search /></el-icon>
                  代码分析
                </el-dropdown-item>
                <el-dropdown-item command="test">
                  <el-icon><DataAnalysis /></el-icon>
                  生成测试用例
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </div>
    
    <!-- 代码内容区域 -->
    <div
      ref="codeContainer"
      class="code-container"
      :class="{ 'folded': isFolded }"
      :style="containerStyle"
    >
      <!-- 行号区域 -->
      <div
        v-if="showLineNumbers"
        class="line-numbers"
        :style="lineNumbersStyle"
        @mouseenter="showLineNumberHover = true"
        @mouseleave="showLineNumberHover = false"
      >
        <div
          v-for="n in visibleLines"
          :key="n"
          class="line-number"
          :class="{ 
            'highlighted': highlightedLines.includes(n),
            'active': activeLine === n,
            'error': errorLines.includes(n),
            'warning': warningLines.includes(n)
          }"
          @click="handleLineClick(n)"
          @mouseenter="handleLineHover(n)"
          @mouseleave="handleLineHover(null)"
        >
          {{ n }}
          <div
            v-if="lineMarkers[n]"
            class="line-marker"
            :class="lineMarkers[n].type"
            :title="lineMarkers[n].title"
          >
            {{ lineMarkers[n].icon }}
          </div>
        </div>
        
        <!-- 行号区域悬停提示 -->
        <div
          v-if="showLineNumberHover && lineHoverTip"
          class="line-hover-tip"
          :style="{ top: lineHoverTip.top + 'px' }"
        >
          {{ lineHoverTip.text }}
        </div>
      </div>
      
      <!-- 代码内容 -->
      <div
        class="code-content"
        :style="contentStyle"
        @scroll="handleScroll"
      >
        <pre ref="codePre"><code 
          ref="codeElement" 
          :class="[`language-${language}`, { 'hljs': !customHighlight }]"
        >{{ visibleCode }}</code></pre>
        
        <!-- 代码执行结果 -->
        <div
          v-if="executionResult"
          class="execution-result"
          :class="{ 'error': executionResult.type === 'error' }"
        >
          <div class="result-header">
            <el-icon>
              <component :is="executionResult.type === 'error' ? CircleCloseFilled : SuccessFilled" />
            </el-icon>
            <span>{{ executionResult.type === 'error' ? '执行错误' : '执行结果' }}</span>
            <el-button
              size="small"
              text
              @click="executionResult = null"
              class="close-result"
            >
              <el-icon><Close /></el-icon>
            </el-button>
          </div>
          <pre class="result-content">{{ executionResult.output }}</pre>
          <div
            v-if="executionResult.duration"
            class="result-footer"
          >
            执行时间: {{ executionResult.duration }}ms
          </div>
        </div>
        
        <!-- 代码注释/提示 -->
        <div
          v-for="(note, index) in codeNotes"
          :key="index"
          class="code-note"
          :style="{ top: note.line * lineHeight + 'px' }"
          :class="note.type"
        >
          <div class="note-content">
            {{ note.content }}
          </div>
        </div>
      </div>
      
      <!-- 滚动条 -->
      <div
        v-if="showScrollbar && contentHeight > containerHeight"
        class="scrollbar"
        @mousedown="startScrollbarDrag"
      >
        <div
          class="scrollbar-thumb"
          :style="scrollbarThumbStyle"
          @mousedown.stop
        ></div>
      </div>
    </div>
    
    <!-- 代码折叠提示 -->
    <div
      v-if="isFoldable && lines > foldThreshold && isFolded"
      class="fold-hint"
      @click="toggleFold"
    >
      <el-icon><ArrowDown /></el-icon>
      <span>已折叠 {{ lines - visibleLines }} 行代码，点击展开</span>
    </div>
    
    <!-- 底部状态栏 -->
    <div class="code-footer" v-if="showFooter">
      <div class="footer-left">
        <!-- 光标位置显示 -->
        <span
          v-if="cursorPosition"
          class="cursor-position"
        >
          Ln {{ cursorPosition.line }}, Col {{ cursorPosition.column }}
        </span>
        
        <!-- 选中文本信息 -->
        <span
          v-if="selectionInfo"
          class="selection-info"
        >
          已选中 {{ selectionInfo.lines }} 行, {{ selectionInfo.characters }} 字符
        </span>
      </div>
      
      <div class="footer-right">
        <!-- 编码格式 -->
        <span class="encoding">UTF-8</span>
        
        <!-- 行结束符 -->
        <span class="line-ending">LF</span>
        
        <!-- 缩进设置 -->
        <span class="indent">
          <el-dropdown @command="changeIndent">
            <span class="indent-display">
              缩进: {{ indentSize }} {{ indentType === 'space' ? '空格' : 'Tab' }}
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="2-space">2 空格</el-dropdown-item>
                <el-dropdown-item command="4-space">4 空格</el-dropdown-item>
                <el-dropdown-item command="tab">Tab 缩进</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </span>
      </div>
    </div>
    
    <!-- 代码格式化对话框 -->
    <el-dialog
      v-model="showFormatDialog"
      title="格式化代码"
      width="500px"
    >
      <div class="format-options">
        <el-form label-width="100px">
          <el-form-item label="缩进大小">
            <el-input-number
              v-model="formatOptions.indentSize"
              :min="1"
              :max="8"
            />
          </el-form-item>
          <el-form-item label="缩进类型">
            <el-radio-group v-model="formatOptions.indentType">
              <el-radio label="space">空格</el-radio>
              <el-radio label="tab">Tab</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="结尾分号">
            <el-switch v-model="formatOptions.semicolons" />
          </el-form-item>
          <el-form-item label="单引号">
            <el-switch v-model="formatOptions.singleQuotes" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showFormatDialog = false">取消</el-button>
          <el-button type="primary" @click="applyFormat">
            应用格式化
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {
  ref,
  computed,
  onMounted,
  onUnmounted,
  watch,
  nextTick
} from 'vue'
import {
  Document,
  Edit,
  Sunny,
  Moon,
  ArrowDown,
  ArrowUp,
  CopyDocument,
  SuccessFilled,
  Download,
  VideoPlay,
  More,
  MagicStick,
  Share,
  Search,
  DataAnalysis,
  CircleCloseFilled,
  Close
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import hljs from 'highlight.js'
import type { Language } from '@/utils/codeHighlighter'
import { codeHighlighter } from '@/utils/codeHighlighter'

// Props
interface Props {
  code: string
  language?: string
  filename?: string
  showLineNumbers?: boolean
  showCopyButton?: boolean
  showDownloadButton?: boolean
  showRunButton?: boolean
  showHeader?: boolean
  showFooter?: boolean
  showStats?: boolean
  showFileIcon?: boolean
  showThemeToggle?: boolean
  showMoreActions?: boolean
  theme?: 'light' | 'dark' | 'auto'
  foldThreshold?: number
  maxHeight?: string
  minHeight?: string
  lineHeight?: number
  highlightLines?: number[]
  errorLines?: number[]
  warningLines?: number[]
  lineMarkers?: Record<number, { type: string; icon: string; title: string }>
  codeNotes?: Array<{ line: number; type: string; content: string }>
  readOnly?: boolean
  canExecute?: boolean
  customHighlight?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  language: 'text',
  showLineNumbers: true,
  showCopyButton: true,
  showDownloadButton: false,
  showRunButton: true,
  showHeader: true,
  showFooter: false,
  showStats: true,
  showFileIcon: true,
  showThemeToggle: true,
  showMoreActions: true,
  theme: 'auto',
  foldThreshold: 20,
  maxHeight: '400px',
  minHeight: 'auto',
  lineHeight: 20,
  highlightLines: () => [],
  errorLines: () => [],
  warningLines: () => [],
  lineMarkers: () => ({}),
  codeNotes: () => [],
  readOnly: false,
  canExecute: false,
  customHighlight: false
})

// Emits
const emit = defineEmits<{
  copy: [code: string]
  download: [filename: string]
  run: [code: string, language: string]
  lineClick: [line: number]
  lineHover: [line: number | null]
  themeChange: [theme: string]
  format: [options: any]
}>()

// Refs
const codeContainer = ref<HTMLElement>()
const codeElement = ref<HTMLElement>()
const codePre = ref<HTMLElement>()
const copying = ref(false)
const copied = ref(false)
const copyingTimeout = ref<NodeJS.Timeout>()
const executing = ref(false)
const executionResult = ref<any>(null)
const isFolded = ref(false)
const showFormatDialog = ref(false)
const showLineNumberHover = ref(false)
const lineHoverTip = ref<{ top: number; text: string } | null>(null)
const cursorPosition = ref<{ line: number; column: number } | null>(null)
const selectionInfo = ref<{ lines: number; characters: number } | null>(null)
const scrollPosition = ref(0)
const contentHeight = ref(0)
const containerHeight = ref(0)
const scrollbarDragging = ref(false)

// 计算属性
const lines = computed(() => {
  return props.code.split('\n').length
})

const characterCount = computed(() => {
  return props.code.length
})

const visibleLines = computed(() => {
  if (isFolded.value && lines.value > props.foldThreshold) {
    return props.foldThreshold
  }
  return lines.value
})

const visibleCode = computed(() => {
  if (isFolded.value && lines.value > props.foldThreshold) {
    const linesArray = props.code.split('\n')
    return linesArray.slice(0, props.foldThreshold).join('\n') + '\n...'
  }
  return props.code
})

const isFoldable = computed(() => {
  return lines.value > props.foldThreshold
})

const themeClass = computed(() => {
  if (props.theme === 'auto') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return props.theme
})

const theme = computed(() => {
  if (props.theme === 'auto') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return props.theme
})

const containerStyle = computed(() => {
  const style: Record<string, string> = {}
  if (props.maxHeight !== 'auto') {
    style.maxHeight = props.maxHeight
  }
  if (props.minHeight !== 'auto') {
    style.minHeight = props.minHeight
  }
  return style
})

const lineNumbersStyle = computed(() => {
  return {
    height: `${visibleLines.value * props.lineHeight}px`
  }
})

const contentStyle = computed(() => {
  return {
    height: `${visibleLines.value * props.lineHeight}px`,
    lineHeight: `${props.lineHeight}px`
  }
})

const scrollbarThumbStyle = computed(() => {
  if (!codeContainer.value || !contentHeight.value || !containerHeight.value) {
    return {}
  }
  
  const thumbHeight = (containerHeight.value / contentHeight.value) * 100
  const thumbTop = (scrollPosition.value / contentHeight.value) * 100
  
  return {
    height: `${Math.max(thumbHeight, 10)}%`,
    top: `${thumbTop}%`
  }
})

const showScrollbar = computed(() => {
  return contentHeight.value > containerHeight.value
})

const copyButtonText = computed(() => {
  if (copying.value) return '复制中...'
  if (copied.value) return '已复制'
  return '复制'
})

const executableLanguages = ['javascript', 'typescript', 'python', 'java', 'cpp', 'csharp']

const canExecute = computed(() => {
  return props.canExecute && executableLanguages.includes(props.language)
})

// 格式化选项
const formatOptions = ref({
  indentSize: 2,
  indentType: 'space' as 'space' | 'tab',
  semicolons: true,
  singleQuotes: true
})

// 缩进设置
const indentSize = ref(2)
const indentType = ref<'space' | 'tab'>('space')

// 方法
const getLanguageDisplayName = (lang: string) => {
  return codeHighlighter.getLanguageDisplayName(lang)
}

const getLanguageColor = (lang: string) => {
  const colors: Record<string, string> = {
    javascript: '#f7df1e',
    typescript: '#3178c6',
    python: '#3776ab',
    java: '#007396',
    cpp: '#00599c',
    csharp: '#239120',
    html: '#e34c26',
    css: '#1572b6',
    vue: '#42b883',
    react: '#61dafb',
    nodejs: '#339933',
    go: '#00add8',
    rust: '#dea584',
    php: '#777bb4',
    ruby: '#cc342d',
    swift: '#fa7343',
    kotlin: '#7f52ff',
    sql: '#4479a1',
    json: '#292929',
    yaml: '#cb171e',
    markdown: '#083fa1'
  }
  return colors[lang] || '#666'
}

const getFileIcon = (lang: string) => {
  const icons: Record<string, string> = {
    javascript: 'M3 3h18v18H3V3m4.73 15.04c.4.85 1.19 1.55 2.54 1.55 1.5 0 2.53-.8 2.53-2.55v-5.78h-2.35v5.74c0 .86-.35 1.08-.9 1.08-.58 0-.82-.4-1.09-.86l-1.73.86m5.63-15.04h2.33v8.23h2.15v1.96h-2.15v1.97c0 1.39.35 2.25 1.32 2.25.31 0 .64-.05.91-.15v2.1c-.5.16-1.22.21-1.87.21-2.47 0-3.28-1.16-3.28-3.42v-2.16h-1.03v-1.96h1.03V6.29h2.35v5.74h2.15v1.96h-2.15v2.16c0 .86.2 1.22.7 1.22.31 0 .59-.1.86-.29l.36 1.96c-.46.26-1.08.4-1.8.4-1.39 0-2.43-.7-2.93-1.75-.36-.7-.56-1.56-.56-2.45V6.29h2.35V3.25z',
    typescript: 'M3 3h18v18H3V3m10.71 14.86c.5.98 1.51 1.73 3.09 1.73 1.6 0 2.8-.83 2.8-2.36 0-1.41-.81-2.04-2.25-2.66l-.42-.18c-.73-.31-1.04-.52-1.04-1.02 0-.41.31-.73.81-.73.48 0 .8.21 1.09.73l1.31-.87c-.55-.96-1.33-1.33-2.4-1.33-1.51 0-2.48.96-2.48 2.23 0 1.38.81 2.03 2.03 2.55l.42.18c.78.34 1.24.55 1.24 1.13 0 .48-.45.83-1.15.83-.83 0-1.31-.43-1.67-1.03l-1.38.8z',
    python: 'M19.14 7.5c.76.54 1.32 1.3 1.64 2.24.32.94.32 1.94.32 3.01v3.5c0 2.1-.5 3.5-2.5 3.5-1.5 0-2.5-1.5-2.5-3v-4c0-1.5-.5-2.5-1.5-2.5h-4c-1 0-1.5 1-1.5 2.5v4c0 1.5-1 3-2.5 3-2 0-2.5-1.4-2.5-3.5v-3.5c0-1.07 0-2.07.32-3.01.32-.94.88-1.7 1.64-2.24 1.5-1.06 3.5-1.5 5.5-1.5h4c2 0 4 .44 5.5 1.5zm-7.14 2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-6 8c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm12 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1z',
    html: 'M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z',
    vue: 'M24 1.61H14.06L12 5.16 9.94 1.61H0l12 20.78zM12 14.08L5.16 2.23h4.43L12 6.41l2.41-4.18h4.43z',
    default: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm4 18H6V4h7v5h5v11z'
  }
  return icons[lang] || icons.default
}

const getFileIconColor = (lang: string) => {
  return getLanguageColor(lang)
}

const copyCode = async () => {
  try {
    copying.value = true
    await navigator.clipboard.writeText(props.code)
    copied.value = true
    
    // 发送复制事件
    emit('copy', props.code)
    
    // 显示成功消息
    ElMessage.success('代码已复制到剪贴板')
    
    // 2秒后重置复制状态
    if (copyingTimeout.value) {
      clearTimeout(copyingTimeout.value)
    }
    copyingTimeout.value = setTimeout(() => {
      copied.value = false
      copying.value = false
    }, 2000)
  } catch (error) {
    ElMessage.error('复制失败')
    copying.value = false
  }
}

const downloadCode = () => {
  const blob = new Blob([props.code], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = props.filename || `code.${props.language}`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  
  // 发送下载事件
  emit('download', props.filename || `code.${props.language}`)
}

const executeCode = async () => {
  if (!canExecute.value) return
  
  executing.value = true
  executionResult.value = null
  
  try {
    // 这里应该调用后端的代码执行服务
    const response = await fetch('/api/code/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        code: props.code,
        language: props.language
      })
    })
    
    const result = await response.json()
    
    executionResult.value = {
      type: result.error ? 'error' : 'success',
      output: result.output || result.error,
      duration: result.duration
    }
    
    // 发送执行事件
    emit('run', props.code, props.language)
    
  } catch (error) {
    executionResult.value = {
      type: 'error',
      output: '执行失败: ' + error,
      duration: 0
    }
  } finally {
    executing.value = false
  }
}

const toggleFold = () => {
  if (isFoldable.value) {
    isFolded.value = !isFolded.value
  }
}

const toggleTheme = () => {
  const newTheme = theme.value === 'dark' ? 'light' : 'dark'
  emit('themeChange', newTheme)
}

const handleLineClick = (line: number) => {
  emit('lineClick', line)
  
  // 如果该行有错误或警告，显示详细信息
  if (props.errorLines.includes(line)) {
    const errorNote = props.codeNotes.find(note => note.line === line && note.type === 'error')
    if (errorNote) {
      ElMessageBox.alert(errorNote.content, '错误信息', {
        confirmButtonText: '确定'
      })
    }
  }
}

const handleLineHover = (line: number | null) => {
  emit('lineHover', line)
  
  if (line && codeContainer.value) {
    const note = props.codeNotes.find(n => n.line === line)
    if (note) {
      lineHoverTip.value = {
        top: (line - 1) * props.lineHeight + props.lineHeight / 2,
        text: note.content
      }
    }
  } else {
    lineHoverTip.value = null
  }
}

const handleCommand = (command: string) => {
  switch (command) {
    case 'format':
      showFormatDialog.value = true
      break
    case 'share':
      shareCode()
      break
    case 'analyze':
      analyzeCode()
      break
    case 'test':
      generateTests()
      break
  }
}

const shareCode = () => {
  // 实现分享逻辑
  ElMessage.info('分享功能开发中...')
}

const analyzeCode = async () => {
  try {
    // 调用代码分析API
    const response = await fetch('/api/code/analyze', {
      method: 'POST',
      body: JSON.stringify({
        code: props.code,
        language: props.language
      })
    })
    
    const analysis = await response.json()
    
    ElMessageBox.alert(
      `代码分析结果:
      复杂度: ${analysis.complexity}
      代码行数: ${analysis.lines}
      问题数量: ${analysis.issues.length}
      建议: ${analysis.suggestions.join('\n')}`,
      '代码分析'
    )
  } catch (error) {
    ElMessage.error('分析失败')
  }
}

const generateTests = async () => {
  try {
    // 调用测试生成API
    const response = await fetch('/api/code/generate-tests', {
      method: 'POST',
      body: JSON.stringify({
        code: props.code,
        language: props.language
      })
    })
    
    const tests = await response.json()
    
    ElMessageBox.alert(
      tests.code,
      '生成的测试用例'
    )
  } catch (error) {
    ElMessage.error('生成测试失败')
  }
}

const applyFormat = () => {
  // 这里应该调用格式化工具
  const formattedCode = formatCode(props.code, formatOptions.value)
  emit('format', formatOptions.value)
  showFormatDialog.value = false
  
  ElMessage.success('代码已格式化')
}

const formatCode = (code: string, options: any) => {
  // 简单的格式化逻辑，实际应该使用专业的格式化工具
  let formatted = code
  
  // 处理缩进
  if (options.indentType === 'space') {
    const spaces = ' '.repeat(options.indentSize)
    formatted = formatted.replace(/\t/g, spaces)
  }
  
  // 处理分号
  if (!options.semicolons) {
    // 移除行尾分号
    formatted = formatted.replace(/;\s*$/gm, '')
  }
  
  // 处理引号
  if (options.singleQuotes) {
    formatted = formatted.replace(/"/g, "'")
  }
  
  return formatted
}

const handleScroll = () => {
  if (codeContainer.value) {
    scrollPosition.value = codeContainer.value.scrollTop
  }
}

const startScrollbarDrag = (e: MouseEvent) => {
  scrollbarDragging.value = true
  const startY = e.clientY
  const startScrollTop = scrollPosition.value
  
  const handleMouseMove = (moveEvent: MouseEvent) => {
    if (!scrollbarDragging.value || !codeContainer.value) return
    
    const deltaY = moveEvent.clientY - startY
    const maxScroll = contentHeight.value - containerHeight.value
    const newScrollTop = Math.max(0, Math.min(maxScroll, startScrollTop + deltaY))
    
    codeContainer.value.scrollTop = newScrollTop
    scrollPosition.value = newScrollTop
  }
  
  const handleMouseUp = () => {
    scrollbarDragging.value = false
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
  }
  
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

const changeIndent = (command: string) => {
  switch (command) {
    case '2-space':
      indentSize.value = 2
      indentType.value = 'space'
      break
    case '4-space':
      indentSize.value = 4
      indentType.value = 'space'
      break
    case 'tab':
      indentSize.value = 1
      indentType.value = 'tab'
      break
  }
}

const updateSelectionInfo = () => {
  const selection = window.getSelection()
  if (selection && selection.toString()) {
    const selectedText = selection.toString()
    const lines = selectedText.split('\n').length
    const characters = selectedText.length
    
    selectionInfo.value = { lines, characters }
  } else {
    selectionInfo.value = null
  }
}

const updateCursorPosition = () => {
  if (!codeElement.value) return
  
  // 获取光标位置
  // 这里需要处理文本区域的光标位置计算
  // 简化实现，实际需要更复杂的计算
  cursorPosition.value = { line: 1, column: 1 }
}

// 生命周期
onMounted(() => {
  // 初始化代码高亮
  if (!props.customHighlight && codeElement.value) {
    codeHighlighter.highlightElement(codeElement.value, props.language)
  }
  
  // 计算容器高度
  nextTick(() => {
    if (codeContainer.value) {
      containerHeight.value = codeContainer.value.clientHeight
      contentHeight.value = visibleLines.value * props.lineHeight
    }
  })
  
  // 监听窗口大小变化
  window.addEventListener('resize', updateDimensions)
  
  // 监听选择变化
  document.addEventListener('selectionchange', updateSelectionInfo)
  
  // 监听键盘事件（用于光标位置）
  document.addEventListener('keyup', updateCursorPosition)
  document.addEventListener('mouseup', updateCursorPosition)
})

onUnmounted(() => {
  if (copyingTimeout.value) {
    clearTimeout(copyingTimeout.value)
  }
  
  window.removeEventListener('resize', updateDimensions)
  document.removeEventListener('selectionchange', updateSelectionInfo)
  document.removeEventListener('keyup', updateCursorPosition)
  document.removeEventListener('mouseup', updateCursorPosition)
})

const updateDimensions = () => {
  nextTick(() => {
    if (codeContainer.value) {
      containerHeight.value = codeContainer.value.clientHeight
      contentHeight.value = visibleLines.value * props.lineHeight
    }
  })
}

// 监听属性变化
watch(() => props.code, () => {
  nextTick(() => {
    if (!props.customHighlight && codeElement.value) {
      codeHighlighter.highlightElement(codeElement.value, props.language)
    }
    updateDimensions()
  })
})

watch(() => props.language, () => {
  nextTick(() => {
    if (!props.customHighlight && codeElement.value) {
      codeHighlighter.highlightElement(codeElement.value, props.language)
    }
  })
})

// 暴露的方法
defineExpose({
  copyCode,
  downloadCode,
  executeCode,
  toggleFold,
  toggleTheme,
  formatCode: applyFormat
})
</script>

<style scoped>
.code-highlighter {
  border-radius: 8px;
  overflow: hidden;
  background: var(--bg-color, #f6f8fa);
  border: 1px solid var(--border-color, #e1e4e8);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  transition: all 0.3s ease;
}

.code-highlighter.light {
  --bg-color: #f6f8fa;
}
</style>
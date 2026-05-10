<template>
  <div class="login-container">
    <!-- 背景装饰元素 -->
    <div class="decoration-circle circle-1"></div>
    <div class="decoration-circle circle-2"></div>
    <div class="decoration-circle circle-3"></div>
    
    <!-- 主登录卡片 -->
    <div class="login-card">
      <!-- 左侧欢迎区域 -->
      <div class="welcome-section">
        <div class="logo">
          <svg viewBox="0 0 24 24" width="40" height="40">
            <path fill="#4F46E5" d="M12,4L4,8V16L12,20L20,16V8L12,4Z" />
            <path fill="#818CF8" d="M12,12L8,10V14L12,16L16,14V10L12,12Z" />
          </svg>
          <h2>Vue3 System</h2>
        </div>
        <div class="welcome-content">
          <h1>欢迎回来</h1>
          <p>请登录您的账户以继续使用我们的服务。如果您没有账户，可以联系管理员注册。</p>
        </div>
        <div class="features">
          <div class="feature">
            <span class="feature-icon">✓</span>
            <span>安全可靠的身份验证</span>
          </div>
          <div class="feature">
            <span class="feature-icon">✓</span>
            <span>响应式设计，多端适配</span>
          </div>
          <div class="feature">
            <span class="feature-icon">✓</span>
            <span>实时表单验证</span>
          </div>
        </div>
      </div>
      
      <!-- 右侧登录表单 -->
      <div class="login-form-section">
        <div class="form-header">
          <h2>账户登录</h2>
          <p>请输入您的凭证以登录系统</p>
        </div>
        
        <form @submit.prevent="handleSubmit" class="login-form">
          <!-- 用户名/邮箱输入 -->
          <div class="form-group">
            <label for="username">用户名或邮箱</label>
            <div class="input-with-icon">
              <span class="input-icon">
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <path fill="currentColor" d="M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z" />
                </svg>
              </span>
              <input
                id="username"
                v-model="formData.username"
                type="text"
                placeholder="请输入用户名或邮箱"
                :class="{'has-error': errors.username}"
                @blur="validateField('username')"
              />
            </div>
            <div v-if="errors.username" class="error-message">{{ errors.username }}</div>
          </div>
          
          <!-- 密码输入 -->
          <div class="form-group">
            <label for="password">密码</label>
            <div class="input-with-icon">
              <span class="input-icon">
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <path fill="currentColor" d="M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z" />
                </svg>
              </span>
              <input
                id="password"
                v-model="formData.password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="请输入密码"
                :class="{'has-error': errors.password}"
                @blur="validateField('password')"
              />
              <button
                type="button"
                class="password-toggle"
                @click="togglePasswordVisibility"
              >
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <path v-if="showPassword" fill="currentColor" d="M11.83,9L15,12.16C15,12.11 15,12.05 15,12A3,3 0 0,0 12,9C11.94,9 11.89,9 11.83,9M7.53,9.8L9.08,11.35C9.03,11.56 9,11.77 9,12A3,3 0 0,0 12,15C12.22,15 12.44,14.97 12.65,14.92L14.2,16.47C13.53,16.8 12.79,17 12,17A5,5 0 0,1 7,12C7,11.21 7.2,10.47 7.53,9.8M2,4.27L4.28,6.55L4.73,7C3.08,8.3 1.78,10 1,12C2.73,16.39 7,19.5 12,19.5C13.55,19.5 15.03,19.2 16.38,18.66L16.81,19.08L19.73,22L21,20.73L3.27,3M12,7A5,5 0 0,1 17,12C17,12.64 16.87,13.26 16.64,13.82L19.57,16.75C21.07,15.5 22.27,13.86 23,12C21.27,7.61 17,4.5 12,4.5C10.6,4.5 9.26,4.75 8,5.2L10.17,7.35C10.74,7.13 11.35,7 12,7Z" />
                  <path v-else fill="currentColor" d="M12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9M12,4.5C17,4.5 21.27,7.61 23,12C21.27,16.39 17,19.5 12,19.5C7,19.5 2.73,16.39 1,12C2.73,7.61 7,4.5 12,4.5M3.18,12C4.83,15.36 8.24,17.5 12,17.5C15.76,17.5 19.17,15.36 20.82,12C19.17,8.64 15.76,6.5 12,6.5C8.24,6.5 4.83,8.64 3.18,12Z" />
                </svg>
              </button>
            </div>
            <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
          </div>
          
          <!-- 记住我和忘记密码 -->
          <div class="form-options">
            <label class="remember-me">
              <input type="checkbox" v-model="formData.rememberMe" />
              <span>记住我</span>
            </label>
            <a href="#" class="forgot-password" @click.prevent="showForgotPassword = true">忘记密码？</a>
          </div>
          
          <!-- 提交按钮 -->
          <button
            type="submit"
            class="submit-button"
            :disabled="isSubmitting"
            :class="{'loading': isSubmitting}"
          >
            <span v-if="!isSubmitting">登录</span>
            <span v-else class="loading-spinner"></span>
          </button>
          
          <!-- 其他登录方式 -->
          <div class="divider">
            <span>或使用其他方式登录</span>
          </div>
          
          <div class="social-login">
            <button type="button" class="social-button google">
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path fill="currentColor" d="M21.35,11.1H12.18V13.83H18.69C18.36,17.64 15.19,19.27 12.19,19.27C8.36,19.27 5,16.25 5,12C5,7.9 8.2,4.73 12.2,4.73C15.29,4.73 17.1,6.7 17.1,6.7L19,4.72C19,4.72 16.56,2 12.1,2C6.42,2 2.03,6.8 2.03,12C2.03,17.05 6.16,22 12.25,22C17.6,22 21.5,18.33 21.5,12.91C21.5,11.76 21.35,11.1 21.35,11.1V11.1Z" />
              </svg>
              <span>Google</span>
            </button>
            <button type="button" class="social-button github">
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path fill="currentColor" d="M12,2A10,10 0 0,0 2,12C2,16.42 4.87,20.17 8.84,21.5C9.34,21.58 9.5,21.27 9.5,21C9.5,20.77 9.5,20.14 9.5,19.31C6.73,19.91 6.14,17.97 6.14,17.97C5.68,16.81 5.03,16.5 5.03,16.5C4.12,15.88 5.1,15.9 5.1,15.9C6.1,15.97 6.63,16.93 6.63,16.93C7.5,18.45 8.97,18 9.54,17.76C9.63,17.11 9.89,16.67 10.17,16.42C7.95,16.17 5.62,15.31 5.62,11.5C5.62,10.39 6,9.5 6.65,8.79C6.55,8.54 6.2,7.5 6.75,6.15C6.75,6.15 7.59,5.88 9.5,7.17C10.29,6.95 11.15,6.84 12,6.84C12.85,6.84 13.71,6.95 14.5,7.17C16.41,5.88 17.25,6.15 17.25,6.15C17.8,7.5 17.45,8.54 17.35,8.79C18,9.5 18.38,10.39 18.38,11.5C18.38,15.32 16.04,16.16 13.81,16.41C14.17,16.72 14.5,17.33 14.5,18.26C14.5,19.6 14.5,20.68 14.5,21C14.5,21.27 14.66,21.59 15.17,21.5C19.14,20.16 22,16.42 22,12A10,10 0 0,0 12,2Z" />
              </svg>
              <span>GitHub</span>
            </button>
          </div>
          
          <!-- 注册提示 -->
          <div class="register-prompt">
            <span>还没有账户？</span>
            <a href="#" @click.prevent="showRegister = true">立即注册</a>
          </div>
        </form>
      </div>
    </div>
    
    <!-- 忘记密码弹窗 -->
    <div v-if="showForgotPassword" class="modal-overlay" @click.self="showForgotPassword = false">
      <div class="modal">
        <div class="modal-header">
          <h3>重置密码</h3>
          <button class="close-modal" @click="showForgotPassword = false">×</button>
        </div>
        <div class="modal-content">
          <p>请输入您的注册邮箱，我们将向您发送重置密码的链接。</p>
          <div class="form-group">
            <input type="email" placeholder="请输入邮箱地址" v-model="resetEmail" />
          </div>
        </div>
        <div class="modal-footer">
          <button class="secondary-button" @click="showForgotPassword = false">取消</button>
          <button class="primary-button" @click="handleResetPassword">发送重置链接</button>
        </div>
      </div>
    </div>
    
    <!-- 注册弹窗 -->
    <div v-if="showRegister" class="modal-overlay" @click.self="showRegister = false">
      <div class="modal">
        <div class="modal-header">
          <h3>创建新账户</h3>
          <button class="close-modal" @click="showRegister = false">×</button>
        </div>
        <div class="modal-content">
          <p>注册功能正在开发中，敬请期待！</p>
        </div>
        <div class="modal-footer">
          <button class="primary-button" @click="showRegister = false">确认</button>
        </div>
      </div>
    </div>
    
    <!-- 登录成功提示 -->
    <div v-if="loginSuccess" class="success-toast">
      <span>登录成功！正在跳转...</span>
    </div>
  </div>
</template>

<script setup name="Login" lang>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router';
const router = useRouter();

// 表单数据
const formData = reactive({
  username: '',
  password: '',
  rememberMe: false
})

// 表单错误信息
const errors = reactive({
  username: '',
  password: ''
})

// UI状态
const showPassword = ref(false)
const isSubmitting = ref(false)
const loginSuccess = ref(false)
const showForgotPassword = ref(false)
const showRegister = ref(false)
const resetEmail = ref('')

// 验证规则
const validationRules = {
  username: (value) => {
    if (!value) return '用户名或邮箱不能为空'
    if (value.length < 3) return '用户名至少3个字符'
    if (!/^[a-zA-Z0-9@._-]+$/.test(value)) return '用户名只能包含字母、数字和@._-'
    return ''
  },
  password: (value) => {
    if (!value) return '密码不能为空'
    if (value.length < 6) return '密码至少6个字符'
    return ''
  }
}

// 验证单个字段
const validateField = (fieldName) => {
  const rule = validationRules[fieldName]
  if (rule) {
    errors[fieldName] = rule(formData[fieldName])
  }
}

// 验证整个表单
const validateForm = () => {
  validateField('username')
  validateField('password')
  
  return !errors.username && !errors.password
}

// 切换密码可见性
const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value
}

// 模拟登录API调用
const mockLoginAPI = (credentials) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // 模拟成功登录（实际开发中这里应该调用真实API）
      if (credentials.username && credentials.password) {
        resolve({ success: true, token: 'mock-jwt-token-12345' })
      } else {
        resolve({ success: false, error: '登录失败，请检查凭证' })
      }
    }, 1500)
  })
}

// 处理表单提交
const handleSubmit = async () => {
  // 验证表单
  if (!validateForm()) {
    return
  }
  
  // 设置提交状态
  isSubmitting.value = true
  
  try {
    // 调用模拟登录API
    const result = await mockLoginAPI({
      username: formData.username,
      password: formData.password
    })
    
    if (result.success) {
      // 模拟登录成功
      console.log('登录成功，token:', result.token)
      router.replace('/chat');
      
      // 如果勾选了记住我，保存到localStorage
      if (formData.rememberMe) {
        localStorage.setItem('auth_token', result.token)
        localStorage.setItem('username', formData.username)
      } else {
        // 否则保存到sessionStorage
        sessionStorage.setItem('auth_token', result.token)
        sessionStorage.setItem('username', formData.username)
      }
      
      // 显示成功提示
      loginSuccess.value = true
      
      // 模拟跳转
      setTimeout(() => {
        // 在实际应用中，这里应该是路由跳转
        alert(`登录成功！欢迎 ${formData.username}`)
        loginSuccess.value = false
        isSubmitting.value = false
      }, 2000)
    } else {
      // 模拟登录失败
      errors.password = result.error || '登录失败，请检查用户名和密码'
      isSubmitting.value = false
    }
  } catch (error) {
    console.error('登录错误:', error)
    errors.password = '网络错误，请稍后重试'
    isSubmitting.value = false
  }
}

// 处理重置密码
const handleResetPassword = () => {
  if (!resetEmail.value) {
    alert('请输入邮箱地址')
    return
  }
  
  alert(`重置密码链接已发送到 ${resetEmail.value}`)
  showForgotPassword.value = false
  resetEmail.value = ''
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.decoration-circle {
  position: absolute;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(79, 70, 229, 0.1) 0%, rgba(129, 140, 248, 0.1) 100%);
  z-index: 0;
}

.circle-1 {
  width: 300px;
  height: 300px;
  top: -150px;
  right: -150px;
}

.circle-2 {
  width: 200px;
  height: 200px;
  bottom: -100px;
  left: -100px;
}

.circle-3 {
  width: 150px;
  height: 150px;
  bottom: 20%;
  right: 10%;
}

.login-card {
  display: flex;
  max-width: 1000px;
  width: 100%;
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  z-index: 1;
  min-height: 600px;
}

.welcome-section {
  flex: 1;
  background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%);
  color: white;
  padding: 50px 40px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 40px;
}

.logo h2 {
  font-size: 22px;
  font-weight: 600;
}

.welcome-content h1 {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 20px;
  line-height: 1.2;
}

.welcome-content p {
  font-size: 16px;
  line-height: 1.6;
  opacity: 0.9;
  margin-bottom: 40px;
}

.features {
  margin-top: auto;
}

.feature {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  font-size: 15px;
}

.feature-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  margin-right: 12px;
  font-weight: bold;
}

.login-form-section {
  flex: 1;
  padding: 50px 40px;
  display: flex;
  flex-direction: column;
}

.form-header {
  margin-bottom: 40px;
}

.form-header h2 {
  font-size: 28px;
  font-weight: 700;
  color: #1F2937;
  margin-bottom: 8px;
}

.form-header p {
  color: #6B7280;
  font-size: 16px;
}

.login-form {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.form-group {
  margin-bottom: 24px;
}

.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 8px;
}

.input-with-icon {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 16px;
  color: #9CA3AF;
  display: flex;
  align-items: center;
  justify-content: center;
}

.input-with-icon input {
  width: 100%;
  padding: 14px 14px 14px 44px;
  border: 2px solid #E5E7EB;
  border-radius: 10px;
  font-size: 16px;
  transition: all 0.3s;
  outline: none;
}

.input-with-icon input:focus {
  border-color: #4F46E5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.input-with-icon input.has-error {
  border-color: #EF4444;
}

.password-toggle {
  position: absolute;
  right: 16px;
  background: none;
  border: none;
  color: #9CA3AF;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  transition: color 0.3s;
}

.password-toggle:hover {
  color: #4F46E5;
}

.error-message {
  color: #EF4444;
  font-size: 14px;
  margin-top: 6px;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.remember-me {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-size: 14px;
  color: #4B5563;
}

.remember-me input {
  margin-right: 8px;
  width: 16px;
  height: 16px;
  accent-color: #4F46E5;
}

.forgot-password {
  color: #4F46E5;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: color 0.3s;
}

.forgot-password:hover {
  color: #3730A3;
  text-decoration: underline;
}

.submit-button {
  background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%);
  color: white;
  border: none;
  border-radius: 10px;
  padding: 16px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 30px;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 52px;
}

.submit-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(79, 70, 229, 0.3);
}

.submit-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.submit-button.loading {
  background: linear-gradient(135deg, #6B7280 0%, #9CA3AF 100%);
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.divider {
  display: flex;
  align-items: center;
  margin-bottom: 30px;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #E5E7EB;
}

.divider span {
  padding: 0 16px;
  color: #6B7280;
  font-size: 14px;
}

.social-login {
  display: flex;
  gap: 16px;
  margin-bottom: 30px;
}

.social-button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px;
  border: 2px solid #E5E7EB;
  border-radius: 10px;
  background: white;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.social-button.google:hover {
  border-color: #DB4437;
  background: rgba(219, 68, 55, 0.05);
}

.social-button.github:hover {
  border-color: #333;
  background: rgba(51, 51, 51, 0.05);
}

.register-prompt {
  text-align: center;
  margin-top: auto;
  color: #6B7280;
  font-size: 15px;
}

.register-prompt a {
  color: #4F46E5;
  font-weight: 600;
  text-decoration: none;
  margin-left: 6px;
  transition: color 0.3s;
}

.register-prompt a:hover {
  color: #3730A3;
  text-decoration: underline;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal {
  background: white;
  border-radius: 16px;
  width: 100%;
  max-width: 500px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #E5E7EB;
}

.modal-header h3 {
  font-size: 20px;
  font-weight: 700;
  color: #1F2937;
}

.close-modal {
  background: none;
  border: none;
  font-size: 28px;
  color: #6B7280;
  cursor: pointer;
  line-height: 1;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background 0.3s;
}

.close-modal:hover {
  background: #F3F4F6;
}

.modal-content {
  padding: 24px;
}

.modal-content p {
  color: #6B7280;
  margin-bottom: 20px;
  line-height: 1.6;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 24px;
  border-top: 1px solid #E5E7EB;
}

.primary-button {
  background: #4F46E5;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.3s;
}

.primary-button:hover {
  background: #4338CA;
}

.secondary-button {
  background: #F3F4F6;
  color: #374151;
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.3s;
}

.secondary-button:hover {
  background: #E5E7EB;
}

.success-toast {
  position: fixed;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  background: #10B981;
  color: white;
  padding: 16px 24px;
  border-radius: 10px;
  box-shadow: 0 10px 25px rgba(16, 185, 129, 0.3);
  z-index: 1001;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from { transform: translate(-50%, 100%); opacity: 0; }
  to { transform: translate(-50%, 0); opacity: 1; }
}

/* 响应式设计 */
@media (max-width: 900px) {
  .login-card {
    flex-direction: column;
    max-width: 500px;
  }
  
  .welcome-section {
    padding: 40px 30px;
  }
  
  .login-form-section {
    padding: 40px 30px;
  }
  
  .social-login {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .login-card {
    border-radius: 16px;
  }
  
  .welcome-section,
  .login-form-section {
    padding: 30px 20px;
  }
  
  .welcome-content h1 {
    font-size: 26px;
  }
  
  .form-header h2 {
    font-size: 24px;
  }
  
  .form-options {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .modal {
    max-width: 100%;
  }
}
</style>
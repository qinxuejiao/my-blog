<template>
  <div class="h-full flex flex-col text-#fff justify-center">
    <div class="h-50px leading-50px text-20px text-center px-20px">
      {{ `对话标题` }}
    </div>
    <main class="overflow-hidden flex-1">
      对话列表
      <ChatMessage />
    </main>
    
    <footer>
      <div class="text-center text-green-500">内容由AI生成，仅供参考</div>
    </footer>
  </div>
</template>

<script setup name="ChatMessage" lang="ts">
  
</script>
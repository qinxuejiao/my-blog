<script setup lang="ts">
// import { RouterView } from 'vue-router'
import Sider from './sider/index.vue'
</script>

<template>
  <div class="h-full dark:bg-gray-800 transition-all">
    <div class="z-40 transition flex h-full">
      <Sider />
      <div class="h-full">
        <RouterView v-slot="{ Component, route }">
          <component :is="Component" :key="route.fullPath" />
        </RouterView>
      </div>
    </div>
  </div>
</template>
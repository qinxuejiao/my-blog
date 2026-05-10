<script setup lang="ts">
import TheWelcome from '../components/TheWelcome.vue'
import Aside from '@/components/aside/index.vue'
import Header from '@/components/header/index.vue'
import Container from '@/components/container/index.vue'
</script>

<template>
  <main class="h-full">
    <!-- <TheWelcome /> -->
    <div class="h-full">
      <el-container class="h-full">
        <el-aside width="200px">
          <Aside />
        </el-aside>
        <el-container>
          <el-header>
            <Header />
          </el-header>
          <el-main>
            <Container />
          </el-main>
        </el-container>
      </el-container>
    </div>
  </main>
</template>

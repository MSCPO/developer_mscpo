<script setup lang="ts">
import { useServerManage } from "@/composables/useServerManage";

definePageMeta({
  layout: "default",
  ssr: false,
});

const { loading, server, activeTab, updateOnlineStatus, deleteServer } =
  await useServerManage();
</script>

<template>
  <div class="container max-w-7xl py-6 space-y-6">
    <div v-if="loading" class="flex justify-center py-20">
      <div
        class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"
      ></div>
    </div>

    <div v-else-if="server">
      <!-- 顶部 -->
      <ServerHeader :server="server" @refresh="updateOnlineStatus" />

      <!-- Tabs -->
      <Tabs v-model="activeTab" class="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">概览</TabsTrigger>
          <TabsTrigger value="danger">危险设置</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <ServerOverviewTab :server="server" />
        </TabsContent>

        <TabsContent value="danger">
          <ServerDangerTab :server="server" @delete="deleteServer" />
        </TabsContent>
      </Tabs>
    </div>
  </div>
</template>

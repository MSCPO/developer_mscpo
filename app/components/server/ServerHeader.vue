<script setup lang="ts">
import { Server, Users, RefreshCw } from "lucide-vue-next";

defineProps<{ server: any }>();
defineEmits(["refresh"]);
</script>

<template>
  <Card>
    <CardContent class="p-6 flex justify-between items-center">
      <div class="flex items-center gap-4">
        <div
          class="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center"
        >
          <Server class="h-8 w-8 text-primary" />
        </div>

        <div>
          <h1 class="text-xl font-bold">{{ server.name }}</h1>
          <div class="text-sm text-muted-foreground">
            {{ server.ip_address }}:{{ server.port }}
          </div>
          <div v-if="server.online_status" class="text-sm mt-1">
            <Users class="inline h-4 w-4 mr-1" />
            在线
          </div>
        </div>
      </div>

      <Button @click="$emit('refresh')">
        <RefreshCw class="h-4 w-4 mr-2" />
        刷新状态
      </Button>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { Trash2 } from "lucide-vue-next";

defineProps<{ server: any }>();
defineEmits(["delete"]);
</script>

<template>
  <Card class="border-destructive">
    <CardHeader>
      <CardTitle class="text-destructive"> 危险设置 </CardTitle>
    </CardHeader>

    <CardContent>
      <div class="flex justify-between items-center">
        <div>
          <p class="font-medium">删除服务器</p>
          <p class="text-sm text-muted-foreground">删除后无法恢复</p>
        </div>

        <Button variant="destructive" @click="$emit('delete')">
          <Trash2 class="h-4 w-4 mr-2" />
          删除
        </Button>
      </div>
    </CardContent>
  </Card>
</template>

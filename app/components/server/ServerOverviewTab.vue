<script setup lang="ts">
import { CheckCircle, Clock, XCircle } from "lucide-vue-next";

defineProps<{ server: any }>();
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>审核状态</CardTitle>
    </CardHeader>

    <CardContent>
      <div class="flex items-center gap-3">
        <component
          :is="
            {
              approved: CheckCircle,
              pending: Clock,
              rejected: XCircle,
            }[server.status]
          "
          class="h-6 w-6"
        />

        <span class="font-medium">
          {{
            {
              approved: "已通过审核",
              pending: "审核中",
              rejected: "未通过",
            }[server.status]
          }}
        </span>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { RefreshCcw } from "lucide-vue-next";

const supabase = useSupabaseClient();

const is_loading = ref(true);
const is_refreshing = ref(false);

const licenses = ref<any[]>([]);

const GetLicenses = async () => {
  try {
    is_refreshing.value = true;
    const { data, error } = await supabase
      .from("licenses")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    licenses.value = data || [];
  } catch (error) {
    console.error("获取协议失败:", error);
  } finally {
    is_loading.value = false;
    is_refreshing.value = false;
  }
};

// 初始化时获取数据
onMounted(() => {
  GetLicenses();
});
</script>

<template>
  <Card>
    <CardHeader
      class="flex flex-row items-center justify-between space-y-0 pb-2"
    >
      <div>
        <CardTitle>协议</CardTitle>
        <CardDescription> 平台提供服务时与用户达成的协定 </CardDescription>
      </div>
      <Button
        variant="outline"
        size="icon"
        aria-label="refresh_l"
        @click="GetLicenses"
        :disabled="is_refreshing"
      >
        <RefreshCcw
          class="h-4 w-4"
          :class="{ 'animate-spin': is_refreshing }"
        />
      </Button>
    </CardHeader>
    <CardContent>
      <!-- 加载状态 -->
      <div v-if="is_loading" class="flex justify-center items-center py-8">
        <Spinner class="size-6" />
      </div>

      <!-- 内容区域 -->
      <div v-else>
        <Accordion type="single" collapsible class="w-full">
          <AccordionItem
            v-for="license in licenses"
            :key="license.id"
            :value="license.id"
          >
            <AccordionTrigger>
              <span>
                {{ license.title }}
                <Badge v-if="license.must" variant="destructive"> 重要 </Badge>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <div class="prose prose-sm max-w-none bg-muted/30 p-4 rounded-lg">
                <MDC :value="license.content" />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <!-- 空状态 -->
        <div
          v-if="licenses.length === 0"
          class="text-center py-8 text-muted-foreground"
        >
          <div class="flex flex-col items-center gap-2">
            <p>暂无协议数据</p>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
</template>

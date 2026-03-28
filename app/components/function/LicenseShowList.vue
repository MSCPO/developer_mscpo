<script setup lang="ts">
import { BookOpenText, RefreshCcw, ShieldCheck } from "lucide-vue-next";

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
  <Card class="glass-panel overflow-hidden border-0 shadow-none">
    <CardHeader class="gap-5 border-b border-border/60 pb-6">
      <div
        class="flex flex-col gap-4 md:flex-row md:items-start md:justify-between"
      >
        <div class="space-y-3">
          <Badge variant="outline" class="w-fit rounded-full px-3 py-1">
            <ShieldCheck class="size-3.5" />
            Platform Rules
          </Badge>
          <div class="space-y-2">
            <CardTitle class="text-2xl font-semibold tracking-tight">
              平台协议中心
            </CardTitle>
            <CardDescription class="max-w-2xl text-sm leading-6">
              集中展示 MSCPO 在提供服务时与用户达成的协议、约束和平台承诺。
            </CardDescription>
          </div>
        </div>
        <Button
          variant="outline"
          class="rounded-full"
          aria-label="refresh_l"
          @click="GetLicenses"
          :disabled="is_refreshing"
        >
          <RefreshCcw
            class="h-4 w-4"
            :class="{ 'animate-spin': is_refreshing }"
          />
          刷新内容
        </Button>
      </div>
      <div class="grid gap-3 md:grid-cols-3">
        <div class="rounded-2xl border border-border/60 bg-background/65 p-4">
          <p class="text-sm text-muted-foreground">协议数量</p>
          <p class="mt-2 text-3xl font-semibold">{{ licenses.length }}</p>
        </div>
        <div class="rounded-2xl border border-border/60 bg-background/65 p-4">
          <p class="text-sm text-muted-foreground">重点协议</p>
          <p class="mt-2 text-3xl font-semibold">
            {{ licenses.filter((item) => item.must).length }}
          </p>
        </div>
        <div class="rounded-2xl border border-border/60 bg-background/65 p-4">
          <p class="text-sm text-muted-foreground">更新方式</p>
          <p class="mt-2 text-base font-semibold">按创建时间倒序同步</p>
        </div>
      </div>
    </CardHeader>
    <CardContent class="pt-6">
      <div v-if="is_loading" class="flex items-center justify-center py-12">
        <Spinner class="size-6" />
      </div>

      <div v-else>
        <Accordion type="single" collapsible class="w-full space-y-3">
          <AccordionItem
            v-for="license in licenses"
            :key="license.id"
            :value="license.id"
            class="overflow-hidden rounded-2xl border border-border/60 bg-background/70 px-5"
          >
            <AccordionTrigger class="gap-4 py-5 text-left hover:no-underline">
              <div class="flex min-w-0 items-center gap-4">
                <div
                  class="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary"
                >
                  <BookOpenText class="size-5" />
                </div>
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="truncate text-base font-medium">
                      {{ license.title }}
                    </span>
                    <Badge v-if="license.must" variant="destructive">
                      重点阅读
                    </Badge>
                  </div>
                  <p class="mt-1 text-sm text-muted-foreground">
                    点击展开查看完整条款
                  </p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent class="pb-5">
              <div
                class="rounded-2xl border border-border/50 bg-muted/40 p-5 text-sm leading-7"
              >
                <MDC :value="license.content" />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <div
          v-if="licenses.length === 0"
          class="rounded-2xl border border-dashed border-border/70 py-12 text-center text-muted-foreground"
        >
          <p>暂无协议数据</p>
        </div>
      </div>
    </CardContent>
  </Card>
</template>

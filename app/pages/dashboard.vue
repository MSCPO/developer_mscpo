<script lang="ts" setup>
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Clock3,
  LayoutDashboard,
  Rocket,
} from "lucide-vue-next";

definePageMeta({
  layout: "default",
});

useHead({ title: "工作台" });

const supabase = useSupabaseClient();

const loading = ref(true);
const userMissing = ref(false);
const myServers = ref<any[]>([]);
const platformActivities = ref<
  {
    title: string;
    description: string;
    time: string;
    type: "submission" | "review" | "rule";
  }[]
>([]);

const fetchDashboardData = async () => {
  loading.value = true;

  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      userMissing.value = true;
      myServers.value = [];
    } else {
      userMissing.value = false;

      const { data, error } = await supabase
        .from("servers")
        .select(
          `*,
            server_views(count),
            server_favorites(count),
            server_votes(count)
          `,
        )
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      myServers.value = data || [];
    }

    const [
      { data: recentServers, error: recentServersError },
      { data: licenses, error: licenseError },
    ] = await Promise.all([
      supabase
        .from("servers")
        .select("id, name, status, submitted_at, reviewed_at")
        .order("submitted_at", { ascending: false })
        .limit(4),
      supabase
        .from("licenses")
        .select("id, title, created_at")
        .order("created_at", { ascending: false })
        .limit(2),
    ]);

    if (recentServersError) throw recentServersError;
    if (licenseError) throw licenseError;

    const serverActivities = (recentServers || []).map((item) => ({
      title:
        item.status === "approved"
          ? `${item.name} 已完成审核`
          : `${item.name} 已进入平台队列`,
      description:
        item.status === "approved"
          ? "平台最近完成了一项服务器审核。"
          : "平台最近收到了一项新的服务器提交。",
      time: item.reviewed_at || item.submitted_at,
      type: item.status === "approved" ? "review" : "submission",
    }));

    const licenseActivities = (licenses || []).map((item) => ({
      title: `平台协议已更新：${item.title}`,
      description: "提交内容前，建议重新确认相关协议与规则说明。",
      time: item.created_at,
      type: "rule" as const,
    }));

    platformActivities.value = [...serverActivities, ...licenseActivities]
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 6);
  } catch (error) {
    console.error("加载工作台失败:", error);
    toast.error("工作台加载失败，请稍后重试");
  } finally {
    loading.value = false;
  }
};

const totalViews = computed(() =>
  myServers.value.reduce(
    (sum, item) => sum + (item.server_views?.[0]?.count || 0),
    0,
  ),
);

const totalFavorites = computed(() =>
  myServers.value.reduce(
    (sum, item) => sum + (item.server_favorites?.[0]?.count || 0),
    0,
  ),
);

const totalVotes = computed(() =>
  myServers.value.reduce(
    (sum, item) => sum + (item.server_votes?.[0]?.count || 0),
    0,
  ),
);

const approvedCount = computed(
  () => myServers.value.filter((item) => item.status === "approved").length,
);

const pendingCount = computed(
  () => myServers.value.filter((item) => item.status === "pending").length,
);

const approvalRate = computed(() => {
  if (!myServers.value.length) return 0;
  return Math.round((approvedCount.value / myServers.value.length) * 100);
});

const monthlyTrend = computed(() => {
  const now = new Date();

  return Array.from({ length: 6 }).map((_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const label = `${date.getMonth() + 1}月`;
    const count = myServers.value.filter((item) => {
      if (!item.submitted_at) return false;
      const submittedAt = new Date(item.submitted_at);

      return (
        submittedAt.getFullYear() === date.getFullYear() &&
        submittedAt.getMonth() === date.getMonth()
      );
    }).length;

    return { label, count };
  });
});

const maxTrendCount = computed(() =>
  Math.max(...monthlyTrend.value.map((item) => item.count), 1),
);

const statusBreakdown = computed(() => {
  const groups = [
    { key: "approved", label: "已通过", value: approvedCount.value },
    { key: "pending", label: "审核中", value: pendingCount.value },
    {
      key: "changes_requested",
      label: "需修改",
      value: myServers.value.filter(
        (item) => item.status === "changes_requested",
      ).length,
    },
    {
      key: "rejected",
      label: "已拒绝",
      value: myServers.value.filter((item) => item.status === "rejected")
        .length,
    },
  ];

  return groups
    .filter((item) => item.value > 0 || myServers.value.length > 0)
    .map((item) => ({
      ...item,
      percent: myServers.value.length
        ? Math.round((item.value / myServers.value.length) * 100)
        : 0,
    }));
});

const topServers = computed(() =>
  [...myServers.value]
    .map((item) => ({
      ...item,
      views: item.server_views?.[0]?.count || 0,
      favorites: item.server_favorites?.[0]?.count || 0,
      votes: item.server_votes?.[0]?.count || 0,
      score:
        (item.server_views?.[0]?.count || 0) +
        (item.server_favorites?.[0]?.count || 0) * 3 +
        (item.server_votes?.[0]?.count || 0) * 5,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5),
);

const activityMeta = {
  submission: {
    label: "提交",
    icon: Rocket,
  },
  review: {
    label: "审核",
    icon: BadgeCheck,
  },
  rule: {
    label: "规则",
    icon: Clock3,
  },
} as const;

onMounted(fetchDashboardData);
</script>

<template>
  <section
    class="hero-grid glass-panel relative overflow-hidden rounded-[2rem] border-0 px-6 py-8 md:px-10 md:py-10"
  >
    <div
      class="absolute right-0 top-0 h-56 w-56 rounded-full bg-primary/15 blur-3xl"
    />
    <div
      class="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
    >
      <div class="space-y-6">
        <div class="flex flex-wrap gap-3">
          <Button class="rounded-full px-5" @click="navigateTo('/servers')">
            查看我的服务器
            <ArrowRight class="size-4" />
          </Button>
          <Button
            variant="outline"
            class="rounded-full px-5"
            @click="navigateTo('/servers/create')"
          >
            提交新服务器
          </Button>
        </div>
      </div>

      <div class="grid gap-3 sm:grid-cols-2 lg:w-[28rem]">
        <Card class="border-border/60 bg-background/70 shadow-none">
          <CardContent class="p-5">
            <p class="text-sm text-muted-foreground">我的项目数</p>
            <p class="mt-2 text-3xl font-semibold">{{ myServers.length }}</p>
          </CardContent>
        </Card>
        <Card class="border-border/60 bg-background/70 shadow-none">
          <CardContent class="p-5">
            <p class="text-sm text-muted-foreground">审核通过率</p>
            <p class="mt-2 text-3xl font-semibold">{{ approvalRate }}%</p>
          </CardContent>
        </Card>
      </div>
    </div>
  </section>

  <section v-if="loading" class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
    <Card v-for="n in 4" :key="n" class="glass-panel border-0 shadow-none">
      <CardContent class="p-6">
        <Skeleton class="h-4 w-24" />
        <Skeleton class="mt-4 h-10 w-20" />
      </CardContent>
    </Card>
  </section>

  <section v-else class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
    <Card class="glass-panel border-0 shadow-none">
      <CardContent class="p-5">
        <p class="text-sm text-muted-foreground">总浏览量</p>
        <p class="mt-2 text-3xl font-semibold">{{ totalViews }}</p>
      </CardContent>
    </Card>
    <Card class="glass-panel border-0 shadow-none">
      <CardContent class="p-5">
        <p class="text-sm text-muted-foreground">总收藏量</p>
        <p class="mt-2 text-3xl font-semibold">{{ totalFavorites }}</p>
      </CardContent>
    </Card>
    <Card class="glass-panel border-0 shadow-none">
      <CardContent class="p-5">
        <p class="text-sm text-muted-foreground">总投票量</p>
        <p class="mt-2 text-3xl font-semibold">{{ totalVotes }}</p>
      </CardContent>
    </Card>
    <Card class="glass-panel border-0 shadow-none">
      <CardContent class="p-5">
        <p class="text-sm text-muted-foreground">待处理审核</p>
        <p class="mt-2 text-3xl font-semibold">{{ pendingCount }}</p>
      </CardContent>
    </Card>
  </section>

  <Alert
    v-if="!loading && userMissing"
    class="glass-panel border-border/60 bg-background/70"
  >
    <LayoutDashboard class="h-4 w-4" />
    <AlertTitle>登录后可查看你的专属数据</AlertTitle>
  </Alert>

  <div class="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
    <!--  <Card class="glass-panel border-0 shadow-none">
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <BarChart3 class="size-5 text-primary" />
          最近 6 个月提交趋势
        </CardTitle>
        <CardDescription>
          观察你的提交节奏，判断近期内容发布是否稳定。
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="grid h-72 grid-cols-6 items-end gap-3">
          <div
            v-for="item in monthlyTrend"
            :key="item.label"
            class="flex h-full flex-col justify-end gap-3"
          >
            <div class="text-center text-xs font-medium text-foreground">
              {{ item.count }}
            </div>
            <div class="relative flex-1 rounded-full bg-muted/50">
              <div
                class="absolute inset-x-0 bottom-0 rounded-full bg-primary/85"
                :style="{
                  height: `${Math.max((item.count / maxTrendCount) * 100, item.count ? 16 : 0)}%`,
                }"
              />
            </div>
            <div class="text-center text-xs text-muted-foreground">
              {{ item.label }}
            </div>
          </div>
        </div>
      </CardContent>
    </Card> -->

    <Card class="glass-panel border-0 shadow-none">
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Activity class="size-5 text-primary" />
          当前审核状态分布
        </CardTitle>
        <CardDescription>
          了解你的项目现在分别停留在哪个阶段。
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-4">
        <div
          v-for="item in statusBreakdown"
          :key="item.key"
          class="space-y-2 rounded-2xl border border-border/60 bg-background/70 p-4"
        >
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="font-medium">{{ item.label }}</p>
              <p class="text-sm text-muted-foreground">
                {{ item.value }} 个项目
              </p>
            </div>
            <p class="text-sm font-semibold text-foreground">
              {{ item.percent }}%
            </p>
          </div>
          <Progress :model-value="item.percent" class="h-2" />
        </div>
      </CardContent>
    </Card>
  </div>

  <div class="grid gap-6 xl:grid-cols-[1fr_1fr]">
    <Card class="glass-panel border-0 shadow-none">
      <CardHeader>
        <CardTitle>项目表现排行</CardTitle>
        <CardDescription>
          综合浏览、收藏和投票，看看目前表现最好的内容。
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-3">
        <div
          v-for="server in topServers"
          :key="server.id"
          class="rounded-2xl border border-border/60 bg-background/70 p-4"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <p class="truncate text-base font-semibold">{{ server.name }}</p>
              <p class="mt-1 text-sm text-muted-foreground">
                {{ server.ip_address }}:{{ server.port }}
              </p>
            </div>
            <Badge variant="outline">{{ server.score }} 分</Badge>
          </div>
          <div
            class="mt-4 grid gap-3 text-sm text-muted-foreground sm:grid-cols-3"
          >
            <div>
              <p>浏览</p>
              <p class="mt-1 font-semibold text-foreground">
                {{ server.views }}
              </p>
            </div>
            <div>
              <p>收藏</p>
              <p class="mt-1 font-semibold text-foreground">
                {{ server.favorites }}
              </p>
            </div>
            <div>
              <p>投票</p>
              <p class="mt-1 font-semibold text-foreground">
                {{ server.votes }}
              </p>
            </div>
          </div>
        </div>

        <div
          v-if="!topServers.length"
          class="rounded-2xl border border-dashed border-border/70 py-12 text-center text-muted-foreground"
        >
          你还没有可统计的项目数据，先去提交第一台服务器。
        </div>
      </CardContent>
    </Card>

    <Card class="glass-panel border-0 shadow-none">
      <CardHeader>
        <CardTitle>最近平台动态</CardTitle>
        <CardDescription>
          这里会显示平台最近收到的提交、审核结果和规则更新。
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-3">
        <div
          v-for="item in platformActivities"
          :key="`${item.type}-${item.title}-${item.time}`"
          class="flex gap-4 rounded-2xl border border-border/60 bg-background/70 p-4"
        >
          <div
            class="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary"
          >
            <component :is="activityMeta[item.type].icon" class="size-5" />
          </div>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <p class="font-medium">{{ item.title }}</p>
              <Badge variant="outline">{{
                activityMeta[item.type].label
              }}</Badge>
            </div>
            <p class="mt-1 text-sm leading-6 text-muted-foreground">
              {{ item.description }}
            </p>
            <p class="mt-2 text-xs text-muted-foreground">
              {{ new Date(item.time).toLocaleString() }}
            </p>
          </div>
        </div>

        <div
          v-if="!platformActivities.length"
          class="rounded-2xl border border-dashed border-border/70 py-12 text-center text-muted-foreground"
        >
          暂无最近动态。
        </div>
      </CardContent>
    </Card>
  </div>
</template>

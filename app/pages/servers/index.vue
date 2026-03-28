<script setup lang="ts">
import {
  Eye,
  RefreshCw,
  Plus,
  CheckCircle,
  XCircle,
  Clock,
  Server,
  AlertCircle,
  Shield,
} from "lucide-vue-next";

definePageMeta({
  layout: "default",
});

useHead({ title: "服务器列表" });

const supabase = useSupabaseClient();

const loading = ref(true);
const servers = ref<any[]>([]);

// 获取当前登录用户
const getCurrentUser = async () => {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    toast.error("请先登录");
    navigateTo("/auth/login");
    return null;
  }

  return data.user;
};

// 获取我的服务器
const fetchMyServers = async () => {
  loading.value = true;

  try {
    const user = await getCurrentUser();
    if (!user) return;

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

    servers.value = data || [];
  } catch (error) {
    console.error(error);
    toast.error("加载失败，请重试");
  } finally {
    loading.value = false;
  }
};

const statusBadge = (status: string) => {
  const config = {
    approved: {
      variant: "default",
      class: "bg-emerald-600 text-white hover:bg-emerald-600/90",
      icon: CheckCircle,
      text: "已通过",
    },
    pending: {
      variant: "secondary",
      class:
        "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-transparent",
      icon: Clock,
      text: "审核中",
    },
    rejected: {
      variant: "destructive",
      class: "",
      icon: XCircle,
      text: "已拒绝",
    },
    suspended: {
      variant: "destructive",
      class: "bg-rose-700/90",
      icon: Shield,
      text: "已暂停",
    },
    changes_requested: {
      variant: "secondary",
      class:
        "bg-orange-500/15 text-orange-700 dark:text-orange-300 border-transparent",
      icon: AlertCircle,
      text: "需修改",
    },
  };

  return (
    config[status as keyof typeof config] || {
      variant: "secondary",
      class: "",
      icon: Eye,
      text: status,
    }
  );
};

onMounted(fetchMyServers);
</script>
<template>
  <div class="space-y-6">
    <section
      class="hero-grid glass-panel relative overflow-hidden rounded-[2rem] border-0 px-6 py-8 md:px-8"
    >
      <div
        class="absolute right-0 top-0 h-48 w-48 rounded-full bg-primary/15 blur-3xl"
      />
      <div
        class="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
      >
        <div class="space-y-4">
          <Badge variant="outline" class="rounded-full px-3 py-1">
            <Server class="size-3.5" />
            My Servers
          </Badge>
          <div>
            <h1 class="text-3xl font-semibold tracking-tight md:text-4xl">
              服务器列表
            </h1>
            <p
              class="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground md:text-base"
            >
              管理你提交的所有服务器，查看审核状态、驳回原因和基础表现数据。
            </p>
          </div>
        </div>

        <div class="flex flex-wrap gap-3">
          <Button
            variant="outline"
            class="rounded-full"
            @click="fetchMyServers"
          >
            <RefreshCw class="mr-2 h-4 w-4" />
            刷新列表
          </Button>
          <Button class="rounded-full" @click="navigateTo('/servers/create')">
            <Plus class="mr-2 h-4 w-4" />
            提交新服务器
          </Button>
        </div>
      </div>
    </section>

    <div
      v-if="loading"
      class="glass-panel flex items-center justify-center rounded-[1.75rem] border-0 py-16"
    >
      <Spinner class="size-6" />
    </div>

    <section v-else-if="servers.length > 0" class="grid gap-4 md:grid-cols-3">
      <Card class="glass-panel border-0 shadow-none">
        <CardContent class="p-5">
          <p class="text-sm text-muted-foreground">服务器总数</p>
          <p class="mt-2 text-3xl font-semibold">{{ servers.length }}</p>
        </CardContent>
      </Card>
      <Card class="glass-panel border-0 shadow-none">
        <CardContent class="p-5">
          <p class="text-sm text-muted-foreground">审核中的项目</p>
          <p class="mt-2 text-3xl font-semibold">
            {{ servers.filter((item) => item.status === "pending").length }}
          </p>
        </CardContent>
      </Card>
      <Card class="glass-panel border-0 shadow-none">
        <CardContent class="p-5">
          <p class="text-sm text-muted-foreground">已通过项目</p>
          <p class="mt-2 text-3xl font-semibold">
            {{ servers.filter((item) => item.status === "approved").length }}
          </p>
        </CardContent>
      </Card>
    </section>

    <Empty
      v-else
      class="glass-panel rounded-[1.75rem] border border-dashed py-14 shadow-none"
    >
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Server class="h-6 w-6" />
        </EmptyMedia>
        <EmptyTitle class="text-base font-medium">
          还没有提交过服务器
        </EmptyTitle>
      </EmptyHeader>
    </Empty>

    <Card
      v-if="!loading && servers.length > 0"
      class="glass-panel overflow-hidden rounded-[1.75rem] border-0 shadow-none"
    >
      <CardHeader class="">
        <CardTitle>我的服务器</CardTitle>
      </CardHeader>
      <CardContent class="p-0">
        <Table>
          <TableHeader>
            <TableRow class="bg-muted/35 hover:bg-muted/35">
              <TableHead class="min-w-56">服务器</TableHead>
              <TableHead class="min-w-44">状态</TableHead>
              <TableHead class="min-w-44">标签</TableHead>
              <TableHead class="text-right">浏览</TableHead>
              <TableHead class="text-right">收藏</TableHead>
              <TableHead class="text-right">投票</TableHead>
              <TableHead class="min-w-32">提交时间</TableHead>
              <TableHead class="min-w-32">审核时间</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            <TableRow
              v-for="server in servers"
              :key="server.id"
              class="cursor-pointer align-top transition-colors hover:bg-muted/30"
              @click="navigateTo(`/servers/${server.id}`)"
            >
              <TableCell class="min-w-56">
                <div class="space-y-1.5">
                  <p class="font-semibold text-foreground">{{ server.name }}</p>
                  <p class="text-sm text-muted-foreground">
                    {{ server.ip_address }}:{{ server.port }}
                  </p>
                </div>
              </TableCell>

              <TableCell class="min-w-44">
                <div class="space-y-2">
                  <Badge
                    :variant="statusBadge(server.status).variant"
                    :class="statusBadge(server.status).class"
                    class="text-xs"
                  >
                    <component
                      :is="statusBadge(server.status).icon"
                      class="h-3 w-3 mr-1"
                    />
                    {{ statusBadge(server.status).text }}
                  </Badge>

                  <p
                    v-if="
                      server.status === 'rejected' && server.rejection_reason
                    "
                    class="text-xs leading-5 text-destructive"
                  >
                    {{ server.rejection_reason }}
                  </p>
                  <p
                    v-else-if="
                      server.status === 'changes_requested' &&
                      server.moderation_notes
                    "
                    class="text-xs leading-5 text-amber-700 dark:text-amber-300"
                  >
                    {{ server.moderation_notes }}
                  </p>
                </div>
              </TableCell>

              <TableCell class="min-w-44">
                <div v-if="server.tags?.length" class="flex flex-wrap gap-2">
                  <Badge
                    v-for="tag in server.tags.slice(0, 3)"
                    :key="tag"
                    variant="outline"
                    class="rounded-full text-xs"
                  >
                    {{ tag }}
                  </Badge>
                  <span
                    v-if="server.tags.length > 3"
                    class="text-xs text-muted-foreground"
                  >
                    +{{ server.tags.length - 3 }}
                  </span>
                </div>
                <span v-else class="text-sm text-muted-foreground">无标签</span>
              </TableCell>

              <TableCell class="text-right font-medium">
                {{ server.server_views?.[0]?.count || 0 }}
              </TableCell>
              <TableCell class="text-right font-medium">
                {{ server.server_favorites?.[0]?.count || 0 }}
              </TableCell>
              <TableCell class="text-right font-medium">
                {{ server.server_votes?.[0]?.count || 0 }}
              </TableCell>
              <TableCell class="text-sm text-muted-foreground">
                {{ new Date(server.submitted_at).toLocaleDateString() }}
              </TableCell>
              <TableCell class="text-sm text-muted-foreground">
                {{
                  server.reviewed_at
                    ? new Date(server.reviewed_at).toLocaleDateString()
                    : "等待中"
                }}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  </div>
</template>

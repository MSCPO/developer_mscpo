<script setup lang="ts">
import {
  Edit,
  Trash2,
  Eye,
  RefreshCw,
  Plus,
  Loader2,
  CheckCircle,
  XCircle,
  Clock,
  Server,
} from "lucide-vue-next";

definePageMeta({
  layout: "default",
});

useHead({ title: "服务器列表" });

const supabase = useSupabaseClient();

const loading = ref(true);
const servers = ref<any[]>([]);

const deleteDialogOpen = ref(false);
const deleting = ref(false);
const selectedServerId = ref<string | null>(null);

// =============================
// 获取当前登录用户
// =============================
const getCurrentUser = async () => {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    toast.error("请先登录");
    navigateTo("/login");
    return null;
  }

  return data.user;
};

// =============================
// 获取我的服务器
// =============================
const fetchMyServers = async () => {
  loading.value = true;

  try {
    const user = await getCurrentUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("servers")
      .select("*")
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

// =============================
// 删除服务器
// =============================
const deleteServer = async () => {
  if (!selectedServerId.value) return;

  deleting.value = true;

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("servers")
      .delete()
      .eq("id", selectedServerId.value)
      .eq("owner_id", user.id);

    if (error) throw error;

    toast.success("服务器已删除");

    deleteDialogOpen.value = false;
    selectedServerId.value = null;

    await fetchMyServers();
  } catch (error) {
    console.error(error);
    toast.error("删除失败，请重试");
  } finally {
    deleting.value = false;
  }
};

// =============================
// 重新提交审核
// =============================
const resubmitServer = async (serverId: string) => {
  try {
    const user = await getCurrentUser();
    if (!user) return;

    const { error } = await supabase
      .from("servers")
      .update({
        status: "pending",
        submitted_at: new Date().toISOString(),
        reviewed_at: null,
        rejection_reason: null,
      })
      .eq("id", serverId)
      .eq("owner_id", user.id);

    if (error) throw error;

    toast.success("已重新提交审核");
    await fetchMyServers();
  } catch (error) {
    console.error(error);
    toast.error("操作失败，请重试");
  }
};

// =============================
// 状态 Badge
// =============================
const statusBadge = (status: string) => {
  const config = {
    approved: { variant: "success", icon: CheckCircle, text: "已通过" },
    pending: { variant: "warning", icon: Clock, text: "审核中" },
    rejected: { variant: "destructive", icon: XCircle, text: "已拒绝" },
    suspended: { variant: "destructive", icon: XCircle, text: "已暂停" },
    changes_requested: { variant: "warning", icon: Edit, text: "需修改" },
  };

  return (
    config[status as keyof typeof config] || {
      variant: "secondary",
      icon: Eye,
      text: status,
    }
  );
};

onMounted(fetchMyServers);
</script>
<template>
  <div>
    <!-- 页面头部 -->
    <div class="flex justify-between items-center mb-6 mt-2">
      <div>
        <h1 class="text-2xl font-semibold">服务器列表</h1>
        <p class="text-muted-foreground text-sm mt-1">管理你提交的所有服务器</p>
      </div>

      <Button size="sm" @click="navigateTo('/servers/create')">
        <Plus class="h-4 w-4 mr-1" />
        提交新服务器
      </Button>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="flex justify-center py-10">
      <Spinner class="size-6" />
    </div>

    <!-- 空状态 -->
    <Empty v-else-if="servers.length === 0" class="border border-dashed py-10">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Server class="h-6 w-6" />
        </EmptyMedia>
        <EmptyTitle class="text-base font-medium">
          还没有提交过服务器
        </EmptyTitle>
      </EmptyHeader>
    </Empty>

    <!-- 服务器列表 -->
    <div v-else class="space-y-3">
      <Card
        v-for="server in servers"
        :key="server.id"
        class="hover:shadow-sm transition"
        @click="navigateTo(`/servers/${server.id}`)"
      >
        <CardContent>
          <div class="flex flex-col gap-2">
            <!-- 顶部信息 -->
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <h3 class="font-medium text-base truncate">
                    {{ server.name }}
                  </h3>

                  <Badge
                    :variant="statusBadge(server.status).variant"
                    class="text-xs px-2 py-0.5"
                  >
                    <component
                      :is="statusBadge(server.status).icon"
                      class="h-3 w-3 mr-1"
                    />
                    {{ statusBadge(server.status).text }}
                  </Badge>
                </div>

                <p class="text-xs text-muted-foreground mt-1">
                  {{ server.ip_address }}:{{ server.port }}
                </p>
              </div>
            </div>

            <!-- 标签 -->
            <div v-if="server.tags?.length" class="flex flex-wrap gap-1 mt-1">
              <Badge
                v-for="tag in server.tags.slice(0, 3)"
                :key="tag"
                variant="outline"
                class="text-xs px-2 py-0.5"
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

            <!-- 拒绝提示 -->
            <Alert
              v-if="server.status === 'rejected' && server.rejection_reason"
              class="mt-2 py-2"
            >
              <AlertTitle class="text-xs font-medium text-destructive">
                拒绝原因
              </AlertTitle>
              <AlertDescription class="text-xs">
                {{ server.rejection_reason }}
              </AlertDescription>
            </Alert>

            <Alert
              v-if="
                server.status === 'changes_requested' && server.moderation_notes
              "
              class="mt-2 py-2"
            >
              <AlertTitle class="text-xs font-medium text-destructive">
                需要修改
              </AlertTitle>
              <AlertDescription class="text-xs">
                {{ server.moderation_notes }}
              </AlertDescription>
            </Alert>

            <!-- 底部统计 -->
            <div
              class="flex flex-wrap gap-3 text-xs text-muted-foreground pt-2 border-t mt-2"
            >
              <span>
                提交:
                {{ new Date(server.submitted_at).toLocaleDateString() }}
              </span>

              <span v-if="server.reviewed_at">
                审核:
                {{ new Date(server.reviewed_at).toLocaleDateString() }}
              </span>

              <span>浏览 {{ server.total_views || 0 }}</span>
              <span>收藏 {{ server.total_favorites || 0 }}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>

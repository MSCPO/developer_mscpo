<template>
  <div class="container max-w-7xl py-2 space-y-6">
    <!-- 顶部标题 -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">审核管理</h1>
        <p class="text-muted-foreground mt-1">管理服务器提交与状态审核</p>
      </div>

      <div class="flex items-center gap-3">
        <Button
          variant="outline"
          :disabled="loading"
          size="sm"
          @click="fetchServers"
        >
          <RefreshCw
            class="h-4 w-4 mr-2"
            :class="{ 'animate-spin': loading }"
          />
          刷新
        </Button>
      </div>
    </div>

    <!-- 状态切换条 -->
    <div class="flex flex-wrap gap-2">
      <Button
        v-for="(item, key) in statusConfig"
        :key="key"
        size="sm"
        :variant="filters.status === key ? 'default' : 'outline'"
        class="rounded-full gap-1"
        @click="filters.status = key"
      >
        <component :is="item.icon" class="h-4 w-4" />
        {{ item.label }}
        <span class="text-xs opacity-70 ml-0.5"
          >({{ stats[key as keyof typeof stats] }})</span
        >
      </Button>
    </div>

    <!-- 筛选栏-->
    <Card>
      <CardContent class="">
        <div class="flex flex-wrap items-center gap-3">
          <!-- 搜索框 -->
          <div
            class="relative flex-grow basis-full sm:basis-0 sm:min-w-[250px]"
          >
            <Search
              class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
            />
            <Input
              v-model="filters.search"
              placeholder="搜索名称或 IP…"
              class="pl-9 w-full"
            />
          </div>

          <!-- 筛选下拉框组-->
          <div class="flex flex-wrap items-center gap-3">
            <Select v-model="filters.serverType">
              <SelectTrigger class="w-[140px]">
                <SelectValue placeholder="服务器类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                <SelectItem value="modded">Java版</SelectItem>
                <SelectItem value="bedrock">基岩版</SelectItem>
                <SelectItem value="geyser">互通</SelectItem>
              </SelectContent>
            </Select>

            <Select v-model="filters.authentication">
              <SelectTrigger class="w-[140px]">
                <SelectValue placeholder="认证方式" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部认证</SelectItem>
                <SelectItem value="online">正版</SelectItem>
                <SelectItem value="offline">离线</SelectItem>
                <SelectItem value="yggdrasil">外置</SelectItem>
                <SelectItem value="oauth">第三方</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="icon"
              @click="resetFilters"
              title="重置筛选"
            >
              <FunnelX class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 服务器列表卡片 -->
    <Card>
      <CardContent class="p-0">
        <!-- 加载状态 -->
        <div v-if="loading" class="flex justify-center py-16">
          <Spinner class="size-6" />
        </div>

        <!-- 空状态 -->
        <div v-else-if="servers.length === 0" class="text-center py-16">
          <Server class="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p class="text-base font-medium">暂无服务器</p>
          <p class="text-sm text-muted-foreground">当前筛选条件下没有记录</p>
        </div>

        <!-- 列表项 -->
        <div v-else class="divide-y">
          <div
            v-for="server in servers"
            :key="server.id"
            class="p-5 transition-colors hover:bg-muted/30"
          >
            <!-- 顶部 -->
            <div class="flex items-start justify-between gap-4">
              <h3 class="text-lg font-semibold break-all tracking-tight">
                {{ server.name }}
              </h3>
              <Badge
                :class="statusConfig[server.status]?.class"
                class="rounded-full shrink-0"
              >
                <component
                  :is="statusConfig[server.status]?.icon"
                  class="h-3 w-3 mr-1"
                />
                {{ statusConfig[server.status]?.label }}
              </Badge>
            </div>

            <!-- 拒绝原因 / 修改要求 -->
            <div
              v-if="server.status === 'rejected' && server.rejection_reason"
              class="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded"
            >
              <span class="font-medium">拒绝原因：</span>
              {{ server.rejection_reason }}
            </div>
            <div
              v-if="
                server.status === 'changes_requested' && server.moderation_notes
              "
              class="mt-2 text-sm text-orange-600 bg-orange-50 p-2 rounded"
            >
              <span class="font-medium">修改要求：</span>
              {{ server.moderation_notes }}
            </div>

            <!-- 基础信息一行 (IP/类型/认证/版本) -->
            <div class="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <Badge variant="secondary" class="gap-1 font-mono">
                {{ server.ip_address }}:{{ server.port }}
              </Badge>
              <Badge variant="outline">{{
                serverTypeLabels[server.server_type]
              }}</Badge>
              <Badge variant="outline">{{
                authLabels[server.authentication]
              }}</Badge>
              <Badge variant="outline">{{
                server.version?.length
                  ? server.version.join(" / ")
                  : "未指定版本"
              }}</Badge>
            </div>

            <!-- 标签数组 -->
            <div class="mt-3 flex flex-wrap gap-1.5">
              <Badge
                v-for="tag in server.tags"
                :key="tag"
                variant="secondary"
                class="text-xs"
              >
                {{ tag }}
              </Badge>
              <span
                v-if="!server.tags?.length"
                class="text-xs text-muted-foreground"
                >无标签</span
              >
            </div>

            <!-- 次级信息行：服主/提交时间/标签数 (用小图标) -->
            <div
              class="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground"
            >
              <span class="flex items-center gap-1">
                <User class="h-3 w-3" />
                {{ getUsername(server.owner) }}
              </span>
              <span class="flex items-center gap-1">
                <Calendar class="h-3 w-3" />
                {{ new Date(server.submitted_at).toLocaleString() }}
              </span>
              <span class="flex items-center gap-1">
                <Tag class="h-3 w-3" />
                {{ server.tags?.length || 0 }} 标签
              </span>
            </div>

            <!-- 卡片底部：只有详情按钮，点击弹出详情卡 (之前的功能保留) -->
            <div class="mt-4 flex justify-end">
              <Button
                size="sm"
                variant="outline"
                @click="goToDetailPage(server.id)"
              >
                <Eye class="h-4 w-4 mr-1" />
                详情
              </Button>
            </div>
          </div>
        </div>
      </CardContent>

      <!-- 分页 -->
      <CardFooter
        v-if="totalCount > pageSize"
        class="border-t p-4 flex items-center justify-between"
      >
        <p class="text-sm text-muted-foreground">
          {{ (currentPage - 1) * pageSize + 1 }} -
          {{ Math.min(currentPage * pageSize, totalCount) }} / {{ totalCount }}
        </p>
        <div class="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            :disabled="currentPage === 1"
            @click="currentPage--"
          >
            <ChevronLeft class="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            :disabled="currentPage * pageSize >= totalCount"
            @click="currentPage++"
          >
            <ChevronRight class="h-4 w-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  </div>
</template>

<script setup lang="ts">
import {
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Eye,
  FunnelX,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Shield,
  Server,
  User,
  Tag,
  Calendar,
  ExternalLink,
} from "lucide-vue-next";
import { toast } from "vue-sonner";

definePageMeta({
  layout: "default",
});

const supabase = useSupabaseClient();
const {
  data: { user },
} = await supabase.auth.getUser();

// 检查是否为管理员
const isModerator = ref(false);
const loading = ref(true);
const servers = ref<any[]>([]);
const selectedServer = ref<any>(null);
const showDetailModal = ref(false);
const moderationNotes = ref("");
const rejectionReason = ref("");

// 分页
const currentPage = ref(1);
const pageSize = ref(10);
const totalCount = ref(0);

// 筛选条件
const filters = ref({
  status: "pending",
  serverType: "all",
  authentication: "all",
  search: "",
});

// 统计数据
const stats = ref({
  pending: 0,
  approved: 0,
  rejected: 0,
  changes_requested: 0,
  suspended: 0,
});

// 检查管理员权限
const checkModerator = async () => {
  try {
    const { data, error } = await supabase.rpc("is_moderator");
    if (error) {
      console.error("检查权限失败:", error);
    } else {
      isModerator.value = data || false;
    }
    if (!isModerator.value) {
      toast.error("您没有权限访问此页面");
      navigateTo("/");
    }
  } catch (error) {
    console.error("检查权限出错:", error);
  }
};

// 获取待审核服务器列表
const fetchServers = async () => {
  console.log("fetchServers called", {
    currentPage: currentPage.value,
    pageSize: pageSize.value,
    from: (currentPage.value - 1) * pageSize.value,
    to: (currentPage.value - 1) * pageSize.value + pageSize.value - 1,
    filters: JSON.parse(JSON.stringify(filters.value)),
  });
  loading.value = true;
  try {
    let query = supabase.from("servers").select(
      `
        id,
        name,
        description,
        ip_address,
        port,
        version,
        server_type,
        authentication,
        tags,
        icon_url,
        gallery,
        banner_url,
        website_url,
        status,
        owner_id,
        submitted_at,
        reviewed_at,
        rejection_reason,
        moderation_notes,
        created_at,
        updated_at
      `,
      { count: "exact" },
    );

    if (filters.value.status !== "all") {
      query = query.eq("status", filters.value.status);
    }
    if (filters.value.serverType !== "all") {
      query = query.eq("server_type", filters.value.serverType);
    }
    if (filters.value.authentication !== "all") {
      query = query.eq("authentication", filters.value.authentication);
    }
    if (filters.value.search) {
      query = query.or(
        `name.ilike.%${filters.value.search}%,ip_address.ilike.%${filters.value.search}%`,
      );
    }
    query = query.order("submitted_at", { ascending: false });
    const from = (currentPage.value - 1) * pageSize.value;
    const to = from + pageSize.value - 1;
    query = query.range(from, to);

    const { data: serversData, error: serversError, count } = await query;
    if (serversError) throw serversError;

    const ownerIds = serversData?.map((s) => s.owner_id).filter(Boolean) || [];
    let usersMap = {};
    if (ownerIds.length > 0) {
      const { data: usersData, error: usersError } = await supabase.rpc(
        "get_users_by_ids",
        {
          user_ids: ownerIds,
        },
      );
      if (!usersError && usersData) {
        usersMap = Object.fromEntries(
          usersData.map((u) => [
            u.id,
            {
              id: u.id,
              email: u.email,
              raw_user_meta_data: {
                username: u.username,
                avatar_url: u.avatar_url,
              },
            },
          ]),
        );
      }
    }

    servers.value = (serversData || []).map((server) => ({
      ...server,
      owner: usersMap[server.owner_id] || null,
    }));
    totalCount.value = count || 0;
  } catch (error) {
    console.error("获取服务器列表失败:", error);
    toast.error("加载失败，请重试");
  } finally {
    loading.value = false;
  }
};

// 获取统计数据（并行查询）
const fetchStats = async () => {
  try {
    const statuses = [
      "pending",
      "approved",
      "rejected",
      "changes_requested",
      "suspended",
    ];
    const results = await Promise.all(
      statuses.map((status) =>
        supabase
          .from("servers")
          .select("*", { count: "exact", head: true })
          .eq("status", status)
      )
    );
    for (let i = 0; i < statuses.length; i++) {
      const { count, error } = results[i];
      if (!error) {
        stats.value[statuses[i]] = count || 0;
      }
    }
  } catch (error) {
    console.error("获取统计数据失败:", error);
  }
};

// 查看服务器详情
const viewDetails = (server: any) => {
  selectedServer.value = server;
  showDetailModal.value = true;
};
const goToDetailPage = (serverId: string) => {
  navigateTo(`/moderate/${serverId}`);
};

// 重置筛选
const resetFilters = () => {
  filters.value = {
    status: "pending",
    serverType: "all",
    authentication: "all",
    search: "",
  };
  currentPage.value = 1;
  fetchServers();
};

// 服务器类型标签
const serverTypeLabels: Record<string, string> = {
  java: "JAVA版",
  bedrock: "基岩版",
  geyser: "互通",
};

// 认证方式标签
const authLabels: Record<string, string> = {
  online: "正版",
  offline: "离线",
  yggdrasil: "外置",
  oauth: "第三方",
};

// 状态标签
const statusConfig: Record<string, any> = {
  pending: {
    label: "待审核",
    icon: Clock,
    class: "bg-yellow-100 text-yellow-800",
  },
  approved: {
    label: "已通过",
    icon: CheckCircle,
    class: "bg-green-100 text-green-800",
  },
  rejected: {
    label: "已拒绝",
    icon: XCircle,
    class: "bg-red-100 text-red-800",
  },
  changes_requested: {
    label: "需修改",
    icon: AlertCircle,
    class: "bg-orange-100 text-orange-800",
  },
  suspended: {
    label: "已暂停",
    icon: Shield,
    class: "bg-gray-100 text-gray-800",
  },
};

onMounted(async () => {
  await checkModerator();
  await Promise.all([fetchStats(), fetchServers()]);
});

// 拆分为两个 watcher，确保动作原子性
watch(
  filters,
  () => {
    currentPage.value = 1;
    fetchServers();
  },
  { deep: true },
);

const getUsername = (owner: any) => {
  if (!owner) return "未知用户";
  return (
    owner.raw_user_meta_data?.username ||
    owner.email?.split("@")[0] ||
    "未知用户"
  );
};

// --- 修复分页：currentPage变化时自动请求
watch(currentPage, () => {
  fetchServers();
});
</script>

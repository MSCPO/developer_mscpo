<template>
  <div class="container max-w-7xl py-2">
    <!-- 返回按钮 -->
    <Button variant="ghost" size="sm" class="mb-4" @click="navigateBack">
      <ChevronLeft class="h-4 w-4 mr-1" />
      返回审核列表
    </Button>

    <!-- 加载状态 -->
    <div v-if="loading" class="flex justify-center py-16">
      <div
        class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"
      ></div>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="text-center py-16">
      <AlertCircle class="h-12 w-12 mx-auto mb-4 text-destructive opacity-50" />
      <p class="text-lg font-medium">{{ error }}</p>
      <Button class="mt-4" variant="outline" @click="fetchServerDetails">
        重试
      </Button>
    </div>

    <!-- 服务器详情内容 -->
    <div v-else-if="server" class="space-y-6">
      <!-- 标题区域 -->
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <Server class="h-6 w-6 text-muted-foreground" />
          <h1 class="text-2xl font-bold tracking-tight">{{ server.name }}</h1>
          <Badge
            :class="statusConfig[server.status]?.class"
            class="rounded-full"
          >
            <component
              :is="statusConfig[server.status]?.icon"
              class="h-3 w-3 mr-1"
            />
            {{ statusConfig[server.status]?.label }}
          </Badge>
        </div>
      </div>

      <!-- 主要内容卡片 -->
      <Card>
        <CardContent class="p-6 space-y-6">
          <!-- 基本信息网格 -->
          <div>
            <h2 class="text-lg font-semibold mb-4">基本信息</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-1">
                <p class="text-sm text-muted-foreground">IP地址</p>
                <p class="font-mono bg-muted/30 px-3 py-2 rounded-md">
                  {{ server.ip_address }}:{{ server.port }}
                </p>
              </div>
              <div class="space-y-1">
                <p class="text-sm text-muted-foreground">服务器类型</p>
                <p class="font-medium">
                  {{ serverTypeLabels[server.server_type] }}
                </p>
              </div>
              <div class="space-y-1">
                <p class="text-sm text-muted-foreground">认证方式</p>
                <p class="font-medium">
                  {{ authLabels[server.authentication] }}
                </p>
              </div>
              <div class="space-y-1">
                <p class="text-sm text-muted-foreground">游戏版本</p>
                <p class="font-medium">
                  {{
                    server.version?.length
                      ? server.version.join(" / ")
                      : "未指定版本"
                  }}
                </p>
              </div>
              <div class="space-y-1">
                <p class="text-sm text-muted-foreground">提交时间</p>
                <p class="font-medium">
                  {{ new Date(server.submitted_at).toLocaleString() }}
                </p>
              </div>
              <div class="space-y-1">
                <p class="text-sm text-muted-foreground">最后更新</p>
                <p class="font-medium">
                  {{ new Date(server.updated_at).toLocaleString() }}
                </p>
              </div>
            </div>
          </div>

          <!-- 分隔线 -->
          <Separator />

          <!-- 图标和官网 -->
          <div
            v-if="server.icon_url || server.website_url"
            class="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <div v-if="server.icon_url" class="space-y-2">
              <p class="text-sm text-muted-foreground">服务器图标</p>
              <div class="border rounded-lg p-4 inline-block">
                <img
                  :src="server.icon_url"
                  alt="服务器图标"
                  class="w-20 h-20 rounded-lg object-cover"
                  @error="
                    $event.target.src = 'https://placehold.co/64x64?text=ICON'
                  "
                />
              </div>
            </div>
            <div v-if="server.website_url" class="space-y-2">
              <p class="text-sm text-muted-foreground">官方网站</p>
              <a
                :href="server.website_url"
                target="_blank"
                class="text-primary hover:underline flex items-center gap-1 bg-muted/30 px-3 py-2 rounded-md"
              >
                {{ server.website_url }}
                <ExternalLink class="h-4 w-4" />
              </a>
            </div>
          </div>

          <!-- 横幅 -->
          <div v-if="!server.banner_url">
            <p class="text-sm text-muted-foreground">服务器横幅</p>
            <div class="border rounded-lg p-4 inline-block">
              <img
                :src="server.icon_url"
                alt="服务器横幅"
                class="w-full rounded-lg object-cover"
                @error="
                  $event.target.src = 'https://placehold.co/468x80?text=Banner'
                "
              />
            </div>
          </div>

          <!-- 标签 -->
          <div>
            <p class="text-sm text-muted-foreground mb-3">服务器标签</p>
            <div class="flex flex-wrap gap-2">
              <Badge
                v-for="tag in server.tags"
                :key="tag"
                variant="secondary"
                class="px-3 py-1"
              >
                {{ tag }}
              </Badge>
              <span
                v-if="!server.tags?.length"
                class="text-sm text-muted-foreground italic"
              >
                暂无标签
              </span>
            </div>
          </div>

          <!-- 服务器描述 -->
          <div>
            <p class="text-sm text-muted-foreground mb-3">服务器描述</p>
            <div
              class="bg-muted/30 rounded-lg p-4 whitespace-pre-wrap text-sm min-h-[120px]"
            >
              {{ server.description || "暂无描述" }}
            </div>
          </div>

          <!-- 截图画廊 -->
          <div v-if="server.gallery?.length > 0">
            <p class="text-sm text-muted-foreground mb-3">
              服务器截图 ({{ server.gallery.length }})
            </p>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div
                v-for="(img, idx) in server.gallery"
                :key="idx"
                class="relative group cursor-pointer"
                @click="openImage(img)"
              >
                <img
                  :src="img"
                  :alt="`截图 ${idx + 1}`"
                  class="w-full aspect-video object-cover rounded-lg border hover:opacity-80 transition-opacity"
                  @error="
                    $event.target.src =
                      'https://placehold.co/1920x1080?text=Screenshot'
                  "
                />
                <div
                  class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center"
                >
                  <Eye class="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          </div>

          <!-- 服主信息 -->
          <div>
            <p class="text-sm text-muted-foreground mb-3">服主信息</p>
            <div class="flex items-center gap-4 p-4 bg-muted/30 rounded-lg">
              <Avatar class="h-12 w-12">
                <AvatarImage
                  :src="server.owner?.raw_user_meta_data?.avatar_url"
                />
                <AvatarFallback class="text-lg">
                  {{ getUsername(server.owner)?.charAt(0) || "U" }}
                </AvatarFallback>
              </Avatar>
              <div class="space-y-1">
                <p class="font-medium text-lg">
                  {{ getUsername(server.owner) }}
                </p>
                <p class="text-sm text-muted-foreground">
                  {{ server.owner?.email }}
                </p>
                <p class="text-xs text-muted-foreground">
                  用户ID: {{ server.owner_id }}
                </p>
              </div>
            </div>
          </div>

          <!-- 审核历史/备注 -->
          <div
            v-if="server.moderation_notes || server.rejection_reason"
            class="space-y-3"
          >
            <p class="text-sm font-medium">审核记录</p>
            <div
              v-if="server.rejection_reason"
              class="bg-red-50 border border-red-200 rounded-lg p-4"
            >
              <p class="text-sm font-medium text-red-800 mb-1">拒绝原因</p>
              <p class="text-sm text-red-700">{{ server.rejection_reason }}</p>
            </div>
            <div
              v-if="server.moderation_notes"
              class="bg-orange-50 border border-orange-200 rounded-lg p-4"
            >
              <p class="text-sm font-medium text-orange-800 mb-1">修改要求</p>
              <p class="text-sm text-orange-700">
                {{ server.moderation_notes }}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- 审核操作区 -->
      <Card class="border-2 border-primary/20" v-if="server.status === 'pending'">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Shield class="h-5 w-5 text-primary" />
            审核操作
          </CardTitle>
          <CardDescription> 请根据服务器信息做出审核决定 </CardDescription>
        </CardHeader>
        <CardContent class="space-y-6">
          <!-- 通过审核 -->
          <div class="space-y-3">
            <Button
              class="w-full h-12 text-base"
              size="lg"
              variant="default"
              @click="moderateServer('approved')"
            >
              <CheckCircle class="h-5 w-5 mr-2" />
              通过审核
            </Button>
          </div>

          <!-- 要求修改 -->
          <div class="space-y-3">
            <Textarea
              v-model="moderationNotes"
              placeholder="请输入修改要求（例如：请补充服务器特色、增加标签等）…"
              rows="4"
              class="resize-none"
            />
            <Button
              class="w-full h-12"
              variant="outline"
              @click="moderateServer('changes_requested')"
              :disabled="!moderationNotes.trim()"
            >
              <AlertCircle class="h-5 w-5 mr-2" />
              要求修改
            </Button>
          </div>

          <!-- 拒绝 -->
          <div class="space-y-3">
            <Textarea
              v-model="rejectionReason"
              placeholder="请输入拒绝原因…"
              rows="4"
              class="resize-none"
            />
            <Button
              class="w-full h-12"
              variant="destructive"
              @click="moderateServer('rejected')"
              :disabled="!rejectionReason.trim()"
            >
              <XCircle class="h-5 w-5 mr-2" />
              拒绝
            </Button>
          </div>

          <!-- 暂停（仅对已通过的服务器） -->
          <Button
            v-if="server.status === 'approved'"
            class="w-full h-12"
            variant="outline"
            @click="moderateServer('suspended')"
          >
            <Shield class="h-5 w-5 mr-2" />
            暂停服务器
          </Button>

          <!-- 危险操作提示 -->
          <Alert
            v-if="server.status === 'pending'"
            variant="destructive"
            class="mt-4"
          >
            <AlertCircle class="h-4 w-4" />
            <AlertTitle>注意</AlertTitle>
            <AlertDescription>
              审核操作不可逆，请仔细检查服务器信息后再做决定
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <!-- 底部操作栏 -->
      <div class="flex justify-between items-center pt-4">
        <Button variant="ghost" @click="navigateBack">
          <ChevronLeft class="h-4 w-4 mr-2" />
          返回列表
        </Button>
        <p class="text-xs text-muted-foreground">服务器ID: {{ server.id }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Eye,
  ChevronLeft,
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

const route = useRoute();
const router = useRouter();
const supabase = useSupabaseClient();
const {
  data: { user },
} = await supabase.auth.getUser();

// 状态
const loading = ref(true);
const error = ref("");
const server = ref<any>(null);
const moderationNotes = ref("");
const rejectionReason = ref("");

// 检查权限
const isModerator = ref(false);
const checkModerator = async () => {
  try {
    const { data, error } = await supabase.rpc("is_moderator");
    if (error) throw error;
    isModerator.value = data || false;
    if (!isModerator.value) {
      toast.error("您没有权限访问此页面");
      navigateTo("/");
    }
  } catch (err) {
    console.error("检查权限失败:", err);
    isModerator.value = true; // 开发环境临时
  }
};

// 获取服务器详情
const fetchServerDetails = async () => {
  loading.value = true;
  error.value = "";

  try {
    const serverId = route.params.id;

    // 获取服务器信息
    const { data: serverData, error: serverError } = await supabase
      .from("servers")
      .select(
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
      )
      .eq("id", serverId)
      .single();

    if (serverError) throw serverError;
    if (!serverData) throw new Error("服务器不存在");

    // 获取服主信息
    let ownerInfo = null;
    if (serverData.owner_id) {
      const { data: userData, error: userError } = await supabase.rpc(
        "get_users_by_ids",
        { user_ids: [serverData.owner_id] },
      );

      if (!userError && userData && userData.length > 0) {
        ownerInfo = {
          id: userData[0].id,
          email: userData[0].email,
          raw_user_meta_data: {
            username: userData[0].username,
            avatar_url: userData[0].avatar_url,
          },
        };
      }
    }

    server.value = {
      ...serverData,
      owner: ownerInfo,
    };
  } catch (err: any) {
    console.error("获取服务器详情失败:", err);
    error.value = err.message || "加载失败";
  } finally {
    loading.value = false;
  }
};

const moderateServer = async (action: string) => {
  try {
    const serverId = route.params.id;

    // 验证输入
    if (action === "rejected" && !rejectionReason.value.trim()) {
      toast.error("请填写拒绝原因");
      return;
    }

    if (action === "changes_requested" && !moderationNotes.value.trim()) {
      toast.error("请填写修改要求");
      return;
    }

    // 构建更新对象
    const updates: Record<string, any> = {
      status: action,
      reviewed_at: new Date().toISOString(),
    };

    // 只有当 user.id 存在时才设置 reviewer_id
    if (user?.id) {
      updates.reviewer_id = user.id;
    }

    // 根据操作类型设置不同字段
    if (action === "rejected") {
      updates.rejection_reason = rejectionReason.value.trim();
      updates.moderation_notes = null;
    } else if (action === "changes_requested") {
      updates.moderation_notes = moderationNotes.value.trim();
      updates.rejection_reason = null;
    } else {
      // approved 或 suspended
      updates.rejection_reason = null;
      updates.moderation_notes = null;
    }

    // 执行更新
    const { error } = await supabase
      .from("servers")
      .update(updates)
      .eq("id", serverId);

    if (error) throw error;

    const actionText =
      {
        approved: "通过",
        rejected: "拒绝",
        changes_requested: "要求修改",
        suspended: "暂停",
      }[action] || "操作";

    toast.success(`服务器已${actionText}`);

    moderationNotes.value = "";
    rejectionReason.value = "";

    await fetchServerDetails();
  } catch (error: any) {
    console.error("审核失败:", error);
    toast.error(error.message || "操作失败，请重试");
  }
};

// 返回
const navigateBack = () => {
  router.push("/moderate");
};

// 打开图片
const openImage = (url: string) => {
  window.open(url, "_blank");
};

// 工具函数
const getUsername = (owner: any) => {
  if (!owner) return "未知用户";
  return (
    owner.raw_user_meta_data?.username ||
    owner.email?.split("@")[0] ||
    "未知用户"
  );
};

// 标签映射
const serverTypeLabels: Record<string, string> = {
  java: "JAVA版",
  bedrock: "基岩版",
  geyser: "互通",
};

const authLabels: Record<string, string> = {
  online: "正版",
  offline: "离线",
  yggdrasil: "外置",
  oauth: "第三方",
};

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

// 初始化
onMounted(async () => {
  await checkModerator();
  await fetchServerDetails();
});
</script>

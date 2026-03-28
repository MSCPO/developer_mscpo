<script setup lang="ts">
import {
  Server,
  Edit,
  Eye,
  Copy,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Trash2,
  Save,
  RefreshCw,
  ChevronLeft,
  ExternalLink,
  Settings,
  BarChart3,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Heart,
  Star,
  Users,
  Tag,
  Calendar,
  Plus,
  X,
  Trash,
  Shield,
  Loader2,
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

const serverId = route.params.id as string;

// 状态管理
const loading = ref(true);
const saving = ref(false);
const server = ref<any>(null);
const isOwner = ref(false);
const activeTab = ref("overview");
const copySuccess = ref(false);

// 编辑表单
const editForm = ref({
  name: "",
  description: "",
  ip_address: "",
  port: 25565,
  version: [] as string[],
  server_type: "survival",
  authentication: "offline",
  tags: [] as string[],
  website_url: "",
  icon_url: "",
  gallery: [] as string[],
});
const versionInput = ref("");
const newGalleryUrl = ref("");
const originalForm = ref<any>(null);

// 获取单个服务器统计
const fetchServerStats = async (serverId: string) => {
  try {
    const { data, error } = await supabase.rpc("get_server_stats", {
      server_uuid: serverId,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("获取统计失败:", error);
    return null;
  }
};

// 在服务器详情页使用
const stats = ref({
  views: 0,
  favorites: 0,
  comments: 0,
  votes: { up: 0, down: 0, total: 0, score: 0 },
  daily_views: [],
});

// 检查所有权并获取服务器详情
const fetchServerDetails = async () => {
  loading.value = true;
  try {
    // 获取服务器信息
    const { data: serverData, error: serverError } = await supabase
      .from("servers")
      .select(
        `
        *,
        server_views(count),
        server_favorites(count),
        server_votes(count),
        server_comments(count)
      `,
      )
      .eq("id", serverId)
      .single();

    if (serverError) throw serverError;
    if (!serverData) throw new Error("服务器不存在");

    // 检查所有权
    if (serverData.owner_id !== user?.id) {
      toast.error("您没有权限管理此服务器");
      navigateTo("/servers/manage");
      return;
    }

    isOwner.value = true;
    server.value = serverData;

    // 初始化编辑表单
    editForm.value = {
      name: serverData.name || "",
      description: serverData.description || "",
      ip_address: serverData.ip_address || "",
      port: serverData.port || 25565,
      version: Array.isArray(serverData.version)
        ? serverData.version
        : serverData.version
          ? [serverData.version]
          : [],
      server_type: serverData.server_type || "survival",
      authentication: serverData.authentication || "offline",
      tags: serverData.tags || [],
      website_url: serverData.website_url || "",
      icon_url: serverData.icon_url || "",
      gallery: serverData.gallery || [],
    };

    // 获取统计数据
    const statData = await fetchServerStats(serverId);
    if (statData) {
      stats.value = statData;
    }
    originalForm.value = JSON.parse(JSON.stringify(editForm.value));

    useHead({ title: serverData.name });
  } catch (error: any) {
    console.error("获取服务器详情失败:", error);
    toast.error(error.message || "加载失败");
    navigateTo("/servers");
  } finally {
    loading.value = false;
  }
};

// 服务器版本选项

const versionPattern =
  /^(\d+\.\d+(\.\d+)?(\.x)?|\d+\.\d+\s*-\s*\d+\.\d+|全版本|其他版本)$/;

const normalizeVersion = (v: string) => v.trim();

const sortVersions = (versions: string[]) => {
  return versions.sort((a, b) => {
    const pa = a.split(".").map(Number);
    const pb = b.split(".").map(Number);

    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const diff = (pb[i] || 0) - (pa[i] || 0);
      if (diff !== 0) return diff;
    }
    return 0;
  });
};

const handleUpdateVersions = (values: string[]) => {
  const cleaned: string[] = [];

  for (const raw of values) {
    const v = normalizeVersion(raw);

    if (!v) continue;

    if (!versionPattern.test(v)) {
      toast.error(`版本格式不正确: ${v}`);
      continue;
    }

    if (!cleaned.includes(v)) {
      cleaned.push(v);
    }
  }

  editForm.value.version = sortVersions(cleaned);
};

const addVersion = () => {
  const value = versionInput.value.trim();
  if (!value) return;

  handleUpdateVersions([...editForm.value.version, value]);
  versionInput.value = "";
};

const formatDate = (value?: string | null) => {
  if (!value) return "等待中";
  return new Date(value).toLocaleDateString();
};

const serverScore = computed(
  () => stats.value.votes.up - stats.value.votes.down,
);

const isFormChanged = computed(() => {
  if (!originalForm.value) return false;

  return JSON.stringify(editForm.value) !== JSON.stringify(originalForm.value);
});
// 更新服务器信息
const updateServer = async () => {
  try {
    saving.value = true;

    const updates = {
      name: editForm.value.name,
      description: editForm.value.description,
      ip_address: editForm.value.ip_address,
      port: editForm.value.port,
      version: editForm.value.version || null,
      server_type: editForm.value.server_type,
      authentication: editForm.value.authentication,
      tags: editForm.value.tags,
      website_url: editForm.value.website_url || null,
      icon_url: editForm.value.icon_url || null,
      gallery: editForm.value.gallery,
      updated_at: new Date().toISOString(),
      status: "pending",
      reviewed_at: null,
      rejection_reason: null,
      moderation_notes: null,
    };

    const { error } = await supabase
      .from("servers")
      .update(updates)
      .eq("id", serverId)
      .eq("owner_id", user?.id);

    if (error) throw error;

    toast.success("服务器信息已更新，已重新提交审核");
    await fetchServerDetails();
    activeTab.value = "overview";
  } catch (error: any) {
    console.error("更新失败:", error);
    toast.error(error.message || "更新失败，请重试");
  } finally {
    saving.value = false;
  }
};

// 复制IP地址
const copyIP = () => {
  const ipPort = `${server.value.ip_address}:${server.value.port}`;
  navigator.clipboard.writeText(ipPort);
  copySuccess.value = true;
  toast.success("IP地址已复制");
  setTimeout(() => {
    copySuccess.value = false;
  }, 2000);
};

// 添加画廊图片
const addGalleryImage = () => {
  const url = newGalleryUrl.value.trim();
  if (!url) return;
  if (editForm.value.gallery.length >= 10) {
    toast.error("最多只能添加10张图片");
    return;
  }
  editForm.value.gallery.push(url);
  newGalleryUrl.value = "";
};

// 删除画廊图片
const removeGalleryImage = (index: number) => {
  editForm.value.gallery.splice(index, 1);
};

// 状态配置
const statusConfig: Record<string, any> = {
  pending: {
    label: "待审核",
    icon: Clock,
    class:
      "border-transparent bg-amber-500/15 text-amber-700 dark:text-amber-300",
  },
  approved: {
    label: "已通过",
    icon: CheckCircle,
    class: "border-transparent bg-emerald-600 text-white",
  },
  rejected: {
    label: "已拒绝",
    icon: XCircle,
    class: "border-transparent bg-destructive text-white",
  },
  changes_requested: {
    label: "需修改",
    icon: AlertCircle,
    class:
      "border-transparent bg-orange-500/15 text-orange-700 dark:text-orange-300",
  },
  suspended: {
    label: "已暂停",
    icon: Shield,
    class: "border-transparent bg-slate-600 text-white",
  },
};

// 服务器类型选项
const serverTypes = [
  { value: "java", label: "JAVA版" },
  { value: "bedrock", label: "基岩版" },
  { value: "geyser", label: "互通版" },
];

// 认证方式选项
const authTypes = [
  { value: "online", label: "正版登录" },
  { value: "offline", label: "离线登录" },
  { value: "yggdrasil", label: "外置登录" },
  { value: "oauth", label: "第三方登录" },
];

// 可用标签
const availableTags = ref<any[]>([]);
const tagSearch = ref("");
const showTagDropdown = ref(false);

// 获取标签列表
const fetchTags = async () => {
  try {
    loading.value = true;
    const { data, error } = await supabase
      .from("server_tags")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) throw error;
    availableTags.value = data || [];
  } catch (error) {
    console.error("获取标签失败:", error);
  } finally {
    loading.value = false;
  }
};

// 筛选标签
const filteredTags = computed(() => {
  if (!tagSearch.value) return availableTags.value;
  return availableTags.value.filter((tag) =>
    tag.name.toLowerCase().includes(tagSearch.value.toLowerCase()),
  );
});

// 添加标签
const addTag = (tagName: string) => {
  if (editForm.value.tags.length >= 5) {
    toast.error("最多只能添加5个标签");
    return;
  }
  if (!editForm.value.tags.includes(tagName)) {
    editForm.value.tags.push(tagName);
  }
  tagSearch.value = "";
  showTagDropdown.value = false;
};

// 移除标签
const removeTag = (tagName: string) => {
  editForm.value.tags = editForm.value.tags.filter((t) => t !== tagName);
};

// 初始化
onMounted(() => {
  (fetchServerDetails(), fetchTags());
});
</script>

<template>
  <div class="space-y-6 py-2">
    <div v-if="loading" class="flex justify-center py-20">
      <div class="flex flex-col items-center gap-3">
        <Spinner class="size-6" />
        <p class="text-sm text-muted-foreground">加载服务器信息...</p>
      </div>
    </div>

    <div v-else-if="server" class="space-y-6">
      <section
        class="hero-grid glass-panel relative overflow-hidden rounded-[2rem] border-0 px-6 py-8 md:px-8"
      >
        <div
          class="absolute right-0 top-0 h-48 w-48 rounded-full bg-primary/15 blur-3xl"
        />
        <div class="relative space-y-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                @click="router.push('/servers')"
              >
                <ChevronLeft class="h-4 w-4 mr-1" />
                返回服务器列表
              </Button>
              <span class="text-sm text-muted-foreground">/</span>
              <span class="text-sm font-medium">{{ server.name }}</span>
            </div>
            <div class="flex items-center gap-2">
              <Button variant="outline" size="sm" @click="copyIP">
                <Copy v-if="!copySuccess" class="h-4 w-4 mr-2" />
                <CheckCircle v-else class="h-4 w-4 mr-2 text-green-500" />
                复制IP
              </Button>
              <Button
                :disabled="server.status !== 'approved'"
                variant="outline"
                size="sm"
                @click="
                  navigateTo(`https://mscpo.com/servers/${server.id}`, {
                    external: true,
                  })
                "
              >
                <ExternalLink class="h-4 w-4 mr-2" />
                公开页面
              </Button>
            </div>
          </div>

          <div class="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <div class="flex items-start gap-4">
              <div
                class="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-primary/20 to-primary/5"
              >
                <img
                  v-if="server.icon_url"
                  :src="server.icon_url"
                  :alt="server.name"
                  class="h-full w-full object-cover"
                  @error="
                    $event.target.src = 'https://placehold.co/64x64?text=ICON'
                  "
                />
                <Server v-else class="h-10 w-10 text-primary" />
              </div>

              <div class="min-w-0 flex-1 space-y-4">
                <div class="space-y-3">
                  <div class="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" class="rounded-full px-3 py-1">
                      服务器详情
                    </Badge>
                    <Badge :class="statusConfig[server.status]?.class">
                      <component
                        :is="statusConfig[server.status]?.icon"
                        class="h-3 w-3 mr-1"
                      />
                      {{ statusConfig[server.status]?.label }}
                    </Badge>
                  </div>
                  <div>
                    <h1
                      class="text-3xl font-semibold tracking-tight md:text-4xl"
                    >
                      {{ server.name }}
                    </h1>
                  </div>
                </div>

                <div class="flex flex-wrap gap-2 text-sm">
                  <span
                    class="rounded-full border border-border/60 bg-background/70 px-3 py-1.5 font-mono"
                  >
                    {{ server.ip_address }}:{{ server.port }}
                  </span>
                  <span
                    class="rounded-full border border-border/60 bg-background/70 px-3 py-1.5 text-muted-foreground"
                  >
                    {{
                      server.version?.length
                        ? server.version.join(" / ")
                        : "未指定版本"
                    }}
                  </span>
                </div>

                <Alert
                  v-if="server.status === 'rejected' && server.rejection_reason"
                  class="border-destructive/25 bg-destructive/8"
                >
                  <AlertTitle>拒绝原因</AlertTitle>
                  <AlertDescription>{{
                    server.rejection_reason
                  }}</AlertDescription>
                </Alert>

                <Alert
                  v-if="
                    server.status === 'changes_requested' &&
                    server.moderation_notes
                  "
                  class="border-amber-500/25 bg-amber-500/8"
                >
                  <AlertTitle class="text-amber-700 dark:text-amber-300">
                    修改要求
                  </AlertTitle>
                  <AlertDescription>{{
                    server.moderation_notes
                  }}</AlertDescription>
                </Alert>
              </div>
            </div>

            <div class="grid gap-3 sm:grid-cols-2">
              <Card class="border-border/60 bg-background/70 shadow-none">
                <CardContent class="p-2">
                  <p class="text-sm text-muted-foreground">浏览量</p>
                  <p class="mt-2 text-3xl font-semibold">{{ stats.views }}</p>
                </CardContent>
              </Card>
              <Card class="border-border/60 bg-background/70 shadow-none">
                <CardContent class="p-2">
                  <p class="text-sm text-muted-foreground">收藏量</p>
                  <p class="mt-2 text-3xl font-semibold">
                    {{ stats.favorites }}
                  </p>
                </CardContent>
              </Card>
              <Card class="border-border/60 bg-background/70 shadow-none">
                <CardContent class="p-2">
                  <p class="text-sm text-muted-foreground">评论数</p>
                  <p class="mt-2 text-3xl font-semibold">
                    {{ stats.comments }}
                  </p>
                </CardContent>
              </Card>
              <Card class="border-border/60 bg-background/70 shadow-none">
                <CardContent class="p-2">
                  <p class="text-sm text-muted-foreground">净好评</p>
                  <p class="mt-2 text-3xl font-semibold">{{ serverScore }}</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <Tabs v-model="activeTab" class="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">概览</TabsTrigger>
          <TabsTrigger value="edit">编辑信息</TabsTrigger>
          <TabsTrigger value="analytics">数据分析</TabsTrigger>
          <TabsTrigger value="comments">评论管理</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" class="space-y-4">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div class="lg:col-span-2 space-y-4">
              <Card class="glass-panel border-0 shadow-none">
                <CardHeader>
                  <CardTitle class="text-base">服务器简介</CardTitle>
                </CardHeader>
                <CardContent>
                  <p class="text-sm whitespace-pre-wrap">
                    {{ server.description }}
                  </p>
                </CardContent>
              </Card>

              <Card class="glass-panel border-0 shadow-none">
                <CardHeader>
                  <CardTitle class="text-base">服务器标签</CardTitle>
                </CardHeader>
                <CardContent>
                  <div class="flex flex-wrap gap-2">
                    <Badge
                      v-for="tag in server.tags"
                      :key="tag"
                      variant="secondary"
                    >
                      {{ tag }}
                    </Badge>
                    <span
                      v-if="!server.tags?.length"
                      class="text-sm text-muted-foreground"
                    >
                      暂无标签
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card
                v-if="server.gallery?.length > 0"
                class="glass-panel border-0 shadow-none"
              >
                <CardHeader>
                  <CardTitle class="text-base"
                    >服务器截图 ({{ server.gallery.length }})</CardTitle
                  >
                </CardHeader>
                <CardContent>
                  <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div
                      v-for="(img, idx) in server.gallery"
                      :key="idx"
                      class="relative group"
                    >
                      <img
                        :src="img"
                        :alt="`截图 ${idx + 1}`"
                        class="w-full aspect-video object-cover rounded-lg border"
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
                </CardContent>
              </Card>
            </div>

            <div class="space-y-4">
              <Card class="glass-panel border-0 shadow-none">
                <CardHeader>
                  <CardTitle class="text-sm">服务器信息</CardTitle>
                </CardHeader>
                <CardContent class="space-y-3 text-sm">
                  <div class="flex justify-between">
                    <span class="text-muted-foreground">提交时间</span>
                    <span>{{ formatDate(server.submitted_at) }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-muted-foreground">最后更新</span>
                    <span>{{ formatDate(server.updated_at) }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-muted-foreground">最近审核</span>
                    <span>{{ formatDate(server.reviewed_at) }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-muted-foreground">服务器类型</span>
                    <span>{{
                      serverTypes.find((t) => t.value === server.server_type)
                        ?.label || "未知"
                    }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-muted-foreground">认证方式</span>
                    <span>{{
                      authTypes.find((t) => t.value === server.authentication)
                        ?.label || "未知"
                    }}</span>
                  </div>
                  <div v-if="server.website_url" class="flex justify-between">
                    <span class="text-muted-foreground">官网</span>
                    <a
                      :href="server.website_url"
                      target="_blank"
                      class="text-primary hover:underline truncate max-w-[150px]"
                    >
                      {{ server.website_url }}
                    </a>
                  </div>
                </CardContent>
              </Card>

              <Card class="glass-panel border-0 shadow-none">
                <CardHeader>
                  <CardTitle class="text-sm">反馈数据</CardTitle>
                </CardHeader>
                <CardContent>
                  <div class="grid grid-cols-2 gap-4">
                    <div class="text-center">
                      <Eye class="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                      <div class="font-medium">{{ stats.views }}</div>
                      <div class="text-xs text-muted-foreground">浏览量</div>
                    </div>
                    <div class="text-center">
                      <Heart
                        class="h-4 w-4 mx-auto mb-1 text-muted-foreground"
                      />
                      <div class="font-medium">{{ stats.favorites }}</div>
                      <div class="text-xs text-muted-foreground">收藏</div>
                    </div>
                    <div class="text-center">
                      <ThumbsUp
                        class="h-4 w-4 mx-auto mb-1 text-muted-foreground"
                      />
                      <div class="font-medium">{{ stats.votes.up }}</div>
                      <div class="text-xs text-muted-foreground">好评</div>
                    </div>
                    <div class="text-center">
                      <ThumbsDown
                        class="h-4 w-4 mx-auto mb-1 text-muted-foreground"
                      />
                      <div class="font-medium">{{ stats.votes.down }}</div>
                      <div class="text-xs text-muted-foreground">差评</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card class="glass-panel border-0 shadow-none">
                <CardHeader>
                  <CardTitle class="text-sm">运营提示</CardTitle>
                </CardHeader>
                <CardContent class="space-y-3 text-sm">
                  <div
                    class="rounded-2xl border border-border/60 bg-background/70 p-4"
                  >
                    <p class="font-medium">公开描述</p>
                    <p class="mt-1 text-muted-foreground">
                      当前描述长度为 {{ server.description?.length || 0 }}
                      个字符，适合继续补充玩法亮点和长期运营信息。
                    </p>
                  </div>
                  <div
                    class="rounded-2xl border border-border/60 bg-background/70 p-4"
                  >
                    <p class="font-medium">版本展示</p>
                    <p class="mt-1 text-muted-foreground">
                      {{
                        server.version?.length
                          ? `目前展示 ${server.version.length} 个版本信息。`
                          : "当前未填写版本信息，建议补充以帮助玩家筛选。"
                      }}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card class="glass-panel border-0 shadow-none">
                <CardHeader>
                  <CardTitle class="text-sm">快速操作</CardTitle>
                </CardHeader>
                <CardContent class="space-y-2">
                  <Button
                    class="w-full justify-start"
                    variant="outline"
                    @click="activeTab = 'edit'"
                  >
                    <Edit class="h-4 w-4 mr-2" />
                    编辑服务器信息
                  </Button>
                  <Button
                    class="w-full justify-start"
                    variant="outline"
                    @click="copyIP"
                  >
                    <Copy class="h-4 w-4 mr-2" />
                    复制服务器地址
                  </Button>
                  <!-- <AlertDialog>
    <AlertDialogTrigger as-child>
     
                  <Button
                    class="w-full justify-start"
                    variant="destructive"
                  >
                    <Trash class="h-4 w-4 mr-2" />
                    删除服务器
                  </Button>
                  </AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>你确定要执行此操作吗？</AlertDialogTitle>
        <AlertDialogDescription>
         <p>此操作不可逆！！！！！</p>
         <p>此服务器将会被设置为 <Badge class="bg-gray-100 text-gray-800"><Shield />已暂停</Badge> 状态</p>
         <p>用户将无法看到此服务器相关内容</p>
         <p>此服务器将会在30天后自动删除</p>
        </AlertDialogDescription>
         <div class="text-red-500">若要继续操作，请输入</div>
         <Input placeholder="确认删除" />
      </AlertDialogHeader>
      <AlertDialogFooter>
         <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction>Continue</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog> -->
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="edit">
          <Card class="glass-panel border-0 shadow-none">
            <CardHeader>
              <CardTitle>编辑服务器信息</CardTitle>
              <CardDescription>
                修改后服务器将重新进入审核状态
              </CardDescription>
            </CardHeader>
            <form @submit.prevent="updateServer">
              <CardContent class="space-y-6">
                <!-- 服务器名称 -->
                <div class="space-y-2">
                  <Label for="name" class="required-field">服务器名称</Label>
                  <Input id="name" v-model="editForm.name" placeholder="" />
                </div>

                <!-- IP和端口 -->
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div class="md:col-span-3 space-y-2">
                    <Label for="ip_address" class="required-field"
                      >服务器IP</Label
                    >
                    <Input
                      id="ip_address"
                      v-model="editForm.ip_address"
                      placeholder="play.example.com 或 123.456.78.90"
                    />
                  </div>
                  <div class="space-y-2">
                    <Label for="port">端口</Label>
                    <Input
                      id="port"
                      v-model.number="editForm.port"
                      type="number"
                      min="1"
                      max="65535"
                    />
                  </div>
                </div>

                <!-- 服务器类型和认证方式 -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div class="space-y-2">
                    <Label>服务器类型</Label>
                    <Select v-model="editForm.server_type">
                      <SelectTrigger>
                        <SelectValue placeholder="选择服务器类型" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem
                          v-for="type in serverTypes"
                          :key="type.value"
                          :value="type.value"
                        >
                          {{ type.label }}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div class="space-y-2">
                    <Label>认证方式</Label>
                    <Select v-model="editForm.authentication">
                      <SelectTrigger>
                        <SelectValue placeholder="选择认证方式" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem
                          v-for="type in authTypes"
                          :key="type.value"
                          :value="type.value"
                        >
                          {{ type.label }}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <!-- 游戏版本 -->
                <div class="space-y-2">
                  <Label for="version" class="required-field">支持版本</Label>
                  <TagsInput v-model="editForm.version" class="w-full">
                    <TagsInputItem
                      v-for="item in editForm.version"
                      :key="item"
                      :value="item"
                    >
                      <TagsInputItemText />
                      <TagsInputItemDelete />
                    </TagsInputItem>
                    <div class="flex w-full gap-2">
                      <Input
                        class="w-full"
                        v-model="versionInput"
                        placeholder="输入版本号"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        @click="addVersion"
                      >
                        <Plus class="mr-2 h-4 w-4" />
                        添加版本
                      </Button>
                    </div>
                  </TagsInput>
                </div>

                <!-- 服务器描述 -->
                <div class="space-y-2">
                  <Label for="description" class="required-field"
                    >服务器描述</Label
                  >
                  <Textarea
                    id="description"
                    v-model="editForm.description"
                    placeholder="详细描述服务器的特色、玩法、规则等..."
                    rows="8"
                  />
                  <p class="text-xs text-muted-foreground">
                    已输入 {{ editForm.description.length }} 字符
                  </p>
                </div>

                <div class="space-y-2">
                  <Label>服务器标签</Label>
                  <div class="flex flex-wrap gap-2 mb-2">
                    <Badge
                      v-for="tag in editForm.tags"
                      :key="tag"
                      variant="secondary"
                      class="px-3 py-1"
                    >
                      {{ tag }}
                      <button
                        type="button"
                        class="ml-2 hover:text-destructive"
                        @click="removeTag(tag)"
                      >
                        <X class="h-3 w-3" />
                      </button>
                    </Badge>
                  </div>

                  <div class="relative">
                    <Input
                      v-model="tagSearch"
                      placeholder="搜索并添加标签..."
                      @focus="showTagDropdown = true"
                      @keyup.enter="
                        filteredTags.length === 1 &&
                        addTag(filteredTags[0].name)
                      "
                    />

                    <div
                      v-if="showTagDropdown && filteredTags.length > 0"
                      class="absolute z-10 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-60 overflow-auto"
                    >
                      <div
                        v-for="tag in filteredTags"
                        :key="tag.id"
                        class="px-3 py-2 hover:bg-muted cursor-pointer flex items-center justify-between"
                        @click="addTag(tag.name)"
                      >
                        <span>{{ tag.name }}</span>
                        <Badge
                          variant="outline"
                          :style="{
                            backgroundColor: tag.color + '20',
                            color: tag.color,
                          }"
                        >
                          {{ tag.description || "标签" }}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <p class="text-xs text-muted-foreground">
                    最多添加5个标签，点击标签即可添加
                  </p>
                </div>

                <!-- 图标和官网 -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div class="space-y-2">
                    <Label for="icon_url">服务器图标URL</Label>
                    <Input
                      id="icon_url"
                      v-model="editForm.icon_url"
                      type="url"
                      placeholder="https://example.com/icon.png"
                    />
                  </div>
                  <div class="space-y-2">
                    <Label for="website_url">官方网站</Label>
                    <Input
                      id="website_url"
                      v-model="editForm.website_url"
                      type="url"
                      placeholder="https://example.com"
                    />
                  </div>
                </div>

                <!-- 图标预览 -->
                <div v-if="editForm.icon_url" class="space-y-2">
                  <Label>图标预览</Label>
                  <img
                    :src="editForm.icon_url"
                    alt="图标预览"
                    class="w-16 h-16 rounded-lg border object-cover"
                    @error="
                      $event.target.src = 'https://placehold.co/64x64?text=ICON'
                    "
                  />
                </div>

                <!-- 截图画廊 -->
                <div class="space-y-2">
                  <Label>服务器截图</Label>
                  <div class="flex gap-2">
                    <Input
                      v-model="newGalleryUrl"
                      type="url"
                      placeholder="https://example.com/screenshot.jpg"
                      @keyup.enter.prevent="addGalleryImage"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      @click="addGalleryImage"
                    >
                      添加
                    </Button>
                  </div>
                  <p class="text-xs text-muted-foreground">最多添加10张截图</p>

                  <!-- 画廊预览 -->
                  <div
                    v-if="editForm.gallery.length > 0"
                    class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4"
                  >
                    <div
                      v-for="(img, index) in editForm.gallery"
                      :key="index"
                      class="relative group"
                    >
                      <div
                        class="aspect-video rounded-lg border overflow-hidden"
                      >
                        <img
                          :src="img"
                          :alt="`截图 ${index + 1}`"
                          class="w-full h-full object-cover"
                          @error="
                            $event.target.src =
                              'https://placehold.co/1920x1080?text=Screenshot'
                          "
                        />
                      </div>
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        class="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        @click="removeGalleryImage(index)"
                      >
                        <X class="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter class="flex justify-end gap-2">
                <Button variant="outline" @click="activeTab = 'overview'">
                  取消
                </Button>
                <Button type="submit" :disabled="saving || !isFormChanged">
                  <Loader2 v-if="saving" class="h-4 w-4 mr-2 animate-spin" />
                  <Save v-else class="h-4 w-4 mr-2" />
                  保存修改
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card class="glass-panel border-0 shadow-none">
            <CardHeader>
              <CardTitle>数据分析</CardTitle>
            </CardHeader>
            <CardContent class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div
                class="rounded-2xl border border-border/60 bg-background/70 p-5"
              >
                <p class="text-sm text-muted-foreground">总浏览</p>
                <p class="mt-2 text-3xl font-semibold">{{ stats.views }}</p>
              </div>
              <div
                class="rounded-2xl border border-border/60 bg-background/70 p-5"
              >
                <p class="text-sm text-muted-foreground">总收藏</p>
                <p class="mt-2 text-3xl font-semibold">{{ stats.favorites }}</p>
              </div>
              <div
                class="rounded-2xl border border-border/60 bg-background/70 p-5"
              >
                <p class="text-sm text-muted-foreground">好评</p>
                <p class="mt-2 text-3xl font-semibold">{{ stats.votes.up }}</p>
              </div>
              <div
                class="rounded-2xl border border-border/60 bg-background/70 p-5"
              >
                <p class="text-sm text-muted-foreground">差评</p>
                <p class="mt-2 text-3xl font-semibold">
                  {{ stats.votes.down }}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comments">
          <Card class="glass-panel border-0 shadow-none">
            <CardHeader>
              <CardTitle>评论管理</CardTitle>
              <CardDescription>
                共有 {{ stats.comments }} 条评论
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div class="text-center py-8 text-muted-foreground">
                <MessageSquare class="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>暂无评论</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  </div>
</template>

<style scoped>
.required-field::after {
  content: "*";
  color: hsl(var(--destructive));
  margin-left: 4px;
}
</style>

<script setup lang="ts">
import { toast } from "vue-sonner";
import {
  Loader2,
  Plus,
  X,
  Edit,
  Server,
  Clock,
  ChevronLeft,
  ChevronRight,
  Globe,
  Tag,
  Image,
  Coffee,
  Pickaxe,
  GitPullRequestDraft,
  Wifi,
  WifiOff,
  UserRoundKey,
  FingerprintPattern,
  Shield,
} from "lucide-vue-next";

definePageMeta({
  layout: "default",
});
useHead({ title: "提交服务器" });

const supabase = useSupabaseClient();

const pageLoading = ref(true);
const submitting = ref(false);
const step = ref(1);

// 表单数据
const formData = ref({
  name: "",
  description: "",
  ip_address: "",
  port: 25565,
  version: [] as string[],
  server_type: "java",
  authentication: "offline",
  website_url: "",
  tags: [] as string[],
  banner_url: "",
  icon_url: "",
  gallery: [] as string[],
});
const versionInput = ref("");

// 错误状态
const errors = ref({
  name: "",
  ip_address: "",
  port: "",
  version: "",
  server_type: "",
  authentication: "",
  description: "",
  tags: "",
  website_url: "",
  icon_url: "",
  banner_url: "",
  gallery: "",
});

const resetErrors = () => {
  errors.value = {
    name: "",
    ip_address: "",
    port: "",
    version: "",
    server_type: "",
    authentication: "",
    description: "",
    tags: "",
    website_url: "",
    icon_url: "",
    banner_url: "",
    gallery: "",
  };
};

const handleIconError = (e: Event) => {
  const target = e.target as HTMLImageElement;
  target.src = "https://placehold.co/64x64?text=ICON";
};

// 服务器类型选项
const serverTypes = [
  { value: "java", label: "JAVA版", icon: Coffee },
  { value: "bedrock", label: "基岩版", icon: Pickaxe },
  { value: "geyser", label: "互通", icon: GitPullRequestDraft },
];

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

  formData.value.version = sortVersions(cleaned);
};

const addVersion = () => {
  const value = versionInput.value.trim();
  if (!value) return;

  handleUpdateVersions([...formData.value.version, value]);
  errors.value.version = "";
  versionInput.value = "";
};

const ipPattern =
  /^(\d{1,3}\.){3}\d{1,3}$|^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9](?:\.[a-zA-Z]{2,})+$/;

const isValidHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

// 认证方式选项
const authenticationTypes = [
  {
    value: "online",
    label: "正版登录",
    icon: Wifi,
    description: "仅允许正版玩家进入",
  },
  {
    value: "offline",
    label: "离线登录",
    icon: WifiOff,
    description: "允许非正版玩家进入",
  },
  {
    value: "yggdrasil",
    label: "外置登录",
    icon: UserRoundKey,
    description: "支持外置认证系统",
  },
  {
    value: "oauth",
    label: "第三方登录",
    icon: FingerprintPattern,
    description: "支持OAuth第三方认证",
  },
];

// 可用标签
const availableTags = ref<any[]>([]);
const tagSearch = ref("");
const showTagDropdown = ref(false);

// 获取标签列表
const fetchTags = async () => {
  try {
    pageLoading.value = true;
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
    pageLoading.value = false;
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
  if (formData.value.tags.length >= 5) {
    toast.error("最多只能添加5个标签");
    return;
  }
  if (!formData.value.tags.includes(tagName)) {
    formData.value.tags.push(tagName);
  }
  tagSearch.value = "";
  showTagDropdown.value = false;
  errors.value.tags = "";
};

// 移除标签
const removeTag = (tagName: string) => {
  formData.value.tags = formData.value.tags.filter((t) => t !== tagName);
};

// 添加画廊图片
const newGalleryUrl = ref("");

const addGalleryImage = () => {
  const url = newGalleryUrl.value.trim();
  if (!url) return;

  if (formData.value.gallery.length >= 10) {
    toast.error("最多只能添加10张图片");
    return;
  }

  if (formData.value.gallery.includes(url)) {
    toast.error("该截图已添加");
    return;
  }

  if (!isValidHttpUrl(url)) {
    errors.value.gallery = "请输入有效的截图 URL";
    toast.error("请输入有效的截图 URL");
    return;
  }

  formData.value.gallery.push(url);
  errors.value.gallery = "";
  newGalleryUrl.value = ""; // 清空输入框
};

// 删除画廊图片
const removeGalleryImage = (index: number) => {
  formData.value.gallery.splice(index, 1);
};

// 验证表单
const validateStepOne = () => {
  let isValid = true;
  resetErrors();

  if (!formData.value.name.trim()) {
    errors.value.name = "服务器名称不能为空";
    isValid = false;
  } else if (formData.value.name.length < 3) {
    errors.value.name = "服务器名称至少3个字符";
    isValid = false;
  } else if (formData.value.name.length > 50) {
    errors.value.name = "服务器名称不能超过50个字符";
    isValid = false;
  }

  if (!formData.value.ip_address.trim()) {
    errors.value.ip_address = "服务器IP不能为空";
    isValid = false;
  } else if (!ipPattern.test(formData.value.ip_address)) {
    errors.value.ip_address = "请输入有效的IP地址或域名";
    isValid = false;
  }

  if (
    !Number.isInteger(formData.value.port) ||
    formData.value.port < 1 ||
    formData.value.port > 65535
  ) {
    errors.value.port = "端口必须在 1 到 65535 之间";
    isValid = false;
  }

  if (!formData.value.version.length) {
    errors.value.version = "请至少添加一个支持版本";
    isValid = false;
  }

  if (!formData.value.server_type) {
    errors.value.server_type = "请选择服务器类型";
    isValid = false;
  }

  if (!formData.value.authentication) {
    errors.value.authentication = "请选择认证方式";
    isValid = false;
  }

  return isValid;
};

const validateStepTwo = () => {
  let isValid = true;
  errors.value.description = "";
  errors.value.tags = "";
  errors.value.website_url = "";
  errors.value.icon_url = "";
  errors.value.banner_url = "";
  errors.value.gallery = "";

  if (!formData.value.description.trim()) {
    errors.value.description = "服务器描述不能为空";
    isValid = false;
  } else if (formData.value.description.length < 20) {
    errors.value.description = "描述至少20个字符";
    isValid = false;
  } else if (formData.value.description.length > 2000) {
    errors.value.description = "描述不能超过2000个字符";
    isValid = false;
  }

  if (formData.value.tags.length === 0) {
    errors.value.tags = "至少选择一个标签";
    isValid = false;
  }

  if (
    formData.value.website_url.trim() &&
    !isValidHttpUrl(formData.value.website_url.trim())
  ) {
    errors.value.website_url = "请输入有效的网站 URL";
    isValid = false;
  }

  if (
    formData.value.icon_url.trim() &&
    !isValidHttpUrl(formData.value.icon_url.trim())
  ) {
    errors.value.icon_url = "请输入有效的图标 URL";
    isValid = false;
  }

  if (
    formData.value.banner_url.trim() &&
    !isValidHttpUrl(formData.value.banner_url.trim())
  ) {
    errors.value.banner_url = "请输入有效的横幅 URL";
    isValid = false;
  }

  if (
    newGalleryUrl.value.trim() &&
    !isValidHttpUrl(newGalleryUrl.value.trim())
  ) {
    errors.value.gallery = "请输入有效的截图 URL";
    isValid = false;
  }

  return isValid;
};

const validateForm = () => {
  const stepOneValid = validateStepOne();
  const stepTwoValid = validateStepTwo();
  return stepOneValid && stepTwoValid;
};

const normalizePayload = () => ({
  name: formData.value.name.trim(),
  description: formData.value.description.trim(),
  ip_address: formData.value.ip_address.trim(),
  port: formData.value.port,
  version: formData.value.version || [],
  server_type: formData.value.server_type,
  authentication: formData.value.authentication,
  website_url: formData.value.website_url.trim() || null,
  tags: formData.value.tags,
  banner_url: formData.value.banner_url.trim() || null,
  icon_url: formData.value.icon_url.trim() || null,
  gallery: [
    ...new Set(
      formData.value.gallery.map((item) => item.trim()).filter(Boolean),
    ),
  ],
});

// 提交服务器
const submitServer = async () => {
  if (!validateForm()) {
    toast.error("请完善服务器信息");
    return;
  }

  submitting.value = true;

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("请先登录");
      return;
    }

    const payload = normalizePayload();
    const { data, error } = await supabase
      .from("servers")
      .insert({
        ...payload,
        owner_id: user.id,
        created_by: user.id,
        status: "pending",
        submitted_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    toast.success("服务器提交成功！");
    navigateTo(`/servers/${data.id}`);
  } catch (error: any) {
    toast.error(error.message || "提交失败");
  } finally {
    submitting.value = false;
  }
};

// 下一步
const nextStep = () => {
  if (step.value === 1) {
    if (!validateStepOne()) {
      toast.error("请完善服务器基本信息");
      return;
    }
  }

  if (step.value === 2) {
    if (!validateStepTwo()) {
      toast.error("请完善服务器详细信息");
      return;
    }
  }

  step.value++;
};

// 上一步
const prevStep = () => {
  step.value--;
};

// 初始化
onMounted(() => {
  fetchTags();
});
</script>

<template>
  <!-- 页面标题 -->
  <div class="mb-4 mt-2">
    <h1 class="text-2xl font-semibold">提交新的服务器</h1>
    <p class="text-muted-foreground mt-2">
      填写服务器信息，提交后我们将尽快审核。审核通过后即可在列表中展示。
    </p>
  </div>

  <div v-if="pageLoading" class="flex justify-center py-16">
    <Spinner class="size-6" />
  </div>
  <div v-else>
    <!-- 步骤进度 -->
    <div class="mb-4">
      <div class="flex items-center justify-between">
        <div
          v-for="i in 3"
          :key="i"
          class="flex-1 flex items-center"
          :class="{ 'opacity-50': step < i }"
        >
          <div
            class="flex items-center justify-center w-8 h-8 rounded-full"
            :class="
              step >= i ? 'bg-primary text-primary-foreground' : 'bg-muted'
            "
          >
            {{ i }}
          </div>
          <div class="ml-2 hidden sm:block">
            <p class="text-sm font-medium">
              {{ i === 1 ? "基本信息" : i === 2 ? "详细配置" : "提交审核" }}
            </p>
          </div>
          <div v-if="i < 3" class="flex-1 h-0.5 mx-2 bg-muted">
            <div
              v-if="step > i"
              class="h-full bg-primary transition-all"
              :style="{ width: '100%' }"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <form @submit.prevent="submitServer">
      <!-- 步骤1: 基本信息 -->
      <Card v-if="step === 1">
        <CardHeader>
          <CardTitle>基本信息</CardTitle>
          <CardDescription>
            填写服务器的基本信息，这些信息将展示在服务器列表中。
          </CardDescription>
        </CardHeader>
        <CardContent class="space-y-6">
          <!-- 服务器名称 -->
          <div class="space-y-2">
            <Label for="name" class="required-field">服务器名称</Label>
            <Input
              id="name"
              v-model="formData.name"
              placeholder="例如: 生存大陆 · 纯净生存"
              :class="{ 'border-destructive': errors.name }"
              required
            />
            <p v-if="errors.name" class="text-xs text-destructive">
              {{ errors.name }}
            </p>
            <p class="text-xs text-muted-foreground">
              长度3-50个字符，建议包含服务器特色
            </p>
          </div>

          <!-- 服务器IP和端口 -->
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="md:col-span-3 space-y-2">
              <Label for="ip_address" class="required-field"
                >服务器IP/域名</Label
              >
              <Input
                id="ip_address"
                v-model="formData.ip_address"
                placeholder="play.example.com 或 123.456.78.90"
                :class="{ 'border-destructive': errors.ip_address }"
                required
              />
              <p v-if="errors.ip_address" class="text-xs text-destructive">
                {{ errors.ip_address }}
              </p>
            </div>
            <div class="space-y-2">
              <Label for="port">端口</Label>
              <Input
                id="port"
                v-model.number="formData.port"
                type="number"
                placeholder="25565"
                min="1"
                max="65535"
              />
              <p v-if="errors.port" class="text-xs text-destructive">
                {{ errors.port }}
              </p>
              <p class="text-xs text-muted-foreground">默认25565</p>
            </div>
          </div>

          <!-- 服务器版本 -->
          <div class="space-y-2">
            <Label for="version" class="required-field">支持版本</Label>
            <TagsInput :model-value="formData.version" class="w-full">
              <TagsInputItem
                v-for="item in formData.version"
                :key="item"
                :value="item"
              >
                <TagsInputItemText />
                <TagsInputItemDelete
                  @click="
                    handleUpdateVersions(
                      formData.version.filter((version) => version !== item),
                    )
                  "
                />
              </TagsInputItem>
              <div class="flex w-full gap-2">
                <Input
                  id="version"
                  class="w-full"
                  v-model="versionInput"
                  placeholder="输入版本号"
                  @keydown.enter.prevent="addVersion"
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
            <p v-if="errors.version" class="text-xs text-destructive">
              {{ errors.version }}
            </p>
          </div>

          <!-- 服务器类型 -->
          <div class="space-y-2">
            <Label for="server_type" class="required-field">服务器类型</Label>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <Button
                v-for="type in serverTypes"
                :key="type.value"
                type="button"
                variant="outline"
                class="justify-start"
                :class="{
                  'border-primary border bg-primary/10 dark:border-primary dark:bg-primary/10':
                    formData.server_type === type.value,
                }"
                @click="formData.server_type = type.value"
              >
                <component :is="type.icon" />
                {{ type.label }}
              </Button>
            </div>
            <p v-if="errors.server_type" class="text-xs text-destructive">
              {{ errors.server_type }}
            </p>
          </div>

          <div class="space-y-2">
            <Label for="authentication" class="required-field">认证方式</Label>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <Button
                v-for="type in authenticationTypes"
                :key="type.value"
                type="button"
                variant="outline"
                class="justify-start h-auto py-3"
                :class="{
                  'border-primary bg-primary/10 dark:border-primary dark:bg-primary/10':
                    formData.authentication === type.value,
                }"
                @click="formData.authentication = type.value"
              >
                <div class="flex flex-col items-start">
                  <div class="flex items-center">
                    <component :is="type.icon" />
                    <span class="ml-1 font-medium">{{ type.label }}</span>
                  </div>
                  <span class="text-xs text-muted-foreground mt-1">{{
                    type.description
                  }}</span>
                </div>
              </Button>
            </div>
            <p v-if="errors.authentication" class="text-xs text-destructive">
              {{ errors.authentication }}
            </p>
          </div>
        </CardContent>
        <CardFooter class="flex justify-end">
          <Button type="button" @click="nextStep" size="lg">
            下一步
            <ChevronRight class="ml-2 h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>

      <!-- 步骤2: 详细配置 -->
      <Card v-if="step === 2">
        <CardHeader>
          <CardTitle>详细配置</CardTitle>
          <CardDescription>
            添加服务器描述、标签等信息，帮助玩家更好地了解你的服务器。
          </CardDescription>
        </CardHeader>
        <CardContent class="space-y-6">
          <!-- 服务器描述 -->
          <div class="space-y-2">
            <Label for="description" class="required-field">服务器描述</Label>
            <Textarea
              id="description"
              v-model="formData.description"
              placeholder="详细描述服务器的特色、玩法、规则等..."
              rows="6"
              :class="{ 'border-destructive': errors.description }"
            />
            <p v-if="errors.description" class="text-xs text-destructive">
              {{ errors.description }}
            </p>
            <p class="text-xs text-muted-foreground">
              已输入 {{ formData.description.length }} / 2000
              字符，建议20-500字符
            </p>
          </div>

          <!-- 服务器标签 -->
          <div class="space-y-2">
            <Label class="required-field">服务器标签</Label>
            <div class="flex flex-wrap gap-2 mb-2">
              <Badge
                v-for="tag in formData.tags"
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
                  filteredTags.length === 1 && addTag(filteredTags[0].name)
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
            <p v-if="errors.tags" class="text-xs text-destructive">
              {{ errors.tags }}
            </p>
            <p class="text-xs text-muted-foreground">
              最多添加5个标签，点击标签即可添加
            </p>
          </div>

          <!-- 官网/宣传网站 -->
          <div class="space-y-2">
            <Label for="website_url">官网/宣传网站</Label>
            <Input
              id="website_url"
              v-model="formData.website_url"
              type="url"
              placeholder="https://example.com"
            />
            <p v-if="errors.website_url" class="text-xs text-destructive">
              {{ errors.website_url }}
            </p>
            <p class="text-xs text-muted-foreground">
              可选，如果有关联网站请填写
            </p>
          </div>

          <!-- 服务器图标 -->
          <div class="space-y-2">
            <Label for="icon_url">服务器图标</Label>
            <Input
              id="icon_url"
              v-model="formData.icon_url"
              type="url"
              placeholder="https://example.com/icon.png"
            />
            <p v-if="errors.icon_url" class="text-xs text-destructive">
              {{ errors.icon_url }}
            </p>
            <p class="text-xs text-muted-foreground">
              建议尺寸 64x64 像素，支持 PNG、JPG、GIF 格式
            </p>

            <!-- 图标预览 -->
            <div
              v-if="formData.icon_url"
              class="mt-2 p-4 border rounded-lg bg-muted/30"
            >
              <p class="text-sm font-medium mb-2">预览：</p>
              <img
                :src="formData.icon_url"
                alt="服务器图标预览"
                class="w-16 h-16 object-cover rounded-lg border"
                @error="handleIconError"
              />
            </div>
          </div>
          <!-- 服务器横幅 -->
          <div class="space-y-2">
            <Label for="banner_url">服务器横幅</Label>
            <Input
              id="banner_url"
              v-model="formData.banner_url"
              placeholder="https://example.com/banner.png"
            />
            <p v-if="errors.banner_url" class="text-xs text-destructive">
              {{ errors.banner_url }}
            </p>
            <p class="text-xs text-muted-foreground">
              可选，建议尺寸 468x60 像素
            </p>
            <!-- 横幅预览 -->
            <div
              v-if="formData.banner_url"
              class="mt-2 p-4 border rounded-lg bg-muted/30"
            >
              <p class="text-sm font-medium mb-2">预览：</p>
              <img
                :src="formData.banner_url"
                alt="服务器横幅预览"
                class="w-full h-full object-cover rounded-lg border"
                @error="
                  $event.target.src = 'https://placehold.co/468x80?text=Banner'
                "
              />
            </div>
          </div>
          <!-- 服务器截图画廊 -->
          <div class="space-y-2">
            <Label>服务器截图</Label>
            <div class="flex gap-2">
              <Input
                v-model="newGalleryUrl"
                type="url"
                placeholder="https://example.com/screenshot.jpg"
                @keyup.enter="addGalleryImage"
              />

              <Button type="button" variant="outline" @click="addGalleryImage">
                <Plus class="h-4 w-4 mr-2" />
                添加
              </Button>
            </div>
            <p v-if="errors.gallery" class="text-xs text-destructive">
              {{ errors.gallery }}
            </p>
            <p class="text-xs text-muted-foreground">
              最多添加10张截图，建议尺寸 1920x1080，支持 JPG、PNG、WEBP 格式
            </p>

            <!-- 画廊预览 -->
            <div v-if="formData.gallery.length > 0" class="mt-4">
              <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                <div
                  v-for="(image, index) in formData.gallery"
                  :key="index"
                  class="relative group"
                >
                  <div
                    class="aspect-video rounded-lg border overflow-hidden bg-muted"
                  >
                    <img
                      :src="image"
                      :alt="`服务器截图 ${index + 1}`"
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
                    class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    @click="removeGalleryImage(index)"
                  >
                    <X class="h-4 w-4" />
                  </Button>
                  <p class="text-xs text-muted-foreground mt-1 truncate">
                    {{ image.split("/").pop()?.slice(0, 20) }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter class="flex justify-between">
          <Button type="button" variant="outline" @click="prevStep">
            <ChevronLeft class="mr-2 h-4 w-4" />
            上一步
          </Button>
          <Button type="button" @click="nextStep" size="lg">
            下一步
            <ChevronRight class="ml-2 h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>

      <!-- 步骤3: 提交审核 -->
      <Card v-if="step === 3">
        <CardHeader>
          <CardTitle>提交审核</CardTitle>
          <CardDescription>
            请确认以下信息无误，提交后我们将尽快审核。
          </CardDescription>
        </CardHeader>
        <CardContent class="space-y-6">
          <!-- 信息预览 -->
          <div class="bg-muted/30 rounded-lg p-6 space-y-4">
            <h3 class="font-semibold">服务器信息预览</h3>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <p class="text-sm text-muted-foreground">服务器名称</p>
                <p class="break-all font-medium">
                  {{ formData.name || "未填写" }}
                </p>
              </div>
              <div>
                <p class="text-sm text-muted-foreground">服务器IP</p>
                <p class="break-all font-medium">
                  {{ formData.ip_address }}:{{ formData.port }}
                </p>
              </div>
              <div>
                <p class="text-sm text-muted-foreground">游戏版本</p>
                <p>
                  {{
                    formData.version.length
                      ? formData.version.join(" / ")
                      : "未指定"
                  }}
                </p>
              </div>
              <div>
                <p class="text-sm text-muted-foreground">服务器类型</p>
                <p>
                  {{
                    serverTypes.find((t) => t.value === formData.server_type)
                      ?.label || "未选择"
                  }}
                  -
                  {{
                    authenticationTypes.find(
                      (t) => t.value === formData.authentication,
                    )?.label || "未选择"
                  }}
                </p>
              </div>
            </div>

            <div>
              <p class="text-sm text-muted-foreground mb-1">服务器标签</p>
              <div class="flex flex-wrap gap-2">
                <Badge
                  v-for="tag in formData.tags"
                  :key="tag"
                  variant="secondary"
                >
                  {{ tag }}
                </Badge>
                <span
                  v-if="formData.tags.length === 0"
                  class="text-sm text-muted-foreground"
                >
                  暂无标签
                </span>
              </div>
            </div>

            <div>
              <p class="text-sm text-muted-foreground mb-1">服务器描述</p>
              <p class="text-sm whitespace-pre-wrap">
                {{ formData.description || "暂无描述" }}
              </p>
            </div>

            <div v-if="formData.website_url">
              <p class="text-sm text-muted-foreground mb-1">官方网站</p>
              <a
                :href="formData.website_url"
                target="_blank"
                class="text-sm text-primary hover:underline"
              >
                {{ formData.website_url }}
              </a>
            </div>
          </div>

          <!-- 审核须知 -->
          <Alert>
            <AlertCircle class="h-4 w-4" />
            <AlertTitle>提交前请确认</AlertTitle>
            <AlertDescription>
              <ul class="list-disc list-inside text-sm space-y-1 mt-2">
                <li>服务器信息真实有效，无虚假宣传</li>
                <li>服务器内容符合社区守则，无违规内容</li>
                <li>已阅读并同意服务条款和隐私政策</li>
                <li>审核通常需要24-48小时，请耐心等待</li>
              </ul>
            </AlertDescription>
          </Alert>
        </CardContent>
        <CardFooter class="flex justify-between">
          <Button variant="outline" @click="prevStep">
            <ChevronLeft class="mr-2 h-4 w-4" />
            返回修改
          </Button>
          <Button
            type="submit"
            :disabled="submitting"
            size="lg"
            class="bg-green-600 hover:bg-green-700"
          >
            <Loader2 v-if="submitting" class="mr-2 h-4 w-4 animate-spin" />
            {{ submitting ? "提交中..." : "确认提交审核" }}
          </Button>
        </CardFooter>
      </Card>
    </form>

    <!-- 帮助信息 -->
    <Card class="mt-8">
      <CardHeader>
        <CardTitle class="text-sm">提交须知</CardTitle>
      </CardHeader>
      <CardContent class="text-sm text-muted-foreground">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="flex items-start gap-2">
            <div class="bg-primary/10 p-1.5 rounded-full">
              <Shield class="h-4 w-4 text-primary" />
            </div>
            <div>
              <p class="font-medium text-foreground">审核机制</p>
              <p class="text-xs">所有服务器提交后均需审核，确保信息真实有效</p>
            </div>
          </div>
          <div class="flex items-start gap-2">
            <div class="bg-primary/10 p-1.5 rounded-full">
              <Clock class="h-4 w-4 text-primary" />
            </div>
            <div>
              <p class="font-medium text-foreground">审核时间</p>
              <p class="text-xs">通常24-48小时内完成审核，请耐心等待</p>
            </div>
          </div>
          <div class="flex items-start gap-2">
            <div class="bg-primary/10 p-1.5 rounded-full">
              <Edit class="h-4 w-4 text-primary" />
            </div>
            <div>
              <p class="font-medium text-foreground">信息修改</p>
              <p class="text-xs">审核通过后可再次编辑，修改后需重新审核</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
.required-field::after {
  content: "*";
  color: hsl(var(--destructive));
  margin-left: 4px;
}
</style>

<script setup lang="ts">
import { toast } from "vue-sonner";
import {
  Loader2,
  Plus,
  X,
  Server,
  ChevronLeft,
  ChevronRight,
  Globe,
  Tag,
  Image,
} from "lucide-vue-next";

definePageMeta({
  layout: "default",
});
useHead({ title: "提交服务器" });

const supabase = useSupabaseClient();
const user = useSupabaseUser();

const loading = ref(false);
const step = ref(1); // 分步表单步骤

// 表单数据
const formData = ref({
  name: "",
  description: "",
  ip_address: "",
  port: 25565,
  version: "",
  server_type: "java",
  authentication: "offline",
  website_url: "",
  tags: [] as string[],
  banner_url: "",
});

// 错误状态
const errors = ref({
  name: "",
  ip_address: "",
  description: "",
  tags: "",
});

// 服务器类型选项
const serverTypes = [
  { value: "java", label: "JAVA版", icon: "☕️" },
  { value: "bedrock", label: "基岩版", icon: "📱" },
  { value: "geyser", label: "互通", icon: "🔁" },
];

// 服务器版本选项
const mcVersions = [
  "1.21.4",
  "1.21.3",
  "1.21.2",
  "1.21.1",
  "1.20.4",
  "1.20.1",
  "1.19.4",
  "1.18.2",
  "1.17.1",
  "1.16.5",
  "1.12.2",
  "1.8.9",
  "其他版本",
];

// 认证方式选项
const authenticationTypes = [
  {
    value: "online",
    label: "正版登录",
    icon: "🔐",
    description: "仅允许正版玩家进入",
  },
  {
    value: "offline",
    label: "离线登录",
    icon: "🔓",
    description: "允许非正版玩家进入",
  },
  {
    value: "yggdrasil",
    label: "外置登录",
    icon: "🔑",
    description: "支持外置认证系统",
  },
  {
    value: "oauth",
    label: "第三方登录",
    icon: "🌐",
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
    const { data, error } = await supabase
      .from("server_tags")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) throw error;
    availableTags.value = data || [];
  } catch (error) {
    console.error("获取标签失败:", error);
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
};

// 移除标签
const removeTag = (tagName: string) => {
  formData.value.tags = formData.value.tags.filter((t) => t !== tagName);
};

// 验证表单
const validateForm = () => {
  let isValid = true;
  errors.value = { name: "", ip_address: "", description: "", tags: "" };

  // 验证服务器名称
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

  // 验证IP地址
  const ipPattern =
    /^(\d{1,3}\.){3}\d{1,3}$|^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9](?:\.[a-zA-Z]{2,})+$/;
  if (!formData.value.ip_address.trim()) {
    errors.value.ip_address = "服务器IP不能为空";
    isValid = false;
  } else if (!ipPattern.test(formData.value.ip_address)) {
    errors.value.ip_address = "请输入有效的IP地址或域名";
    isValid = false;
  }

  // 验证描述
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

  // 验证标签
  if (formData.value.tags.length === 0) {
    errors.value.tags = "至少选择一个标签";
    isValid = false;
  }

  return isValid;
};

// 提交服务器
const submitServer = async () => {
  if (!validateForm()) {
    toast.error("请完善服务器信息");
    return;
  }

  loading.value = true;

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("请先登录");
      return;
    }

    const { data, error } = await supabase
      .from("servers")
      .insert({
        name: formData.value.name,
        description: formData.value.description,
        ip_address: formData.value.ip_address,
        port: formData.value.port,
        version: formData.value.version || null,
        server_type: formData.value.server_type,
        authentication: formData.value.authentication,
        website_url: formData.value.website_url || null,
        tags: formData.value.tags,
        banner_url: formData.value.banner_url || null,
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
    loading.value = false;
  }
};

// 下一步
const nextStep = () => {
  if (step.value === 1) {
    if (!formData.value.name || !formData.value.ip_address) {
      toast.error("请填写服务器名称和IP地址");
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
    <h1 class="text-2xl font-semibold">提交你的服务器</h1>
    <p class="text-muted-foreground mt-2">
      填写服务器信息，提交后我们将尽快审核。审核通过后即可在列表中展示。
    </p>
  </div>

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
          :class="step >= i ? 'bg-primary text-primary-foreground' : 'bg-muted'"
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
            <Label for="ip_address" class="required-field">服务器IP/域名</Label>
            <Input
              id="ip_address"
              v-model="formData.ip_address"
              placeholder="play.example.com 或 123.456.78.90"
              :class="{ 'border-destructive': errors.ip_address }"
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
            <p class="text-xs text-muted-foreground">默认25565</p>
          </div>
        </div>

        <!-- 服务器版本 -->
        <div class="space-y-2">
          <Label for="version">支持版本</Label>
          <Select v-model="formData.version">
            <SelectTrigger>
              <SelectValue placeholder="选择服务器版本" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>游戏版本</SelectLabel>
                <SelectItem v-for="v in mcVersions" :key="v" :value="v">
                  {{ v }}
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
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
                'border-primary bg-primary/10':
                  formData.server_type === type.value,
              }"
              @click="formData.server_type = type.value"
            >
              <span class="mr-2">{{ type.icon }}</span>
              {{ type.label }}
            </Button>
          </div>
        </div>

        <div class="space-y-2">
          <Label for="authentication">认证方式</Label>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Button
              v-for="type in authenticationTypes"
              :key="type.value"
              type="button"
              variant="outline"
              class="justify-start h-auto py-3"
              :class="{
                'border-primary bg-primary/10':
                  formData.authentication === type.value,
              }"
              @click="formData.authentication = type.value"
            >
              <div class="flex flex-col items-start">
                <div class="flex items-center">
                  <span class="mr-2">{{ type.icon }}</span>
                  <span class="font-medium">{{ type.label }}</span>
                </div>
                <span class="text-xs text-muted-foreground mt-1">{{
                  type.description
                }}</span>
              </div>
            </Button>
          </div>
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
            已输入 {{ formData.description.length }} / 2000 字符，建议20-500字符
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
          <p class="text-xs text-muted-foreground">
            可选，如果有关联网站请填写
          </p>
        </div>

        <!-- 服务器横幅 -->
        <div class="space-y-2">
          <Label for="banner_url">服务器横幅</Label>
          <Input
            id="banner_url"
            v-model="formData.banner_url"
            placeholder="https://example.com/banner.png"
          />
          <p class="text-xs text-muted-foreground">
            可选，建议尺寸 468x60 像素
          </p>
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
              <p class="break-words font-medium">
                {{ formData.name || "未填写" }}
              </p>
            </div>
            <div>
              <p class="text-sm text-muted-foreground">服务器IP</p>
              <p class="break-words font-medium">
                {{ formData.ip_address }}:{{ formData.port }}
              </p>
            </div>
            <div>
              <p class="text-sm text-muted-foreground">游戏版本</p>
              <p>{{ formData.version || "未指定" }}</p>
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
          :disabled="loading"
          size="lg"
          class="bg-green-600 hover:bg-green-700"
        >
          <Loader2 v-if="loading" class="mr-2 h-4 w-4 animate-spin" />
          {{ loading ? "提交中..." : "确认提交审核" }}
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
</template>

<style scoped>
.required-field::after {
  content: "*";
  color: hsl(var(--destructive));
  margin-left: 4px;
}
</style>

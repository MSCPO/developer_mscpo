<script setup lang="ts">
import { CheckCircle, XCircle, Mail } from "lucide-vue-next";

definePageMeta({ layout: "auth" });
useHead({ title: "邮箱确认" });

const route = useRoute();
const user = useSupabaseUser();
const supabase = useSupabaseClient();

const loading = ref(true);
const status = ref<"success" | "error" | "pending">("pending");
const message = ref("");

// 处理邮箱确认
const handleEmailConfirmation = async () => {
  // 检查 URL 参数（Supabase 重定向后会带参数）
  const type = route.query.type as string;

  // 如果用户已经登录，说明验证成功
  if (user.value) {
    status.value = "success";
    message.value = "邮箱验证成功！您已自动登录。";
    loading.value = false;
    return;
  }

  // 如果没有用户登录，但有错误参数
  if (route.query.error) {
    status.value = "error";
    message.value = decodeURIComponent(route.query.error as string);
    loading.value = false;
    return;
  }

  // 如果没有任何参数，显示等待状态
  if (!route.query.type) {
    status.value = "pending";
    message.value = "请点击邮件中的确认链接完成验证";
    loading.value = false;
    return;
  }

  // 处理其他情况
  status.value = "error";
  message.value = "验证过程中出现错误";
  loading.value = false;
};

// 监听用户状态变化
watch(user, (newUser) => {
  if (newUser) {
    status.value = "success";
    message.value = "邮箱验证成功！您已自动登录。";
    loading.value = false;

    // 2秒后自动跳转
    setTimeout(() => {
      navigateTo("/");
    }, 2000);
  }
});

// 页面加载时处理
onMounted(() => {
  handleEmailConfirmation();
});
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col items-center gap-2">
      <a href="#" class="flex flex-col items-center gap-2 font-medium">
        <div class="flex h-8 w-8 items-center justify-center rounded-md">
          <img src="assets/logo.webp" />
        </div>
        <span class="sr-only">MSCPO_OSP</span>
      </a>
      <h1 class="text-xl font-bold">邮箱确认</h1>
    </div>

    <!-- 主要内容 -->
    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-col items-center text-center gap-4">
          <!-- 加载状态 -->
          <div v-if="loading" class="flex flex-col items-center gap-3">
            <div
              class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"
            ></div>
            <p class="text-sm text-muted-foreground">正在处理邮箱验证...</p>
          </div>

          <!-- 成功状态 -->
          <div
            v-else-if="status === 'success'"
            class="flex flex-col items-center gap-3"
          >
            <div
              class="flex items-center justify-center w-12 h-12 rounded-full bg-green-100"
            >
              <CheckCircle class="h-6 w-6 text-green-600" />
            </div>
            <h3 class="text-lg font-semibold">验证成功</h3>
            <p class="text-sm text-muted-foreground">{{ message }}</p>
            <p class="text-xs text-muted-foreground">正在自动跳转到首页...</p>
            <Button @click="navigateTo('/')" class="mt-2">
              立即前往首页
            </Button>
          </div>

          <!-- 错误状态 -->
          <div
            v-else-if="status === 'error'"
            class="flex flex-col items-center gap-3"
          >
            <div
              class="flex items-center justify-center w-12 h-12 rounded-full bg-red-100"
            >
              <XCircle class="h-6 w-6 text-red-600" />
            </div>
            <h3 class="text-lg font-semibold">验证失败</h3>
            <p class="text-sm text-muted-foreground">{{ message }}</p>
            <div class="flex gap-2 mt-2">
              <Button variant="outline" @click="navigateTo('/auth/register')">
                重新注册
              </Button>
              <Button @click="navigateTo('/auth/login')"> 返回登录 </Button>
            </div>
          </div>

          <!-- 等待状态 -->
          <div v-else class="flex flex-col items-center gap-3">
            <div
              class="flex items-center justify-center w-12 h-12 rounded-full bg-blue-100"
            >
              <Mail class="h-6 w-6 text-blue-600" />
            </div>
            <h3 class="text-lg font-semibold">等待确认</h3>
            <p class="text-sm text-muted-foreground">{{ message }}</p>
            <Button @click="navigateTo('/auth/login')" class="mt-2">
              返回登录
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 帮助信息 -->
    <Card v-if="status === 'pending' || status === 'error'">
      <CardHeader>
        <CardTitle class="text-sm">需要帮助？</CardTitle>
      </CardHeader>
      <CardContent class="text-sm text-muted-foreground">
        <ul class="space-y-2">
          <li>• 没有收到确认邮件？请检查垃圾邮件文件夹</li>
          <li>• 确认链接通常在24小时内有效</li>
          <li>• 如果问题持续存在，请尝试重新注册</li>
        </ul>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { CheckCircle, XCircle, Mail, Loader2 } from "lucide-vue-next";

definePageMeta({ layout: "auth" });
useHead({ title: "邮箱确认" });

const supabase = useSupabaseClient();
const user = useSupabaseUser();
const route = useRoute();

const loading = ref(true);
const status = ref<"success" | "error" | "pending">("pending");
const message = ref("正在处理邮箱验证...");
const resending = ref(false);
const authType = ref<string | null>(null);

// ============================
// 监听用户 session
// ============================
watch(
  user,
  (newUser) => {
    if (newUser && authType.value !== "recovery") {
      status.value = "success";
      message.value = "邮箱验证成功！您已自动登录。";
      loading.value = false;

      // 清除缓存邮箱
      localStorage.removeItem("pendingEmail");

      setTimeout(() => {
        navigateTo("/");
      }, 5000);
    }
  },
  { immediate: true },
);

// ============================
// 页面加载逻辑
// ============================
onMounted(async () => {
  const tokenHash = route.query.token_hash as string;
  const type = route.query.type as string;
  const next = (route.query.next as string) || "/";

  authType.value = type;

  // 处理密码重置流程
  if (type === "recovery" && tokenHash) {
    loading.value = true;
    message.value = "正在验证密码重置链接...";

    try {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: "recovery",
      });

      if (error) throw error;

      // 验证成功，跳转到设置新密码页面
      status.value = "success";
      message.value = "验证成功，正在跳转到设置新密码页面...";
      loading.value = false;

      setTimeout(() => {
        navigateTo(next);
      }, 1500);
      return;
    } catch (err: any) {
      status.value = "error";
      message.value = err.message || "验证失败，请重新申请密码重置";
      loading.value = false;
      return;
    }
  }

  // 处理邮箱验证流程
  if (type === "signup" && tokenHash) {
    loading.value = true;
    message.value = "正在验证邮箱...";

    try {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: "signup",
      });

      if (error) throw error;

      status.value = "success";
      message.value = "邮箱验证成功！您已自动登录。";
      loading.value = false;

      localStorage.removeItem("pendingEmail");

      setTimeout(() => {
        navigateTo("/");
      }, 2000);
      return;
    } catch (err: any) {
      status.value = "error";
      message.value = err.message || "验证失败，请重新注册";
      loading.value = false;
      return;
    }
  }

  // 给 supabase 一点时间恢复 session
  setTimeout(() => {
    if (!user.value) {
      status.value = "pending";
      message.value = "请点击邮件中的确认链接完成验证";
      loading.value = false;
    }
  }, 1500);
});

// ============================
// 重新发送验证邮件
// ============================
const resendEmail = async () => {
  const email = localStorage.getItem("pendingEmail");

  if (!email) {
    status.value = "error";
    message.value = "无法获取邮箱地址，请重新注册";
    return;
  }

  try {
    resending.value = true;

    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
    });

    if (error) throw error;

    status.value = "pending";
    message.value = "验证邮件已重新发送，请检查邮箱";
  } catch (err: any) {
    status.value = "error";
    message.value = err.message || "发送失败，请稍后重试";
  } finally {
    resending.value = false;
  }
};
</script>

<template>
  <div class="flex flex-col gap-6">
    <!-- 顶部 -->
    <div class="flex flex-col items-center gap-2">
      <div class="flex h-10 w-10 items-center justify-center rounded-md">
        <img src="/assets/logo.webp" alt="logo" />
      </div>
      <h1 class="text-xl font-semibold">
        {{ authType === "recovery" ? "密码重置" : "邮箱确认" }}
      </h1>
    </div>

    <!-- 主卡片 -->
    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-col items-center text-center gap-4">
          <!-- 加载 -->
          <div v-if="loading" class="flex flex-col items-center gap-3">
            <Spinner class="size-10" />
            <p class="text-sm text-muted-foreground">
              {{ authType === "recovery" ? "正在验证密码重置链接..." : "正在处理邮箱验证..." }}
            </p>
          </div>

          <!-- 成功 -->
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
            <p class="text-sm text-muted-foreground">
              {{ message }}
            </p>
            <p class="text-xs text-muted-foreground">正在跳转到首页...</p>

            <Button class="mt-2" @click="navigateTo('/')">
              立即前往首页
            </Button>
          </div>

          <!-- 错误 -->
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
            <p class="text-sm text-muted-foreground">
              {{ message }}
            </p>

            <div class="flex gap-2 mt-2">
              <Button
                variant="outline"
                :disabled="resending"
                @click="resendEmail"
              >
                <Loader2 v-if="resending" class="mr-2 h-4 w-4 animate-spin" />
                重新发送邮件
              </Button>

              <Button @click="navigateTo('/auth/register')"> 返回注册 </Button>
            </div>
          </div>

          <!-- 等待 -->
          <div v-else class="flex flex-col items-center gap-3">
            <div
              class="flex items-center justify-center w-12 h-12 rounded-full bg-blue-100"
            >
              <Mail class="h-6 w-6 text-blue-600" />
            </div>

            <h3 class="text-lg font-semibold">等待确认</h3>
            <p class="text-sm text-muted-foreground">
              {{ message }}
            </p>

            <Button
              variant="outline"
              :disabled="resending"
              class="mt-2"
              @click="resendEmail"
            >
              <Loader2 v-if="resending" class="mr-2 h-4 w-4 animate-spin" />
              重新发送邮件
            </Button>

            <Button
              variant="ghost"
              class="text-xs"
              @click="navigateTo('/auth/login')"
            >
              返回登录
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 帮助 -->
    <Card v-if="status !== 'success'">
      <CardHeader>
        <CardTitle class="text-sm">需要帮助？</CardTitle>
      </CardHeader>
      <CardContent class="text-sm text-muted-foreground">
        <ul v-if="authType === 'recovery'" class="space-y-2">
          <li>• 没有收到邮件？请检查垃圾邮件文件夹</li>
          <li>• 重置链接通常在24小时内有效</li>
          <li>• 如多次失败，请尝试重新申请密码重置</li>
        </ul>
        <ul v-else class="space-y-2">
          <li>• 没有收到邮件？请检查垃圾邮件文件夹</li>
          <li>• 确认链接通常在24小时内有效</li>
          <li>• 如多次失败，请尝试重新注册</li>
        </ul>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner";
import { Loader2 } from "lucide-vue-next";

definePageMeta({ layout: "auth" });
useHead({ title: "注册" });

const loading = ref(false);
const email = ref("");
const password = ref("");
const username = ref("");
const captchaToken = ref("");
const captchaResetKey = ref(0);
const runtimeConfig = useRuntimeConfig();

// 使用 Supabase 用户
const user = useSupabaseUser();
const supabase = useSupabaseClient();

// 监听用户状态，如果已登录则跳转到首页
watch(
  user,
  (newUser) => {
    if (newUser) {
      toast.success("注册成功，正在跳转...");
      navigateTo("/");
    }
  },
  { immediate: true },
);

const HandleRegister = async () => {
  if (!runtimeConfig.public.hcaptchaSiteKey) {
    toast.error("当前未配置 hCaptcha，请先完成站点配置");
    return;
  }

  if (password.value.length < 6) {
    toast.error("密码长度至少为6位");
    return;
  }

  if (!captchaToken.value) {
    toast.error("请先完成人机验证");
    return;
  }

  loading.value = true;
  try {
    const { data, error } = await supabase.auth.signUp({
      email: email.value,
      password: password.value,
      options: {
        captchaToken: captchaToken.value,
        data: {
          username: username.value,
          full_name: username.value,
        },
        emailRedirectTo: `${window.location.origin}/auth/confirm`,
      },
    });

    if (error) throw error;

    if (data.user && !data.user.identities?.length) {
      captchaResetKey.value += 1;
      toast.error("该邮箱已被注册");
      return;
    }
    localStorage.setItem("pendingEmail", email.value);
    toast.success("请检查您的邮箱以验证账户");
    navigateTo("/auth/login");
  } catch (error: any) {
    console.error("Register failed:", error);

    // 根据 Supabase 错误码提供更友好的错误提示
    let errorMessage = "注册失败，请重试";
    if (error.message?.includes("User already registered")) {
      errorMessage = "该邮箱已被注册";
    } else if (error.message?.includes("Password should be at least")) {
      errorMessage = "密码长度不足";
    } else if (error.message?.includes("Invalid email")) {
      errorMessage = "邮箱格式不正确";
    } else if (error.message?.includes("Too many requests")) {
      errorMessage = "请求过于频繁，请稍后再试";
    }

    captchaResetKey.value += 1;
    toast.error(errorMessage);
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="flex flex-col gap-6">
    <form @submit.prevent="HandleRegister">
      <div class="flex flex-col gap-6">
        <div class="flex flex-col items-center gap-2">
          <a href="#" class="flex flex-col items-center gap-2 font-medium">
            <div class="flex h-8 w-8 items-center justify-center rounded-md">
              <img src="assets/logo.webp" />
            </div>
            <span class="sr-only">MSCPO_OSP</span>
          </a>
          <h1 class="text-xl font-bold">欢迎来到MSCPO创作者平台</h1>
          <div class="text-center text-sm">
            已有账号？
            <NuxtLink to="/auth/login" class="underline underline-offset-4">
              登录
            </NuxtLink>
          </div>
        </div>

        <div class="flex flex-col gap-3">
          <!-- 用户名输入 -->
          <div class="grid gap-2">
            <Label for="username">用户名</Label>
            <Input
              id="username"
              type="text"
              v-model="username"
              placeholder="请输入用户名"
              required
            />
          </div>

          <!-- 邮箱输入 -->
          <div class="grid gap-2">
            <Label for="email">邮箱</Label>
            <Input
              id="email"
              type="email"
              v-model="email"
              placeholder="m@example.com"
              required
            />
          </div>

          <!-- 密码输入 -->
          <div class="grid gap-2">
            <Label for="password">密码</Label>
            <Input
              id="password"
              type="password"
              v-model="password"
              placeholder="••••••••"
              required
            />
          </div>

          <HCaptchaField
            v-model="captchaToken"
            :reset-key="captchaResetKey"
            @error="toast.error"
          />

          <!-- 注册按钮 -->
          <Button
            variant="default"
            type="submit"
            :disabled="loading || !captchaToken"
            class="w-full"
          >
            <Loader2 v-if="loading" class="w-4 h-4 mr-2 animate-spin" />
            注册
          </Button>
        </div>

        <div
          class="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border"
        >
          <span class="relative z-10 bg-background px-2 text-muted-foreground">
            或
          </span>
        </div>

        <!-- 第三方登录 -->
        <div class="grid gap-4 sm:grid-cols-2">
          <Button
            variant="outline"
            type="button"
            @click="supabase.auth.signInWithOAuth({ provider: 'github' })"
            class="w-full"
          >
            <svg class="w-4 h-4 mr-2" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"
              />
            </svg>
            通过 GitHub 注册
          </Button>
        </div>
      </div>
    </form>

    <div
      class="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary"
    >
      点击注册即表示您同意我们的
      <a href="#">服务条款</a> 和 <a href="#">隐私政策</a>。
    </div>
  </div>
</template>

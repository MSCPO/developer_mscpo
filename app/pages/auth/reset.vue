<script setup lang="ts">
import { toast } from "vue-sonner";
import { Loader2, Mail } from "lucide-vue-next";

definePageMeta({ layout: "auth" });
useHead({ title: "重置密码" });

const loading = ref(false);
const email = ref("");
const captchaToken = ref("");
const captchaResetKey = ref(0);
const emailSent = ref(false);

const user = useSupabaseUser();
const supabase = useSupabaseClient();
const runtimeConfig = useRuntimeConfig();

watch(
  user,
  (newUser) => {
    if (newUser) {
      navigateTo("/");
    }
  },
  { immediate: true },
);

const handleResetPassword = async () => {
  if (!runtimeConfig.public.hcaptchaSiteKey) {
    toast.error("当前未配置 hCaptcha，请先完成站点配置");
    return;
  }

  if (!captchaToken.value) {
    toast.error("请先完成人机验证");
    return;
  }

  loading.value = true;
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email.value, {
      redirectTo: `${window.location.origin}/auth/update-password`,
      captchaToken: captchaToken.value,
    });

    if (error) throw error;

    emailSent.value = true;
    toast.success("重置密码邮件已发送，请检查邮箱");
  } catch (error: any) {
    console.error("Reset password failed:", error);

    let errorMessage = error.message
    if (error.message?.includes("Unable to validate email address")) {
      errorMessage = "邮箱格式不正确";
    } else if (error.message?.includes("Email not found")) {
      errorMessage = "该邮箱未注册";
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
    <form @submit.prevent="handleResetPassword">
      <div class="flex flex-col gap-6">
        <div class="flex flex-col items-center gap-2">
          <a href="#" class="flex flex-col items-center gap-2 font-medium">
            <div class="flex h-8 w-8 items-center justify-center rounded-md">
              <img src="assets/logo.webp" />
            </div>
            <span class="sr-only">MSCPO_OSP</span>
          </a>
          <h1 class="text-xl font-bold">重置密码</h1>
          <div class="text-center text-sm text-muted-foreground">
            输入您的注册邮箱，我们将发送重置密码链接
          </div>
        </div>

        <!-- 邮件已发送提示 -->
        <Card v-if="emailSent">
          <CardContent class="pt-6">
            <div class="flex flex-col items-center text-center gap-4">
              <div
                class="flex items-center justify-center w-12 h-12 rounded-full bg-green-100"
              >
                <Mail class="h-6 w-6 text-green-600" />
              </div>
              <h3 class="text-lg font-semibold">邮件已发送</h3>
              <p class="text-sm text-muted-foreground">
                我们已向 <span class="font-medium">{{ email }}</span> 发送了重置密码链接
              </p>
              <p class="text-xs text-muted-foreground">
                请检查您的收件箱和垃圾邮件文件夹
              </p>
              <Button
                variant="outline"
                class="mt-2"
                @click="navigateTo('/auth/login')"
              >
                返回登录
              </Button>
            </div>
          </CardContent>
        </Card>

        <!-- 重置密码表单 -->
        <div v-else class="flex flex-col gap-6">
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

          <HCaptchaField
            v-model="captchaToken"
            :reset-key="captchaResetKey"
            @error="toast.error"
          />

          <Button
            variant="default"
            type="submit"
            :disabled="loading || !captchaToken"
            class="w-full"
          >
            <Loader2 v-if="loading" class="w-4 h-4 mr-2 animate-spin" />
            发送重置邮件
          </Button>

          <div class="text-center">
            <Button
              variant="ghost"
              class="text-sm"
              @click="navigateTo('/auth/login')"
            >
              返回登录
            </Button>
          </div>
        </div>
      </div>
    </form>
  </div>
</template>

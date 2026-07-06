<script setup lang="ts">
import { toast } from "vue-sonner";
import { Loader2, CheckCircle, XCircle } from "lucide-vue-next";

definePageMeta({ layout: "auth" });
useHead({ title: "设置新密码" });

const loading = ref(false);
const newPassword = ref("");
const confirmPassword = ref("");
const captchaToken = ref("");
const captchaResetKey = ref(0);
const status = ref<"success" | "error" | "pending">("pending");

const user = useSupabaseUser();
const supabase = useSupabaseClient();
const runtimeConfig = useRuntimeConfig();

const handleUpdatePassword = async () => {
  if (newPassword.value !== confirmPassword.value) {
    toast.error("两次输入的密码不一致");
    return;
  }

  if (newPassword.value.length < 6) {
    toast.error("密码长度至少6位");
    return;
  }
  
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
    const { error } = await supabase.auth.updateUser({
      password: newPassword.value,
      captchaToken: captchaToken.value,
    });

    if (error) throw error;

    status.value = "success";
    toast.success("密码更新成功");
  } catch (error: any) {
    console.error("Update password failed:", error);

    let errorMessage = "更新失败，请重试";
    if (error.message?.includes("New password should be different")) {
      errorMessage = "新密码不能与旧密码相同";
    } else if (error.message?.includes("Password should be at least")) {
      errorMessage = "密码长度不足";
    }
    captchaResetKey.value += 1;
    status.value = "error";
    toast.error(errorMessage);
  } finally {
    loading.value = false;
  }
};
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
      <h1 class="text-xl font-bold">设置新密码</h1>
    </div>

    <!-- 成功状态 -->
    <Card v-if="status === 'success'">
      <CardContent class="pt-6">
        <div class="flex flex-col items-center text-center gap-4">
          <div
            class="flex items-center justify-center w-12 h-12 rounded-full bg-green-100"
          >
            <CheckCircle class="h-6 w-6 text-green-600" />
          </div>
          <h3 class="text-lg font-semibold">密码更新成功</h3>
          <p class="text-sm text-muted-foreground">
            您的密码已成功更新，请使用新密码登录
          </p>
          <Button class="mt-2" @click="navigateTo('/auth/login')">
            前往登录
          </Button>
        </div>
      </CardContent>
    </Card>

    <!-- 错误状态 -->
    <Card v-else-if="status === 'error'">
      <CardContent class="pt-6">
        <div class="flex flex-col items-center text-center gap-4">
          <div
            class="flex items-center justify-center w-12 h-12 rounded-full bg-red-100"
          >
            <XCircle class="h-6 w-6 text-red-600" />
          </div>
          <h3 class="text-lg font-semibold">更新失败</h3>
          <p class="text-sm text-muted-foreground">
            密码更新失败，请重试
          </p>
          <div class="flex gap-2 mt-2">
            <Button variant="outline" @click="status = 'pending'">
              重试
            </Button>
            <Button @click="navigateTo('/auth/login')">
              返回登录
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 更新密码表单 -->
    <form v-else @submit.prevent="handleUpdatePassword">
      <div class="flex flex-col gap-6">
        <div class="grid gap-2">
          <Label for="newPassword">新密码</Label>
          <Input
            id="newPassword"
            type="password"
            v-model="newPassword"
            placeholder="••••••••"
            required
            minlength="6"
          />
          <p class="text-xs text-muted-foreground">密码长度至少6位</p>
        </div>

        <div class="grid gap-2">
          <Label for="confirmPassword">确认新密码</Label>
          <Input
            id="confirmPassword"
            type="password"
            v-model="confirmPassword"
            placeholder="••••••••"
            required
            minlength="6"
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
          :disabled="loading || !newPassword || !confirmPassword"
          class="w-full"
        >
          <Loader2 v-if="loading" class="w-4 h-4 mr-2 animate-spin" />
          更新密码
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
    </form>
  </div>
</template>

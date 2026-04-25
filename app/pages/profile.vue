<!-- pages/profile.vue -->
<template>
  <Card>
    <CardHeader>
      <CardTitle>个人资料</CardTitle>
      <CardDescription> 管理您的账户信息和密码 </CardDescription>
    </CardHeader>

    <CardContent class="space-y-6">
      <!-- 资料表单 -->
      <form @submit.prevent="updateProfile" class="space-y-4">
        <div class="space-y-2">
          <Label for="email">电子邮箱</Label>
          <p class="text-xs text-muted-foreground">邮箱无法修改</p>
        </div>

        <div class="space-y-2">
          <Label for="fullName">昵称</Label>
          <Input
            id="fullName"
            v-model="profileForm.fullName"
            placeholder="你的昵称"
          />
        </div>

        <div class="pt-2">
          <Button type="submit" :disabled="updatingProfile">
            {{ updatingProfile ? "保存中..." : "保存资料" }}
          </Button>
        </div>

        <!-- 操作反馈 -->
        <Alert v-if="message" :variant="messageType">
          <AlertDescription>{{ message }}</AlertDescription>
        </Alert>
      </form>

      <!-- 修改密码区域 -->
      <Separator />
      <div>
        <h3 class="text-lg font-medium mb-4">修改密码</h3>
        <form @submit.prevent="updatePassword" class="space-y-4">
          <div class="space-y-2">
            <Label for="currentPassword">当前密码</Label>
            <Input
              id="currentPassword"
              type="password"
              v-model="passwordForm.currentPassword"
              required
            />
          </div>
          <div class="space-y-2">
            <Label for="newPassword">新密码</Label>
            <Input
              id="newPassword"
              type="password"
              v-model="passwordForm.newPassword"
              required
            />
          </div>
          <div class="space-y-2">
            <Label for="confirmPassword">确认新密码</Label>
            <Input
              id="confirmPassword"
              type="password"
              v-model="passwordForm.confirmPassword"
              required
            />
          </div>
          <Button type="submit" variant="outline" :disabled="updatingPassword">
            {{ updatingPassword ? "更新中..." : "更新密码" }}
          </Button>
        </form>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner";
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSupabaseClient, useSupabaseUser } from "#imports";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";

const supabase = useSupabaseClient();
const user = useSupabaseUser();
const router = useRouter();

// 表单状态
const profileForm = ref({
  fullName: "",
});
const passwordForm = ref({
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
});

// UI 状态
const updatingProfile = ref(false);
const updatingPassword = ref(false);

// 初始化表单数据
onMounted(() => {
  if (user.value) {
    profileForm.value.fullName = user.value.user_metadata?.full_name || "";
  }
});

// 更新个人资料（只有昵称）
async function updateProfile() {
  if (!user.value) return;

  updatingProfile.value = true;
  const { error } = await supabase.auth.updateUser({
    data: {
      full_name: profileForm.value.fullName,
    },
  });

  if (error) {
    toast.error(error.message);
  } else {
    toast.success("资料变更成功");
    await supabase.auth.refreshSession();
  }
  updatingProfile.value = false;
}

// 修改密码（需要先使用当前密码重新认证）
async function updatePassword() {
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    toast.warn("新密码与确认密码不一致");
    return;
  }

  if (passwordForm.value.newPassword.length < 6) {
    toast.warn("新密码长度至少6位");
    return;
  }

  updatingPassword.value = true;

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: user.value!.email!,
    password: passwordForm.value.currentPassword,
  });

  if (signInError) {
    toast.warn("当前密码错误");
    updatingPassword.value = false;
    return;
  }

  // 更新密码
  const { error } = await supabase.auth.updateUser({
    password: passwordForm.value.newPassword,
  });

  if (error) {
    showMessage(error.message, true);
  } else {
    toast.success("密码更新成功，请重新登录");
    await supabase.auth.signOut();
    router.push("/login");
  }
  updatingPassword.value = false;
}
</script>

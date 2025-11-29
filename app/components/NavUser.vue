<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue-sonner";

import {
  BadgeCheck,
  Bell,
  ChevronsUpDown,
  CreditCard,
  LogOut,
  Sparkles,
} from "lucide-vue-next";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

import { Skeleton } from "@/components/ui/skeleton";

const router = useRouter();
const { isMobile } = useSidebar();

// 使用 Supabase 用户状态
const user = useSupabaseUser();
const supabase = useSupabaseClient();

const loading = ref(true);
const userProfile = ref<any>(null);

// 从 Supabase user 对象提取用户信息
const extractUserProfile = () => {
  if (!user.value) {
    userProfile.value = null;
    loading.value = false;
    return;
  }

  try {
    const userData = user.value;
    userProfile.value = {
      id: userData.id,
      name:
        userData.user_metadata?.full_name ||
        userData.user_metadata?.name ||
        userData.user_metadata?.user_name ||
        userData.email?.split("@")[0] ||
        "用户",
      email: userData.email,
      avatar:
        userData.user_metadata?.avatar_url ||
        userData.user_metadata?.avatar ||
        userData.user_metadata?.picture,
    };
  } catch (error) {
    console.error("提取用户信息失败:", error);
    userProfile.value = null;
  } finally {
    loading.value = false;
  }
};

// 监听用户状态变化
watchEffect(() => {
  extractUserProfile();
});

// 初始化 - 确保在客户端运行
onMounted(() => {
  // 确保在客户端才设置加载完成
  if (process.client) {
    loading.value = false;
  }
});

// 退出登录
async function logout() {
  try {
    loading.value = true;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;

    toast.success("已退出登录");
    // 退出后重定向到登录页
    await router.push("/auth/login");
  } catch (error: any) {
    console.error("退出登录失败:", error);
    toast.error(error.message || "退出登录失败");
  } finally {
    loading.value = false;
  }
}

// 跳转到登录页
function goToLogin() {
  router.push("/auth/login");
}
</script>

<template>
  <SidebarMenu>
    <SidebarMenuItem>
      <template v-if="loading">
        <SidebarMenuButton size="lg" disabled>
          <Skeleton class="h-8 w-8 rounded-lg" />
          <div class="grid flex-1 gap-1 text-left text-sm ml-2">
            <Skeleton class="h-4 w-24" />
            <Skeleton class="h-3 w-16" />
          </div>
        </SidebarMenuButton>
      </template>

      <template v-else-if="userProfile && user">
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <SidebarMenuButton
              size="lg"
              class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar class="h-8 w-8 rounded-lg">
                <AvatarImage
                  :src="userProfile.avatar || '/placeholder-avatar.png'"
                  :alt="userProfile.name"
                />
                <AvatarFallback class="rounded-lg">
                  {{ userProfile.name?.charAt(0)?.toUpperCase() || "U" }}
                </AvatarFallback>
              </Avatar>
              <div class="grid flex-1 text-left text-sm leading-tight ml-2">
                <span class="truncate font-medium">{{ userProfile.name }}</span>
                <span class="truncate text-xs text-muted-foreground">{{
                  userProfile.email
                }}</span>
              </div>
              <ChevronsUpDown class="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            class="w-[--reka-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            :side="isMobile ? 'bottom' : 'right'"
            align="end"
            :side-offset="4"
          >
            <DropdownMenuLabel class="p-0 font-normal">
              <div
                class="flex items-center gap-2 px-1 py-1.5 text-left text-sm"
              >
                <Avatar class="h-8 w-8 rounded-lg">
                  <AvatarImage
                    :src="userProfile.avatar || '/placeholder-avatar.png'"
                    :alt="userProfile.name"
                  />
                  <AvatarFallback class="rounded-lg">
                    {{ userProfile.name?.charAt(0)?.toUpperCase() || "U" }}
                  </AvatarFallback>
                </Avatar>
                <div class="grid flex-1 text-left text-sm leading-tight">
                  <span class="truncate font-semibold">{{
                    userProfile.name
                  }}</span>
                  <span class="truncate text-xs text-muted-foreground">{{
                    userProfile.email
                  }}</span>
                </div>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem @click="router.push('/account')">
                <BadgeCheck class="mr-2 size-4" />
                账户信息
              </DropdownMenuItem>
              <DropdownMenuItem @click="router.push('/settings/notifications')">
                <Bell class="mr-2 size-4" />
                通知设置
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />
            <DropdownMenuItem
              @click="logout"
              class="text-destructive focus:text-destructive"
            >
              <LogOut class="mr-2 size-4" />
              退出登录
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </template>

      <template v-else>
        <SidebarMenuButton
          size="lg"
          @click="goToLogin"
          class="cursor-pointer hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <Avatar class="h-8 w-8 rounded-lg">
            <AvatarFallback class="rounded-lg bg-muted">
              <span class="text-muted-foreground">?</span>
            </AvatarFallback>
          </Avatar>
          <div class="ml-2 text-left">
            <span class="text-sm text-muted-foreground">未登录</span>
            <span class="block text-xs text-muted-foreground/70">点击登录</span>
          </div>
        </SidebarMenuButton>
      </template>
    </SidebarMenuItem>
  </SidebarMenu>
</template>

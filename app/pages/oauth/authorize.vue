<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { toast } from "vue-sonner";

const supabase = useSupabaseClient();
const route = useRoute();
const router = useRouter();

definePageMeta({ layout: "auth" });
// 从URL查询参数中获取 authorization_id
const authorizationId = route.query.authorization_id as string;

// 页面状态
const loading = ref(true);
const error = ref<string | null>(null);
const authDetails = ref<{
  client: { id: string; name?: string };
  scope?: string;
  redirect_url?: string;
} | null>(null);

// 初始化：加载授权详情并处理用户状态
onMounted(async () => {
  if (!authorizationId) {
    error.value = "无效的请求：缺少 authorization_id。";
    loading.value = false;
    return;
  }

  try {
    // 1. 获取授权详情
    // 这个调用会返回请求方的信息，以及一个可能的 redirect_url
    const { data, error: detailsError } =
      await supabase.auth.oauth.getAuthorizationDetails(authorizationId);

    if (detailsError) {
      throw new Error(detailsError.message);
    }

    // 如果 data.redirect_url 存在，说明用户之前已经授权过，可以直接重定向回应用
    if (data?.redirect_url) {
      window.location.href = data.redirect_url;
      return; // 停止执行后续代码
    }

    authDetails.value = data;

    // 2. 检查用户是否已登录
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      // 如果未登录，跳转到登录页，并带上当前页面的完整URL以便登录后跳转回来
      const currentPath = `/oauth/authorize?authorization_id=${authorizationId}`;
      router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
      return;
    }
  } catch (err: any) {
    error.value = err.message || "加载授权信息失败";
    console.error(err);
  } finally {
    loading.value = false;
  }
});

// 处理用户同意授权
const handleApprove = async () => {
  if (!authorizationId) return;
  try {
    const { data, error: approveError } =
      await supabase.auth.oauth.approveAuthorization(authorizationId);
    if (approveError) throw approveError;
    // 重定向回第三方应用
    window.location.href = data.redirect_url;
  } catch (err: any) {
    toast.error("授权失败：" + err.message);
  }
};

// 处理用户拒绝授权
const handleDeny = async () => {
  if (!authorizationId) return;
  try {
    const { data, error: denyError } =
      await supabase.auth.oauth.denyAuthorization(authorizationId);
    if (denyError) throw denyError;
    // 重定向回第三方应用，并附带错误信息
    window.location.href = data.redirect_url;
  } catch (err: any) {
    toast.error("操作失败：" + err.message);
  }
};
</script>

<template>
  <div class="container max-w-lg mx-auto py-12">
    <!-- 加载状态 -->
    <div v-if="loading" class="flex justify-center items-center py-12">
      <div
        class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"
      ></div>
      <p class="ml-3 text-muted-foreground">加载授权信息...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="text-center py-12">
      <AlertCircle class="h-12 w-12 mx-auto mb-4 text-destructive opacity-50" />
      <h2 class="text-lg font-semibold mb-2">出错了</h2>
      <p class="text-muted-foreground mb-4">{{ error }}</p>
      <Button @click="router.push('/')">返回首页</Button>
    </div>

    <!-- 授权界面 -->
    <Card v-else-if="authDetails">
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Shield class="h-5 w-5" />
          授权请求
        </CardTitle>
        <CardDescription>
          应用 "{{ authDetails.client.name || authDetails.client.id }}"
          请求访问你的账户
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-6">
        <!-- 请求权限列表 -->
        <div v-if="authDetails.scope">
          <h3 class="text-sm font-medium mb-2">请求的权限：</h3>
          <div class="bg-muted/30 rounded-lg p-4 space-y-2">
            <div
              v-for="scope in authDetails.scope.split(' ')"
              :key="scope"
              class="flex items-center gap-2"
            >
              <CheckCircle class="h-4 w-4 text-green-600 flex-shrink-0" />
              <span class="text-sm">{{
                scope === "openid"
                  ? "使用 OpenID Connect 进行身份识别"
                  : scope === "email"
                    ? "查看你的邮箱地址"
                    : scope === "profile"
                      ? "查看你的个人资料信息"
                      : scope === "phone"
                        ? "查看你的手机号码"
                        : scope
              }}</span>
            </div>
          </div>
          <p class="text-xs text-muted-foreground mt-2">
            授权后，应用将获得上述权限。你可以随时在账户设置中撤销授权。
          </p>
        </div>

        <!-- 重定向URI信息（仅用于展示） -->
        <div
          v-if="authDetails.redirect_url"
          class="text-xs text-muted-foreground border-t pt-4"
        >
          <p class="truncate">回调地址: {{ authDetails.redirect_url }}</p>
        </div>
      </CardContent>
      <CardFooter class="flex justify-end gap-3">
        <Button variant="outline" @click="handleDeny">拒绝</Button>
        <Button @click="handleApprove">同意授权</Button>
      </CardFooter>
    </Card>
  </div>
</template>

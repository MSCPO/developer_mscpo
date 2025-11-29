<script setup lang="ts">
import { Crown, Users, Shield, Award } from "lucide-vue-next";

const supabase = useSupabaseClient();

const is_loading = ref(true);
const members = ref<any[]>([]);
const currentTerm = ref("");

// 委员会成员角色配置
const roles = {
  owner: {
    label: "会长",
    color: "bg-red-100 text-red-800 border-red-200",
    icon: Crown,
  },
  admin: {
    label: "审核组",
    color: "bg-blue-100 text-blue-800 border-blue-200",
    icon: Shield,
  },
  moderator: {
    label: "宣传部",
    color: "bg-green-100 text-green-800 border-green-200",
    icon: Users,
  },
  developer: {
    label: "开发部",
    color: "bg-purple-100 text-purple-800 border-purple-200",
    icon: Award,
  },
};

// 计算当前届数
const calculateCurrentTerm = () => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  // 委员会从2025年6月开始，每年一届（12个月）
  const startYear = 2025;
  const startMonth = 6;

  // 计算总月数差
  const totalMonths =
    (currentYear - startYear) * 12 + (currentMonth - startMonth);

  // 计算当前是第几届（每12个月一届）
  const currentTermNumber = Math.floor(totalMonths / 12) + 1;

  // 计算当前届的开始和结束时间
  const termStartMonth = startMonth + (currentTermNumber - 1) * 12;
  let termStartYear = startYear + Math.floor((termStartMonth - 1) / 12);
  let termStartMonthAdjusted = ((termStartMonth - 1) % 12) + 1;

  const termEndMonth = termStartMonthAdjusted + 12;
  let termEndYear = termStartYear;
  let termEndMonthAdjusted = termEndMonth;

  if (termEndMonth > 12) {
    termEndYear += Math.floor(termEndMonth / 12);
    termEndMonthAdjusted = termEndMonth % 12 || 12;
  }

  // 格式化月份，确保两位数
  const formatMonth = (month: number) => month.toString().padStart(2, "0");

  currentTerm.value = `第 ${termStartYear}.${formatMonth(termStartMonthAdjusted)} - ${termEndYear}.${formatMonth(termEndMonthAdjusted)} 届`;
};

const GetCommitteeMembers = async () => {
  try {
    const { data, error } = await supabase
      .from("committee_members")
      .select("*")
      .order("role_order", { ascending: true })
      .order("join_date", { ascending: true });

    if (error) throw error;

    members.value = data || [];
  } catch (error) {
    console.error("获取委员会成员失败:", error);
  } finally {
    is_loading.value = false;
  }
};

// 初始化时获取数据
onMounted(() => {
  calculateCurrentTerm();
  GetCommitteeMembers();
});
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>
        <div class="flex items-center gap-2">
          <span>委员会</span>
          <Badge v-if="currentTerm" variant="secondary">
            {{ currentTerm }}
          </Badge>
          <Skeleton v-else class="h-6 w-32" />
        </div>
      </CardTitle>
      <CardDescription>负责维护社区秩序、服务玩家的管理团队</CardDescription>
    </CardHeader>

    <CardContent>
      <!-- 加载状态 -->
      <div v-if="is_loading" class="space-y-4">
        <!-- 成员列表骨架屏 -->
        <div class="space-y-6">
          <div v-for="n in 4" :key="n" class="space-y-3">
            <!-- 角色标题骨架 -->
            <div class="flex items-center gap-2">
              <Skeleton class="h-4 w-4 rounded" />
              <Skeleton class="h-5 w-20 rounded" />
              <Skeleton class="h-5 w-12 rounded" />
            </div>

            <!-- 成员列表骨架 -->
            <div class="space-y-2">
              <div
                v-for="m in 1"
                :key="m"
                class="flex items-center gap-3 p-3 rounded-lg border"
              >
                <Skeleton class="h-10 w-10 rounded-full" />
                <div class="flex-1 space-y-2">
                  <Skeleton class="h-4 w-32 rounded" />
                  <Skeleton class="h-3 w-24 rounded" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 成员列表 -->
      <div v-else class="space-y-6">
        <!-- 按角色分组显示 -->
        <div v-for="(roleConfig, roleKey) in roles" :key="roleKey">
          <div
            v-if="members.filter((m) => m.role === roleKey).length > 0"
            class="space-y-3"
          >
            <!-- 角色标题 -->
            <div class="flex items-center gap-2">
              <component
                :is="roleConfig.icon"
                class="h-4 w-4 text-muted-foreground"
              />
              <h3 class="font-semibold">{{ roleConfig.label }}</h3>
              <Badge variant="outline" class="text-xs">
                {{ members.filter((m) => m.role === roleKey).length }} 人
              </Badge>
            </div>

            <!-- 成员列表 -->
            <div class="space-y-2">
              <div
                v-for="member in members.filter((m) => m.role === roleKey)"
                :key="member.id"
                class="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <!-- 头像 -->
                <Avatar class="h-10 w-10">
                  <AvatarImage
                    :src="member.avatar_url || '/placeholder-avatar.png'"
                    :alt="member.display_name"
                  />
                  <AvatarFallback class="text-sm">
                    {{ member.display_name?.charAt(0) || "?" }}
                  </AvatarFallback>
                </Avatar>

                <!-- 成员信息 -->
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="font-medium text-sm truncate">
                      {{ member.display_name }}
                    </span>
                    <Badge :class="roleConfig.color" class="text-xs">
                      {{ roleConfig.label }}
                    </Badge>
                  </div>
                  <p class="text-xs text-muted-foreground truncate">
                    @{{ member.username }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="members.length === 0">
          <Empty class="">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Users />
              </EmptyMedia>
              <EmptyTitle>无成员信息</EmptyTitle>
              <EmptyDescription>
                当前服务器暂未录入成员信息，或许新的一届委员会正在诞生……
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </div>
      </div>
    </CardContent>
  </Card>
</template>

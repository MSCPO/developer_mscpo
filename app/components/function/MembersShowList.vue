<script setup lang="ts">
import { computed } from "vue";
import { Crown, Users, Shield, Award, Sparkles } from "lucide-vue-next";

const supabase = useSupabaseClient();

const is_loading = ref(true);
const members = ref<any[]>([]);
const currentTerm = ref("");

// 委员会成员角色配置
const roles = {
  owner: {
    label: "会长",
    color:
      "border-amber-200/80 bg-amber-500/12 text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/14 dark:text-amber-200",
    icon: Crown,
  },
  admin: {
    label: "审核组",
    color:
      "border-sky-200/80 bg-sky-500/12 text-sky-700 dark:border-sky-400/30 dark:bg-sky-400/14 dark:text-sky-200",
    icon: Shield,
  },
  moderator: {
    label: "宣传部",
    color:
      "border-emerald-200/80 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/14 dark:text-emerald-200",
    icon: Users,
  },
  developer: {
    label: "开发部",
    color:
      "border-violet-200/80 bg-violet-500/12 text-violet-700 dark:border-violet-400/30 dark:bg-violet-400/14 dark:text-violet-200",
    icon: Award,
  },
};

const groupedMembers = computed(() =>
  Object.entries(roles)
    .map(([key, config]) => ({
      key,
      ...config,
      members: members.value.filter((member) => member.role === key),
    }))
    .filter((group) => group.members.length > 0),
);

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
  <Card class="glass-panel overflow-hidden border-0 shadow-none">
    <CardHeader class="gap-5 border-b border-border/60 pb-6">
      <div
        class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"
      >
        <div class="space-y-3">
          <Badge variant="outline" class="w-fit rounded-full px-3 py-1">
            <Sparkles class="size-3.5" />
            Committee
          </Badge>
          <div class="space-y-2">
            <CardTitle
              class="flex flex-wrap items-center gap-2 text-2xl font-semibold tracking-tight"
            >
              <span>委员会成员</span>
              <Badge
                v-if="currentTerm"
                variant="secondary"
                class="rounded-full"
              >
                {{ currentTerm }}
              </Badge>
              <Skeleton v-else class="h-6 w-32" />
            </CardTitle>
            <CardDescription class="max-w-2xl text-sm leading-6">
              负责维护社区秩序、推进项目建设并持续服务玩家的核心管理团队。
            </CardDescription>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3 sm:min-w-80">
          <div class="rounded-2xl border border-border/60 bg-background/65 p-4">
            <p class="text-sm text-muted-foreground">成员总数</p>
            <p class="mt-2 text-3xl font-semibold">{{ members.length }}</p>
          </div>
          <div class="rounded-2xl border border-border/60 bg-background/65 p-4">
            <p class="text-sm text-muted-foreground">角色分组</p>
            <p class="mt-2 text-3xl font-semibold">
              {{ groupedMembers.length }}
            </p>
          </div>
        </div>
      </div>
    </CardHeader>

    <CardContent class="pt-6">
      <div v-if="is_loading" class="space-y-4">
        <div class="space-y-6">
          <div v-for="n in 4" :key="n" class="space-y-3">
            <div class="flex items-center gap-2">
              <Skeleton class="h-4 w-4 rounded" />
              <Skeleton class="h-5 w-20 rounded" />
              <Skeleton class="h-5 w-12 rounded" />
            </div>

            <div class="space-y-2">
              <div
                v-for="m in 1"
                :key="m"
                class="flex items-center gap-3 rounded-2xl border p-3"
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

      <div v-else class="space-y-6">
        <div class="grid gap-4 xl:grid-cols-2">
          <div
            v-for="group in groupedMembers"
            :key="group.key"
            class="rounded-[1.75rem] border border-border/60 bg-background/65 p-5"
          >
            <div class="flex items-center gap-3">
              <div
                class="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary"
              >
                <component :is="group.icon" class="h-5 w-5" />
              </div>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="font-semibold">{{ group.label }}</h3>
                  <Badge variant="outline" class="text-xs">
                    {{ group.members.length }} 人
                  </Badge>
                </div>
                <p class="text-sm text-muted-foreground">
                  当前分组内的在任成员列表
                </p>
              </div>
            </div>

            <div class="mt-4 space-y-3">
              <div
                v-for="member in group.members"
                :key="member.id"
                class="flex items-center gap-4 rounded-2xl border border-border/60 bg-muted/30 p-4 transition-colors hover:bg-muted/55"
              >
                <Avatar class="h-12 w-12 border border-border/60">
                  <AvatarImage
                    :src="member.avatar_url || '/placeholder-avatar.png'"
                    :alt="member.display_name"
                  />
                  <AvatarFallback class="text-sm">
                    {{ member.display_name?.charAt(0) || "?" }}
                  </AvatarFallback>
                </Avatar>

                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="truncate text-sm font-semibold">
                      {{ member.display_name }}
                    </span>
                    <Badge :class="group.color" class="text-xs">
                      {{ group.label }}
                    </Badge>
                  </div>
                  <p class="mt-1 text-xs text-muted-foreground">
                    @{{ member.username }}
                  </p>
                </div>

                <div
                  class="hidden text-right text-xs text-muted-foreground sm:block"
                >
                  <p>加入时间</p>
                  <p class="mt-1 font-medium text-foreground">
                    {{
                      member.join_date
                        ? new Date(member.join_date).toLocaleDateString()
                        : "未记录"
                    }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="members.length === 0">
          <Empty
            class="rounded-[1.75rem] border border-dashed border-border/70 py-14"
          >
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

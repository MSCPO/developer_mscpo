<script setup lang="ts">
import { ChevronsUpDown } from "lucide-vue-next";
import { computed, ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const props = defineProps<{
  projects: {
    name: string;
    route: string;
    logo: string; // 图片路径
  }[];
}>();

const { isMobile } = useSidebar();
const route = useRoute();
const router = useRouter();

const supabase = useSupabaseClient();
const isModerator = ref(false);

onMounted(async () => {
  try {
    const { data, error } = await supabase.rpc('is_moderator');
    if (!error) {
      isModerator.value = !!data;
    } else {
      isModerator.value = false;
      // Optional: log error for debugging
      // console.error('Failed to check moderator:', error);
    }
  } catch (err) {
    isModerator.value = false;
  }
});

const activeProject = computed(() => {
  const matchedProject = props.projects
    .filter((project) => route.path.startsWith(project.route))
    .sort((a, b) => b.route.length - a.route.length)[0];

  return matchedProject ?? props.projects[0];
});
</script>

<template>
  <SidebarMenu>
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <SidebarMenuButton
            size="lg"
            class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
          >
            <div
              class="flex aspect-square size-8 items-center justify-center rounded-lg border text-sidebar-primary-foreground"
            >
              <img
                :src="activeProject.logo"
                alt=""
                class="size-4 object-contain"
              />
            </div>
            <div class="grid flex-1 text-left text-sm leading-tight">
              <span class="truncate font-medium">
                {{ activeProject.name }}
              </span>
            </div>
            <ChevronsUpDown class="ml-auto" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          class="w-[--reka-dropdown-menu-trigger-width] min-w-56 rounded-lg"
          align="start"
          :side="isMobile ? 'bottom' : 'right'"
          :side-offset="4"
        >
          <DropdownMenuLabel class="text-xs text-muted-foreground">
            产品
          </DropdownMenuLabel>
          <DropdownMenuItem
            v-for="(project, index) in projects"
            :key="project.name"
            class="gap-2 p-2"
            @click="router.push(project.route)"
          >
            <div
              class="flex size-6 items-center justify-center rounded-sm border"
            >
              <img
                :src="project.logo"
                alt=""
                class="size-3.5 shrink-0 object-contain"
              />
            </div>
            {{ project.name }}
          </DropdownMenuItem>
            <DropdownMenuItem
              v-if="isModerator"
              class="gap-2 p-2 text-red-600 hover:text-red-800"
              @click="router.push('/moderate')"
            >
              <span class="font-semibold">审核管理</span>
            </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  </SidebarMenu>
</template>

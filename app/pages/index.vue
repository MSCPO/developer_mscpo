<script lang="ts" setup>
import {
  ArrowRight,
  Compass,
  FileText,
  Globe,
  Layers3,
  Rocket,
} from "lucide-vue-next";

definePageMeta({
  layout: false,
});

useHead({ title: "首页" });

const user = useSupabaseUser();

const primaryAction = computed(() =>
  user.value
    ? {
        label: "进入工作台",
        to: "/dashboard",
      }
    : {
        label: "登录后开始使用",
        to: "/auth/login",
      },
);

const secondaryAction = computed(() =>
  user.value
    ? {
        label: "查看服务器列表",
        to: "https://mscpo.com/pages/server",
      }
    : {
        label: "先逛逛服务器",
        to: "https://mscpo.com/pages/server",
      },
);
</script>

<template>
  <div class="min-h-svh px-4 py-4 md:px-6 md:py-6">
    <div class="page-shell space-y-6">
      <header
        class="glass-panel flex items-center justify-between rounded-[1.5rem] px-4 py-3 md:px-6"
      >
        <NuxtLink to="/" class="flex min-w-0 items-center gap-3">
          <img
            src="/assets/MSCPOLogo_Dark_ByZUYStudio.png"
            alt="MSCPO Logo"
            class="block h-10 w-auto object-contain dark:hidden"
          />
          <img
            src="/assets/MSCPOLogo_Light_ByZUYStudio.png"
            alt="MSCPO Logo"
            class="hidden h-10 w-auto object-contain dark:block"
          />
          <div class="hidden sm:block">
            <p class="text-sm font-semibold">社区创作者平台</p>
          </div>
        </NuxtLink>

        <div class="flex items-center gap-2">
          <ModeSelector />
          <Button
            variant="outline"
            class="hidden rounded-full sm:inline-flex"
            @click="navigateTo('/servers')"
          >
            服务器列表
          </Button>
          <Button class="rounded-full" @click="navigateTo(primaryAction.to)">
            {{ primaryAction.label }}
          </Button>
        </div>
      </header>

      <section
        class="hero-grid h-full glass-panel relative overflow-hidden rounded-[2rem] border-0 px-6 py-10 md:px-10 md:py-12"
      >
        <div
          class="absolute inset-y-0 right-0 hidden w-1/2 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.22),transparent_45%),radial-gradient(circle_at_70%_55%,rgba(45,212,191,0.22),transparent_35%)] lg:block"
        />
        <div
          class="relative grid gap-8 lg:grid-cols-[1.35fr_0.85fr] lg:items-end"
        >
          <div class="space-y-6">
            <Badge variant="outline" class="rounded-full px-3 py-1">
              <Globe class="size-3.5" />
              面向服主、内容创作者与项目运营者
            </Badge>
            <div class="space-y-4">
              <h1
                class="max-w-4xl text-4xl font-semibold tracking-tight text-balance md:text-5xl"
              >
                在这里，与我们一同遇见无限可能
              </h1>
              <p
                class="max-w-2xl text-base leading-7 text-muted-foreground md:text-lg"
              ></p>
            </div>
            <div class="flex flex-wrap gap-3">
              <Button
                class="rounded-full px-5"
                @click="navigateTo(primaryAction.to)"
              >
                {{ primaryAction.label }}
                <ArrowRight class="size-4" />
              </Button>
              <Button
                variant="outline"
                class="rounded-full px-5"
                @click="navigateTo(secondaryAction.to, { external: true })"
              >
                {{ secondaryAction.label }}
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

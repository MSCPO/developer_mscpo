<script setup lang="ts">
import VueHcaptcha from "@hcaptcha/vue3-hcaptcha";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    resetKey?: number;
  }>(),
  {
    modelValue: "",
    resetKey: 0,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  error: [message: string];
}>();

const runtimeConfig = useRuntimeConfig();
const captchaRef = ref<InstanceType<typeof VueHcaptcha> | null>(null);
const siteKey = computed(() => runtimeConfig.public.hcaptchaSiteKey as string);

const handleVerify = (token: string) => {
  emit("update:modelValue", token);
};

const handleExpired = () => {
  emit("update:modelValue", "");
};

const handleError = () => {
  emit("update:modelValue", "");
  emit("error", "人机验证加载失败，请刷新页面后重试");
};

watch(
  () => props.resetKey,
  () => {
    captchaRef.value?.reset?.();
    emit("update:modelValue", "");
  },
);
</script>

<template>
  <div class="space-y-2">
    <Label>人机验证</Label>
    <div class="rounded-2xl border border-border/70 bg-background/80 p-3">
      <ClientOnly>
        <VueHcaptcha
          v-if="siteKey"
          ref="captchaRef"
          :sitekey="siteKey"
          language="zh-CN"
          @verify="handleVerify"
          @expired="handleExpired"
          @error="handleError"
        />
        <template #fallback>
          <div class="h-[78px] rounded-xl bg-muted/70" />
        </template>
      </ClientOnly>

      <p v-if="!siteKey" class="text-xs leading-5 text-destructive">
        当前未配置 hCaptcha 站点密钥，请先设置 `NUXT_PUBLIC_HCAPTCHA_SITE_KEY`。
      </p>
      <p v-else-if="modelValue" class="text-xs leading-5 text-emerald-600">
        验证已完成，可以继续提交。
      </p>
      <p v-else class="text-xs leading-5 text-muted-foreground">
        完成人机验证后才可继续登录或注册。
      </p>
    </div>
  </div>
</template>

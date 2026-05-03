import { defineAsyncComponent } from "vue";

export default defineNuxtPlugin((nuxtApp) => {
  const modules = import.meta.glob("../components/ui/**/*.vue");

  for (const [path, loader] of Object.entries(modules)) {
    const name = path.split("/").pop()?.replace(".vue", "");
    if (!name) continue;

    nuxtApp.vueApp.component(
      name,
      defineAsyncComponent(() =>
        loader().then((m: any) => m.default || m),
      ),
    );
  }
});

<template>
  <Dialog v-model:open="isOpen">
    <DialogContent class="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>裁剪头像</DialogTitle>
      </DialogHeader>

      <div class="relative h-64 w-full">
        <vue-cropper
          ref="cropper"
          :img="imageSrc"
          :autoCrop="true"
          :fixed="true"
          :fixedNumber="[1, 1]"
          :centerBox="true"
          :high="true"
          @realTime="handleRealTime"
          :outputSize="1"
          :outputType="'jpeg'"
        ></vue-cropper>
      </div>

      <div class="preview-container mt-4">
        <div class="preview-title">预览：</div>
        <div
          class="preview-image"
          :style="{
            width: '100px',
            height: '100px',
            overflow: 'hidden',
            borderRadius: '50%',
          }"
        >
          <img
            :src="previewUrl"
            v-if="previewUrl"
            style="width: 100%; height: 100%; object-fit: cover"
          />
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" @click="cancel">取消</Button>
        <Button @click="confirmCrop">确认裁剪</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script lang="ts">
import { ref } from "vue";
import VueCropper from "vue-cropper";
import "vue-cropper/dist/index.css";

export default {
  components: {
    VueCropper,
  },
  emits: ["cropped", "cancel"],
  setup(props, { emit }) {
    const isOpen = ref(false);
    const cropper = ref<any>(null);
    const imageSrc = ref("");
    const previewUrl = ref("");

    const open = (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        imageSrc.value = e.target?.result as string;
        isOpen.value = true;
      };
      reader.readAsDataURL(file);
    };

    const handleRealTime = (data: any) => {
      previewUrl.value = data.img;
    };

    const confirmCrop = () => {
      if (cropper.value) {
        cropper.value.getCropBlob((blob: Blob) => {
          const croppedFile = new File([blob], "avatar.jpg", {
            type: "image/jpeg",
            lastModified: Date.now(),
          });
          emit("cropped", croppedFile);
          isOpen.value = false;
        });
      }
    };

    const cancel = () => {
      emit("cancel");
      isOpen.value = false;
    };

    return {
      isOpen,
      cropper,
      imageSrc,
      previewUrl,
      open,
      handleRealTime,
      confirmCrop,
      cancel,
    };
  },
};
</script>

<style scoped>
.preview-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.preview-title {
  font-size: 14px;
  color: #666;
}
</style>

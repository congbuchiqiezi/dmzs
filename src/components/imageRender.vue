<template>
  <img class="image-render" :src="src" @click="imageClick">
</template>

<script>
export default {
  props: {
    src: {
      type: String,
      required: true,
      default: '',
    },
    previewImg: {
      type: Boolean,
      default: true,
    },
  },
  methods: {
    imageClick() {
      if (!this.previewImg)
        return
      uni.previewImage({
        urls: [this.src],
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.image-render {
  display: block;
  max-width: 100%;
  height: auto;
}
</style>

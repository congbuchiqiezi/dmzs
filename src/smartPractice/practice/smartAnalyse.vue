<template>
  <QuestionAnalysis :options="options" />
</template>

<script>
import questionAnalysis from '../components/questionAnalysis.vue'

export default {
  components: { QuestionAnalysis: questionAnalysis },
  data() {
    return {
      options: {},
    }
  },
  async onLoad(options) {
    this.options = options
  },
}
</script>

<template>
  <component :is="componentMap[question.source]" :question="question" v-bind="$attrs" />
</template>

<script>
import examQuestionAnalysis from './examQuestionAnalysis.vue'
import kbQuestionAnalysis from './kbQuestionAnalysis.vue'
import uploadQuestionAnalysis from './uploadQuestionAnalysis.vue'

export default {
  components: { ExamQuestionAnalysis: examQuestionAnalysis, KbQuestionAnalysis: kbQuestionAnalysis, UploadQuestionAnalysis: uploadQuestionAnalysis },
  props: {
    question: {
      type: Object,
      required: true,
      default: () => ({}),
    },
  },
  data() {
    return {
      componentMap: {
        exam: 'examQuestionAnalysis',
        practice: 'kbQuestionAnalysis',
        recommend: 'kbQuestionAnalysis',
        pic: 'uploadQuestionAnalysis',
      },
    }
  },
}
</script>

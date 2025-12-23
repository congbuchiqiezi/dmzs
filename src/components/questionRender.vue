<template>
  <component :is="componentMap[question.source]" :question="question" v-bind="$attrs">
    <template v-for="(index, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps" />
    </template>
  </component>
</template>

<script>
import examQuestionCore from './examQuestionCore.vue'
import kbQuestionCore from './kbQuestionCore.vue'
import uploadQuestionCore from './uploadQuestionCore.vue'

export default {
  components: { ExamQuestionCore: examQuestionCore, KbQuestionCore: kbQuestionCore, UploadQuestionCore: uploadQuestionCore },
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
        exam: 'examQuestionCore',
        practice: 'kbQuestionCore',
        recommend: 'kbQuestionCore',
        pic: 'uploadQuestionCore',
      },
    }
  },
}
</script>

<template>
  <div class="pdf">
    <div class="pdf-list">
      <!-- 页眉 -->
      <div class="pdf-list__header" v-html="header.replace('header', headerName)" />
      <!-- 页脚 -->
      <div class="pdf-list__footer" :data-subject="options.subject.slice(0, 2)" />
      <!-- 错题复习卷 -->
      <template v-if="type === 1 || type === 3">
        <div class="pdf-list__title" v-html="title.replace('title', options.typeName)" />
        <div v-for="(item, index) in questions.filter(v => v.show)" :key="`wrong${index}`" class="pdf-list__item">
          <div v-if="item.level === 1" v-html="deprecated.replace('deprecated', item.name)" />
          <div v-if="item.level === 3" v-html="elevate.replace('elevate', item.name)" />
          <div v-if="item.level === 5" v-html="recommend.replace('recommend', item.name)" />
          <QuestionRender :question="item" />
          <img v-if="item.type === 1" class="answer" :src="answer">
          <img :src="note">
        </div>
      </template>
      <!-- 巩固提升卷 -->
      <template v-if="type === 2 && similarQuestions.length">
        <div class="pdf-list__title pdf-pagebreak-before" v-html="title.replace('title', options.typeName)" />
        <div v-for="(item, index) in similarQuestions" :key="`improve${index}`" class="pdf-list__item">
          <div v-html="strengthen.replace('strengthen', index + 1).replace('from', item.shortName).replace('number', strengthenTag(item))" />
          <QuestionRender :question="item">
            <template #options="{ props }">
              <div v-if="props.options" v-layout class="options" :class="{ more: similarSubjective(item) }">
                <div v-for="(option, opIndex) in props.options" :key="opIndex" class="options-item">
                  <HtmlRender :prefix="`${opIndex}. `" :content="option" />
                </div>
              </div>
            </template>
          </QuestionRender>
          <img v-if="similarSubjective(item)" class="similar" :src="answer">
        </div>
      </template>
      <!-- 错题答案 -->
      <template v-if="type === 1">
        <div class="pdf-list__title pdf-pagebreak-before" v-html="title.replace('title', `${options.typeName}答案`)" />
        <template v-if="objectiveAnswer.length">
          <div class="pdf-list__subtitle" v-html="subtitle.replace('subtitle', '客观题答案')" />
          <div class="pdf-list__content answer">
            <span v-for="(item, index) in objectiveAnswer" :key="`objective${index}`" class="option">{{ item }}</span>
          </div>
        </template>
        <template v-if="subjectiveAnswer.length">
          <div class="pdf-list__subtitle" v-html="subtitle.replace('subtitle', '主观题答案')" />
          <div v-for="(item, index) in subjectiveAnswer" :key="`subjective${index}`" class="pdf-list__content">
            <div class="tag" v-html="tag.replace('tag', `错题${item.shortName}`)" />
            <div class="answer">
              <ImageRender v-for="(item, index) in item.xbAnswers || []" :key="index" :src="item" />
            </div>
          </div>
        </template>
      </template>
      <!-- 巩固题答案 -->
      <template v-if="type === 2 && similarQuestions.length">
        <div class="pdf-list__title pdf-pagebreak-before" v-html="title.replace('title', `${options.typeName}答案`)" />
        <template v-if="similarQuestions.some(v => !similarSubjective(v))">
          <div class="pdf-list__subtitle" v-html="subtitle.replace('subtitle', '客观题答案')" />
          <div class="pdf-list__content answer">
            <template v-for="(item, index) in similarQuestions">
              <span v-if="!similarSubjective(item)" :key="`similar${index}`" class="option">
                <span>题目{{ index + 1 }}：</span>
                <span v-for="(ansItem, ansIndex) in item.blocks.answers" :key="`similar_objective${ansIndex}`" class="option-item">
                  <HtmlRender :content="Array.isArray(ansItem) ? ansItem.join(' ') : ansItem" />
                </span>
              </span>
            </template>
          </div>
        </template>
        <template v-if="similarQuestions.some(v => similarSubjective(v))">
          <div class="pdf-list__subtitle" v-html="subtitle.replace('subtitle', '主观题答案')" />
          <template v-for="(item, index) in similarQuestions">
            <div v-if="similarSubjective(item)" :key="`similar${index}`" class="pdf-list__content">
              <div class="tag" v-html="tag.replace('tag', `题目${index + 1}`)" />
              <div v-for="(ansItem, ansIndex) in item.blocks.answers" :key="`similar_subjective${ansIndex}`" class="answer">
                <HtmlRender :prefix="prefixHandle(item.blocks, ansItem, ansIndex)" :content="Array.isArray(ansItem) ? ansItem.join(' ') : ansItem" />
              </div>
            </div>
          </template>
        </template>
      </template>
    </div>
    <!-- 文案 -->
    <div>陪伴孩子学习的好助手答题区基础掌握不牢审清思路计算错误原因：程度笔记熟练一般未粗心大意其他_0123456789·第页/共</div>
  </div>
</template>

<script>
import { domSvgPdf } from 'dom-svg-pdf'
import questionRender from '../../components/questionRender.vue'
import imageRender from '../../components/imageRender.vue'
import htmlRender from '../../components/htmlRender.vue'
import { answer, deprecated, elevate, header, note, recommend, strengthen, subtitle, tag, title } from './svg/index.js'
import { MultipleChoice, SingleChoice, isMiniProgram, nativeBridge, tellQuestionType } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { QuestionRender: questionRender, ImageRender: imageRender, HtmlRender: htmlRender },
  directives: {
    layout: {
      inserted(el) {
        const elWidth = el.getBoundingClientRect().width
        const nodeRects = Array.from(el.childNodes || []).map(v => v.getBoundingClientRect().width)
        const maxWidth = Math.max(...nodeRects)
        if (maxWidth > elWidth * 0.46)
          return el.classList.add('row1')
        if (maxWidth > elWidth * 0.22)
          return el.classList.add('row2')
        return el.classList.add('row4')
      },
    },
  },
  data() {
    return {
      options: {},
      questionInfo: {},
      answer,
      header,
      title,
      subtitle,
      elevate,
      deprecated,
      recommend,
      note,
      strengthen,
      tag,
    }
  },
  computed: {
    headerName() {
      const { subject = '', examName = '', typeName = '' } = this.options
      return `${subject}：${examName}${typeName}` || ''
    },
    questions() {
      return this.questionInfo.questions || []
    },
    objectiveAnswer() {
      return this.questions.filter(v => v.type === 2).map(v => `错题${v.shortName}: ${v.answer}`) || []
    },
    subjectiveAnswer() {
      return this.questions.filter(v => v.type === 1) || []
    },
    similarQuestions() {
      return this.questions.reduce((pre, cur) => {
        if (cur.similar_ques && cur.similar_ques.length)
          pre.push(...cur.similar_ques.map(v => ({ ...v, shortName: cur.shortName })))
        return pre
      }, []).filter(v => v.blocks && v.blocks.answers && v.blocks.answers.join('')) || []
    },
    similarSubjective() {
      return (question) => {
        return tellQuestionType(question) === 3
      }
    },
    type() {
      return +this.options.type
    },
    isMiniProgram() {
      return isMiniProgram()
    },
  },
  async onLoad(options) {
    this.options = options
    try {
      await this.getQuestionInfo()
      await this.$nextTick()
      await this.exportPDF()
    }
    catch (e) {
      this.handleError()
      throw e
    }
  },
  methods: {
    async getQuestionInfo() {
      const res = await uni.$http.get(`/v4/exam/cuoti-list${uni.$u.queryParams(this.options)}`)
      this.questionInfo = res.data || {}
    },
    // base64 切片
    sliceBase64(base64) {
      const chunks = []
      const chunkSize = 1024 * 128
      let offset = 0
      while (offset < base64.length) {
        chunks.push(base64.slice(offset, offset + chunkSize))
        offset += chunkSize
      }
      return chunks
    },
    // 传输切片
    getPDFChunk(data) {
      const { paperId, subject } = this.options
      const chunks = this.sliceBase64(data)
      const handleChunk = (i) => {
        if (i >= chunks.length)
          return
        const chunk = chunks[i]
        const params = {
          code: 0,
          paperId,
          subject,
          data: chunk,
          index: i + 1,
          total: chunks.length,
          size: data.length,
          chunkSize: chunk.length,
        }
        nativeBridge.callHandler('getPDFChunk', JSON.stringify(params), (res) => {
          res && handleChunk(i + 1)
        })
      }
      handleChunk(0)
    },
    async exportPDF() {
      if (this.options.show)
        return
      // eslint-disable-next-line unicorn/prefer-dom-node-text-content
      const text = [...new Set(document.body.innerText)].join('')
      const res = await uni.$http.post('/v2/wrong-items/text2ttf', { text })
      // 导出前插入字体，解决 custom 与 katex 字体高度不一致的问题
      document.head.insertAdjacentHTML('beforeend', `<style>html { height: auto !important; }@font-face { font-family: custom; src: url('data:font/ttf;charset=utf-8;base64,${res.data}') format('truetype'); }</style>`)
      window.pdfMake.vfs = {
        'custom.ttf': res.data,
      }
      const options = {
        page: true,
        katex: this.type === 2,
        fontsPath: `${window.location.origin}/static`,
        fonts: {
          custom: {
            normal: 'custom.ttf',
            bold: 'custom.ttf',
            italics: 'custom.ttf',
            bolditalics: 'custom.ttf',
          },
        },
        bold: true,
        docDefinition: {
          defaultStyle: {
            font: 'custom',
          },
        },
        afterToSvg: (_page, index, total) => {
          this.isMiniProgram && window.parent.updateProgress({ index, total })
        },
        afterPdfMake: () => {
          this.isMiniProgram && window.parent.updateProgress({ loading: true })
        },
      }
      const pdf = await domSvgPdf('.pdf-list', options)
      pdf.getBase64((data) => {
        if (this.isMiniProgram) {
          return window.parent.updateProgress({ data })
        }
        this.getPDFChunk(data)
      })
      this.options.open && pdf.getBlob((data) => {
        window.open(window.URL.createObjectURL(data))
      })
    },
    handleError() {
      if (this.isMiniProgram) {
        return window.parent.updateProgress({ err: true })
      }
      const { paperId, subject } = this.options
      return nativeBridge.callHandler('getPDFChunk', JSON.stringify({ code: 500, paperId, subject }))
    },
    strengthenTag(item) {
      let tag = ''
      const { refer_exampapers = [], id = '' } = item || {}
      if (refer_exampapers[0]) {
        const { year, category, province } = refer_exampapers[0] || {}
        const fullYear = new Date().getFullYear()
        tag += `来源：${Math.max(uni.$u.random(fullYear - 2, fullYear), year)}-${province}-${category}&nbsp;`
      }
      return `${tag}编号：${id}`
    },
    prefixHandle(blocks = {}, ansItem, ansIndex) {
      const { types = [] } = blocks
      if (!types.some(v => SingleChoice.includes(v) || MultipleChoice.includes(v)))
        return ''
      const content = Array.isArray(ansItem) ? ansItem.join('') : ansItem
      if (!/（\d+）/.test(content))
        return `（${ansIndex + 1}）`
    },
  },
}
</script>

<style lang="scss" scoped>
.pdf {
  &-list {
    width: 595pt;
    font-size: 9pt;
    user-select: initial;
    text-size-adjust: none;
    &__header {
      height: 47pt;
      position: running(headerRunning);
    }
    &__footer {
      color: #000;
      font-size: 8pt;
      position: running(footerRunning);
      &::before {
        content: attr(data-subject) '·第' counter(page) '页/共' counter(pages) '页';
      }
    }
    &__title {
      text-align: center;
      margin-bottom: 20pt;
    }
    &__item {
      margin-bottom: 12pt;
      font-family: custom;
      .options {
        max-width: 483pt !important;
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        &.more {
          margin-bottom: 4pt;
          padding-left: 2em;
        }
        &.row1 .options-item {
          width: 100%;
          margin-bottom: 4pt;
        }
        &.row2 .options-item {
          width: 48%;
          margin-bottom: 4pt;
          &:nth-last-child(-n + 2) {
            margin-bottom: 0;
          }
        }
        &.row4 .options-item {
          width: 24%;
        }
      }
      .answer {
        margin-bottom: 8pt;
      }
      .similar {
        margin-top: 8pt;
      }
    }
    &__subtitle {
      margin-bottom: 8pt;
    }
    &__content {
      color: #000;
      font-size: 9pt;
      line-height: 1.5;
      margin-bottom: 12pt;
      font-family: custom;
      &.answer {
        margin: 0 16pt 12pt !important;
      }
      .answer {
        margin: 0 16pt !important;
      }
      .option {
        display: inline-flex;
        margin-right: 10pt;
        &-item {
          display: inline-flex;
        }
      }
      .tag {
        margin-bottom: 5pt;
      }
    }
  }
  .question {
    margin-bottom: 20rpx;
    &-title {
      font-size: 12pt;
    }
  }
}
::v-deep .image-render {
  max-width: 483pt !important;
  max-height: 562pt !important;
}
::v-deep .exam-question__pics {
  margin: 8pt 16pt !important;
}
::v-deep .kb-question {
  margin: 8pt 16pt 0 !important;
  &__stem, &__description {
    color: #000 !important;
    font-size: 9pt !important;
    line-height: 1.5 !important;
    overflow-x: initial !important;
    .stem {
      margin-bottom: 0 !important;
    }
  }
  &__description {
    margin-bottom: 0 !important;
  }
}
::v-deep .html-render {
  max-width: 483pt !important;
  display: block !important;
  .katex {
    font: normal 1em KaTeX_Main;
    line-height: 1.5;
    display: inline-flex;
    transform: translateY(-0.1em);
    .text {
      font-family: custom;
    }
  }
  img {
    max-width: 483pt !important;
    max-height: 562pt !important;
  }
  sup {
    font-size: 7pt;
  }
}

/** 打印样式 */
@page {
  size: 595pt 842pt;
  margin: 62pt 40pt 40pt;
  @top-center {
    height: 47pt;
    top: -20px;
    content: element(headerRunning);
  }
  @bottom-center {
    content: element(footerRunning);
  }
}
.pdf-pagebreak-before {
  page-break-before: always;
}
</style>

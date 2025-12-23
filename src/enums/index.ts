export const ExamType = {
  1: '期中考试',
  2: '期末考试',
  3: '月考',
  4: '竞赛',
  5: '普通考试',
  6: '联考',
  7: '单元测试',
  8: '模块检测',
  9: '专项复习',
  10: '入学考',
  11: '问卷',
}

export const BindType = {
  1: '姓名+学号/考号（推荐方式）',
  2: '姓名+身份证+学校',
  3: '好分数学生版账号',
}

export const RoleList = [
  {
    type: 4,
    name: '家长',
  },
  {
    type: 3,
    name: '学生',
  },
]

export const PaperGrade = {
  一年级: '一年级',
  二年级: '二年级',
  三年级: '三年级',
  四年级: '四年级',
  五年级: '五年级',
  六年级: '六年级',
  初一: '七年级',
  初二: '八年级',
  初三: '九年级',
  高一: '高一',
  高二: '高二',
  高三: '高三',
}

export const SingleChoice = ['选择题', '单选题', '单项选择题']

export const MultipleChoice = ['多选题', '双项选择题', '多项选择题']

export const QuestionType = {
  singleChoice: 1,
  multipleChoice: 2,
  subjective: 3,
}

export const PracticeMode = {
  2: '基础模式',
  3: '中等模式',
  4: '巩固提升',
  5: '难点突破',
}

export const DifficultyType = [
  { text: '全部难度', value: '' },
  { text: '容易', value: 1 },
  { text: '较易', value: 2 },
  { text: '中等', value: 3 },
  { text: '较难', value: 4 },
  { text: '困难', value: 5 },
]

export const SmartSubject = {
  0: '全部',
  1: '语文',
  2: '数学',
  3: '英语',
  4: '物理',
  5: '化学',
  6: '生物',
  7: '政治',
  8: '历史',
  9: '地理',
  10: '其它',
  101: '推荐课',
  102: '公开课',
}

/**
 * 首页工具配置
 * name: 名字
 * type: key
 * path: 跳转路径
 * platform: 平台
 * login: 是否需要登录
 * bindStudent: 是否需要绑定学生
 * setVersion: 是否需要设置版本
 */
export const BrowserType = {
  version: { name: '设置教材版本', url: '/pages/edit/editInfo', login: true, bindStudent: false, setVersion: false },
  exam: { name: '考试', url: '/uni_modules/yjj-fe-uni-module/examPages/index/index', login: true, bindStudent: false, setVersion: false },
  record: { name: '考试档案', url: '/uni_modules/yjj-fe-uni-module/examPages/examRecord/index', login: true, bindStudent: false, setVersion: false },
  wrongBook: { name: '错题本', url: '/questionPages/index/index', login: true, bindStudent: false, setVersion: false },
  course: { name: '课程', url: '/uni_modules/yjj-fe-uni-module/coursePages/course/course', platform: true, login: true, bindStudent: false, setVersion: false },
  practice: { name: '练习', url: '/practicePages/index/index', login: true, bindStudent: false, setVersion: true },
  paperDownload: { name: '试卷下载', url: '/knowledgePages/paperDownload/index', login: true, bindStudent: false, setVersion: false },
  assignment: { name: '作业', url: '/uni_modules/yjj-fe-uni-module/assignmentsPages/index/index', login: true, bindStudent: true, setVersion: false },
}

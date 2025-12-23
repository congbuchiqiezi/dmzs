export function reportTemplate(options) {
  const type = +options.from === 0 ? '作业' : '练习'
  const knowledges = options.knowledges.join('、')
  const improveTemplate = `经过本次${type}以后，你对${knowledges}的掌握已经有所提升，学习水平又进一步，成为学霸指日可待。`
  const downTemplate = `本次${type}并没有取得理想的效果，你的薄弱知识点的掌握情况没有明显提升，但是熟能生巧，对于顽固的敌人我们更要一遍遍的发起进攻！再来练习一次吧！`
  return options.knowledges && options.knowledges.length ? improveTemplate : downTemplate
}

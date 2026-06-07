import { decodeUnicode } from "@/libs/tools"
import { replace } from "lodash"
import { marked } from "marked"
const markdown = {
  mounted(el) {
    // marked.js 文档：https://marked.js.org/using_pro#renderer
    let innerHTML = el.dataset?.content
    // innerHTML = `\u003cIntroduction\u003e \n\n\u003cFindings and implications for grand strategy\u003e\n \n\n\u003c你可能对以下问题感兴趣\u003e\n1.`
    innerHTML = decodeUnicode(innerHTML)
    // innerHTML = innerHTML.replace(/<(.*)>/g, '< $1 >')
    // innerHTML = `乌克兰2019年的总统选举具有与以往选举不同的特点，主要表现为政治局外人泽连斯基凭借无政治经验的背景，击败多名传统政治人物，以明显优势获胜。这一特征显示出反精英民粹主义政治在乌克兰正成为一种政治趋势。泽连斯基的当选主要由以下三个因素推动：\n\n1. **对现状的不满情绪：**这一点在选举中发挥了巨大作用，许多对传统精英阶层不满的选民选择了支持新人。\n   \n2. **泽连斯基的反精英民粹主义政策：**这些政策吸引了年轻选民的支持，并且他的电视明星效应也为他赢得了不少选票。\n   \n3. **选前曝光的政府腐败丑闻：**这一事件也使得摇摆不定的中间选民倾向于支持泽连斯基。\n\n以上分析显示，乌克兰2019年的总统选举表明了反精英情绪和民粹主义策略在现代政治竞争中的有效性，同时也反映了选民对政治改革及新领导人的渴望。`
    // 替换**后面加一个空格，否则识别不了正确的加粗，比如：1. **对现状的不满情绪：**这一点 需要替换成：1. **对现状的不满情绪：** 这一点
    innerHTML = innerHTML.replace(/\*{2}(.*)\*{2}/g, '**$1** ')
    el.innerHTML = marked(innerHTML, {
      breaks: true, // 允许回车换行。该选项要求 gfm 为true。
    })
  }
}

export default markdown
import fs from 'fs';
import xlsx from 'node-xlsx'
function locale() {
  const fileName = '中台多语言翻译-UPDF.AI.xlsx'
  // 需要转换的Excel表，如有需要，进行更换
  const ex = xlsx.parse(`./src/locale/${fileName}`)
  // ex[0]代表第一张表数据，以此类推
  const data = ex[0].data
  // let arr = []
  // for(let i=0; i<data[0].length; i++){
  //   arr.push('')
  // }
  const arr = {}
  for (let i = 0; i < data[0].length; i++) {
    arr[i] = ''
  }
  // 使用正则，将' 修改为 /'
  // data[0]代表第一行数据，用来做表名
  for (let i = 1; i < data.length; i++) {
    for (let j = 0; j < data[i].length; j++) {
      if (data[i][j]) data[i][j] = data[i][j].replace(/\\'|'/g, "\\'")
      if (j === data[i].length - 1 && data[i][j]) {
        // 循环将所有表数据根据表名进行存储
        for (let l = 1; l < data[0].length; l++) {
          if (data[i][l]) {
            const key = data[i][0].trim()
            const value = data[i][l].trim()
            arr[l] += `  '${key}': '${value}',\n`
          }
        }
      }
    }
  }
  // 思路：以第一行数据做表名，表中数据根据表名存放，数据清晰
  for (let l = 1; l < data[0].length; l++) {
    if (arr[l])
      fs.writeFile(`./src/locale/lang/${data[0][l]}.js`, `export default {\n${arr[l]}}`, function (err) {
        if (err) throw err
      })
  }
}
locale()

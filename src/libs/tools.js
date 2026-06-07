import regexPatterns from "@/libs/regex-patterns"
import JSONBIG from 'json-bigint'
/**
 * 正则验证字符
 * @param {String} type regex-patterns.js中定义的正则类型名称，如：phone，email
 * @param {String} value 要验证的字符串
 * @returns {Boolean}
 */
export const testValue = (type, value) => {
  const pattern = regexPatterns[type]
  if (pattern != null) return pattern.test(value)
  return false
}

/**
 * 复制文字
 * @param {*} text 
 */
export const copyText = (text) => {
  if (navigator?.clipboard) {
    navigator.clipboard.writeText(text)
  } else {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.right = 0
    textarea.style.bottom = 0
    textarea.style.opacity = 0
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
  }
}

/**
 * 获取当前网页中选中的文字
 * @returns 
 */
export const getSelectedText = () => {
  var selectedText = "";
  if (window.getSelection) {
      selectedText = window.getSelection().toString();
  } else if (document.selection && document.selection.type != "Control") {
      selectedText = document.selection.createRange().text;
  }
  return selectedText;
}

/**
 * 生成随机整数
 * @param {*} min 
 * @param {*} max 
 * @returns 
 */
export const getRandomInt = (min, max) => {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 执行时间转化，毫秒转为秒(小数位数直接舍去)
 * @param {*} time 
 * @returns 
 */
export const formatDurationTime = time => {
  return parseInt(time / 1000)
}

/**
 * 是否是safari浏览器
 */
export const isSafari = () => {
  return /^((?!chrome|android).)*safari/i.test(navigator.userAgent)
}

/**
 * 格式化文件大小
 * @param {Number} fileSize 
 * @returns 返回格式化后的KB，MB等单位的字符串
 */
export const formatFileSize = fileSize => {
  if (fileSize === 0) return '0 MB';
  const units = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const k = 1024;
  const i = Math.floor(Math.log(fileSize) / Math.log(k));
  return parseFloat((fileSize / Math.pow(k, i)).toFixed(2)) + units[i];
}

/**
 * 获取客户端系统操作类型
 * @returns 
 */
export const getOSName = () => {
  const userAgent = navigator.userAgent
  if (/^Win/.test(navigator.platform)) {
    return 'WIN'
  } else if (/^Mac/.test(navigator.platform)) {
    return 'MAC'
  } else if (userAgent.indexOf('Android') > -1 || userAgent.indexOf('Adr') > -1) {
    return 'ANDROID'
  } else if (!!userAgent.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/)) {
    return 'IOS'
  } return 'OTHER'
}

/**
 * 给Function添加前置操作，必须返回true才会继续执行方法本身
 * 使用示例：
 * let fn = (a) => { console.log(a) }
 * fn = fn.before((a) => return a > 5)
 * fn(1) // 无输出
 * fn(6) // 6
 */
export const addFunctionBeforePrototype = () => {
  Function.prototype.before = function (beforeFunc) {
    const _self = this
    return function () {
        const beforeResult = beforeFunc.apply(_self, arguments)
        if (beforeResult) {
            return _self.apply(_self, arguments)
        }
        return _self
    }
  }
}

/**
 * 给Function添加后置操作
 * 使用示例：
 * let fn = (a) => console.log(a)
 * fn = fn.after((a) => console.log(a + 1))
 * fn(5) // 5 6
 */
export const addFunctionAfterPrototype = () => {
  Function.prototype.after = function (afterFunc) {
    const _self = this
    return function () {
      const res = _self.apply(_self, arguments)
      afterFunc.apply(_self, arguments)
      return res
    }
  }
}

/**
 * 以类似c语言sprintf方式拼装字符串
 * 例如：sprintf('%s 今年 %d 岁，上 %s 年级', '小明', 11, '五)
 * @param {String} format 
 * @param {*} ...replaceArg
 * @returns 
 */
export const sprintf = (format, ...replaceArg) => {
  if (!format) return ''
  format = format.replace(/\%d/g, '%s')
  return format.replace(/%s/g, function() {
    return replaceArg.shift();
  });
}

/**
 * 转义字符串中的unicode编码字符，比如："这是一个正常的字符 \u003c 这是一个Unicode编码的字符 \u4e3c 这是一个另一个Unicode编码的字符"
 * 转换为："这是一个正常的字符 < 这是一个Unicode编码的字符 中 这是一个另一个Unicode编码的字符“
 * @param {String} str 
 * @returns 
 */
export const decodeUnicode = str => {
  const res = str.replace(/\\u[\dA-F]{4/g, match => {
    const code = parseInt(match.slice(2), 16);
    return String.fromCharCode(code);
  })
  return res
}

/**
 * 字符串首字母大写
 * @param {*} str 
 * @returns 
 */
export const upperCaseFirstLetter = str => {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/**
 * 是否是json字符串
 * @param {*} str 
 * @returns 
 */
export const isJsonStr = str => {
  try {
    JSON.parse(str);
    return true;
  } catch (e) {
    console.log('不是json字符串')
    return false;
  }
}

/**
 * 判断变量是否是数组
 * @param {*} variable 
 * @returns 
 */
export const isArray = variable => {
  return Array.isArray(variable)
}

/**
 * 判断变量是否是对象
 * @param {*} variable 
 * @returns 
 */
export const isObject = variable => {
  return (variable !== null && typeof variable === 'object' && !Array.isArray(variable))
}

/**
 * 判断变量是否是数字(包含小数)
 * @param {*} variable 
 * @returns 
 */
export const isNumber = variable => {
  return typeof variable === 'number' && isFinite(variable);
}

/**
 * 判断变量是否是字符串
 * @param {*} variable 
 * @returns 
 */
export const isString = variable => {
  return typeof variable === 'string';
}

/**
 * 是否是file对象
 * @param {*} obj 
 * @returns 
 */
export const isFile = obj => {
  return typeof obj === 'object' && obj !== null && Object.prototype.toString.call(obj) === '[object File]'
}

/**
 * 转换json字符串中大数字为字符串，并转换成json对象
 * @param {*} jsonStr 
 * @returns {Object|String}
 */
export const jsonBigIntParseWithString = jsonStr => {
  if (!jsonStr) return jsonStr
  return JSONBIG.parse(jsonStr, function (key, value) {
    if (value?._isBigNumber) return value.toString()
    return value
  })
}

/**
 * 把json对象中的大字符串数字转换为int类型，并转换成json字符串
 * [{"id": '770341898677133314', "data": { "id": '770341898677133314', "name": null, "age": 15}}
 * 转换为
 * '[{"id":770341898677133314,"data":{"id":770341898677133314,"name":null,"age":15}}]'
 * @param {*} json 
 * @returns {String}
 */
export const jsonBigIntStringify = json => {
  function transformBigInt (data) {
    if (!data || isString(data) || isNumber(data)) {
      // 14位以上的数字需要转成字符串存储
      if(/^\d{14,}$/.test(data)) {
        return JSONBIG.parse(data)
      }
      return data
    } else {
      for (let key in data) {
        data[key] = transformBigInt(data[key])
      }
    }
    return data
  }
  const transformRes = transformBigInt(json)
  return JSONBIG.stringify(transformRes)
}

/**
 * 获取url参数
 * @param {*} name 
 * @returns 
 */
export const getUrlQuery = name => {
  try {
    const reg = new RegExp(`[&|?]${name}=(.*?)&`,'g')
    let querySearch = location.search
    if (querySearch) { // 兼容客户端的参数有两个问号的情况，比如：/updf?channel=1?productName=win
      querySearch = '?' + querySearch.substr(1, querySearch.length).replace('?', '&')
    }
    const queryMatchs = [...reg.exec(querySearch + '&')]
    if (queryMatchs.length > 0) {
      return queryMatchs[1]
    }
    return ''
  } catch (e) {
    return ''
  }
}

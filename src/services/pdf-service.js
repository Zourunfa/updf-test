import { PDFDocument } from "pdf-lib"

/**
 * 加载pdf Document对象
 * @param {*} file 
 * @returns 
 */
export const loadPdfFileDocument = file => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsArrayBuffer(file)
    reader.onloadend = async () => {
      const arrayBuffer = reader.result
      const pdf = await PDFDocument.load(arrayBuffer, {
        ignoreEncryption: true,
      })
      console.log(pdf)
      resolve(pdf)
    }
    reader.onloaderror = async () => {
      reject(0)
    }
  })
}

/**
 * 获取pdf页书
 * @param {File} file pdf 文件对象
 * @returns {Promise}
 */
export const getPdfPageCount = file => {
  return new Promise((resolve, reject) => {
    loadPdfFileDocument(file).then((pdf) => {
      resolve(pdf.getPageCount())
    }).catch((err) => {
      reject(err)
    })
  })
}

/**
 * 获取pdf是否有加密
 * @param {*} file 
 * @returns 
 */
export const getPdfIsEncrypted = file => {
  return new Promise((resolve, reject) => {
    loadPdfFileDocument(file).then((pdf) => {
      resolve(pdf.isEncrypted)
    }).catch((err) => {
      reject(err)
    })
  })
}

/**
 * 获取pdf首页当作logo，返回File对象
 * @param {*} file 
 * @returns 
 */
export const getPdfLogoAsFile = file => {
  return new Promise((resolve, reject) => {
    loadPdfFileDocument(file).then(pdf => {
      try {
        const { doc } = pdf.getPage(0)
        doc.saveAsBase64({ format: 'jpeg', quality: 10 }).then(base64 => {
          const contentType = 'image/jpeg'
          const raw = atob(base64)
          const rawLength = raw.length
          // 创建一个Uint8Array，并使用字符串的长度来创建它
          const uInt8Array = new Uint8Array(rawLength)
          // 遍历字符串，每一个字符转换成一个ASCII码
          for (let i = 0; i < rawLength; i++) {
            uInt8Array[i] = raw.charCodeAt(i)
          }
          // 使用Blob对象创建File对象
          const blob = new Blob([uInt8Array], { type: contentType })
          const file = new File([blob], 'logo.jpeg', { type: contentType })
          resolve(file)
        })
      } catch (err) {
        reject(err)
      }
    })
  })
}
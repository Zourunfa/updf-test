import markdown from "./modules/markdown"
import highlight from "./modules/highlight"
import clickOutside from "./modules/click-outside"
const directivesList = {
  markdown,
  highlight,
  'click-outside': clickOutside,
}

const directives = {
  install: function (app) {
    Object.keys(directivesList).forEach((key) => {
      app.directive(key, directivesList[key])
    })
  }
}

export default directives
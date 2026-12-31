import {spheres} from './content.js'
export const mystical=false
export const cards=["./cards/01-family.png","./cards/02-friends.png","./cards/03-career.png","./cards/04-finances.png","./cards/05-health.png","./cards/06-home.png","./cards/07-experiences.png","./cards/08-inner-world.png"]
export const artwork=s=>cards[spheres.indexOf(s)]||'./cover.jpg'
export const palette=["#875346","#73634d","#645977","#8c654c","#735966","#56694b","#795647","#605575"]
export const tint=s=>palette[spheres.indexOf(s)]||'#795647'
export const artTag=s=>'<img src="'+artwork(s)+'" alt="">'

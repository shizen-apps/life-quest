import {spheres} from './content.js'
export const mystical=true
export const cards=["./cards/01-self.png","./cards/02-love.png","./cards/03-people.png","./cards/04-home.png","./cards/05-path.png","./cards/06-nature.png","./cards/07-magic.png","./cards/08-joy.png"]
export const artwork=s=>cards[spheres.indexOf(s)]||'./cover.jpg'
export const palette=["#594568","#963e35","#555b39","#895434","#522b35","#555b39","#594568","#963e35"]
export const tint=s=>palette[spheres.indexOf(s)]||'#522b35'
export const artTag=s=>'<img src="'+artwork(s)+'" alt="">'

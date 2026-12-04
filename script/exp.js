const Module = require("module")
const path = require("path")

const root = path.resolve(__dirname, "..")
const mapped = {
  "@jscad/modeling": path.join(root, "packages/modeling"),
  "@jscad/array-utils": path.join(root, "packages/utils/array-utils"),
  "@jscad/io-utils": path.join(root, "packages/io/io-utils"),
  "saxes": path.join(root, "script/node_modules/saxes")
}
const resolveFilename = Module._resolveFilename
Module._resolveFilename = function (request, parent, isMain, options) {
  if (Object.prototype.hasOwnProperty.call(mapped, request)) {
    return resolveFilename.call(this, mapped[request], parent, isMain, options)
  }
  return resolveFilename.call(this, request, parent, isMain, options)
}

const deserialize = require("../packages/io/svg-deserializer").deserialize
const modeling = require("../packages/modeling")
const area = modeling.measurements.measureArea
const box = modeling.measurements.measureBoundingBox

const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg">${inner}</svg>`

const cases = [
  ["方科", "geom2", svg(`<rect x="0" y="0" width="1e1" height="2e1"/>`)],
  ["十格", "geom2", svg(`<polygon points="0,0 10,0 10,20 0,20"/>`)],
  ["科学", "geom2", svg(`<polygon points="0,0 1e1,0 1e1,2e1 0,2e1"/>`)],
  ["大写", "geom2", svg(`<polygon points="0,0 1E1,0 1E1,2E1 0,2E1"/>`)],
  ["负号", "geom2", svg(`<polygon points="0,0 10,0 10,-1e1"/>`)],
  ["直", "path", svg(`<path d="M0 0 H10 V20"/>`)],
  ["科", "path", svg(`<path d="M0 0 H1e1 V2e1"/>`)],
  ["小点", "path", svg(`<path d="M1e-1 2e-1"/>`)]
]

for (const [name, target, src] of cases) {
  const list = [].concat(deserialize({ output: "geometry", target }, src)).flat().filter((g) => g)
  if (!list.length) {
    console.log(name, "空")
    continue
  }
  for (const geometry of list) {
    const points = geometry.sides
      ? modeling.geometries.geom2.toPoints(geometry)
      : modeling.geometries.path2.toPoints(geometry)
    const end = points.length ? points[points.length - 1] : []
    console.log(name, area(geometry), JSON.stringify(box(geometry)), JSON.stringify(end))
  }
}

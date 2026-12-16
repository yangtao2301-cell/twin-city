const fs = require('fs')
const path = require('path')

const source = path.resolve(process.argv[2] || 'D:/SDK')
const target = path.resolve(__dirname, '../public/aircity')
const files = ['ac.min.js', 'ac_conf.js']

for (const file of files) {
  fs.accessSync(path.join(source, file), fs.constants.R_OK)
}
fs.mkdirSync(target, { recursive: true })
for (const file of files) {
  fs.copyFileSync(path.join(source, file), path.join(target, file))
}

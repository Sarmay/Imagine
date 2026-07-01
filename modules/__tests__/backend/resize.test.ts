import * as os from 'os'
import * as path from 'path'
import * as fs from 'fs-extra'
import Jimp from 'jimp'
import resize from '../../backend/resize'
import { ResizeMode } from '../../common/types'

const relPath = (file: string) => path.resolve(__dirname, file)
const source = relPath('../_files/600_600.png')

const createTargetPath = (suffix: string) => path.join(
  os.tmpdir(),
  `imagine-resize-test-${Date.now()}-${suffix}.png`,
)

test('resize with width only preserves aspect ratio', async () => {
  const target = createTargetPath('width')

  await resize(source, target, {
    width: 300,
  })

  const image = await Jimp.read(target)
  expect(image.getWidth()).toBe(300)
  expect(image.getHeight()).toBe(300)

  await fs.remove(target)
})

test('resize with ratio scales both dimensions', async () => {
  const target = createTargetPath('ratio')

  await resize(source, target, {
    ratio: 50,
    mode: ResizeMode.SCALE,
  })

  const image = await Jimp.read(target)
  expect(image.getWidth()).toBe(300)
  expect(image.getHeight()).toBe(300)

  await fs.remove(target)
})

test('crop resize fills the target size', async () => {
  const target = createTargetPath('crop')

  await resize(source, target, {
    width: 320,
    height: 180,
    mode: ResizeMode.CROP,
  })

  const image = await Jimp.read(target)
  expect(image.getWidth()).toBe(320)
  expect(image.getHeight()).toBe(180)

  await fs.remove(target)
})

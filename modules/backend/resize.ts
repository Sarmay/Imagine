import Jimp from 'jimp'
import { IResizeOptions, ResizeMode } from '../common/types'

const normalizeDimension = (value?: number) => (
  value && value > 0 ? Math.round(value) : undefined
)

const normalizeRatio = (value?: number) => (
  value && value > 0 ? value : undefined
)

const resize = async (
  sourcePath: string,
  destPath: string,
  options: IResizeOptions,
): Promise<void> => {
  const width = normalizeDimension(options.width)
  const height = normalizeDimension(options.height)
  const ratio = normalizeRatio(options.ratio)
  const { mode = ResizeMode.SCALE } = options

  if (!ratio && !width && !height) {
    return
  }

  const image = await Jimp.read(sourcePath)
  const originalWidth = image.getWidth()
  const originalHeight = image.getHeight()

  let processedImage: Jimp

  switch (mode) {
    case ResizeMode.STRETCH:
      processedImage = width && height
        ? image.resize(width, height)
        : image.resize(width || Jimp.AUTO, height || Jimp.AUTO)
      break

    case ResizeMode.CROP: {
      if (!width || !height) {
        processedImage = image.resize(width || Jimp.AUTO, height || Jimp.AUTO)
        break
      }

      const scale = Math.max(width / originalWidth, height / originalHeight)
      const scaledWidth = Math.round(originalWidth * scale)
      const scaledHeight = Math.round(originalHeight * scale)

      processedImage = image.resize(scaledWidth, scaledHeight)

      const offsetX = Math.round((scaledWidth - width) / 2)
      const offsetY = Math.round((scaledHeight - height) / 2)

      processedImage = processedImage.crop(offsetX, offsetY, width, height)
      break
    }

    case ResizeMode.SCALE:
    default: {
      if (ratio) {
        const scaledWidth = Math.max(1, Math.round(originalWidth * (ratio / 100)))
        const scaledHeight = Math.max(1, Math.round(originalHeight * (ratio / 100)))
        processedImage = image.resize(scaledWidth, scaledHeight)
      } else {
        processedImage = image.resize(width || Jimp.AUTO, height || Jimp.AUTO)
      }
      break
    }
  }

  await processedImage.writeAsync(destPath)
}

export default resize

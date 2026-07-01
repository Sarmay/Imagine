import * as os from 'os'
import * as fs from 'fs-extra'
import * as path from 'path'
import { IImageFile, IOptimizeOptions, SupportedExt } from '../common/types'
import * as fu from '../common/file-utils'
import {
  pngquant, mozjpeg, cwebp, IOptimizeMethod,
} from '../optimizers'
import { getFileUrl } from '../common/file-utils'
import convert from './convert'
import resize from './resize'

const platform = os.platform()

const optimize = async (
  image: IImageFile,
  options: IOptimizeOptions,
): Promise<IImageFile> => {
  const sourcePath = fu.getFilePath(image)
  const optimizedId = fu.md5(image.id + JSON.stringify(options))
  const exportExt = options.exportExt || image.ext

  const dest: Partial<IImageFile> = {
    id: optimizedId,
    ext: exportExt,
    originalName: image.originalName,
  }

  const destPath = fu.getFilePath(dest)

  dest.url = getFileUrl(destPath)

  try {
    dest.size = await fu.getSize(destPath)
  } catch (err) {
    let intermediatePath = sourcePath

    if (options.resize && (options.resize.ratio || options.resize.width || options.resize.height)) {
      const resizeId = fu.md5(`${image.id}-resize-${JSON.stringify(options.resize)}`)
      intermediatePath = path.join(fu.tmpdir, `${resizeId}.${exportExt}`)
      await resize(sourcePath, intermediatePath, options.resize)
    }

    if (platform !== 'darwin' && image.ext === 'jpg' && exportExt === 'png') {
      const tempPath = intermediatePath.replace(/\.[^.]+$/, '.1.png')

      try {
        await fs.access(tempPath)
      } catch (error) {
        await convert(intermediatePath, tempPath)
      }

      intermediatePath = tempPath
    }

    const factory: { [ext: string]: IOptimizeMethod } = {
      [SupportedExt.png]: pngquant,
      [SupportedExt.jpg]: mozjpeg,
      [SupportedExt.webp]: cwebp,
    }

    const optimizeMethod = factory[exportExt]

    if (!optimizeMethod) {
      throw new Error(`Unsupported file format: ${image.ext}`)
    }

    await optimizeMethod(intermediatePath, destPath, options)

    dest.size = await fu.getSize(destPath)
  }

  return dest as IImageFile
}

export default optimize

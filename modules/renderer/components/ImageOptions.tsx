import React, { PureComponent } from 'react'
import {
  SupportedExt, IOptimizeOptions, Empty, ResizeMode, IResizeOptions,
} from '../../common/types'
import ColorNumber from './ColorNumber'
import Quality from './Quality'
import __ from '../../locales'

import './ImageOptions.less'

interface ImageOptionsProps {
  ext: SupportedExt
  options: IOptimizeOptions
  precision: boolean
  onChange(options: IOptimizeOptions): void
}

export default class ImageOptions extends PureComponent<ImageOptionsProps, Empty> {
  private readonly inputIdPrefix = `resize-${Math.random().toString(36).slice(2)}`

  private readonly resizeModeName = `${this.inputIdPrefix}-mode`

  handleColorChange = (color: number) => {
    this.props.onChange({
      ...this.props.options,
      color,
    })
  }

  handleQualityChange = (quality: number) => {
    this.props.onChange({
      ...this.props.options,
      quality,
    })
  }

  handleResizeNumberChange = (key: 'width' | 'height', value: string) => {
    const currentResize = this.props.options.resize || { mode: ResizeMode.SCALE }
    const newResize: IResizeOptions = { ...currentResize }
    const parsed = Number.parseInt(value, 10)

    if (Number.isFinite(parsed) && parsed > 0) {
      newResize[key] = Math.min(parsed, 10000)
    } else {
      delete newResize[key]
    }

    this.props.onChange({
      ...this.props.options,
      resize: newResize,
    })
  }

  handleResizeModeChange = (mode: ResizeMode) => {
    const currentResize = this.props.options.resize || { mode: ResizeMode.SCALE }

    this.props.onChange({
      ...this.props.options,
      resize: {
        ...currentResize,
        mode,
      },
    })
  }

  handleResizeToggle = () => {
    const { resize } = this.props.options
    if (resize) {
      const newOptions = { ...this.props.options }
      delete newOptions.resize
      this.props.onChange(newOptions)
    } else {
      this.props.onChange({
        ...this.props.options,
        resize: {
          width: 1920,
          height: 1080,
          mode: ResizeMode.SCALE,
        },
      })
    }
  }

  renderResizeOptions() {
    const hasResize = !!this.props.options.resize
    const resize = this.props.options.resize || { mode: ResizeMode.SCALE }
    const resizeMode = resize.mode || ResizeMode.SCALE
    const canUseBoxModes = !!(resize.width && resize.height)

    return (
      <div className="image-options resize-section">
        <div className="resize-header">
          <label className="checkbox-label" htmlFor={`${this.inputIdPrefix}-enabled`}>
            <input
              id={`${this.inputIdPrefix}-enabled`}
              type="checkbox"
              checked={hasResize}
              onChange={this.handleResizeToggle}
            />
            <span>{__('resize')}</span>
          </label>
        </div>

        {hasResize && (
          <div className="resize-content">
            <div className="resize-size">
              <input
                type="number"
                min="1"
                max="10000"
                value={resize.width || ''}
                onChange={(e) => this.handleResizeNumberChange('width', e.target.value)}
                placeholder={__('width')}
              />
              <span className="size-separator">×</span>
              <input
                type="number"
                min="1"
                max="10000"
                value={resize.height || ''}
                onChange={(e) => this.handleResizeNumberChange('height', e.target.value)}
                placeholder={__('height')}
              />
            </div>

            <div className="resize-mode">
              <label className="radio-label" htmlFor={`${this.inputIdPrefix}-scale`}>
                <input
                  id={`${this.inputIdPrefix}-scale`}
                  type="radio"
                  name={this.resizeModeName}
                  checked={resizeMode === ResizeMode.SCALE || !canUseBoxModes}
                  onChange={() => this.handleResizeModeChange(ResizeMode.SCALE)}
                />
                <span>{__('scale')}</span>
              </label>
              <label className="radio-label" htmlFor={`${this.inputIdPrefix}-stretch`}>
                <input
                  id={`${this.inputIdPrefix}-stretch`}
                  type="radio"
                  name={this.resizeModeName}
                  checked={canUseBoxModes && resizeMode === ResizeMode.STRETCH}
                  disabled={!canUseBoxModes}
                  onChange={() => this.handleResizeModeChange(ResizeMode.STRETCH)}
                />
                <span>{__('stretch')}</span>
              </label>
              <label className="radio-label" htmlFor={`${this.inputIdPrefix}-crop`}>
                <input
                  id={`${this.inputIdPrefix}-crop`}
                  type="radio"
                  name={this.resizeModeName}
                  checked={canUseBoxModes && resizeMode === ResizeMode.CROP}
                  disabled={!canUseBoxModes}
                  onChange={() => this.handleResizeModeChange(ResizeMode.CROP)}
                />
                <span>{__('crop')}</span>
              </label>
            </div>
          </div>
        )}
      </div>
    )
  }

  renderPNG() {
    return (
      <div className="image-options-container">
        <div className="image-options">
          <div>{__('colors')}</div>
          <ColorNumber
            value={this.props.options.color || 0}
            onChange={this.handleColorChange}
            nativeStep={this.props.precision ? 0.1 : 1}
          />
        </div>
        {this.renderResizeOptions()}
      </div>
    )
  }

  renderJPGWebp() {
    return (
      <div className="image-options-container">
        <div className="image-options">
          <div>{__('quality')}</div>
          <Quality
            value={this.props.options.quality || 0}
            onChange={this.handleQualityChange}
            nativeStep={this.props.precision ? 0.1 : 1}
          />
          <span className="percent-symbol">%</span>
        </div>
        {this.renderResizeOptions()}
      </div>
    )
  }

  render() {
    const { ext } = this.props

    switch (ext) {
      case SupportedExt.jpg:
      case SupportedExt.webp:
        return this.renderJPGWebp()

      case SupportedExt.png:
        return this.renderPNG()
      default:
    }

    return null
  }
}

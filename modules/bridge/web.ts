import { ImagineAPI } from './interface'

declare global {
  interface Window {
    imagineAPI?: ImagineAPI
  }
}

export const imagineAPI: ImagineAPI = window.imagineAPI as ImagineAPI

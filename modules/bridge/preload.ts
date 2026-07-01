import {
  contextBridge, ipcRenderer, shell, webUtils,
} from 'electron'
import logger from 'electron-log'
import { IpcChannel } from '../common/types'
import { createAsyncCall } from './async-call/renderer'
import { ImagineAPI } from './interface'

const imagineAPI: ImagineAPI = {
  logger,
  ipcSend(channel, payload) {
    ipcRenderer.send(channel, payload)
  },
  ipcListen(channel, listener) {
    ipcRenderer.on(channel, (event, payload) => listener(payload))
  },
  optimize: createAsyncCall(IpcChannel.OPTIMIZE),
  getPathForFile(file: File) {
    return webUtils.getPathForFile(file)
  },
  openExternal: shell.openExternal,
}

contextBridge.exposeInMainWorld('imagineAPI', imagineAPI)

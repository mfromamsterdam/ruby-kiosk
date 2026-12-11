import type { Services } from './contracts'
import { mockServices } from './mocks/mockServices'

/**
 * The services the screens use. Today everything is simulated.
 * To go live with, say, a real card terminal, only this line changes.
 */
export const services: Services = mockServices

export type { Services } from './contracts'

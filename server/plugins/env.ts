import env from '../../env'

export default defineNitroPlugin(() => {
  if (!env)
    throw new Error('Environment schema was not registered')
})

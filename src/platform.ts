interface PlatformSdk {
  init(): Promise<void>
  data: Pick<Storage, 'getItem' | 'setItem'>
  game: { loadingStart(): void; loadingStop(): void; gameplayStart(): void; gameplayStop(): void }
}

let sdk: PlatformSdk | undefined
let playing = false

export async function initPlatform(): Promise<boolean> {
  if (import.meta.env.MODE !== 'crazygames') return true
  try {
    const script = document.createElement('script')
    script.src = 'https://sdk.crazygames.com/crazygames-sdk-v3.js'
    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(reject, 3300)
      script.onload = () => { clearTimeout(timer); resolve() }
      script.onerror = () => { clearTimeout(timer); reject() }
      document.head.append(script)
    })
    const service = (window as Window & { CrazyGames?: { SDK: PlatformSdk } }).CrazyGames?.SDK
    if (!service) return false
    await Promise.race([service.init(), new Promise((_, reject) => window.setTimeout(reject, 3300))])
    service.game.loadingStart()
    sdk = service
    return true
  } catch {
    return false
  }
}

export function storage() {
  if (sdk) return sdk.data
  if (import.meta.env.MODE === 'crazygames') throw Error('Platform storage unavailable')
  return localStorage
}

export function loadingDone() {
  sdk?.game.loadingStop()
}

export function gameplay(active: boolean) {
  if (playing === active) return
  playing = active
  if (active) sdk?.game.gameplayStart()
  else sdk?.game.gameplayStop()
}


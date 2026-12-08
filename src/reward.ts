export class CoinFlight {
  private frame = 0
  private layer?: HTMLElement
  private counter?: HTMLElement
  private total = 0

  finish() {
    cancelAnimationFrame(this.frame)
    this.layer?.remove()
    if (this.counter) this.counter.textContent = String(this.total)
    this.counter = undefined
    this.layer = undefined
  }

  start(host: HTMLElement, source: HTMLElement, counter: HTMLElement, amount: number, total: number, reduced: boolean, arrived: (step: number) => void) {
    this.finish()
    this.total = total
    this.counter = counter
    counter.textContent = String(total - amount)
    if (reduced) {
      this.frame = requestAnimationFrame(() => { arrived(0); this.finish() })
      return
    }
    const layer = document.createElement('div')
    layer.className = 'coin-flight'
    layer.setAttribute('aria-hidden','true')
    const coins = Array.from({ length: 7 }, () => {
      const coin = document.createElement('i')
      const token = document.createElement('img')
      token.src = './coin-token.svg'
      token.alt = ''
      coin.append(token)
      layer.append(coin)
      return coin
    })
    host.append(layer)
    this.layer = layer
    const sparkle = document.createElement('b')
    layer.append(sparkle)
    const start = performance.now()
    let delivered = 0
    const tick = (now: number) => {
      const from = source.getBoundingClientRect()
      const to = counter.parentElement!.getBoundingClientRect()
      const age = now-start
      let count = 0
      coins.forEach((coin, index) => {
        const p = Math.max(0, Math.min(1,(age-index*68)/850))
        if (p === 0 || p === 1) {
          coin.hidden = true
          if (p === 1) count++
          return
        }
        coin.hidden = false
        const lift = Math.sin(p*Math.PI)
        const t = p*p*(3-2*p)
        const x1 = from.x+from.width/2, y1 = from.y+from.height/2
        const x2 = to.x+to.width/2, y2 = to.y+to.height/2
        const x = x1+(x2-x1)*t+(index-3)*Math.min(27, innerWidth * .046)*lift
        const y = y1+(y2-y1)*t-(45+index*5)*lift
        const pop = p < .14 ? .65 + (p / .14) * .52 : 1.17 - (p - .14) * .52
        coin.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) rotate(' + (index*15+p*160) + 'deg) perspective(110px) rotateY(' + (p*450) + 'deg) scale(' + (pop + lift * .14) + ')'
      })
      if (count > delivered) {
        delivered = count
        counter.textContent = String(total - amount + Math.round(amount*count/coins.length))
        counter.parentElement?.animate([{ scale:'1.14', filter:'brightness(1.22)' }, { scale:'1', filter:'brightness(1)' }], { duration:180 })
        sparkle.style.transform = 'translate(' + (to.left + 4) + 'px,' + (to.bottom - 15) + 'px)'
        sparkle.getAnimations().forEach(motion => motion.cancel())
        sparkle.animate([{ opacity: .9, scale: .4 },{ opacity: .6, scale: 1.15 },{ opacity: 0, scale: 1.45 }], { duration:220, fill: 'forwards' })
        arrived(count - 1)
      }
      if (delivered < coins.length) this.frame = requestAnimationFrame(tick)
      else this.finish()
    }
    this.frame = requestAnimationFrame(tick)
  }
}


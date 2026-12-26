export function loadCheckout() {
  if (window.Razorpay) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => (window.Razorpay ? resolve() : reject(new Error('Checkout unavailable')))
    script.onerror = () => reject(new Error('Checkout unavailable'))
    document.head.appendChild(script)
  })
}

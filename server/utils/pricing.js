// Order pricing. The web client shows the same numbers (client/src/lib/pricing.ts); the server's
// result is what the order stores.
export const TAX_RATE = 0.18
export const FREE_SHIPPING_FROM = 1000
export const SHIPPING_FEE = 99

const round2 = (n) => Math.round(n * 100) / 100

export const priceOrder = (items) => {
    const itemsPrice = round2(items.reduce((sum, item) => sum + item.price * item.quantity, 0))
    const shippingPrice = itemsPrice === 0 || itemsPrice >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE
    const taxPrice = round2(itemsPrice * TAX_RATE)
    return { itemsPrice, shippingPrice, taxPrice, totalPrice: round2(itemsPrice + shippingPrice + taxPrice) }
}

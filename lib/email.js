import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendOrderConfirmation(order) {
  const itemsList = order.items
    .map(
      (item) =>
        `<tr>
          <td style="padding:8px;border-bottom:1px solid #3f3f46">${item.name} (${item.size})</td>
          <td style="padding:8px;border-bottom:1px solid #3f3f46">x${item.quantity}</td>
          <td style="padding:8px;border-bottom:1px solid #3f3f46">₹${(item.price * item.quantity).toLocaleString()}</td>
        </tr>`
    )
    .join('')

  await resend.emails.send({
    from: process.env.EMAIL_FROM || 'orders@ravage.com',
    to: order.user.email,
    subject: `RAVAGE — Order Confirmed #${order._id.toString().slice(-6).toUpperCase()}`,
    html: `
      <div style="background:#09090b;color:#fafafa;font-family:sans-serif;padding:40px;max-width:600px;margin:0 auto">
        <h1 style="font-size:32px;letter-spacing:4px;color:#dc2626;margin:0 0 8px">RAVAGE</h1>
        <p style="color:#71717a;margin:0 0 32px">MMA PERFORMANCE WEAR</p>
        <h2 style="font-size:20px;margin:0 0 16px">Order Confirmed</h2>
        <p style="color:#a1a1aa">Hi ${order.user.name}, your order has been received and is being processed.</p>
        <div style="background:#18181b;border:1px solid #3f3f46;border-radius:8px;padding:24px;margin:24px 0">
          <p style="color:#71717a;font-size:12px;letter-spacing:2px;margin:0 0 16px">ORDER ITEMS</p>
          <table style="width:100%;border-collapse:collapse">${itemsList}</table>
          <div style="border-top:1px solid #3f3f46;margin-top:16px;padding-top:16px;text-align:right">
            <strong style="font-size:18px;color:#dc2626">Total: ₹${order.total.toLocaleString()}</strong>
          </div>
        </div>
        <p style="color:#71717a;font-size:12px">We'll notify you when your order ships. Thank you for choosing RAVAGE.</p>
      </div>
    `,
  })
}

export async function sendShippingUpdate(order, trackingNumber) {
  await resend.emails.send({
    from: process.env.EMAIL_FROM || 'orders@ravage.com',
    to: order.user.email,
    subject: `RAVAGE — Your Order Has Shipped!`,
    html: `
      <div style="background:#09090b;color:#fafafa;font-family:sans-serif;padding:40px;max-width:600px;margin:0 auto">
        <h1 style="font-size:32px;letter-spacing:4px;color:#dc2626;margin:0 0 32px">RAVAGE</h1>
        <h2>Your order is on the way!</h2>
        <p style="color:#a1a1aa">Tracking Number: <strong style="color:#fafafa">${trackingNumber}</strong></p>
      </div>
    `,
  })
}

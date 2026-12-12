// Small helpers shared by the pages

// badge colors: g = green, r = red, w = white
export const STATUS_TONE = {
  Active: 'g',
  Expired: 'r',
  Pending: 'w',
  Paid: 'g',
  Failed: 'r',
}

// "Rahul Sharma" -> "RS"
export const initials = (name) =>
  name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

// 124500 -> "₹1,24,500"
export const rupees = (n) => '₹' + Number(n).toLocaleString('en-IN')

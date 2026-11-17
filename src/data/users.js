/**
 * Mock user. Placeholder values: replace with the real demo account when available.
 * No password is stored here on purpose; authentication will be simulated separately.
 *
 * @typedef {Object} Address
 * @property {string}  id
 * @property {string}  label
 * @property {string}  firstName
 * @property {string}  lastName
 * @property {string}  line1
 * @property {string}  [line2]
 * @property {string}  city
 * @property {string}  state       US state code.
 * @property {string}  zip
 * @property {string}  country
 * @property {string}  phone
 * @property {string}  email
 * @property {boolean} isDefault
 *
 * @typedef {Object} User
 * @property {string}    id
 * @property {string}    name
 * @property {string}    email
 * @property {number}    giftPoints   Whole points. Redemption value is decided by pricing logic, not here.
 * @property {Address[]} savedAddresses
 * @property {string[]}  orderIds     References to orders in orders.js, oldest first.
 */

/** @type {User} */
export const mockUser = {
  id: 'user-demo',
  name: 'Angelina León',
  email: 'demo@example.com',
  giftPoints: 1250,
  savedAddresses: [
    {
      id: 'addr-001',
      label: 'Home',
      firstName: 'Angelina',
      lastName: 'León',
      line1: '742 Maple Street',
      line2: 'Apt 3B',
      city: 'Portland',
      state: 'OR',
      zip: '97201',
      country: 'US',
      phone: '+1 503-555-0142',
      email: 'demo@example.com',
      isDefault: true,
    },
  ],
  orderIds: ['ord-1001', 'ord-1002'],
}

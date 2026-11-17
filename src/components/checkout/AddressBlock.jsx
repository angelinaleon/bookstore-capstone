import { countryName } from '../../utils/addressValidation.js'

/** Read-only postal address, rendered with the semantic <address> element. */
function AddressBlock({ address }) {
  const region = [address.city, address.state].filter(Boolean).join(', ')
  return (
    <address className="address-block">
      <strong>
        {address.firstName} {address.lastName}
      </strong>
      <span>{address.line1}</span>
      {address.line2 && <span>{address.line2}</span>}
      <span>
        {region} {address.zip}
      </span>
      <span>{countryName(address.country)}</span>
      {address.phone && <span>{address.phone}</span>}
      {address.email && <span>{address.email}</span>}
    </address>
  )
}

export default AddressBlock

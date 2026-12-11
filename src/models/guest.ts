/** What the guest enters during Data collection. Provisional until the Phase 3 designs. */
export interface GuestDetails {
  firstName: string
  lastName: string
  email: string
  nationality: string
  isBusinessTrip: boolean
  companyName: string
  street: string
  postalCode: string
  city: string
  country: string
  signatureCaptured: boolean
}

export const emptyGuest: GuestDetails = {
  firstName: '',
  lastName: '',
  email: '',
  nationality: '',
  isBusinessTrip: false,
  companyName: '',
  street: '',
  postalCode: '',
  city: '',
  country: '',
  signatureCaptured: false,
}

import { z } from 'zod'

// Phone validation: Indian mobile numbers
const phoneRegex = /^[6-9][0-9]{9}$/

export const phoneSchema = z
  .string()
  .regex(phoneRegex, 'Phone number must be 10 digits starting with 6, 7, 8, or 9')

// Password validation
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character')

// Full name validation
export const fullNameSchema = z
  .string()
  .transform(val => val.trim())
  .pipe(z.string().min(3, 'Full name must be at least 3 characters'))

// DOB validation (min 18 years)
export const dobSchema = z
  .string()
  .refine(
    (val) => {
      const dob = new Date(val)
      const today = new Date()
      const age = today.getFullYear() - dob.getFullYear()
      const monthDiff = today.getMonth() - dob.getMonth()
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        return age - 1 >= 18
      }
      return age >= 18
    },
    { message: 'You must be at least 18 years old' }
  )

// Login schema
export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

// Customer registration schema
export const customerRegisterSchema = z.object({
  full_name: fullNameSchema,
  email: z.string().email('Please enter a valid email address'),
  phone: phoneSchema,
  password: passwordSchema,
  confirm_password: z.string(),
  referral_code: z.string().optional(),
}).refine(data => data.password === data.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
})

// Seller registration schema
export const sellerRegisterSchema = z.object({
  full_name: fullNameSchema,
  email: z.string().email('Please enter a valid email address'),
  phone: phoneSchema,
  dob: dobSchema,
  address: z.string().min(1, 'Address is required'),
  password: passwordSchema,
  confirm_password: z.string(),
}).refine(data => data.password === data.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
})

// Forgot password schema
export const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

// Update profile schema
export const updateProfileSchema = z.object({
  full_name: fullNameSchema,
  phone: phoneSchema.optional(),
  dob: dobSchema.optional(),
  address: z.string().optional(),
})

export type LoginFormData = z.infer<typeof loginSchema>
export type CustomerRegisterFormData = z.infer<typeof customerRegisterSchema>
export type SellerRegisterFormData = z.infer<typeof sellerRegisterSchema>
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>
export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>

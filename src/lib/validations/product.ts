import { z } from 'zod'

export const productSchema = z.object({
  product_name: z
    .string()
    .min(2, 'Product name must be at least 2 characters')
    .max(200, 'Product name must be less than 200 characters'),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(5000, 'Description must be less than 5000 characters'),
  category_id: z.string().uuid('Please select a category'),
  price: z
    .number()
    .positive('Price must be greater than 0')
    .max(10000000, 'Price cannot exceed ₹1,00,00,000'),
  compare_at_price: z
    .number()
    .positive('Compare price must be greater than 0')
    .optional()
    .nullable(),
  quantity: z
    .number()
    .int('Quantity must be a whole number')
    .min(0, 'Quantity cannot be negative'),
  address: z.string().optional(),
  tags: z.array(z.string()).optional(),
})

export type ProductFormData = z.infer<typeof productSchema>

import z from "zod";

const ProductCreationRequestSchema = z.object(
    {
        sku : z.string({
            error : "Invalid SKU"
        }).min(1, {
            error : "Please provide a SKU"
        }),

        name : z.string({
            error : "Invalid product name"
        }).min(1, {
            error : "Please provide a product name"
        }),

        altNames : z.array(z.string()).default([]),

        description : z.string().default(""),

        price : z.number({
            error : "Invalid price"
        }),

        compareAtPrice : z.number().default(0),

        countDown : z.string({
            error : "Invalid countdown timestamp"
        }).optional(),

        category : z.string().optional(),

        brand : z.string().optional(),

        mediaIds : z.array(z.string()).default([])
    }
)

export default ProductCreationRequestSchema;
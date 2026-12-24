import z from "zod";

const ProductUpdateRequestSchema = z.object(
    {
        sku : z.string({
            error : "Invalid SKU"
        }).min(1, {
            error : "Please provide a SKU"
        }).nullable().optional(),

        name : z.string({
            error : "Invalid product name"
        }).min(1, {
            error : "Please provide a product name"
        }).nullable().optional(),

        altNames : z.array(z.string()).nullable().optional(),

        description : z.string().nullable().optional(),

        price : z.number({
            error : "Invalid price"
        }).nullable().optional(),

        compareAtPrice : z.number().nullable().optional(),

        countDown : z.string({
            error : "Invalid countdown timestamp"
        }).nullable().optional(),

        category : z.string().nullable().optional(),

        brand : z.string().nullable().optional(),

        mediaIds : z.array(z.string()).nullable().optional()
    }
)

export default ProductUpdateRequestSchema;
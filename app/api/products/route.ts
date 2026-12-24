import { NextRequest, NextResponse } from "next/server";
import * as jose from "jose";
import { InvalidUserInformationException, isHavePermission, UserNotFoundException } from "@/utils/authentication";
import { Permission, ProductStatus } from "@/app/generated/prisma/enums";
import productCreationRequestSchema from "@/dto/productCreationRequest";
import z from "zod";
import prisma from "@/lib/prisma";
import productUpdateRequestSchema from "@/dto/productUpdateRequest";

export async function GET(req : NextRequest){

    const products = await prisma.product.findMany({
        //status != DELETED
        where : {
            status : {
                not : ProductStatus.DELETED
            }
        }
    })

    return NextResponse.json(
        {
            message : "Product fetched successfully",
            products : products
        },
        {
            status : 200
        }
    )

}

export async function POST(req : NextRequest){

    try{

        const isAllowed = await isHavePermission(req, Permission.CREATE_PRODUCT)

        if(!isAllowed) {
            return NextResponse.json(
                {
                    message : "You are not allowed to perform this action"
                },
                {
                    status : 403
                }
            )
        }

        const body = await req.json()

        const productCreationRequest = productCreationRequestSchema.parse(body)

        const exisitingProduct = await prisma.product.findFirst({
            where : {
                sku : productCreationRequest.sku
            }
        })

        if(exisitingProduct != null){
            return NextResponse.json(
                {
                    message : "Product with this SKU already exists"
                },
                {
                    status : 400
                }
            )
        }

        const createdProduct = await prisma.product.create(
            {
                data : {
                    sku : productCreationRequest.sku,
                    name : productCreationRequest.name,
                    altNames : productCreationRequest.altNames,
                    description :productCreationRequest.description,
                    price : productCreationRequest.price,
                    compareAtPrice : productCreationRequest.compareAtPrice,
                    countdown : productCreationRequest.countDown,
                    category : productCreationRequest.category||"",
                    brand :productCreationRequest.brand,
                }
            }
        )

        //associate the media with the product

        for(let i = 0; i < productCreationRequest.mediaIds.length; i++){
            const ifExists = await prisma.media.findUnique({
                where : {
                    id : productCreationRequest.mediaIds[i]
                }
            })

            if(ifExists == null){
                continue
            }

            await prisma.productMediaRecord.create({
                data : {
                    productId :createdProduct.id,
                    mediaId : productCreationRequest.mediaIds[i],
                    index : i
                }
            })
        }


        return NextResponse.json(
            {
                message : "Product Created Successfully",
                product : createdProduct
            },
            {
                status : 201
            }
        )

    }catch(error) {
        
        //get the first error message from the zod validation error
        if(error instanceof z.ZodError){
            return NextResponse.json(
                {
                    message : error.issues[0].message
                },
                {
                    status : 400
                }
            )
        }

        if(error instanceof UserNotFoundException) {
            return NextResponse.json(
                {
                    message : "User not found"
                },
                {
                    status : 404
                }
            )
        }
        if(error instanceof InvalidUserInformationException) {
            return NextResponse.json(
                {
                    message : "Invalid user information"
                },
                {
                    status : 400
                }
            )
        }

        return NextResponse.json(
            {
                message : "Internal server error"
            },
            {
                status : 500
            }
        )
    }

}

export async function PUT(req : NextRequest){

    try{
        
        const isAllowed = await isHavePermission(req, Permission.MANAGE_PRODUCT)

        if(!isAllowed){
            return NextResponse.json(
                {
                    message : "You are not allowed to perform this action"
                },
                {
                    status : 403
                }
            )
        }

        const id = req.nextUrl.searchParams.get("id") || ""

        console.log("Product ID: ", id)

        const body = await req.json()

        const productUpdateRequest = productUpdateRequestSchema.parse(body)

        const existingProduct = await prisma.product.findUnique({
            where : {
                id : id
            }
        })

        if(existingProduct == null){
            return NextResponse.json(
                {
                    message : "Product not found"
                },
                {
                    status : 404
                }
            )
        }

        const updatedProduct = await prisma.product.update({
                where : {
                    id : id
                },
                data : {
                    sku : productUpdateRequest.sku || existingProduct.sku,
                    name : productUpdateRequest.name || existingProduct.name,
                    altNames : productUpdateRequest.altNames || existingProduct.altNames,
                    description : productUpdateRequest.description || existingProduct.description,
                    price : productUpdateRequest.price || existingProduct.price,
                    compareAtPrice : productUpdateRequest.compareAtPrice || existingProduct.compareAtPrice,
                    countdown : productUpdateRequest.countDown || existingProduct.countdown,
                    category : productUpdateRequest.category || existingProduct.category,
                    brand : productUpdateRequest.brand || existingProduct.brand
                }
            }
        )

        if(productUpdateRequest.mediaIds != null){

            await prisma.productMediaRecord.deleteMany({
                where : {
                    productId : id
                }
            })

            for(let i = 0; i < productUpdateRequest.mediaIds.length; i++){

                const ifExists = await prisma.media.findUnique({
                    where : {
                        id : productUpdateRequest.mediaIds[i]
                    }
                })

                if(ifExists == null){
                    continue
                }

                await prisma.productMediaRecord.create({
                    data : {
                        productId : updatedProduct.id,
                        mediaId : productUpdateRequest.mediaIds[i],
                        index : i
                    }
                })
            }

        }

        return NextResponse.json(
            {
                message : "Product updated successfully",
                product : updatedProduct
            },
            {
                status : 200
            }
        )
    }catch (error) {
        

        //get the first error message from the zod validation error
        if(error instanceof z.ZodError){
            return NextResponse.json(
                {
                    message : error.issues[0].message
                },
                {
                    status : 400
                }
            )
        }
    }

}
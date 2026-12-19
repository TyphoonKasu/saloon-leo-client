import { randomUUID } from "crypto"
import prisma from "./prisma"
import { MediaType, StorageService } from "@/app/generated/prisma/enums"
import { createClient } from "@supabase/supabase-js"

export const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.SUPABASE_SECRET_KEY || "",
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    }
)

export async function createMedia(file : File,userId? : string) {
    
    const preferredStorageService = process.env.PREFERRED_STORAGE_SERVICE as StorageService
    try {
        //find media type

        let mediaType : MediaType = MediaType.IMAGE

        if(file.type.startsWith("image/")) {
            mediaType = MediaType.IMAGE
        }else if(file.type.startsWith("video/")) {
            mediaType = MediaType.VIDEO
        }else if(file.type === "application/pdf") {
            mediaType = MediaType.DOCUMENT
        }else {
            throw new fileUploadError("Unsupported file type")
        }

        //generate a name for the file
        const randomId = randomUUID()
        const fileExtension = file.name.split(".").pop()
        const fileName = `${randomId}.${fileExtension}`


        //database record creation
        const media = await prisma.media.create({
            data: {
                type: mediaType,
                name: fileName,
                storageService: preferredStorageService,

                ...(userId ? { createdByUser : { 
                    connect: { id : userId } 
                } } : {})
            }
        })

        if(preferredStorageService === StorageService.SUPABASE) {

            //save file to the superbase storage............................

            try {
                await supabase.storage.from("media").upload(fileName, file, {
                    contentType: file.type,
                    upsert: false
                })
            }catch (error) {
                console.log(error)
                throw new fileUploadError("Supabase upload error occured")
            }


        }else if(preferredStorageService === StorageService.AWS_S3) {
            throw new fileUploadError("AWS S3 storage service is not implemented yet")
        }

        return media

    }catch (error) {
        console.log(error)
        throw error
    }
}

export class fileUploadError extends Error {
    constructor(message : string) {
        super(message)
        this.name = "FileUploadError"
    }
}
import { NextRequest, NextResponse } from "next/server";
import * as jose from "jose";
import { InvalidUserInformationException, isHavePermission, UserNotFoundException } from "@/utils/authentication";
import { Permission } from "@/app/generated/prisma/enums";

export async function GET(req : NextRequest){

    try{

        const isAllowed = await isHavePermission(req, Permission.CREATE_PRODUCT)

        if(!isAllowed) {
            return NextResponse.json(
                {
                    message : "You don't have permission to access this action"
                },
                {
                    status : 403
                }
            )
        }
        
        return NextResponse.json(
            {
                message : "You have permission to access this action"
            },
            {
                status : 200
            }
        )

    }catch(error) {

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

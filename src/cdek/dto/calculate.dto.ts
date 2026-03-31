import { OrderDeliveryMethod } from "@prisma/client"
import { IsArray, IsEnum, IsNumber, IsOptional, IsString } from "class-validator"

export class CalculateDto {
    @IsString()
    @IsEnum(OrderDeliveryMethod)
    method: OrderDeliveryMethod

    @IsNumber()
    toCode: number 

    @IsString()
    toCity: string

    @IsString()
    @IsOptional()
    address?: string

    @IsArray()
    products: any[] 
}
import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class GiveCoinsDto {
  @ApiProperty({ type: [String], example: ['cuid1', 'cuid2'] })
  @IsArray()
  @ArrayMinSize(1, { message: "Hech bo'lmaganda 1 o'quvchi tanlang" })
  @IsString({ each: true })
  studentIds!: string[];

  @ApiProperty({ minimum: 1, maximum: 100, example: 10 })
  @IsInt({ message: "Coin butun son bo'lishi kerak" })
  @Min(1, { message: "Coin musbat bo'lishi kerak" })
  @Max(100, { message: 'Maksimal 100 coin' })
  amount!: number;

  @ApiProperty({ required: false, maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}

export class AdjustCoinsDto {
  @ApiProperty()
  @IsString()
  studentId!: string;

  @ApiProperty({ description: '+/- (admin tomonidan qo\'lda tuzatish)' })
  @IsInt()
  amount!: number;

  @ApiProperty({ minLength: 5, maxLength: 500 })
  @IsString()
  @MinLength(5, { message: 'Sabab kamida 5 belgi' })
  @MaxLength(500)
  reason!: string;
}

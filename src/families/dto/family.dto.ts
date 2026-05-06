import { ApiProperty } from '@nestjs/swagger';

export class CreateFamilyDto {
  @ApiProperty({ example: 'My Awesome Family', description: 'Name of the family' })
  name: string;
}

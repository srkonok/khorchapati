import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity';
export declare class CategoriesService implements OnModuleInit {
    private categoriesRepository;
    constructor(categoriesRepository: Repository<Category>);
    onModuleInit(): Promise<void>;
    seedSystemCategories(): Promise<void>;
    create(categoryData: any): Promise<Category[]>;
    findAll(): Promise<Category[]>;
}

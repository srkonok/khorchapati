import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity';

@Injectable()
export class CategoriesService implements OnModuleInit {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
  ) {}

  async onModuleInit() {
    await this.seedSystemCategories();
  }

  async seedSystemCategories() {
    const count = await this.categoriesRepository.count();
    if (count > 0) return;

    const categories = [
      { name_en: 'Salary', name_bn: 'বেতন', type: 'income', icon: 'salary', is_system: true },
      { name_en: 'Business', name_bn: 'ব্যবসা', type: 'income', icon: 'business', is_system: true },
      { name_en: 'Groceries', name_bn: 'মুদি', type: 'expense', icon: 'grocery', is_system: true },
      { name_en: 'Fuel', name_bn: 'জ্বালানি', type: 'expense', icon: 'fuel', is_system: true },
      { name_en: 'Bills', name_bn: 'বিল', type: 'expense', icon: 'bill', is_system: true },
      { name_en: 'Staff Salary', name_bn: 'স্টাফ বেতন', type: 'expense', icon: 'staff', is_system: true },
    ];

    for (const cat of categories) {
      await this.categoriesRepository.save(this.categoriesRepository.create(cat));
    }
  }

  async create(categoryData: any) {
    const category = this.categoriesRepository.create(categoryData);
    return this.categoriesRepository.save(category);
  }

  async findAll() {
    return this.categoriesRepository.find();
  }
}

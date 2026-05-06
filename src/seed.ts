import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UsersService } from './users/services/users.service';
import { FamiliesService } from './families/services/families.service';
import { WalletsService } from './wallets/services/wallets.service';
import { SubscriptionsService } from './subscriptions/services/subscriptions.service';
import { BudgetsService } from './budgets/services/budgets.service';
import { CategoriesService } from './categories/services/categories.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });

  const usersService = app.get(UsersService);
  const familiesService = app.get(FamiliesService);
  const walletsService = app.get(WalletsService);
  const subscriptionsService = app.get(SubscriptionsService);
  const budgetsService = app.get(BudgetsService);
  const categoriesService = app.get(CategoriesService);

  // 1. Ensure system categories are seeded (idempotent via CategoriesService)
  console.log('Ensuring system categories...');
  await categoriesService.seedSystemCategories();

  // 2. Seed test user (idempotent)
  console.log('Ensuring test user...');
  let user = await usersService.findByMobile('01711223344');
  if (!user) {
    user = await usersService.create({
      mobile: '01711223344',
      name: 'Konok Test',
      mobile_verified: true,
    });
    console.log(`Created test user: ${user.id}`);
  } else {
    console.log(`Test user exists: ${user.id}`);
  }

  // 3. Seed test family (idempotent)
  const families = await familiesService.findByUser(user.id);
  let familyId: string;

  if (families.length === 0) {
    const family = await familiesService.create(
      { name: 'Konok Family', city: 'Dhaka', monthly_budget: 50000, monthly_income_estimate: 80000 },
      user.id,
    );
    familyId = family.id;
    console.log(`Created test family: ${familyId}`);

    // 4. Seed wallets
    await walletsService.create({ name: 'Cash', type: 'cash', current_balance: 10000, family_id: familyId }, user.id);
    await walletsService.create({ name: 'bKash', type: 'bkash', current_balance: 5000, family_id: familyId }, user.id);
    console.log('Created test wallets');

    // 5. Seed subscription (free plan)
    const subSvc = subscriptionsService as any;
    await subSvc['createFreePlan'](familyId);
    console.log('Created free subscription');

    // 6. Seed sample budgets for current month
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const categories = await categoriesService.findAll();
    const expenseCategories = categories.filter(c => c.type === 'expense');

    const budgetAmounts: Record<string, number> = {
      Groceries: 15000,
      Fuel: 8000,
      Bills: 10000,
      'Staff Salary': 10000,
    };

    for (const cat of expenseCategories) {
      const limit = budgetAmounts[cat.name_en] || 5000;
      await budgetsService.create(
        { family_id: familyId, category_id: cat.id, month, year, limit_amount: limit, warning_threshold: 80 },
        user.id,
      );
    }
    console.log('Created sample budgets');
  } else {
    familyId = families[0].id;
    console.log(`Test family exists: ${familyId}`);
  }

  console.log('\n✓ Seed complete!');
  console.log(`  Mobile: 01711223344`);
  console.log(`  OTP: 123456`);
  console.log(`  Family ID: ${familyId}`);
  await app.close();
}

bootstrap().catch(e => {
  console.error('Seed failed:', e);
  process.exit(1);
});

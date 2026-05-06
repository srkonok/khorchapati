"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const users_service_1 = require("./users/services/users.service");
const families_service_1 = require("./families/services/families.service");
const wallets_service_1 = require("./wallets/services/wallets.service");
const subscriptions_service_1 = require("./subscriptions/services/subscriptions.service");
const budgets_service_1 = require("./budgets/services/budgets.service");
const categories_service_1 = require("./categories/services/categories.service");
async function bootstrap() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule, { logger: ['error'] });
    const usersService = app.get(users_service_1.UsersService);
    const familiesService = app.get(families_service_1.FamiliesService);
    const walletsService = app.get(wallets_service_1.WalletsService);
    const subscriptionsService = app.get(subscriptions_service_1.SubscriptionsService);
    const budgetsService = app.get(budgets_service_1.BudgetsService);
    const categoriesService = app.get(categories_service_1.CategoriesService);
    console.log('Ensuring system categories...');
    await categoriesService.seedSystemCategories();
    console.log('Ensuring test user...');
    let user = await usersService.findByMobile('01711223344');
    if (!user) {
        user = await usersService.create({
            mobile: '01711223344',
            name: 'Konok Test',
            mobile_verified: true,
        });
        console.log(`Created test user: ${user.id}`);
    }
    else {
        console.log(`Test user exists: ${user.id}`);
    }
    const families = await familiesService.findByUser(user.id);
    let familyId;
    if (families.length === 0) {
        const family = await familiesService.create({ name: 'Konok Family', city: 'Dhaka', monthly_budget: 50000, monthly_income_estimate: 80000 }, user.id);
        familyId = family.id;
        console.log(`Created test family: ${familyId}`);
        await walletsService.create({ name: 'Cash', type: 'cash', current_balance: 10000, family_id: familyId }, user.id);
        await walletsService.create({ name: 'bKash', type: 'bkash', current_balance: 5000, family_id: familyId }, user.id);
        console.log('Created test wallets');
        const subSvc = subscriptionsService;
        await subSvc['createFreePlan'](familyId);
        console.log('Created free subscription');
        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();
        const categories = await categoriesService.findAll();
        const expenseCategories = categories.filter(c => c.type === 'expense');
        const budgetAmounts = {
            Groceries: 15000,
            Fuel: 8000,
            Bills: 10000,
            'Staff Salary': 10000,
        };
        for (const cat of expenseCategories) {
            const limit = budgetAmounts[cat.name_en] || 5000;
            await budgetsService.create({ family_id: familyId, category_id: cat.id, month, year, limit_amount: limit, warning_threshold: 80 }, user.id);
        }
        console.log('Created sample budgets');
    }
    else {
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
//# sourceMappingURL=seed.js.map
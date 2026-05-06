"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InitialSoftDeleteAndIndexes1778068349645 = void 0;
class InitialSoftDeleteAndIndexes1778068349645 {
    name = 'InitialSoftDeleteAndIndexes1778068349645';
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE "users" ADD "deleted_at" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "families" ADD "deleted_at" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "categories" ADD "deleted_at" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "wallets" ADD "deleted_at" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "UQ_d376a9f93bba651f32a2c03a7d3"`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3"`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_416a95f333ba25b35e716d787b" ON "users" ("mobile") WHERE "deleted_at" IS NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_7fdbf1baeb91b6f822b5d57e19" ON "users" ("email") WHERE "deleted_at" IS NULL`);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP INDEX "public"."IDX_7fdbf1baeb91b6f822b5d57e19"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_416a95f333ba25b35e716d787b"`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email")`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "UQ_d376a9f93bba651f32a2c03a7d3" UNIQUE ("mobile")`);
        await queryRunner.query(`ALTER TABLE "wallets" DROP COLUMN "deleted_at"`);
        await queryRunner.query(`ALTER TABLE "categories" DROP COLUMN "deleted_at"`);
        await queryRunner.query(`ALTER TABLE "families" DROP COLUMN "deleted_at"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "deleted_at"`);
    }
}
exports.InitialSoftDeleteAndIndexes1778068349645 = InitialSoftDeleteAndIndexes1778068349645;
//# sourceMappingURL=1778068349645-InitialSoftDeleteAndIndexes.js.map
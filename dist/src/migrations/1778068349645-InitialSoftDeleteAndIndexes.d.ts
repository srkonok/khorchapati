import { MigrationInterface, QueryRunner } from "typeorm";
export declare class InitialSoftDeleteAndIndexes1778068349645 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}

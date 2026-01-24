import { MigrationInterface, QueryRunner } from "typeorm";

export class StripeIntegration1769245503827 implements MigrationInterface {
    name = 'StripeIntegration1769245503827'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "payment_log" ("id" SERIAL NOT NULL, "eventMetadata" jsonb, "status" character varying NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_1b679dd9b2a5aec836097f7e6d6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "order" ADD "paymentIntentId" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "paymentIntentId"`);
        await queryRunner.query(`DROP TABLE "payment_log"`);
    }

}

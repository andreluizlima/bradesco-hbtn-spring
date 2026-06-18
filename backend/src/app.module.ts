import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { ModelsModule } from './modules/models/models.module';
import { FilamentsModule } from './modules/filaments/filaments.module';
import { ProfilesModule } from './modules/profiles/profiles.module';
import { ProductsModule } from './modules/products/products.module';
import { CostCalculatorModule } from './modules/cost-calculator/cost-calculator.module';
import { FinancialModule } from './modules/financial/financial.module';
import { ReportsModule } from './modules/reports/reports.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (cfg: ConfigService) => ({
        type: 'postgres',
        host: cfg.get('DB_HOST', 'localhost'),
        port: cfg.get<number>('DB_PORT', 5432),
        database: cfg.get('DB_NAME', 'amc3dprint'),
        username: cfg.get('DB_USER', 'amc_user'),
        password: cfg.get('DB_PASS', 'amc_secret'),
        entities: [__dirname + '/modules/**/*.entity{.ts,.js}'],
        // synchronize cria/atualiza tabelas automaticamente
        // Em produção real, desative e use migrations
        synchronize: cfg.get('TYPEORM_SYNC', 'true') !== 'false',
        logging: cfg.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    ModelsModule,
    FilamentsModule,
    ProfilesModule,
    ProductsModule,
    CostCalculatorModule,
    FinancialModule,
    ReportsModule,
  ],
})
export class AppModule {}

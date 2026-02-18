import { config } from 'dotenv';
import { resolve } from 'path';
import { DataSource } from 'typeorm';

config({ path: resolve(process.cwd(), '.env') });

const DataSourceConfig = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT),
  username: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
  synchronize: false,
  migrationsTableName: 'migrations',
  entities: ['dist/**/entities/*.entity{.ts,.js}'],
  migrations: ['src/typeorm/migrations/*.ts'],
});

DataSourceConfig.initialize();

export default DataSourceConfig;

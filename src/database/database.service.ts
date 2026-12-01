import { Injectable, OnModuleDestroy } from '@nestjs/common';
import {
  createPool,
  type ExecuteValues,
  type Pool,
  type ResultSetHeader,
  type RowDataPacket,
} from 'mysql2/promise';

/**
 * Conexión local solicitada para la base `preprivado`.
 * La aplicación usa SQL directo sobre la tabla existente `usuarios`.
 */
@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pool: Pool = createPool({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: '1025',
    database: 'preprivado',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    dateStrings: true,
  });

  async select<T extends RowDataPacket>(
    sql: string,
    values: ExecuteValues = [],
  ): Promise<T[]> {
    const [rows] = await this.pool.execute<T[]>(sql, values);
    return rows;
  }

  async mutate(
    sql: string,
    values: ExecuteValues = [],
  ): Promise<ResultSetHeader> {
    const [result] = await this.pool.execute<ResultSetHeader>(sql, values);
    return result;
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}

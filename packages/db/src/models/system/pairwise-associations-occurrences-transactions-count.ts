import type {
  Attributes,
  CreationAttributes,
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';
import { literal } from 'sequelize';
import { Column, DataType, Table } from 'sequelize-typescript';

import BaseModel from '../model';

@Table({
  modelName: 'PAOccurrenceTransactionCount',
  tableName: 'pairwise_associations_transactions_count',
  freezeTableName: true,
  timestamps: false,
  underscored: true,
})
export default class PAOccurrenceTransactionCount extends BaseModel<
  InferAttributes<PAOccurrenceTransactionCount>,
  InferCreationAttributes<PAOccurrenceTransactionCount>
> {
  @Column({
    primaryKey: true,
    type: DataType.STRING(64),
  })
  declare localeId: string;

  @Column({
    allowNull: false,
    type: DataType.INTEGER,
  })
  declare transactionsCount: number;

  @Column({
    allowNull: false,
    type: DataType.UUID,
    defaultValue: literal('gen_random_uuid()'),
  })
  declare version?: CreationOptional<string>;

  @Column({
    allowNull: false,
    type: DataType.DATE,
    defaultValue: literal('CURRENT_TIMESTAMP'),
  })
  declare updatedAt?: CreationOptional<Date>;
}

export type PAOccurrenceTransactionCountAttributes = Attributes<PAOccurrenceTransactionCount>;
export type PAOccurrenceTransactionCountCreationAttributes =
  CreationAttributes<PAOccurrenceTransactionCount>;

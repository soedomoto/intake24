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
  modelName: 'PACoOccurrence',
  tableName: 'pairwise_associations_co_occurrences',
  freezeTableName: true,
  timestamps: false,
  underscored: true,
})
export default class PACoOccurrence extends BaseModel<
  InferAttributes<PACoOccurrence>,
  InferCreationAttributes<PACoOccurrence>
> {
  @Column({
    primaryKey: true,
    type: DataType.STRING(64),
  })
  declare localeId: string;

  @Column({
    allowNull: false,
    type: DataType.STRING(50),
  })
  declare antecedentFoodCode: string;

  @Column({
    allowNull: false,
    type: DataType.STRING(50),
  })
  declare consequentFoodCode: string;

  @Column({
    allowNull: false,
    type: DataType.INTEGER,
  })
  declare occurrences: number;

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

export type PACoOccurrenceAttributes = Attributes<PACoOccurrence>;
export type PACoOccurrenceCreationAttributes = CreationAttributes<PACoOccurrence>;

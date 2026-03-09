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
  modelName: 'PAOccurrence',
  tableName: 'pairwise_associations_occurrences',
  freezeTableName: true,
  timestamps: false,
  underscored: true,
})
export default class PAOccurrence extends BaseModel<
  InferAttributes<PAOccurrence>,
  InferCreationAttributes<PAOccurrence>
> {
  @Column({
    primaryKey: true,
    type: DataType.STRING(64),
  })
  declare localeId: string;

  @Column({
    primaryKey: true,
    type: DataType.STRING(50),
  })
  declare foodCode: string;

  @Column({
    allowNull: false,
    type: DataType.INTEGER,
  })
  declare occurrences: number;

  @Column({
    allowNull: true,
    type: DataType.INTEGER,
  })
  declare multiplier: CreationOptional<number | null>;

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

export type PAOccurrenceAttributes = Attributes<PAOccurrence>;
export type PAOccurrenceCreationAttributes = CreationAttributes<PAOccurrence>;

import type {
  Attributes,
  CreationAttributes,
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';
import { literal } from 'sequelize';
import { BelongsTo, Column, DataType, HasOne, Table } from 'sequelize-typescript';

import { FoodLocal } from '@intake24/db';

import { FoodsLocale } from '.';
import BaseModel from '../model';

@Table({
  modelName: 'FoodLocalList',
  tableName: 'foods_local_lists',
  freezeTableName: true,
  timestamps: false,
  underscored: true,
})
export default class FoodLocalList extends BaseModel<
  InferAttributes<FoodLocalList>,
  InferCreationAttributes<FoodLocalList>
> {
  @Column({
    allowNull: false,
    primaryKey: true,
    type: DataType.STRING(32),
  })
  declare foodCode: string;

  @Column({
    allowNull: false,
    primaryKey: true,
    type: DataType.STRING(16),
  })
  declare localeId: string;

  @Column({
    allowNull: true,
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

  @BelongsTo(() => FoodsLocale, 'localeId')
  declare locale?: NonAttribute<FoodsLocale>;

  @HasOne(() => FoodLocal, 'foodCode')
  declare foodLocal?: NonAttribute<FoodLocal>;
}

export type FoodLocalListAttributes = Attributes<FoodLocalList>;
export type FoodLocalListCreationAttributes = CreationAttributes<FoodLocalList>;

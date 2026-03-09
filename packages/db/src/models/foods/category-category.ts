import type {
  Attributes,
  CreationAttributes,
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';
import { literal } from 'sequelize';
import { BelongsTo, Column, DataType, Table } from 'sequelize-typescript';

import { Category } from '@intake24/db';

import BaseModel from '../model';

@Table({
  modelName: 'CategoryCategory',
  tableName: 'categories_categories',
  timestamps: false,
  underscored: true,
  freezeTableName: true,
})
export default class CategoryCategory extends BaseModel<
  InferAttributes<CategoryCategory>,
  InferCreationAttributes<CategoryCategory>
> {
  @Column({
    allowNull: false,
    type: DataType.STRING(32),
  })
  declare subcategoryCode: string;

  @Column({
    allowNull: false,
    type: DataType.STRING(32),
  })
  declare categoryCode: string;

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

  @BelongsTo(() => Category, 'subcategoryCode')
  declare subcategory?: NonAttribute<Category>;

  @BelongsTo(() => Category, 'categoryCode')
  declare category?: NonAttribute<Category>;
}

export type CategoryCategoryAttributes = Attributes<CategoryCategory>;
export type CategoryCategoryCreationAttributes = CreationAttributes<CategoryCategory>;

import type {
  Attributes,
  CreationAttributes,
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';
import { literal } from 'sequelize';
import { BelongsTo, Column, DataType, ForeignKey, Scopes, Table } from 'sequelize-typescript';

import { Category, Food } from '@intake24/db';

import BaseModel from '../model';

@Scopes(() => ({
  food: { include: [{ model: Food }] },
  category: { include: [{ model: Category }] },
}))
@Table({
  timestamps: false,
  underscored: true,
  freezeTableName: true,
  tableName: 'foods_categories',
})
export default class FoodCategory extends BaseModel<
  InferAttributes<FoodCategory>,
  InferCreationAttributes<FoodCategory>
> {
  @ForeignKey(() => Food)
  @Column({
    allowNull: false,
    type: DataType.STRING(32),
  })
  declare foodCode: string;

  @ForeignKey(() => Category)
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

  @BelongsTo(() => Food, 'foodCode')
  declare food?: NonAttribute<Food>;

  @BelongsTo(() => Category, 'categoryCode')
  declare category?: NonAttribute<Category>;
}

export type FoodCategoryAttributes = Attributes<FoodCategory>;
export type FoodCategoryCreationAttributes = CreationAttributes<FoodCategory>;

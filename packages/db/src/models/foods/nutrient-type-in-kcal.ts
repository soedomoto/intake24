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

import { FoodsNutrientType } from '.';
import BaseModel from '../model';

@Table({
  modelName: 'NutrientTypeInKcal',
  tableName: 'nutrient_type_in_kcal',
  freezeTableName: true,
  timestamps: false,
  underscored: true,
})
export default class NutrientTypeInKcal extends BaseModel<
  InferAttributes<NutrientTypeInKcal>,
  InferCreationAttributes<NutrientTypeInKcal>
> {
  @Column({
    autoIncrement: true,
    primaryKey: true,
    type: DataType.BIGINT,
  })
  declare id: CreationOptional<string>;

  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  declare nutrientTypeId: string;

  @Column({
    allowNull: false,
    type: DataType.DOUBLE,
  })
  declare kcalPerUnit: number;

  @Column({
    allowNull: true,
    type: DataType.DATE,
  })
  declare updatedAt?: CreationOptional<Date>;

  @Column({
    allowNull: true,
    type: DataType.UUID,
    defaultValue: literal('gen_random_uuid()'),
  })
  declare version?: CreationOptional<string>;

  @BelongsTo(() => FoodsNutrientType, 'nutrientTypeId')
  declare nutrient?: NonAttribute<FoodsNutrientType>;
}

export type NutrientTypeInKcalAttributes = Attributes<NutrientTypeInKcal>;
export type NutrientTypeInKcalCreationAttributes = CreationAttributes<NutrientTypeInKcal>;

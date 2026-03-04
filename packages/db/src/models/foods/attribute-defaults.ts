import type {
  Attributes,
  CreationAttributes,
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';
import { literal } from 'sequelize';
import { Column, DataType, Table } from 'sequelize-typescript';

import type { UseInRecipeType } from '@intake24/common/types';

import BaseModel from '../model';

@Table({
  modelName: 'AttributeDefaults',
  tableName: 'attribute_defaults',
  freezeTableName: true,
  timestamps: false,
  underscored: true,
})
export default class AttributeDefaults extends BaseModel<
  InferAttributes<AttributeDefaults>,
  InferCreationAttributes<AttributeDefaults>
> {
  @Column({
    autoIncrement: true,
    primaryKey: true,
    type: DataType.BIGINT,
  })
  declare id: CreationOptional<string>;

  @Column({
    allowNull: false,
    type: DataType.BOOLEAN,
  })
  declare sameAsBeforeOption: boolean;

  @Column({
    allowNull: false,
    type: DataType.BOOLEAN,
  })
  declare readyMealOption: boolean;

  @Column({
    allowNull: false,
    type: DataType.INTEGER,
  })
  declare reasonableAmount: number;

  @Column({
    allowNull: false,
    type: DataType.INTEGER,
  })
  declare useInRecipes: UseInRecipeType;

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
}

export type AttributeDefaultsAttributes = Attributes<AttributeDefaults>;
export type AttributeDefaultsCreationAttributes = CreationAttributes<AttributeDefaults>;

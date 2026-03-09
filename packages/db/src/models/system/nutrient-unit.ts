import type {
  Attributes,
  CreationAttributes,
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';
import { literal } from 'sequelize';
import { Column, DataType, HasMany, Scopes, Table } from 'sequelize-typescript';

import { SystemNutrientType } from '.';
import BaseModel from '../model';

@Scopes(() => ({
  nutrientTypes: { include: [{ model: SystemNutrientType }] },
}))
@Table({
  modelName: 'NutrientUnit',
  tableName: 'nutrient_units',
  freezeTableName: true,
  timestamps: false,
  underscored: true,
})
export default class SystemNutrientUnit extends BaseModel<
  InferAttributes<SystemNutrientUnit>,
  InferCreationAttributes<SystemNutrientUnit>
> {
  @Column({
    type: DataType.BIGINT,
    primaryKey: true,
  })
  declare id: string;

  @Column({
    allowNull: false,
    type: DataType.STRING(512),
  })
  declare description: string;

  @Column({
    allowNull: false,
    type: DataType.STRING(32),
  })
  declare symbol: string;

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
  declare readonly updatedAt?: CreationOptional<Date>;

  @HasMany(() => SystemNutrientType, 'unitId')
  declare nutrientTypes?: NonAttribute<SystemNutrientType[]>;
}

export type SystemNutrientUnitAttributes = Attributes<SystemNutrientUnit>;
export type SystemNutrientUnitCreationAttributes = CreationAttributes<SystemNutrientUnit>;

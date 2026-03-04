import type {
  Attributes,
  CreationAttributes,
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';
import { literal } from 'sequelize';
import { Column, DataType, Table, UpdatedAt } from 'sequelize-typescript';

import BaseModel from '../model';

@Table({
  modelName: 'PopularityCounter',
  tableName: 'popularity_counters',
  freezeTableName: true,
  timestamps: false,
  underscored: true,
})
export default class PopularityCounter extends BaseModel<
  InferAttributes<PopularityCounter>,
  InferCreationAttributes<PopularityCounter>
> {
  @Column({
    allowNull: false,
    primaryKey: true,
    type: DataType.STRING(32),
  })
  declare foodCode: string;

  @Column({
    allowNull: false,
    type: DataType.INTEGER,
  })
  declare counter: number;

  @Column({
    allowNull: false,
    type: DataType.UUID,
    defaultValue: literal('gen_random_uuid()'),
  })
  declare version: CreationOptional<string>;

  @UpdatedAt
  declare readonly updatedAt: CreationOptional<Date>;
}

export type PopularityCounterAttributes = Attributes<PopularityCounter>;
export type PopularityCounterCreationAttributes = CreationAttributes<PopularityCounter>;

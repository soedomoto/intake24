import type {
  Attributes,
  CreationAttributes,
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';
import { literal } from 'sequelize';
import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  Scopes,
  Table,
} from 'sequelize-typescript';

import { Survey } from '.';
import BaseModel from '../model';

@Scopes(() => ({
  survey: { include: [{ model: Survey }] },
}))
@Table({
  modelName: 'GenUserCounter',
  tableName: 'gen_user_counters',
  freezeTableName: true,
  underscored: true,
})
export default class GenUserCounter extends BaseModel<
  InferAttributes<GenUserCounter>,
  InferCreationAttributes<GenUserCounter>
> {
  @Column({
    allowNull: false,
    primaryKey: true,
    type: DataType.BIGINT,
  })
  declare surveyId: string;

  @Column({
    allowNull: false,
    type: DataType.INTEGER,
    defaultValue: 0,
  })
  declare count: number;

  @Column({
    allowNull: true,
    type: DataType.UUID,
    defaultValue: literal('gen_random_uuid()'),
  })
  declare version?: CreationOptional<string>;

  @CreatedAt
  declare readonly createdAt: CreationOptional<Date>;

  @Column({
    allowNull: false,
    type: DataType.DATE,
    defaultValue: literal('CURRENT_TIMESTAMP'),
  })
  declare readonly updatedAt?: CreationOptional<Date>;

  @BelongsTo(() => Survey, 'surveyId')
  declare survey?: NonAttribute<Survey>;
}

export type GenUserCounterAttributes = Attributes<GenUserCounter>;
export type GenUserCounterCreationAttributes = CreationAttributes<GenUserCounter>;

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
  ForeignKey,
  Table,
} from 'sequelize-typescript';

import { Role, User } from '.';
import BaseModel from '../model';

@Table({
  modelName: 'RoleUser',
  tableName: 'role_user',
  freezeTableName: true,
  underscored: true,
})
export default class RoleUser extends BaseModel<
  InferAttributes<RoleUser>,
  InferCreationAttributes<RoleUser>
> {
  @ForeignKey(() => Role)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  declare roleId: string;

  @ForeignKey(() => User)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  declare userId: string;

  @BelongsTo(() => Role, 'roleId')
  declare role?: NonAttribute<Role>;

  @BelongsTo(() => User, 'userId')
  declare user?: NonAttribute<User>;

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
}

export type RoleUserAttributes = Attributes<RoleUser>;
export type RoleUserCreationAttributes = CreationAttributes<RoleUser>;

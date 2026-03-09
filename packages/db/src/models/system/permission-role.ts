import type {
  Attributes,
  CreationAttributes,
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';
import { literal } from 'sequelize';
import { Column, CreatedAt, DataType, ForeignKey, Table } from 'sequelize-typescript';

import { Permission, Role } from '.';
import BaseModel from '../model';

@Table({
  modelName: 'PermissionRole',
  tableName: 'permission_role',
  freezeTableName: true,
  underscored: true,
})
export default class PermissionRole extends BaseModel<
  InferAttributes<PermissionRole>,
  InferCreationAttributes<PermissionRole>
> {
  @ForeignKey(() => Permission)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  declare permissionId: string;

  @ForeignKey(() => Role)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  declare roleId: string;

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

export type PermissionRoleAttributes = Attributes<PermissionRole>;
export type PermissionRoleCreationAttributes = CreationAttributes<PermissionRole>;

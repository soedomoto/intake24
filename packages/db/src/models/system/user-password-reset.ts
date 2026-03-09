import type {
  Attributes,
  CreationAttributes,
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';
import { literal } from 'sequelize';
import { BelongsTo, Column, CreatedAt, DataType, Table } from 'sequelize-typescript';

import { User } from '.';
import BaseModel from '../model';

@Table({
  modelName: 'UserPasswordReset',
  tableName: 'user_password_resets',
  freezeTableName: true,
  underscored: true,
})
export default class UserPasswordReset
  extends BaseModel<InferAttributes<UserPasswordReset>, InferCreationAttributes<UserPasswordReset>>
  implements UserPasswordResetAttributes {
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
  declare userId: string;

  @Column({
    allowNull: false,
    type: DataType.STRING(128),
  })
  declare token: string;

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

  @BelongsTo(() => User, 'userId')
  declare user?: NonAttribute<User>;
}

export type UserPasswordResetAttributes = Attributes<UserPasswordReset>;
export type UserPasswordResetCreationAttributes = CreationAttributes<UserPasswordReset>;
